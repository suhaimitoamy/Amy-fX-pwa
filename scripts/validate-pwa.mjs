import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const r=p=>fs.readFileSync(p,'utf8');
const config=JSON.parse(r('pwa-config.json')),manifest=JSON.parse(r('manifest.webmanifest'));
assert.equal(config.authRequired,true);
assert.equal(config.webPushEnabled,true);
assert.equal(config.apiBaseUrl,'https://amy-fx.vercel.app');
assert.equal(config.livePriceStreamEndpoint,'https://amy-fx.vercel.app/api/live-price');
assert.match(config.authEndpoint,/^https:\/\//);
assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
for(const icon of manifest.icons)assert.ok(fs.existsSync(icon.src),icon.src);
const pages=['index.html','assets/index.html','assets/apps/mapping/index.html','assets/apps/market-intel/index.html','assets/apps/journal/index.html','assets/apps/academy/index.html','assets/apps/academy/belajar/index.html','assets/apps/academy/trading-practice/candle-replay.html'];
for(const page of pages){
 const html=r(page);
 const base=page==='index.html'?'assets':path.dirname(page);
 if(page==='index.html')assert.ok(html.includes('<base href="./assets/">'));
 for(const name of ['platform-adapter.js','member-auth.js','pwa-live-price-bridge.js','pwa-bootstrap.js','pwa-update-bridge.js']){
  const m=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].find(x=>x[1].endsWith('/'+name));
  assert.ok(m,page+' missing '+name);assert.equal(path.normalize(path.join(base,m[1])),name);
 }
 assert.doesNotMatch(html,/<script[^>]+update-checker\.js/i);
}
assert.equal(fs.existsSync('assets/update-checker.js'),false);
const bridge=r('pwa-live-price-bridge.js');
assert.ok(bridge.includes('amyfx:price-tick')&&bridge.includes('amyfx:twelvedata-price'));
assert.doesNotMatch(bridge,/api\.twelvedata\.com|Authorization:\s*`Bearer|TWELVEDATA_API_KEY/);
assert.ok(bridge.includes('marketClock.closedHour'));
const sw=r('service-worker.js');
for(const event of ['install','activate','fetch','push','notificationclick'])assert.ok(sw.includes("addEventListener('"+event+"'"));
assert.ok(sw.includes("url.pathname.endsWith('/api/live-price')"));
assert.ok(sw.includes("request.headers.has('Authorization')"));
assert.ok(r('assets/apps/journal/app-core.js').includes('if(window.AmyPlatform?.isPWA)return;'));
assert.ok(r('assets/apps/journal/app.js').includes('AmyFXAuth.requireAuth'));
assert.ok(r('assets/apps/academy/assets/js/auth.js').includes('AmyFXAuth.requireAuth'));
assert.ok(r('assets/apps/academy/trading-practice/assets/js/indicator-studio.js').includes('!root.AmyPlatform?.isPWA'));
assert.ok(r('pwa-bootstrap.js').includes('pushManager.subscribe'));
for(const f of ['service-worker.js','platform-adapter.js','member-auth.js','pwa-bootstrap.js','pwa-live-price-bridge.js','pwa-update-bridge.js','pwa-navigation.js'])new Function(r(f));
console.log('PWA validation passed: 8 key entry points, auth, installation, web-only update, stream, Pine sandbox and service worker safeguards.');
