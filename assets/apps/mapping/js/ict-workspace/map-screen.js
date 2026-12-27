import {normalizeBars} from './adaptive-playbook-engine.js';
import {analyzeLiquidityMap} from './liquidity-map.js';
import {advancePosition,openPosition,netRR,trailLevel} from './map-execution.js';
import {money} from './map-structure.js';

const $=id=>document.getElementById(id);
const fmt=n=>Number.isFinite(n)?n.toFixed(2):'—';
const band=z=>z?fmt(z.lo)+' – '+fmt(z.hi):'—';
const text=(id,value)=>{const el=$(id);if(el && el.textContent!==value) el.textContent=value;};
const names={SCANNING:'Memindai',WATCH:'Pantau',NO_SETUP:'Belum ada setup',APPROACHING:'Mendekati POI',
  IN_POI:'Di POI',WAIT_MSS:'Tunggu MSS',CONFIRMED:'MSS valid',WAIT_RETRACEMENT:'Tunggu retracement',
  ENTRY_READY:'Entry siap',RUNNING:'Dipantau',TP1_HIT:'TP1 tersentuh',BREAKEVEN:'BE + biaya',
  TRAILING:'Trailing M5',TP2_HIT:'TP2 tersentuh',SL_HIT:'SL tersentuh',INVALIDATED:'Batal',
  MISSED:'Terlewat',NEWS_LOCK:'Kunci berita',DAILY_GUARD:'Batas harian',DATA_INVALID:'Cek data',STOP:'Pemantauan selesai'};
const key='amyfx.mapping.liquidity.v1';
let store={costs:[.25,.10,0],log:[],position:null,pending:null};
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.costs?.length===3 && saved.costs.every(x=>Number.isFinite(x)&&x>=0) && Array.isArray(saved.log)) store=saved;
}catch{}
let current,redraw,notify,lastSyncedState='',lastWatch='',lastNotice='';
const save=()=>{try{localStorage.setItem(key,JSON.stringify(store));}catch{text('map-health','Penyimpanan lokal tidak tersedia.');}};
export const tradingCost=()=>money(store.costs.reduce((a,b)=>a+b,0));

function log(id,code,detail,time,alert=false){
  const uid=[id,code,code==='TRAILING'?detail:''].join('-');
  if(store.log.some(r=>r.uid===uid)) return;
  store.log.unshift({uid,code,detail,time});
  store.log.length=Math.min(100,store.log.length);
  save();
  if(alert) notify([{poiId:uid,type:'ADAPTIVE_'+code,title:'XAU/USD · '+names[code],body:detail}]);
}

export function bindMapScreen(refresh,dispatch){
  redraw=refresh;notify=dispatch;
  const fields=['lm-spread','lm-slip','lm-fee'].map($);
  fields.forEach((f,i)=>f.value=fmt(store.costs[i]));
  $('lm-costs').onsubmit=e=>{
    e.preventDefault();
    const costs=fields.map(f=>Number(f.value));
    if(!costs.every(x=>Number.isFinite(x)&&x>=0)) return;
    store.costs=costs;store.pending=null;save();redraw();
  };
  $('lm-start').onsubmit=e=>{
    e.preventDefault();
    const id=current?.decision.id;
    redraw();
    if(store.position || !current.decision.confirmed || current.decision.id!==id) return;
    const entry=Number($('lm-fill').value),p=current.plan;
    const rr=netRR(entry,p.sl,p.tp1,p.side,p.cost);
    const broken=p.side==='BUY'?entry<=current.decision.invalidation:entry>=current.decision.invalidation;
    if(!Number.isFinite(entry) || entry<=0 || broken || rr<1.5-1e-9 || Math.abs(entry-p.entry)>.5*Math.min(p.atr,Math.abs(p.entry-p.sl))){
      text('lm-guidance','Harga broker di luar area entry atau RR net kurang dari 1,5.');return;
    }
    const now=Date.now()/1000;
    store.lastExit=null;
    store.position=openPosition({...p,id,entry,rr},now);
    store.pending=null;
    log(id,'RUNNING',p.side+' '+fmt(entry)+' · SL '+fmt(p.sl),now);
    save();redraw();
  };
  $('lm-stop').onclick=()=>{
    const p=store.position;
    if(!p) return;
    store.position=null;
    log(p.id,'STOP',p.side+' '+fmt(p.entry),Math.floor(Date.now()/1000));
    save();redraw();
  };
}

