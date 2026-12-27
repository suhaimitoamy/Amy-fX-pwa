const last = rows => rows.at(-1);
export const money = n => Math.round((n + Number.EPSILON)*100)/100;
export const signOf = side => side==='BUY' ? 1 : -1;
export const distance = (z,p) => Math.max(0,z.lo-p,p-z.hi);
export const overlaps = (a,b) => a && b && a.lo<=b.hi && a.hi>=b.lo;
const extreme=(x,y,s)=>s*(x-y)>0;

export function swings(bars,seconds) {
  const high=[],low=[],majorHigh=[],majorLow=[];
  function add(list,major,i,key,s) {
    const price=bars[i][key];
    if (!extreme(price,bars[i-1][key],s) || !extreme(price,bars[i+1][key],s)) return;
    const pivot={price,i,time:bars[i].t,known:i+1};
    list.push(pivot);
    const a=list.at(-3),b=list.at(-2);
    if(a && extreme(b.price,a.price,s) && extreme(b.price,price,s))
      major.push({...b,known:i+1});
  }
  for(let i=1;i<bars.length-1;i++){
    if(seconds && (bars[i].t-bars[i-1].t!==seconds || bars[i+1].t-bars[i].t!==seconds)) continue;
    add(high,majorHigh,i,'h',1);
    add(low,majorLow,i,'l',-1);
  }
  return {high,low,majorHigh,majorLow};
}

export function structure(bars,seconds,major=false){
  const points=swings(bars,seconds);
  const highs=major?points.majorHigh:points.high, lows=major?points.majorLow:points.low;
  let dir=0,hi=0,lo=0,top,bottom;
  const events=[];
  for(let i=1;i<bars.length;i++){
    if(highs[hi]?.known===i) top=highs[hi++];
    if(lows[lo]?.known===i) bottom=lows[lo++];
    if(!dir && hi>=2 && lo>=2){
      const a=Math.sign(top.price-highs[hi-2].price), b=Math.sign(bottom.price-lows[lo-2].price);
      if(a===b) dir=a;
    }
    const bar=bars[i],prev=bars[i-1];
    const s=top && bar.c>top.price && prev.c<=top.price && !top.broken ? 1 :
      bottom && bar.c<bottom.price && prev.c>=bottom.price && !bottom.broken ? -1 : 0;
    if(!s) continue;
    const pivot=s>0?top:bottom, origin=s>0?bottom:top;
    pivot.broken=true;
    events.push({i,time:bar.t,dir:s,level:pivot.price,type:dir===-s?'MSS':'BOS',origin});
    dir=s;
  }
  return {...points,dir,events,label:dir>0?'Bullish':dir<0?'Bearish':'Netral'};
}

export function dealingRange(m15,points) {
  const h=last(points.majorHigh), l=last(points.majorLow);
  if(!h || !l || h.price<=l.price) return null;
  const hi=h.price,lo=l.price;
  return {hi,lo,eq:(hi+lo)/2,from:Math.min(h.time,l.time),
    formed:m15[Math.max(h.known,l.known)].t+900,
    broken:last(m15).c>hi || last(m15).c<lo};
}

export function activeOte(bars,events,side){
  const s=signOf(side);
  const e=events.findLast(b=>b.dir===s && b.origin);
  if(!e) return null;
  const start=e.origin.price;
  const leg=bars.slice(e.i);
  if(leg.some(b=>s*(b.c-start)<=0)) return null;
  const end=s>0?Math.max(...leg.map(b=>b.h)):Math.min(...leg.map(b=>b.l));
  if((end-start)*s<=0) return null;
  const p=end-(end-start)*0.618,q=end-(end-start)*0.786;
  return {lo:money(Math.min(p,q)),hi:money(Math.max(p,q)),start,end,time:e.time};
}

