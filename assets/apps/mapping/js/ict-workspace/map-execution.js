import { computeAtrSeries } from './adaptive-playbook-engine.js';
import { money,signOf,swings } from './map-structure.js';

export const stopBuffer=atr=>money(Math.min(1.5,Math.max(.4,.3*atr)));
export function displacement(bar,atr,side){
  const s=signOf(side), body=s*(bar.c-bar.o), span=bar.h-bar.l;
  const tail=s>0?bar.h-bar.c:bar.c-bar.l;
  const valid=atr>0 && span>0 && body>=.7*atr-1e-9 && body>=.6*span-1e-9 && tail<=.25*span+1e-9;
  return {valid,large:valid && body>1.2*atr+1e-9,atr,body:money(body),ratio:span>0?body/span:0};
}

// A lower high must have produced a lower low before its bullish close break (mirrored for SELL).
export function confirmation(rows,points,zone,since=zone.formed){
  const side=zone.side,s=signOf(side),n=rows.length-1,bar=rows[n];
  const touch=rows.findLastIndex(b=>b.t>=since && b.l<=zone.hi && b.h>=zone.lo);
  if(touch<0 || n<15 || rows.slice(-15).some((b,i,a)=>i && b.t-a[i-1].t!==300)) return null;
  const highs=s>0?points.high:points.low, lows=s>0?points.low:points.high;
  const firstTap=rows.findIndex(b=>b.t>=since && b.l<=zone.hi && b.h>=zone.lo);
  const impulse=displacement(bar,computeAtrSeries(rows.slice(0,n),14).at(-1),side);
  for(let i=highs.length-1;i>0;i--){
    const h=highs[i];
    if(h.known>=n || s*(h.price-highs[i-1].price)>=0) continue;
    const l=lows.findLast(p=>p.i<h.i);
    if(!l) continue;
    const leg=rows.slice(h.i+1,n);
    if(!leg.length || leg.some(b=>s*(b.c-h.price)>0)) continue;
    const edge=s>0?Math.min(...leg.map(b=>b.l)):Math.max(...leg.map(b=>b.h));
    if(s*(edge-l.price)>=0) continue;
    const afterTap=rows.slice(firstTap);
    const origin=s>0?Math.min(edge,...afterTap.map(b=>b.l)):Math.max(edge,...afterTap.map(b=>b.h));
    const swept=rows.slice(h.i+1).some(b=>s*((s>0?b.l:b.h)-l.price)<0 && s*(b.c-l.price)>0);
    const crossed=s*(bar.c-h.price)>0 && s*(rows[n-1].c-h.price)<=0;
    // OHLC alone cannot sequence a first tap and break within the same bar.
    const after=firstTap<n;
    return {side,level:h.price,origin,swept,impulse,crossed,after,time:bar.t,
      confirmed:after && crossed && impulse.valid,bar,before:rows[n-1]};
  }
  return null;
}

export function netRR(entry,sl,tp,side,cost){
  const s=signOf(side),risk=s*(entry-sl),reward=s*(tp-entry);
  if(!(risk>0 && reward>0 && cost>=0)) return -Infinity;
  return (reward-cost)/(risk+cost);
}
export function planEntry(signal,pools,cost=.35){
  const {side,bar,impulse,origin,level}=signal,s=signOf(side);
  const sl=money(origin-s*stopBuffer(impulse.atr));
  const targets=(s>0?pools.above:pools.below).filter(p=>s*(p.price-bar.c)>0);
  const first=targets[0];
  if(!first) return null;
  const second=targets.slice(1).find(p=>p.main);
  const tp1=first.price,tp2=second?.price??null;
  const base={side,sl,tp1,tp2,cost,first:first.name,second:second?.name,level,
    origin,swept:signal.swept,at:bar.t+300,signalClose:bar.c,atr:impulse.atr,
    mid:money((bar.o+bar.c)/2),expires:bar.t+300+3*300};
  return retracement(base);
}
export function retracement(base){
  const {side,sl,tp1,cost,signalClose,mid:entry}=base;
  const rr=netRR(entry,sl,tp1,side,cost);
  if(signOf(side)*(signalClose-entry)<=0 || rr<1.5-1e-9) return null;
  return {...base,method:'50% body',entry,rr};
}

