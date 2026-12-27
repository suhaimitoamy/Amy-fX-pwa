import fs from 'node:fs';
import assert from 'node:assert/strict';
const r=p=>fs.readFileSync(p,'utf8');
const meta=JSON.parse(r('assets/amyfx-source.json'));
assert.equal(meta.repository,'suhaimitoamy/Amy-fx-pro');
assert.equal(meta.branch,'main');
assert.match(meta.commit,/^[a-f0-9]{40}$/);
assert.match(meta.version,/^2\.0\.0-pro\.\d+$/);
assert.equal(JSON.parse(r('package.json')).version,meta.version);
assert.equal(JSON.parse(r('update.json')).platform,'pwa');
assert.equal(JSON.parse(r('update.json')).sourceCommit,meta.commit);
assert.ok(r('assets/app-version.js').includes(meta.version));
assert.ok(r('service-worker.js').includes(meta.commit.slice(0,12)));
assert.equal(JSON.parse(r('pwa-config.json')).livePriceStreamEndpoint,'https://amy-fx.vercel.app/api/live-price');
for(const p of [
'assets/apps/mapping/js/ict-workspace/dashboard-v2.js',
'assets/apps/mapping/js/ict-workspace/liquidity-map.js',
'assets/apps/mapping/js/ict-workspace/market-context.js',
'assets/apps/academy/trading-practice/assets/js/pine-runtime.js',
'assets/apps/academy/trading-practice/assets/js/alpharesin/parser.js',
'assets/apps/academy/trading-practice/assets/js/indicator-engine.js',
'assets/apps/academy/belajar/chapters.js',
'assets/apps/market-intel/intel-model.js',
'assets/apps/shared/market-time.js',
'assets/apps/journal/app-core.js']) assert.ok(fs.existsSync(p),'missing '+p);
const book=await import('node:vm').then(({runInNewContext})=>{
 const window={};runInNewContext(r('assets/apps/academy/belajar/chapters.js'),{window});return window.academyChapters;
});
assert.equal(book.length,78);
book.forEach((x,i)=>assert.ok(Buffer.from(x,'base64').toString().startsWith('# Bab '+String(i+1).padStart(2,'0'))));
console.log('Pro source metadata, 78 chapters, context and Pine runtime verified.');
