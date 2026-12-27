import {isGoldHoliday} from '../../../shared/market-time.js';
import {mountLiveStudio} from './live-studio.js';
import {fourHours} from './live-structure.js';
import {mountChartFullscreen} from './chart-fullscreen.js';
import {loadCandles} from './data.js';
import {normalize,analyze,timestamp} from './engine.js';
import {createPriceChart,DEFAULT_CHART_LAYERS} from './chart-view.js';
import {mountDisplay,renderAmy,loadDisplay,isGoldMarketOpen} from './ict-presentation.js';
import {mountEconomicEventBanner} from './economic-countdown.js';
import {updateDealingRangeBadge} from './dealing-range-badge.js';
import {startCockpitSessionPill} from '../engine/market-session-clock.js';
const $=id=>document.getElementById(id);
const CHART_LAYERS_STORAGE_KEY='amyfx.chart.layers.v1';
const LAYER_KEYS=Object.keys(DEFAULT_CHART_LAYERS);

function loadChartLayers(){
  const base={...DEFAULT_CHART_LAYERS};
  try{
    if(typeof localStorage!=='undefined'){
      const saved=JSON.parse(localStorage.getItem(CHART_LAYERS_STORAGE_KEY)||'null');
      if(saved&&typeof saved==='object'){
        for(const k of LAYER_KEYS){
          if(typeof saved[k]==='boolean')base[k]=saved[k];
        }
      }
    }
  }catch(_){}
  return base;
}

function saveChartLayers(next){
  try{
    if(typeof localStorage!=='undefined'){
      localStorage.setItem(CHART_LAYERS_STORAGE_KEY,JSON.stringify(next));
    }
  }catch(_){}
}

let context=null,display=null,driverPlan=null,scalperPlan=null;
let chart=null,drawingTool=null,controller=null,generation=0,timer=null,countdownTimer=null,overlay=null,raw=null;
let lastDrawnCandles=[];
let chartLayers=loadChartLayers();

function formatOhlcTimeWita(timeSec){
  if(!Number.isFinite(timeSec)||timeSec<=0)return '';
  try{
    const d=new Date(timeSec*1000);
    return new Intl.DateTimeFormat('id-ID',{
      timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    }).format(d)+' WITA';
  }catch(_){return '';}
}

function renderOhlcHud(info){
  const el=$('chart-ohlc-hud');
  if(!el)return;
  if(!info||!Number.isFinite(info.close)||(document.body.classList.contains('lv-active')&&!info.hovering)){
    el.innerHTML='';
    el.hidden=true;
    return;
  }
  el.hidden=false;
  const up=info.close>=info.open;
  const cls=up?'ohlc-up':'ohlc-down';
  const sign=info.diff>=0?'+':'';
  const timeTag=info.hovering&&info.time?`<span class="ohlc-time">${formatOhlcTimeWita(info.time)}</span>`:'';
  el.innerHTML=
    `${timeTag}`+
    `<span class="ohlc-pair"><em>O</em><b>${info.open.toFixed(2)}</b></span>`+
    `<span class="ohlc-pair"><em>H</em><b>${info.high.toFixed(2)}</b></span>`+
    `<span class="ohlc-pair"><em>L</em><b>${info.low.toFixed(2)}</b></span>`+
    `<span class="ohlc-pair ${cls}"><em>C</em><b>${info.close.toFixed(2)}</b></span>`+
    `<span class="ohlc-diff ${cls}">${sign}${info.diff.toFixed(2)}</span>`+
    `<span class="ohlc-range">Rng $${info.range.toFixed(2)}</span>`;
}

