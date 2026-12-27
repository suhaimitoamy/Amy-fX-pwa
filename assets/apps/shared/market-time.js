// Epoch seconds at the candle boundary. Calendar dates never pass through device local time.
export const NY='America/New_York', WITA='Asia/Makassar';
const zone=new Intl.DateTimeFormat('en-GB',{timeZone:NY,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
const hours=new Map();

// Amy FX Pro XAU/USD trading-session policy, separate from Twelve Data's 24/7 composite quotes.
// Explicit, dated exceptions; do not infer recurring holiday hours or erase source data.
// Reference: Pepperstone Dec 2026 published XAUUSD hours (GMT+2); Christmas close corroborated by D Prime.
// https://tradewithpepperstone.com/en-gb/about-us/trading-hours
// https://www.dooprime.com/media-center/trading-guides-education/trading-hours-update-christmas-holiday-schedule
// End at the usual Friday NY close; existing weekend logic handles the remaining closure.
const GOLD_HOLIDAYS=Object.freeze([
  ['2026-12-24T18:45:00Z','2026-12-25T22:00:00Z'],
  ['2026-12-31T19:55:00Z','2027-01-01T22:00:00Z']
].map(([from,to])=>Object.freeze([Date.parse(from)/1000,Date.parse(to)/1000])));
const GOLD_CLOSED_DATES=Object.freeze(['2026-12-25','2027-01-01']);
// For OHLC, reject a bucket overlapping a closure, even if its open precedes early close.
export function isGoldHoliday(t,period=0){
  return Number.isFinite(t) && GOLD_HOLIDAYS.some(([from,to])=>t<to && (period>0?t+period>from:t>=from));
}
export function goldHolidaySeconds(from,to){
  if(!Number.isFinite(from)||!Number.isFinite(to)||to<=from)return 0;
  return GOLD_HOLIDAYS.reduce((sum,[start,end])=>sum+Math.max(0,Math.min(to,end)-Math.max(from,start)),0);
}

export function nyHour(t){
  const key=Math.floor(t/3600);
  if(hours.has(key)) return hours.get(key);
  const parts=Object.fromEntries(zone.formatToParts(key*3600000).map(p=>[p.type,p.value]));
  const day=Date.UTC(+parts.year,+parts.month-1,+parts.day)/86400000;
  const record={hour:+parts.hour%24,day,weekday:new Date(day*86400000).getUTCDay()};
  if(hours.size>8192) hours.clear();
  hours.set(key,record);
  return record;
}
const iso=day=>new Date(day*86400000).toISOString().slice(0,10);
export function tradingDate(t){
  const {hour,day}=nyHour(t);
  return iso(day+(hour>=17?1:0));
}
function cutoff(day){
  const t=day*86400+21*3600;
  return t+(17-nyHour(t).hour)*3600;
}
export function previousSession(at,closures=[]){
  if(!Number.isFinite(at)) return null;
  const {hour,day}=nyHour(at);
  let d=day-(hour<17?1:0);
  while([0,6].includes(new Date(d*86400000).getUTCDay()) || closures.includes(iso(d)) || GOLD_CLOSED_DATES.includes(iso(d))) d--;
  return {tradingDate:iso(d),start:cutoff(d-1),end:cutoff(d)};
}
// Only confirmed full-day closures or explicit UTC intervals may excuse a missing slot.
export function closedHour(t,calendar={}){
  const {hour,weekday}=nyHour(t);
  return isGoldHoliday(t) || weekday===6 || weekday===0 && hour<17 || weekday===5 && hour>=17 ||
    hour===17 && (weekday!==0||calendar.sundayOpenNY===18) || !!calendar.closedDates?.includes(tradingDate(t)) ||
    !!calendar.breaks?.some(([from,to])=>from<=t && t+3600<=to);
}
export function previousPair({at,daily=[],bars=[],step=3600,provider='XAU/USD',calendar={}}){
  const session=previousSession(at,calendar.closedDates);
  if(!session) return null;
  const {start,end}=session;
  const record=(high,low,path)=>Number.isFinite(high)&&Number.isFinite(low)&&high>low&&low>0 ?
    {...session,provider,path,high,low,closed:true,availableAt:end} : null;
  const valid=b=>b && !b.synthetic && !b.amyfxSyntheticCurrent && b.is_closed!==false && b.isClosed!==false &&
    b.closed!==false && !b.staleFallback && (!b.provider||b.provider===provider) &&
    (b.availableAt==null||b.availableAt<=at);
  const candidates=isGoldHoliday(start,end-start)?[]:daily.filter(b=>valid(b) && (b.time??b.open_time)===start &&
    b.close_time===end && b.complete!==false && (!b.tradingDate||b.tradingDate===session.tradingDate));
  if(candidates.length && candidates.every(b=>b.high===candidates[0].high && b.low===candidates[0].low)){
    const pair=record(+candidates[0].high,+candidates[0].low,candidates[0].path||'D1');
    if(pair) return {...pair,availableAt:candidates[0].availableAt??end};
  }
  if(!(step>0 && step<=3600 && 3600%step===0)) return null;
  const slots=new Map();
  for(const b of bars){
    const t=b?.time??b?.open_time??b?.t;
    if(!(t>=start && t<end) || !valid(b)) continue;
    const h=+(b.high??b.h),l=+(b.low??b.l),prev=slots.get(t);
    if(!Number.isFinite(h)||!Number.isFinite(l)||h<l||l<=0||prev&&(prev.h!==h||prev.l!==l)) return null;
    slots.set(t,{h,l});
  }
  let high=-Infinity,low=Infinity;
  for(let t=start;t<end;t+=step){
    if(isGoldHoliday(t,step)||closedHour(t,calendar)) continue;
    const b=slots.get(t);
    if(!b)return null;
    high=Math.max(high,b.h); low=Math.min(low,b.l);
  }
  return record(high,low,'intraday/'+step);
}

const witaClock=new Intl.DateTimeFormat('en-GB',{timeZone:WITA,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export function navigatorWindow(t){
  const {hour,weekday}=nyHour(t);
  const holiday=isGoldHoliday(t);
  const outside=holiday||weekday===6||weekday===0&&hour<17||weekday===5&&hour>=17;
  const window=(id,label,from,to,active=false)=>({id,label,shortLabel:label,
    inKillzone:active,isWeekendClosed:outside,isHolidayClosed:holiday,isRollover:id==='ROLLOVER',isTransition:id==='TRANSITION',
    witaWindow:outside?(holiday?'Hari libur':'Akhir pekan'):[from,to].map(h=>witaClock.format((Math.floor(t/3600)+h-hour)*3600000)).join('–')+' WITA',
    nyHour:hour,witaHour:Number(witaClock.format(t*1000).slice(0,2))});
  if(holiday)return window('HOLIDAY_CLOSED','Pasar Tutup · Hari Libur');
  if(outside)return window('WEEKEND_CLOSED','Pasar Tutup · Akhir Pekan');
  if(hour===17)return window('ROLLOVER','Rollover',17,18);
  if(hour>=20)return window('ASIA_KZ','ICT Asia Range',20,24,true);
  if(hour>=18)return window('TRANSITION','Pra-Asia',18,20);
  if(hour<2)return window('TRANSITION','Pra-London',0,2);
  if(hour<5)return window('LONDON_KZ','London Killzone',2,5,true);
  if(hour<7)return window('TRANSITION','London–NY',5,7);
  if(hour<10)return window('NY_KZ','NY Killzone',7,10,true);
  if(hour<12)return window('LONDON_CLOSE','London Close',10,12,true);
  return window('ACTIVE_FLOW','Sesi Aktif',12,17);
}

// Anchor to the current NY trading week, even when no current-week bar has arrived.
export function previousWeekPair({at,daily=[],bars=[],step=3600,provider='XAU/USD',calendar={}}){
  if(!Number.isFinite(at))return null;
  const day=Date.parse(tradingDate(at))/86400000;
  const monday=day-(new Date(day*86400000).getUTCDay()+6)%7;
  const start=cutoff(monday-8),end=cutoff(monday-3),current=cutoff(monday-1);
  const sessions=[];
  for(let d=monday-7;d<=monday-3;d++){
    if(GOLD_CLOSED_DATES.includes(iso(d))||calendar.closedDates?.includes(iso(d)))continue;
    sessions.push(cutoff(d));
  }
  if(!sessions.length)return null;
  for(const useDaily of [true,false]){
    if(useDaily&&!daily.length)continue;
    const pairs=sessions.map(close=>previousPair({at:close,provider,calendar,step,
      daily:useDaily?daily:[],bars:useDaily?[]:bars}));
    if(pairs.some(p=>!p||p.path!==pairs[0].path))continue;
    return {start,end,current,provider,path:pairs[0].path,high:Math.max(...pairs.map(p=>p.high)),low:Math.min(...pairs.map(p=>p.low))};
  }
  return null;
}

export function sessionPair(at,bars,step,from,to,calendar={}){
  if(!Number.isFinite(at)||!(step>0&&step<=3600&&3600%step===0))return null;
  const day=Date.parse(tradingDate(at))/86400000;
  const midnight=cutoff(day-1)+7*3600;
  const start=midnight+from*3600,end=midnight+to*3600;
  if(at<end)return null;
  const group=bars.filter(b=>(b.time??b.t)>=start&&(b.time??b.t)<end);
  if(group.length!==(end-start)/step||group.some((b,i)=>{
    const t=b.time??b.t;
    return t!==start+i*step||closedHour(t,calendar)||isGoldHoliday(t,step)||b.synthetic||b.amyfxSyntheticCurrent||
      b.isClosed===false||b.closed===false||b.is_closed===false||b.staleFallback||b.availableAt>at||
      !((b.high??b.h)>=(b.low??b.l)&&(b.low??b.l)>0);
  }))return null;
  return {start,end,high:Math.max(...group.map(b=>b.high??b.h)),low:Math.min(...group.map(b=>b.low??b.l))};
}
