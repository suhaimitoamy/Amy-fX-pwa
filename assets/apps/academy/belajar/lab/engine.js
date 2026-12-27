import {analyzeLiquidityMap} from '../../../mapping/js/ict-workspace/liquidity-map.js';
import {structure,money} from '../../../mapping/js/ict-workspace/map-structure.js';
import {openPosition,advancePosition} from '../../../mapping/js/ict-workspace/map-execution.js';
import {aggregateBarsByPeriod} from '../../../mapping/js/ict-workspace/adaptive-playbook-engine.js';

export const modes={
 tap:['Tap to Identify',7], structure:['Draw the Structure',9], zone:['Draw the Zone',30],
 hunt:['Liquidity Hunt',22], fib:['Fibonacci dan OTE',28], replay:['Candle-by-Candle Decision',59],
 manage:['Trade Management Simulator',52], blind:['Blind Mapping Challenge',56]
};
export const key='amyfx.academy.chart.v1';
export function record(stats,id,ok){
 const prev=stats[id]||{total:0,right:0,debt:0};
 return {...stats,[id]:{total:prev.total+1,right:prev.right+Number(ok),debt:Math.max(0,prev.debt+(ok?-1:2))}};
}
export function recommend(stats){
 return Object.keys(modes).sort((a,b)=>(stats[b]?.debt||0)-(stats[a]?.debt||0)||
 (stats[a]?.total||0)-(stats[b]?.total||0))[0];
}

// Synthetic XAU/USD variants of the Mapping regression case.
export function scene(n){
  const now=Date.UTC(2026,11,17,12)/1000;
  const bars=(n,step,fn)=>Array.from({length:n},(_,i)=>{let x=fn(i);return {t:now-(n-i)*step,o:x,h:x+1,l:x-1,c:x}});
  const h1Candles=bars(168,3600,i=>90+.1*i+Math.sin(i*.4)*2+Math.cos(i*.12)*4);
  const m15Candles=bars(100,900,i=>105+Math.sin(i*1.5)*2+Math.cos(i*.33)*5);
  const m5Candles=bars(40,300,i=>104);
  const inputs={h1Candles,m15Candles,m5Candles,nowMs:now*1000,livePrice:104,newsStatus:'SAFE'};
  for(const [i,x] of [99,101,104,106,109,107,104,103].entries()){
  const b=m15Candles[92+i];Object.assign(b,{o:x-0.5,c:x,l:x-1,h:x+1})}
  for(const [i,[o,h,l,c]] of [[105,106,104,105],[105,110,104.5,105],[104,104.1,102.5,103],[103,104.5,103,104],[104,104,102,102.5],[102.5,105.3,102.4,105]].entries()){
  Object.assign(m5Candles[34+i],{o,h,l,c})}
  const p=x=>money(2300+(n%2?210-x:x)+Math.floor(n/2)*8);
  for(const rows of [h1Candles,m15Candles,m5Candles])for(const b of rows){
   const [h,l]=[p(b.h),p(b.l)];
   Object.assign(b,{o:p(b.o),h:Math.max(h,l),l:Math.min(h,l),c:p(b.c)});
}

if(n>=2) inputs.m5Candles.at(-1).c=p(103);
inputs.livePrice=m5Candles.at(-1).c;
m15Candles.splice(98,2,...aggregateBarsByPeriod(m5Candles.slice(-6),900));
m5Candles.splice(0,34,...m15Candles.slice(-14,-2).flatMap(b=>[0,1,2].map(i=>({t:b.t+300*i,o:i?b.c:b.o,c:b.c,h:i===1?b.h:Math.max(b.o,b.c),l:i===1?b.l:Math.min(b.o,b.c)}))));
h1Candles.splice(143,25,...aggregateBarsByPeriod(m15Candles,3600));
const map=analyzeLiquidityMap(inputs), st=structure(m15Candles,900);
return {inputs,map,st,ote:map.otes[map.bias],frames:{H4:aggregateBarsByPeriod(h1Candles),H1:h1Candles,M15:m15Candles,M5:m5Candles}};
}