try{chart=createPriceChart($('chart'),{touchAxes:true});if(typeof renderOhlcHud==='function')chart.setOnCrosshairOHLC?.(renderOhlcHud);}catch{$('chart').textContent='Peta harga belum tersedia. Bukti struktur tetap dapat dibaca.';}
const studio=chart?.surface?mountLiveStudio(chart):null;
const drawingToolProxy={
  repaint:()=>drawingTool?.repaint?.(),
  setFullscreen:(isFs)=>drawingTool?.setFullscreen?.(isFs),
  isToolbarVisible:()=>Boolean(drawingTool?.isToolbarVisible?.())
};
if(!studio&&chart?.chart&&chart?.series){
  import('../../../../manual-drawing-tool.js')
    .catch(()=>import('./manual-drawing-tool.js'))
    .then(mod=>{
      if(!mod||typeof mod.createManualDrawingTool!=='function')return;
      drawingTool=mod.createManualDrawingTool({
        container:$('chart'),
        chart:chart.chart,
        series:chart.series,
        getTf:()=>$('timeframe')?.value||'M15',
        getCandles:()=>lastDrawnCandles
      });
      if(lastDrawnCandles.length)drawingTool?.setCandles?.(lastDrawnCandles);
      syncDrawButtonState();
    })
    .catch(()=>{});
}
const fullscreen=studio||mountChartFullscreen(chart,drawingToolProxy);
try{mountEconomicEventBanner();}catch(_){}
try{startCockpitSessionPill('cockpit-session-pill');}catch(_){}
$('chart-auto-price')?.addEventListener('click',()=>chart?.autoPrice());

// Manual Drawing Tool Toggle
function syncDrawButtonState(){
  const btn=$('btn-chart-draw');
  if(!btn)return;
  const vis=Boolean(drawingTool?.isToolbarVisible?.());
  btn.classList.toggle('is-active',vis);
  btn.setAttribute('aria-pressed',String(vis));
}
$('btn-chart-draw')?.addEventListener('click',()=>{
  if(!drawingTool)return;
  const next=!drawingTool.isToolbarVisible();
  drawingTool.setToolbarVisible(next);
  syncDrawButtonState();
});

// ICT Layer Popover & Presets
function syncLayerUI(){
  const activeCount=LAYER_KEYS.reduce((n,k)=>n+(chartLayers[k]?1:0),0);
  const label=$('chart-layers-label');
  if(label)label.textContent=`Layer (${activeCount})`;
  document.querySelectorAll('#chart-layer-popover [data-layer-key]').forEach(input=>{
    const key=input.dataset.layerKey;
    if(key in chartLayers)input.checked=Boolean(chartLayers[key]);
  });
  const isClean=LAYER_KEYS.every(k=>Boolean(chartLayers[k])===Boolean(DEFAULT_CHART_LAYERS[k]));
  const isAll=activeCount===LAYER_KEYS.length;
  const isBare=activeCount===0;
  document.querySelectorAll('#chart-layer-popover [data-layer-preset]').forEach(btn=>{
    const p=btn.dataset.layerPreset;
    btn.classList.toggle('is-active',(p==='clean'&&isClean)||(p==='all'&&isAll)||(p==='bare'&&isBare));
  });
}

function setLayerPopoverOpen(open){
  const popover=$('chart-layer-popover');
  const btn=$('btn-chart-layers');
  if(!popover||!btn)return;
  popover.hidden=!open;
  btn.setAttribute('aria-expanded',String(open));
  btn.classList.toggle('is-active',open);
}

$('btn-chart-layers')?.addEventListener('click',event=>{
  event.stopPropagation();
  const popover=$('chart-layer-popover');
  if(!popover)return;
  if(studio)studio.open('layers');
  else setLayerPopoverOpen(popover.hidden);
});

$('chart-layer-popover')?.addEventListener('click',event=>{
  event.stopPropagation();
  const presetBtn=event.target.closest('[data-layer-preset]');
  if(!presetBtn)return;
  const preset=presetBtn.dataset.layerPreset;
  if(preset==='clean'){
    chartLayers={...DEFAULT_CHART_LAYERS};
  }else if(preset==='all'){
    chartLayers=Object.fromEntries(LAYER_KEYS.map(k=>[k,true]));
  }else if(preset==='bare'){
    chartLayers=Object.fromEntries(LAYER_KEYS.map(k=>[k,false]));
  }
  saveChartLayers(chartLayers);
  syncLayerUI();
  draw();
});

$('chart-layer-popover')?.addEventListener('change',event=>{
  const input=event.target.closest('[data-layer-key]');
  if(!input)return;
  const key=input.dataset.layerKey;
  if(!(key in chartLayers))return;
  chartLayers={...chartLayers,[key]:Boolean(input.checked)};
  saveChartLayers(chartLayers);
  syncLayerUI();
  draw();
});

document.addEventListener('click',event=>{
  const popover=$('chart-layer-popover');
  const btn=$('btn-chart-layers');
  if(studio||!popover||popover.hidden)return;
  if(!popover.contains(event.target)&&!btn?.contains(event.target)){
    setLayerPopoverOpen(false);
  }
});

