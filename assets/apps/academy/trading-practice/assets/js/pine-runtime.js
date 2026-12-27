(function(root){
  'use strict';
  const na=v=>v==null||Number.isNaN(v);
  const path=n=>n.kind==='Ident'?n.name:n.kind==='Member'?path(n.object)+'.'+n.name:'';
  const fail=(n,msg)=>{throw Error('Baris '+(n?.line||1)+', kolom '+(n?.col||1)+' · '+msg)};
  const colors={aqua:'00bcd4',black:'363a45',blue:'2196f3',fuchsia:'e040fb',gray:'787b86',green:'4caf50',lime:'00e676',maroon:'880e4f',navy:'311b92',olive:'808000',orange:'ff9800',purple:'9c27b0',red:'f23645',silver:'b2b5be',teal:'089981',white:'ffffff',yellow:'fdd835'};
  const hex=n=>Math.min(255,Math.max(0,Math.round(n))).toString(16).padStart(2,'0');
  const alpha=n=>hex(255*(100-(n??0))/100);
  const simpleMath='abs sqrt pow ceil floor exp log log10 sin cos tan asin acos atan sign max min'.split(' ');
  const calls=new Set(('indicator input input.int input.float input.string input.bool input.color input.timeframe input.session input.time input.source input.price '+
    'plot plotshape plotchar plotcandle bgcolor barcolor fill hline alertcondition alert max_bars_back '+
    'int bool float color string na nz fixnan year month dayofmonth dayofweek hour minute second time time_close timestamp timeframe.in_seconds timeframe.change request.security request.security_lower_tf ticker.heikinashi '+
    'math.avg math.round math.round_to_mintick math.sum str.tostring str.format str.format_time str.length str.upper str.lower str.contains str.replace_all str.tonumber str.trim str.substring label line box '+
    'color.new color.rgb color.r color.g color.b color.t chart.point.new chart.point.from_index chart.point.from_time chart.point.now '+
    'ta.ema ta.rma ta.sma ta.median ta.vwap ta.wma ta.stdev ta.atr ta.tr ta.rsi ta.dmi ta.macd ta.bb ta.highest ta.lowest ta.highestbars ta.lowestbars ta.pivothigh ta.pivotlow ta.crossover ta.crossunder ta.cross ta.change ta.mom ta.cum ta.barssince ta.valuewhen '+
    simpleMath.map(k=>'math.'+k).join(' ')).split(' '));
  const methods=new Set(('new from size get set clear push pop shift unshift remove insert slice includes indexof lastindexof first last sum max min avg copy reverse sort binary_search_rightmost put contains keys values '+
    'delete cell merge_cells set_position set_text_halign set_text_valign set_textcolor set_text_color set_text_size set_text set_style set_size set_color set_bgcolor set_border_color set_border_width set_border_style set_width set_extend set_point set_first_point set_second_point set_top_left_point set_bottom_right_point set_xy1 set_xy2 set_xy set_lefttop set_rightbottom get_price').split(' '));
  for(const k of 'x y x1 y1 x2 y2 top left bottom right text'.split(' ')){
    methods.add('get_'+k);methods.add('set_'+k);
  }
  const builtin=/^(ta|math|str|input|request|timeframe|color|strategy|runtime|chart|syminfo|barstate|ticker|matrix)\./;
  function compile(source){
    if(typeof source!=='string'||source.length>524288)fail(null,'Memori source melebihi 1 MiB');
    const ast=root.parsePine(source);
    const funcs=new Map(),types=new Map();
    for(const n of ast.body){
      if(n.kind==='FunctionDecl'){
        if(funcs.has(n.name)){
          const prior=funcs.get(n.name);
          const plain=body=>JSON.stringify(body,(k,v)=>['line','col'].includes(k)?undefined:v);
          if(!n.method||plain(n.body)!==plain(prior.body)||plain(n.params.map(p=>p.name))!==plain(prior.params.map(p=>p.name)))
            fail(n,'Overload belum tersedia · '+n.name);
        }
        funcs.set(n.name,n);
      }
      if(n.kind==='TypeDecl')types.set(n.name,n);

    }
    let count=0,header=0;
    function check(n){
      if(!n||typeof n!=='object')return;
      if(++count>130000)fail(n,'Memori AST tidak cukup');
      if(n.kind==='ImportStmt'||n.kind==='EnumDecl')fail(n,'Tidak tersedia · '+(n.path||n.name));
      if(n.kind==='Call'){
        const key=path(n.callee),name=n.callee.name;
        if(key==='indicator')header++;
        if(!calls.has(key)&&!funcs.has(key)&&!(
          n.callee.kind==='Member'&&!builtin.test(key)&&
          (methods.has(name)||funcs.get(name)?.method||/^array\.new_(int|float|string|bool|color|line|box|label)$/.test(key))
        ))fail(n,'API belum tersedia · '+key);
      }
      for(const value of Object.values(n))check(value);
    }
    check(ast);
    if(header!==1)fail(ast.body[0],'Diperlukan satu indicator()');
    return {ast,funcs,types};
  }

  const clocks=new Map();
  function clock(ms,tz='Etc/UTC'){
    if(!Number.isFinite(ms))return {};
    let format=clocks.get(tz);
    if(!format){
      if(clocks.size>32)clocks.clear();
      format=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
      clocks.set(tz,format);
    }
    const parts=Object.fromEntries(format.formatToParts(ms).map(p=>[p.type,+p.value]));
    const {year,month,day}=parts;
    return {...parts,dayofmonth:day,dayofweek:new Date(Date.UTC(year,month-1,day)).getUTCDay()+1};
  }
  function inSession(ms,s,tz,n){
    if(s==='24x7')return true;
    const [times,days='1234567']=String(s).split(':');
    const {hour,minute,dayofweek}=clock(ms,tz),m=hour*60+minute;
    return times.split(',').some(t=>{
      if(!/^\d{4}-\d{4}$/.test(t))fail(n,'Session tidak tersedia · '+t);
      const a=+t.slice(0,2)*60+ +t.slice(2,4),b=+t.slice(5,7)*60+ +t.slice(7);
      const d=a>=b&&a>0&&m>=a?dayofweek%7+1:dayofweek;
      return days.includes(String(d))&&(a<b?m>=a&&m<b:m>=a||m<b);
    });
  }
  function seconds(tf,step,n){
    if(tf===''||tf==null)return step;
    if(/^\d+$/.test(tf)&&+tf>=1&&+tf<=1440)return +tf*60;
    if(/^(1)?[DW]$/.test(tf))return tf.endsWith('W')?604800:86400;
    if(/^\d+S$/.test(tf)&&parseInt(tf)>0)return parseInt(tf);
    fail(n,'Timeframe tidak tersedia · '+tf);
  }
  function bucket(t,sec){
    return sec===604800?Math.floor((t+259200)/sec)*sec-259200:Math.floor(t/sec)*sec;
  }
  function smooth(state,key,x,len,ema=false){
    const s=state[key]??={count:0,sum:0,value:null};
    if(!na(x)){
      if(s.value!=null)s.value+=(x-s.value)*(ema?2/(len+1):1/len);
      else if(ema)s.value=x;
      else {s.sum+=x;if(++s.count===len)s.value=s.sum/len}
    }
    return s.value;
  }
  const makeScope=parent=>({parent,vars:new Map(),children:new Map(),states:new Map()});
  function child(env,node,parent=env){
    if(!env.children.has(node))env.children.set(node,makeScope(parent));
    return env.children.get(node);
  }
  const BREAK=Symbol(),CONTINUE=Symbol();
  function run(job,program=compile(job.source)){
    const {ast,funcs,types}=program,v6=ast.version===6;
    const {bars,step=300,inputs={},live=false}=job;
    if(bars.length+(job.minutes?.length||0)>262144)fail(null,'Buffer OHLCV melebihi 32 MiB');
    if(job.minutes&&!job.minutes.every((b,i)=>Number.isFinite(b.time)&&b.time%60===0&&(!i||job.minutes[i-1].time<b.time)))fail(null,'Urutan M1 tidak valid');
    if(!bars.every((b,i)=>Number.isFinite(b.time)&&(!i||bars[i-1].time<b.time)&&
       (job.cutoff==null||b.time<=job.cutoff)))fail(null,'Urutan atau cursor candle tidak valid');
    const warnings=new Set(),schema=new Map(),objects=new Set(),lines=new Map();
    const limits={line:50,box:50,label:50,table:9};
    const out={lines:[],zones:[],note:'',objects:[],inputs:[],warnings:[],overlay:false};
    let fuel=16000000,memory=0,depth=0;
    const charge=(n,work=1,bytes=0)=>{
      if((fuel-=work)<0)fail(n,'Batas komputasi Pine terlampaui');
      if((memory+=bytes)>32*1024*1024)fail(n,'Memori indikator melebihi 32 MiB');
    };
    const integer=(n,x,min=0)=>{if(!Number.isSafeInteger(x)||x<min)fail(n,'Nilai integer di luar batas · '+x);return x};
    const string=(n,x)=>{
      if(typeof x==='object'&&x!==null)fail(n,'Objek tidak dapat dijadikan teks');
      const t=na(x)?'NaN':String(x);
      charge(n,1,t.length*2);
      return t;
    };
    const constantExpr=(n,env)=>{
      if(!n)return true;
      if(['String','Bool','Number','Color'].includes(n.kind))return true;
      if(n.kind==='Ident')return !!env.vars.get(n.name)?.constant;
      if(n.kind==='Call')return /^input(?!\.source)/.test(path(n.callee));
      if(n.kind==='Unary')return constantExpr(n.operand,env);
      if(n.kind==='Binary')return constantExpr(n.left,env)&&constantExpr(n.right,env);
      if(n.kind==='Ternary')return [n.cond,n.then,n.else].every(v=>constantExpr(v,env));
      return false;
    };
    const seriesNames=new Set();
    function scan(n){
      if(!n||typeof n!=='object')return;
      if(n.kind==='Index'&&n.object.kind==='Ident')seriesNames.add(n.object.name);
      for(const x of Object.values(n))scan(x);
    }
    scan(ast);
    const global=makeScope(null),heikin=Symbol();
    function context(rows,period,scope,remote=false){
      let i=-1,b,previous,vars;
      function state(env,n){
        if(!env.states.has(n)){charge(n,1,128);env.states.set(n,Object.create(null))}
        return env.states.get(n);
      }
      function remember(n,s,value){
        if(!s.history)s.history=[];
        if(s.history.length<=i)charge(n,1,12*(i+1-s.history.length));
        s.history[i]=value;
        return value;
      }
      function define(env,name,value,n){
        if(name==='_')return value;
        let s=env.vars.get(name);
        if(!s){charge(n,1,96);s={};env.vars.set(name,s)}
        s.value=value;
        if(seriesNames.has(name))remember(n,s,value);
        return value;
      }
      function find(env,key){
        for(let e=env;e;e=e.parent)if(e.vars.has(key))return e;
      }
      function read(n,env){
        const key=n.name,e=find(env,key);
        if(e)return e.vars.get(key).value;
        if(Object.hasOwn(vars,key))return vars[key];
        if(/^(year|month|dayofmonth|hour|minute|second|dayofweek)$/.test(key))return clock(b.time*1000)[key];
        fail(n,'Nama tidak dikenal · '+key);
      }
      function member(n,env){
        const key=path(n);
        if(Object.hasOwn(vars,key))return vars[key];
        if(/^(label|line|box|table)\.all$/.test(key)){
          charge(n,objects.size,objects.size*12);
          return [...objects].filter(o=>o.kind===n.object.name);
        }
        if(key.startsWith('color.')&&Object.hasOwn(colors,n.name))return '#'+colors[n.name];
        if(/^dayofweek\./.test(key))return ['','sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(n.name);
        if(/^(shape|position|size|location|xloc|yloc|extend|format|display|scale|text|order|barmerge|alert|font)\.|^(plot|line|label|hline)\.style_/.test(key))return key;
        const obj=ev(n.object,env);
        if(obj?.fields instanceof Map&&obj.fields.has(n.name))return obj.fields.get(n.name);
        fail(n,'Field tidak tersedia · '+key);
      }
      function binary(n,op,a,c){
        if(op==='and'||op==='or')return op==='and'?!!a&&!!c:!!a||!!c;
        if(na(a)||na(c))return v6&&['>','<','>=','<=','==','!='].includes(op)?false:null;
        if(op==='+'&&typeof a==='string')return string(n,a+string(n,c));
        if(op==='==')return a===c;
        if(op==='!=')return a!==c;
        if(typeof a!=='number'||typeof c!=='number')fail(n,'Tipe tidak sesuai · '+op);
        switch(op){
          case '+':return a+c;case '-':return a-c;case '*':return a*c;
          case '/':return c===0?null:!v6&&n.left?.int&&n.right?.int?Math.trunc(a/c):a/c;
          case '%':return c===0?null:a%c;
          case '<':return a<c;case '>':return a>c;case '<=':return a<=c;case '>=':return a>=c;
        }
        fail(n,'Operator tidak tersedia · '+op);
      }
      function block(nodes,env){
        let result=null;
        for(const n of nodes){
          result=ev(n,env);
          if(result===BREAK||result===CONTINUE)break;
        }
        return result;
      }
      function ev(n,env){
        charge(n);
        switch(n.kind){
          case 'Number':case 'String':case 'Bool':case 'Color':return n.value;
          case 'Ident':return read(n,env);
          case 'Member':return member(n,env);
          case 'ExprStmt':return ev(n.expr,env);
          case 'FunctionDecl':case 'TypeDecl':return null;
          case 'VarDecl':{
            const old=env.vars.get(n.name);
            const restored=n.mode==='varip'&&env===global&&job.intrabar?.time===b.time&&Object.hasOwn(job.intrabar.values,n.name);
            const value=restored?job.intrabar.values[n.name]:n.mode&&old?old.value:ev(n.value,env);
            define(env,n.name,value,n);
            if(n.name!=='_'&&!i)env.vars.get(n.name).constant=n.qualifier==='const'||constantExpr(n.value,env);
            return value;
          }
          case 'Tuple':charge(n,1,n.items.length*8);return n.items.map(x=>ev(x,env));
          case 'TupleDecl':{
            const values=ev(n.value,env);
            if(values!==null&&(!Array.isArray(values)||values.length!==n.names.length))fail(n,'Tuple tidak cocok');
            n.names.forEach((name,j)=>define(env,name,values?.[j]??null,n));return values;
          }
          case 'Assign':{
            const t=n.target,e=t.kind==='Ident'&&find(env,t.name);
            const v=ev(n.value,env),x=n.op===':='?v:binary(n,n.op[0],ev(t,env),v);
            if(e){
              e.vars.get(t.name).constant=false;
              return define(e,t.name,x,n);
            }
            if(t.kind==='Member'){
              const obj=ev(t.object,env);
              if(obj?.fields instanceof Map&&obj.fields.has(t.name)){obj.fields.set(t.name,x);return x}
            }
            fail(n,'Assignment tidak valid · '+path(t));
          }
          case 'Unary':{
            const x=ev(n.operand,env);
            return n.op==='not'?(na(x)&&!v6?null:!x):na(x)?null:n.op==='-'?-x:+x;
          }
          case 'Binary':{
            const a=ev(n.left,env);
            if(v6&&((n.op==='and'&&!a)||(n.op==='or'&&a)))return !!a;
            return binary(n,n.op,a,ev(n.right,env));
          }
          case 'Ternary':return ev(ev(n.cond,env)?n.then:n.else,env);
          case 'Index':{
            const delta=ev(n.offset,env);
            if(na(delta))return null;
            integer(n,delta);
            const key=path(n.object),e=n.object.kind==='Ident'&&find(env,key);
            if(e)return e.vars.get(key).history?.[i-delta]??null;
            if(['high','low','close','open','volume'].includes(key))return rows[i-delta]?.[key]??null;
            if(key==='time')return rows[i-delta]?.time*1000||null;
            if(key==='bar_index')return i>=delta?i-delta:null;
            const s=state(env,n);
            remember(n,s,ev(n.object,env));return s.history[i-delta]??null;
          }
          case 'If':{
            const branch=ev(n.cond,env)?n.then:n.else;
            return !branch?null:Array.isArray(branch)?block(branch,child(env,branch)):ev(branch,env);
          }
          case 'Switch':{
            const x=n.subject?ev(n.subject,env):true;
            for(const c of n.cases)if(!c.match||ev(c.match,env)===x)return block(c.body,child(env,c));
            return null;
          }
          case 'Break':return BREAK;
          case 'Continue':return CONTINUE;
          case 'While':case 'For':case 'ForIn':{
            const local=child(env,n);
            let value=null,j=0,end,inc=1,items;
            if(n.kind==='For'){
              j=ev(n.from,env);end=ev(n.to,env);
              if(na(j)||na(end))return null;
              inc=(j>end?-1:1)*(n.step?integer(n,ev(n.step,env),1):1);
            }
            if(n.kind==='ForIn'){
              items=ev(n.iterable,env);
              if(items instanceof Map){charge(n,items.size,items.size*24);items=[...items]}
              if(!Array.isArray(items))fail(n,'for in memerlukan array/map');
            }
            for(;;j+=inc){
              charge(n);
              if(n.kind==='While'){if(!ev(n.cond,env))break}
              else if(items){
                if(j>=items.length)break;
                const entry=items[j];
                if(n.names.length===1)define(local,n.names[0],entry,n);
                else {const pair=Array.isArray(entry)?entry:[j,entry];n.names.forEach((k,a)=>define(local,k,pair[a],n))}
              }else{
                if(v6)end=ev(n.to,env);
                if(na(end)||(j-end)*inc>0)break;
                define(local,n.counter,j,n);
              }
              value=block(n.body,local);
              if(value===BREAK||value===CONTINUE){if(value===BREAK)break;value=null}
            }
            return value===BREAK?null:value;
          }
          case 'Call':{
            try{return call(n,env)}
            catch(err){
              if(/^Baris /.test(err.message))throw err;
              fail(n,path(n.callee)+' · '+err.message);
            }
          }
          default:fail(n,'Sintaks belum tersedia · '+n.kind);
        }
      }
      function technical(n,key,a,s){
        const [x,y,z]=a;
        const tr=vars['ta.tr']??b.high-b.low;
        if(key==='ta.tr')return x?tr:vars['ta.tr'];
        if(key==='ta.atr')return smooth(s,'atr',tr,integer(n,x,1));
        if(key==='ta.ema'||key==='ta.rma')return smooth(s,'ma',x,integer(n,y,1),key==='ta.ema');
        if(key==='ta.dmi'){
          const len=integer(n,x,1),avg=integer(n,y,1);
          if(!previous)return [null,null,null];
          const u=b.high-previous.high,d=previous.low-b.low;
          const range=smooth(s,'range',tr,len);
          const positive=smooth(s,'p',u>d&&u>0?u:0,len),negative=smooth(s,'m',d>u&&d>0?d:0,len);
          if(!range)return [null,null,null];
          const p=100*positive/range,m=100*negative/range;
          return [p,m,smooth(s,'adx',100*Math.abs(p-m)/(p+m||1),avg)];
        }
        if(key==='ta.macd'){
          const f=smooth(s,'f',x,integer(n,y,1),true),slow=smooth(s,'s',x,integer(n,z,1),true);
          const diff=na(f)?null:f-slow,signal=smooth(s,'signal',diff,integer(n,a[3],1),true);
          return [diff,signal,na(signal)?null:diff-signal];
        }
        if(key==='ta.rsi'){
          if(na(x))return s.value??null;
          const prev=s.prev;s.prev=x;
          if(na(prev))return null;
          const len=integer(n,y,1);
          const up=smooth(s,'u',Math.max(x-prev,0),len),down=smooth(s,'d',Math.max(prev-x,0),len);
          return s.value=na(up)?null:down===0?100:100-100/(1+up/down);
        }
        if(key==='ta.vwap'){
          if(a.length>2)fail(n,'ta.vwap bands belum tersedia');
          if(!Number.isFinite(b.volume))fail(n,'ta.vwap perlu volume asli');
          if((a.length===1&&(!previous||bucket(b.time,86400)!==bucket(previous.time,86400)))||y){s.pv=0;s.volume=0}
          if(s.pv==null)return null;
          if(!na(x)){s.pv+=x*b.volume;s.volume+=b.volume}
          return s.volume?s.pv/s.volume:null;
        }
        if(key==='ta.cum')return s.sum=(s.sum??0)+(x??0);
        if(key==='ta.barssince'){if(x)s.at=i;return s.at==null?null:i-s.at}
        if(key==='ta.valuewhen'){
          if(x){charge(n,1,12);(s.found??=[]).push(y)}
          return s.found?.at(-1-integer(n,z))??null;
        }
        if(key.startsWith('ta.cross')){
          const diff=na(x)||na(y)?null:x-y,prior=s.prev;s.prev=diff;
          if(na(diff)||na(prior))return false;
          return (key!=='ta.crossunder'&&diff>0&&prior<=0)||(key!=='ta.crossover'&&diff<0&&prior>=0);
        }
        const pivot=key.startsWith('ta.pivot'),high=key.includes('high');
        const implicit=a.length===(pivot?2:1)&&/highest|lowest|pivot/.test(key);
        const val=implicit?(high?b.high:b.low):x;
        remember(n,s,val);
        const data=s.history;
        if(key==='ta.change'||key==='ta.mom'){
          const old=data[i-integer(n,y??1)];
          return na(old)||na(x)?null:typeof x==='boolean'?x!==old:x-old;
        }
        const len=integer(n,implicit?x:y,pivot?0:1);
        if(pivot){
          const right=integer(n,implicit?y:z),at=i-right;
          if(at<len||na(data[at]))return null;
          const dir=high?1:-1;
          charge(n,len+right);
          for(let k=at-len;k<=i;k++)if(dir*(data[k]-data[at])>0||k>at&&data[k]===data[at])return null;
          return data[at];
        }
        const extreme=/highest|lowest/.test(key);
        let best=null,offset=null,sum=0,total=0,count=0;
        for(let k=i;k>=0&&count<len;k--){
          charge(n);
          const q=data[k];
          if(na(q)){if(extreme)count++;continue}
          if(best==null||(high?q>best:q<best)){best=q;offset=k-i}
          sum+=q;total+=q*(len-count);count++;
        }
        if(extreme)return key.endsWith('bars')?offset:best;
        if(count<len)return key==='ta.bb'?[null,null,null]:null;
        if(key==='math.sum')return sum;
        if(key==='ta.wma')return total*2/(len*(len+1));
        const mean=sum/len;
        if(key==='ta.sma')return mean;
        if(key==='ta.median'){
          charge(n,len*12,len*8);
          const values=[];
          for(let k=i;k>=0&&values.length<len;k--)if(!na(data[k]))values.push(data[k]);
          values.sort((a,b)=>a-b);
          return (values[Math.floor(len/2)]+values[Math.floor((len-1)/2)])/2;
        }
        if(key!=='ta.stdev'&&key!=='ta.bb')fail(n,'TA belum tersedia · '+key);
        let variance=0;
        for(let k=i,c=0;k>=0&&c<len;k--){
          charge(n);
          if(!na(data[k])){variance+=(data[k]-mean)**2;c++}
        }
        const dev=Math.sqrt(variance/(len-(z===false?1:0)));
        return key==='ta.bb'?[mean,mean+z*dev,mean-z*dev]:dev;
      }
      function security(n,env,key){
        const intrabars=key==='request.security_lower_tf';
        if(remote)fail(n,'request.security bertingkat belum tersedia');
        const arg=(k,name)=>n.args.find(a=>a.name===name)?.value??(!n.args[k]?.name?n.args[k]?.value:null);
        const get=(k,name)=>arg(k,name)?ev(arg(k,name),env):null;
        const symbol=get(0,'symbol'),sec=seconds(get(1,'timeframe'),period,n),expr=arg(2,'expression');
        const ha=symbol===heikin;
        if(!ha&&!['','XAUUSD','XAU/USD'].includes(symbol))fail(n,'request.security simbol eksternal diblokir');
        const lower=sec===60&&period>60&&job.minutes?.length;
        const names=intrabars?['symbol','timeframe','expression','calc_bars_count']:['symbol','timeframe','expression','gaps','lookahead'];
        if(!expr||n.args.filter(a=>!a.name).length>(intrabars?3:5)||n.args.some(a=>a.name&&!names.includes(a.name)))
          fail(n,key+' · parameter tidak tersedia');
        if(intrabars&&!lower||!lower&&(sec<period||sec%period))
          fail(n,key+' · '+(sec===60?'M1 memerlukan pack M1 Replay':'TF '+sec+' detik tidak tersedia'));
        const on=!intrabars&&get(4,'lookahead')==='barmerge.lookahead_on',gaps=!intrabars&&get(3,'gaps')==='barmerge.gaps_on';
        const safe=(x,level=0)=>{
          if(level>16)return false;
          const nested=item=>safe(item,level+1);
          if(x.kind==='Tuple')return x.items.every(nested);
          if(x.kind==='Binary')return nested(x.left)&&nested(x.right);
          if(x.kind==='Unary')return nested(x.operand);
          if(x.kind==='Call'&&funcs.has(path(x.callee))){
            const last=funcs.get(path(x.callee)).body.at(-1);
            return last?.kind==='ExprStmt'&&nested(last.expr);
          }
          return x.kind==='Index'&&x.offset.kind==='Number'&&Number.isSafeInteger(x.offset.value)&&x.offset.value>=1||
            ['Number','Bool','String'].includes(x.kind)||!level&&x.kind==='Ident'&&['time','open'].includes(x.name)||
            x.kind==='Ident'&&['time','open'].includes(x.name)&&expr.kind==='Tuple';
        };
        if(ha&&sec!==period)fail(n,'ticker.heikinashi hanya untuk timeframe chart');
        if(sec===period&&!ha)return ev(expr,env);
        if(on&&!lower&&!safe(expr))fail(n,'request.security lookahead_on memerlukan offset historis');
        const s=state(env,n);
        if(s.period&&sec!==s.period)fail(n,'request.security TF dinamis belum tersedia');
        if(!s.period){
          s.period=sec;
          s.rows=[];
          const local=makeScope(null);
          s.ctx=context(s.rows,sec,local,true);

          for(const [k,v] of global.vars){
            if(v.constant)local.vars.set(k,v);
          }
          function shift(x){
            if(x.kind==='Tuple')return {...x,items:x.items.map(shift)};
            if(x.kind==='Binary')return {...x,left:shift(x.left),right:shift(x.right)};
            if(x.kind==='Unary')return {...x,operand:shift(x.operand)};
            if(x.kind==='Call'){
              const fn=funcs.get(path(x.callee)),last=fn.body.at(-1);
              return {...x,confirmedBody:[...fn.body.slice(0,-1),{...last,expr:shift(last.expr)}]};
            }
            if(x.kind!=='Index')return x;
            return x.offset.value===1?x.object:{...x,offset:{...x.offset,value:x.offset.value-1}};
          }
          s.expr=on&&!lower?shift(expr):expr;
          s.next=0;
          if(intrabars){
            const count=get(6,'calc_bars_count');
            if(count!=null&&integer(n,count,1)<job.minutes.length)
              fail(n,key+' · calc_bars_count lebih kecil dari histori M1');
            const body=expr.kind==='Call'&&funcs.get(path(expr.callee))?.body.at(-1);
            const result=body?.kind==='ExprStmt'?body.expr:expr;
            s.width=result.kind==='Tuple'?result.items.length:0;
          }
        }
        let changed=false;
        if(ha){
          while(s.next<=i){
            const row=rows[s.next++],prev=s.rows.at(-1);
            const open=prev?(prev.open+prev.close)/2:(row.open+row.close)/2;
            const close=(row.open+row.high+row.low+row.close)/4;
            s.rows.push({...row,open,close,high:Math.max(open,close,row.high),low:Math.min(open,close,row.low)});
            charge(n,1,120);s.value=s.ctx.tick(s.rows.length-1,expr);
          }
          return s.value;
        }
        if(lower){
          charge(n,1,intrabars?(1+s.width)*48:0);
          const batch=intrabars?Array.from({length:s.width},()=>[]):null;
          while(s.next<job.minutes.length){
            const row=job.minutes[s.next];
            if(row.time>=b.time+period||row.time>job.cutoff)break;
            s.next++;
            if(row.time<rows[0].time)continue;
            s.rows.push(row);charge(n,1,48);
            const value=s.ctx.tick(s.rows.length-1,expr);
            if(row.time>=b.time){
              if(intrabars){
                charge(n,1,16*(s.width||1));
                if(s.width){
                  if(!Array.isArray(value)||value.length!==s.width)fail(n,key+' · tuple tidak cocok');
                  for(let j=0;j<s.width;j++)batch[j].push(value[j]);
                }else{
                  if(Array.isArray(value)||value instanceof Map)fail(n,key+' · koleksi bertingkat belum tersedia');
                  batch.push(value);
                }
              }else if(!on||!changed)s.value=value;
              changed=true;
            }
          }
          if(intrabars)return batch;
          return gaps&&!changed?null:s.value??null;
        }
        while(s.next<=i){
          const row=rows[s.next++],t=bucket(row.time,sec);
          charge(n);
          if(s.start!==t){
            if(s.group&&s.last+period!==s.start+sec){
              s.rows.pop();s.value=null;s.confirmed=null;
              warnings.add('request.security · bucket akhir tidak lengkap');
            }
            s.start=t;s.group=null;
            if(row.time===t){
              s.group={...row};s.rows.push(s.group);charge(n,1,120);
              if(on){
                const select=(x,v)=>x.kind==='Tuple'?x.items.map((item,j)=>select(item,v?.[j])):
                  x.kind==='Ident'?(x.name==='time'?t*1000:row.open):v??null;
                s.value=select(expr,s.confirmed);changed=true;
              }
            }else{
              s.value=null;s.confirmed=null;
              warnings.add('MTF · bucket awal tidak lengkap');
            }
          }else if(s.group){
            const g=s.group;
            if(row.time!==s.last+period){
              s.rows.pop();s.group=null;s.confirmed=null;s.value=null;
              warnings.add('request.security · bucket dengan gap tidak tersedia');
              continue;
            }
            g.high=Math.max(row.high,g.high);g.low=Math.min(row.low,g.low);g.close=row.close;
            g.volume=na(row.volume)||na(g.volume)?null:g.volume+row.volume;
          }
          s.last=row.time;
          if(s.group&&row.time+period===t+sec&&!(live&&i===rows.length-1&&row===b)){
            if(!on){s.value=s.ctx.tick(s.rows.length-1,expr);changed=true}
            else s.confirmed=s.ctx.tick(s.rows.length-1,s.expr);
          }
        }
        return gaps&&!changed?null:s.value??null;
      }
      function collection(n,key,a){
        const name=key.split('.').at(-1),[obj,k,v]=a;
        if(key==='map.new')return new Map();
        if(key==='array.from'){charge(n,a.length,8*a.length);return a}
        if(/^array\.new(_\w+)?$/.test(key)){
          const count=integer(n,obj??0);charge(n,count,16*count);return Array(count).fill(k??null);
        }
        if(obj instanceof Map){
          if(name==='put'){charge(n,1,80);obj.set(k,v);return null}
          if(name==='get')return obj.get(k)??null;
          if(name==='contains')return obj.has(k);
          if(name==='remove'){const old=obj.get(k);obj.delete(k);return old??null}
          if(name==='size')return obj.size;
          if(name==='clear'){obj.clear();return null}
          if(name==='keys'||name==='values'){charge(n,obj.size,obj.size*12);return [...obj[name]()]}
        }
        if(!Array.isArray(obj))fail(n,'Array/map tidak tersedia · '+key);
        const len=obj.length;
        function index(k,limit=len-1){
          if(v6&&k<0)k+=len;
          if(integer(n,k)>limit)fail(n,'Index array di luar batas · '+key);
          return k;
        }
        switch(name){
          case 'size':return len;
          case 'clear':obj.length=0;return null;
          case 'get':return obj[index(k)];
          case 'first':return obj[index(0)];
          case 'last':return obj[index(len-1)];
          case 'set':obj[index(k)]=v;return null;
          case 'push':case 'unshift':charge(n,name==='push'?1:len,16);obj[name](k);return null;
          case 'remove':charge(n,len);return obj.splice(index(k),1)[0];
          case 'insert':charge(n,len,16);obj.splice(index(k,len),0,v);return null;
          case 'pop':case 'shift':index(0);charge(n,name==='shift'?len:1);return obj[name]();
          case 'slice':case 'copy':charge(n,len,12*len);return name==='copy'?obj.slice():obj.slice(index(k,len),index(v,len));
          case 'includes':case 'indexof':case 'lastindexof':charge(n,len);return name==='includes'?obj.includes(k):name==='indexof'?obj.indexOf(k):obj.lastIndexOf(k);
          case 'sort':charge(n,len*12);obj.sort((x,y)=>k==='order.descending'?y-x:x-y);return null;
          case 'reverse':charge(n,len);obj.reverse();return null;
          case 'binary_search_rightmost':{
            let lo=0,hi=len;
            while(lo<hi){const mid=(lo+hi)>>1;if(obj[mid]<=k)lo=mid+1;else hi=mid}
            return lo>0&&obj[lo-1]===k?lo-1:lo;
          }
          case 'max':case 'min':case 'avg':case 'sum':{
            charge(n,len);let total=null,count=0;
            for(const x of obj)if(!na(x)){total=total===null?x:name==='max'?Math.max(total,x):name==='min'?Math.min(total,x):total+x;count++}
            return name==='avg'&&count?total/count:total;
          }
          default:fail(n,'Metode belum tersedia · '+key);
        }
      }
      function drawing(n,key,a,get){
        if(remote)fail(n,'Objek di request.security tidak didukung');
        const [kind,method]=key.split('.');
        let [obj,x,y]=a;
        for(const value of a.slice(method==='new'?0:1))if(value&&typeof value==='object'&&!value.point)fail(n,'Argumen objek tidak valid · '+key);
        if(method==='new'){
          const keys={
            line:'x1 y1 x2 y2 xloc extend color style width',
            box:'left top right bottom border_color border_width border_style extend xloc bgcolor text text_size text_color text_halign text_valign text_wrap text_font_family',
            label:'x y text xloc yloc color style textcolor size textalign tooltip text_font_family',
            table:'position columns rows bgcolor frame_color frame_width border_color border_width'
          }[kind].split(' ');
          const fields=Object.create(null);
          keys.forEach((k,j)=>{
            fields[k]=get(k,j);
            if(fields[k]&&typeof fields[k]==='object'&&!fields[k].point)fail(n,'Argumen '+k+' tidak valid · '+key);
          });
          if(obj?.point){
            const point=(p,k,l)=>{fields[k]=fields.xloc==='xloc.bar_time'?p.time:p.index;fields[l]=p.price};
            if(kind==='line'){point(obj,'x1','y1');point(x,'x2','y2')}
            if(kind==='box'){point(obj,'left','top');point(x,'right','bottom')}
            if(kind==='label')point(obj,'x','y');
          }
          if(kind==='table'){
            integer(n,fields.columns,1);integer(n,fields.rows,1);
            charge(n,1,fields.columns*fields.rows*80);
            fields.cells=Object.create(null);fields.merges=[];
          }
          charge(n,1,640);
          const item={kind,...fields};
          const same=[...objects].filter(o=>o.kind===kind);
          charge(n,objects.size);
          if(same.length>=limits[kind])objects.delete(same[0]);
          objects.add(item);return item;
        }
        if(na(obj))return null;
        if(obj.kind!==kind)fail(n,'Object tidak cocok · '+key);
        if(method==='delete'){objects.delete(obj);return null}
        if(method==='copy'){
          const copy={...obj};charge(n,1,640);objects.add(copy);return copy;
        }
        if(method==='get_price'){
          if(obj.xloc==='xloc.bar_time')fail(n,'line.get_price perlu bar_index');
          return obj.y1+(obj.y2-obj.y1)*(x-obj.x1)/(obj.x2-obj.x1);
        }
        if(method.startsWith('get_')&&Object.hasOwn(obj,method.slice(4)))return obj[method.slice(4)]??null;
        if(kind==='table'&&['cell','merge_cells','clear'].includes(method)){
          const right=method==='cell'?x:a[3]??x,bottom=method==='cell'?y:a[4]??y;
          if(integer(n,x)>integer(n,right)||integer(n,y)>integer(n,bottom)||right>=obj.columns||bottom>=obj.rows)fail(n,'Koordinat table tidak valid');
          if(method==='cell'){
            charge(n,1,96);
            obj.cells[x+','+y]={x,y,text:string(n,get('text',3)??''),color:get('text_color',6),bg:get('bgcolor',10)};
          }else if(method==='clear'){
            charge(n,(right-x+1)*(bottom-y+1));
            for(let col=x;col<=right;col++)for(let row=y;row<=bottom;row++)delete obj.cells[col+','+row];
          }else{charge(n,1,64);obj.merges.push({x,y,right,bottom})}
          return null;
        }
        const prop=method.slice(4);
        if(method.startsWith('set_')){
          const pair={xy:['x','y'],xy1:['x1','y1'],xy2:['x2','y2'],lefttop:['left','top'],rightbottom:['right','bottom'],
            point:['x','y'],first_point:['x1','y1'],second_point:['x2','y2'],top_left_point:['left','top'],bottom_right_point:['right','bottom']}[prop];
          if(pair){obj[pair[0]]=x?.point?(obj.xloc==='xloc.bar_time'?x.time:x.index):x;obj[pair[1]]=x?.point?x.price:y;return null}
          if(Object.hasOwn(obj,prop)){obj[prop]=x;return null}
        }
        fail(n,'Metode objek belum tersedia · '+key);
      }
      function output(n,key,a,get){
        if(remote)fail(n,'Plot di request.security tidak tersedia');
        const x=get(key==='hline'?'price':key==='fill'?'plot1':key==='plotcandle'?'open':'series',0),y=get('plot2',1),fill=key==='fill',marker=key==='plotshape'||key==='plotchar',bg=key==='bgcolor'||key==='barcolor';
        if(!lines.has(n)){
          const style=get('style',marker?2:4);
          if(typeof style==='object'&&style!==null)fail(n,'Style plot tidak valid');
          const hist=['plot.style_columns','plot.style_histogram'].includes(style);
          if(key==='plot'&&style&&!hist&&!['plot.style_line','plot.style_linebr','plot.style_circles','plot.style_cross'].includes(style))fail(n,'Style belum tersedia · '+style);
          charge(n,rows.length,rows.length*(key==='plotcandle'?72:32));
          lines.set(n,{name:string(n,get('title',fill?3:bg?5:key==='plotcandle'?4:1)??key),
            kind:fill?'band':hist?'hist':marker?'marker':key==='plot'?'line':key,
            style,values:Array(rows.length).fill(null),colors:Array(rows.length).fill(null),
            other:fill?Array(rows.length).fill(null):undefined,
            candles:key==='plotcandle'?Array(rows.length).fill(null):undefined,
            width:get('linewidth',key==='plotcandle'?-1:3)??1,location:get('location',3),text:get('text',marker?6:-1),
            char:key==='plotchar'?get('char',2):null,hidden:get('display',-1)==='display.none'});
        }
        const line=lines.get(n);
        const offset=get('offset',marker?5:key==='plot'?7:-1)??0;
        if(!Number.isSafeInteger(offset))fail(n,'Offset plot tidak valid');
        const j=i+offset;
        if(j<0||j>=rows.length)return line;
        const colorIndex=marker?4:key==='plotcandle'?5:bg?0:2;
        const color=get('color',colorIndex);
        if(!na(color)&&typeof color!=='string')fail(n,'Warna tidak valid · '+key);
        line.colors[j]=color??(n.args.some((arg,k)=>arg.name==='color'||!arg.name&&k===colorIndex)?'#00000000':null);
        let val=x;
        if(fill){
          if(!x?.values||!y?.values)fail(n,'fill memerlukan dua plot atau hline');
          val=x.values[i];line.other[j]=y.values[i];
        }
        if(key==='plotcandle'){
          line.candles[j]=['open','high','low','close'].map(get);
          val=line.candles[j][3];
        }
        if(marker&&line.location!=='location.absolute')val=x?line.location==='location.belowbar'?b.low:b.high:null;
        if(bg)val=na(x)?null:b.close;
        line.values[j]=Number.isFinite(val)?val:null;
        return line;
      }
      function call(n,env){
        let key=path(n.callee);
        if(key==='request.security'||key==='request.security_lower_tf')return security(n,env,key);
        const name=n.callee.name,owner=key.split('.')[0];
        const method=n.callee.kind==='Member'&&!calls.has(key)&&!types.has(owner)&&!['map','array','box','line','label','table'].includes(owner);
        const a=[],named=Object.create(null);
        if(method){
          const obj=ev(n.callee.object,env);
          if(na(obj)&&!funcs.has(name))return null;
          a.push(obj);
          key=funcs.get(name)?.method?name:(Array.isArray(obj)?'array':obj instanceof Map?'map':obj.kind)+'.'+name;
        }
        for(const arg of n.args){
          const val=ev(arg.value,env);
          if(arg.name)named[arg.name]=val;else a.push(val);
        }
        const get=(k,j)=>Object.hasOwn(named,k)?named[k]:a[j];
        const [x,y,z,w]=a;
        if(funcs.has(key)){
          if(++depth>48)fail(n,'Kedalaman pemanggilan fungsi');
          const fn=funcs.get(key),local=child(env,n,scope);
          fn.params.forEach((p,j)=>{
            const value=get(p.name,j);
            if(value===undefined&&!p.default)fail(n,'Argumen belum diisi · '+key+'.'+p.name);
            define(local,p.name,value===undefined?ev(p.default,local):value,n);
          });
          const value=block(n.confirmedBody||fn.body,local);depth--;return value;
        }
        if(types.has(owner)&&name==='new'){
          const fields=new Map();
          charge(n,1,100+types.get(owner).fields.length*56);
          types.get(owner).fields.forEach((f,j)=>{
            const v=get(f.name,j);
            fields.set(f.name,v===undefined?(f.default?ev(f.default,env):v6&&f.type.name==='bool'?false:null):v);
          });
          return {fields};
        }
        if(key==='indicator'){
          if(!i){
            out.note=string(n,get('title',0)??'Pine');out.overlay=!!get('overlay',2);
            if(named.timeframe)fail(n,'indicator timeframe belum tersedia');
            for(const k of ['box','label','line'])limits[k]=Math.min(500,integer(n,named['max_'+k+'s_count']??50,1));
          }
          return null;
        }
        if(key==='input'||key.startsWith('input.')){
          const id=n.line+'_'+n.col,def=get('defval',0),label=get('title',1)||'Input '+n.line;
          const type=key==='input'?({boolean:'bool',number:'float',string:'string'})[typeof def]:name;
          if(type==='source'){
            const selected=inputs[id]??path(n.args[0].value);
            if(!['open','high','low','close','hl2','hlc3','ohlc4','volume'].includes(selected))fail(n,'input.source tidak tersedia');
            if(!schema.has(id))schema.set(id,{id,label,type,def:selected,options:['open','high','low','close','hl2','hlc3','ohlc4','volume']});
            return vars[selected];
          }
          if(!schema.has(id))schema.set(id,{id,label,type,def,options:named.options,min:named.minval,max:named.maxval,step:named.step});
          const value=inputs[id]??def;
          if(type==='int'&&!Number.isSafeInteger(value))fail(n,'input.int perlu bilangan bulat');
          if(value!==null&&typeof value==='object')fail(n,'Tipe input tidak tersedia · '+key);
          if(typeof value!==typeof def||value<named.minval||value>named.maxval||named.options&&!named.options.includes(value))fail(n,'Input tidak valid · '+label);
          return value;
        }
        if(key==='alertcondition'||key==='alert'||key==='max_bars_back'){
          warnings.add(key+' tidak aktif');return null;
        }
        if(['plot','plotshape','plotchar','plotcandle','bgcolor','barcolor','hline','fill'].includes(key))return output(n,key,a,get);
        if(key.startsWith('ta.')||key==='math.sum'){
          if(n.args.some(v=>v.name)){
            const keys=({atr:'length',tr:'handle_na',rsi:'source length',macd:'source fastlen slowlen siglen',dmi:'diLength adxSmoothing',bb:'series length mult',stdev:'source length biased',cross:'source1 source2',crossover:'source1 source2',crossunder:'source1 source2',pivothigh:'source leftbars rightbars',pivotlow:'source leftbars rightbars',valuewhen:'condition source occurrence'})[name]||'source length';
            const args=keys.split(' ').map(get);
            if(args[0]===undefined)args.shift();
            return technical(n,key,args,state(env,n));
          }
          return technical(n,key,a,state(env,n));
        }
        if(/^(array|map)\./.test(key))return collection(n,key,a);
        if(/^(line|box|label|table)\./.test(key))return drawing(n,key,a,get);
        if(key.startsWith('chart.point.'))return {point:true,time:name==='from_index'?null:name==='now'?vars.time:x,
          index:name==='from_time'?null:name==='now'?i:name==='from_index'?x:y,price:name==='now'?x:name==='new'?z:y};
        if(key==='ticker.heikinashi'){
          if(x!=='XAUUSD')fail(n,'ticker.heikinashi hanya untuk XAUUSD lokal');
          return heikin;
        }
        if(key==='na')return na(x);
        if(key==='nz')return na(x)?(a.length>1?y:0):x;
        if(key==='fixnan'){const s=state(env,n);return na(x)?s.last??null:s.last=x}
        if(key==='bool')return !!x;
        if(key==='int'||key==='float')return na(x)?null:key==='int'?Math.trunc(x):+x;
        if(['color','string','label','line','box'].includes(key))return x;
        if(key==='color.rgb')return '#'+hex(x)+hex(y)+hex(z)+alpha(w);
        if(key==='color.new')return na(x)||na(y)?null:String(x).slice(0,7)+alpha(y);
        if(key.startsWith('color.')){
          const at={r:1,g:3,b:5,t:7}[name];if(na(x))return null;
          const value=parseInt(x.slice(at,at+2)||'ff',16);return at===7?100-value/2.55:value;
        }
        if(key.startsWith('math.')){
          if(a.some(na))return null;
          if(simpleMath.includes(name))return Math[name](...a);
          if(name==='avg')return a.reduce((r,v)=>r+v,0)/a.length;
          if(name==='round_to_mintick')return Math.round(x*100)/100;
          if(name==='round')return Math.round(x*10**(y??0))/10**(y??0);
        }
        if(key==='str.tostring'){
          if(!Number.isFinite(x))return string(n,x);
          if(y==='format.mintick')return x.toFixed(2);
          if(y&&/^[#0.]+$/.test(y)){
            const dec=y.split('.')[1]||'';
            const value=x.toFixed(Math.min(20,dec.length));
            return dec.includes('#')?String(+value):value;
          }
          return String(+x.toFixed(10));
        }
        if(key==='str.format'){
          if(typeof x!=='string')fail(n,'str.format perlu teks');
          return string(n,x.replace(/\{(\d+)\}/g,(_,k)=>string(n,a[+k+1])));
        }
        if(key==='str.format_time'){
          const d=clock(x,z);return (y??'yyyy-MM-dd HH:mm:ss').replace(/yyyy|MM|dd|HH|mm|ss/g,k=>String(d[({yyyy:'year',MM:'month',dd:'day',HH:'hour',mm:'minute',ss:'second'})[k]]).padStart(2,'0'));
        }
        if(key==='str.trim')return string(n,x.trim());
        if(key==='str.substring')return string(n,x.substring(y,z));
        if(key==='str.length')return x.length;
        if(key==='str.contains')return x.includes(y);
        if(key==='str.upper'||key==='str.lower')return string(n,key==='str.upper'?x.toUpperCase():x.toLowerCase());
        if(key==='str.tonumber')return Number.isFinite(+x)?+x:null;
        if(key==='str.replace_all'){
          charge(n,x.length,2*(x.length+1)*(z.length+1));
          return x.split(y).join(z);
        }
        if(key==='timeframe.in_seconds')return x==='M'||x==='1M'?2628000:seconds(x,period,n);
        if(key==='timeframe.change')return !previous||bucket(b.time,seconds(x,period,n))!==bucket(previous.time,seconds(x,period,n));
        if(key==='time'||key==='time_close'){
          const sec=seconds(get('timeframe',0),period,n),session=get('session',1),tz=get('timezone',2);
          if(a.length>3||named.bars_back)fail(n,'time bars_back belum tersedia');
          if(session&&!inSession(b.time*1000,session,tz,n))return null;
          return 1000*(bucket(b.time,sec)+(key==='time_close'?sec:0));
        }
        if(key==='timestamp'){
          if(typeof x==='string')fail(n,'timestamp perlu komponen UTC');
          return Date.UTC(x,y-1,z,w??0,a[4]??0,a[5]??0);
        }
        if(/^(year|month|dayofmonth|dayofweek|hour|minute|second)$/.test(key))return clock(x,y)[key]??null;
        fail(n,'API belum tersedia · '+key);
      }
      function tick(index,expr){
        i=index;b=rows[i];previous=rows[i-1];
        const {high:h,low:l,open:o,close:c,time:t,volume}=b;
        const last=i===rows.length-1,active=live&&last&&!remote;
        vars=Object.assign(Object.create(null),{open:o,high:h,low:l,close:c,volume:volume??null,hl2:(h+l)/2,hlc3:(h+l+c)/3,
          ohlc4:(o+h+l+c)/4,hlcc4:(h+l+c*2)/4,timenow:job.nowMs??(rows.at(-1).time+period)*1000,time:t*1000,time_close:(t+period)*1000,bar_index:i,last_bar_index:rows.length-1,last_bar_time:rows.at(-1).time*1000,
          na:null,'barstate.isfirst':i===0,'barstate.islast':last,'barstate.isconfirmed':!active,'barstate.isrealtime':active,
          'barstate.isnew':!active||job.intrabar?.time!==t,'barstate.ishistory':!active,
          'barstate.islastconfirmedhistory':i===rows.length-1-(live?1:0),
          'chart.bg_color':job.background||'#0c1728','syminfo.tickerid':'XAUUSD','syminfo.ticker':'XAUUSD','syminfo.mintick':.01,'syminfo.timezone':'Etc/UTC','syminfo.type':'forex',
          'timeframe.period':period===86400?'1D':period===604800?'1W':String(period/60),'timeframe.multiplier':period>=86400?1:period/60,
          'timeframe.isminutes':period<86400,'timeframe.isintraday':period<86400,'timeframe.isdaily':period===86400,
          'timeframe.isweekly':period===604800,'timeframe.ismonthly':false,'timeframe.isseconds':period<60,
          'ta.tr':previous?Math.max(h,previous.close)-Math.min(l,previous.close):null,'math.pi':Math.PI});
        if(expr)return ev(expr,scope);
        return block(ast.body,scope);
      }
      return {tick};
    }
    const primary=context(bars,step,global);
    if(!bars.length)fail(null,'Diperlukan candle untuk validasi Pine');
    for(let j=0;j<bars.length;j++)primary.tick(j);
    out.lines=[...lines.values()].filter(l=>!l.hidden);
    out.objects=[...objects];
    out.inputs=[...schema.values()];
    out.warnings=[...warnings];
    if(live){
      const values=Object.create(null);
      for(const n of ast.body)if(n.mode==='varip'&&n.name!=='_'){
        const value=global.vars.get(n.name).value;
        if(value!=null&&typeof value==='object')fail(n,'varip intrabar hanya mendukung tipe primitif');
        values[n.name]=value;
      }
      out.intrabar={time:bars.at(-1).time,values};
    }
    return out;
  }
  root.AmyPine={compile,run};
})(globalThis);
