import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const src = path.resolve(process.argv[2] || '../amyfx-source/app/src/main/assets');
const root = path.resolve(process.argv[3] || process.cwd());
const repo = path.resolve(src, '../../../..');
const sha = process.env.AMYFX_SOURCE_SHA || execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const branch = process.env.AMYFX_SOURCE_BRANCH || 'main';
if (branch !== 'main' || !/^[a-f0-9]{40}$/.test(sha)) throw Error('Expected Amy FX Pro main SHA');
if (!fs.existsSync(path.join(src,'apps/mapping/js/ict-workspace/dashboard-v2.js'))) throw Error('Expected current Pro assets, not Preview');
const read = p=>fs.readFileSync(p,'utf8');
const write = (p,t)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
const version = read(path.join(src,'app-version.js')).match(/name:\s*'([^']+)',\s*code:\s*(\d+)/);
if (!version) throw Error('Source version missing');
const [ , name, code ] = version;
const staging = fs.mkdtempSync(path.join(root,'.pwa-sync-'));
const overlayFiles = ['platform-adapter.js','member-auth.js','pwa-live-price-bridge.js','pwa-update-bridge.js','pwa-bootstrap.js','pwa-market-reminders.js'];
const changes = {};
const patch = (rel,fn)=>{
  const f=path.join(staging,rel), before=read(f), after=fn(before);
  if(before===after)throw Error('Platform overlay anchor missing: '+rel);
  write(f,after);
  changes[rel]=createHash('sha256').update(after).digest('hex');
};
function overlayHtml(text,prefix,{home=false,base=false}={}){
  const actual = text.replace(/<script\b[^>]*\bsrc=["'][^"']*update-checker\.js[^"']*["'][^>]*>\s*<\/script>/gi,'');
  const head = [
    base?'<base href="./assets/">':'',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    `<link rel="manifest" href="${prefix}manifest.webmanifest">`,
    `<link rel="apple-touch-icon" href="${prefix}icons/amy-fx-180.png">`,
    ...overlayFiles.map(x=>`<script src="${prefix}${x}"></script>`),
  ].filter(Boolean).join('\n');
  let html=actual.replace(/<head(?:\s[^>]*?)?>/i,m=>m+'\n<!-- PWA platform overlay -->\n'+head+'\n');
  if(html===actual)throw Error('Missing HTML head');
  if(home)html=html.replace(/<title>[^<]*<\/title>/i,'<title>Amy FX Pro · PWA</title>');
  return html.split(/\r?\n/).map(line=>line.replace(/[ \t]+$/,'')).join('\n');
}
function walk(dir){
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
}
try{
  // Only copy the tracked, public asset tree from the pinned Pro checkout.
  const tracked=execFileSync('git',['-C',repo,'ls-files','-z','app/src/main/assets'],{encoding:'utf8',maxBuffer:10*1024*1024}).split('\0').filter(Boolean);
  for(const file of tracked){
    const rel=file.slice('app/src/main/assets/'.length);
    if(rel==='update-checker.js') continue;
    const target=path.join(staging,rel);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(path.join(src,rel),target);
  }
  // Keep the original Academy text exactly as packaged in the Android build.
  const book=path.join(repo,'docs/academy/bab');
  const chapters=Array.from({length:78},(_,i)=>{
    const prefix=String(i+1).padStart(2,'0');
    const names=fs.readdirSync(book).filter(x=>x.startsWith(prefix+'-')&&x.endsWith('.md'));
    if(names.length!==1)throw Error('Academy chapter '+prefix+' missing/duplicate');
    const body=read(path.join(book,names[0])).replace(/\r\n/g,'\n');
    if(!body.startsWith('# Bab '+prefix)||!body.includes('## Uji paham'))throw Error('Invalid Academy chapter '+prefix);
    const end=body.lastIndexOf('<details>\n<summary>Catatan untuk');
    if(end<0)throw Error('Chapter lesson marker missing');
    return "'"+Buffer.from(body.slice(0,end),'utf8').toString('base64')+"'";
  });
  write(path.join(staging,'apps/academy/belajar/chapters.js'),'window.academyChapters = ['+chapters.join(',\n')+'];\n');
  // Pro implementations remain identical, with narrow web-only adapters.
  patch('app-version.js',t=>t.replace(/window\.AmyFXUpdateManifestUrl = [^;]+;/,'window.AmyFXUpdateManifestUrl = null;').replaceAll('Amy FX Pro · v','Amy FX Pro PWA · v'));
  patch('apps/shared/market-preferences.js',t=>t.replace('function mount(host){','function mount(host){\n    if(window.AmyPlatform?.isPWA && window.AmyPwaMarketHours)return window.AmyPwaMarketHours.mount(host);'));
  patch('app.js',t=>t.replace('location.assign(project.target)','location.assign(new URL(project.target,document.baseURI).href)'));
  patch('apps/academy/trading-practice/assets/js/indicator-studio.js',t=>t.replace("job.id==='custom'&&root.Android&&!root.Android.hasSandboxedIndicators?.()","job.id==='custom'&&root.Android&&!root.AmyPlatform?.isPWA&&!root.Android.hasSandboxedIndicators?.()"));
  // Journal's native-web cleanup must never unregister the PWA root service worker.
  patch('apps/journal/app.js',t=>t.replace('function disableServiceWorkerForWebPage() {','function disableServiceWorkerForWebPage() {\n  if(window.AmyPlatform?.isPWA)return;'));
  fs.renameSync(path.join(staging,'apps/journal/app.js'),path.join(staging,'apps/journal/app-core.js'));
  fs.copyFileSync(path.join(root,'pwa-overlays/journal-loader.js'),path.join(staging,'apps/journal/app.js'));
  if(fs.existsSync(path.join(staging,'apps/journal/amy-journal-final-fix.js'))){
    fs.renameSync(path.join(staging,'apps/journal/amy-journal-final-fix.js'),path.join(staging,'apps/journal/amy-journal-core.js'));
    fs.copyFileSync(path.join(root,'pwa-overlays/journal-enhancement-loader.js'),path.join(staging,'apps/journal/amy-journal-final-fix.js'));
  }
  fs.copyFileSync(path.join(root,'pwa-overlays/academy-auth.js'),path.join(staging,'apps/academy/assets/js/auth.js'));
  // Use the base-bearing root and a working assets/index.html for return routes.
  const home=read(path.join(src,'index.html'));
  for(const file of walk(staging).filter(x=>x.endsWith('.html'))){
    const finalPath=path.join(root,'assets',path.relative(staging,file));
    const prefix=path.relative(path.dirname(finalPath),root).split(path.sep).join('/')+'/';
    const html=read(file);
    if(!/<head(?:\s[^>]*?)?>/i.test(html))continue; // HTML snippets, not navigation pages
    write(file,overlayHtml(html,prefix,{home:path.relative(staging,file)==='index.html'}));
  }
  const rootHtml=overlayHtml(home,'../',{home:true,base:true});
  write(path.join(staging,'amyfx-source.json'),JSON.stringify({repository:'suhaimitoamy/Amy-fx-pro',branch,commit:sha,version:name,versionCode:Number(code),strategy:'pro-parity-with-pwa-runtime-overlay'},null,2)+'\n');
  const dest=path.join(root,'assets');
  fs.rmSync(dest,{recursive:true,force:true});
  fs.renameSync(staging,dest);
  write(path.join(root,'index.html'),rootHtml);
  const pkg=JSON.parse(read(path.join(root,'package.json')));pkg.version=name;
  write(path.join(root,'package.json'),JSON.stringify(pkg,null,2)+'\n');
  const worker=path.join(root,'service-worker.js');
  write(worker,read(worker).replace(/const VERSION = ['"][^'"]+['"];/,`const VERSION = 'amyfx-${sha.slice(0,12)}-pro-pwa-v2';`));
  const manifest={version:name,versionCode:Number(code),platform:'pwa',sourceCommit:sha,updateChannel:'service-worker'};
  write(path.join(root,'update.json'),JSON.stringify(manifest,null,2)+'\n');
  console.log(`Pro ${name} ${sha} synchronized: ${tracked.length-1} tracked assets, 78 Academy chapters; PWA overlays retained.`);
}catch(error){fs.rmSync(staging,{recursive:true,force:true});throw error}
