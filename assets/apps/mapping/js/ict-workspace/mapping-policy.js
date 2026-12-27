import {closedHour,isGoldHoliday,goldHolidaySeconds} from '../../../shared/market-time.js';
export function frameHealth({m5,m15,h1,h4,nowMs,calendar={}}) {
  const tf = {};
  for (const [key,bars,period,maxAge,min] of [
    ['M5',m5,300,900,20],['M15',m15,900,2100,22],['H1',h1,3600,10800,12],['H4',h4,14400,21600,12]
  ]) {
    const end=bars.at(-1)?.t+period,now=Math.floor(nowMs/1000);
    const age=now-end;
    let gap=false,missingAt=null,activeAge=age;
    const skipped=t=>isGoldHoliday(t,period)||(period===14400?[0,3600,7200,10800].some(d=>closedHour(t+d,calendar)):closedHour(t,calendar));
    for(let i=Math.max(1,bars.length-min+1);i<bars.length;i++){
      const previous=bars[i-1].t, next=bars[i].t;
      if(next-previous===period) continue;
      if(next<=previous || (next-previous)%period || next-previous>10*86400){gap=true;break}
      for(let t=previous+period;t<next;t+=period) if(!skipped(t)){gap=true;missingAt=t;break}
      if(gap) break;
    }
    if(age>0 && age<10*86400){
      for(let t=end;t<now;t+=3600-t%3600){
        const span=Math.min(now-t,3600-t%3600);
        activeAge-=closedHour(t,calendar)?span:goldHolidaySeconds(t,t+span);
      }
    }
    const reason=bars.length<min?'warmup':gap?'gap':age<0?'future':
      activeAge>maxAge || (key==='M5' && age>=300)?'stale':'';
    tf[key]={end,age,activeAge,gap,missingAt,valid:!reason,reason};
  }
  return tf;
}

// One decision for foreground, background alerts and closed-bar replay.
export function completeH4(h1, aggregate) {
  const times = new Set(h1.map(b => b.t));
  return aggregate(h1, 14400).filter(b =>
    [0,3600,7200,10800].every(offset => times.has(b.t + offset)));
}

export function assessMapping({h1,h4,m15,m5,nowMs,news,degraded,playbook,manual,
  side,alignment,trendConflict,locationConflict,aligned,entry,entryType,sl,tp,
  livePrice,atr5,zone,htfReady,drSpan}) {
  const tf = frameHealth({m5,m15,h1,h4,nowMs});
  const fresh = !degraded && Object.values(tf).every(x => x.valid);
  const buy = side === 'BUY', sign = buy ? 1 : -1;
  const risk = (entry - sl)*sign;
  const reward = (tp-entry)*sign;
  const last = m5.at(-1);
  const distance = Math.abs(livePrice - last?.c);
  const nearby = distance <= Math.min(atr5 * 0.5, risk * 0.5);
  const target = Number.isFinite(reward) && risk > 0 && reward >= risk - 0.005 &&
    (tp-livePrice)*sign >= (livePrice-sl)*sign - 0.005 && (livePrice-sl)*sign > 0;
  const trigger = playbook.status === 'TRIGGERED';
  const newsOk = news === 'SAFE' || news === 'REPLAY';
  const invalidation = side ? (buy ? zone?.lo ?? m15.at(-1)?.l : zone?.hi ?? m15.at(-1)?.h) : null;
  const checks = {
    'Candle lengkap dan terkini': fresh,
    'Kalender terverifikasi dan bebas risiko dekat': newsOk,
    'H4, H1 dan M15 selaras': Boolean(htfReady && aligned && !trendConflict),
    'Lokasi sesuai skenario': Boolean(side && drSpan > 0 && !locationConflict),
    'Konfirmasi M5 tertutup': trigger && entryType === 'M5_CONFIRMED',
    'Harga dekat konfirmasi': Boolean(side && nearby),
    'SL dan target likuiditas ≥ 1R': Boolean(side && target)
  };
  let code = 'WATCH', reason = 'Menunggu area yang sesuai';
  if (manual) { code = 'MANUAL'; reason = 'Simulasi manual'; }
  else if (playbook.status === 'BLOCKED') { code = 'NO_TRADE'; reason = playbook.detail; }
  else if (!fresh) { code = 'DATA_INVALID'; reason = 'Candle belum lengkap, terputus atau terlambat'; }
  else if (!newsOk) { code = 'NEWS'; reason = news === 'UNVERIFIED' ? 'Kalender belum terverifikasi' : 'Risiko berita tinggi'; }
  else if (trendConflict) { code = 'COUNTER_TREND'; reason = 'Arah berlawanan dengan struktur utama'; }
  else if (!htfReady || !aligned) { code = 'WAIT_HTF'; reason = 'Tunggu keselarasan H4, H1 dan M15'; }
  else if (locationConflict || !side || !(drSpan > 0) || (trigger && entryType !== 'M5_CONFIRMED')) {
    code = 'WAIT_LOCATION'; reason = 'Tunggu harga kembali ke area yang sesuai';
  } else if (alignment === 'CONFLICT') { code = 'NO_TRADE'; reason = 'Konflik struktur atau sesi'; }
  else if (!trigger) { code = 'ARMED'; reason = 'Menunggu candle M5 ditutup'; }
  else if (!nearby) { code = 'MISSED'; reason = 'Harga menjauh dari penutupan M5. Jangan kejar harga.'; }
  else if (!target) { code = 'RISK'; reason = 'SL atau target likuiditas belum memenuhi 1R'; }
  else { code = 'CONFIRMED'; reason = 'Struktur, lokasi dan penutupan M5 sesuai'; }
  const confirmed = code === 'CONFIRMED';
  return { code, reason, checks, tf, news, fresh, confirmed, invalidation,
    scenario: trendConflict ? 'Lawan tren' : playbook.id === 'JUDAS_SWEEP' ? 'Pembalikan' :
      playbook.id === 'RANGE_EDGE' ? 'Batas rentang' : 'Kelanjutan tren',
    expiresAt: Math.min(...Object.entries(tf).map(([k,v]) => (v.end + ({M5:900,M15:2100,H1:10800,H4:21600})[k])*1000)),
    id: [playbook.id,side,tf.M5.end].join('_') };
}