export function replay({inputs,map},step){
 const rows=inputs.m5Candles.slice(0,38+step);
 const pending=step===5?map.plan:null;
 if(pending){
   const {entry,at,signalClose:o}=pending;
   rows.push({t:at,o,h:Math.max(o,entry)+.1,l:Math.min(o,entry)-.1,c:entry});
 }
 const last=rows.at(-1),end=last.t+300;
 const result=analyzeLiquidityMap({...inputs,pending,nowMs:end*1000,livePrice:last.c,
   m5Candles:rows,m15Candles:inputs.m15Candles.filter(b=>b.t+900<=end),
   h1Candles:inputs.h1Candles.filter(b=>b.t+3600<=end)});
 return {rows:rows.slice(-12),result,done:step===5||step===4&&!result.plan};
}

export function simulation(n){
 const start=Date.UTC(2026,11,17,6,10)/1000;
 const p=x=>money(n%2?4800-x:x);
 const rows=Array.from({length:14},(_,i)=>({t:start+(i-14)*300,o:2400,c:2400,h:2401,l:2399}));
 let pos=openPosition({side:n%2?'SELL':'BUY',entry:2400,sl:p(2398),tp1:p(2404),tp2:p(2407.5),cost:.35},start);
 const path=[[2403.8,2399.4,2403.4],[2404.2,2403.1,2403.8],[2404,2403,2403.2],
   [2403.7,2402,2403.5],[2405.2,2403.3,2404.3],[2404.5,2402.8,2403.3],
   [2405.4,2403.1,2404.9],[2406,2404.5,2405.6],[2408,2405,2407.6]];
 if(n===1)path.splice(3,6,[2403.6,2400,2400.2]);
 if(n===2)path.splice(1,8,[2403.5,2397,2397.8]);
 if(n===3)path[8]=[2406,2401,2402];
 return path.map(([h,l,c],i)=>{
   const b={t:start+i*300,o:rows.at(-1).c,h:Math.max(p(h),p(l)),l:Math.min(p(h),p(l)),c:p(c)};
   rows.push(b);
   const before=pos;
   pos=advancePosition(pos,b,rows);
   return {rows:rows.slice(-12),before,pos};
 });
}