export function chooseZone(zones,side,range,ote,price){
  if(!range || range.broken) return null;
  const candidates=zones.filter(z=>z.side===side && z.hi>z.lo && z.lo>=range.lo && z.hi<=range.hi &&
    (side==='BUY'? z.hi<=range.eq : z.lo>=range.eq));
  const merged=[];
  for(const ob of candidates.filter(z=>z.kind==='OB')){
    for(const gap of candidates.filter(z=>z.kind==='FVG')){
      const lo=Math.max(ob.lo,gap.lo),hi=Math.min(ob.hi,gap.hi);
      if(hi>lo) merged.push({lo,hi,side,kind:'OB + FVG',formed:Math.max(ob.formed,gap.formed)});
    }
  }
  return [...merged,...candidates].map(z=>{
    const inOte=!!overlaps(z,ote);
    const rank=(inOte?1:3)+(z.kind==='OB + FVG'?0:1);
    return {...z,rank,inOte,ce:money((z.hi+z.lo)/2),distance:money(distance(z,price))};
  }).sort((a,b)=>a.rank-b.rank || a.distance-b.distance || b.formed-a.formed)[0] || null;
}

export function extractZones(bars,events) {
  const zones=[];
  function add(i,side,kind,lo,hi){
    const formed=bars[i].t+900;
    if(hi<=lo || zones.some(z=>z.side===side && z.kind===kind && z.lo===lo && z.hi===hi)) return;
    // Keep a first tap visible for M5 confirmation. A full fill or a second visit retires the zone.
    let visits=0,inside=false;
    for(const b of bars.slice(i+1)){
      if(side==='BUY'?b.l<=lo:b.h>=hi) return;
      const touching=b.l<=hi && b.h>=lo;
      if(touching && !inside && ++visits>1) return;
      inside=touching;
    }
    zones.push({side,kind,lo,hi,formed});
  }
  for(let i=2;i<bars.length;i++){
    const a=bars[i-2],b=bars[i-1],c=bars[i];
    if(c.t-a.t!==1800 || b.t-a.t!==900) continue;
    if(b.c>b.o) add(i,'BUY','FVG',a.h,c.l);
    if(b.c<b.o) add(i,'SELL','FVG',c.h,a.l);
  }
  for(const {dir,i,origin} of events){
    if(!origin) continue;
    const ob=bars.slice(Math.max(0,origin.i-1),i).findLast(b=>dir*(b.c-b.o)<0);
    if(ob && dir*(bars[i].c-(dir>0?ob.h:ob.l))>0)
      add(i,dir>0?'BUY':'SELL','OB',ob.l,ob.h);
  }
  return zones;
}

export function poolsFor({m5,m15,p5,p15,range,ng,price}) {
  const above=[],below=[],taken=[];
  function add(level,name,s,main,used=false) {
    if(!Number.isFinite(level) || level<=0) return;
    const priceLevel=money(level);
    const p={price:priceLevel,name,main};
    if(used || s*(priceLevel-price)<=0){taken.push(p);return;}
    const list=s===1?above:below;
    const peer=list.find(x=>x.price===priceLevel);
    if(!peer) list.push(p);
    else if(main && !peer.main) Object.assign(peer,p);
  }
  const k=ng?.keyLevels || {};
  for(const [key,name,s] of [['pdh','PDH',1],['pdl','PDL',-1],['asiaHigh','Asia High',1],['asiaLow','Asia Low',-1]]){
    const hit=m5.some(b=>b.t>=last(m15).t+900 && (s>0?b.h>=k[key]:b.l<=k[key]));
    add(k[key],name,s,true,k[key+'Consumed'] || hit);
  }
  for(const [key,s] of [['high',1],['low',-1]]){
    const high=s===1;
    const used=(level,bar)=>high?bar.h>=level:bar.l<=level;
    const majors=high?p15.majorHigh:p15.majorLow;
    const edge=last(majors);
    if(range && edge) add(edge.price,high?'ERL High':'ERL Low',s,true,
      m15.some(b=>b.t>edge.time && used(edge.price,b)) || m5.some(b=>b.t>=edge.time+900 && used(edge.price,b)));
    for(const [bars,points,tf,sec] of [[m15,p15,'M15',900],[m5,p5,'M5',300]]){
      const pivots=points[key];
      for(const pivot of pivots){
        const level=pivot.price;
        const swept=bars.some(b=>b.t>pivot.time && used(level,b)) ||
          (tf==='M15' && m5.some(b=>b.t>=pivot.time+sec && used(level,b)));
        if(swept) continue;
        const eq=pivots.some(x=>x.i<pivot.i && money(x.price)===money(level));
        const label=eq?(high?'EQH':'EQL'):(high?'BSL':'SSL');
        const inside=range && level>range.lo && level<range.hi;
        add(level,(inside?'IRL · ':'')+label+' '+tf,s,tf==='M15' && !inside);
      }
    }
  }
  above.sort((a,b)=>a.price-b.price);
  below.sort((a,b)=>b.price-a.price);
  return {above,below,taken};
}

