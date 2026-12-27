import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const src=path.resolve(process.env.AMYFX_SOURCE_ROOT||process.argv[2]||'../amyfx-source/app/src/main/assets');
const repo=path.resolve(src,'../../../..');
const read=p=>fs.readFileSync(p);
const meta=JSON.parse(read('assets/amyfx-source.json'));
assert.equal(execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),meta.commit);
const files=execFileSync('git',['-C',repo,'ls-files','-z','app/src/main/assets'],{encoding:'utf8',maxBuffer:10*1024*1024}).split('\0').filter(Boolean).map(x=>x.slice('app/src/main/assets/'.length));
const expectedOverlay=new Set(['update-checker.js','app-version.js','app.js','apps/academy/trading-practice/assets/js/indicator-studio.js','apps/journal/app.js','apps/journal/amy-journal-final-fix.js','apps/academy/assets/js/auth.js','apps/shared/market-preferences.js']);
let compared=0;
for(const rel of files){
 if(rel.endsWith('.html')||expectedOverlay.has(rel))continue;
 assert.deepEqual(read(path.join('assets',rel)),read(path.join(src,rel)),'asset drift: '+rel);
 compared++;
}
for(let i=1;i<=78;i++){
 const p=String(i).padStart(2,'0');
 const names=fs.readdirSync(path.join(repo,'docs/academy/bab')).filter(x=>x.startsWith(p+'-')&&x.endsWith('.md'));
 assert.equal(names.length,1);
}
console.log(`${compared} Pro source assets match byte-for-byte; HTML and intentional platform overlays excluded.`);
