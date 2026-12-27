import {trackStructure,describeFrame} from '../../../../mapping/js/ict-workspace/market-context.js';
// Shared closed-bar state. Each call to push consumes exactly one completed candle.
export const periods={H4:14400,H1:3600,M15:900,M5:300};
const last=a=>a.at(-1);
const money=n=>Math.round(n*100);
const sides=['high','low'];
const sign=k=>k==='high'?1:-1;
const edge=(bar,k)=>k==='high'?bar.h:bar.l;
const between=(n,r)=>r && n>r.lo && n<r.hi;
const inside=(z,r)=>r && z.lo>=r.lo && z.hi<=r.hi;
function keep(items,item,max){
  items.push(item);
  if(items.length>max) items.shift();
}

export class ReplayFrame {
  constructor(tf){
    this.tf=tf;
    this.sec=periods[tf];
    this.count=0;
    this.dir=0;
    this.bars=[];
    this.points={high:[],low:[],majorHigh:[],majorLow:[],events:[]};
    this.pools=[];
    this.sweeps=[];
    this.zones=[];
    this.history=[];
    this.broken=[];
    this.range=null;
    this.seen={high:new Set(),low:new Set()};
  }

  pivot(key,a,b,c){
    const s=sign(key),price=edge(b,key);
    if(s*(price-edge(a,key))<=0 || s*(price-edge(c,key))<=0) return;
    const p={time:b.t,price,known:c.t+this.sec,i:this.count-2};
    const list=this.points[key];
    const x=list.at(-2),y=last(list);
    if(x && s*(y.price-x.price)>0 && s*(y.price-price)>0){
      const majors=key==='high'?this.points.majorHigh:this.points.majorLow;
      keep(majors,{...y,known:p.known},4);
    }
    keep(list,p,5);
    const eq=this.seen[key].has(money(price));
    this.seen[key].add(money(price));
    const label=eq?(s>0?'EQH':'EQL'):(s>0?'BSL':'SSL');
    p.label=label;
    this.pools.push({...p,key,label});
  }

  liquidity(bar){
    this.pools=this.pools.filter(p=>{
      const s=sign(p.key);
      if(s*(edge(bar,p.key)-p.price)<0) return true;
      if(s*(edge(bar,p.key)-p.price)>0 && s*(bar.c-p.price)<=0)
        keep(this.sweeps,{...p,at:bar.t},16);
      return false;
    });
    for(const key of sides){
      for(const p of this.points[key]){
        if(sign(key)*(edge(bar,key)-p.price)>=0) this.markEdge(p,key,bar);
      }
    }
  }

  markEdge(p,key,bar){
    const s=sign(key);
    const distance=s*(edge(bar,key)-p.price);
    if(distance<0) return;
    if(!p.hit) p.hit=bar.t;
    if(distance>0 && s*(bar.c-p.price)<=0 && !p.sweep) p.sweep=bar.t;
    if(s*(bar.c-p.price)>0 && !p.breach) p.breach=bar.t;
  }

  lock(bar){
    const r=this.range;
    if(r && !r.broken){
      for(const key of sides) this.markEdge(r[key],key,bar);
      if(bar.c>r.hi || bar.c<r.lo){
        r.broken=true;
        r.breakAt=bar.t+this.sec;
        r.out=bar.c>r.hi?'high':'low';
        keep(this.broken,{...r},8);
      }
      return;
    }
    const high=last(this.points.majorHigh),low=last(this.points.majorLow);
    if(!high || !low || high.price<=low.price) return;
    if(r && (r.out==='high'?high:low).time<r.breakAt-this.sec) return;
    if(high.breach || low.breach || bar.c>high.price || bar.c<low.price) return;
    const formed=bar.t+this.sec;
    this.range={reason:r?'Close di luar range dan swing mayor baru':'Dua swing mayor terkonfirmasi',high:{...high},low:{...low},hi:high.price,lo:low.price,
      eq:(high.price+low.price)/2,formed,from:Math.min(high.time,low.time),broken:false};
  }

  addZone(kind,dir,lo,hi,origin,bar,source){
    if(!(hi>lo) || this.zones.some(z=>z.kind===kind && z.lo===lo && z.hi===hi && z.dir===dir)) return;
    this.zones.push({kind,dir,lo,hi,origin,formed:bar.t+this.sec,source,status:'Fresh'});
  }

