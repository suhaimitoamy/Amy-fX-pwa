import {marketContext} from './market-context.js';
import {navigatorWindow} from '../../../shared/market-time.js';
import {normalizeBars,aggregateBarsByPeriod,computeAtrSeries} from './adaptive-playbook-engine.js';
import {completeH4,frameHealth} from './mapping-policy.js';
import {ReplayFrame} from '../../../academy/trading-practice/assets/js/replay-structure.js';
import {money,structure,activeOte,impulseZone,navigatorPhase,poolsFor,signOf} from './map-structure.js';
import {confirmation,planEntry,netRR,pendingStep} from './map-execution.js';

export function checkEntry(plan,price,bars,range,bias,cost,now=bars.at(-1)?.t+300){
  const s=signOf(plan.side);
  const invalid=()=>({code:'INVALIDATED',reason:'Skenario batal. Tunggu struktur baru.'});
  const missed=()=>({code:'MISSED',reason:'Peluang terlewat. Tunggu struktur baru.'});
  if(!range || range.broken || plan.side!==bias || !bars.length || plan.method!=='50% body' ||
      !Number.isFinite(plan.expires) || plan.entry!==plan.mid || now<plan.at ||
      s*(price-plan.sl)<=0 || bars[0].t>plan.at || plan.cost!==cost) return invalid();
  if(now>plan.expires || now===plan.expires && bars.at(-1)?.t!==plan.expires-300) return missed();
  const z=plan.zone;
  if(z && (z.lo<range.lo || z.hi>range.hi || (s>0?z.hi>range.eq:z.lo<range.eq) ||
      s*(price-(s>0?z.lo:z.hi))<=0 ||
      bars.some(b=>b.t>=plan.at && (s>0?b.l<=z.lo:b.h>=z.hi)))) return invalid();
  if(s*(price-plan.tp1)>=0) return missed();
  let tapped=!!plan.tapped, checked=plan.at;
  for(const bar of bars){
    if(bar.t<plan.at) continue;
    if(bar.t!==checked) return invalid();
    checked+=300;
    const step=pendingStep(plan,bar);
    if(step==='INVALIDATED') return invalid();
    if(step==='MISSED') return missed();
    if(step==='ENTRY_READY'){
      if(bar!==bars.at(-1)) return missed();
      tapped=true;
    }
  }
  const rr=netRR(price,plan.sl,plan.tp1,plan.side,cost);
  const near=Math.abs(price-plan.entry)<=.5*Math.min(plan.atr,Math.abs(plan.entry-plan.sl));
  if(tapped || s*(price-plan.entry)<=0){
    if(!near || rr<1.5-1e-9) return missed();
    return {code:'ENTRY_READY',reason:'Periksa harga broker sebelum entry.',plan:{...plan,tapped:true,rr,fillPrice:price}};
  }
  if(now>=plan.expires) return missed();
  return {code:'WAIT_RETRACEMENT',reason:'Tunggu retracement ke '+plan.entry.toFixed(2)+'.',plan};
}

