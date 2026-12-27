(() => {
  'use strict';
  const $=s=>document.querySelector(s), main=$('main'), provider=AmyPracticeData;
  const {esc,pad}=AmyCourse,{candles,icon}=StudyVisual,sec=AmyPracticeCore.timeframeSeconds;
  const key=AmyStudyData.replay,id=Number(new URLSearchParams(location.search).get('bab'));
  const chapter=Number.isInteger(id)&&id>0&&id<=78?id:59;
  const frames=['H4','H1','M15','M5'],options=['WAIT','NO TRADE','BUY','SELL'];
  const time=ts=>new Date((ts+28800)*1000).toISOString().slice(0,16).replace('T',' ')+' WITA';
  const back='<a class="action" href="index.html#isi/'+chapter+'">Kembali ke Bab '+pad(chapter)+'</a>';
  const lab='<a class="textlink" href="lab/index.html?from='+chapter+'#replay">Latihan M5 offline</a>';
  let store={},run={},sources=[],engine,payload,busy=false,readonly=false;
  $('#return').href='index.html#isi/'+chapter;$('#return').textContent='Bab '+pad(chapter);
  function save(){
    if(readonly)return;
    try{
      run.at=Date.now();store.runs[chapter]=run;
      localStorage.setItem(key,JSON.stringify({...store,chapter,at:run.at,result:!!run.result}));
    }catch{$('footer').textContent='Sesi latihan belum tersimpan. Periksa ruang penyimpanan.'}
  }
  async function perform(task){
    if(busy)return;
    busy=true;main.inert=true;
    try{await task()}catch{
      main.innerHTML='<h1>Data tidak tersedia</h1><p>Coba sumber M1 atau M5 lain. Sesi Backtest utamamu tetap aman.</p><button class="action" id="retry">Pilih data</button>'+lab+back;
      $('#retry').onclick=()=>perform(init);
    }finally{busy=false;main.inert=false}
  }
  async function init(){
    try{
      store=JSON.parse(localStorage.getItem(key)||'{"runs":{}}');
      if(!store?.runs||typeof store.runs!=='object')throw Error();
    }catch{readonly=true;store={runs:{}};$('footer').textContent='Sesi sementara. Cadangan lama tidak diubah.'}
    run=store.runs[chapter]||{};
    sources=(await provider.listSources('XAUUSD')).filter(s=>['M1','M5'].includes(s.timeframe)&&s.rowCount>0&&
      (s.id===provider.SAMPLE_ID||s.id===provider.STITCHED_ALL_ID||String(s.id).startsWith('pack:')));
    if(!sources.length)throw Error();
    const saved=sources.find(s=>s.id===run.sourceId);
    main.innerHTML=`<span class="k">Bab ${pad(chapter)} · Simulasi XAU/USD</span>
      <h1>Latih keputusanmu</h1><p class="advice">${esc(AmyCourse.goals[chapter-1])}</p><p>Pilih data lokal. Periksa candle tertutup dan tulis alasan sebelum membuka pembanding.</p>
      <label>Data historis<select>${sources.map((s,i)=>`<option value="${i}" ${s===saved?'selected':''}>${esc(s.label||s.source)} · ${s.timeframe}</option>`).join('')}</select></label>
      <small>Biaya simulasi $0,35 per oz. Analisis tanpa berita live. Sampel pendek bisa kekurangan histori H4.</small>
      ${saved?'<button id="resume" class="action primary">Lanjut sesi · '+time(run.cursor)+'</button>':''}
      <button class="action ${saved?'':'primary'}" id="start">Mulai sesi baru</button>${lab}${back}`;
    if(saved)$('#resume').onclick=()=>perform(()=>open(saved,true));
    $('#start').onclick=()=>perform(()=>open(sources[+$('select').value],false));
  }
  async function open(source,resume){
    main.innerHTML='<p class="skeleton">Menyiapkan chart…</p>';
    engine?.destroy();
    engine=new AmyReplayEngine.ReplayController({timeframe:resume&&frames.includes(run.tf)?run.tf:'M15',stepTimeframe:'M5',
      sourceId:source.id,onChange:p=>{payload=p}});
    await engine.loadTimeline();
    const tl=engine.activeTimeline();
    const cursor=resume?run.cursor:tl[Math.floor(tl.length*(source.sampleOnly ? .86 : .72))];
    if(!tl.includes(cursor))throw Error();
    await engine.start(cursor);
    if(payload.sourceId!==source.id)throw Error();
    if(!resume){
      const previous=run.history||[];
      if(run.cursor)previous.push({...run,history:undefined});
      run={sourceId:source.id,history:previous};
    }
    draw();
  }
  function draw(){
    const {timeframe:tf,sourceTimeframe,cursor,baseCandle}=payload;
    const base=sec(sourceTimeframe),end=(baseCandle?.time??cursor)+base;
    const bars=payload.candles.filter(b=>b.time+sec(tf)<=end&&(b.lastSourceTime??b.time)<=cursor&&(b.sourceCount??1)*base===sec(tf)).slice(-30);
    const rows=bars.map(b=>[b.open,b.high,b.low,b.close]);
    run.cursor=cursor;run.tf=tf;save();
    const result=run.result;
    main.innerHTML=`<span class="k">XAU/USD · ${time(end)}</span><div class="segments">
      ${frames.map(f=>`<button data-tf="${f}" aria-pressed="${tf===f}">${f}</button>`).join('')}</div>
      ${candles(rows)}<small>${tf} · ${rows.length} candle tertutup · ${payload.sampleOnly?'Sampel lokal':'Pack lokal'}</small>
      <details><summary>Harga dan waktu buka</summary>${bars.slice().reverse().map(b=>`<p>${time(b.time)}<small>O ${b.open} · H ${b.high} · L ${b.low} · C ${b.close}</small></p>`).join('')}</details>
      ${result?`<h2>Keputusanmu · ${esc(run.choice)}</h2><p>${esc(run.note)}</p>
        <section class="panel"><span class="k">Mapping Replay</span><h3>${esc(result.name)}</h3><p>${esc(result.reason)}</p>
        ${result.checks?Object.entries(result.checks).map(([k,v])=>'<p class="'+(v?'good':'muted')+'">'+(v?'✓ ':'– ')+esc(k)+'</p>').join(''):lab}</section>`:
        `<label>Bukti dan alasan<textarea placeholder="Bias H4/H1, POI M15, MSS dan Displacement M5…" required>${esc(run.note||'')}</textarea></label>
        <label>Keputusan<select required><option value="">Pilih keputusan</option>${options.map(v=>'<option '+(run.choice===v?'selected':'')+'>'+v+'</option>').join('')}</select></label>
        <button class="action primary" id="lock">${icon('check')} Kunci dan bandingkan</button>`}
      ${payload.atEnd?'<p>Akhir histori</p>':'<button class="action" id="move">Majukan satu M5 →</button>'}
      <button class="textlink" id="choose">Pilih data lain</button>${back}`;
    main.querySelectorAll('[data-tf]').forEach(el=>el.onclick=()=>perform(async()=>{await engine.setTimeframe(el.dataset.tf);draw()}));
    $('#choose').onclick=()=>perform(init);
    if($('#move'))$('#move').onclick=()=>perform(async()=>{
      await engine.move(1);
      if(run.result){run.history.push({...run,history:undefined});delete run.result;delete run.note;delete run.choice}
      draw();scrollTo(0,0);
    });
    if(result)return;
    $('textarea').oninput=e=>{run.note=e.target.value;save()};
    $('select').onchange=e=>{run.choice=e.target.value;save()};
    $('#lock').onclick=()=>perform(async()=>{
      if(!run.note?.trim()||!options.includes(run.choice)){$('textarea').reportValidity();$('select').reportValidity();return}
      $('#lock').textContent='Membaca kondisi saat ini…';
      try{
        const {state}=await AmyLab.analyze(payload,provider),d=state.decision;
        run.result={name:d.fresh?d.code+' · '+(d.confirmed?state.executionPlan.side:'Bias '+state.bias):'Data belum cukup',reason:d.reason,checks:d.fresh?d.checks:null};
      }catch{run.result={name:'Belum dapat dibandingkan',reason:'Periksa kelengkapan data H4 hingga M5. Jawaban ini tidak dinilai.'}}
      draw();$('section').scrollIntoView({block:'center'});
    });
  }
  perform(init);
})();
