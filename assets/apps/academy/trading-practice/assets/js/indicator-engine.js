(function(root){
  'use strict';
  const ok=Number.isFinite;
  const max=a=>Math.max(...a),min=a=>Math.min(...a);
  const mean=a=>a.every(ok)?a.reduce((s,v)=>s+v,0)/a.length:null;
  const integer=x=>{if(!Number.isSafeInteger(x)||x<1)throw Error('Periode harus bilangan bulat positif.');return x};
  function smooth(x,n,wilder=false){
    let last=null,count=0;
    return x.map((v,i)=>{
      if(!ok(v)){count=0;return last=null}
      if(++count<n)return null;
      return last=count===n?mean(x.slice(i-n+1,i+1)):last+(v-last)*(wilder?1/n:2/(n+1));
    });
  }
  function rsi(x,n){
    const d=x.map((v,i)=>ok(v)&&ok(x[i-1])?v-x[i-1]:null);
    const g=smooth(d.map(v=>ok(v)?Math.max(0,v):null),n,true);
    const l=smooth(d.map(v=>ok(v)?Math.max(0,-v):null),n,true);
    return g.map((v,i)=>!ok(v)?null:v+l[i]===0?50:100*v/(v+l[i]));
  }
  function atr(b,n){
    return smooth(b.map(({high:h,low:l},i)=>{
      const c=b[i-1]?.close??l;
      return Math.max(h-l,Math.abs(h-c),Math.abs(l-c));
    }),n,true);
  }
  function aggregate(b,tf,key,step){
    const sec=({M5:300,M15:900,H1:3600,H4:14400})[tf];
    if(!ok(sec)||sec<step||sec%step||!['open','high','low','close','volume'].includes(key))throw Error('MTF perlu TF kelipatan chart dan kolom OHLCV.');
    let group,cur,good;
    return b.map((row,i)=>{
      const t=Math.floor(row.time/sec);
      if(t!==group){cur=row[key];group=t;good=row.time%sec===0}
      else {
        good=good && row.time===b[i-1].time+step;
        if(key==='high')cur=Math.max(cur,row.high);
        if(key==='low')cur=Math.min(cur,row.low);
        if(key==='close')cur=row.close;
        if(key==='volume')cur=ok(cur)&&ok(row.volume)?cur+row.volume:null;
      }
      return good&&ok(cur)?cur:null;
    });
  }

  // Each expression evaluates to a scalar or a numeric series. Names resolve only in the private map.
  function script(src,b,step,param,emit){
    let fuel=5000000,space=2400000,line=0,col=0,tokens,pos;
    function charge(n){if((fuel-=n)<0)throw Error('Anggaran komputasi habis. Kurangi jendela perhitungan.')}
    function series(fn){
      charge(b.length);
      if((space-=b.length)<0)throw Error('Memori seri penuh.');
      return b.map((_,i)=>{const v=fn(i);return ok(v)?v:null});
    }
    const get=(v,i)=>Array.isArray(v)?v[i]:v;
    const vars=new Map(['open','high','low','close','volume'].map(k=>[k,series(i=>b[i][k])]));
    vars.set('bar',series(i=>i));vars.set('param',param);vars.set('na',null);
    const prec=new Map([['>',1],['<',1],['>=',1],['<=',1],['==',1],['!=',1],['+',2],['-',2],['*',3],['/',3]]);
    function take(expected){
      const tok=tokens[pos++];col=(tok?.index??tokens.at(-1)?.index??0)+1;
      if(!tok||expected&&tok[0]!==expected)throw Error('Diharapkan '+(expected||'ekspresi')+'.');
      charge(1);return tok[0];
    }
    const peek=()=>tokens[pos]?.[0];
    function call(name){
      take('(');
      if(name==='mtf'){
        const frame=take();take(',');const key=take();take(')');
        const a=aggregate(b,frame,key,step);return series(i=>a[i]);
      }
      const args=[expr()];
      while(peek()===','){take();args.push(expr())}
      take(')');
      const [a,n,c]=args;
      const len=k=>{if(args.length!==k)throw Error(name+' perlu '+k+' argumen.')};
      if(name==='if'){len(3);return series(i=>!ok(get(a,i))?null:get(get(a,i)?n:c,i))}
      if(name==='abs'){len(1);return series(i=>ok(get(a,i))?Math.abs(get(a,i)):null)}
      if(name==='atr'){len(1);const y=atr(b,integer(a));return series(i=>y[i])}
      if(name==='input'){len(1);if(!ok(a))throw Error('Nilai input harus angka.');return a}
      len(2);
      if(name==='crossover')return series(i=>[a,n].every(x=>ok(get(x,i))&&ok(get(x,i-1)))?
        +(get(a,i-1)<=get(n,i-1)&&get(a,i)>get(n,i)):null);
      integer(n);
      const x=Array.isArray(a)?a:series(()=>a);
      if(name==='ema'||name==='rsi'){
        const y=name==='ema'?smooth(x,n):rsi(x,n);
        return series(i=>y[i]);
      }
      if(!['highest','lowest','sma'].includes(name))throw Error('Fungsi tidak dikenal.');
      charge(b.length*Math.min(b.length,n));
      return series(i=>{
        if(i+1<n)return null;
        const w=x.slice(i-n+1,i+1);
        return !w.every(ok)?null:name==='highest'?max(w):name==='lowest'?min(w):mean(w);
      });
    }
    function expr(level=0){
      const token=take();
      let x;
      if(token==='('){x=expr();take(')')}
      else if(token==='-'){const v=expr(3);x=ok(v)?-v:series(i=>ok(get(v,i))?-get(v,i):null)}
      else if(/^\d/.test(token)&&ok(+token))x=+token;
      else if(peek()==='(')x=call(token);
      else if(vars.has(token))x=vars.get(token);
      else throw Error('Nama atau simbol tidak dikenal · '+token.slice(0,32));
      if(peek()==='['){
        take();const k=integer(Number(take()));take(']');
        const v=x;x=series(i=>i<k?null:get(v,i-k));
      }
      while(prec.get(peek())>level){
        const op=take(),left=x,right=expr(prec.get(op));
        x=series(i=>{
          const a=get(left,i),b=get(right,i);
          if(!ok(a)||!ok(b))return null;
          switch(op){
            case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return b?a/b:null;
            case '>':return +(a>b);case '<':return +(a<b);case '>=':return +(a>=b);
            case '<=':return +(a<=b);case '==':return +(a===b);case '!=':return +(a!==b);
          }
        });
      }
      return x;
    }
    let plots=0;
    try{
      if(src.length*2>1048576)throw Error('Memori teks melebihi 1 MiB.');
      for(const raw of src.split('\n')){
        line++;pos=0;
        const content=raw.split('//',1)[0];
        tokens=[...content.matchAll(/\d+(?:\.\d+)?|[a-zA-Z_]\w*|<=|>=|==|!=|\S/g)];
        if(!tokens.length)continue;
        let cmd=take();
        if(cmd==='let'||cmd==='input'){
          const key=take();
          if(!/^[a-zA-Z_]\w*$/.test(key)||vars.has(key))throw Error('Nama variabel tidak valid atau sudah dipakai.');
          take('=');const value=expr();
          if(cmd==='input'&&!ok(value))throw Error('Input perlu angka.');
          vars.set(key,value);
        }else if(['plot','line','hist','band','label'].includes(cmd)){
          take('(');const v=expr();const values=series(i=>get(v,i));
          let other;
          if(cmd==='band'){take(',');const w=expr();other=series(i=>get(w,i))}
          take(')');emit(cmd+' '+(++plots),values,cmd,other);
        }else throw Error('Gunakan let, input, plot, line, hist, band atau label.');
        if(peek()) {take();throw Error('Simbol berlebih. Satu perintah per baris.')}
      }
      if(!plots)throw Error('Tambahkan plot(close).');
    }catch(e){throw Error('Baris '+line+', kolom '+col+' · '+e.message)}
  }
  function pivots(b,n){
    const out=[];
    for(let i=n;i+n<b.length;i++){
      const w=b.slice(i-n,i+n+1);
      const hi=w.every((v,j)=>j===n||v.high<b[i].high);
      const lo=w.every((v,j)=>j===n||v.low>b[i].low);
      if(hi!==lo)out.push({i,at:i+n,v:hi?b[i].high:b[i].low,d:hi?1:-1});
    }
    return out;
  }
  function alternating(points){
    const a=[];
    for(const p of points){
      const last=a.at(-1);
      if(last?.d!==p.d)a.push(p);
      else if(p.d*(p.v-last.v)>0)a[a.length-1]=p;
    }
    return a;
  }
  function profile(b,step,mode){
    const lo=min(b.map(x=>x.low)),hi=max(b.map(x=>x.high));
    const bins=Math.floor((hi-lo)/step)+1;
    if(!ok(bins)||bins<1||bins>20000||bins*b.length>8000000)throw Error('Perbesar bin harga atau perkecil jendela.');
    const values=Array(bins).fill(0);
    for(const bar of b){
      const left=Math.floor((bar.low-lo)/step),right=Math.floor((bar.high-lo)/step);
      const size=mode==='volume'?bar.volume/(right-left+1):1;
      for(let i=left;i<=right;i++)values[i]+=size;
    }
    const poc=values.indexOf(max(values)),target=.7*values.reduce((a,v)=>a+v,0);
    if(!target)return null;
    let a=poc,z=poc,acc=values[poc];
    while(acc<target && (a>0||z<bins-1)){
      if((values[a-1]??-1)>=(values[z+1]??-1))acc+=values[--a];else acc+=values[++z];
    }
    return {lo,step,values,poc:lo+poc*step,val:lo+a*step,vah:lo+z*step};
  }
  function nyHour(sec){
    const d=new Date(sec*1000),y=d.getUTCFullYear();
    const mar1=Date.UTC(y,2,1)/1000,nov1=Date.UTC(y,10,1)/1000;
    const dstStart=mar1+((7-new Date(mar1*1000).getUTCDay())%7+7)*86400+7*3600;
    const dstEnd=nov1+((7-new Date(nov1*1000).getUTCDay())%7)*86400+6*3600;
    const offset=sec>=dstStart&&sec<dstEnd?-4:-5;
    return ((d.getUTCHours()+offset)%24+24)%24;
  }
  function calculate(job,compiled){
    const {id,bars:b,step=300,param=14,source='',bin=.5,volumeType='belum terverifikasi'}=job;
    if(id==='custom'&&(job.pine||/^\s*\/\/@version\s*=|^\s*(?:indicator|strategy|library)\s*\(/m.test(source))){
      if(!root.AmyPine)throw Error('Runtime Pine tidak tersedia dalam sandbox.');
      return root.AmyPine.run(job,compiled);
    }
    const out={lines:[],zones:[],note:''};
    if(!b.length && id!=='custom')return out;
    integer(param);
    const line=(name,values,kind='plot',other)=>out.lines.push({name,values,kind,other});
    const zone=(name,at,a,z=a,end=b.length-1)=>{
      if(ok(a)&&ok(z)&&at>=0&&at<=end)out.zones.push({name,at,lo:Math.min(a,z),hi:Math.max(a,z),end});
    };
    const closes=b.map(x=>x.close);
    if(id==='custom'){script(source,b,step,param,line);return out}
    if(id==='RSI'){line('RSI '+param,rsi(closes,param));return out}
    if(id==='Volume'){
      const v=b.map(x=>ok(x.volume)?x.volume:null);
      out.note=v.some(ok)?'Volume · '+volumeType:'Volume tidak tersedia';
      line(out.note,v,'hist');line('MA '+param,smooth(v,param));return out;
    }
    const tr=['SNR','SND','NeoWave','Chart Pattern'].includes(id)?atr(b,14):[];
    const swings=['Fibonacci','SNR','Elliott Wave','Chart Pattern'].includes(id)?pivots(b,Math.min(param,Math.max(1,b.length))):[];
    const p=['Fibonacci','Elliott Wave','Chart Pattern'].includes(id)?alternating(swings):[];
    const end=b.length-1;
    const note=(txt)=>out.note=txt;
    if(id==='Fibonacci' && p.length>=2){
      const a=p.at(-2),z=p.at(-1);
      for(const ratio of [0,.236,.382,.5,.618,.786,1])zone(String(+(ratio*100).toFixed(1))+'%',z.at,z.v+(a.v-z.v)*ratio);
    }
    if(id==='CRT'){
      for(let i=param;i<=end;i++){
        const x=b[i],ref=b[i-param],hi=x.high>ref.high,lo=x.low<ref.low;
        if(hi!==lo&&x.close<ref.high&&x.close>ref.low){
          zone('CRT '+(hi?'high':'low'),i,ref.low,ref.high,Math.min(i+1,end));
          zone('EQ',i,(ref.low+ref.high)/2,undefined,Math.min(i+1,end));
        }
      }
    }
    if(id==='SNR'){
      let clusters=[];
      for(let i=0,k=0;i<=end;i++){
        clusters=clusters.filter(c=>{
          const broken=c.d*(b[i].close-c.v)>c.w;
          if(broken&&c.n>1)zone('Break ×'+c.n,c.at,c.v-c.w,c.v+c.w,i);
          return !broken;
        });
        const s=swings[k];
        if(s?.at!==i)continue;
        k++;
        if(!tr[i-1])continue;
        const w=.2*tr[i-1],c=clusters.find(c=>c.d===s.d&&Math.abs(c.v-s.v)<=w);
        if(!c)clusters.push({...s,n:1,w});
        else {
          if(c.n>1)zone('SNR ×'+c.n,c.at,c.v-c.w,c.v+c.w,i-1);
          c.v=(c.v*c.n+s.v)/(c.n+1);c.n++;c.at=i;c.w=w;
        }
      }
      for(const c of clusters)if(c.n>1)zone((c.d>0?'R':'S')+' ×'+c.n,c.at,c.v-c.w,c.v+c.w);
    }
    function supply(i,lo,hi,d,label){
      let j=i+1,touch=false;
      for(;j<=end;j++){
        if(d>0?b[j].close<lo:b[j].close>hi)break;
        if(b[j].high>=lo&&b[j].low<=hi)touch=true;
      }
      zone(label+(j<=end?' · batal':touch?' · retest':' · fresh'),i,lo,hi,Math.min(j,end));
    }
    if(id==='SND'){
      for(let i=14;i<=end;i++){
        const t=tr[i-1],base=[];
        for(let k=i-1;k>=Math.max(0,i-Math.min(3,param));k--){
          if(Math.abs(b[k].open-b[k].close)>.5*t)break;
          base.push(b[k]);
        }
        if(!base.length||!t)continue;
        const hi=max(base.map(x=>x.high)),lo=min(base.map(x=>x.low));
        if(b[i].close>=hi+t)supply(i,lo,hi,1,'Demand');
        if(b[i].close<=lo-t)supply(i,lo,hi,-1,'Supply');
      }
    }
    if(id==='AMD'){
      let hi,lo,start,d=0,complete=false;
      for(let i=0;i<=end;i++){
        const x=b[i],h=nyHour(x.time);
        if(h>=20){
          if(h===20 && x.time%3600===0){start=x.time;hi=x.high;lo=x.low;d=0;complete=false}
          hi=Math.max(hi,x.high);lo=Math.min(lo,x.low);continue;
        }
        if(!start||x.time-start>=86400||!b[i-1]||x.time!==b[i-1].time+step){start=null;continue}
        if(x.time-start===14400){complete=step<=3600&&b[i-14400/step]?.time===start; if(complete)zone('Akumulasi',i,lo,hi,i)}
        if(!complete||h>=Math.min(17,param))continue;
        if(!d&&x.high>hi&&x.low<lo){complete=false;continue}
        if(!d&&x.close<hi&&x.close>lo&&(x.high>hi||x.low<lo)){
          d=x.high>hi?-1:1;zone('Manipulasi?',i,d>0?lo:hi,undefined,i);
        }else if(d&&(d>0?x.close>hi:x.close<lo)){zone('Distribusi',i,x.close,undefined,i);complete=false}
      }
    }
    if(id==='NeoWave'){
      const waves=[];let d=0,edge=b[0].close,k=0;
      for(let i=1;i<=end;i++){
        const x=b[i];
        if(!tr[i-1])continue;
        if(!d)d=x.close>=edge?1:-1;
        if(d>0?x.high>edge:x.low<edge){edge=d>0?x.high:x.low;k=i}
        if(d*(edge-x.close)<tr[i-1]*param)continue;
        waves.push({v:edge,i:k});const [a,m,n,z]=waves.slice(-4);
        let label='Monowave?';
        if(z){
          const r=Math.abs((n.v-m.v)/(m.v-a.v)),dur=z.i-n.i;
          label=(r>=.382&&r<=1&&(z.v-n.v)*(m.v-a.v)>0?'ABC?':'Monowave?')+
            ' '+Math.abs(z.v-n.v).toFixed(2)+' / '+dur+'b · B/A '+r.toFixed(2)+' · t '+(dur/Math.max(1,n.i-m.i)).toFixed(2);
        }
        zone(label,i,edge,undefined,i);d=-d;edge=x.close;k=i;
      }
    }
    if(id==='Elliott Wave'){
      for(let j=5;j<p.length;j++){
        const [a,m,c,u,v,z]=p.slice(j-5,j+1),d=m.d;
        const l1=d*(m.v-a.v),l3=d*(u.v-c.v),l5=d*(z.v-v.v);
        if(d*(c.v-a.v)<=0||d*(u.v-m.v)<=0||d*(v.v-m.v)<=0||l3<Math.min(l1,l5)||l5<=0)continue;
        zone('Impuls 1–5?',z.at,z.v,undefined,z.at);
        const [A,B,C]=p.slice(j+1,j+4);
        if(C&&d*(A.v-z.v)<0&&d*(B.v-A.v)>0&&d*(C.v-A.v)<0)zone('ABC?',C.at,C.v,undefined,C.at);
      }
    }
    if(id==='Chart Pattern'){
      for(let j=2;j<p.length;j++){
        const z=p[j],m=p[j-1],h=p[j-2],d=z.d,t=tr[z.at-1],until=p[j+1]?.at??end;
        const check=(label,f)=>{
          let i=z.at;while(i<=until&&d*(b[i].close-f(i))>=0)i++;
          if(i<=until)zone(label+' ✓',i,f(i),undefined,i);
          else if(until===end)zone(label+'?',z.at,f(z.at));
        };
        if(t&&Math.abs(h.v-z.v)<=.5*t)check(d>0?'Double top':'Double bottom',()=>m.v);
        const a=p[j-4],l=p[j-3];
        if(t&&a&&d*(h.v-a.v)>0&&d*(h.v-z.v)>0&&Math.abs(a.v-z.v)<=.5*t)
          check(d>0?'H&S':'Inverse H&S',i=>l.v+(m.v-l.v)*(i-l.i)/(m.i-l.i));
      }
    }
    if(id==='Order Flow'){
      const rows=b.slice(-param),vol=rows.every(x=>ok(x.volume)&&x.volume>=0)&&rows.some(x=>x.volume>0);
      if(!(bin>0))throw Error('Bin harus positif.');
      const v=profile(rows,bin,vol?'volume':'tpo');
      note(vol?'VP estimasi · sebaran OHLC · '+volumeType:'TPO · frekuensi bar');
      if(v){
        out.profile=v;
        for(const k of ['poc','val','vah'])zone(k.toUpperCase(),b.length-rows.length,v[k]);
      }
    }
    if(id==='SMC'){
      for(const size of new Set([param,Math.max(param+1,5)])){
        const a=pivots(b,size),targets=new Map();let d=0,k=0;
        for(let i=0;i<=end;i++){
          if(a[k]?.at===i){const s=a[k++];targets.set(s.d,s)}
          for(const [side,s] of targets){
            if(side*(b[i].close-s.v)<=0)continue;
            targets.delete(side);
            const tier=size===param?'Internal':'Eksternal';
            zone(tier+(d&&d!==side?' CHoCH':' BOS'),i,s.v,undefined,i);
            d=side;
            for(let j=i-1;j>=s.i;j--){
              if(d*(b[j].close-b[j].open)<0){supply(i,b[j].low,b[j].high,d,tier+' OB');break}
            }
          }
        }
      }
      for(let i=2;i<=end;i++){
        const a=b[i-2],x=b[i];
        if(a.high<x.low)supply(i,a.high,x.low,1,'FVG');
        if(a.low>x.high)supply(i,x.high,a.low,-1,'FVG');
      }
    }
    return out;
  }
  root.AmyIndicatorEngine={calculate,profile,aggregate,rsi};
})(globalThis);