// Process missed closed bars once. A live quote must not suppress the next closed-bar BOS.
export function monitor(position,bars,quote){
  let p=position;
  const events=[];
  for(let i=0;i<bars.length && p.remaining;i++){
    const b=bars[i];
    if(b.t<p.opened || b.t+300<=(p.lastClosed||0)) continue;
    const history=bars.slice(0,i+1);
    if(b.t>=p.through){
      p=advancePosition(p,b,history);
      events.push(...p.events);
    }else if(p.partialAt){
      const next=trailLevel(history,p);
      if(next!=null){
        p={...p,sl:next,status:'TRAILING'};
        events.push({code:'TRAILING',price:next,time:b.t+300});
      }
    }
    p={...p,lastClosed:b.t+300};
  }
  if(p.remaining && quote && quote.t>p.through){
    p=advancePosition(p,quote);
    events.push(...p.events);
  }
  return {...p,events};
}

function updatePosition(input,now){
  const p=store.position;
  if(!p || input.degraded) return;
  const bars=normalizeBars(input.m5Candles,{nowMs:input.nowMs,closedOnly:true,periodSec:300});
  const x=input.livePrice;
  const quote=Number.isFinite(x)?{t:input.tickAt/1000,o:x,h:x,l:x,c:x}:null;
  const next=monitor(p,bars,quote);
  store.position=next.remaining?next:null;
  if(!next.remaining) store.lastExit={code:next.status,price:next.exit,time:next.closed,side:next.side};
  for(const e of next.events){
    const note=e.code==='TP1_HIT'?(p.tp2?' · Tutup 50%, SL ke '+fmt(money(p.entry+(p.side==='BUY'?1:-1)*p.cost)):' · Tutup 100%'):
      e.code==='TRAILING'?' · Perbarui SL di broker':'';
    log(p.id,e.code,p.side+' '+fmt(e.price)+note,e.time,e.code!=='BREAKEVEN' && now-e.time<300);
  }
  if(next.events.length || p.lastClosed!==next.lastClosed) save();
}