  updateZones(bar){
    const active=this.zones;
    this.zones=[];
    for(const z of active){
      const buy=z.dir===1;
      const invalid=buy?bar.c<z.lo:bar.c>z.hi;
      const touched=bar.h>=z.lo && bar.l<=z.hi;
      if(!z.touch && touched) z.touch=bar.t;
      if(invalid){
        z.status='Invalid';
        z.invalid=bar.t+this.sec;
        keep(this.history,z,48);
        if(z.kind==='FVG') this.addZone('IFVG',-z.dir,z.lo,z.hi,z.origin,bar,z.formed);
        if(z.kind==='OB' && this.sweeps.some(p=>p.key===(buy?'high':'low') && p.at>=z.origin && p.at<bar.t))
          this.addZone('BB',-z.dir,z.lo,z.hi,z.origin,bar,z.formed);
        continue;
      }
      if(touched && z.status!=='Termitigasi'){
        if(buy?bar.l<=z.lo:bar.h>=z.hi){
          z.status='Termitigasi';
          z.mitigated=bar.t;
        }else z.status='Tersentuh';
      }
      this.zones.push(z);
    }
  }

  event(bar,prev){
    const {majorHigh,majorLow,high,low,events}=this.points;
    const major=this.sec>=3600;
    const highs=major?majorHigh:high,lows=major?majorLow:low;
    const top=last(highs),bottom=last(lows);
    if(!this.dir && highs.length>=2 && lows.length>=2){
      const up=Math.sign(top.price-highs.at(-2).price);
      if(up===Math.sign(bottom.price-lows.at(-2).price)) this.dir=up;
    }
    const dir=top && !top.crossed && bar.c>top.price && prev.c<=top.price?1:
      bottom && !bottom.crossed && bar.c<bottom.price && prev.c>=bottom.price?-1:0;
    if(!dir) return;
    const pivot=dir>0?top:bottom,origin=dir>0?bottom:top;
    pivot.crossed=true;
    keep(events,{dir,type:this.dir===-dir?'MSS':'BOS',time:bar.t,
      level:pivot.price,from:pivot.time,origin:origin && {...origin}},12);
    this.dir=dir;
    if(!origin) return;
    const ob=this.bars.findLast(b=>b.t>=origin.time-this.sec && b.t<bar.t && dir*(b.c-b.o)<0);
    if(ob && dir*(bar.c-(dir>0?ob.h:ob.l))>0) this.addZone('OB',dir,ob.l,ob.h,ob.t,bar);
  }

  push(bar){
    this.count++;
    const a=this.bars.at(-2),b=last(this.bars);
    keep(this.bars,bar,this.tf==='H1'?300:200);
    const contiguous=a && bar.t-b.t===this.sec && b.t-a.t===this.sec;
    this.liquidity(bar);
    this.updateZones(bar);
    if(contiguous){
      for(const k of sides) this.pivot(k,a,b,bar);
      if(b.c>b.o) this.addZone('FVG',1,a.h,bar.l,a.t,bar);
      if(b.c<b.o) this.addZone('FVG',-1,bar.h,a.l,a.t,bar);
    }
    // A major may predate its confirmation by several bars.
    for(const key of sides){
      const p=last(key==='high'?this.points.majorHigh:this.points.majorLow);
      if(p) this.markEdge(p,key,bar);
    }
    if(b){trackStructure(this,bar,b);this.event(bar,b);}
    this.lock(bar);
  }

  view(price,context=describeFrame(this)){
    const {tf,points:p,range:r}=this;
    const {dir,event,guard,trend}=context;
    const active=r && !r.broken;
    const byDistance=(a,b)=>Math.abs(price-a.price)-Math.abs(price-b.price);
    const minor=this.pools.filter(x=>active && between(x.price,r)).sort(byDistance).slice(0,16);
    const external=this.pools.filter(x=>active && (x.price<r.lo || x.price>r.hi)).sort(byDistance).slice(0,6);
    // Once a range forms, newer or closer candles never reorder its existing zones.
    const zones=this.zones.filter(z=>active && inside(z,r)).sort((a,b)=>
      Number(a.status==='Termitigasi')-Number(b.status==='Termitigasi') ||
      Math.abs(a.formed-r.formed)-Math.abs(b.formed-r.formed) || a.formed-b.formed);
    const target=dir>0?'high':'low';
    const dol=active && dir && !r[target].hit && dir*(r[target].price-price)>0?
      {name:dir>0?'ERL High':'ERL Low',price:r[target].price}:null;
    const pct=active?100*(price-r.lo)/(r.hi-r.lo):null;
    return {tf,dir,price,guard,context,end:last(this.bars)?.t+this.sec,
      trend,
      event:event && {...event},range:r && {...r,high:{...r.high},low:{...r.low}},pct,dol,
      minor,external,zones:zones.map(z=>({...z})),history:this.history.slice().reverse(),sweeps:this.sweeps.slice().reverse(),
      previous:last(this.broken),lastHigh:last(p.high)?.price,lastLow:last(p.low)?.price};
  }
}
