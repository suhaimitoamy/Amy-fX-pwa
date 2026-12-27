(function(root){
  'use strict';
  const id=k=>document.getElementById(k);
  const price=n=>Number.isFinite(n)?n.toFixed(2):'—';
  const time=n=>Number.isFinite(n)?root.AmyPracticeCore.formatWita(n,true):'—';
  const direction=n=>n>0?'naik':n<0?'turun':'belum jelas';
  const label=n=>n>0?'Bullish':n<0?'Bearish':'Netral';
  const periods={H4:14400,H1:3600,M15:900,M5:300};
  const roles={H4:'Arah utama',H1:'Koreksi dan kelanjutan',M15:'Lokasi dan zona',M5:'Reaksi lokal'};
  const frame=sec=>sec>=14400?'H4':sec>=3600?'H1':sec>=900?'M15':'M5';
  const tone=d=>d>0?'up':d<0?'down':'';
  const status=p=>p.breach?'Ditembus':p.sweep?'Tersapu':p.hit?'Tersentuh':'Utuh';
  const zoneName=z=>z.kind+' '+(z.dir>0?'bullish':'bearish');
  const limits=z=>price(z.lo)+' – '+price(z.hi);
  const notes={
    'OB + FVG':'Irisan Order Block dengan Fair Value Gap.',
    OB:'Candle terakhir yang berlawanan sebelum penembusan struktur.',
    FVG:'Celah antara candle pertama dan ketiga dari impuls.',
    IFVG:'Penutupan melewati FVG mengubah arah zona.',
    BB:'Order Block gagal setelah sapuan likuiditas di sisi berlawanan.'
  };
  const paths={
    range:'M4 7V4h16v3M4 17v3h16v-3M4 12h4m4 0h2m4 0h2',
    zone:'M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',
    check:'M21 12a9 9 0 1 1-4-7.5M8 11l4 4 9-10',
    trend:'M3 18l7-7 4 4 7-10m-7 0h7v7',
    target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
    close:'M6 6l12 12M6 18 18 6'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
  const title=(k,t)=>'<div class="rm-title">'+icon(k)+t+'</div>';
  const row=(a,b,c='')=>'<div class="rm-row"><span>'+a+'</span><strong class="rm-'+c+'">'+b+'</strong></div>';
  const block=(k,t,html)=>'<section class="rm-block">'+title(k,t)+html+'</section>';
  const fold=(k,t,html)=>'<details data-fold="'+k+'"><summary>'+t+'</summary>'+html+'</details>';
  const layer={};
  const hits=new WeakMap();
  let charts=()=>[],openPanel,model,selected,focus,chartTf,objects=[],pending=false;
  const allowed=()=>model && !pending && id('mapOverlay').checked && !id('labBlind').checked;
  const refresh=()=>charts().forEach(c=>c.scheduleDrawingSync());

  function narrative(v,s){
    const c=v.context;
    return c.phase+' · '+c.reason+' '+s.context.narrative;
  }
  function describe(v,obj){
    const when=time(obj.at);
    return '<aside class="rm-inspect"><button type="button" data-clear aria-label="Tutup detail">'+icon('close')+
      '</button><strong>'+obj.name+' · '+v.tf+'</strong><p>'+obj.note+'</p><small>'+when+'</small></aside>';
  }
  function zoneObject(z){
    return {name:zoneName(z)+' · '+limits(z),at:z.formed,
      note:notes[z.kind]+' '+z.status+'. Asal '+time(z.origin)+'. Invalid jika candle ditutup '+
        (z.dir>0?'di bawah '+price(z.lo):'di atas '+price(z.hi))+'.'+
        (z.touch?' Sentuhan '+time(z.touch)+'.':'')+(z.invalid?' Batal '+time(z.invalid)+'.':'')};
  }
  function zoneList(zones){
    return zones.map(z=>{
      const i=objects.push(zoneObject(z))-1;
      return '<button type="button" class="rm-zone" data-zone="'+i+'"><span class="rm-'+tone(z.dir)+'">'+
        zoneName(z)+'</span><small>'+z.status+'</small><strong>'+limits(z)+'</strong></button>';
    }).join('');
  }
  function checks(s){
    let enabled=true;
    return Object.entries(s.decision.checks).map(([name,ok])=>{
      const done=enabled && ok;
      const result=done?'Terpenuhi':enabled?'Menunggu':'Belum dievaluasi';
      enabled=done;
      return row(name,result,done?'up':result==='Menunggu'?'gold':'muted');
    }).join('');
  }
  function panel(){
    if(!model) return;
    const host=id('mapDetail'),{state:s,views,trace,snapshot:m}=model;
    const v=views[selected],r=v.range,e=v.event;
    const expanded=[...host.querySelectorAll('details[open]')].map(d=>d.dataset.fold);
    const active=document.activeElement?.dataset?.tfMap;
    objects=[];
    const reference=frame(root.AmyPracticeCore.timeframeSeconds(chartTf));
    const tabs=Object.keys(roles).map(tf=>'<button type="button" data-tf-map="'+tf+
      '" aria-pressed="'+(selected===tf)+'">'+tf+'</button>').join('');
    const invalid=!s.decision.fresh;
    const text=invalid?'Evaluasi ditahan':m.confirmed?'Konfirmasi '+m.side+' · M5':
      m.code==='CLOSED'?'Sesi tutup':s.context.frames.H1.correction?'Koreksi '+direction(views.H1.dir)+' dalam tren '+direction(views.H4.dir):
      m.code==='WAIT_RETRACEMENT'?'Menunggu retracement M5':m.code==='WAIT_MSS'?'Menunggu konfirmasi M5':
      m.scenario+' · '+(s.poi?'Pantau '+s.poi.kind+' M15':'Observasi');
    if(id('mapHeadline').textContent!==text) id('mapHeadline').textContent=text;
    let html=(invalid?'<p class="rm-warning">'+m.reason+'</p>':'')+
      '<nav class="rm-tabs" aria-label="Timeframe analisis">'+tabs+'</nav>'+
      (reference!==selected?'<button type="button" class="rm-follow" data-follow>Kembali ke '+reference+' · chart '+chartTf+'</button>':
        reference!==chartTf?'<small>Chart '+chartTf+' memakai acuan '+reference+'.</small>':'')+
      (focus?describe(v,focus):'')+
      '<section class="rm-mentor">'+title('trend',roles[selected])+
      '<div class="rm-direction rm-'+tone(v.dir)+'">'+label(v.dir)+' <small>'+v.context.detail+'</small></div>'+
      '<p>'+narrative(v,s,views)+'</p><small>Penutupan '+time(v.end)+'</small></section>';
    const location=v.pct==null?'':v.pct<0 || v.pct>100?'Di luar · tunggu close '+selected:
      v.pct===50?'Equilibrium':(v.pct>50?'Premium':'Discount')+' · '+v.pct.toFixed(1)+'%';
    let body=!r?'<p>Menunggu dua swing mayor terkonfirmasi.</p>':
      row('ERL High · '+(r.high.label||'BSL')+' · '+status(r.high),price(r.hi),'gold')+
      row('Equilibrium',price(r.eq))+row('ERL Low · '+(r.low.label||'SSL')+' · '+status(r.low),price(r.lo),'gold')+
      (r.broken?row('Breakout',time(r.breakAt)):row('Harga '+price(v.price),location)+
        '<div class="rm-meter"><i style="left:'+Math.max(0,Math.min(100,v.pct))+'%"></i></div>')+
      row('Dikunci',time(r.formed));
    if(e) body+=row(e.type+' '+direction(e.dir)+' · '+v.context.impulse,price(e.level),tone(e.dir));
    if(v.guard) body+=row(v.dir>0?'Protected Low':'Protected High',price(v.guard));
    if(v.context.candidates.length)body+=row('Kandidat',v.context.candidates.map(p=>p.kind+' '+price(p.price)).join(' · '));
    if(v.context.ote)body+=row('OTE '+v.tf,v.context.ote.map(price).join(' – '));
    body+=row('Potensi DOL',v.dol?v.dol.name+' · '+price(v.dol.price):'Belum aktif');
    if(v.previous && !r?.broken) body+=fold('previous','Range sebelumnya',row(limits(v.previous),time(v.previous.breakAt)));
    html+=block('range','Dealing range · '+v.tf,body);
    const visible=v.zones.filter(z=>z.status!=='Termitigasi');
    const old=[...v.zones.filter(z=>z.status==='Termitigasi'),...v.history];
    let zones=v.tf==='M15' && s.poi?row((s.poi.role==='WATCH'?'Pantau ':'POI ')+s.poi.kind+
      (s.poi.inOte?' + OTE':''),limits(s.poi),'gold'):'';
    zones+=visible.length?zoneList(visible.slice(0,3)):'<p>Belum ada zona internal aktif.</p>';
    if(visible.length>3) zones+=fold('more','Zona lainnya · '+(visible.length-3),zoneList(visible.slice(3)));
    if(old.length) zones+=fold('past','Riwayat zona · '+old.length,zoneList(old));
    html+=block('zone','Zona IRL · '+v.tf,zones);
    const minor=v.minor.map(p=>row(p.label+' · '+(p.key==='high'?'atas':'bawah'),price(p.price))).join('');
    const external=v.external.map(p=>row(p.label+' · eksternal',price(p.price))).join('');
    const sessions=(s.context.weekSource?'':row('PWH / PWL','Tidak tersedia'))+(s.context.levels.pdh?'':row('PDH / PDL','Tidak tersedia'))+v.sessions.map(p=>row(p.label+' · '+p.location,price(p.price)+(p.used?' · terambil':''))).join('');
    const sweeps=v.sweeps.slice(0,5).map(p=>row('Sweep '+p.label+' '+price(p.price),time(p.at))).join('');
    html+=block('target','Likuiditas · '+v.tf,
      (v.minor.length?row('Minor terdekat',v.minor[0].label+' · '+price(v.minor[0].price)):'<p>Belum ada likuiditas minor dalam range.</p>')+
      (minor||external||sessions||sweeps?fold('pools','Level dan sapuan',minor+external+sessions+sweeps):''));
    if(selected==='M5'){
      const events=trace.filter(x=>['ENTRY_READY','WAIT_RETRACEMENT','CONFIRMED','MISSED','INVALIDATED'].includes(x.code));
      const names={ENTRY_READY:'Terkonfirmasi',WAIT_RETRACEMENT:'Tunggu retest',CONFIRMED:'RR belum cukup',MISSED:'Terlewat',INVALIDATED:'Batal'};
      html+=block('check','Konfirmasi M5',checks(s)+
        (s.nearest && s.decision.fresh?row('Target terdekat',price(s.nearest.price)):'')+
        (m.invalidation!=null?row('Invalidasi POI',price(m.invalidation)):'')+
        (events.length?fold('trace','Peristiwa langkah ini',events.map(x=>row(time(x.at),names[x.code])).join('')):''));
    }else html+='<button type="button" class="rm-next" data-tf-map="M5">Lihat konfirmasi M5 <span>→</span></button>';
    if(m.confirmed) html+=block('check','Tiket simulasi · '+m.side,row('Entry',price(m.entry))+row('SL',price(m.sl))+
      row('TP1',price(m.tp))+row('TP2',price(m.tp2))+row('Risiko / imbal hasil',price(m.plan.rr)+'R net'));
    host.innerHTML=html;
    for(const fold of host.querySelectorAll('details')) fold.open=expanded.includes(fold.dataset.fold);
    if(active) host.querySelector('[data-tf-map="'+active+'"]')?.focus({preventScroll:true});
  }

  function follow(){
    selected=frame(root.AmyPracticeCore.timeframeSeconds(chartTf));
    focus=null;
    panel();
  }
  function hostScroll(){
    const body=id('mapDetail').closest('.rs-body');
    if(body) body.scrollTop=0;
  }
  function mount(list,open){
    charts=list;
    openPanel=open;
    const controls=document.querySelectorAll('[data-rm-layer]');
    const key='amy.replay.mapping.layers';
    let prefs={};
    try{prefs=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
    for(const el of controls){
      const name=el.dataset.rmLayer;
      if(typeof prefs[name]==='boolean') el.checked=prefs[name];
      layer[name]=el.checked;
      el.onchange=()=>{
        layer[name]=el.checked;
        try{localStorage.setItem(key,JSON.stringify(layer));}catch{}
        refresh();
      };
    }
    id('mapDetail').onclick=ev=>{
      const b=ev.target.closest('button');
      if(!b || !model) return;
      if(b.hasAttribute('data-follow')) return follow();
      focus=b.dataset.zone!=null?objects[+b.dataset.zone]:null;
      selected=b.dataset.tfMap||selected;
      panel();
      if(focus || b.dataset.tfMap) hostScroll();
    };
  }
  function render(result,payload){
    if(!model || chartTf!==payload.timeframe || model.snapshot.sourceId!==payload.sourceId){
      selected=frame(root.AmyPracticeCore.timeframeSeconds(payload.timeframe));
    }
    focus=null;
    model=result;
    chartTf=payload.timeframe||'M15';
    pending=false;
    panel();
    refresh();
  }
  function inspect(chart,point){
    if(root.AmyIndicators?.ict(chart)===false)return false;
    if(!allowed()) return false;
    const item=hits.get(chart)?.find(h=>h.model===model && point.x>=h.left && point.x<=h.right &&
      point.y>=h.top && point.y<=h.bottom);
    if(!item) return false;
    selected=item.tf;
    focus=item.info;
    panel();
    openPanel();
    return true;
  }

  function draw(chart){
    const targets=[];
    hits.set(chart,targets);
    if(root.AmyIndicators?.ict(chart)===false || !allowed() || !charts().includes(chart) || !chart.candles.length ||
        chart.drawingTimeBoundary!==model.snapshot.cursor) return;
    const tf=frame(chart.options.timeframeSeconds);
    const v=model.views[tf],r=v.range;
    const w=chart.plotWidth(),h=chart.plotHeight();
    if(!w || !h) return;
    const group=chart.svgElement('g',{'pointer-events':'none','data-map-frame':tf});
    const add=(tag,attrs)=>{
      const el=chart.svgElement(tag,attrs);
      group.append(el);
      return el;
    };
    const y=n=>chart.series.priceToCoordinate(n);
    const x=t=>Math.max(0,chart.timeToX(t)??0);
    const touch=(left,top,right,bottom,info)=>targets.push({model,tf,left,top,right,bottom,info});
    const light=document.documentElement.dataset.amyfxTheme==='light';
    const gold=light?'#986514':'#efc47e',up=light?'#008364':'#3dc9ad',down=light?'#bb3543':'#ff7d85';
    const grey=light?'#556276':'#bcc6d5';
    const compact=w<240;
    const used=compact?[{left:0,top:7,right:46},{left:0,top:h-23,right:40}]:[];
    function tag(name,left,cy,color,info){
      const width=6.3*name.length+12;
      if(cy<0 || cy>h || left>w-8 || width>w) return;
      const top=Math.max(1,Math.min(h-18,cy-9));
      left=Math.max(1,Math.min(w-width-1,left));
      if(used.some(a=>Math.abs(a.top-top)<20 && left<a.right+4 && left+width>a.left-4)) return;
      used.push({left,right:left+width,top});
      add('rect',{x:left,y:top,width,height:17,rx:5,fill:light?'#ffffff':'#101924',opacity:.92,stroke:color,'stroke-opacity':.45});
      add('text',{x:left+6,y:top+12,fill:color,'font-size':10,'font-weight':600,'font-family':'system-ui'}).textContent=name;
      touch(left-3,top-4,left+width+3,top+21,info);
    }
    function line(from,to,value,name,color,info,dash=''){
      const cy=y(value);
      if(cy==null || cy<0 || cy>h || from>=to) return;
      add('line',{x1:from,x2:to,y1:cy,y2:cy,stroke:color,'stroke-width':1,'stroke-dasharray':dash,opacity:.75});
      tag(name,from+3,cy,color,info);
      touch(from,cy-5,to,cy+5,info);
    }
    function band(left,lo,hi,fill,alpha,outline=false){
      const top=Math.max(0,y(hi)),bottom=Math.min(h,y(lo));
      if(bottom<=top || left>=w) return null;
      add('rect',{x:left,y:top,width:w-left,height:Math.max(1,bottom-top),fill,
        'fill-opacity':alpha,stroke:outline?fill:'none','stroke-opacity':.5,'stroke-width':.8,rx:outline?2:0});
      return {top,bottom};
    }
    if(r && !r.broken){
      const start=x(r.formed-periods[tf]);
      if(layer.shade){
        band(start,r.eq,r.hi,down,.044);
        band(start,r.lo,r.eq,up,.044);
      }
      if(layer.edges){
        for(const [key,text] of [['high','ERL H'],['low','ERL L']]){
          const p=r[key];
          line(start,w,p.price,text+(p.hit?' •':'')+(compact?'':' '+price(p.price)),gold,
            {name:text+' · '+price(p.price),at:r.formed,note:'Batas mayor '+tf+' dari '+time(p.time)+'. '+status(p)+
              (p.hit?' pada '+time(p.sweep||p.hit):'')+'. Hanya penutupan di luar batas yang mematahkan range.'});
        }
        line(start,w,r.eq,compact?'EQ':'EQ '+price(r.eq),grey,{name:'Equilibrium · '+price(r.eq),
          at:r.formed,note:'Titik tengah antara ERL High dan ERL Low. Premium di atas, discount di bawah.'},'5 5');
      }
      const zones=v.zones.filter(z=>z.status!=='Termitigasi' &&
        (['OB','FVG'].includes(z.kind)?layer.zones:layer.inverse));
      const drawn=new Set();
      const poi=tf==='M15'?model.state.poi:null;
      if(poi && layer.zones) zones.unshift({...poi,dir:poi.side==='BUY'?1:-1,origin:poi.leg,formed:poi.known,
        status:model.state.tapTime?'Tersentuh':'Fresh',selected:true});
      for(const z of zones){
        if(drawn.size>=(compact?2:4)) break;
        const key=z.kind+z.dir;
        if(drawn.has(key) || (!z.selected && poi && poi.kind.includes(z.kind) && z.hi>=poi.lo && z.lo<=poi.hi)) continue;
        const color=z.kind==='BB'?'#e99340':z.kind==='IFVG'?'#a58bfa':z.kind.includes('FVG')?'#589cf5':z.dir>0?up:down;
        const left=x(z.formed-periods[tf]);
        const area=band(left,z.lo,z.hi,color,z.selected ? .19 : .095,true);
        if(!area) continue;
        drawn.add(key);
        const info=zoneObject(z);
        tag((z.selected?(z.role==='WATCH'?'Pantau ':'POI '):'')+z.kind+(z.dir>0?' ↑':' ↓'),
          left+4,(area.top+area.bottom)/2,color,info);
        touch(left,area.top-2,w,area.bottom+2,info);
      }
      if(layer.minor) for(const p of v.minor.slice(0,4)){
        line(x(p.known-periods[tf]),w,p.price,p.label,grey,{name:p.label+' · '+price(p.price),
          at:p.known,note:'Likuiditas minor di dalam range '+tf+'. Tidak menggeser ERL atau zona.'},'2 5');
      }
      if(layer.sessions) for(const p of v.sessions.filter(a=>!a.used)){
        line(start,w,p.price,p.label,grey,{name:p.label+' · '+price(p.price),at:v.end,
          note:p.location+' terhadap batas '+tf+'.'},'6 4');
      }
    }
    if(layer.events){
      const e=v.event;
      if(e && chart.timeToX(e.time)>0) line(x(e.from),x(e.time),e.level,e.type+(e.displacement?' · D':''),e.dir>0?up:down,
        {name:e.type+' '+direction(e.dir)+' · '+price(e.level),at:e.time+periods[tf],
          note:'Candle '+tf+' ditutup melewati swing '+time(e.from)+'. '+v.context.impulse+'.'},'4 3');
      const shown=[];
      for(const p of v.sweeps.slice(0,4)){
        const cx=chart.timeToX(p.at),cy=y(p.price);
        if(cx==null || cy==null || cx<5 || cx>w-5 || cy<5 || cy>h-5 || shown.includes(p.at)) continue;
        shown.push(p.at);
        add('path',{d:'M'+(cx-4)+' '+cy+'l4 -4 4 4 -4 4z',stroke:gold,fill:light?'white':'#111722','stroke-width':1.5});
        touch(cx-10,cy-10,cx+10,cy+10,{name:'Sweep '+p.label+' · '+price(p.price),at:p.at,
          note:'Wick melewati swing lalu candle kembali ditutup di sisi dalam.'});
      }
    }
    if(tf==='M15' && model.state.poi && layer.zones && model.state.decision.fresh){
      const poi=model.state.poi;
      line(x(poi.known-900),w,model.snapshot.invalidation,'Invalidasi',down,
        {name:'Invalidasi '+poi.kind,at:poi.known,note:'Batas terluar zona M15 yang sedang dipantau.'},'3 4');
    }
    if(tf==='M5' && model.state.plan){
      const p=model.state.plan;
      line(x(p.at-300),w,p.level,'MSS M5',grey,{name:'MSS minor',at:p.at,note:'Konfirmasi setelah sentuhan POI M15.'});
      line(x(p.at-300),w,p.entry,'Retest',gold,{name:'Retest · '+price(p.entry),at:p.at,note:'Titik tengah badan candle displacement.'},'5 4');
    }
    targets.sort((a,b)=>(a.bottom-a.top)*(a.right-a.left)-(b.bottom-b.top)*(b.right-b.left));
    chart.staticLayer.append(group);
  }
  root.AmyReplayMap={mount,render,refresh,inspect,draw,follow,
    pending(){pending=true;},clear(){model=null;focus=null;refresh();}};
})(globalThis);