export function analyzeLiquidityMap(input={}){
  const {nowMs=Date.now(),ngM15,livePrice,newsStatus:news='UNVERIFIED',dailyGuard,
    cost=.35,pending,degraded=false}=input;
  const closed=(rows,periodSec)=>normalizeBars(rows,{periodSec,nowMs,closedOnly:true});
  const frame=(tf,bars)=>{
    if(input.frames?.[tf]) return input.frames[tf];
    if(input.frameStore && bars.length){
      const f=input.frameStore.update(tf,bars.map(({t,o,h,l,c})=>({time:t,open:o,high:h,low:l,close:c})),nowMs/1000);
      if(f) return f;
    }
    const result=new ReplayFrame(tf);
    for(const bar of bars) result.push(bar);
    return result;
  };
  const hours=input.frames?.H1.bars??closed(input.h1Candles,3600);
  const quarters=input.frames?.M15.bars??closed(input.m15Candles,900);
  const f1=frame('H1',hours), f15=frame('M15',quarters);
  const f4=frame('H4',input.frames?.H4.bars??completeH4(hours,aggregateBarsByPeriod));
  const h1=hours.slice(-168), h4=f4.bars, m15=quarters.slice(-160);
  const all5=input.frames?.M5.bars??closed(input.m5Candles,300);
  const m5=all5.slice(-160);
  const tf=frameHealth({h1,h4,m15,m5,nowMs,calendar:input.calendarRules});
  const validQuote=Number.isFinite(livePrice) && livePrice>0;
  const fresh=!degraded && validQuote && Object.values(tf).every(v=>v.valid) && tf.M5.age<300;
  const price=validQuote?livePrice:m5.at(-1)?.c;
  const killzone=navigatorWindow(nowMs/1000);
  const higher=f=>({...f.points,dir:f.dir,label:f.dir>0?'Bullish':f.dir<0?'Bearish':'Netral'});
  const p4=higher(f4),p1=higher(f1),p15=structure(m15,900),p5=structure(m5,300);
  const range=f15.range?{...f15.range,high:{...f15.range.high},low:{...f15.range.low}}:null;
  const phase=navigatorPhase(p4,p1,p15,range,m15,h1);
  const bias=phase.side || (phase.name==='Ranging'?'RANGE':'NEUTRAL');
  const side=phase.side || phase.watch;
  const drPct=range?money(100*(price-range.lo)/(range.hi-range.lo)):null;
  const drZone=!range?'—':range.broken?'Di luar range':drPct===50?'EQ':drPct<50?'Discount':'Premium';
  const otes={BUY:activeOte(m15,p15.events,'BUY'),SELL:activeOte(m15,p15.events,'SELL')};
  const selected=impulseZone(m15,p15,m5,range,side,price);
  if(selected) otes[side]=selected.ote;
  const poi=selected?{...selected,role:phase.side?'POI':'WATCH'}:null;
  const zones=poi?[poi]:[];
  const anchors=range?{majorHigh:[range.high],majorLow:[range.low]}:{};
  const pools=poolsFor({m5,m15,p5,p15:{...p15,...anchors},range,price:m5.at(-1)?.c,ng:ngM15});
  if(range?.high.hit) pools.above=pools.above.filter(p=>p.name!=='ERL High');
  if(range?.low.hit) pools.below=pools.below.filter(p=>p.name!=='ERL Low');
  const above=pools.above.filter(p=>p.price>price), below=pools.below.filter(p=>p.price<price);
  let dol=!fresh?null:side==='BUY'?above[0]:side==='SELL'?below[0]:null;
  const since=poi?.known;
  const tap=poi && m5.find(b=>b.t>=since && b.l<=poi.hi && b.h>=poi.lo);
  const touched=!!tap;
  const signal=phase.side && touched?confirmation(m5,p5,poi,since):null;
  const atr=computeAtrSeries(m5,14).at(-1);
  const newsOk=news==='REPLAY'||news==='SAFE';
  const guardOk=!['LOCKED','HARD_STOP'].includes(dailyGuard);
  const open=!killzone.isWeekendClosed && !killzone.isRollover;
  let code='NO_SETUP',reason='Belum ada OB atau FVG yang sesuai.',plan=null;
  if(!m5.length){code='SCANNING';reason='Menunggu candle tertutup.';}
  else if(!open){code='CLOSED';reason=killzone.label;}
  else if(!fresh){code='DATA_INVALID';reason=Object.entries(tf).filter(([,v])=>!v.valid).map(([name,v])=>name+' '+({gap:'terputus · candle hilang',stale:'terlambat',future:'waktu tidak valid',warmup:'histori belum cukup'}[v.reason]||'tidak valid')).join(' / ')||'Harga atau feed belum siap.';}
  else if(!newsOk){code='NEWS_LOCK';reason=news==='UNVERIFIED'?'Kalender belum terverifikasi.':'Tunggu risiko berita mereda.';}
  else if(!guardOk){code='DAILY_GUARD';reason='Batas risiko harian aktif.';}
  else if(pending || signal?.confirmed){
    const order=pending || planEntry(signal,pools,cost);
    if(order){
      const sameZone=!pending || (poi && order.zone?.formed===poi.formed && order.zone.leg===poi.leg &&
        order.zone.lo===poi.lo && order.zone.hi===poi.hi && order.rangeAt===range?.formed);
      const result=checkEntry({...order,zone:order.zone||poi,rangeAt:range?.formed},price,m5,range,sameZone?bias:null,cost,nowMs/1000);
      code=result.code;reason=result.reason;
      plan=result.plan||null;
      if(plan) dol={name:plan.first,price:plan.tp1};
    }else{code='CONFIRMED';reason=(signal.side==='BUY'?pools.above:pools.below).length?
      'MSS valid. Target terdekat belum memberi 1,5R net.':'MSS valid. Target likuiditas belum tersedia.';}
  }else if(phase.name==='Breakout'){reason='Harga keluar dari range. Tunggu struktur M15 baru.';}
  else if(phase.name==='Ranging'){reason='Harga bergerak dalam range. Tunggu arah baru.';}
  else if(phase.watch){reason='Koreksi H1 masih berjalan. Tunggu H1 kembali searah H4.';}
  else if(!phase.side){reason='Arah belum jelas. Tunggu struktur H4 dan H1 selaras.';}
  else if(!range || range.broken){reason='Tunggu dealing range mayor M15 terbentuk.';}
  else if(poi){
    if(touched){code='WAIT_MSS';reason=signal && !signal.crossed?'Tunggu M5 ditutup '+(side==='BUY'?'di atas ':'di bawah ')+money(signal.level).toFixed(2)+' dengan displacement.':'Tunggu MSS dan displacement M5.';}
    else if(!poi.distance){code='IN_POI';reason='Harga di POI. Tunggu penutupan M5.';}
    else{code=poi.distance<=atr?'APPROACHING':'WATCH';reason='Tunggu harga '+(side==='BUY'?'turun':'naik')+' ke '+poi.lo.toFixed(2)+'–'+poi.hi.toFixed(2)+'.';}
  }
  const confirmed=code==='ENTRY_READY';
  const edge=poi?.side==='BUY'?poi?.lo:poi?.hi;
  const invalidation=plan && signOf(plan.side)*(plan.sl-edge)>0?plan.sl:edge;
  const trend=side==='BUY'?'Bullish':side==='SELL'?'Bearish':bias==='RANGE'?'Ranging':'Netral';
  const scenario=phase.name;
  const stage=({WATCH:'Menunggu',APPROACHING:'Menunggu',IN_POI:'Peluang',WAIT_MSS:'Peluang',
    WAIT_RETRACEMENT:'Terkonfirmasi',ENTRY_READY:'Siap dievaluasi',INVALIDATED:'Batal',MISSED:'Terlewat',
    NEWS_LOCK:'Kunci berita',DAILY_GUARD:'Batas harian',DATA_INVALID:'Data tertunda',CLOSED:'Pasar tutup'})[code]||'Observasi';
  const checks={'Data terkini':fresh,'Sesi terbuka':open,'Kalender aman':newsOk,'Batas harian aman':guardOk,
    'Bias dan lokasi sesuai':!!(poi||plan),'POI tersentuh':!!(touched||plan),
    'MSS minor M5':!!(plan||signal?.crossed && signal.after),'Displacement valid':!!(plan||signal?.impulse.valid),
    'TP1 terdekat ≥ 1,5R net':!!plan,'Harga entry valid':confirmed};
  const label='Market Navigator';
  const signalAt=signal?.confirmed?signal.time+300:null;
  const id=['L2L',plan?.side||pending?.side||side,plan?.at||pending?.at||signalAt||poi?.formed||tf.M5.end].join('_');
  const decision={id,code,stage,reason,checks,tf,news,fresh,confirmed,invalidation,scenario,
    expiresAt:Math.min(plan?plan.expires*1000:Infinity,...Object.entries(tf).map(([k,v])=>1000*(v.end+({M5:300,M15:2100,H1:10800,H4:21600})[k])))};
  const executionPlan={hasSetup:confirmed,side:plan?.side||side,mode:'AUTO',slAnchorLabel:'Swing M5',
    alarm:code==='WAIT_RETRACEMENT'?plan.entry:
      ['WATCH','APPROACHING'].includes(code)?(side==='BUY'?poi.hi:poi.lo):null,
    ...(confirmed?{entry:plan.fillPrice,sl:plan.sl,swingTp:plan.tp1,maxRunnerPrice:plan.tp2}:{})};
  const summary=p=>({dir:p.dir,label:p.label,high:p.high.at(-1)?.price,low:p.low.at(-1)?.price,
    majorHigh:p.majorHigh.at(-1)?.price,majorLow:p.majorLow.at(-1)?.price});
  const event=p15.events.at(-1);
  const nearest=fresh && phase.side?(phase.side==='BUY'?above[0]:below[0])||null:null;
  const edgeTarget=phase.side==='BUY'?range?.high:range?.low;
  const structuralTarget=fresh && phase.side && edgeTarget && !edgeTarget.hit && !range.broken &&
    signOf(phase.side)*(edgeTarget.price-price)>0?{name:phase.side==='BUY'?'ERL High':'ERL Low',price:edgeTarget.price}:null;
  const sources={H4:f4,H1:f1,M15:f15,M5:frame('M5',all5)};
  if(input.warmup&&!input.frames){
    const history=(key,step,current)=>{
      const older=closed(input.warmup[key],step).filter(b=>b.t<current[0]?.t);
      return older.concat(current);
    };
    const full=history('H1',3600,hours);
    const install=(key,rows)=>{
      if(!rows.length)return;
      let f=input.contextStore?.update(key,rows.map(({t,o,h,l,c})=>({time:t,open:o,high:h,low:l,close:c})),nowMs/1000);
      if(!f){
        f=new ReplayFrame(key);
        for(const b of rows)f.push(b);
      }
      sources[key]=f;
    };
    install('H1',full);
    install('H4',completeH4(full,aggregateBarsByPeriod));
    install('M15',history('M15',900,quarters));
    install('M5',history('M5',300,all5));
  }
  const context=marketContext(sources,tf,nowMs/1000,price,input.daily,input.calendarRules,degraded);
  if(input.frameStore)Object.defineProperty(context,'view',{value:(key,quote)=>sources[key].view(quote,context.frames[key])});
  return {context,liquidity:true,nearest,structuralTarget,sessionLevels:ngM15?.keyLevels,phase,tapTime:tap?.t,decision,executionPlan,price,range,bias,otes,zones,poi,plan,signal,dol,killzone,
    freshPools:{...pools,above,below},regime:{code:bias,label:trend,drZone,drPct},
    activePlaybook:{id:'L2L',name:label,shortName:label,status:code},
    structure:{h4:summary(p4),h1:summary(p1),m15:summary(p15),m5:summary(p5)},
    event:event?{...event,side:event.dir===1?'BUY':'SELL'}:null,
    liquidityEvent:{kind:signal?.swept?'Sweep M5':'',levelName:dol?.name||''}};
}
