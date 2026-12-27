(function(root){
  'use strict';
  const file=new URL('indicator-engine.js',document.currentScript.src);
  const page=document.getElementById('gold-chart-workspace')?'Live':'Replay';
  const catalog={
    ICT:[0,'Market Navigator · pengaturan layer lama'],
    Fibonacci:[2,'Lebar swing'],CRT:[1,'Jarak referensi'],SNR:[2,'Lebar swing'],
    SND:[3,'Panjang basis 1–3'],RSI:[14,'Periode Wilder'],AMD:[12,'Akhir jendela NY 1–17'],
    Volume:[14,'Periode MA'],NeoWave:[1,'Pembalikan ATR · kandidat'],
    'Elliott Wave':[2,'Lebar swing · kandidat'],'Chart Pattern':[2,'Lebar swing'],
    'Order Flow':[120,'Bar profil · VP estimasi atau TPO'],SMC:[2,'Lebar swing internal'],
    custom:[14,'Nilai param']
  };
  const uuid=()=>crypto.randomUUID();
  const instance=(id,script)=>({uid:uuid(),id,script,version:1,enabled:true,visible:true,
    param:catalog[id][0],color:['#54dace','#ffbb6d','#85adff','#eb91bb'][Object.keys(catalog).indexOf(id)%4],
    alpha:85,label:true,bin:.5,panel:['Volume','RSI'].includes(id),height:80});
  const panes=['Utama','Split','Pane 3','Pane 4'];
  const layouts=Object.fromEntries(panes.map(k=>[k,[instance('ICT')]]));
  const views=new Map(),scripts=new Map();
  const pane=c=>({chartSecondary:'Split',labChart3:'Pane 3',labChart4:'Pane 4'})[c?.container.id]||'Utama';
  const active=x=>x.enabled&&x.visible;
  const ict=c=>layouts[pane(c)].some(x=>x.id==='ICT'&&active(x));
  let chosen='Utama',storageError='',db,sourcePromise;
  const local=new Promise(resolve=>{
    const req=indexedDB.open('amy-indicators-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('records');
    req.onerror=req.onblocked=()=>{storageError='Penyimpanan indikator belum siap.';resolve()};
    req.onsuccess=()=>{
      db=req.result;
      const read=db.transaction('records').objectStore('records').openCursor();
      read.onerror=()=>{storageError='Pengaturan lama tidak dapat dibaca.';resolve()};
      read.onsuccess=()=>{
        const row=read.result;
        if(!row){refresh();resolve();return}
        if(row.key===page)for(const k of panes)if(Array.isArray(row.value?.[k]))layouts[k]=row.value[k];
        if(row.key.startsWith('script/'))scripts.set(row.value.uid,row.value);
        row.continue();
      };
    };
  }).catch(()=>{storageError='IndexedDB tidak tersedia.'});
  function persist(key,value){
    return new Promise((resolve,reject)=>{
      if(!db||storageError)return reject(Error(storageError||'Penyimpanan tidak siap.'));
      const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
      if(value===null)store.delete(key);else store.put(value,key);
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(Error('Gagal menyimpan. Periksa ruang penyimpanan.'));
    });
  }
  const pineSource=s=>/^\s*\/\/@version\s*=|^\s*(?:indicator|strategy|library)\s*\(/m.test(s);
  function secureWorker(){
    let worker,timer;
    onmessage=e=>{
      if(e.source!==parent)return;
      const finish=data=>{clearTimeout(timer);parent.postMessage(data,'*')};
      if(!worker){
        const url=URL.createObjectURL(new Blob([e.data.engine],{type:'text/javascript'}));
        worker=new Worker(url);URL.revokeObjectURL(url);
        worker.onerror=()=>finish({fatal:'Worker indikator tidak tersedia.'});
        worker.onmessage=event=>finish(event.data);
      }
      timer=setTimeout(()=>{worker.terminate();finish({fatal:'Waktu komputasi indikator habis.'})},5500);
      worker.postMessage(e.data.job);
    };
  }
  function workerMain(){
    const compiled=new Map();
    let bytes=0;
    onmessage=e=>{
      const job=e.data;
      try{
        if(!job.pine)return postMessage({out:globalThis.AmyIndicatorEngine.calculate(job)});
        let ast=compiled.get(job.source);
        if(!ast){
          if(bytes+job.source.length>524288){compiled.clear();bytes=0}
          ast=globalThis.AmyPine.compile(job.source);
          compiled.set(job.source,ast);bytes+=job.source.length;
        }
        postMessage({out:globalThis.AmyIndicatorEngine.calculate(job,ast)});
      }catch(err){postMessage({error:String(err.message).slice(0,300)})}
    };
  }
  function engine(){
    if(!sourcePromise)sourcePromise=Promise.all(['indicator-engine.js','alpharesin/parser.js','pine-runtime.js'].map(async path=>{
      const r=await fetch(new URL(path,file),{credentials:'omit',redirect:'error'});
      if(!r.ok)throw Error('Mesin indikator belum tersedia.');
      return r.text();
    })).then(s=>s.join('\n;')+'\n;('+workerMain.toString()+')();').catch(e=>{sourcePromise=null;throw e});
    return sourcePromise;
  }
  function validate(out,n){
    const numeric=x=>x===null||Number.isFinite(x);
    const series=a=>Array.isArray(a)&&a.length===n&&a.every(numeric);
    if(!out||!Array.isArray(out.lines)||!Array.isArray(out.zones)||typeof out.note!=='string'||
      !out.lines.every(x=>typeof x.name==='string'&&series(x.values)&&(!x.other||series(x.other)))||
      !out.zones.every(x=>typeof x.name==='string'&&[x.lo,x.hi].every(Number.isFinite)&&
        Number.isInteger(x.at)&&Number.isInteger(x.end)&&x.at>=0&&x.end<n&&x.at<=x.end)||
      out.profile&&!out.profile.values.every(Number.isFinite))throw Error('Format hasil tidak valid.');
    return out;
  }
  const idle=[];
  async function run(job){
    if(job.id==='custom'&&root.Android&&!root.AmyPlatform?.isPWA&&!root.Android.hasSandboxedIndicators?.())
      throw Error('Sandbox multiproses WebView diperlukan.');
    if(job.source.length*2>1048576)throw Error('Memori teks melebihi 1 MiB.');
    if(job.bars.length>262144)throw Error('Buffer OHLCV melebihi 32 MiB.');
    if(job.pine&&page==='Replay'&&job.sourceId&&job.base===60&&job.step>60&&
      (/['"]1['"]/.test(job.source)||Object.values(job.inputs||{}).includes('1'))&&/request\s*\.\s*security(?:_lower_tf)?\s*\(/.test(job.source)){
      try{
        const raw=await root.AmyPracticeData.getSubCandles({symbol:'XAUUSD',sourceId:job.sourceId,
          cursor:job.cutoff,fromTime:job.bars[0]?.time-1});
        if(raw.length+job.bars.length>262144)throw Error('Buffer M1 melebihi 32 MiB.');
        job.minutes=raw.filter(b=>b.time>=job.bars[0]?.time&&b.time<=job.cutoff&&(b.lastSourceTime??b.time)<=job.cutoff)
          .map(({time,open,high,low,close,volume})=>({time,open,high,low,close,volume}));
      }catch(err){throw Error('Histori M1 · '+err.message)}
    }
    delete job.sourceId;
    const code=await engine();
    return new Promise((resolve,reject)=>{
      const reused=idle.pop(),frame=reused||document.createElement('iframe');
      const done=(error,out,fatal=false)=>{
        clearTimeout(timeout);root.removeEventListener('message',receive);
        if(fatal||idle.length>=2)frame.remove();else idle.push(frame);
        if(error)reject(Error(error));else resolve(out);
      };
      const timeout=setTimeout(()=>done('Sandbox kehabisan waktu.',null,true),6500);
      function receive(e){
        if(e.source!==frame.contentWindow||e.origin!=='null')return;
        try{
          if(e.data.fatal)done(e.data.fatal,null,true);
          else if(e.data.error)done(String(e.data.error));
          else done(null,validate(e.data.out,job.bars.length));
        }catch(error){done(error.message,null,true)}
      }
      root.addEventListener('message',receive);
      if(reused){frame.contentWindow.postMessage({job},'*');return}
      frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
      frame.onload=()=>{frame.onload=null;frame.contentWindow.postMessage({engine:code,job},'*')};
      frame.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; worker-src blob:; connect-src \'none\'"><script>('+secureWorker.toString()+')();<\/script>';
      document.body.append(frame);
    });
  }
  const jobs=new Map();
  let running=0;
  function drain(){
    while(running<2&&jobs.size){
      const [key,task]=jobs.entries().next().value;
      jobs.delete(key);running++;
      task().finally(()=>{running--;drain()});
    }
  }
  function job(x,v,source){
    source=source??scripts.get(x.script)?.source??'';
    const pine=x.id==='custom'&&pineSource(source);
    const base=!pine&&x.id==='custom'&&v.rows.length?Math.floor(v.rows[0].time/86400)*86400:0;
    const bars=base?v.rows.map(row=>({...row,time:row.time-base})):v.rows;
    const live=pine&&bars.at(-1)?.time+v.step>(page==='Live'?Date.now()/1000:v.cutoff+(v.base||v.step));
    return {id:x.id,param:x.param,bin:x.bin,step:v.step,bars,source,pine,live,inputs:x.inputs,
      intrabar:pine&&page==='Live'?v.ticks?.get(x.uid):undefined,
      sourceId:v.sourceId,base:v.base,cutoff:v.cutoff,nowMs:page==='Live'?Date.now():v.cutoff*1000};
  }
  function update(c,rows=c?.candles){
    if(!c||!['chart','chartSecondary','labChart3','labChart4'].includes(c.container.id))return;
    if(page==='Replay' && pane(c)==='Utama'){
      for(const [other,view] of views)if(other!==c && other.drawingTimeBoundary!==c.drawingTimeBoundary){
        view.revision++;view.rows=[];view.outputs.clear();view.canvas.hidden=true;
      }
    }
    let v=views.get(c);
    if(!v){
      const canvas=document.createElement('canvas');
      canvas.className='amy-indicator-canvas';
      c.container.insertBefore(canvas,c.overlay);
      v={canvas,outputs:new Map(),ticks:new Map(),revision:0};
      views.set(c,v);
    }
    if(v.step!==c.options.timeframeSeconds)v.ticks.clear();
    v.raw=rows;v.step=c.options.timeframeSeconds;
    v.revision++;
    const ticket=v.revision;
    v.outputs.clear();paint(c);
    const list=layouts[pane(c)].filter(x=>active(x)&&x.id!=='ICT');
    if(c.cutMode?.active||!rows?.length){v.rows=[];return}
    const cutoff=page==='Live'?Infinity:c.drawingTimeBoundary;
    const primary=[...views.keys()].find(view=>pane(view)==='Utama');
    if(cutoff==null||page==='Replay'&&primary&&primary.drawingTimeBoundary!==cutoff){v.rows=[];return}
    v.cutoff=cutoff;v.sourceId=c.indicatorSource;v.base=c.indicatorBase;
    v.rows=rows.filter(x=>x.time<=cutoff&&(x.lastSourceTime??x.time)<=cutoff)
      .map(({time,open,high,low,close,volume})=>({time,open,high,low,close,volume:Number.isFinite(volume)?volume:null}));
    if(!v.rows.length)return;
    for(const x of list){
      jobs.set(x.uid,async()=>{
        if(ticket!==v.revision||!c.container.isConnected||!c.container.getClientRects().length)return;
        let result;v.busy=(v.busy||0)+1;
        try{
          const task=job(x,v);
          if(!task.pine){
            const forming=page==='Live'&&v.rows.at(-1)?.time+task.step>Date.now()/1000;
            task.bars=task.bars.slice(forming?-4097:-4096,forming?-1:undefined);
            result={start:v.rows.length-task.bars.length-(forming?1:0)};
          }
          result={...result,...await run(task)};
          if(result.intrabar&&ticket===v.revision)v.ticks.set(x.uid,result.intrabar);

        }
        catch(e){result={error:e.message}}finally{v.busy--}
        if(ticket!==v.revision)return;
        v.outputs.set(x.uid,result);paint(c);
        const status=document.getElementById('indicator-'+x.uid);
        if(status)status.textContent=describe(result);
      });
    }
    drain();
  }
  function paintPine(ctx,out,t,px,y,c,w,top,bottom,rows){
    const color=v=>t.override?t.color:/^#[\da-f]{6}([\da-f]{2})?$/i.test(v)?v:t.color;
    const coordinate=(v,o)=>!Number.isFinite(v)?null:o.xloc==='xloc.bar_time'?c.timeToX(v/1000):px(v);
    const width=Math.max(1,Math.min(40,Math.abs(px(rows.length-1)-px(Math.max(0,rows.length-2)))||4));
    function segment(x1,y1,x2,y2,tint,size,style){
      if(![x1,x2,y1,y2].every(Number.isFinite))return;
      ctx.lineWidth=Math.min(12,Math.max(1,Number(size)||1));
      ctx.setLineDash(style?.endsWith('dotted')?[1,3]:style?.endsWith('dashed')?[5,4]:[]);
      ctx.strokeStyle=color(tint);
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function text(str,x,y,tint,bg,align='center'){
      if(!t.label||!str||!Number.isFinite(x)||!Number.isFinite(y))return;
      ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';
      String(str).split('\n').forEach((line,i)=>{
        const at=y+i*12,len=Math.min(w,ctx.measureText(line).width+6);
        if(bg){ctx.fillStyle=color(bg);ctx.fillRect(x-(align==='center'?len/2:align==='right'?len:0),at-6,len,12)}
        ctx.fillStyle=tint?color(tint):'#ffffff';ctx.fillText(line,x,at,w);
      });
      ctx.restore();
    }
    for(const l of out.lines){
      let prev;
      for(let i=0;i<rows.length;i++){
        const a=l.values[i];
        if(!Number.isFinite(a)){if(l.style==='plot.style_linebr')prev=null;continue}
        const x=px(i),at=y(a),tint=l.colors[i];
        if(!Number.isFinite(x)||!Number.isFinite(at)||x< -width||x>w+width)continue;
        ctx.fillStyle=color(tint);
        if(l.kind==='hist')ctx.fillRect(x-width*.36,y(0),width*.72,at-y(0));
        else if(l.kind==='band'){if(Number.isFinite(l.other[i]))ctx.fillRect(x-width/2,at,width+.5,y(l.other[i])-at)}
        else if(l.kind==='bgcolor')ctx.fillRect(x-width/2,top,width+.5,bottom-top);
        else if(l.kind==='plotcandle'||l.kind==='barcolor'){
          const r=rows[i],[o,h,lo,cl]=l.candles?.[i]||[r.open,r.high,r.low,r.close];
          if(![o,h,lo,cl].every(Number.isFinite))continue;
          segment(x,y(h),x,y(lo),tint,1);
          ctx.fillRect(x-width*.35,y(o),width*.7,y(cl)-y(o)||1);
        }else if(l.kind==='marker'){
          const below=l.location==='location.belowbar';
          const pos=l.location==='location.bottom'?bottom-9:l.location==='location.top'?top+9:
            l.location==='location.absolute'?at:at+(below?10:-10);
          const icon=l.char||({circle:'●',cross:'+',xcross:'×',square:'■',diamond:'◆',flag:'⚑',arrowup:'↑',arrowdown:'↓',
            triangleup:'▲',triangledown:'▼',labelup:'▲',labeldown:'▼'})[l.style?.split('.')[1]]||'●';
          text(icon,x,pos,tint||t.color);
          text(l.text,x,pos+(below?12:-12),'#ffffff',tint||t.color);
        }else if(l.style==='plot.style_circles'||l.style==='plot.style_cross')text(l.style.endsWith('cross')?'+':'●',x,at,tint||t.color);
        else if(prev)segment(prev.x,prev.at,x,at,tint,l.width,l.style);
        prev={x,at};
      }
    }
    for(const obj of out.objects){
      const at=value=>coordinate(value,obj);
      if(obj.kind==='line'){
        let x1=at(obj.x1),x2=at(obj.x2),y1=y(obj.y1),y2=y(obj.y2);
        if(![obj.y1,obj.y2,x1,x2].every(Number.isFinite))continue;
        const slope=(y2-y1)/(x2-x1);
        if(Number.isFinite(slope)){
          if(['extend.left','extend.both'].includes(obj.extend)){y1-=x1*slope;x1=0}
          if(['extend.right','extend.both'].includes(obj.extend)){y2+=(w-x2)*slope;x2=w}
        }
        segment(x1,y1,x2,y2,obj.color,obj.width,obj.style);
      }else if(obj.kind==='box'){
        const left=at(obj.left),right=at(obj.right);
        if(![left,right,obj.top,obj.bottom].every(Number.isFinite))continue;
        const a=y(obj.top),b=y(obj.bottom);
        ctx.save();
        ctx.fillStyle=color(obj.bgcolor);if(obj.bgcolor===undefined)ctx.globalAlpha*=.15;
        if(obj.bgcolor!==null)ctx.fillRect(left,a,right-left,b-a);
        ctx.restore();ctx.strokeStyle=color(obj.border_color);ctx.lineWidth=Math.max(1,Math.min(10,obj.border_width||1));
        ctx.setLineDash(obj.border_style==='line.style_dashed'?[4,3]:obj.border_style==='line.style_dotted'?[1,3]:[]);
        if(obj.border_color!==null)ctx.strokeRect(left,a,right-left,b-a);
        const align=obj.text_halign?.split('_').at(-1)||'center';
        text(obj.text,align==='right'?right:align==='left'?left:(left+right)/2,obj.text_valign==='text.align_top'?a+6:obj.text_valign==='text.align_bottom'?b-6:(a+b)/2,obj.text_color,null,align);
      }else if(obj.kind==='label'){
        const x=at(obj.x);
        const pos=obj.yloc==='yloc.abovebar'?y(rows[obj.x]?.high)-10:obj.yloc==='yloc.belowbar'?y(rows[obj.x]?.low)+10:
          Number.isFinite(obj.y)?y(obj.y):null;
        text(obj.text,x,pos,obj.textcolor,obj.style==='label.style_none'?null:obj.color);
      }else if(obj.kind==='table'){
        const cells=Object.values(obj.cells);
        const cw=Math.min(130,w/obj.columns),rh=14,bw=cw*obj.columns,bh=rh*obj.rows;
        const left=obj.position?.endsWith('left')?0:obj.position?.endsWith('right')?w-bw:(w-bw)/2;
        const yt=obj.position?.includes('bottom')?bottom-bh:obj.position?.includes('middle')?(top+bottom-bh)/2:top;
        for(const cell of cells){
          const merge=obj.merges.find(m=>m.x===cell.x&&m.y===cell.y);
          const x=left+cell.x*cw,a=yt+cell.y*rh,len=cw*(merge?merge.right-cell.x+1:1);
          ctx.fillStyle=cell.bg?color(cell.bg):obj.bgcolor?color(obj.bgcolor):'rgba(12,23,40,.82)';
          ctx.fillRect(x,a,len-1,rh-1);ctx.fillStyle=cell.color?color(cell.color):'#ffffff';
          ctx.fillText(cell.text,x+2,a+10,Math.max(1,len-4));
        }
      }
    }
  }
  function pineInput(parent,x,input){
    const {id,label,type,options,def,min,max,step}=input;
    const wrap=create(parent,'label',label);
    const el=create(wrap,options?'select':'input');
    const value=x.inputs?.[id]??def;
    if(options){
      for(const choice of options)create(el,'option',String(choice)).value=String(choice);
      el.value=String(value);
    }else{
      el.type=type==='bool'?'checkbox':type==='color'?'color':typeof def==='number'?'number':'text';
      if(el.type==='checkbox')el.checked=value;
      else el.value=el.type==='color'?String(value).slice(0,7):value;
      if(min!=null)el.min=min;if(max!=null)el.max=max;
      if(el.type==='number')el.step=step??(type==='int'?1:'any');
    }
    el.onchange=()=>{
      if(!el.checkValidity()||el.type==='number'&&el.value===''){el.reportValidity();return}
      const selected=options?options[el.selectedIndex]:el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value;
      x.inputs={...x.inputs,[id]:selected};
      for(const view of views.values())view.ticks.delete(x.uid);
      refresh();
    };
  }
  function tick(c){
    const v=views.get(c);
    if(!v||v.pending||!layouts[pane(c)].some(t=>active(t)&&scripts.get(t.script)?.language==='pine'))return;
    v.pending=setTimeout(()=>{
      v.pending=null;
      if(!views.has(c))return;
      if(v.busy){tick(c);return}
      update(c);
    },350);
  }
  function paint(c){
    const v=views.get(c);
    if(!v||v.raf)return;
    v.raf=requestAnimationFrame(()=>{
      v.raf=null;
      if(!v.outputs.size){v.canvas.hidden=true;return}
      v.canvas.hidden=false;
      const w=c.plotWidth(),h=c.plotHeight(),dpr=Math.min(2,devicePixelRatio||1);
      if(!w||!h)return;
      const ctx=v.canvas.getContext('2d');
      v.canvas.width=w*dpr;v.canvas.height=h*dpr;
      v.canvas.style.width=w+'px';v.canvas.style.height=h+'px';
      ctx.scale(dpr,dpr);ctx.font='10px system-ui';
      const x=i=>c.timeToX(v.rows[i].time),price=a=>Number.isFinite(a)?c.series.priceToCoordinate(a):null;
      let bottom=h,top=12;
      const list=layouts[pane(c)].filter(t=>v.outputs.has(t.uid));
      const scale=Math.min(1,h*.56/Math.max(1,list.reduce((s,t)=>s+(t.panel?t.height:0),0)));
      for(const t of list.sort((a,b)=>Number(a.panel)-Number(b.panel))){
        const o=v.outputs.get(t.uid);
        if(o.error){ctx.fillStyle='#ffb49c';ctx.fillText(t.id+' · '+o.error,6,top,w-12);top+=13;continue}
        ctx.save();
        let y=price;
        let paneTop=0;
        const hist=o.lines.some(l=>l.kind==='hist');
        if(t.panel){
          const height=t.height*scale;
          const a=paneTop=bottom-height;
          ctx.fillStyle='rgba(12,23,40,.87)';ctx.fillRect(0,a,w,height);
          let min=hist?0:Infinity,max=-Infinity;
          for(const l of o.lines)for(const values of [l.values,l.other||[]])for(const n of values){
            if(Number.isFinite(n)){min=Math.min(min,n);max=Math.max(max,n)}
          }
          for(const obj of o.objects||[])for(const k of ['y','y1','y2','top','bottom'])if(Number.isFinite(obj[k])){
            min=Math.min(min,obj[k]);max=Math.max(max,obj[k]);
          }
          if(min===max){min--;max++}
          if(t.id==='RSI'){min=0;max=100}
          y=n=>bottom-3-(n-min)/Math.max(.00001,max-min)*(height-9);
          ctx.strokeStyle='#77889b';
          if(t.id==='RSI')for(const r of [30,70])ctx.strokeRect(0,y(r),w,.35);
          if(t.label){ctx.fillStyle=t.color;ctx.fillText(o.note||scripts.get(t.script)?.name||t.id,5,a+11,w-10)}
        }
        ctx.globalAlpha=t.alpha/100;ctx.fillStyle=ctx.strokeStyle=t.color;
        if(t.label&&!t.panel){ctx.fillText(o.note||scripts.get(t.script)?.name||t.id,6,top,w-12);top+=13}
        const pos=new Map();
        const px=i=>{
          i+=o.start||0;
          if(!pos.has(i))pos.set(i,v.rows[i]?x(i):c.timeToX(v.rows.at(-1).time+(i-v.rows.length+1)*v.step));
          return pos.get(i)
        };
        for(const z of o.zones){
          const left=px(z.at),end=px(z.end),hi=price(z.hi),lo=price(z.lo);
          if(left==null||end==null||end<0||left>w||hi>h||lo<0)continue;
          const start=Math.max(0,left),len=Math.max(7,Math.min(w,end)-start);
          if(lo-hi>1){ctx.save();ctx.globalAlpha*=.14;ctx.fillRect(start,hi,len,lo-hi);ctx.restore()}
          ctx.strokeRect(start,hi,len,Math.max(.25,lo-hi));
          if(t.label)ctx.fillText(z.name,start+2,hi-3);
        }
        if(o.profile){
          const {lo,step,values}=o.profile;
          const peak=Math.max(...values);ctx.save();ctx.globalAlpha*=.4;
          values.forEach((n,i)=>{const y=price(lo+i*step);if(y>=0&&y<=h)ctx.fillRect(w,y,-w*.24*n/peak,Math.max(1,y-price(lo+i*step+step)))});
          ctx.restore();
        }
        if(o.objects){
          ctx.beginPath();ctx.rect(0,paneTop,w,bottom-paneTop);ctx.clip();
          try{paintPine(ctx,o,t,px,y,c,w,paneTop,bottom,v.rows)}
          catch{v.outputs.set(t.uid,{error:'Gagal menggambar hasil Pine.'});paint(c)}
        }else for(const l of o.lines){
          ctx.beginPath();let move=true;
          for(let i=0;i<l.values.length;i++){
            const a=l.values[i];
            if(a===null){move=true;continue}
            const at=px(i);
            if(at==null||at<0||at>w)continue;
            if(l.kind==='hist')ctx.fillRect(at-1,y(0),2,y(a)-y(0));
            else if(l.kind==='label'){if(t.label)ctx.fillText(String(+a.toFixed(2)),at,y(a))}
            else if(l.kind==='band'){if(l.other[i]!==null)ctx.fillRect(at,y(a),2,y(l.other[i])-y(a))}
            else {if(move)ctx.moveTo(at,y(a));else ctx.lineTo(at,y(a));move=false}
          }
          ctx.stroke();
        }
        if(t.panel)bottom-=t.height*scale;
        ctx.restore();
      }
    });
  }
  function refresh(){
    if(db&&!storageError)persist(page,layouts).catch(e=>msg(e.message));
    document.documentElement.classList.toggle('amy-ict-off',!ict());
    for(const [c,v] of views){
      c.setIctLevels(c.lastIctLevels);c.refreshIct?.();c.renderDrawings();update(c,v.raw);
    }
  }
  const create=(parent,tag,text,cls)=>{
    const elem=document.createElement(tag);if(cls)elem.className=cls;
    if(text)elem.textContent=text;
    parent.append(elem);return elem;
  };
  function action(parent,title,click){
    const b=create(parent,'button',title);b.type='button';b.onclick=click;return b;
  }
  const dialog=document.createElement('dialog');dialog.className='amy-indicators';
  const head=create(dialog,'header'),title=create(head,'strong'),main=create(dialog,'section');
  action(head,'Tutup',()=>dialog.close());
  const foot=create(dialog,'footer'),notice=create(foot,'output');
  const msg=t=>notice.textContent=t;
  const current=()=>[...views].find(([c])=>pane(c)===chosen)?.[1];
  const describe=r=>r?.error||(r?.warnings?.length?[r.note,...r.warnings].join(' · '):r?.note)||(r?.lines?.length||r?.zones?.length?'Aktif':'Menunggu data atau pola');
  function reset(label){
    main.replaceChildren();title.textContent=label+' · '+page+' / '+chosen;
    foot.replaceChildren(notice);msg(storageError);main.scrollTop=0;
  }
  function editor(existing,copy=false){
    reset('Pine v5 / v6 · Amy');
    const name=create(main,'input');name.placeholder='Nama indikator';name.value=(existing?.name||'Momentum')+(copy?' · salinan':'');
    const code=create(main,'textarea');
    code.wrap='off';code.spellcheck=false;code.autocomplete='off';
    code.value=existing?.source??'//@version=6\nindicator("EMA", overlay=true)\nn = input.int(14, "Periode", minval=1)\nplot(ta.ema(close, n), "EMA", color=color.aqua)';
    const where=create(main,'small');
    const cursor=()=>{const text=code.value.slice(0,code.selectionStart).split('\n');where.textContent='Baris '+text.length+' · Kolom '+(text.at(-1).length+1)};
    code.onkeyup=code.onclick=code.oninput=cursor;cursor();
    create(main,'small','Tempel source Pine v5/v6 dengan indicator(). Dukungan bertahap · XAUUSD lokal · waktu UTC · tanpa order atau alert Pine. Gunakan Pratinjau untuk memeriksa API dan input.');
    const help=create(main,'details');create(help,'summary','Bahasa Amy · API v1');
    create(help,'p','Satu perintah per baris. let nama = ekspresi atau input nama = angka. Tersedia open, high, low, close, volume, bar, na dan param. close[1] membaca bar sebelumnya. Operasi + − * /, perbandingan, if(kondisi, a, b), abs(x), atr(n), sma, ema, rsi, highest, lowest (seri, n), crossover(a,b). mtf(H1,high) mengagregasi sampai bar saat ini. Pilih M5, M15, H1 atau H4 yang selaras. plot(x), line(x), hist(x), label(x), band(a,b). Gunakan // untuk catatan. Format lama tetap tersedia.');
    create(help,'pre','input n = 14\nlet nilai = rsi(close, n)\nplot(nilai)\nline(70)\nline(30)');
    let busy=false;
    async function apply(save){
      if(busy)return;
      const source=code.value,caption=name.value.trim(),v=current();
      if(!caption)return msg('Isi nama indikator.');
      const x=instance('custom',existing?.uid);
      const cursorAtStart=v?.cutoff;
      busy=true;msg('Memeriksa…');
      try{
        const result=await run(job(x,v||{rows:[],step:300},source));
        if(page==='Replay'&&(v!==current()||v?.cutoff!==cursorAtStart))return msg('Cursor berubah. Periksa ulang.');
        if(code.value!==source||name.value.trim()!==caption)return msg('Draf berubah. Periksa ulang.');
        if(!save)return msg(['Valid',...(result.warnings||[]),(result.lines.length?result.lines.map(l=>l.name+' '+(l.values.at(-1)?.toFixed(3)??'—')).join(' / '):(result.objects?.length||0)+' objek')].join(' · '));
        const uid=copy||!existing?uuid():existing.uid;
        const entry={name:caption,uid,source,language:result.objects?'pine':1,inputs:result.inputs,panel:result.overlay===false,revision:copy?1:(existing?.revision||0)+1,updatedAt:Date.now()};
        await persist('script/'+uid,entry);
        scripts.set(uid,entry);
        if(!layouts[chosen].some(t=>t.script===uid))layouts[chosen].push({...x,script:uid,panel:entry.panel});
        for(const set of Object.values(layouts))for(const item of set)if(item.script===uid){
          if(existing?.source!==source){
            item.inputs=Object.fromEntries((entry.inputs||[]).filter(input=>
              Object.hasOwn(item.inputs||{},input.id)&&existing?.inputs?.some(prev=>
                prev.id===input.id&&JSON.stringify(prev)===JSON.stringify(input)))
              .map(input=>[input.id,item.inputs[input.id]]));
            item.panel=entry.panel;
          }
          for(const view of views.values())view.ticks.delete(item.uid);
        }
        await persist(page,layouts);
        refresh();home();msg(['Script tersimpan.',...(result.warnings||[])].join(' · '));
      }catch(e){msg(e.message)}finally{busy=false}
    }
    action(foot,'Kembali',home);action(foot,'Pratinjau',()=>apply(false));action(foot,'Simpan & pakai',()=>apply(true));
  }
  function card(x){
    const set=layouts[chosen],row=create(main,'details',null,'ai-card');
    const summary=create(row,'summary',(scripts.get(x.script)?.name||x.id)+' · '+(active(x)?'aktif':'nonaktif'));
    if(x.id!=='ICT'){
      const state=create(row,'small',describe(current()?.outputs.get(x.uid)));state.id='indicator-'+x.uid;
    }
    const field=(label,key,type,min,max,step)=>{
      const wrap=create(row,'label',label),el=create(wrap,'input');el.type=type;
      if(type==='checkbox')el.checked=x[key];else el.value=x[key];
      if(min!=null)el.min=min;if(max!=null)el.max=max;if(step)el.step=step;
      el.onchange=()=>{
        if(!el.checkValidity()||!el.value){el.reportValidity();el.value=x[key];return}
        x[key]=type==='checkbox'?el.checked:type==='color'?el.value:el.valueAsNumber;
        refresh();summary.textContent=(scripts.get(x.script)?.name||x.id)+' · '+(active(x)?'aktif':'nonaktif');
      };
    };
    field('Aktifkan','enabled','checkbox');
    if(x.id!=='ICT'){
      field('Terlihat','visible','checkbox');field('Label','label','checkbox');
      const script=scripts.get(x.script);
      if(script?.language==='pine'){
        field('Timpa warna Pine','override','checkbox');
        for(const input of script.inputs||[])pineInput(row,x,input);
      }else field(catalog[x.id][1],'param','number',1,x.id==='SND'?3:x.id==='AMD'?17:undefined);
      if(x.id==='Order Flow')field('Lebar bin harga','bin','number',.001,undefined,.001);
      field('Warna','color','color');field('Opasitas','alpha','range',5,100);
      if(['RSI','Volume','custom'].includes(x.id)){
        field('Panel bawah','panel','checkbox');field('Tinggi panel','height','number',35,300);
      }
      action(row,'Duplikat',()=>{set.push({...x,uid:uuid()});refresh();home()});
      action(row,'Naik',()=>{const i=set.indexOf(x);if(i>0)set.splice(i-1,0,...set.splice(i,1));refresh();home()});
    }else create(row,'p',catalog.ICT[1]);
    action(row,'Lepas',()=>{set.splice(set.indexOf(x),1);refresh();home()});
  }
  function home(){
    reset('Indikator');
    if(page==='Replay'){
      for(const k of panes)action(main,k,()=>{chosen=k;home()});
      action(main,chosen==='Utama'?'Salin dari Split':'Salin dari Utama',()=>{
        layouts[chosen]=layouts[chosen==='Utama'?'Split':'Utama'].map(t=>({...t,uid:uuid()}));refresh();home();
      });
    }
    create(main,'h3','Susunan aktif');
    for(const x of layouts[chosen])card(x);
    create(main,'h3','Bawaan');
    const search=create(main,'input');search.placeholder='Cari indikator';
    const list=create(main,'div',null,'ai-list');
    for(const id in catalog)if(id!=='custom')action(list,'+ '+id,()=>{
      const existing=layouts[chosen].find(t=>t.id===id);
      if(existing)existing.enabled=existing.visible=true;
      else layouts[chosen].push(instance(id));
      refresh();home();
    });
    search.oninput=()=>{for(const b of list.children)b.hidden=!b.textContent.toLowerCase().includes(search.value.toLowerCase())};
    create(main,'p','Pine memakai histori chart sampai cursor. Bawaan dan Amy memakai hingga 4.096 bar. Wave dan pola adalah kandidat. Volume mengikuti ketersediaan feed. Profil merupakan estimasi OHLC atau TPO, tanpa order book.');
    create(main,'h3','Script saya');
    action(main,'+ Tulis script',()=>editor());
    for(const s of scripts.values()){
      const row=create(main,'details',null,'ai-card');create(row,'summary',s.name+' · v'+s.revision);
      action(row,'+ Pakai',()=>{layouts[chosen].push({...instance('custom',s.uid),panel:!!s.panel});refresh();home()});
      action(row,'Edit',()=>editor(s));action(row,'Salin',()=>editor(s,true));
      action(row,'Hapus',async()=>{
        if(!confirm('Hapus script dan lepaskan dari susunan tersimpan Live dan Replay?'))return;
        try{
          await new Promise((resolve,reject)=>{
            const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
            for(const key of ['Live','Replay']){
              const read=store.get(key);
              read.onsuccess=()=>{
                if(!read.result)return;
                const config=read.result;for(const k of panes)if(config[k])config[k]=config[k].filter(x=>x.script!==s.uid);
                store.put(config,key);
              };
            }
            store.delete('script/'+s.uid);tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Penghapusan gagal.'));
          });
          for(const k of panes)layouts[k]=layouts[k].filter(x=>x.script!==s.uid);
          scripts.delete(s.uid);refresh();home();
        }catch(e){msg(e.message)}
      });
    }
    action(foot,'Coba ulang',()=>{refresh();home()});
    action(foot,'Simpan default',async()=>{
      try{await persist(page,layouts);msg('Default '+page+' tersimpan.')}
      catch(e){msg(e.message)}
    });
  }
  function button(parent){
    const b=action(parent,'ƒx  Koleksi & editor',async()=>{
      await local;if(!dialog.isConnected)document.body.append(dialog);
      home();dialog.showModal();
    });
    b.className='amy-indicator-open';parent.prepend(b);
  }
  root.AmyIndicators={button,update,tick,paint,ict,dispose(c){
    const v=views.get(c);if(v){v.revision++;cancelAnimationFrame(v.raf);v.canvas.remove();views.delete(c)}
  }};
})(window);