import {LiveFrames} from './live-structure.js';
let decisionFrames,contextFrames;
export function renderMap(input,manual,newsNote){
  if(!contextFrames) contextFrames=new LiveFrames({getItem:k=>localStorage.getItem(k+'.context'),setItem:(k,v)=>localStorage.setItem(k+'.context',v)});
  if(!decisionFrames) decisionFrames=new LiveFrames({getItem:k=>localStorage.getItem(k+'.decisions'),setItem:(k,v)=>localStorage.setItem(k+'.decisions',v)});
  const now=Math.floor(input.nowMs/1000);
  updatePosition(input,now);
  const s=analyzeLiquidityMap({...input,contextStore:contextFrames,frameStore:decisionFrames,cost:tradingCost(),pending:store.pending});
  const {decision:d,regime:r,executionPlan:ep}=s;
  const pos=store.position;
  const native=globalThis.window?.Android;
  const blocked=!!pos || ['LOCKED','HARD_STOP'].includes(input.dailyGuard);
  const watch=tradingCost()+'-'+blocked;
  if(watch!==lastWatch){
    native?.syncMappingWatch?.(tradingCost(),blocked);
    lastWatch=watch;
  }
  const finished=d.fresh && !['CLOSED','NEWS_LOCK','DAILY_GUARD'].includes(d.code) && store.log.find(x=>['MISSED','INVALIDATED'].includes(x.code) && x.uid===d.id+'-'+x.code+'-');
  const consumed=store.log.some(x=>x.uid===d.id+'-RUNNING-');
  if(finished){
    d.confirmed=false;ep.hasSetup=false;s.plan=null;
    d.code=finished.code;d.reason='Tunggu konfirmasi baru.';
  }
  if(consumed || pos || finished){
    d.confirmed=false;ep.hasSetup=false;s.plan=null;ep.alarm=null;
    if(finished) d.stage=names[finished.code];
    else if(pos || d.fresh && !['CLOSED','NEWS_LOCK','DAILY_GUARD'].includes(d.code)) d.stage='Observasi';
  }
  if(!d.confirmed){
    d.checks['Harga entry valid']=false;
    delete ep.entry;delete ep.sl;delete ep.swingTp;delete ep.maxRunnerPrice;
  }
  if(consumed && !pos && d.fresh && !['CLOSED','NEWS_LOCK','DAILY_GUARD'].includes(d.code)){
    d.code='NO_SETUP';d.reason='Tunggu konfirmasi baru.';s.zones=[];s.poi=null;
  }
  const pending=s.plan?.tapped?{...s.plan,fillPrice:undefined,rr:netRR(s.plan.entry,s.plan.sl,s.plan.tp1,s.plan.side,s.plan.cost)}:s.plan;
  if((d.fresh || pos) && JSON.stringify(store.pending)!==JSON.stringify(pending)){
    store.pending=pending;save();
  }
  const statePayload=JSON.stringify({
    cost:tradingCost(),
    dailyGuard:['WARNING','LOCKED','HARD_STOP'].includes(input.dailyGuard)?input.dailyGuard:'OK',
    blocked,
    position:pos||null,
    pendingSetup:store.pending||null
  });
  // A quote advances the local cursor. Only sync actual position or setup changes.
  const signature=pos?JSON.stringify([tradingCost(),input.dailyGuard,pos.id,pos.status,pos.sl,pos.remaining,pos.lastClosed]):statePayload;
  if(native?.syncMappingState && (d.fresh || pos || blocked) && lastSyncedState!==signature){
    lastSyncedState=signature;
    native.syncMappingState(statePayload);
  }
  const routed=typeof native?.notifyMappingSetup==='function' && ['WAIT_RETRACEMENT','ENTRY_READY','INVALIDATED','MISSED'].includes(d.code);
  const notice=[d.id,d.code,d.expiresAt,tradingCost()].join('-');
  if(routed && !blocked && !finished && !consumed && notice!==lastNotice){
    native.notifyMappingSetup(JSON.stringify({decision:d,executionPlan:ep,cost:tradingCost(),
      pending:d.code==='WAIT_RETRACEMENT'?pending:null,range:s.range,bias:s.bias}));
    lastNotice=notice;
  }
  if(!pos && ['IN_POI','WAIT_MSS','CONFIRMED','WAIT_RETRACEMENT','ENTRY_READY','INVALIDATED','MISSED'].includes(d.code))
    log(d.id,d.code,(ep.side||'')+' · '+d.reason,now,!routed && ['IN_POI','WAIT_RETRACEMENT','ENTRY_READY'].includes(d.code));
  current=s;
  s.position=pos;
  const exit=!pos && !s.plan && d.fresh && store.lastExit?.time>=d.tf.M5.end &&
    now-store.lastExit.time<300 ? store.lastExit:null;
  const code=pos?.status||exit?.code||d.code;
  const blockedView=!d.fresh || ['NEWS_LOCK','DAILY_GUARD','CLOSED','INVALIDATED','MISSED'].includes(code) || finished || consumed;
  const z=blockedView||pos?null:s.poi;
  const p=pos||(d.confirmed?s.plan:null);
  const title=pos?'Posisi '+pos.side:exit?'Pemantauan selesai':!d.fresh?'XAU/USD':
    r.label===d.scenario?r.label:r.label+' · '+d.scenario;
  text('lm-bias',title);
  $('lm-bias').dataset.tone=pos?.side||(blockedView?'':s.phase.side||'');
  text('lm-status',pos||exit?names[code]:d.stage);
  $('lm-status').dataset.tone=pos?.side||(d.confirmed?ep.side:code==='WAIT_RETRACEMENT'?'CONFIRMED':d.stage==='Observasi'?'':'WAIT');
  text('map-story',pos?(d.fresh?'Pantau posisi di broker.':'Harga tertunda. Periksa posisi di broker.'):
    exit?exit.side+' · '+names[exit.code]+' di '+fmt(exit.price):d.reason);
  $('nav-levels').hidden=!z||!!p;
  text('nav-area-label',s.plan?'Retracement M5':z?.role==='WATCH'?'Area pantau':'Area '+(z?.side||'')+' M15');
  text('nav-area',s.plan?fmt(s.plan.entry):band(z));
  text('nav-target',fmt(s.dol?.price));
  text('nav-invalid',fmt(d.invalidation));
  const distance=s.plan?money(Math.abs(s.price-s.plan.entry)):z?.distance;
  text('nav-distance',!z||p?'':distance?'Jarak $'+fmt(distance):'Di area');
  const note=code==='NEWS_LOCK'?newsNote:code==='DAILY_GUARD'?input.dailyNote:
    input.dailyGuard==='WARNING'?input.dailyNote:code==='WAIT_RETRACEMENT'?'MSS M5 valid · 50% body displacement':
    !p && !blockedView && !z && s.range?'Range M15 · '+band(s.range):'';
  text('nav-reason',note||'');
  $('btn-adp-alarm').hidden=!Number.isFinite(ep.alarm)||!!pos||!!finished||consumed;
  if($('lm-fill').dataset.setup!==d.id){
    $('lm-fill').dataset.setup=d.id;
    $('lm-fill').value='';
  }
  $('lm-order').hidden=!p;
  if(!p){
    text('lm-guidance','');text('lm-prices','');text('lm-order-title','');
  }
  $('lm-stop').hidden=!pos;
  $('lm-start').hidden=$('lm-links').hidden=!!pos;
  if(p){
    text('lm-order-title',p.side+' · '+(pos?'Pantau posisi':'Retracement 50%')+' · '+fmt(p.rr)+'R net');
    const prices=$('lm-prices');
    const rows=[['Entry',pos?p.entry:p.fillPrice],['SL',p.sl],['TP1',p.tp1,p.first]];
    if(p.tp2) rows.push(['TP2',p.tp2,p.second]);
    if(prices.children.length!==rows.length){
      prices.replaceChildren();
      for(const [label] of rows){
        const cell=document.createElement('div');
        const caption=document.createElement('small');
        caption.textContent=label;
        cell.append(caption);
        cell.append(document.createElement('strong'));
        cell.append(document.createElement('small'));
        prices.append(cell);
      }
    }
    rows.forEach(([,value,description],i)=>{
      const parts=prices.children[i].children;
      if(parts[1].textContent!==fmt(value)) parts[1].textContent=fmt(value);
      if(parts[2].textContent!==(description||'')) parts[2].textContent=description||'';
    });
    text('lm-guidance',!d.fresh?'Data tertunda. Verifikasi langsung di broker.':p.partialAt?'TP1 tercapai. Tutup 50% dan geser SL ke '+fmt(p.sl)+'. Sisa 50% mengikuti struktur M5.':
      p.tp2?'Di TP1 tutup 50%, geser SL ke BE + biaya. Trailing setelah BOS M5.':'Di TP1 tutup 100%.');
    if(!pos) $('lm-fill').placeholder=fmt(p.fillPrice);
  }
  const frames=Object.entries(s.structure).map(([tf,x])=>tf.toUpperCase()+' '+x.label).join(' · ');
  text('lm-structure',frames+'\n'+(s.range?'Range M15 '+band(s.range)+' · EQ '+fmt(s.range.eq):'Range M15 belum terbentuk.')+
    (s.phase.boundary?'\nSwing terlindungi H4 '+fmt(s.phase.boundary):''));
  text('lm-signal',z?[z.kind+' M15'+(z.inOte?' · OTE '+band(z.ote):''),s.dol?'Tujuan '+s.dol.name+' '+fmt(s.dol.price):'',
    s.plan?'MSS M5 terkonfirmasi di '+fmt(s.plan.level)+' · batas waktu '+new Date(s.plan.expires*1000).toLocaleTimeString('id-ID',{timeZone:'Asia/Makassar'})+' WITA':
    s.signal && !s.signal.confirmed?'Swing kandidat '+fmt(s.signal.level)+' · belum terkonfirmasi':''].filter(Boolean).join('\n'):'');
  text('map-health',d.fresh?'Candle tertutup · '+(d.news==='SAFE'?'Kalender aman':newsNote||d.stage):'Menunggu pembaruan data.');
  text('lm-total','Biaya per ons · $'+fmt(tradingCost()));
  return s;
}