export function navigatorPhase(h4,h1,m15,range,bars,hourly){
  const dir=h4.dir;
  const guard=h4.events.findLast(e=>e.dir===dir && e.origin)?.origin.price ??
    (dir>0?h4.majorLow:h4.majorHigh).at(-1)?.price;
  const boundary=dir?guard:null;
  const intact=dir && Number.isFinite(boundary) && dir*(last(hourly)?.c-boundary)>0;
  if(range?.broken) return {name:'Breakout',boundary};
  if(range){
    const tolerance=(range.hi-range.lo)*.1;
    const recent=bars.slice(-12);
    const retested=(points,edge)=>points.slice(-2).length===2 &&
      points.slice(-2).every(p=>Math.abs(p.price-edge)<=tolerance);
    if(recent.length===12 && recent.every(b=>b.c>=range.lo && b.c<=range.hi) &&
       retested(m15.high,range.hi) && retested(m15.low,range.lo))
      return {name:'Ranging',boundary};
  }
  if(!intact || !h1.dir) return {name:'Transisi',boundary};
  const side=dir>0?'BUY':'SELL';
  if(dir!==h1.dir) return {name:'Koreksi',boundary,watch:side};
  return {name:m15.dir===-dir?'Pullback':'Tren',boundary,side};
}

export function impulseZone(bars,points,m5,range,side,price){
  if(!range || range.broken || !side) return null;
  const s=signOf(side);
  const leg=points.events.findLast(e=>e.dir===s && e.origin);
  if(!leg || bars.slice(leg.i).some(b=>s*(b.c-leg.origin.price)<=0)) return null;
  // Rank at the first eligible close, so later quotes and OTE extensions cannot move the POI.
  const first=Math.max(range.formed,leg.time+900);
  for(const known of new Set([first,Math.max(first,leg.time+1800)])){
    if(known>last(bars).t+900) break;
    const past=bars.filter(b=>b.t+900<=known);
    const candidates=extractZones(past,[leg]).filter(z=>z.formed>leg.origin.time &&
      z.formed<=leg.time+1800 && z.side===side);
    const ote=activeOte(past,[leg],side);
    const zone=chooseZone(candidates,side,range,ote,last(past).c);
    if(!zone) continue;
    const edge=s>0?zone.lo:zone.hi;
    if(s*(price-edge)<=0 || m5.some(b=>b.t>=zone.formed && s*((s>0?b.l:b.h)-edge)<=0)) return null;
    let visits=0,inside=false;
    for(const bar of bars){
      if(bar.t<zone.formed) continue;
      if(s*((s>0?bar.l:bar.h)-edge)<=0) return null;
      const touch=bar.l<=zone.hi && bar.h>=zone.lo;
      if(touch && !inside && ++visits>1) return null;
      inside=touch;
    }
    return {...zone,known,leg:leg.time,ote,distance:money(distance(zone,price))};
  }
  return null;
}
