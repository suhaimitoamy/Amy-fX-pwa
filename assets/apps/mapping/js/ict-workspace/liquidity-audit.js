import {normalizeBars} from './adaptive-playbook-engine.js';
import {createIndicatorReader} from './mapping-inputs.js';
import {analyzeLiquidityMap} from './liquidity-map.js';
import {openPosition,advancePosition,pendingStep} from './map-execution.js';

// A resting limit can only fill on a later candle. Never backdate a newly confirmed gap.
export function limitOnBar(order,bar){
  if(bar.t<order.at) return {pending:order};
  const step=pendingStep(order,bar);
  if(step==='INVALIDATED'){
    // If the order was already resting, crossing the limit and stop in one bar is a loss.
    const s=order.side==='BUY'?1:-1;
    if(s*(bar.o-order.sl)>0 && s*(bar.o-order.tp1)<0) return {filled:order,stopped:true};
    return {};
  }
  if(step==='ENTRY_READY') return {filled:order};
  if(step!=='WAIT_RETRACEMENT') return {};
  return {pending:order};
}

export function backfillLiquidity({h1Candles,m15Candles,m5Candles,daily=[],cost=.35,nowMs=Date.now()}){
  const bars=(rows,periodSec)=>normalizeBars(rows,{closedOnly:true,periodSec,nowMs});
  const h=bars(h1Candles,3600),m=bars(m15Candles,900),rows=bars(m5Candles,300);
  const read=createIndicatorReader(),trades=[];
  let pending=null,pos=null;
  for(let i=19;i<rows.length;i++){
    const bar=rows[i],end=bar.t+300,history=rows.slice(Math.max(0,i-159),i+1);
    if(pos){
      pos=advancePosition(pos,bar,history);
      Object.assign(trades[0],{pnlR:pos.realized,peakR:pos.peakR,exitReason:pos.remaining?'OPEN':pos.status});
      if(pos.remaining) continue;
      pos=null;
      continue;
    }
    const frame={h1Candles:h.filter(b=>b.t+3600<=end).slice(-168),
      m15Candles:m.filter(b=>b.t+900<=end).slice(-160),m5Candles:history,nowMs:end*1000,daily};
    const {ngM15}=read({...frame,h1Candles:[],m5Candles:[]});
    const st=analyzeLiquidityMap({...frame,ngM15,cost,livePrice:bar.c,newsStatus:'REPLAY'});
    let fill=null,stopped=false;
    if(pending){
      const result=limitOnBar(pending,bar);
      if(st.decision.fresh && !st.killzone.isWeekendClosed && !st.killzone.isRollover){
        fill=result.filled;
        stopped=result.stopped;
        const range=st.range,z=pending.zone;
        const valid=range && !range.broken && pending.side===st.bias && st.poi?.leg===z?.leg && st.poi?.formed===z?.formed &&
          (!z || (z.lo>=range.lo && z.hi<=range.hi && (z.side==='BUY'?z.hi<=range.eq:z.lo>=range.eq)));
        if(!valid && !stopped) fill=null;
        pending=valid?result.pending:null;
      }else pending=null;
      if(!fill) continue;
    }else if(st.decision.confirmed) fill=st.plan;
    else pending=st.plan;
    if(!fill) continue;
    pos=openPosition(fill,end);
    trades.unshift({t:end*1000,playbookName:fill.method,killzone:st.killzone.shortLabel,
      side:fill.side,entry:fill.entry,sl:fill.sl,peakR:0,pnlR:stopped?-1:0,exitReason:stopped?'SL_HIT':'OPEN'});
    if(stopped) pos=null;
    pending=null;
  }
  const done=trades.filter(t=>t.exitReason!=='OPEN'),total=done.length;
  const gain=done.reduce((a,t)=>a+Math.max(0,t.pnlR),0),loss=done.reduce((a,t)=>a+Math.max(0,-t.pnlR),0);
  return {trades,summary:{total,open:trades.length-total,wr:total?100*done.filter(t=>t.pnlR>0).length/total:0,
    netR:gain-loss,pf:loss?gain/loss:null}};
}