const actions={WATCH:'Tunggu area',APPROACHING:'Tunggu area',WAIT_MSS:'Tunggu MSS',WAIT_RETRACEMENT:'Tunggu retracement',ENTRY_READY:'Entry simulasi'};
const changes={HOLD:'Pertahankan SL',BREAKEVEN:'Tutup 50% dan pindah ke BE',TRAILING:'Geser SL struktural',SL_HIT:'Stop tersentuh',TP2_HIT:'TP2 tercapai'};
const price=x=>x.toFixed(2);
const band=z=>price(z.lo)+' – '+price(z.hi);
export function exercise(id,n){
 if(id==='manage')return simulation(n).map(({rows,before:b,pos:p})=>{
   const code=p.events.at(-1)?.code||'HOLD';
   return {id,rows,tf:'M5',choices:Object.values(changes),answer:[changes[code]],
     prompt:b.side+' dari 2400 · biaya 0.35 · SL '+price(b.sl)+' · TP1 '+price(b.tp1)+' · TP2 '+price(b.tp2)+
       '. Sisa '+b.remaining*100+'%. Apa yang terjadi pada candle terakhir?',
     why:(code==='TRAILING'?'Swing terlindungi dan break sudah terkonfirmasi. ':code==='HOLD'?'Belum ada pemicu baru. ':p.events.map(e=>e.code+' @ '+price(e.price)).join(' · ')+'. ')+
       'Sisa '+p.remaining*100+'%'+(p.remaining?' · SL '+price(p.sl):'')+' · hasil terealisasi '+p.realized.toFixed(2)+'R.'};
 });
 const a=scene(n),{map:m,st,ote,frames}=a,buy=m.bias==='BUY';
 function decision(result,rows){
   const {decision:d,plan,poi}=result;
   return {id:'replay',tf:'M5',rows,choices:[...new Set(Object.values(actions))],answer:[actions[d.code]],
     prompt:'Apa keputusanmu saat M5 terakhir tutup?'+(id==='blind'?'':' Bias '+result.bias+' · POI '+band(poi||plan.zone)+'.'),
     why:d.reason+(plan?' SL '+price(plan.sl)+' · TP1 '+price(plan.tp1)+' · '+plan.rr.toFixed(2)+'R net.':' Close '+price(rows.at(-1).c)+'.')};
 }
 if(id==='replay'){
   const steps=[];
   for(let i=0;i<6;i++){
     const {result,rows,done}=replay(a,i);
     steps.push(decision(result,rows));
     if(done)break;
   }
   return steps;
 }
 const rows=frames.M15.slice(-16-n),base={rows,tf:'M15'};
 const pivots=(buy?st.low:st.high).slice(-2),kind=buy?'low':'high';
 const points=pivots.map(p=>p.price);
 const tasks={
   tap:{prompt:'Ketuk candle swing '+kind+' terakhir yang sudah dikonfirmasi di M15.',answer:[pivots[1].i-frames.M15.length+rows.length],
     why:'Bandingkan '+kind+' '+price(points[1])+' dengan tetangga kiri dan kanan. Kita baru tahu setelah candle kanan tutup.'},
   structure:{prompt:'Hubungkan dua swing '+kind+' terakhir dari kiri ke kanan. Ketuk ujung wick.',answer:points,
     why:points.map(price).join(' → ')+(buy?' membentuk higher low.':' membentuk lower high.')},
   zone:{prompt:'Gambar FVG M15 yang masih aktif dan searah '+(id==='blind'?'bias pilihanmu':m.bias)+'. Ketuk dua batas wick.',
     answer:[m.poi.lo,m.poi.hi],why:'FVG '+m.poi.side+' '+band(m.poi)+'. Gunakan celah di antara wick candle pertama dan ketiga.'},
   hunt:{prompt:'Ketuk liquidity terdekat yang masih tersedia searah '+(id==='blind'?'bias pilihanmu':m.bias)+'.',answer:[m.dol.price],
     why:m.dol.name+' di '+price(m.dol.price)+'. Periksa dua ekstrem sejajar sebelum memilih batas range yang lebih jauh.'},
   fib:{prompt:'Tarik Fibonacci dengan dua ketukan dari asal impuls '+m.bias+' yang mematahkan struktur ke ekstremnya.',
     answer:[ote.start,ote.end],why:'Impuls '+price(ote.start)+' → '+price(ote.end)+'. OTE 61,8–78,6% di '+band(ote)+'.',band:ote}
 };
 const task=k=>({...base,id:k,...tasks[k]});
 if(id!=='blind')return [task(id)];
 return [{id:'blind',tf:'H4',views:{H4:frames.H4,H1:frames.H1},rows:frames.H4,
   prompt:'Bandingkan H4 dengan H1. Apa bias struktur mayor?',choices:['BUY','SELL','NEUTRAL','RANGE'],answer:[m.bias],
   why:'H4 '+m.structure.h4.label+' · H1 '+m.structure.h1.label+'.'},task('zone'),task('hunt'),decision(m,frames.M5.slice(-12))];
}

export function grade(q,picks){
 const list=picks.map(p=>q.choices?p:q.id==='tap'?p.i:p.value);
 return list.length===q.answer.length && (q.id==='zone'?list.sort((a,b)=>a-b):list).every((v,i)=>v===q.answer[i]) &&
  (q.id!=='structure'&&q.id!=='fib'||picks[0].i<picks[1].i);
}
