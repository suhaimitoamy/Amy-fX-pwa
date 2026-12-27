const key = 'amyfx.mapping.observations.497';
let log = [];
try {
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  if (Array.isArray(saved)) log = saved.filter(row=>row?.id).slice(0,100);
} catch {}
const label = {WATCH:'Pantau', ARMED:'Siaga', CONFIRMED:'Terkonfirmasi', ACTIVE:'Pemantauan aktif',
  INVALID:'Batal', EXPIRED:'Kedaluwarsa', TP:'Target tersentuh', SL:'SL tersentuh'};
export function observeSetup(previous,state,price,now) {
  const p=state.executionPlan, d=state.decision;
  const row=previous && {...previous};
  if (row && ['CONFIRMED','ACTIVE','ARMED'].includes(row.status)) {
    const buy=row.side==='BUY', closed=state.lastM15;
    const touched = level => Number.isFinite(level) && Number.isFinite(price) && (buy ? price<=level : price>=level);
    let status=row.status;
    if (now>row.until) status='EXPIRED';
    else if (d.fresh && closed?.t>row.m15 && Number.isFinite(row.invalid) &&
      (buy ? closed.c<row.invalid : closed.c>row.invalid)) status='INVALID';
    else if (row.status!=='ARMED' && d.fresh && Number.isFinite(price)) {
      if (touched(row.sl)) status='SL';
      else if (buy ? price>=row.tp : price<=row.tp) status='TP';
      else if (now>row.at) status='ACTIVE';
    } else if (row.status==='ARMED' && (d.code!=='ARMED' || p.side!==row.side)) status='INVALID';
    if (status!==row.status) return {...row,status,changed:now};
    return row;
  }
  return row;
}
function record(state,price,now) {
  const d=state.decision,p=state.executionPlan;
  if (d.code==='MANUAL') return;
  const next=observeSetup(log[0],state,price,now);
  let changed=next && next.status!==log[0].status;
  if (changed) log[0]=next;
  if (['ARMED','CONFIRMED'].includes(d.code) && !['ACTIVE','CONFIRMED'].includes(next?.status)
    && !log.some(row=>row.id===d.id && row.initial===d.code)) {
    if (next?.status==='ARMED') log[0]={...next,status:'EXPIRED',changed:now};
    log.unshift({id:d.id,initial:d.code,status:d.code,at:now,until:d.confirmed ? now+43200000 : d.expiresAt,
      name:state.activePlaybook.shortName,side:p.side,entry:p.entry,tp:p.swingTp,sl:p.sl,invalid:d.invalidation,
      m15:state.lastM15?.t,reason:d.reason});
    log.length=Math.min(log.length,100);
    changed=true;
  }
  if (changed) try {localStorage.setItem(key,JSON.stringify(log));} catch {}
}
function show(id,txt) {
  const node=document.getElementById(id);
  if (node && node.textContent!==txt) node.textContent=txt;
}
export function renderReview(state,ctx,now=Date.now()) {
  const d=state.decision,p=state.executionPlan, tf=state.structure;
  const age=Math.floor((now-window.amyfxTickAt)/1000);
  const live=age>=0 && age<90;
  record(state,live ? window.amyfxCurrentPrice : NaN,now);
  const health=Object.entries(d.tf).map(([name,x])=>name+' '+(x.valid?'✓':x.gap?'terputus':'belum siap'));
  show('map-health', (live?'Tick '+age+' dtk lalu':'Tick belum tersedia')+' · '+health.join(' · '));
  show('map-review-title','Pemeriksaan setup · '+Object.values(d.checks).filter(Boolean).length+'/'+Object.keys(d.checks).length);
  show('map-checks',Object.entries(d.checks).map(([name,ok])=>(ok?'✓ ':'– ')+name).join('\n'));
  const narrative='H4 '+(tf.h4.dir?tf.h4.label:'belum terkonfirmasi')+', H1 '+tf.h1.label+', M15 '+tf.m15.label+
    '. '+(d.fresh ? 'Harga di '+state.regime.drZone+' ('+state.regime.drPct+'%). ' : '')+
    (p.side ? d.scenario+' '+p.side+'. ' : '')+d.reason+'.';
  show('map-story',narrative);
  show('map-invalid',Number.isFinite(d.invalidation) ? 'Batal bila M15 ditutup '+(p.side==='BUY'?'di bawah ':'di atas ')+d.invalidation.toFixed(2) : '');
  show('map-news',ctx?.news?.note || ('Kalender · '+d.news));
  const levels=[...state.levels,...state.freshPools.above,...state.freshPools.below];
  show('map-pools',levels.filter((l,i)=>levels.findIndex(x=>x.name===l.name && Math.abs(x.price-l.price)<0.01)===i)
    .map(l=>l.name+'   '+l.price.toFixed(2)+' · '+(l.status||'Fresh')).join('\n') || 'Belum ada level terverifikasi');
  show('map-log', log.slice(0,12).map(r=>new Date(r.at).toLocaleString('id-ID',{timeZone:'Asia/Makassar'})+
    ' WITA · '+r.name+' '+r.side+' · '+(label[r.status]||'—')+'\n'+r.reason+' · '+r.id).join('\n\n') || 'Belum ada setup yang diamati di perangkat ini.');
}