document.addEventListener('keydown',event=>{
  if(!studio&&event.key==='Escape'){
    const popover=$('chart-layer-popover');
    if(popover&&!popover.hidden)setLayerPopoverOpen(false);
  }
});

syncLayerUI();

// Candle Close Countdown (1s, visibility-aware, respects weekend closure)
function updateCandleCountdown(){
  const el=$('chart-candle-countdown');
  if(!el)return;
  const tf=$('timeframe')?.value||'M15';
  const nowSec=Date.now()/1000;
  if(!isGoldMarketOpen(nowSec)){
    el.textContent='Pasar Tutup';
    el.classList.add('is-closed');
    el.classList.remove('is-urgent');
    return;
  }
  const dur={M5:300,M15:900,H1:3600,H4:14400}[tf]||900;
  const rem=Math.max(1,dur-(Math.floor(nowSec)%dur));
  const mins=String(Math.floor(rem/60)).padStart(2,'0');
  const secs=String(rem%60).padStart(2,'0');
  el.textContent=`${tf} · ${mins}:${secs}`;
  el.classList.remove('is-closed');
  el.classList.toggle('is-urgent',rem<=60);
}

function tickCandleCountdown(){
  clearTimeout(countdownTimer);
  updateCandleCountdown();
  if(!document.hidden){
    countdownTimer=setTimeout(tickCandleCountdown,1000);
  }
}

function startCountdownTimer(){
  tickCandleCountdown();
}
startCountdownTimer();

