import test from 'node:test';
import assert from 'node:assert/strict';
const url=name=>new URL('../'+name,import.meta.url).href;
globalThis.location={href:url("index.html")};
test('PWA market windows match Pro New York and local session time with DST',async()=>{
 const oldInterval=globalThis.setInterval;
 globalThis.setInterval=()=>0;
 globalThis.window={};globalThis.document={currentScript:{src:url('pwa-market-reminders.js')},addEventListener(){}};
 try{
  await import('../pwa-market-reminders.js');
  const events=window.AmyPwaMarketHours.events;
  for(const [when,london,ny] of [
   ['2026-01-05T00:00:00Z','2026-01-05T08:00:00.000Z','2026-01-05T15:00:00.000Z'],
   ['2026-07-06T00:00:00Z','2026-07-06T07:00:00.000Z','2026-07-06T14:00:00.000Z']
  ]){
    const ev=events(Date.parse(when),['sbl','sba','tokyo']);
    assert.equal(new Date(ev.find(x=>x.id==='sbl').start).toISOString(),london);
    assert.equal(new Date(ev.find(x=>x.id==='sba').start).toISOString(),ny);
    assert.equal(new Date(ev.find(x=>x.id==='tokyo').start).toISOString(),when.replace('Z','.000Z'));
  }
 }finally{globalThis.setInterval=oldInterval;delete globalThis.window;delete globalThis.document;}
});
test('PWA Pro SSE parses message payload, gates auth and rejects stale timestamps',async()=>{
 const oldNow=Date.now,oldFetch=globalThis.fetch,oldTimeout=globalThis.setTimeout;
 const fixture=Date.parse('2026-02-02T14:00:00Z'),calls=[],events=[];
 Date.now=()=>fixture;
 globalThis.window={AmyFXAuth:{ready:Promise.resolve(),getSession:()=>({access_token:'local-test-token'}),getConfig:()=>({})},addEventListener(){},dispatchEvent(e){events.push(e)}};
 globalThis.document={currentScript:{src:url('pwa-live-price-bridge.js')},hidden:false,addEventListener(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});
 globalThis.fetch=async(u,opts)=>{
  calls.push({u,opts});
  const body=[
   {event:'status',status:'CONNECTED'},
   {event:'price',price:3100,timestamp:fixture-120000},
   {event:'price',price:3101,timestamp:fixture-1000,source:'TWELVE_DATA_WEBSOCKET'},
   {event:'price',price:3102,timestamp:fixture-3000},
  ].map(x=>'data: '+JSON.stringify(x)+'\n\n').join('');
  return new Response(body,{status:200,headers:{'content-type':'text/event-stream'}});
 };
 try{
  await import('../pwa-live-price-bridge.js');
  window.AmyLivePrice.connect();
  for(let i=0;i<30&&!events.some(x=>x.type==='amyfx:price-tick');i++)await new Promise(r=>oldTimeout(r,10));
  window.AmyLivePrice.disconnect();
  const prices=events.filter(x=>x.type==='amyfx:price-tick').map(e=>e.detail.price);
  assert.deepEqual(prices,[3101]);
  assert.equal(calls.length,1);assert.equal(calls[0].u,'https://amy-fx.vercel.app/api/live-price');
  assert.equal(calls[0].opts.headers.Authorization,undefined);
 }finally{Date.now=oldNow;globalThis.fetch=oldFetch;delete globalThis.window;delete globalThis.document;delete globalThis.navigator;}
});
