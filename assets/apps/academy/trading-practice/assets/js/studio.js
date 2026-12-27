(function(root){
  'use strict';
  const id = key => document.getElementById(key);
  const find = selector => document.querySelector(selector);
  const icons = {
    pencil:'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    undo:'M9 5 3 11l6 6 M3 11h11q7 0 7 8',
    redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
    more:'M4 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M20 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
    x:'M5 5l14 14M5 19 19 5', prev:'M5 5v14M19 5 8 12l11 7z', next:'M19 5v14M5 5l11 7-11 7z',
    cut:'M3 3l14 14M21 3 7 17M5 14a3 3 0 1 0 .01 0M19 14a3 3 0 1 0 .01 0',
    arrow:'M9 6l6 6-6 6', back:'M15 6l-6 6 6 6', follow:'M4 6l6 6-6 6m9-12 6 6-6 6',
    layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    layout:'M2 4h20v16H2zM11 4v16M11 12h11', rewind:'M12 5 2 12l10 7zM22 5l-10 7 10 7z',
    fx:'M3 19q4 3 5-5l1-7q1-6 5-4M5 10h7m1 1 8 9m-8 0 8-9',
    edit:'M3 6h18M3 18h18M7 3v6M16 15v6M3 12h18M12 9v6',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    copy:'M8 8h13v13H8zM16 8V3H3v13h5',
    grab:'M9 5v1m6-1v1M9 12v1m6-1v1M9 18v1m6-1v1',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    candles:'M6 2v5m0 9v6M3 7h6v9H3zM18 2v3m0 9v6M15 5h6v9h-6z',
    calendar:'M3 5h18v16H3zM7 2v6M17 2v6M3 11h18',
    scale:'M6 3v18M2 7l4-4 4 4m4 10 4 4 4-4M18 3v18',
    magnet:'M4 3v10a8 8 0 0 0 16 0V3h-5v10a3 3 0 0 1-6 0V3zM4 8h5m6 0h5',
    check:'M4 13l5 5L20 6', eye:'M2 12q10-15 20 0-10 15-20 0M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0'
  };
  const svg = (name,path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path||icons[name]}"/></svg>`;
  const button = (action,label,content) => `<button type="button" data-r="${action}" aria-label="${label}">${content||label}</button>`;
  const icon = (action,label,key=action) => button(action,label,svg(key));
  const row = (action,label) => button(action,label, label+svg('arrow'));
  const tfLabel = tf => tf.slice(1)+tf[0].toLowerCase();
  function mount(ctx) {
    const {chart,replay,labViews,pause} = ctx;
    const workspace=id('replayWorkspace');
    const stage=find('.tv-canvas-stage');
    const grid=id('tvChartsGrid');
    const sheet=document.createElement('div');
    sheet.className='rs-shade';
    sheet.hidden=true;
    sheet.innerHTML=`<div class="rs-sheet" role="dialog" aria-modal="true" aria-labelledby="rsTitle">
      <div class="rs-grip"></div><div class="rs-title">${icon('parent','Kembali','back')}<h2 id="rsTitle"></h2>${icon('close','Tutup','x')}</div>
      <div class="rs-body"></div></div>`;
    workspace.insertAdjacentHTML('afterbegin',`
      <div class="rs-header">
        <div class="rs-caption">
          <strong>Emas / Dolar AS · <span id="rsTf"></span></strong>
          <div><b id="rsQuote">XAUUSD</b>${button('replay','Replay','REPLAY ﹀')}</div>
        </div>
      </div>`);
    workspace.insertAdjacentHTML('beforeend',`
      <div class="rs-transport">${button('speed','Kecepatan','1×')}${button('order','Order')}</div>
      <div class="rs-nav">${button('data','Data XAUUSD','XAUUSD')}${button('tf','Timeframe','15m')}
        ${icon('draw','Alat gambar','pencil')}${icon('analysis','Analisis','grid')}${icon('undo','Urungkan')}${icon('more','Lainnya')}</div>`);
    stage.insertAdjacentHTML('beforeend',`
      <div class="rs-tools" hidden></div><div class="rs-favorites" hidden></div>
      <output id="rsReadout" hidden></output><output id="rsRisk" hidden></output><button type="button" id="rsHint" hidden></button>
      <button type="button" id="rsFollow" aria-label="Ikuti candle aktif" hidden>${svg('follow')}</button>
      <button type="button" id="rsMap" aria-label="Mapping Replay" hidden></button>`);
    workspace.append(sheet);
    const header=find('.rs-header'), nav=find('.rs-nav'), transport=find('.rs-transport');
    header.prepend(id('btBackBtn'));
    header.append(id('replayFullscreen'));
    const el = action => workspace.querySelector('[data-r="'+action+'"]');
    const play=id('playToggle');
    function glyph(node,key,label) {
      node.innerHTML=svg(key);
      node.setAttribute('aria-label',label);
    }
    const prev=find('[data-step="-1"]'),next=find('[data-step="1"]');
    glyph(prev,'prev','Mundur satu langkah');
    glyph(next,'next','Maju satu langkah');
    glyph(id('replayCutBtn'),'cut','Pilih titik mulai');
    transport.prepend(id('replayCutBtn'),prev,play,next);
    function playing() {
      play.classList.toggle('rs-pause',play.textContent==='Jeda');
      play.setAttribute('aria-label',play.textContent);
    }
    new MutationObserver(playing).observe(play,{childList:true});
    playing();
    const body=sheet.querySelector('.rs-body');
    const panes={};
    let page='',stack=[],launcher,tools;
    function panel(key,title,markup='') {
      const pane=document.createElement('section');
      pane.dataset.title=title;
      pane.className='rs-pane rs-'+key;
      pane.hidden=true;
      pane.innerHTML=markup;
      body.append(pane);
      panes[key]=pane;
      return pane;
    }
    function close() {
      if(sheet.hidden) return;
      sheet.hidden=true;
      page='';
      stack=[];
      launcher?.focus?.({preventScroll:true});
      launcher=null;
    }
    function open(key,nested=false) {
      if(!panes[key]) return;
      if(sheet.hidden) launcher=document.activeElement;
      if(nested && page && page!==key) stack.push(page);
      if(!nested) stack=[];
      if(['order','positions','pending','account','history','performance','data','replay','editor','layout'].includes(key)) pause();
      page=key;
      if(key==='performance') performancePanel();
      if(key==='draw'||key==='tree'||key==='editor') tools?.prepare(key);
      if(key==='order') {ctx.cancelTap();updateHint();}
      if(key==='positions'||key==='pending') positions(key);
      for(const [name,pane] of Object.entries(panes)) pane.hidden=name!==key;
      id('rsTitle').textContent=panes[key].dataset.title;
      el('parent').hidden=!stack.length;
      sheet.hidden=false;
      body.scrollTop=0;
      const current=panes[key].querySelector('.rs-tabs .rs-on');
      if(current)current.parentElement.scrollLeft=current.offsetLeft-current.parentElement.offsetLeft-80;
      sheet.querySelector('.rs-sheet').tabIndex=-1;
      sheet.querySelector('.rs-sheet').focus({preventScroll:true});
    }
    function back() {
      if(!sheet.hidden) {
        const prior=stack.pop();
        if(prior) {page='';open(prior,true);} else close();
        return true;
      }
      if(workspace.classList.contains('rs-focus')){id('replayFullscreen').click();return true;}
      if(chart.textEditor) {chart.removeTextEditor();return true;}
      if(chart.activeTool || chart.cutMode?.active || ctx.waitingTap()) {finish();return true;}
      return false;
    }
    const previousBack=root.__amyfxPageBackHandler;
    root.__amyfxPageBackHandler=()=> document.querySelector('dialog[open]') ? previousBack?.() : back()||previousBack?.();
    sheet.onclick=e=>{if(e.target===sheet)close();};
    sheet.onkeydown=e=>{
      if(e.key!=='Tab')return;
      const list=[...sheet.querySelectorAll('button,select,input,textarea,a,summary')].filter(n=>!n.disabled&&n.getClientRects().length);
      if(e.shiftKey&&e.target===list[0]){e.preventDefault();list.at(-1).focus();}
      else if(!e.shiftKey&&e.target===list.at(-1)){e.preventDefault();list[0].focus();}
    };
    let pull;
    sheet.onpointerdown=e=>{pull=e.target.closest('.rs-grip,.rs-title')?e.clientY:null;};
    sheet.onpointerup=e=>{if(pull!=null&&e.clientY-pull>48)close();pull=null;};
    document.addEventListener('keydown',e=>{
      if(document.querySelector('dialog[open]'))return;
      if(e.key==='Escape'&&back()) {e.stopImmediatePropagation();e.preventDefault();}
      else if(!sheet.hidden) e.stopPropagation();
      else if(e.key.toLowerCase()==='p'&&!e.target.matches('input,textarea,select')){e.stopImmediatePropagation();open('order');}
    },true);
    const title=label=>`<h3>${label}</h3>`;
    const group=(key,label,icon)=>button(key,label,svg(icon)+label);
    const analysis=panel('analysis','Analisis',`
      <div class="rs-tiles">${group('indicators','Indikator','fx')}${group('tree','Objek','layers')}${group('layout','Layout','layout')}${group('replay','Replay','rewind')}</div>
      ${title('Tampilan chart')}
      <label><span>${svg('candles')}Jenis chart</span></label><label><span>${svg('scale')}Skala harga</span><select id="rsScale"><option value="normal">Auto</option><option value="percent">Persen</option><option value="log">Logaritmik</option></select></label>
      <label><span>${svg('calendar')}Sesi pasar</span><input type="checkbox" id="rsSessions"></label>
      ${title('Amy FX Pro')}
      ${row('mapping','Mapping Replay')}
      <label><span>${svg('layers')}Level ICT</span><input type="checkbox" id="rsIct"></label>${row('appearance','Warna dan lebar candle')}`);
    analysis.querySelector('label').append(id('chartStyleSelect'));
    id('rsScale').onchange=e=>{const mode=e.target.value;for(const c of labViews.charts()){c.setPriceScaleMode(mode);if(mode==='normal') c.resetChartScale();}};
    const syncCheck=(control,source)=>{
      control.checked=source.checked;
      control.onchange=()=>{if(source.checked!==control.checked)source.click();};
      source.addEventListener('change',()=>control.checked=source.checked);
    };
    syncCheck(id('rsSessions'),find('[data-indicator="sessions"]'));
    syncCheck(id('rsIct'),id('indIctCheckbox'));
    const indicatorPanel=panel('indicators','Indikator');
    indicatorPanel.append(id('tvIndicatorPanel'),id('labIndicators'),id('labVolume'));
    root.AmyIndicators?.button(indicatorPanel);
    panel('appearance','Tampilan').append(id('labColor').parentElement,id('labSize').parentElement,id('themeToggleBtn'));
    const lab=find('.lab-panel');
    const cost=lab.querySelector('details:last-of-type');
    const drawGroup=id('labName').parentElement;
    const settings=drawGroup.closest('details');
    const sessions=panel('data','Data historis',title('XAUUSD · Sumber candle'));
    sessions.append(id('replaySourceSelect'),id('openDataManager'),id('replaySourceBadge'));
    id('openDataManager').textContent='Data Cloud & impor ZIP, CSV, JSON';
    const timeframes=panel('tf','Timeframe',title('Favorit')+'<div id="rsTfStars"></div>'+title('Semua interval'));
    timeframes.append(id('tfSegBar'));
    function read(key,fallback) {
      try{return JSON.parse(localStorage.getItem('amy.studio.'+key))??fallback;}catch{return fallback;}
    }
    function save(key,value) {try{localStorage.setItem('amy.studio.'+key,JSON.stringify(value));}catch{}}
    let favorites=read('tf',['M5','M15','H1','H4']);
    function favoriteTimes(){
      id('rsTfStars').replaceChildren();
      for(const b of id('tfSegBar').querySelectorAll('[data-tf]')){
        const tf=b.dataset.tf,active=favorites.includes(tf);
        const star=b.nextElementSibling;
        star.setAttribute('aria-pressed',active);
        if(active){
          const chip=document.createElement('button');
          chip.textContent=tfLabel(tf);chip.onclick=()=>b.click();
          id('rsTfStars').append(chip);
        }
      }
    }
    for(const b of id('tfSegBar').querySelectorAll('[data-tf]')){
      const star=document.createElement('button');
      star.innerHTML=svg('star'); star.setAttribute('aria-label','Favorit '+b.dataset.tf);
      b.after(star);
      star.onclick=()=>{const tf=b.dataset.tf;favorites=favorites.includes(tf)?favorites.filter(x=>x!==tf):[...favorites,tf];save('tf',favorites);favoriteTimes();};
      b.addEventListener('click',close);
    }
    favoriteTimes();
    const speed=panel('speed','Kecepatan replay',title('Kecepatan')+'<div class="rs-pills"></div>'+title('Langkah per candle'));
    speed.append(id('stepTfSelect'),id('autoPauseToggle'));
    const speedSelect=id('speedSelect');
    function speedButtons(){
      const list=speed.querySelector('.rs-pills');
      list.replaceChildren();
      for(const option of speedSelect.options){
        const chip=document.createElement('button');
        chip.textContent=option.text.replace('x','×');
        chip.setAttribute('aria-pressed',option.selected);
        if(option.selected) el('speed').textContent=chip.textContent;
        chip.onclick=()=>{speedSelect.value=option.value;speedSelect.dispatchEvent(new Event('change'));speedButtons();close();};
        list.append(chip);
      }
    }
    speedButtons();
    const replayMenu=panel('replay','Bar Replay',`<div class="rs-pills" id="rsModes">
      ${button('manual','Manual')}${button('assisted','Assisted')}${button('blind','Blind')}</div>
      <p id="rsModeText"></p>${row('data','Data historis')}${row('speed','Kecepatan dan langkah')}
      <label>Lanjut ke bulan terpasang<input type="checkbox" id="rsAuto"></label>
      ${title('Navigasi')}<div class="rs-pills" id="rsSteps"></div>`);
    id('rsAuto').checked=read('autoMonth',false);
    id('rsAuto').onchange=()=>save('autoMonth',id('rsAuto').checked);
    id('rsSteps').append(id('replayResetStartBtn'),find('[data-step="-5"]'),find('[data-step="5"]'),find('[data-step="20"]'));
    replayMenu.append(id('replayBarCounter'),id('replayScrubber'),find('.bt-killzone-group'),id('labRandom'),id('labRewind'),id('replayStatus'));
    id('labBlind').parentElement.hidden=true;
    const mapping=panel('mapping','Mapping Replay',`<label>Aktifkan bantuan<input id="rsAssist" type="checkbox"></label>`);
    mapping.append(lab);
    root.AmyReplayMap.mount(labViews.charts,()=>{pause();open('mapping');});
    settings.hidden=true;
    const account=panel('account','Akun simulasi');
    account.append(find('.bt-account-bar'),cost);
    const positionsPane=panel('positions','Posisi');
    const pendingPane=panel('pending','Pending');
    const cards=id('replaySideStack').querySelectorAll(':scope > section');
    const order=panel('order','Order simulasi');
    order.append(cards[1]);
    const form=id('tradeForm');
    form.elements.takeProfit.closest('.bt-field').after(id('labTp1').closest('.bt-field'));
    const history=panel('history','Riwayat sesi');
    history.append(id('historyDrawer'));
    const perf=panel('performance','Performa sesi');
    const tabs=['order','positions','pending','history','account','performance'];
    for(const tab of tabs){
      const strip=document.createElement('div');
      strip.className='rs-tabs';
      strip.innerHTML=tabs.map(k=>button(k,({order:'Order',positions:'Posisi',history:'Riwayat',account:'Akun',performance:'Performa',pending:'Pending'})[k])).join('');
      strip.querySelector('[data-r="'+tab+'"]').classList.add('rs-on');
      panes[tab].prepend(strip);
    }
    function positions(key) {
      const dest=panes[key];
      dest.append(cards[0]);
      cards[0].dataset.filter=key;
      const n=cards[0].querySelectorAll('[data-status="'+(key==='positions'?'active':'pending')+'"]').length;
      cards[0].querySelector('h2').textContent=key==='positions'?'Posisi aktif':'Order pending';
      id('openPositionsCount').textContent=n;
      let empty=id('rsEmpty');
      if(!empty){empty=document.createElement('p');empty.id='rsEmpty';cards[0].append(empty);}
      empty.textContent=key==='positions'?'Belum ada posisi aktif.':'Belum ada order pending.';
      empty.hidden=!!n;
    }
    new MutationObserver(()=>{if(['positions','pending'].includes(page))positions(page);}).observe(id('activePositionsList'),{childList:true});
    function performancePanel(){
      const s=ctx.getSessionStats(), values=s.equityCurve.map(v=>v.equityUsd);
      const min=Math.min(...values),range=Math.max(0.01,Math.max(...values)-min);
      const points=values.map((v,i)=>[5+i*290/Math.max(1,values.length-1),100-(v-min)*90/range].join(',')).join(' ');
      perf.querySelector('article')?.remove();
      perf.insertAdjacentHTML('beforeend',`<article>${title('Ekuitas · USD')}
      ${s.closedTrades?`<svg class="rs-curve" viewBox="0 0 300 110"><polyline points="${points}"/></svg>`:'<p>Belum ada posisi selesai.</p>'}
      <p>Win rate <b>${s.winRate??'—'}%</b></p><p>Drawdown maks. <b>${s.maxDrawdownR}R</b></p><p>Expectancy <b>${s.expectancyR??'—'}R</b></p>
      <a href="backtest-history.html">Analitik dan riwayat lengkap ›</a></article>`);
    }
    const more=panel('more','Lainnya',`${row('account','Modal dan sesi')}${row('performance','Performa')}
      <a href="guided-practice.html">Latihan · 100 studi kasus ${svg('arrow')}</a>
      ${row('history','Riwayat sesi')}${row('tree','Daftar objek')}${row('redo','Ulangi perubahan')}${row('appearance','Tampilan')}
      ${title('Chart')}<label>Order simulasi satu ketuk<input id="rsFast" type="checkbox"></label>`);
    more.append(id('replaySnapshotBtn'),id('replayShortcutBtn'));
    id('rsFast').onchange=()=>{id('replayQuickTradeToggle').click();close();};
    const layout=panel('layout','Layout',`<div class="rs-tiles">${[1,2,3,4].map(n=>button('layout'+n,n+' chart',svg('layout')+n)).join('')}</div>
      <label>Sinkronkan crosshair<input type="checkbox" id="rsCross" checked></label>`);
    layout.append(id('labSync').parentElement);
    grid.append(id('labPanes'));
    for(const [index,key] of ['tfSecondaryBar','labTf3','labTf4'].entries()){
      const label=document.createElement('div');
      label.innerHTML=title('Timeframe '+(index+2));label.append(id(key));layout.append(label);
    }
    panel('draw','Alat gambar');
    panel('tree','Daftar objek').append(drawGroup,id('labFeedback'));
    panel('editor','Properti objek');
    const toolsApi={...ctx,id,svg,button,icon,read,save,panes,open,close,stage,updateHint};
    tools=root.AmyStudioTools.mount(toolsApi);
    function finish(){
      ctx.cancelTap();
      if(chart.cutMode?.active) chart.setCutMode(false);
      chart.setTool(null);
      id('rsHint').hidden=true;
    }
    id('rsHint').onclick=()=>{
      if(chart.activeTool==='polyline'&&chart.draftPoints.length>1)chart.addDrawing('polyline',chart.draftPoints);
      else finish();
    };
    id('rsFollow').onclick=()=>{for(const c of labViews.charts())c.ensureCursorVisibleForPlayback();updateHint();};
    let mode;
    function chooseMode(next){
      mode=next;
      save('mode',next);
      id('rsReadout').hidden=true;
      for(const b of id('rsModes').children)b.setAttribute('aria-pressed',b.dataset.r===next);
      const blind=next==='blind',assisted=next==='assisted';
      id('rsModeText').textContent=blind?'Tanggal, level dan bantuan disembunyikan.':assisted?'Lihat keputusan Mapping berdasarkan candle yang tersedia.':'Analisis mandiri tanpa bantuan Mapping.';
      if(id('labBlind').checked!==blind)id('labBlind').click();
      if(id('mapOverlay').checked!==assisted)id('mapOverlay').click();
      id('rsAssist').checked=assisted;
      root.AmyReplayMap.refresh();
      id('rsMap').hidden=!assisted;
      lab.hidden=!assisted;
      id('rsMap').textContent=id('mapHeadline').textContent;
      id('rsAssist').disabled=blind;
      if(blind && chart.cutMode?.active)finish();
      if(blind && id('rsIct').checked)id('rsIct').click();
      if(blind && id('rsSessions').checked)id('rsSessions').click();
      id('rsSessions').disabled=find('[data-indicator="sessions"]').disabled=blind;
      id('rsIct').disabled=id('indIctCheckbox').disabled=blind;
      for(const b of [id('openDataManager'),id('replayCutBtn'),id('replaySnapshotBtn'),id('rsAuto')])b.disabled=blind;
      el('data').textContent=blind?'BLIND':'XAUUSD';
      sessions.hidden=page!=='data';
      sessions.querySelector('h3').textContent=blind?'Data disembunyikan selama mode Blind.':'XAUUSD · Sumber candle';
    }
    chooseMode(id('labBlind').checked?'blind':read('mode',id('mapOverlay').checked?'assisted':'manual'));
    id('mapOverlay').parentElement.hidden=true;
    id('rsAssist').onchange=e=>chooseMode(e.target.checked?'assisted':'manual');
    id('labRandom').addEventListener('click',()=>{chooseMode('blind');close();});
    id('rsMap').onclick=()=>{root.AmyReplayMap.follow();open('mapping');};
    new MutationObserver(()=>{if(mode==='assisted')id('rsMap').textContent=id('mapHeadline').textContent;}).observe(id('mapHeadline'),{childList:true});
    id('replayCutBtn').addEventListener('click',()=>{ctx.cancelTap();chart.setTool(null);updateHint();});
    id('replayScrubber').addEventListener('change',close);
    for(const b of replayMenu.querySelectorAll('[data-step],[data-killzone],#jumpDateBtn,#replayRandomBtn,#replayResetStartBtn'))b.addEventListener('click',close);
    id('replaySourceSelect').addEventListener('change',close);
    id('replaySnapshotBtn').addEventListener('click',close);
    id('tradeForm').addEventListener('click',e=>{
      if(e.target.closest('[data-tap-target]') && ctx.waitingTap()){
        close();chart.setTool(null);
        id('rsHint').textContent='Pilih harga pada chart  ×';id('rsHint').hidden=false;
      }
    });
    function updateHint(){
      const hint=id('rsHint');
      if(!ctx.waitingTap()){
        const active=chart.cutMode?.active?'Pilih candle awal':chart.activeTool==='select'?'':tools.name(chart.activeTool);
        hint.hidden=!active;
        hint.textContent=chart.activeTool==='polyline' && chart.draftPoints.length>1?'Selesai ✓':active+'   ×';
      }
      id('rsFollow').hidden=labViews.charts().every(c=>c.followReplay);
    }
    const readout=id('rsReadout');
    chart.chart.subscribeCrosshairMove(param=>{
      const bar=param.time&&param.point&&param.seriesData?.get(chart.series);
      readout.hidden=!bar || !!chart.activeTool || !!chart.cutMode?.active || !id('tvQuickTradeBar').hidden || grid.dataset.panes!=='1';
      if(readout.hidden)return;
      const stamp=chart.options.blind?'':root.AmyPracticeCore.formatWita(param.time,true)+' · ';
      readout.textContent=stamp+(bar.open!=null?['open','high','low','close'].map(k=>k[0].toUpperCase()+' '+bar[k].toFixed(2)).join('  '):bar.value.toFixed(2));
    });
    const notify=chart.onDrawingState;
    let previousSelection,previousHidden;
    chart.onDrawingState=state=>{
      notify(state);tools.refresh();updateHint();
      readout.hidden=true;
      if(previousSelection!==state.selectedId){
        previousSelection=state.selectedId;
        if(replay.cursor!=null)ctx.syncChartTradeLevels();
      }
      if(previousHidden!==state.drawingsHidden){
        previousHidden=state.drawingsHidden;
        labViews.mirror();
      }
    };
    const cut=chart.onCutModeChange;
    chart.onCutModeChange=active=>{cut(active);updateHint();};
    function changeLayout(n){
      grid.removeAttribute('data-focus');
      readout.hidden=true;
      grid.dataset.panes=n;
      labViews.layout(n);
      layout.querySelectorAll('[data-r^="layout"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r==='layout'+n));
      id('labTf3').parentElement.hidden=n<3;
      id('labTf4').parentElement.hidden=n<4;
      id('tfSecondaryBar').parentElement.hidden=n<2;
      for(const c of labViews.charts()) {
        if(c.boundStudio)continue;
        c.boundStudio=true;
        if(c!==chart){c.options.studio=true;c.options.mappingPane=true;c.options.waitingTap=()=>true;c.onDrawingState=updateHint;}
        let lastTap;
        c.container.addEventListener('pointerup',e=>{
          if(e.target.closest('.practice-drawing,.practice-drawing-handle-hit,[data-trade-id]'))return;
          if(lastTap&&e.timeStamp-lastTap.timeStamp<315&&Math.hypot(e.clientX-lastTap.clientX,e.clientY-lastTap.clientY)<24){
            lastTap=null;
            if(c===chart && chart.selectedId){open('editor');return;}
            if(Number(grid.dataset.panes)<2||chart.activeTool||ctx.waitingTap())return;
            const key=c.container.id;
            if(grid.dataset.focus)grid.removeAttribute('data-focus');else grid.dataset.focus=key;
          }else lastTap=e;
        });
        let syncing=false;
        c.chart.subscribeCrosshairMove(param=>{
          if(syncing||!id('rsCross').checked||!param.sourceEvent)return;
          syncing=true;
          try{
            for(const dest of labViews.charts()){
              if(c===dest)continue;
              const snap=param.time&&root.AmyReplayIndicators.findNearestCandle(dest.candles,param.time);
              if(snap&&param.point)dest.chart.setCrosshairPosition?.(c.series.coordinateToPrice(param.point.y),snap.candle.time,dest.series);
              else dest.chart.clearCrosshairPosition?.();
            }
          }finally{syncing=false;}
        });
      }
      requestAnimationFrame(()=>labViews.charts().forEach(c=>c.resize()));
      save('layout',n);updateHint();
    }
    const actions={
      undo:()=>chart.undo(), redo:()=>{chart.redo();close();},
      close,parent:back,manual:()=>chooseMode('manual'),assisted:()=>chooseMode('assisted'),blind:()=>chooseMode('blind')
    };
    workspace.addEventListener('click',e=>{
      const action=e.target.closest('[data-r]')?.dataset.r;
      if(!action)return;
      if(actions[action])actions[action]();
      else if(/^layout[1-4]$/.test(action)){changeLayout(+action.at(-1));close();}
      else if(panes[action])open(action,!sheet.hidden&&!tabs.includes(action));
    });
    workspace.addEventListener('click',e=>{
      if(e.target.closest('#btBackBtn')&&back()){e.preventDefault();e.stopPropagation();}
    },true);
    id('replayFullscreen').addEventListener('click',e=>{
      e.stopImmediatePropagation();
      const compact=workspace.classList.toggle('rs-focus');
      e.currentTarget.setAttribute('aria-pressed',compact);
      e.currentTarget.setAttribute('aria-label',compact?'Tampilkan menu':'Layar penuh');
      if(compact && !document.fullscreenElement) workspace.requestFullscreen?.().catch(()=>{});
      if(!compact && document.fullscreenElement===workspace) document.exitFullscreen?.();
    },true);
    document.addEventListener('fullscreenchange',()=>{
      if(!document.fullscreenElement){
        workspace.classList.remove('rs-focus');
        id('replayFullscreen').setAttribute('aria-pressed','false');
      }
    });
    function update(p) {
      const bar=p.candles.at(-1), prev=p.candles.at(-2);
      readout.hidden=true;
      id('rsTf').textContent=el('tf').textContent=tfLabel(p.timeframe);
      const quote=id('rsQuote');
      const delta=bar&&prev?bar.close-prev.close:0;
      quote.textContent=bar?bar.close.toFixed(2)+'  '+(delta>=0?'+':'')+delta.toFixed(2)+' ('+(100*delta/(prev?.close||1)).toFixed(2)+'%)':'—';
      quote.classList.toggle('rs-down',delta<0);
      updateHint();
      if(chart.selectedId)tools.refresh();
    }
    document.body.classList.add('rs-active');
    document.body.append(workspace);
    id('rsHint').hidden=true;
    changeLayout(read('layout',1));
    tools.refresh();
    const errors=new MutationObserver(entries=>{
      for(const e of entries)if(e.target.classList.contains('error')&&!e.target.getClientRects().length)ctx.toast(e.target.textContent,'loss');
    });
    for(const key of ['replayStatus','tradeStatus'])errors.observe(id(key),{childList:true});
    return {open,update,autoMonth:()=>id('rsAuto').checked&&mode!=='blind'};
  }
  root.AmyReplayStudio={mount};
})(window);