display=mountDisplay(next=>{display=next;renderAmy(context?.amy,display,context?.news,context);draw();});
// A cached trade plan from the previous application version must not be served as current context.
try{localStorage.removeItem('amyfx.ict.mapping.v1');}catch{}
function isWeekendClosure(timeSec){
  try{
    const parts=new Intl.DateTimeFormat('en-US',{
      timeZone:'America/New_York',hourCycle:'h23',hour:'2-digit',minute:'2-digit',weekday:'short'
    }).formatToParts(new Date(timeSec*1000));
    const values=Object.fromEntries(parts.map(x=>[x.type,x.value]));
    const weekday=values.weekday,hour=Number(values.hour)+Number(values.minute)/60;
    if(weekday==='Sat')return true;
    if(weekday==='Sun')return hour<17;
    if(weekday==='Fri')return hour>=17;
    return false;
  }catch(_){
    const d=new Date(timeSec*1000),day=d.getUTCDay();
    return day===6||day===0;
  }
}
function filterCandles(values,closed,tf='M15'){
  if(!Array.isArray(values))return [];
  return values.filter(c=>{
    if(c?.amyfxSyntheticCurrent||c?.synthetic)return false;
    const t=timestamp(c.time??c.datetime??c.open_time);
    return !isWeekendClosure(t) && !isGoldHoliday(t,{M1:60,M5:300,M15:900,H1:3600,H4:3600}[tf]||900);
  });
}
// Lenient fallback so one duplicate/odd provider row cannot blank the whole chart.
function lenientCandles(values){
  const closed=!isGoldMarketOpen(Date.now()/1000);
  const map=new Map();
  for(const c of values||[]){
    if(c?.amyfxSyntheticCurrent||c?.synthetic)continue;
    const t=timestamp(c.time??c.datetime??c.open_time);
    const duration={M1:60,M5:300,M15:900,H1:3600}[$('timeframe').value]||900;
    if(isWeekendClosure(t) || isGoldHoliday(t,duration) || t+duration>Date.now()/1000)continue;
    const o={time:t,open:Number(c.open),high:Number(c.high),low:Number(c.low),close:Number(c.close)};
    if(Object.values(o).every(Number.isFinite)&&o.low>0)map.set(t,o);
  }
  return [...map.values()].sort((a,b)=>a.time-b.time);
}
function analyzeChart(input){
  if(input.tf!=='H4')return analyze(input);
  const result=fourHours(input.candles,input.now,input.activeCandle);
  result.fresh=result.fresh&&!input.degraded;
  return result;
}
function draw(degraded=false){
  const tf=$('timeframe').value;
  let result=null;
  const closed=!isGoldMarketOpen(Date.now()/1000);
  if(raw?.tf===tf&&raw.candles?.length){
    const safeCandles=filterCandles(raw.candles,closed,tf);
    const safeContext=filterCandles(raw.context||[],closed,'H1');
    try{
      result=analyzeChart({...raw,candles:safeCandles,context:safeContext,tf,now:Date.now()/1000,degraded:degraded||raw.degraded||false});
    }catch{
      const candles=tf==='H4'?[]:lenientCandles(safeCandles);
      result={candles,tf,plan:null,sourceTime:candles.at(-1)?.time||null,fresh:!raw.degraded};
    }
  }else if(context?.amy?.chartCandles?.[tf==='H4'?'H1':tf]?.length){
    const rawCandles=context.amy.chartCandles[tf==='H4'?'H1':tf]
      .filter(c=>c.is_closed!==false && c.closed!==false && c.isClosed!==false)
      .map(c=>({...c,time:c.open_time}));
    let candles=filterCandles(rawCandles,closed,tf);
    if(tf!=='H4'){
      try{candles=normalize(candles,tf,Date.now()/1000).candles;}
      catch{candles=lenientCandles(candles);}
    }
    const lastTime=candles.at(-1)?.time||0;
    const ageSec=Math.floor(Date.now()/1000)-lastTime;
    const maxFresh=tf==='H1'?7200:tf==='M5'?1200:2700;
    const isFresh=closed||(lastTime>0&&ageSec<=maxFresh);
    if(tf==='H4'){
      try{result=analyzeChart({tf,candles,now:Date.now()/1000,degraded:!context.fresh||context.degraded||context.staleFallback});}catch{}
    }else result={candles,tf,plan:null,sourceTime:lastTime||null,fresh:isFresh && !!context.fresh && !context.degraded && !context.staleFallback};
  }
  if(!result||!result.candles?.length){
    if($('chart-price'))$('chart-price').textContent='—';
    studio?.empty(tf,degraded);
    if(degraded&&$('source'))$('source').textContent='Belum ada candle. Periksa koneksi lalu tekan Perbarui.';
    return;
  }
  lastDrawnCandles=result.candles;
  const activePlan=driverPlan||scalperPlan||context?.amy?.plan||overlay||result.plan;
  const presentation={settings:display||loadDisplay(),amy:context?.amy,context,candles:result.candles,tf,layers:chartLayers};
  presentation.live=studio?.update(result,closed,degraded||raw?.degraded);
  chart?.draw(result,activePlan,presentation);
  drawingTool?.setCandles?.(result.candles);
  updateCandleCountdown();
  const last=result.candles.at(-1);
  const tick = Number(window.amyfxTickAt);
  const currentLive=tick<=Date.now()+5000 && Date.now()-tick < 90000 ? Number(window.amyfxCurrentPrice) : NaN;
  const reference=result.lastHour||last;
  const displayPrice=(!closed&&Number.isFinite(currentLive)&&currentLive>0)?currentLive:reference?.close;
  if(closed&&last&&Number.isFinite(last.close)){
    window.amyfxCurrentPrice=reference.close;
  }
  if($('chart-price'))$('chart-price').textContent=displayPrice?displayPrice.toFixed(2):'—';
  if (!closed) {
    const seed=tf==='H4'?result.activeCandle:raw?.tf===tf ? raw.activeCandle : null;
    if (Number.isFinite(currentLive)) chart?.updateActiveCandle?.(currentLive,tick,seed);
    else if(seed) chart?.updateActiveCandle?.(seed.close,raw.receivedAt,seed);
  }
  if(displayPrice&&Number.isFinite(displayPrice)&&typeof window.AmyPriceAlertManager?.setPreviousPrice==='function'&&window.AmyPriceAlertManager.getPreviousPrice?.()==null){
    window.AmyPriceAlertManager.setPreviousPrice(displayPrice);
  }
  studio?.quote(displayPrice);
  renderAmy(context?.amy, display||loadDisplay(), context?.news, context);
  const dr = window.amyfxLastDealingRange || context?.m15?.dealingRange || context?.amy?.levels?.dealingRange || context?.dealingRange;
  if(displayPrice&&$('chart-dealing-range-badge')){
    updateDealingRangeBadge($('chart-dealing-range-badge'), displayPrice, dr);
  }
  if($('source')){
    const timeStr=new Date((result.lastHour?.time||result.sourceTime||last.time)*1000).toLocaleString('id-ID',{timeZone:'Asia/Makassar',hour12:false});
    if(closed){
      const statusText=isGoldHoliday(Date.now()/1000)?'Pasar Tutup (Hari Libur)':isWeekendClosure(Date.now()/1000)?'Pasar Tutup (Akhir Pekan)':'Pasar Tutup';
      $('source').textContent=`${statusText} · Candle Terakhir ${timeStr} WITA`;
    }else{
      $('source').textContent=result.fresh?'Candle terkini':'Referensi lama';
    }
  }
  if($('chart-note'))$('chart-note').textContent='';
  const coverage=$('ict-coverage');
  if(coverage){
    const k=context?.amy?.levels,p=context?.amy?.pivots;
    coverage.textContent=k?`MO: ${k.midnightStatus} · Asia: ${k.asiaStatus} · Pivot ${display?.pivotTf||'D'}: ${p?.[display?.pivotTf||'D']?'tersedia':'data periode belum lengkap'} · Bias M15 / trigger M5 tertutup`:'Menunggu konteks server; visual keputusan belum tersedia.';
  }

  // Sinkronisasi otomatis Snapshot Likuiditas ke Market Intel
  try {
    const k=context?.amy?.levels||context?.levels||{};
    const lvlList=[];
    if(Number.isFinite(k.bsl))lvlList.push({kind:'high',level:k.bsl,used:false,sourceTime:last?.time||Date.now()/1000,confirmed:last?.time||Date.now()/1000});
    if(Number.isFinite(k.pdh))lvlList.push({kind:'high',level:k.pdh,used:false,sourceTime:last?.time||Date.now()/1000,confirmed:last?.time||Date.now()/1000});
    if(Number.isFinite(k.ssl))lvlList.push({kind:'low',level:k.ssl,used:false,sourceTime:last?.time||Date.now()/1000,confirmed:last?.time||Date.now()/1000});
    if(Number.isFinite(k.pdl))lvlList.push({kind:'low',level:k.pdl,used:false,sourceTime:last?.time||Date.now()/1000,confirmed:last?.time||Date.now()/1000});
    if(lvlList.length>0&&displayPrice){
      const snap={
        model:'ICT-SWEEP-MSS-FVG-1',
        tf,
        signal:'WAIT',
        fresh:true,
        sourceTime:last?.time||Math.floor(Date.now()/1000),
        capturedAt:Date.now(),
        close:displayPrice,
        levels:lvlList,
        reason:'Peta likuiditas tersinkronisasi dari Cockpit Mapping.',
        plan:null
      };
      localStorage.setItem('amyfx.ict.mapping.v1',JSON.stringify(snap));
    }
  }catch(_){}
}
function applyLivePrice(price, timestamp){
  if(!Number.isFinite(price)||price<=0)return;
  if(!isGoldMarketOpen(Date.now()/1000))return;
  if (!Number.isFinite(timestamp) || timestamp < (window.amyfxTickAt || 0) ||
      timestamp > Date.now()+5000 || Date.now()-timestamp>90000) return;
  window.amyfxTickAt=timestamp;
  window.amyfxCurrentPrice=price;
  if($('chart-price'))$('chart-price').textContent=price.toFixed(2);
  chart?.updateActiveCandle?.(price,timestamp);
  window.AmyPriceAlertManager?.acceptAlarmTick?.({price,timestamp});
  studio?.quote(price);
  if(!window.__lastV6TickRender||Date.now()-window.__lastV6TickRender>2000){
    window.__lastV6TickRender=Date.now();
    renderAmy(context?.amy,display||loadDisplay(),context?.news,context);
  }
  const dr=window.amyfxLastDealingRange||context?.m15?.dealingRange||context?.amy?.levels?.dealingRange||context?.dealingRange;
  if($('chart-dealing-range-badge')){
    updateDealingRangeBadge($('chart-dealing-range-badge'),price,dr);
  }
}
window.addEventListener('amyfx:twelvedata-price',event=>{
  const detail=event?.detail;
  applyLivePrice(Number(detail?.price),Number(detail?.timestamp));
});
window.addEventListener('amyfx:live-price-display',event=>{
  const detail=event?.detail;
  if(detail?.source==='mapping-sse')return;
  applyLivePrice(Number(detail?.price),Number(detail?.capturedAt));
});
function startBrowserLivePriceStream(){
  if(typeof window==='undefined'||window.Android||window.AmyLivePrice||window.__amyFxSseStarted)return;
  if(typeof EventSource!=='function')return;
  window.__amyFxSseStarted=true;
  const proto=typeof location!=='undefined'?String(location.protocol||''):'';
  const isHttpOrigin=proto==='http:'||proto==='https:';
  const primaryUrl=isHttpOrigin?'/api/live-price':'https://amy-fx.vercel.app/api/live-price';
  const fallbackUrl='https://amy-fx.vercel.app/api/live-price';
  let usingFallback=!isHttpOrigin;
  let errorCount=0;
  let es=null;
  const connectStream=(streamUrl)=>{
    try{
      if(es){try{es.close();}catch(_){}}
      es=new EventSource(streamUrl);
      es.onmessage=(event)=>{
        try{
          const data=JSON.parse(event.data);
          if(data&&data.event==='status'){
            window.__amyFxLiveWsStatus=data;
            return;
          }
          if(!isGoldMarketOpen(Date.now()/1000))return;
          const liveNum=Number(data?.price);
          if(data&&Number.isFinite(liveNum)&&liveNum>0){
            errorCount=0;
            const ts=Number(data.timestamp)||Date.now();
            if(data.event==='price' && Number.isFinite(Number(data.timestamp)))
              window.dispatchEvent(new CustomEvent('amyfx:price-tick',{detail:data}));
            window.__amyFxLiveWsStatus={status:'SUBSCRIBED',source:data.source||'TWELVE_DATA_WEBSOCKET',price:liveNum,timestamp:ts};
            applyLivePrice(liveNum,ts);
            window.dispatchEvent(new CustomEvent('amyfx:live-price-display',{
              detail:{price:liveNum,capturedAt:ts,source:'mapping-sse'}
            }));
          }
        }catch(_){}
      };
      es.onerror=()=>{
        errorCount+=1;
        if(!usingFallback&&errorCount>=3&&streamUrl!==fallbackUrl){
          usingFallback=true;
          connectStream(fallbackUrl);
        }
      };
    }catch(_){}
  };
  connectStream(primaryUrl);
}
startBrowserLivePriceStream();
window.addEventListener('amyfx:driver-plan',event=>{driverPlan=event.detail||null;draw();});
window.addEventListener('amyfx:assistant-plan',event=>{driverPlan=event.detail||null;draw();});
window.addEventListener('amyfx:scalper-plan-updated',event=>{scalperPlan=event.detail||null;if(lastDrawnCandles.length)draw();});
window.addEventListener('amyfx:driver-setups',event=>{if(driverPlan){const s=(event.detail||[]).find(s=>s.id===driverPlan.id);driverPlan=s?{id:s.id,entry:s.entry,sl:s.stopLoss,tp:s.target,label:s.driverName}:null;draw();}});
window.addEventListener('amyfx:market-context',event=>{context=event.detail;window.amyfxLastContext=context;if(!context)driverPlan=null;renderAmy(context?.amy,display,context?.news,context);const scenario=context?.primary;
  overlay=scenario?.area?{area:scenario.area,invalidation:scenario.invalidation,target:scenario.target}:null;
  const currentDr = window.amyfxLastDealingRange || context?.m15?.dealingRange || context?.amy?.levels?.dealingRange || context?.dealingRange;
  const currentPrice = Number(window.amyfxCurrentPrice) || parseFloat($('chart-price')?.textContent) || 0;
  if($('chart-dealing-range-badge') && currentPrice > 0){
    updateDealingRangeBadge($('chart-dealing-range-badge'), currentPrice, currentDr);
  }
  draw();});
