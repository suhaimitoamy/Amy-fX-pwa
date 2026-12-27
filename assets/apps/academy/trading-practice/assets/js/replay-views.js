(function(root){
  'use strict';
  const el=id=>document.getElementById(id);
  function mount(main,secondary,split) {
    const extra=[];
    let last,seq=0;
    let count=1;
    const charts=()=>[main,secondary(),...extra].slice(0,count).filter(Boolean);
    const key='amy.replay.preferences.498';
    const prefs=['labColor','labSize','labSync','labDynamic','labFee','labSlip','labDD','labTf3','labTf4','mapOverlay','labBlind'];
    for(const i of [3,4]){
      const select=el('labTf'+i);
      for(const tf of ['M1','M5','M15','M30','H1','H4','D1']) select.add(new Option(tf,tf));
      select.value=i===3?'M5':'H4';
    }
    try{
      const saved=JSON.parse(localStorage.getItem(key)||'{}');
      for(const id of prefs) if(saved[id]!=null){
        const control=el(id);
        control[control.type==='checkbox'?'checked':'value']=saved[id];
      }
    }catch(_){}
    const core=root.AmyPracticeCore;
    const dates=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',timeZone:'Asia/Makassar'});
    function ticks(time,kind){
      if(typeof time!=='number')return null;
      return kind>=3 ? core.formatWita(time,false).replace(' WITA','') : dates.format(time*1000);
    }
    function appearance(chart,reset=false){
      const blind=el('labBlind').checked;
      document.body.classList.toggle('lab-blind',blind);
      const changed=!!chart.options.blind!==blind;
      chart.options.blind=blind;
      if(changed&&chart.openChartsPlugins){
        chart.detachOpenChartsPlugins();
        chart.attachOpenChartsPlugins();
      }
      const width=Number(el('labSize').value);
      const colors={classic:['#10b981','#ef5350'],ice:['#328aea','#f59b40'],mono:['#a0a8ba','#555e72']};
      const [up,down]=colors[el('labColor').value] || colors.classic;
      chart.chart.applyOptions({localization:{timeFormatter:t=>blind?'':core.formatWita(t,true)},
        timeScale:{visible:!blind,tickMarkFormatter:ticks,...(width?{barSpacing:width}:reset?{barSpacing:6}:{})},
        crosshair:{vertLine:{labelVisible:!blind}}});
      chart.scheduleDrawingSync();
      if(chart.chartStyle==='candles'||chart.chartStyle==='heikin') chart.series.applyOptions({upColor:up,downColor:down,
        wickUpColor:up,wickDownColor:down,borderUpColor:up,borderDownColor:down});
    }
    function mirror(){
      for(const chart of charts().slice(1)){
        chart.drawingsHidden=main.drawingsHidden;
        chart.drawings=el('labSync').checked?main.drawings.map(d=>({...main.model.clone(d),locked:true})):[];
        chart.renderDrawings();
      }
    }
    main.options.onSavedDrawings=mirror;
    function group(action){
      const name=el('labName').value.trim(), selected=main.getSelectedDrawing();
      if(!name) return 'Isi nama grup atau gaya.';
      const group=main.drawings.filter(d=>d.group===name && main.isDrawingVisible(d));
      if(['visible','locked'].includes(action)){
        if(!group.length) return 'Grup tidak ditemukan.';
        const target=!group.every(d=>d[action]);
        main.remember();
        group.forEach(d=>{d[action]=target;});
      }else{
        if(!selected) return 'Pilih objek di grafik utama.';
        const styleKey='amy.replay.style.'+name;
        if(action==='save'){
          localStorage.setItem(styleKey,JSON.stringify(selected.style));
          return 'Gaya tersimpan · '+name;
        }
        if(selected.locked) return 'Buka kunci objek terlebih dahulu.';
        if(action==='apply'){
          const style=JSON.parse(localStorage.getItem(styleKey)||'null');
          if(!style) return 'Gaya belum tersimpan.';
          main.remember();
          selected.style=main.model.normalizeDrawing({...selected,style}).style;
        }else{
          main.remember();
          selected.group=name;
        }
      }
      main.saveDrawings();
      main.renderDrawings();
      main.notify('Grup / gaya · '+name);
      return 'Diperbarui · '+name;
    }
    document.querySelectorAll('[data-lab]').forEach(btn=>btn.onclick=()=>{
      try{el('labFeedback').textContent=group(btn.dataset.lab);}
      catch(_){el('labFeedback').textContent='Gaya tidak bisa disimpan di perangkat ini.';}
    });
    async function update(p){
      if(!p) return;
      last=p;
      const ticket=++seq;
      el('labIndicators').textContent=root.AmyReplayMetrics.indicators(p.candles.slice(-400));
      el('labVolume').textContent=root.AmyReplayMetrics.profile(p.candles);
      if(!el('labFour').checked) return;
      await Promise.all(extra.slice(0,count-2).map(async(chart,i)=>{
        const timeframe=el('labTf'+(3+i)).value;
        try{
          const result=await root.AmyPracticeData.getCandles({symbol:p.symbol,sourceId:p.sourceId,cursor:p.cursor,timeframe});
          if(ticket!==seq) return;
          chart.options.timeframeSeconds=root.AmyPracticeCore.timeframeSeconds(timeframe);
          chart.setWatermark('XAU/USD · '+timeframe);
          chart.indicatorSource=p.sourceId;
          chart.indicatorBase=root.AmyPracticeCore.timeframeSeconds(result.sourceTimeframe);
          chart.setDrawingTimeBoundary(p.cursor);
          chart.setCandles(result.candles,!['advance','previous'].includes(p.reason));
        }catch(_){
          if(ticket===seq){
            chart.setCandles([],true);
            chart.setWatermark(timeframe+' tidak tersedia');
          }
        }
      }));
    }
    function layout(n){
      count=n;
      el('labFour').checked=n>2;
      el('labFour').onchange();
      if(n<3) split(n===2);
      mirror();
      for(const c of charts().slice(1)){
        c.setChartStyle(main.chartStyle);
        c.setPriceScaleMode(main.priceScaleMode);
        c.setIndicators(main.indicators);
        appearance(c);
      }
    }
    el('labFour').onchange=()=>{
      const open=el('labFour').checked;
      el('labPanes').hidden=!open;
      if(open){
        split(true);
        if(!extra.length) for(const i of [3,4]){
          const chart=new root.AmyCandleChart.CandleChart(el('labChart'+i),{storageKey:'',followReplay:true,allowDrawingProjection:true});
          chart.setTool(null);
          extra.push(chart);
          appearance(chart);
        }
        extra.forEach(c=>c.resize());
        mirror();
      }
      update(last);
    };
    for(const id of prefs) el(id).addEventListener('change',()=>{
      const state={};
      for(const name of prefs) state[name]=el(name).type==='checkbox'?el(name).checked:el(name).value;
      try{localStorage.setItem(key,JSON.stringify(state));}catch(_){}
      charts().forEach(c=>appearance(c,id==='labSize'));
      mirror();
      if(id.startsWith('labTf')) update(last && {...last,reason:'timeframe'});
    });
    appearance(main);
    return {update,mirror,appearance,layout,charts};
  }
  root.AmyReplayViews={mount};
})(globalThis);