export function pendingStep(plan,b){
  const s=signOf(plan.side);
  if(b.t<plan.at) return 'WAIT_RETRACEMENT';
  if(b.t>=plan.expires) return 'MISSED';
  const high=s>0?b.h:b.l,low=s>0?b.l:b.h;
  if(s*(low-plan.sl)<=0) return 'INVALIDATED';
  if(s*(high-plan.tp1)>=0) return 'MISSED';
  return s*(low-plan.entry)<=0 ? 'ENTRY_READY' : 'WAIT_RETRACEMENT';
}
export function openPosition(plan,time){
  return {...plan,opened:time,initialSL:plan.sl,risk:Math.abs(plan.entry-plan.sl)+plan.cost,
    status:'RUNNING',remaining:1,realized:0,peakR:0,through:time,events:[]};
}
export function trailLevel(rows,position){
  const {side,partialAt,sl}=position,s=signOf(side);
  const bars=rows.filter(b=>b.t>=partialAt);
  if(bars.length<5 || bars.some((b,i)=>i && b.t-bars[i-1].t!==300)) return null;
  const p=swings(bars,300), lows=s>0?p.low:p.high,highs=s>0?p.high:p.low;
  const hl=lows.at(-1),prev=lows.at(-2);
  if(!hl || !prev || hl.known>=bars.length-1 || s*(hl.price-prev.price)<=0) return null;
  const pivot=highs.findLast(h=>h.i>prev.i && h.i<hl.i);
  if(!pivot || s*(bars.at(-1).c-pivot.price)<=0 ||
      bars.slice(pivot.i+1,-1).some(b=>s*(b.c-pivot.price)>0)) return null;
  const atr=computeAtrSeries(rows.slice(0,-1),14).at(-1);
  if(!(atr>0)) return null;
  const next=money(hl.price-s*stopBuffer(atr));
  return s*(next-sl)>0 && s*(bars.at(-1).c-next)>0 ? next:null;
}

export function advancePosition(pos,bar,closedHistory=null){
  if(!pos.remaining || bar.t<pos.through || (closedHistory && bar.t<pos.opened)) return pos;
  const p={...pos,events:[]},s=signOf(p.side);
  const time=bar.t+(closedHistory?300:0);
  p.through=time;
  const r=price=>(s*(price-p.entry)-p.cost)/p.risk;
  const event=(code,price)=>p.events.push({code,price,time});
  function exit(status,price){
    p.realized+=p.remaining*r(price);
    p.remaining=0;
    p.status=status;
    p.exit=price;
    p.closed=time;
    event(status,price);
    return p;
  }
  const against=s>0?bar.l:bar.h,withTrend=s>0?bar.h:bar.l;
  if(s*(against-p.sl)<=0){
    const fill=s*(bar.o-p.sl)<0?bar.o:p.sl;
    return exit('SL_HIT',fill);
  }
  p.peakR=Math.max(p.peakR,r(withTrend));
  if(!p.partialAt && s*(withTrend-p.tp1)>=0){
    if(!p.tp2) return exit('TP1_HIT',p.tp1);
    p.partialAt=time;
    p.remaining=.5;
    p.realized=.5*r(p.tp1);
    event('TP1_HIT',p.tp1);
    p.sl=money(p.entry+s*p.cost);
    p.status='BREAKEVEN';
    event('BREAKEVEN',p.sl);
    if(closedHistory && s*(against-p.sl)<=0 && s*(bar.o-p.tp2)<0) return exit('SL_HIT',p.sl);
  }
  if(p.partialAt && s*(withTrend-p.tp2)>=0) return exit('TP2_HIT',p.tp2);
  if(p.partialAt && closedHistory){
    const next=trailLevel(closedHistory,p);
    if(next!=null){
      p.sl=next;
      p.status='TRAILING';
      event('TRAILING',next);
    }
  }
  return p;
}
