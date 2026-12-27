import {LiveFrames,paintStructure,zoneKey,side,price,edgeName} from './live-structure.js';
import {resolveSyncedProfileAccount} from './lot-calculator.js';
import {isGoldMarketOpen} from './ict-presentation.js';

const id=k=>document.getElementById(k);
const paths={
  pencil:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4M13 21h8',
  grab:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
  more:'M4 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  eye:'M2 12Q12-2 22 12 12 26 2 12M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  magnet:'M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0ZM4 9h5M15 9h5',
  star:'m12 2 3 6.6 7 .9-5.2 5 1.3 7L12 18l-6.1 3.5 1.3-7-5.2-5 7-.9Z',
  undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
  redo:'m15 5 6 6-6 6m5-6H10q-7 0-7 8',
  close:'m6 6 12 12M6 18 18 6',follow:'M4 12h15m-6-6 6 6-6 6M21 5v14',
  map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',
  layers:'m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  expand:'M3 10V3h7M14 21h7v-7M3 3l7 7m11 11-7-7',shrink:'M10 3v7H3m11 11v-7h7M3 3l7 7m11 11-7-7',
  alarm:'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 2 4 0',
  assistant:'M3 4h18v13H9l-6 4zM8 9h8m-8 4h5',
  tree:'M4 4v13h5M4 7h5m3-3h8v6h-8zm0 10h8v6h-8z'
};
const svg=(name,path)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path||paths[name]||paths.pencil}"/></svg>`;
const button=(k,label,content=label)=>`<button type="button" data-r="${k}" aria-label="${label}">${content}</button>`;
const icon=(k,label,key=k)=>button(k,label,svg(key));
const titles={map:'Mapping Live',draw:'Alat gambar',editor:'Properti objek',tree:'Daftar objek',tf:'Timeframe',layers:'Layer chart',more:'Lainnya'};
const times={H4:'4j',H1:'1j',M15:'15m',M5:'5m'};
const roles={H4:'Arah utama',H1:'Struktur intraday',M15:'Area pantau',M5:'Reaksi lokal'};
const localTime=t=>new Date(t*1000).toLocaleString('id-ID',{timeZone:'Asia/Makassar',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+' WITA';
const row=(name,value)=>`<div class="lv-row"><span>${name}</span><strong>${value}</strong></div>`;
const pill=(dir,label)=>`<span class="lv-tone" data-dir="${dir}">${label}</span>`;
const band=z=>price(z.lo)+' – '+price(z.hi);

function describe(v,selected){
  if(!v || !Number.isFinite(v.end))return '<p>Menunggu candle tertutup untuk timeframe ini.</p>';
  const {tf,dir,range:r,event:e,pct}=v;
  const area=pct==null?'':pct>100?'Di atas range':pct<0?'Di bawah range':pct>50?'Premium':pct<50?'Discount':'Equilibrium';
  const s=window.AmyAdaptivePlaybook;
  const c=v.context;
  const note=c.phase+' · '+c.reason;
  let html=`<div class="lv-intro"><small>${roles[tf]} · ${tf}</small>
    <div>${pill(dir,side(dir))} <span>${c.detail}</span></div><p>${note}</p><small>${s?.context?.narrative||''}</small></div>`;
  if(e)html+=row(e.type+' '+tf+' · '+c.impulse,pill(e.dir,side(e.dir))+' · '+price(e.level));
  if(Number.isFinite(v.guard))html+=row(dir>0?'Protected Low':'Protected High',price(v.guard));
  if(c.candidates.length)html+=row('Kandidat',c.candidates.map(p=>p.kind+' '+price(p.price)).join(' · '));
  if(c.ote)html+=row('OTE '+tf,c.ote.map(price).join(' – '));
  if(!r || r.broken)html+=`<p class="lv-wait">${r?'Range ditembus oleh penutupan candle.':'Range belum terbentuk.'} Menunggu pasangan swing mayor baru.</p>`;
  else {
    html+=`<h3>Range terkunci · ${tf}</h3>`+row('ERL · '+edgeName(r.high),price(r.hi))+
      `<div class="lv-meter"><i style="left:${Math.max(0,Math.min(100,pct))}%"></i></div>`+
      row(area+' · '+pct.toFixed(0)+'%','EQ '+price(r.eq))+row('ERL · '+edgeName(r.low),price(r.lo));
    if(v.dol&&c.valid&&s?.decision?.fresh)html+=row('Potensi DOL',v.dol.name+' · '+price(v.dol.price));
    html+=`<h3>IRL · Zona di dalam range</h3>`;
    if(!v.zones.length)html+='<p>Belum ada OB, FVG, BB atau IFVG di dalam range ini.</p>';
    for(const z of v.zones){
      const on=zoneKey(z)===selected;
      html+=`<button type="button" class="lv-zone" data-zone="${zoneKey(z)}" aria-pressed="${on}">
        <span>${pill(z.dir,z.kind+' · '+side(z.dir))}<small>${z.status}</small></span>
        <strong>${band(z)}</strong></button>`;
      if(on)html+=`<p>Terbentuk ${localTime(z.formed)} · ${z.kind==='BB'?'OB berbalik setelah sweep':z.kind==='IFVG'?'FVG ditembus dan berbalik':z.kind==='OB'?'Order block':'Fair value gap'}. ${z.touch?'Sentuhan pada '+localTime(z.touch)+'.':''}</p>`;
    }
    if(v.minor.length)html+='<h3>Likuiditas minor</h3>'+v.minor.slice(0,3).map(p=>row(p.label,price(p.price))).join('');
  }
  if(s?.context){
    html+='<details><summary>Level sesi dan periode</summary>';
    for(const p of s.context.sessions)html+=row(p.label,price(p.price)+(p.used?' · terambil':''));
    if(!s.context.weekSource)html+=row('PWH / PWL','Tidak tersedia');
    if(!s.context.levels.pdh)html+=row('PDH / PDL','Tidak tersedia');
    html+='</details>';
  }
  if(v.sweeps.length)html+='<h3>Sweep terakhir</h3>'+v.sweeps.slice(0,2).map(p=>row(p.label+' · '+price(p.price),localTime(p.at))).join('');
  return html+`<small>Penutupan terakhir · ${localTime(v.end)}</small>`;
}

function importDrawings(c,storage){
  if(!storage || storage.getItem(c.storageKey)!=null)return;
  for(const [tf,sec] of Object.entries({H1:3600,M15:900,M5:300})){
    let items;
    try{items=JSON.parse(storage.getItem('amyfx.manual_drawings.'+tf));}catch{continue;}
    if(!Array.isArray(items))continue;
    for(const d of items){
      const type={zone:'rectangle',line:'horizontal',target100:d?.isBuy?'longPosition':'shortPosition'}[d?.type];
      if(!type)continue;
      const time=d.points?.[0]?.time||d.time||Math.floor(Date.now()/1000);
      const points=d.type==='target100'?[{time,price:d.entry},{time:time+sec*6,price:d.tp},{time:time+sec*6,price:d.sl}]:
        d.points||[{time,price:d.price}];
      const obj=c.model.normalizeDrawing({type,points,frames:[tf],style:d.style||{color:d.color}});
      if(obj)c.drawings.push(obj);
    }
  }
  c.saveDrawings();
}

export function mountLiveStudio(view){
  const c=view.surface,root=id('gold-chart-workspace'),stage=root.querySelector('.gold-chart-stage');
  const node=(cls,html='')=>{
    const el=document.createElement('div');
    el.className=cls;el.innerHTML=html;
    return el;
  };
  let storage;
  try{storage=window.localStorage;importDrawings(c,storage);}catch{}
  const read=(k,fallback)=>{try{return JSON.parse(storage.getItem('amyfx.live.tools.'+k))??fallback;}catch{return fallback;}};
  const save=(k,v)=>{try{storage.setItem('amyfx.live.tools.'+k,JSON.stringify(v));}catch{}};
  const frames=new LiveFrames(storage),hits=[];
  let frame,targetMode=false,tf='M15',selected=null,tab='frame',sheet=null,focus=false,base,px,fresh=false,tools,notifier,origin;
  const header=node('rs-header',`<div class="lv-pair">
    <div><i></i>Emas / Dolar AS · <span id="lv-interval">15m</span></div>
    <div class="lv-ticker"><span id="lv-move"></span><span id="lv-feed">Memuat</span></div></div>`);
  const ribbon=node('lv-ribbon',button('map','Buka Mapping Live',svg('map')+
    '<b>Mapping</b><span id="lv-state">Memuat</span>'+svg('next')));
  const nav=node('rs-nav',button('tf','Timeframe','<b id="lv-tf">M15</b>'+svg('down'))+
    icon('undo','Urungkan')+icon('redo','Ulangi')+icon('more','Lainnya'));
  const shade=node('rs-shade',`<div class="rs-sheet" role="dialog" aria-modal="true" aria-labelledby="lv-title">
    <div class="rs-grip"></div><div class="rs-title"><h2 id="lv-title"></h2>${icon('close','Tutup')}</div>
    <div class="rs-body"></div></div>`);
  const body=shade.querySelector('.rs-body');
  shade.hidden=true;
  const panes={};
  for(const key of Object.keys(titles)){
    const pane=panes[key]=node('rs-pane lv-'+key);
    pane.hidden=true;body.append(pane);
  }
  panes.map.innerHTML=`<div class="lv-tabs">${button('frame','Struktur')+button('setup','Setup')}</div>
    <div id="lv-frames"></div><div id="lv-read"></div><div id="lv-setup" hidden><div id="lv-checks"></div></div>`;
  panes.more.innerHTML=button('tree','Daftar objek',svg('tree')+'Daftar objek')+button('assistant','Asisten Amy',svg('assistant')+'Asisten Amy');
  const tfSeg=root.querySelector('.gold-tf-seg');
  const alarm=id('btn-chart-custom-price-alert'),expand=id('chart-fullscreen'),drawer=id('btn-chart-draw'),layers=id('btn-chart-layers');
  alarm.innerHTML=svg('alarm');expand.innerHTML=svg('expand');drawer.innerHTML=svg('pencil');
  layers.replaceChildren(id('chart-layers-label'));layers.insertAdjacentHTML('afterbegin',svg('layers'));
  header.prepend(id('amyfxNavBack'));
  header.querySelector('.lv-ticker').prepend(id('chart-price'));
  header.append(alarm,expand);
  ribbon.append(id('chart-candle-countdown'));
  nav.children[1].before(drawer,layers);
  panes.layers.append(id('chart-layer-popover'));
  window.AmyIndicators?.button(panes.layers);
  id('chart-auto-price').querySelector('span').textContent='Kembali ke harga terbaru';
  panes.more.prepend(id('refresh'),id('chart-auto-price'));
  panes.more.append(id('cockpit-session-pill'),id('source'),id('chart-error'),id('amyfxNavForward'));
  panes.more.lastChild.append('Maju');
  const overlay=node('lv-overlays',`<div class="rs-tools" hidden></div><div class="rs-favorites" hidden></div>
    <button type="button" id="rsHint" hidden></button><div id="rsRisk" hidden></div>
    <button type="button" id="rsFollow" aria-label="Ke candle terbaru" hidden>${svg('follow')}</button>
    <div id="lv-message" hidden role="status"></div><div id="lv-empty">Memuat XAU/USD…</div>`);
  stage.append(...overlay.children);
  const old=node('lv-legacy');
  old.hidden=true;old.append(...root.children);
  root.append(header,stage,ribbon,nav,shade,old);
  id('app').append(root);
  id('lv-setup').prepend(document.querySelector('.nav-decision'));
  id('nav-details').querySelector('summary').after(node('lv-note','Setup live menggunakan range kerja M15 dan konfirmasi M5. Range terkunci di tab Struktur menggambarkan swing mayor pada timeframe yang dipilih.'));
  id('lv-frames').append(tfSeg);
  document.body.classList.add('rs-active','lv-active');
  function toast(text){
    const box=id('lv-message');box.textContent=text;box.hidden=false;
    clearTimeout(notifier);notifier=setTimeout(()=>box.hidden=true,2400);
  }
  function syncStatus(){
    const market=isGoldMarketOpen(Date.now()/1000);
    const age=Date.now()-Number(window.amyfxTickAt);
    const streaming=market && fresh && age>=-5000 && age<90000;
    const feed=id('lv-feed');
    feed.textContent=!market?'Tutup':streaming?'Live':frame?'Tertunda':'Menunggu';
    feed.classList.toggle('live',streaming);
    const state=id('lm-status');
    id('lv-state').textContent=state.textContent;
    id('lv-state').dataset.tone=state.dataset.tone||'';
    if(sheet==='map' && tab==='setup')renderChecks();
    if(sheet==='map' && tab==='frame')renderFrame();
  }
  function renderChecks(){
    const checks=window.AmyAdaptivePlaybook?.decision?.checks;
    const el=id('lv-checks');
    if(!checks){el.replaceChildren();return;}
    const key=JSON.stringify(checks);
    if(el.dataset.key===key)return;
    el.dataset.key=key;
    const heading=document.createElement('h3');
    heading.textContent='Konfirmasi setup live';
    el.replaceChildren(heading);
    let waiting=false;
    for(const [name,ok] of Object.entries(checks)){
      const line=node('lv-row'),status=document.createElement('strong');
      status.textContent=waiting?'Menunggu':ok?'Terpenuhi':'Belum';
      status.dataset.dir=waiting?0:ok?1:-1;
      line.append(name,status);el.append(line);
      if(!ok)waiting=true;
    }
  }
  function currentView(quote){
    const context=window.AmyAdaptivePlaybook?.context;
    if(frame&&context?.view&&context.frames[tf]?.end===frame.bars.at(-1)?.t+frame.sec)return context.view(tf,quote);
    return frame?.view(quote);
  }
  function renderFrame(){
    const el=id('lv-read');
    const v=currentView(px??frame?.bars.at(-1)?.c);
    const html=(frame?.cacheFailed?'<p>Histori lokal gagal disimpan.</p>':'')+describe(v,selected);
    if(el.lastMarkup!==html){el.innerHTML=html;el.lastMarkup=html;}
  }
  function switchTab(next){
    tab=next;
    for(const b of panes.map.querySelectorAll('.lv-tabs button'))b.setAttribute('aria-pressed',String(b.dataset.r===tab));
    id('lv-frames').hidden=id('lv-read').hidden=tab!=='frame';
    id('lv-setup').hidden=tab!=='setup';
    if(tab==='frame')renderFrame();else renderChecks();
    body.scrollTop=0;
  }
  function close(){
    if(!sheet)return;
    shade.hidden=true;
    id('chart-layer-popover').hidden=true;
    layers.setAttribute('aria-expanded','false');
    sheet=null;
    if(origin?.isConnected)origin.focus({preventScroll:true});
  }
  function open(key){
    if(!panes[key])return;
    if(!sheet)origin=document.activeElement;
    sheet=key;
    for(const [k,p] of Object.entries(panes))p.hidden=k!==key;
    if(key==='tf')panes.tf.append(tfSeg);
    if(key==='map'){id('lv-frames').append(tfSeg);switchTab(tab);}
    id('chart-layer-popover').hidden=key!=='layers';
    layers.setAttribute('aria-expanded',String(key==='layers'));
    id('lv-title').textContent=titles[key];
    tools?.prepare(key);
    if(key==='editor'){
      for(const cb of panes.editor.querySelectorAll('#rsVisibility input')){
        if(!Object.hasOwn(times,cb.value)){cb.checked=false;cb.parentElement.hidden=true;}
      }
    }
    shade.hidden=false;
    body.scrollTop=0;
    shade.querySelector('[data-r=close]').focus({preventScroll:true});
  }
  function updateHint(){
    const drawing=targetMode || c.activeTool && c.activeTool!=='select';
    id('rsHint').hidden=!drawing;
    if(drawing)id('rsHint').textContent=(targetMode?'Ketuk harga · 100 pip':tools?.name(c.activeTool)||'Gambar')+'  ×';
    drawer.setAttribute('aria-pressed',String(!!drawing));
    id('rsFollow').hidden=c.followReplay || !!drawing;
    nav.querySelector('[data-r=undo]').disabled=!c.history.length;
    nav.querySelector('[data-r=redo]').disabled=!c.redoHistory.length;
    tools?.refresh();
  }
  tools=window.AmyStudioTools.mount({chart:c,id,svg,button,icon,panes,close,open,stage,read,save,toast,updateHint,
    risk:()=>resolveSyncedProfileAccount().riskPct,
    getSessionStats:()=>({currentBalanceUsd:resolveSyncedProfileAccount().balanceUsd}),
    waitingTap:()=>targetMode,cancelTap:()=>{targetMode=false;}});
  panes.draw.querySelector('details').insertAdjacentHTML('beforebegin',button('target100','Proyeksi manual · 100 pip'));
  c.onChartTap=point=>{
    if(!targetMode || !Number.isFinite(point.time) || !Number.isFinite(point.price) || !px)return;
    targetMode=false;
    const entry=+price(point.price),dir=entry<=px?1:-1,time=point.time+6*c.options.timeframeSeconds;
    c.addDrawing(dir>0?'longPosition':'shortPosition',[
      {time:point.time,price:entry},{time,price:entry+dir*10},{time,price:entry-dir*3.5}
    ]);
    updateHint();
  };
  c.onDrawingState=updateHint;
  updateHint();
  function toggleFocus(){
    focus=!focus;
    root.classList.toggle('lv-focus',focus);
    expand.setAttribute('aria-pressed',String(focus));
    expand.setAttribute('aria-label',focus?'Keluar dari fokus':'Fokus chart');
    expand.innerHTML=svg(focus?'shrink':'expand');
    view.setFullscreen(focus);
    requestAnimationFrame(()=>view.resize());
  }
  function back(){
    if(document.querySelector('.amyfx-alert-overlay'))return false;
    if(sheet)close();
    else if(targetMode || c.activeTool || c.selectedId){targetMode=false;c.setTool(null);}
    else if(focus)toggleFocus();
    else return false;
    return true;
  }
  const previousBack=window.__amyfxPageBackHandler;
  window.__amyfxPageBackHandler=()=>back()||previousBack?.()||false;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !e.defaultPrevented && back())e.preventDefault();
    if(sheet && e.key==='Tab'){
      const inputs=[...shade.querySelectorAll('button,input,select,textarea,summary,a[href]')].filter(el=>el.offsetWidth && !el.disabled && el.tabIndex>=0);
      if(e.shiftKey && document.activeElement===inputs[0]){e.preventDefault();inputs.at(-1)?.focus();}
      if(!e.shiftKey && document.activeElement===inputs.at(-1)){e.preventDefault();inputs[0]?.focus();}
    }
  });
  let grip;
  shade.onpointerdown=e=>{
    if(e.target.closest('.rs-grip,.rs-title') && !e.target.closest('button')){
      grip=e.clientY;shade.setPointerCapture(e.pointerId);
    }
  };
  shade.onpointerup=e=>{if(e.clientY-grip>55)close();grip=undefined;};
  shade.onpointercancel=()=>grip=undefined;
  shade.onclick=e=>{if(e.target===shade)close();};
  expand.onclick=toggleFocus;
  drawer.onclick=()=>open('draw');
  id('rsHint').onclick=()=>{targetMode=false;c.setTool(null);};
  id('rsFollow').onclick=()=>id('chart-auto-price').click();
  for(const key of ['refresh','chart-auto-price'])id(key).addEventListener('click',()=>{
    close();
    if(key==='chart-auto-price'){
      c.chart.applyOptions({timeScale:{shiftVisibleRangeOnNewBar:true}});
      requestAnimationFrame(updateHint);
    }
  });
  tfSeg.addEventListener('click',e=>{if(sheet==='tf' && e.target.closest('[data-gold-tf]'))close();});
  id('timeframe').addEventListener('change',()=>{
    tf=id('timeframe').value;
    targetMode=false;frame=null;selected=null;fresh=false;base=px=null;hits.length=0;
    id('lv-tf').textContent=tf;
    id('lv-interval').textContent=times[tf];
    id('lv-move').textContent='';
    id('chart-ohlc-hud').hidden=true;
    c.chart.applyOptions({timeScale:{shiftVisibleRangeOnNewBar:true}});
    if(sheet==='map')renderFrame();
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const k=b.dataset.r;
    if(b.dataset.zone){
      selected=selected===b.dataset.zone?null:b.dataset.zone;
      renderFrame();view.invalidate();return;
    }
    if(k==='close')close();
    if(k==='target100'){
      close();targetMode=true;c.setTool(null);updateHint();
    }
    if(k==='map'){
      const s=window.AmyAdaptivePlaybook;
      tab=s?.position || s?.decision?.confirmed || s?.plan?'setup':'frame';
    }
    if(k==='setup'||k==='frame')switchTab(k);
    if(Object.hasOwn(titles,k))open(k);
    if(k==='assistant'){close();id('amy-local-fab')?.click();}
    if(k==='undo'||k==='redo'){c[k]();updateHint();}
  });
  c.chart.subscribeClick(({point})=>{
    if(!point || targetMode || c.activeTool || c.selectedId || sheet)return;
    const hit=hits.find(h=>point.x>=h.x && point.x<=h.right && point.y>=h.top && point.y<=h.bottom);
    if(hit){selected=hit.key;tab='frame';open('map');view.invalidate();
      id('lv-read').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'});}
  });
  window.addEventListener('amyfx:liquidity-map',syncStatus);
  window.addEventListener('offline',()=>{fresh=false;syncStatus();});
  window.addEventListener('resize',()=>view.resize());
  requestAnimationFrame(()=>view.resize());
  return {open,close,syncStatus,
    empty(_,failed){
      frame=null;fresh=false;hits.length=0;
      id('lv-empty').hidden=false;
      id('lv-empty').textContent=failed?'Candle belum tersedia. Buka Lainnya untuk memperbarui.':'Memuat XAU/USD…';
      syncStatus();
    },
    update(result,closed,degraded){
      tf=result.tf;
      frame=frames.update(tf,result.candles);
      if(selected && !frame?.zones.some(z=>zoneKey(z)===selected))selected=null;
      fresh=!!result.fresh && !degraded && !closed;
      const useLast=closed && tf==='H4' && result.lastHour?.time>result.candles.at(-1)?.time+10800;
      base=result.candles.at(closed && !useLast?-2:-1)?.close;
      id('lv-empty').hidden=true;
      return {paint:args=>window.AmyIndicators?.ict(c)!==false && paintStructure(currentView(px??base),hits,selected,args)};
    },
    quote(value){
      px=value;
      const move=id('lv-move');
      if(base>0 && Number.isFinite(px)){
        const diff=px-base;
        move.textContent=(diff>=0?'+':'')+price(diff)+' ('+(diff/base*100).toFixed(2)+'%)';
        move.dataset.dir=Math.sign(diff);
        id('chart-price').dataset.dir=Math.sign(diff);
      }else move.textContent='';
      syncStatus();
    }
  };
}
