/* PWA foreground market windows. Background delivery needs a server Web Push scheduler. */
(function(){
'use strict';
if(window.AmyPwaMarketHours)return;
const scriptUrl=new URL(document.currentScript.src,location.href);
const clock=import(new URL('assets/apps/shared/market-time.js',scriptUrl));
const rules=[
 ['tokyo','Tokyo','Sesi pasar',9,null,'Asia/Tokyo'],
 ['london','London','Sesi pasar',8,null,'Europe/London'],
 ['newYork','New York','Sesi pasar',8,null,'America/New_York'],
 ['asia','ICT Asia Range','ICT',20,24,'America/New_York'],
 ['lkz','London Killzone','ICT',2,5,'America/New_York'],
 ['nkz','NY Killzone','ICT',7,10,'America/New_York'],
 ['lc','London Close','ICT',10,12,'America/New_York'],
 ['sbl','Silver Bullet London','Silver Bullet',3,4,'America/New_York'],
 ['sba','Silver Bullet NY AM','Silver Bullet',10,11,'America/New_York'],
 ['sbp','Silver Bullet NY PM','Silver Bullet',14,15,'America/New_York']
];
const key='amyfx.pwa.market-windows.v1',sentKey='amyfx.pwa.market-window-last.v1';
const dateFmt=new Map();
function parts(time,zone){
 if(!dateFmt.has(zone))dateFmt.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
 return Object.fromEntries(dateFmt.get(zone).formatToParts(time).filter(p=>p.type!=='literal').map(p=>[p.type,+p.value]));
}
function instant(y,m,d,h,zone){
 const desired=Date.UTC(y,m-1,d,h);
 let t=desired;
 for(let i=0;i<3;i++){
  const p=parts(t,zone);
  const diff=desired-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);
  if(!diff)return t;
  t+=diff;
 }
 return t;
}
function events(from,active){
 const next=[];
 for(const [id,label,group,h,end,zone] of rules){
  if(!active.includes(id))continue;
  const p=parts(from,zone);
  for(let offset=-1;offset<=7;offset++){
   const d=new Date(Date.UTC(p.year,p.month-1,p.day+offset));
   const weekday=d.getUTCDay();
   if(id==='asia'?weekday===5||weekday===6:weekday===0||weekday===6)continue;
   const start=instant(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),h,zone);
   const stop=end===null?null:instant(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),end,zone);
   if(start>=from)next.push({id,label,group,start,stop});
  }
 }
 return next.sort((a,b)=>a.start-b.start);
}
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch(_){return fallback}}
function put(k,value){try{localStorage.setItem(k,JSON.stringify(value))}catch(_){}}
const display=t=>new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(t);
function text(e){return e.label+' · '+display(e.start)+(e.stop?'–'+display(e.stop):'')+' WITA'}
function mount(host){
 if(!host)return;
 host.hidden=false;host.replaceChildren();
 const d=document.createElement('details'), title=document.createElement('summary'), status=document.createElement('p');
 title.textContent='Pengingat pasar · WITA';d.append(title,status);host.append(d);
 const active=read(key,[]);
 function redraw(){
  const next=events(Date.now(),active)[0];
  status.textContent=(next?'Berikutnya '+text(next)+' · ':'')+'Pengingat saat PWA aktif. Notifikasi background memerlukan server Web Push.';
 }
 for(const [id,label,group] of rules){
  const row=document.createElement('label'),check=document.createElement('input');row.className='profile-switch-row';check.type='checkbox';check.checked=active.includes(id);
  row.textContent=label+' · '+group;row.append(check);d.append(row);
  check.onchange=()=>{const i=active.indexOf(id);if(check.checked&&i<0)active.push(id);if(!check.checked&&i>=0)active.splice(i,1);put(key,active);redraw()};
 }
 redraw();
}
async function check(){
 if(document.hidden||!window.AmyFXAuth?.isAuthenticated?.())return;
 const now=Date.now(),{closedHour}=await clock;
 if(closedHour(now/1000))return;
 const active=read(key,[]);if(!active.length)return;
 const sent=read(sentKey,{});
 for(const e of events(now-60000,active)){
  if(e.start>now)break;
  if(sent[e.id]===e.start)continue;
  sent[e.id]=e.start;put(sentKey,sent);
  window.AmyPlatform?.toast(text(e),{kind:'info'});
  if(window.Notification?.permission==='granted')window.AmyPlatform?.notify('Pengingat pasar',text(e),{url:'assets/apps/mapping/index.html',tag:e.id+'-'+e.start});
 }
}
window.AmyPwaMarketHours={mount,events};
setInterval(()=>check().catch(()=>{}),20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check().catch(()=>{})});
})();
