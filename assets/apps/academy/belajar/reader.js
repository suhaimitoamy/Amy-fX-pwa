(() => {
  'use strict';
  const $=s=>document.querySelector(s), main=$('main'), nav=$('nav'), dialog=$('dialog');
  const {book,levels,ends,targets,skills,references,passed,complete,next,esc,pad,inline,renderText:md}=AmyCourse;
  const {icon,candles,illustration,simulate}=StudyVisual, Store=AmyStudyData, glossary=window.AmyAcademyGlossary;
  const terms=[{id:'xau',term:'XAU/USD',fullName:'Emas terhadap dolar AS',simple:'Harga satu troy ounce emas dalam dolar AS.',example:'Jika XAU/USD bergerak dari 2.400 ke 2.401, selisihnya satu dolar per troy ounce.'},...glossary?.TERMS||[]];
  let data,readOnly=false,saveTimer,scrollTimer,current,kind,part,stats,session,replay,variant='guided',filter=0,returnQuiz=false;
  let persist=()=>{},snapshot;
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>{
    document.documentElement.style.setProperty('--reader-nav',nav.offsetHeight+'px');
  }).observe(nav);
  const tabs={belajar:['Belajar','book'],jalur:['Jalur','path'],praktik:['Praktik','chart'],progres:['Progres','bars']};
  const get=n=>data.chapters[n]||{};
  const done=c=>complete(get(c.n));
  const count=(list=book)=>list.filter(done).length;
  const group=i=>book.filter(c=>c.level===i);
  const percent=(a,b)=>b?Math.round(a*100/b)+'%':'Belum dinilai';
  const bar=(a,b)=>`<progress max="${b}" value="${a}" aria-label="${a} dari ${b}"></progress>`;
  const label=c=>'Bab '+pad(c.n);
  const tier=c=>'Level '+(c.level+1)+' · '+label(c);
  const link=(path,name,cls='action primary')=>`<a class="${cls}" href="#${path}">${name}</a>`;
  const btn=(act,name,cls='action primary',extra='')=>`<button class="${cls}" data-do="${act}" ${extra}>${name}</button>`;
  const ib=(act,name,id,on=false)=>btn(act,icon(id),'icon'+(on?' gold':''),'aria-label="'+esc(name)+'"');
  const jump=path=>path.startsWith('!')?'data-do="'+path.slice(1)+'"':'href="'+(path.startsWith('.')?path:'#'+path)+'"';
  const item=(path,id,title,sub='',active=false)=>`<${path.startsWith('!')?'button':'a'} class="item${active?' activeRow':''}" ${jump(path)}>
    ${id}<span class="fill"><b>${title}</b>${sub?'<small>'+sub+'</small>':''}</span>${icon('next')}</${path.startsWith('!')?'button':'a'}>`;
  const num=(v,ok,active)=>`<span class="number ${ok?'done good':active?'gold':''}">${ok?icon('check'):pad(v)}</span>`;
  const mentor=(name,text)=>`<aside class="mentor">${icon('focus')}<div><strong>${name}</strong><p>${esc(text)}</p></div></aside>`;
  const message=msg=>{$('footer').textContent=msg};
  function save(){
    clearTimeout(saveTimer);
    if(readOnly)return;
    try{
      if(localStorage.getItem(Store.study)!==snapshot){
        readOnly=true;
        message('Ada perubahan dari sesi lain. Buka kembali Academy untuk membaca data terbaru.');
        return;
      }
      const raw=JSON.stringify(data);
      if(snapshot!==raw){localStorage.setItem(Store.study,raw);snapshot=raw}
      message('');
    }
    catch{message('Progres belum tersimpan. Periksa ruang penyimpanan sebelum menutup halaman.')}
  }
  const later=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(save,300)};
  function auxiliary(k){
    try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch{return {}}
  }
  function extras(){
    stats=auxiliary(Store.chart);
    session=auxiliary(Store.session);
    replay=auxiliary(Store.replay);
  }
  function flush(){clearTimeout(scrollTimer);persist();save()}
  function go(route,replace=false){
    if(dialog.open){dialog.close();replace=true}
    history[replace?'replaceState':'pushState']({},'','#'+route);
    render();
  }
  function closeSheet(){
    if(!dialog.open)return;
    dialog.close();
    if(history.state?.sheet)history.back();
  }
  function sheet(title,content,wide=false){
    if(!dialog.open&&!history.state?.sheet)history.pushState({sheet:true},'',location.href);
    dialog.className=wide?'wide':'';
    dialog.innerHTML=`<div class="flex"><h2 id="sheetTitle">${esc(title)}</h2>${ib('close','Tutup','close')}</div>${content}`;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function frame(title,back='belajar',eyebrow='Amy FX Pro',tools=''){
    const home=kind==='belajar';
    $('header').innerHTML=`<div><a class="icon" href="${home?'../../../index.html':'#'+back}" aria-label="${home?'Beranda':'Kembali'}">${icon('back')}</a>
      <div class="brand"><span class="k">${esc(eyebrow)}</span><strong>${esc(title)}</strong></div>
      ${tools||ib('search','Cari bab','search')}${ib('menu','Menu Academy','more')}</div>`;
    const tab=kind==='level'?'jalur':kind;
    nav.className=tabs[tab]?'':'tools';
    nav.innerHTML=tabs[tab]?Object.entries(tabs).map(([path,[name,id]])=>`<a href="#${path}" class="tab" ${path===tab?'aria-current="page"':''}>${icon(id)}${name}</a>`).join(''):'';
  }
  const bookmarks=t=>Object.keys(t.marks||{}).filter(k=>t.marks[k]);
  const marked=t=>t.mark||bookmarks(t).length;
  const saved=t=>marked(t)||t.note||Object.values(t.notes||{}).some(Boolean);
  function status(c){
    const t=get(c.n);
    if(complete(t))return 'Selesai · Kuis '+t.best+'/5';
    if(t.pendingReview!=null)return 'Ulangi bagian '+(t.pendingReview+1);
    if(t.quizActive)return 'Kuis · '+Object.keys(t.answers).length+'/5 dijawab';
    if(t.practiced)return t.read?'Praktik selesai':'Lanjutkan membaca';
    if(t.read||t.draft)return passed(t)?'Kuis lulus · Lengkapi praktik':'Lanjut ke praktik';
    return t.visited?'Bagian '+((t.part||0)+1)+' dari '+c.parts.length:'Belum dimulai';
  }
  function row(c,open=false){
    const t=get(c.n),active=c.n===data.last;
    return item(open?'bab/'+c.n:done(c)?'selesai/'+c.n:next(c,t)[0],num(c.n,done(c),active),esc(c.title),status(c)+(marked(t)?' · Ditandai':''),active);
  }
  function activeChapter(){
    const last=book[data.last-1];
    if(!done(last)||get(last.n).quizActive||get(last.n).redo)return last;
    return book.find(c=>c.n>last.n&&!done(c))||book.find(c=>!done(c))||last;
  }
  const labLink=(id,c,style=variant)=>'./lab/index.html?from='+c.n+'&style='+(['guided','solo','blind'].includes(style)?style:'guided')+'#'+id;
  function resume(){
    const lab=Object.hasOwn(skills,session.mode)&&!session.finished&&Number.isInteger(session.index);
    const sim=replay.chapter&&book[replay.chapter-1]&&!replay.result;
    if(lab&&session.at>(data.at||0)&&(!sim||session.at>replay.at))return [labLink(session.mode,book[session.from-1]||activeChapter(),session.style),'Lanjut latihan chart',skills[session.mode]];
    if(sim&&replay.at>(data.at||0))return ['./replay.html?bab='+Number(replay.chapter),'Lanjutkan Backtest',label(book[replay.chapter-1])+' · Replay'];
  }
  function home(){
    frame('Academy');
    const c=activeChapter(),t=get(c.n),[path,title]=next(c,t),total=count(),finished=total===78&&!t.quizActive&&!t.redo,activity=resume();
    const part=(c.parts[t.part]?.i||0)+1,len=c.parts.length;
    const stage=t.quizActive?['Kuis',Object.keys(t.answers).length,5]:['Bagian',part,len];
    const sub=activity?activity[2]:finished?'78 dari 78 bab selesai':t.read&&!t.quizActive?status(c):stage[0]+' '+stage[1]+' dari '+stage[2];
    const after=t.quizActive?'Lihat pembahasan':!t.read?'Praktik bab':!t.practiced?'Kuis · 5 soal':t.pendingReview!=null?'Coba kuis lagi':'Lihat hasil';
    main.innerHTML=`<section class="hero"><span class="k">${finished?'Seluruh level selesai':tier(c)}</span>${icon(finished?'award':'book','art')}
      <h1>${finished?'Academy selesai':esc(c.title)}</h1><small>${sub}</small>${finished?bar(78,78):bar(stage[1],stage[2])}
      ${!t.read&&!t.quizActive&&!finished?'<p>'+esc(c.parts[part-1].label)+'</p>':''}
      ${activity?'<a class="action primary" href="'+esc(activity[0])+'">'+activity[1]+icon('arrow')+'</a>':finished?link('tamat','Lihat hasil akhir'):link(path,title+icon('arrow'))}</section>
      ${activity?item(path,icon('book'),title,esc(c.title)):''}
      ${mentor(finished?'Latihan berikutnya':'Fokus kita',finished?'Periksa kembali kesalahan yang masih muncul di latihan chart.':c.goal)}
      ${finished?item('praktik',icon('chart'),'Latihan mandiri'):item('isi/'+c.n,icon('layers'),'Setelah ini',after+' · '+label(c))}
      ${item('jalur',icon('path'),'Jalur belajar',total+' dari 78 bab selesai · 10 level')}
      ${item('!saved',icon('mark'),'Tersimpan','Penanda dan catatan')}`;
  }
  function roadmap(){
    frame('Jalur belajar');
    const c=activeChapter();
    main.innerHTML=`<div class="flex"><b>${count()} dari 78 bab selesai</b>${btn('search','Semua bab','textlink')}</div>${bar(count(),78)}
      <div class="journey">${levels.map((title,i)=>{
        const list=group(i),total=count(list),active=i===c.level&&total!==list.length;
        return item('level/'+(i+1),num(i+1,total===list.length,active),title,
          'Bab '+pad(list[0].n)+'–'+pad(ends[i])+' · '+total+'/'+list.length+' selesai'+(active?' · Saat ini':''),active);
      }).join('')}</div>`;
  }
  function segments(names,selected,action){
    return '<div class="segments">'+names.map((s,i)=>btn(action+':'+i,s,'','aria-pressed="'+(i===selected)+'"')).join('')+'</div>';
  }
  function level(i){
    frame('Level '+(i+1),'jalur');
    const list=group(i),a=count(list),b=list.length;
    main.innerHTML=`<span class="k">Bab ${pad(list[0].n)}–${pad(ends[i])}</span><h1>${levels[i]}</h1>
      <p>${targets[i]}</p><small>${a} dari ${b} bab selesai</small>${bar(a,b)}
      ${a===b?link('lulus/'+(i+1),'Lihat hasil level'):''}
      ${segments(['Semua','Tersisa','Ditandai'],filter,'filter')}
      ${list.filter(c=>filter===1?!done(c):filter===2?marked(get(c.n)):true).map(c=>row(c)).join('')||'<p class="empty">Tidak ada bab dengan filter ini.</p>'}`;
  }
  function contents(c,t){
    frame(label(c),'level/'+(c.level+1));
    main.innerHTML=`<h1>${esc(c.title)}</h1>${c.parts.map(p=>item('bab/'+c.n+'/'+p.i,num(p.i+1,t.seen?.includes(p.i)),esc(p.label),'',t.part===p.i)).join('')}
      ${item('latihan/'+c.n,icon('chart'),'Praktik',t.practiced?'Selesai':'')}
      ${item('kuis/'+c.n,icon('check'),'Kuis',t.best>=0?'Terbaik '+t.best+'/5':'5 soal')}
      ${t.history?.length?item('selesai/'+c.n,icon('award'),'Hasil dan pembahasan'):''}
      ${book[c.n]?link('bab/'+(c.n+1),'Buka '+label(book[c.n]),'textlink'):link('progres','Lihat progres','textlink')}`;
  }


  function remember(c,p){
    const title=label(c)+' · '+c.title,url=new URL('index.html#bab/'+c.n+'/'+p.i,location.href).href;
    const lesson={version:3,chapterId:c.n,partId:p.i,title,url,section:p.label,openedAt:Date.now()};
    try{
      localStorage.setItem('amy.lastLesson.v3',JSON.stringify(lesson));
      for(const [k,v] of Object.entries({title,url,section:p.label,time:lesson.openedAt}))localStorage.setItem('amy_last_opened_'+k,String(v));
    }catch{}
    try{
      if(window.Android?.recordOpenedLessonV3)window.Android.recordOpenedLessonV3(JSON.stringify(lesson));
      else window.Android?.recordLastStudiedLesson?.(title,url,p.label);
    }catch{}
  }
  function position(t,key){
    const elements=[...main.querySelectorAll('article details')],blocks=[...main.querySelectorAll('article > *')];
    const saved=t[key]||{};
    elements.forEach((el,i)=>{if(saved.open?.includes(i))el.open=true});
    const anchor=blocks[saved.anchor],top=el=>el.getBoundingClientRect().top-$('header').offsetHeight;
    scrollTo(0,anchor?top(anchor)+(saved.delta||0):saved.y||0);
    persist=()=>{
      const anchor=blocks.findIndex(el=>top(el)+el.offsetHeight>0);
      t[key]={y:scrollY,open:elements.flatMap((el,i)=>el.open?[i]:[]),anchor,delta:anchor<0?0:-top(blocks[anchor])};
    };
  }
  function migrateScroll(c,t){
    if(t.part!=null||!t.reading?.y)return;
    const old=document.createElement('article');
    old.style.visibility='hidden';
    old.innerHTML=c.parts.map(p=>'<section>'+md(p.text)+'</section>').join('');
    main.replaceChildren(old);
    const sections=[...old.children];
    t.part=Math.max(0,sections.filter(el=>el.offsetTop<=t.reading.y+80).length-1);
    t.positions={[t.part]:{y:Math.max(0,t.reading.y-sections[t.part].offsetTop+100),open:t.reading.open}};
    old.remove();
  }
  function reader(c,t,id){
    migrateScroll(c,t);
    part=c.parts[id]?.i??c.parts[t.part]?.i??0;
    const p=c.parts[part],last=part===c.parts.length-1;
    const review=t.pendingReview===part;
    const mark=!!(t.marks?.[part]||part===0&&t.mark);
    frame(label(c),returnQuiz?'kuis/'+c.n:'level/'+(c.level+1),'Level '+(c.level+1),
      ib('mark',mark?'Hapus penanda':'Tandai bagian','mark',mark)+ib('settings','Tampilan baca','layers'));
    const policy=[44,45].includes(c.n)?'Contoh kandidat di naskah perlu dibedakan dari Mapping saat ini. Mesin menunggu retracement ke 50% body dan membatasi masa tunggu hingga tiga candle M5 tertutup.':
      c.level===9?'Pendalaman ini untuk latihan. Aturan Mapping Live tetap sama.':'';
    main.innerHTML=`<span class="k">Bagian ${part+1} dari ${c.parts.length}</span>${bar(part+1,c.parts.length)}
      <h1>${esc(c.title)}</h1>${policy?'<p class="advice">'+policy+'</p>':''}
      <article>${md(p.text)}</article>
      <div class="flex">${link('isi/'+c.n,'Isi bab','textlink')}
      ${last?(book[c.n]?link('bab/'+(c.n+1)+'/0','Bab berikutnya','textlink'):link('progres','Progres','textlink')):''}</div>`;
    if(glossary)for(const el of main.querySelectorAll('article p,article li')){
      if(!el.querySelector('a,button,li'))el.innerHTML=glossary.annotateTermsHtml(el.innerHTML)
        .replace(/\bXAU\/USD\b/,'<button class="acd-term-btn" data-glossary-term="xau">XAU/USD</button>');
    }
    const first=$('article p')||$('article h2')||$('article');
    first.insertAdjacentHTML(first===$('article')?'beforeend':'afterend',illustration(c.n,part));
    main.querySelectorAll('[data-sim]').forEach(simulate);
    const back=part?'bab/'+c.n+'/'+(part-1):c.n>1?'bab/'+(c.n-1)+'/'+(book[c.n-2].parts.length-1):null;
    nav.classList.add('reader-pair');
    nav.innerHTML='<div>'+ib('toc','Daftar isi','list')+ib('note','Catatan','note',!!t.notes?.[part])+'</div>'+
      (back?link(back,'Sebelumnya','action plain'):'<button class="action plain" disabled>Sebelumnya</button>')+
      btn(returnQuiz?'returnQuiz':review?'retry':'nextPart',(returnQuiz?'Kembali ke soal':review?'Ulangi kuis':last?'Lanjut praktik':'Berikutnya'));
    if(returnQuiz)return;
    t.part=part;t.positions||={};t.seen=[...new Set([...(t.seen||[]),part])];
    remember(c,p);
    position(t.positions,part);
  }
  const exercises={
    38:['Harga masuk POI saat M5 berjalan lalu meninggalkan zona. Apakah kontak sudah terbukti?','Tunggu candle tertutup. Bandingkan high dan low lengkap dengan batas POI. Kontak saja belum mengizinkan entry.'],
    40:['Untuk SELL, harga melewati swing high internal lalu close kembali di bawahnya. Bukti apa yang masih diperlukan?','Periksa batas jauh POI dan urutan kontak. Sweep hanya konteks. Cari MSS dan Displacement M5 yang sah.'],
    41:['Dua LH sudah terlihat. Hanya LH pertama yang menghasilkan LL terkonfirmasi. Mana garis pemicu BUY?','Pilih LH pertama yang menghasilkan LL. Bekukan garis sebelum candle penembus muncul.'],
    43:['Candle M5 pertama menyentuh POI dan menutup melewati garis pemicu. Apakah urutannya cukup?','Belum. Kontak harus terbukti pada candle tertutup lebih dulu. Periksa MSS dan Displacement sesudahnya.']
  };
  const stages={13:1,17:1,18:2,20:1,21:1,22:1,23:2,26:1,29:2,33:1,34:1,35:1,37:3,39:1,46:5,54:1,55:2,56:1,63:3};
  function task(c){
    if(c.practice)return c.practice;
    const [q,a]=exercises[c.n];
    return '## Uji keputusan M5\n'+q+'\n<details>\n<summary>Cocokkan alasanmu</summary>\n'+a+'\n</details>';
  }
  const chartRows=[[2453,2454,2451,2452],[2452,2458,2451,2457],[2457,2459,2455,2456],[2456,2457,2450,2451],[2451,2453,2449,2452]];
  const windowKeys=['0,1|2,2','none','0,2|2,1'];
  const chartReasons=['High J 2.454 di bawah low L 2.455. FVG BUY terbentuk pukul 15.45.','High M 2.457 melewati low K 2.451. Kedua rentang bertumpang tindih.','High N 2.453 di bawah low L 2.455. FVG SELL terbentuk pukul 16.15.'];
  function visual(t){
    const v=t.visual||={answers:[],pins:[],style:variant};
    const i=v.answers.length;
    if(i===3)return `<h2>Hasil chart · ${v.answers.filter(a=>a.ok).length}/3</h2>${v.answers.map((a,k)=>'<p class="'+(a.ok?'good':'bad')+'">'+(a.ok?'Tepat':'Periksa lagi')+' · '+chartReasons[k]+'</p>').join('')}`;
    const rows=chartRows.slice(i,i+3),letters='JKLMN'.slice(i,i+3).split('');
    const hint=v.style==='guided'?'<p class="advice">Bandingkan wick candle pertama dan ketiga. Perhatikan arah candle tengah.</p>':'';
    const names=rows.flatMap((r,j)=>[1,2].map(k=>`<option value="${j},${k}">${letters[j]} · ${k===1?'High':'Low'} ${r[k].toLocaleString('id-ID')}</option>`));
    return `<span class="k">XAU/USD · M15 · ${i+1}/3</span><h1>Temukan batas FVG</h1>
      <p>Ketuk dua ujung wick atau pilih tanpa celah.</p>${candles(rows,letters,v.pins,[],true)}
      <p aria-live="polite">${v.pins.map(([j,k])=>letters[j]+(k===1?' High ':' Low ')+rows[j][k].toLocaleString('id-ID')).join(' → ')||'Belum ada titik'}</p>
      <div class="flex"><select aria-label="Pilih harga">${names}</select>${btn('addPin','Tambah','plain')}</div>
      <div class="flex">${btn('undo','Urungkan','plain')}${btn('noGap','Tanpa celah','action')}</div>${hint}
      ${i&&v.style!=='blind'?'<small>Jendela sebelumnya · '+(v.answers[i-1].ok?'Tepat. ':'Periksa lagi. ')+chartReasons[i-1]+'</small>':''}`;
  }
  function practice(c,t){
    frame('Praktik','isi/'+c.n,tier(c),ib('note','Catatan','note'));
    const withChart=c.n===30&&(!t.practiced||t.redo)&&!t.revealed;
    const challenge=withChart?visual(t):'';
    if(withChart&&t.visual.answers.length<3){
      main.innerHTML=challenge;
      nav.innerHTML=btn('checkPins','Kunci pilihan'+icon('arrow'),'action primary',t.visual.pins.length===2?'':'disabled');
      return;
    }
    const sections=task(c).split(/(?=<details>)/);
    const split=(stages[c.n]||0)+1;
    const revealed=t.revealed||t.practiced&&!t.redo;
    main.innerHTML=`${challenge}<article>${md(sections.slice(0,split).join(''))}</article>
      <label>Jawaban dan alasanmu<textarea id="draft" placeholder="Tulis bukti dari contoh di atas…" ${revealed?'readonly':''}>${esc(t.draft??t.note??'')}</textarea></label>
      ${revealed?`<section id="checklist"><h2>Bandingkan pekerjaanmu</h2><article>${md(sections.slice(split).join(''))}</article>
        <label>Nilai mandiri · persentase bukti yang benar<input id="grade" inputmode="numeric" type="number" min="0" max="100" placeholder="0–100" value="${Number.isInteger(t.grade)?t.grade:''}"></label>
        <small>Contoh 4 dari 5 = 80%. Di bawah 80%, ulangi bagian yang terlewat.</small>
        ${btn('redo','Kerjakan ulang','textlink')}</section>`:'<small>Simpan keputusanmu sebelum melihat pembahasan.</small>'}
      ${t.attempts?.length?'<details><summary>Riwayat praktik</summary>'+t.attempts.filter(Boolean).map(a=>'<p>'+esc(a.draft||'')+'</p><small>'+esc(gradeLine(a))+'</small>').join('')+'</details>':''}
      ${c.lab?item(labLink(c.lab,c),icon('chart'),'Latihan chart tambahan',skills[c.lab]):''}`;
    nav.innerHTML=ib('toc','Daftar isi','list')+(revealed?btn('grade','Selesai praktik'+icon('arrow')):btn('lock','Kunci jawaban'+icon('check')));
    if(revealed&&t.revealed&&!t.practiced&&$('#checklist details'))$('#checklist details').open=true;
    position(t,'exercise');
  }
  function quiz(c,t){
    frame('Kuis','isi/'+c.n,tier(c),ib('toc','Daftar isi','list'));
    t.quizActive=true;
    const q=c.questions.find(q=>q.id===t.reviewing)||c.questions.find(q=>!t.answers[q.id])||c.questions[4];
    const selected=t.answers[q.id],locked=!!selected,correct=q.answer===selected;
    const end=Object.keys(t.answers).length===5;
    t.question=q.id;
    const steps=c.questions.map(a=>'<i class="'+(a.id===q.id?'here':!t.answers[a.id]?'':t.answers[a.id]===a.answer?'ok':'miss')+'"></i>').join('');
    main.innerHTML=`<b>Soal ${q.id} dari 5</b><div class="steps">${steps}</div>
      ${md(q.before)}<h1>${inline(q.prompt)}</h1>
      ${q.options.map(({key,v})=>`<label class="option ${locked?key===q.answer?'good':key===selected?'bad':'':''}">
        <b>${key}</b><span>${inline(v)}</span><input type="radio" name="answer" value="${key}" ${locked?'disabled':''} ${(selected||t.choice)===key?'checked':''}></label>`).join('')}
      ${locked?`<section id="reason" class="panel" role="status"><strong class="${correct?'good':'bad'}">${correct?'Jawaban tepat':'Jawabanmu '+esc(selected)+' · yang tepat '+q.answer}</strong>
        ${md(q.reason)}${link('bab/'+c.n+'/'+q.part+'/soal','Baca bagian '+(q.part+1)+' · '+esc(c.parts[q.part].label),'textlink')}</section>`:''}`;
    nav.innerHTML=locked?btn('nextQuestion',(end?'Lihat hasil':'Soal berikutnya')+icon('arrow')):btn('answer','Periksa jawaban','action primary',t.choice?'':'disabled');
  }
  function finishQuiz(c,t){
    if(!t.quizActive)return;
    t.quizActive=false;
    t.score=c.questions.filter(q=>t.answers[q.id]===q.answer).length;
    t.best=Math.max(t.best??-1,t.score);
    t.history.push({at:Date.now(),score:t.score,answers:{...t.answers}});
    if(t.score<4&&!passed(t))t.pendingReview=c.questions.find(q=>t.answers[q.id]!==q.answer).part;
    save();go('selesai/'+c.n,true);
  }


  const gradeLine=t=>t.grade!=null?t.grade+'% · mandiri':t.practiced?'Tercatat':'Belum dinilai';
  function result(c,t){
    frame('Hasil bab','isi/'+c.n,tier(c));
    const ok=complete(t),all=count(group(c.level))===group(c.level).length;
    const following=group(c.level).find(x=>x.n>c.n&&!done(x))||group(c.level).find(x=>!done(x));
    const [path,cta]=ok?all?['lulus/'+(c.level+1),'Lihat hasil level']:
      [next(following,get(following.n))[0],'Lanjut ke '+label(following)]:next(c,t);
    const previous=t.history.at(-1);
    const failed=t.score!=null&&!passed(t)&&t.pendingReview==null;
    const review=failed?c.questions.find(q=>t.answers[q.id]!==q.answer)?.part??0:null;
    main.innerHTML=`<section class="finish">${icon(ok?'award':'book')}<h1>${label(c)} ${ok?'selesai':passed(t)?'· Kuis lulus':'· Ayo tinjau lagi'}</h1>
      <p>${esc(c.title)}</p><strong class="large">${previous?previous.score+'/5':'—'}</strong>
      <small>Kuis terakhir · Lulus 4/5${t.best>=0?' · Terbaik '+t.best+'/5':''}</small></section>
      <div class="panel"><p>Materi · ${t.read?'Sudah dibaca':'Belum selesai'}</p><p>Praktik · ${gradeLine(t)}</p>
      ${t.visual?.answers?.length===3?'<p>Chart · '+t.visual.answers.filter(x=>x.ok).length+'/3 tepat</p>':''}</div>
      ${t.grade<80?mentor('Perlu latihan','Coba lagi praktik ini dan periksa bukti yang tadi terlewat.'):''}
      ${previous?`<h2>Pembahasan kuis</h2>${c.questions.map(q=>`<details><summary class="${q.answer===previous.answers?.[q.id]?'good':'bad'}">Soal ${q.id} · ${q.answer===previous.answers?.[q.id]?'Benar':'Tinjau lagi'}</summary>
        ${md(q.prompt)}<p>Jawabanmu · ${esc(previous.answers?.[q.id]||'—')}</p>${md(q.reason)}
        ${link('bab/'+c.n+'/'+q.part,esc(c.parts[q.part].label),'textlink')}</details>`).join('')}
        <article>${md(c.closing)}</article>${c.n===70?mentor('Berlanjut ke Level 10','Seri dasar 70 bab berakhir di sini. Bab 71–78 melanjutkan pendalaman hingga sistem profesional.'):''}`:''}
      ${btn('replay','Latih di Backtest','action')}
      ${item('latihan/'+c.n,icon('chart'),'Tinjau praktik')+item('bab/'+c.n+'/0',icon('book'),'Baca dari awal')}
      ${t.quizActive?link('kuis/'+c.n,'Lanjutkan kuis','textlink'):previous?btn('retry','Ulangi kuis','textlink'):''}`;
    nav.innerHTML=failed?btn('review:'+review,'Ulangi bagian '+(review+1)):link(path,cta+icon('arrow'));
  }
  function passedLevel(i,final=false){
    const list=final?book:group(i),total=count(list),doneAll=total===list.length;
    const after=i<9?i+1:levels.findIndex((_,j)=>group(j).some(c=>!done(c)));
    frame(final?'Hasil akhir':'Hasil level',final?'progres':'level/'+(i+1));
    const avg=list.reduce((s,c)=>s+Math.max(0,get(c.n).best||0),0);
    main.innerHTML=`<section class="finish">${icon('award')}<span class="k">Amy FX Academy</span>
      <h1>${final?'Academy':'Level '+(i+1)} ${doneAll?'selesai':'masih berjalan'}</h1>
      <p>${final?'10 level · 78 bab':levels[i]}</p>
      <div class="panel"><b>${total} dari ${list.length} bab selesai</b>${bar(total,list.length)}
      ${doneAll?'<p>Rata-rata kuis terbaik · '+percent(avg,list.length*5)+'</p>':''}</div></section>
      ${mentor(doneAll?'Refleksi':'Langkah berikutnya',doneAll?'Coba jelaskan satu keputusan yang berubah setelah latihan ini. Bukti apa yang membuatmu berubah pikiran?':'Selesaikan materi, praktik dan kuis dari bab yang tersisa.')}
      ${list.filter(c=>!done(c)||get(c.n).grade<80||get(c.n).best<5).map(c=>row(c)).join('')}
      ${doneAll&&after>=0&&!final?item('level/'+(after+1),icon('path'),'Level '+(after+1),levels[after]):''}
      ${item('progres',icon('bars'),'Statistik belajar')}`;
    nav.innerHTML=!doneAll?link('jalur','Kembali ke jalur'):final?link('praktik','Lanjut latihan mandiri'):
      after<0?link('tamat','Lihat hasil akhir'):link('level/'+(after+1),'Buka Level '+(after+1)+icon('arrow'));
  }
  const metrics=id=>stats[id]?.total?percent(stats[id].right,stats[id].total)+' · '+Number(stats[id].total)+' soal':'Belum dicoba';
  function weakest(){
    return Object.keys(skills).filter(k=>stats[k]?.debt>0).sort((a,b)=>stats[b].debt-stats[a].debt)[0];
  }
  function hub(){
    frame('Praktik');
    const c=activeChapter(),id=weakest()||c.lab,styles=['guided','solo','blind'];
    const target=variant==='blind'?'blind':id;
    const start=target?'<a class="action primary" href="'+labLink(target,c)+'">Mulai latihan '+icon('arrow')+'</a>':link('latihan/'+c.n,'Latihan '+label(c));
    main.innerHTML=`${segments(['Terbimbing','Mandiri','Blind'],styles.indexOf(variant),'style')}
      <section class="hero"><span class="k">${weakest()&&target===id?'Perlu diulang':'Rekomendasi'}</span>
      <h1>${esc(skills[target]||c.title)}</h1>
      <p>${variant==='blind'?'Kunci setiap keputusan. Pembahasan terbuka di akhir.':variant==='solo'?'Tentukan jawaban sendiri, lalu periksa alasannya.':target?'Ikuti petunjuk chart dan periksa setiap langkah.':esc(c.goal)}</p>${start}</section>
      ${Object.hasOwn(skills,session.mode)&&!session.finished?item(labLink(session.mode,book[session.from-1]||c,session.style),icon('time'),'Lanjutkan sesi',skills[session.mode]):''}
      ${item('latihan/'+c.n,icon('book'),'Praktik '+label(c),esc(c.title))}
      ${item('!replay',icon('replay'),'Latih di Backtest','Replay XAU/USD · Sesi terpisah')}
      <h2>Latihan chart</h2><small>Simulasi offline · Setiap kesalahan perlu dua jawaban benar untuk diperbaiki.</small>
      ${Object.entries(skills).map(([key,name])=>item(labLink(key,book[references[key]-1]),icon('chart'),name,metrics(key))).join('')}
      ${item('../trading-practice/guided-practice.html',icon('layers'),'100 studi kasus','Praktik terpandu')}`;
  }
  function progress(){
    frame('Progres belajar');
    const total=count(),read=book.filter(c=>get(c.n).read).length,quiz=book.filter(c=>passed(get(c.n))).length;
    const tests=book.map(c=>get(c.n)).filter(t=>t.best>=0),practices=book.map(c=>get(c.n)).filter(t=>t.grade!=null);
    const average=(a,b)=>b?Math.round(a*100/b):null;
    const chart=ids=>average(...['right','total'].map(key=>ids.reduce((v,id)=>v+Number(stats[id]?.[key]||0),0)));
    const values=[average(tests.reduce((s,t)=>s+t.best,0),tests.length*5),chart(['tap','structure','zone','hunt','fib']),
      average(practices.reduce((s,t)=>s+t.grade,0),practices.length*100),chart(['blind','replay','manage'])];
    const weak=weakest(),redo=book.find(c=>get(c.n).pendingReview!=null||get(c.n).grade<80);
    const ready=values.every(x=>x!==null)&&values[2]>=80;
    const index=values.reduce((s,x,k)=>s+x*[.2,.25,.35,.2][k],0);
    main.innerHTML=`<section class="hero"><span class="k">Kurikulum</span><div class="large">${total}<small style="display:inline"> / 78 bab selesai</small></div>
      ${bar(total,78)}<small>${read} dibaca · ${quiz} kuis lulus · ${book.filter(c=>get(c.n).practiced).length} praktik</small>
      ${total===78?link('tamat','Hasil akhir'):''}</section>
      ${weak?item(labLink(weak,book[references[weak]-1]),icon('focus'),'Perkuat '+skills[weak],Number(stats[weak].debt)+' koreksi tersisa'):redo?row(redo):!total?mentor('Mulai dari satu bab','Baca materinya, coba praktik, lalu jawab lima soal. Nilai akan muncul setelah ada hasil.'):''}
      <h2>Pemahaman</h2><div class="panel">${['Teori · kuis terbaik','Visual · chart','Praktik · nilai mandiri','Keputusan · simulasi'].map((name,k)=>`<div class="flex"><span>${name}</span><b>${values[k]==null?'Belum dinilai':values[k]+'%'}</b></div>${bar(values[k]||0,100)}`).join('')}
      <b>Indeks belajar · ${ready?Math.round(index)+'%':'Belum dinilai'}</b>
      <small>Bobot 20% teori, 25% visual, 35% praktik dan 20% keputusan. Hanya hasil yang tersedia dihitung per kategori. Indeks membutuhkan empat kategori dan rata-rata praktik minimal 80%.</small></div>
      <details><summary>Rincian keterampilan</summary>${Object.keys(skills).map(id=>item(labLink(id,book[references[id]-1]),icon('chart'),skills[id],metrics(id))).join('')}</details>
      <details><summary>Riwayat kuis · ${tests.length} bab</summary>${book.filter(c=>get(c.n).history?.length).map(c=>item('selesai/'+c.n,num(c.n,done(c)),esc(c.title),get(c.n).history.map(a=>a.score+'/5').join(' → '))).join('')||'Belum ada kuis selesai.'}</details>
      ${item('!saved',icon('note'),'Catatan dan penanda')+item('jalur',icon('path'),'Progres per level')}
      ${item('../index.html?legacy=1',icon('book'),'Arsip dan progres lama')}`;
  }


  function settings(){
    const name=window.AmyFXTheme?.preference;
    sheet('Tampilan baca',`<h3>Ukuran huruf</h3>${segments(['16','17','18','19'],(data.font||17)-16,'font')}
      <h3>Jarak baris</h3>${segments(['Rapat','Normal','Lega'],data.leading??1,'leading')}
      <article>Amati candle yang sudah ditutup. Apa yang berubah?</article>
      <h3>Tema aplikasi</h3>${segments(['Gelap','Terang','Sistem'],['dark','light','system'].indexOf(name),'theme')}`);
  }
  function typography(){
    document.documentElement.style.setProperty('--fs',([16,17,18,19].includes(data.font)?data.font:17)+'px');
    document.documentElement.style.setProperty('--lh',[1.55,1.79,2][data.leading]||1.79);
  }
  function search(isTerm){
    sheet(isTerm?'Glosarium':'Cari di 78 bab','<input type="search" aria-label="Kata kunci" placeholder="'+(isTerm?'Istilah teknis':'Nomor bab, judul atau topik')+'"><div id="found"></div>');
    const input=$('dialog input');
    input.oninput=()=>{
      const q=input.value.trim().toLowerCase(),hit=text=>text.toLowerCase().includes(q);
      const rows=isTerm?terms.filter(t=>hit(t.term+' '+t.fullName)).map(t=>item('!term:'+t.id,icon('book'),esc(t.term),esc(t.fullName))):
        book.filter(c=>hit(label(c))||hit(c.title)||hit(levels[c.level])||c.n===+q||c.parts.some(p=>hit(p.label))).map(c=>row(c,true));
      $('#found').innerHTML=rows.join('')||'<p class="empty">Belum ada hasil. Coba kata lain.</p>';
    };
    input.oninput();input.focus();
  }
  function savedItems(){
    const entries=book.filter(c=>saved(get(c.n))).map(c=>{
      const t=get(c.n);
      return '<h3>'+label(c)+' · '+esc(c.title)+'</h3>'+
        (t.note||t.mark?item('bab/'+c.n,icon('mark'),'Penanda dan catatan bab',esc(t.note||'')):'')+
        c.parts.filter(p=>t.marks?.[p.i]||t.notes?.[p.i]).map(p=>item('bab/'+c.n+'/'+p.i,icon(t.marks?.[p.i]?'mark':'note'),esc(p.label),esc(t.notes?.[p.i]||''))).join('');
    });
    sheet('Tersimpan',entries.join('')||'<p class="empty">Gunakan ikon penanda atau catatan saat membaca. Semuanya akan muncul di sini.</p>');
  }
  function showTerm(id){
    const term=terms.find(x=>x.id===id);
    if(!term)return;
    sheet(term.term,`<h3>${esc(term.fullName)}</h3><article><p>${esc(term.simple)}</p></article>
      <div class="advice">${esc(term.example)}</div>${btn('close','Kembali')}${btn('glossary','Semua istilah','textlink')}`);
  }
  function replaySheet(c){
    const other=replay.chapter&&+replay.chapter!==c.n&&book[replay.chapter-1]&&!replay.result;
    sheet('Latih di Backtest',`<span class="k">${tier(c)}</span><h3>${esc(c.title)}</h3><p>${esc(c.goal)}</p>
      <p>Amati H4 dan H1, tandai POI M15 lalu periksa M5. Kunci alasanmu sebelum membuka pembanding Mapping Replay.</p>
      <small>Sesi latihan terpisah. Saldo, posisi, gambar, Jurnal dan Mapping Live tidak berubah. Data historis dibaca dari perangkat.</small>
      ${other?'<a class="action" href="replay.html?bab='+Number(replay.chapter)+'">Lanjut sesi Bab '+pad(+replay.chapter)+'</a>':''}
      <a class="action primary" href="replay.html?bab=${c.n}">Buka Backtest ${label(c)}${icon('arrow')}</a>
      ${btn('close','Nanti','textlink')}`);
  }
  function action(act,element){
    const [key,arg]=act.split(':'),i=Number(arg),c=current||activeChapter(),t=get(c.n);
    switch(key){
      case 'close':save();closeSheet();break;
      case 'search':search(false);break;
      case 'glossary':search(true);break;
      case 'term':showTerm(arg);break;
      case 'settings':settings();break;
      case 'font':case 'leading':case 'theme':
        if(key==='theme')window.AmyFXTheme?.set(['dark','light','system'][i]);
        else data[key]=key==='font'?16+i:i;
        typography();save();settings();break;
      case 'menu':
        sheet('Academy',item('belajar',icon('book'),'Belajar')+item('jalur',icon('path'),'Jalur belajar')+
          item('!search',icon('search'),'Cari bab')+item('!saved',icon('mark'),'Tersimpan')+
          item('!glossary',icon('list'),'Glosarium')+item('!settings',icon('layers'),'Tampilan baca')+
          item('../index.html?view=cheatsheet',icon('note'),'Cheat sheet')+
          item('../index.html?legacy=1',icon('book'),'Arsip dan progres lama','Advanced ICT dan Fundamental Makro'));break;
      case 'saved':savedItems();break;
      case 'replay':replaySheet(c);break;
      case 'toc':
        sheet(label(c),c.parts.map(p=>item('bab/'+c.n+'/'+p.i,num(p.i+1,t.seen?.includes(p.i)),esc(p.label),'',kind==='bab'&&p.i===part)).join('')+
          item('latihan/'+c.n,icon('chart'),'Praktik')+item('kuis/'+c.n,icon('check'),'Kuis')+item('level/'+(c.level+1),icon('path'),'Daftar bab'));break;
      case 'mark':
        t.marks||={};t.marks[part]=!(t.marks[part]||part===0&&t.mark);
        if(part===0)t.mark=false;
        element.classList.toggle('gold',t.marks[part]);
        element.setAttribute('aria-label',t.marks[part]?'Hapus penanda':'Tandai bagian');save();break;
      case 'note':
        sheet('Catatan '+label(c),`${kind==='bab'?'<label>Bagian '+(part+1)+'<textarea id="partNote">'+esc(t.notes?.[part]||'')+'</textarea></label>':''}
          <label>Seluruh bab<textarea id="chapterNote">${esc(t.note||'')}</textarea></label>${btn('close','Selesai')}`);break;
      case 'expand':sheet('Grafik latihan','<div class="scroll">'+element.closest('figure').querySelector('svg.candle').outerHTML+'</div>',true);break;
      case 'table':sheet('Tabel materi',element.previousElementSibling.outerHTML,true);break;
      case 'style':variant=['guided','solo','blind'][i];hub();break;
      case 'filter':filter=i;level(+location.hash.split('/')[1]-1);break;
      case 'returnQuiz':go('kuis/'+c.n,true);break;
      case 'nextPart':
        if(part<c.parts.length-1)go('bab/'+c.n+'/'+(part+1),true);
        else{t.read=true;go('latihan/'+c.n)}break;
      case 'addPin':case 'undo':case 'pin':{
        const v=t.visual;
        if(key==='undo')v.pins.pop();
        else{
          const pin=(arg||$('main select').value).split(',').map(Number);
          if(v.pins.length===2)v.pins=[];
          if(!v.pins.some(p=>p.join()===pin.join()))v.pins.push(pin);
        }
        save();practice(c,t);break;
      }
      case 'noGap':case 'checkPins':{
        const v=t.visual,pick=key==='noGap'?'none':v.pins.map(p=>p.join()).sort().join('|');
        v.answers.push({pick,ok:pick===windowKeys[v.answers.length]});v.pins=[];save();render();break;
      }
      case 'lock':
        t.draft=$('#draft').value;
        if(!t.draft.trim()){$('#draft').focus();return}
        t.revealed=true;render();$('#checklist').scrollIntoView();break;
      case 'redo':
        (t.attempts||=[]).push({draft:t.draft,grade:t.grade,visual:t.visual,at:Date.now()});
        delete t.grade;delete t.visual;t.revealed=false;t.redo=true;t.draft='';render();break;
      case 'grade':{
        const input=$('#grade');
        if(input.value===''||!input.checkValidity()){input.required=true;input.reportValidity();return}
        t.grade=input.valueAsNumber;t.practiced=true;t.redo=false;t.revealed=true;
        go((t.score!=null?'selesai/':'kuis/')+c.n);break;
      }
      case 'answer':
        if(!t.choice||t.answers[t.question])break;
        t.answers[t.question]=t.choice;delete t.choice;t.reviewing=t.question;
        save();quiz(c,t);$('#reason').scrollIntoView({block:'nearest'});break;
      case 'nextQuestion':
        delete t.reviewing;
        if(Object.keys(t.answers).length===5)finishQuiz(c,t);
        else{save();quiz(c,t);scrollTo(0,0)}break;
      case 'review':
        t.pendingReview=i;go('bab/'+c.n+'/'+i);break;
      case 'retry':
        t.answers={};t.quizActive=true;delete t.score;delete t.reviewing;delete t.choice;delete t.pendingReview;
        go('kuis/'+c.n,true);break;
    }
  }
  function render(){
    persist();persist=()=>{};clearTimeout(scrollTimer);extras();
    const [route,id,section,context]=location.hash.slice(1).split('/');
    if(kind!==route)filter=0;
    kind=route;current=['bab','isi','latihan','kuis','selesai'].includes(route)?book[+id-1]:null;returnQuiz=context==='soal';
    scrollTo(0,0);main.classList.remove('in');
    if(kind==='jalur')roadmap();
    else if(kind==='level'&&levels[+id-1])level(+id-1);
    else if(kind==='praktik')hub();
    else if(kind==='progres')progress();
    else if(kind==='lulus'&&levels[+id-1])passedLevel(+id-1);
    else if(kind==='tamat')passedLevel(9,true);
    else if(current&&['bab','isi','latihan','kuis','selesai'].includes(kind)){
      const c=current,t=data.chapters[c.n]||={answers:{},history:[],best:-1};
      if(!returnQuiz&&kind!=='isi'){data.last=c.n;data.at=t.at=Date.now();t.visited=true;t.title=c.title}
      if(kind==='isi')contents(c,t);
      if(kind==='bab')reader(c,t,section);
      if(kind==='latihan')practice(c,t);
      if(kind==='kuis'&&t.score!=null&&!t.quizActive){kind='selesai';history.replaceState({},'','#selesai/'+c.n)}
      if(kind==='kuis')quiz(c,t);
      if(kind==='selesai')result(c,t);
    }else{kind='belajar';home()}
    main.querySelectorAll('article .scroll').forEach(el=>el.insertAdjacentHTML('afterend',btn('table',icon('expand')+' Perbesar tabel','textlink')));
    main.focus({preventScroll:true});main.classList.add('in');save();
  }
  try{AmyCourse.open(window.academyChapters)}
  catch{
    main.innerHTML='<h1>Materi belum tersedia</h1><p>Paket bab belum lengkap. Progres tetap tersimpan.</p><button class="action primary">Coba lagi</button><a class="plain" href="../index.html?legacy=1">Buka arsip</a>';
    $('main button').onclick=()=>location.reload();return;
  }
  try{snapshot=localStorage.getItem(Store.study);data=Store.load(localStorage)}
  catch{readOnly=true;data={last:1,chapters:{}};message('Data belum bisa dibaca. Mode sementara aktif agar data lama tetap aman.')}
  history.scrollRestoration='manual';
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a,[data-point]');
    if(!el){if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)closeSheet();return}
    if(el.getAttribute('href')?.startsWith('#')){e.preventDefault();go(el.hash.slice(1));return}
    if(el.dataset.glossaryTerm)showTerm(el.dataset.glossaryTerm);
    else if(el.dataset.point)action('pin:'+el.dataset.point,el);
    else if(el.dataset.do)action(el.dataset.do,el);
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.dataset.sim){simulate(el);return}
    if(!current)return;
    const t=get(current.n);
    if(el.id==='chapterNote')t.note=el.value;
    else if(el.id==='partNote'){(t.notes||={})[part]=el.value;$('nav [data-do="note"]').classList.toggle('gold',!!el.value)}
    else if(el.id==='draft')t.draft=el.value;
    else if(el.name==='answer'){t.choice=el.value;$('[data-do="answer"]').disabled=false}
    else return;
    later();
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
  addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{persist();save()},350)},{passive:true});
  addEventListener('popstate',()=>{
    if(dialog.open){dialog.close();save();return}
    if(!history.state?.sheet)render();
  });
  addEventListener('pagehide',flush);
  addEventListener('pageshow',e=>{if(e.persisted){if(dialog.open)dialog.close();render()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  typography();render();
})();