function getStoredCandlesInfo(timeframe){
  if(timeframe==='H4')timeframe='H1';
  try{
    if(typeof localStorage==='undefined')return null;
    const rawData=localStorage.getItem(`amyfx.mapping.candles.${timeframe}`);
    if(!rawData)return null;
    const parsed=JSON.parse(rawData);
    if(Array.isArray(parsed?.values)&&parsed.values.length>0){
      const age=Date.now()-(parsed.time||0);
      return {
        candles:parsed.values,
        time:parsed.time||0,
        outdated:age>48*3600*1000
      };
    }
  }catch(_){}
  return null;
}
function getStoredCandles(timeframe){
  return getStoredCandlesInfo(timeframe)?.candles||null;
}
function getRefreshInterval(tf){
  if(!isGoldMarketOpen(Date.now()/1000))return 300000;
  const durationSec={M1:60,M5:300,M15:900,H1:3600,H4:14400}[tf]||900;
  const now=Date.now();
  const nextClose=(Math.floor(now/(durationSec*1000))+1)*(durationSec*1000)+5000;
  const msUntilClose=nextClose-now;
  return Math.min(120000,Math.max(15000,msUntilClose+7000));
}
function schedule(){
  clearTimeout(timer);
  if(!document.hidden){
    const tf=$('timeframe')?.value||'M15';
    const interval=isGoldMarketOpen(Date.now()/1000)?getRefreshInterval(tf):300000;
    timer=setTimeout(refresh,interval);
  }
}
async function refresh(){
  const id=++generation;controller?.abort();controller=new AbortController();const request=controller;
  const timeout=setTimeout(()=>request.abort(),35000),tf=$('timeframe').value;
  $('refresh').disabled=true;$('refresh').classList.add('is-loading');if($('chart-error')){ $('chart-error').textContent=''; $('chart-error').style.color=''; }
  if(raw)draw();
  try{
    const [response,h1Loaded,m5Response]=await Promise.all([
      loadCandles(tf==='H4'?'H1':tf,request.signal),
      tf==='H1'||tf==='H4'?Promise.resolve(null):loadCandles('H1',request.signal).catch(()=>({candles:[],degraded:true})),
      (tf==='M15'?loadCandles('M5',request.signal).catch(()=>null):Promise.resolve(null))
    ]);
    if(id!==generation)return;
    const h1Context=tf==='H1'||tf==='H4'?response:(h1Loaded||{candles:[],degraded:true});
    const closed=!isGoldMarketOpen(Date.now()/1000);
    const candles=filterCandles(response.candles,closed,tf);
    const contextCandles=filterCandles(h1Context.candles,closed,'H1');
    if(m5Response?.candles?.length){
      window.amyfxLastCandlesM5=filterCandles(m5Response.candles,closed,'M5');
    }else if(tf==='M5'){
      window.amyfxLastCandlesM5=candles;
    }
    const seed=response.activeCandle, receivedAt=Date.now();
    const period={M1:60,M5:300,M15:900,H1:3600,H4:3600}[tf];
    const activeCandle=seed && !response.degraded && timestamp(seed.datetime)===Math.floor(receivedAt/1000/period)*period
      ? { time:timestamp(seed.datetime),open:+seed.open,high:+seed.high,low:+seed.low,close:+seed.close } : null;
    const next={candles,context:contextCandles,tf,activeCandle,receivedAt,degraded:response.degraded||h1Context.degraded};
    const result=analyzeChart({...next,now:Date.now()/1000});
    const previous=raw?analyzeChart({...raw,now:Date.now()/1000}):null;
    if(!result.candles.length||(previous&&raw?.tf===next.tf&&result.sourceTime<previous.sourceTime))throw Error('Candle tidak lengkap atau lebih lama');
    raw=next;window.amyfxLastCandles=candles;
    draw();
    if(response.outdated||response.isExpired){
      if($('chart-error')){
        const dateStr=response.cachedTime?new Date(response.cachedTime).toLocaleDateString('id-ID'):'Lampau';
        $('chart-error').textContent=`Mode Offline: Menampilkan data arsip (${dateStr}). Hubungkan internet untuk aksi harga terkini.`;
        $('chart-error').style.color='#f59e0b';
      }
    }
  }catch{
    if(id!==generation)return;
    const storedInfo=getStoredCandlesInfo(tf);
    if(!raw||!raw.candles?.length){
      if(storedInfo?.candles&&storedInfo.candles.length>0){
        const closed=!isGoldMarketOpen(Date.now()/1000);
        raw={candles:filterCandles(storedInfo.candles,closed,tf),context:filterCandles(getStoredCandles('H1')||[],closed,'H1'),tf,degraded:true};
      }
    }
    if(raw)raw.degraded=true;
    draw(true);
    if($('chart-error')){
      if(storedInfo?.outdated){
        const dateStr=storedInfo.time?new Date(storedInfo.time).toLocaleDateString('id-ID'):'Lampau';
        $('chart-error').textContent=`Mode Offline: Menampilkan data arsip (${dateStr}). Hubungkan internet untuk aksi harga terkini.`;
        $('chart-error').style.color='#f59e0b';
      }else{
        $('chart-error').textContent='Pembaruan gagal. Menggunakan data cache lokal.';
        $('chart-error').style.color='';
      }
    }
  }finally{clearTimeout(timeout);if(id===generation){$('refresh').disabled=false;$('refresh').classList.remove('is-loading');schedule();}}
}
window.setTab=name=>{
  if(name!=='Dashboard')fullscreen?.close();
  const tab=['Dashboard','Analyze','Advisor','History'].includes(name)?name:'Dashboard';
  document.querySelectorAll('.panel').forEach(el=>el.hidden=el.id!==tab);
  document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-selected',String(el.dataset.tab===tab)));
  if(tab==='Dashboard')chart?.resize();
  if(tab==='Advisor'&&typeof window.initAdvisorPanel==='function')window.initAdvisorPanel();
};
document.querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>window.setTab(el.dataset.tab)));
$('refresh').addEventListener('click',()=>{refresh();window.dispatchEvent(new CustomEvent('amyfx:refresh-context'));});
$('btn-custom-price-alert')?.addEventListener('click',()=>{
  if(typeof window.AmyPriceAlertManager?.openAddAlertDialog==='function'){
    window.AmyPriceAlertManager.openAddAlertDialog();
  }
});
$('btn-chart-custom-price-alert')?.addEventListener('click',()=>{
  if(typeof window.AmyPriceAlertManager?.openAddAlertDialog==='function'){
    window.AmyPriceAlertManager.openAddAlertDialog();
  }
});
$('btn-plan-price-alert')?.addEventListener('click',()=>{
  const plan=driverPlan||context?.amy?.assistant?.plan||context?.amy?.plan;
  const prefill=plan?.entry||null;
  if(typeof window.AmyPriceAlertManager?.openAddAlertDialog==='function'){
    window.AmyPriceAlertManager.openAddAlertDialog(prefill);
  }
});
function syncGoldTfButtons(activeTf){
  document.querySelectorAll('.gold-tf-btn[data-gold-tf]').forEach(btn=>{
    const isActive=btn.dataset.goldTf===activeTf;
    btn.classList.toggle('is-active',isActive);
    btn.setAttribute('aria-pressed',String(isActive));
  });
}
document.querySelectorAll('.gold-tf-btn[data-gold-tf]').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const targetTf=btn.dataset.goldTf;
    const selectEl=$('timeframe');
    if(!selectEl||!targetTf||selectEl.value===targetTf)return;
    selectEl.value=targetTf;
    syncGoldTfButtons(targetTf);
    selectEl.dispatchEvent(new Event('change',{bubbles:true}));
  });
});
$('timeframe').addEventListener('change',()=>{
  const newTf=$('timeframe').value;
  syncGoldTfButtons(newTf);
  const stored=getStoredCandles(newTf);
  if(stored&&stored.length>0){
    const closed=!isGoldMarketOpen(Date.now()/1000);
    raw={candles:filterCandles(stored,closed,newTf),context:filterCandles(getStoredCandles('H1')||[],closed,'H1'),tf:newTf,degraded:true};
  }else{
    raw=null;
  }
  drawingTool?.setTf?.(newTf);
  updateCandleCountdown();
  chart?.reset();draw();refresh();
});
syncGoldTfButtons($('timeframe')?.value||'M15');
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    generation++;controller?.abort();clearTimeout(timer);clearTimeout(countdownTimer);
  }else{
    startCountdownTimer();
    refresh();
  }
});
window.addEventListener('pagehide',()=>{generation++;controller?.abort();clearTimeout(timer);clearTimeout(countdownTimer);});
window.addEventListener('pageshow',event=>{if(event.persisted){startCountdownTimer();refresh();}});
window.addEventListener('online',refresh);
window.setTab(new URLSearchParams(location.search).get('route')||location.hash.slice(1)||'Dashboard');
const initialStored=getStoredCandles($('timeframe')?.value||'M15');
if(initialStored&&initialStored.length>0){
  const closed=!isGoldMarketOpen(Date.now()/1000);
  raw={candles:filterCandles(initialStored,closed,$('timeframe')?.value||'M15'),context:filterCandles(getStoredCandles('H1')||[],closed,'H1'),tf:$('timeframe')?.value||'M15',degraded:true};
}
import('./details-persistence.js')
  .then(mod=>mod?.initDetailsPersistence?.())
  .catch(()=>{});
draw();refresh();


