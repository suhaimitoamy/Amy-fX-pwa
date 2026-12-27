(function(root){
  'use strict';
  const groups={
    'Garis':{trend:'Garis tren',ray:'Ray',extended:'Garis panjang',horizontal:'Garis horizontal',horizontalRay:'Sinar horizontal',vertical:'Garis vertikal',cross:'Garis silang',arrow:'Panah'},
    'Kanal':{parallelChannel:'Kanal paralel',regression:'Kanal regresi',flat:'Kanal datar'},
    'Fibonacci':{fibonacci:'Fib Retracement',fibExtension:'Fib Extension',fibChannel:'Fib Channel',fibTime:'Fib Time Zone'},
    'Bentuk':{rectangle:'Persegi panjang',rotated:'Kotak miring',triangle:'Segitiga',circle:'Lingkaran',ellipse:'Elips',polyline:'Polyline',path:'Kuas',highlighter:'Stabilo'},
    'Proyeksi':{longPosition:'Long Position',shortPosition:'Short Position',forecast:'Proyeksi'},
    'Ukur':{measure:'Penggaris',priceRange:'Rentang harga',dateRange:'Rentang waktu',datePriceRange:'Waktu dan harga'},
    'Anotasi':{text:'Teks',note:'Catatan',priceNote:'Label harga',callout:'Keterangan',entry:'Entry',stop:'Stop loss',target:'Take profit'},
    'Template ICT':{ob:'Order Block',fvg:'Fair Value Gap',liquidity:'Liquidity',ote:'OTE',premium:'Premium',discount:'Discount'}
  };
  const names=Object.assign({},...Object.values(groups));
  const paths={
    trend:'M6 18 18 6M3 19a2 2 0 1 0 4 0 2 2 0 0 0-4 0m14-14a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
    horizontal:'M2 12h20',horizontalRay:'M6 12h16M2 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    vertical:'M12 2v20',cross:'M2 12h20M12 2v20',arrow:'M3 21 21 3m-9 0h9v9',
    rectangle:'M3 5h18v14H3z',triangle:'M2 20 11 4 22 20Z',rotated:'M2 9 16 3 21 15 7 21Z',
    fibonacci:'M2 4h20M6 9h16M2 14h20M8 19h14',fibTime:'M3 3v18M6 3v18M11 3v18M20 3v18',
    parallelChannel:'M2 14 19 3M5 21 22 10',priceRange:'M12 3v18m-4-4 4 4 4-4M8 7l4-4 4 4M3 3h18M3 21h18',
    longPosition:'M3 4h18v16H3zM3 15h18',shortPosition:'M3 4h18v16H3zM3 9h18',
    circle:'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0',ellipse:'M2 12a10 6 0 1 0 20 0 10 6 0 0 0-20 0',
    text:'M5 7V4h14v3M12 4v16M8 20h8',note:'M3 4h18v13H9l-6 4zM7 9h10M7 12h6',path:'M2 18Q15-8 10 11T22 7',
    polyline:'M2 17l7-7 5 5 8-12'
  };
  function mount(api){
    const {chart:c,id,svg,button,icon,panes,close,open,read,save,stage,risk,getSessionStats,toast}=api;
    const q=s=>stage.querySelector(s);
    const draw=panes.draw,tree=panes.tree,edit=panes.editor;
    const float=q('.rs-tools'),dock=q('.rs-favorites');
    const name=k=>names[k]||'';
    const shape=k=>['longPosition','shortPosition'].includes(k)?
      `<svg viewBox="0 0 24 24"><path fill="${k==='longPosition'?'#32bf9e':'#eb6972'}" stroke="none" d="M2 3h20v10H2Z"/><path fill="${k==='longPosition'?'#eb6972':'#32bf9e'}" stroke="none" d="M2 13h20v8H2Z"/><path stroke-dasharray="2 3" d="M0 13h24"/></svg>`:svg('pencil',paths[k]||paths[/^fib/.test(k)?'fibonacci':['ob','premium','discount','fvg','ote'].includes(k)?'rectangle':['flat','regression'].includes(k)?'parallelChannel':k==='liquidity'?'horizontalRay':'']);
    let favorites=read('favorites',['trend','rectangle','fibonacci','longPosition','shortPosition','horizontalRay','horizontal','text']);
    let recent=read('recent',[]),tab='Favorit',editing=false;
    const grip='<button type="button" data-move aria-label="Geser toolbar">'+svg('grab')+'</button>';
    draw.innerHTML=`<input type="search" placeholder="Cari alat" aria-label="Cari alat">
      <div class="rs-tabs">${['Favorit','Semua','Terakhir'].map(k=>button(k,k)).join('')}</div>
      <div id="rsList"></div>
      <label>${svg('magnet')} Magnet<select id="rsMagnet"><option value="off">Mati</option><option value="weak">Lemah</option><option value="strong">Kuat</option></select></label>
      <details><summary>Preferensi gambar</summary>
      <label>Toolbar favorit<input type="checkbox" id="rsDock"></label>
      <label>Tetap menggambar<input type="checkbox" id="rsStay"></label>
      <label>Bidik di atas jari<input type="checkbox" id="rsAim"></label>
      <label>Getaran ringan<input type="checkbox" id="rsHaptic"></label>
      <label>Kunci semua<input type="checkbox" id="rsLock"></label>
      <label>Sembunyikan semua<input type="checkbox" id="rsHide"></label></details>
      <div class="rs-pills">${button('arrange','Urutkan favorit')}${button('tree','Daftar objek')}${button('redo','Redo')}</div>`;
    const list=id('rsList'),search=draw.querySelector('input');
    const tool=(k,isDock=false)=>`<button type="button" data-tool="${k}" aria-label="${name(k)}">${shape(k)}${isDock?'':name(k)}</button>`;
    function render(){
      const query=search.value.toLowerCase().trim();
      for(const b of draw.querySelectorAll('.rs-tabs button'))b.classList.toggle('rs-on',!query&&b.dataset.r===tab);
      const order=query||tab==='Semua'?Object.entries(groups).map(([title,items])=>[title,Object.keys(items)]):[['',tab==='Favorit'?favorites:recent]];
      list.innerHTML=order.map(([title,keys])=>{
        const rows=keys.filter(k=>names[k]&&(name(k)+' '+k+' '+title).toLowerCase().includes(query)).map(k=>
          `<div>${tool(k)}${editing&&!query&&tab==='Favorit'?`<button data-up="${k}" aria-label="Naik">↑</button><button data-down="${k}" aria-label="Turun">↓</button>`:''}
            <button data-star="${k}" aria-label="Favorit ${name(k)}" aria-pressed="${favorites.includes(k)}">${svg('star')}</button></div>`).join('');
        return (title&&rows?'<h3>'+title+'</h3>':'')+rows;
      }).join('')||'<p>Belum ada alat.</p>';
      dock.innerHTML=grip+favorites.filter(name).map(k=>tool(k,true)).join('');
      dock.hidden=!id('rsDock').checked||!favorites.length||!!c.selectedId;
    }
    function activate(k) {
      recent=[k,...recent.filter(x=>x!==k)].slice(0,12);save('recent',recent);
      api.cancelTap();close();
      if(c.drawingsHidden){c.setDrawingsHidden(false);save('rsHide',false);}
      c.setTool(k);
    }
    search.oninput=render;
    dock.onclick=e=>{const k=e.target.closest('[data-tool]')?.dataset.tool;if(k)activate(k);};
    draw.onclick=e=>{
      const d=e.target.closest('button')?.dataset;
      if(!d)return;
      if(d.tool){activate(d.tool);return;}
      if(d.star)favorites=favorites.includes(d.star)?favorites.filter(x=>x!==d.star):[...favorites,d.star];
      else if(d.up||d.down){
        const i=favorites.indexOf(d.up||d.down),j=i+(d.up?-1:1);
        if(j>=0&&j<favorites.length)[favorites[i],favorites[j]]=[favorites[j],favorites[i]];
      }else if(d.r==='arrange'){tab='Favorit';editing=!editing;search.value='';draw.querySelector('[data-r=arrange]').textContent=editing?'Selesai':'Urutkan favorit';}
      else if(['Favorit','Semua','Terakhir'].includes(d.r)){tab=d.r;search.value='';}
      else return;
      save('favorites',favorites);render();
    };
    for(const [key,apply] of Object.entries({rsStay:v=>c.setStayInDrawingMode(v),rsAim:v=>c.options.aim=v,rsHaptic:v=>c.options.haptic=v,rsHide:v=>c.setDrawingsHidden(v),rsLock:v=>c.setDrawingsLocked(v),rsDock:()=>render()})){
      const cb=id(key);
      cb.checked=read(key,key==='rsHaptic');
      apply(cb.checked);
      cb.onchange=()=>{save(key,cb.checked);apply(cb.checked);};
    }
    id('rsMagnet').onchange=e=>{c.setMagnetMode(e.target.value);save('magnet',e.target.value);};
    c.setMagnetMode(read('magnet','off'));
    function drag(bar){
      let pos;
      bar.onpointerdown=e=>{
        if(!e.target.closest('[data-move]'))return;
        bar.setPointerCapture(e.pointerId);
        pos=[e.clientX-bar.offsetLeft,e.clientY-bar.offsetTop];
      };
      bar.onpointermove=e=>{
        if(!pos)return;
        bar.style.left=Math.max(0,Math.min(stage.clientWidth-bar.offsetWidth,e.clientX-pos[0]))+'px';
        bar.style.top=Math.max(0,Math.min(stage.clientHeight-bar.offsetHeight,e.clientY-pos[1]))+'px';
        bar.style.bottom='auto';
      };
      bar.onlostpointercapture=bar.onpointercancel=bar.onpointerup=()=>{pos=null;};
      new ResizeObserver(()=>{if(!bar.hidden && (bar.offsetLeft+bar.offsetWidth>stage.clientWidth||bar.offsetTop+bar.offsetHeight>stage.clientHeight))bar.removeAttribute('style');}).observe(bar);
    }
    drag(float);drag(dock);
    float.innerHTML=grip+button('color','Warna','<i></i>')+button('weight','Ketebalan','2px')+icon('editor','Properti','edit')+icon('lock','Kunci')+button('transfer','Ke tiket')+icon('trash','Hapus')+icon('tree','Lainnya','more');
    const control=key=>float.querySelector('[data-r="'+key+'"]');
    function commit(message){
      c.saveDrawings();c.renderDrawings();c.notify(message);
    }
    function remove(items){
      const allowed=items.filter(d=>!d.locked&&!c.drawingsLocked);
      if(!allowed.length)return;
      c.remember();
      c.drawings=c.drawings.filter(d=>!allowed.includes(d));
      if(!c.getSelectedDrawing())c.selectedId=null;
      commit('Objek dihapus');renderTree();
    }
    function refresh(){
      const d=c.getSelectedDrawing();
      const show=d&&c.activeTool==='select'&&!c.drawingsHidden&&d.visible!==false&&c.isDrawingVisible(d);
      float.hidden=!show;
      dock.hidden=!id('rsDock').checked||!favorites.length||!!show||!!c.activeTool&&c.activeTool!=='select';
      id('rsRisk').hidden=true;
      if(!show)return;
      const pos=c.model.positionStats(d);
      control('transfer').hidden=!pos;control('transfer').disabled=!pos?.valid;
      control('color').hidden=control('weight').hidden=!!pos;
      control('weight').textContent=d.style.width+'px';
      control('color').firstChild.style.background=d.style.color||'#7eb7ff';
      control('lock').setAttribute('aria-pressed',d.locked);
      control('trash').disabled=d.locked||c.drawingsLocked;
      if(pos?.valid){
        const balance=getSessionStats().currentBalanceUsd;
        const lot=root.AmyPracticeTrades.computeLotFromRisk(balance,risk(),pos.entry,pos.stop);
        const unit=lot*root.AmyPracticeTrades.CONTRACT_OZ;
        id('rsRisk').hidden=false;
        id('rsRisk').textContent=`${pos.rr.toFixed(2)}R · ${lot.toFixed(2)} lot · ${(pos.risk*10).toFixed(1)} pip\nRisiko ${balance>0?(unit*pos.risk*100/balance).toFixed(2)+'%':'—'} · −$${(unit*pos.risk).toFixed(2)} / +$${(unit*pos.reward).toFixed(2)}`;
      }
    }
    float.onclick=e=>{
      const a=e.target.closest('[data-r]')?.dataset.r,d=c.getSelectedDrawing();
      if(!d)return;
      if(a==='lock')c.toggleDrawingLock(d.id);
      if(a==='trash')remove([d]);
      if(a==='transfer')id('tvObjSendOrderBtn').click();
      if(a==='color'||a==='weight')open('editor');
    };
    const treeList=document.createElement('div');
    tree.prepend(treeList);
    treeList.insertAdjacentHTML('beforebegin',`<div class="rs-pills">${button('copy','Duplikat')}${button('up','Ke depan')}${button('down','Ke belakang')}${button('remove','Hapus pilihan')}</div>`);
    const checked=new Set();
    function renderTree(){
      treeList.replaceChildren();
      const all=c.drawings.filter(d=>c.isDrawingVisible(d,true)).reverse();
      if(!all.length)treeList.textContent='Belum ada objek.';
      for(const d of all){
        const line=document.createElement('div');
        line.className='rs-line';
        line.innerHTML=`<input type="checkbox" aria-label="Tandai"><button data-tree="choose"></button>${icon('eye','Tampilkan')}${icon('lock','Kunci')}${icon('editor','Properti','edit')}`;
        const [pick,eye,lock,props]=line.querySelectorAll('button');
        pick.textContent=(d.group?d.group+' · ':'')+(d.name||name(d.type));
        pick.classList.toggle('rs-current',d.id===c.selectedId);
        line.firstChild.checked=checked.has(d.id);
        line.firstChild.onchange=e=>e.target.checked?checked.add(d.id):checked.delete(d.id);
        eye.setAttribute('aria-pressed',d.visible!==false);
        lock.setAttribute('aria-pressed',d.locked);
        eye.onclick=()=>{c.toggleDrawingVisibility(d.id);renderTree();};
        lock.onclick=()=>{c.toggleDrawingLock(d.id);renderTree();};
        pick.onclick=()=>{c.selectDrawing(d.id);renderTree();};
        props.onclick=e=>{e.stopPropagation();c.selectedId=d.id;open('editor',true);};
        treeList.append(line);
      }
    }
    tree.onclick=e=>{
      const a=e.target.closest('[data-r]')?.dataset.r,d=c.getSelectedDrawing();
      if(a==='remove') {remove(c.drawings.filter(x=>checked.has(x.id)&&c.isDrawingVisible(x,true)));checked.clear();}
      if(!d)return;
      if(a==='copy'){c.duplicateSelected();renderTree();}
      if((a==='up'||a==='down')&&!d.locked&&!c.drawingsLocked){
        c.remember();c.drawings.splice(c.drawings.indexOf(d),1);
        if(a==='up')c.drawings.push(d);else c.drawings.unshift(d);
        commit('Urutan disimpan');renderTree();
      }
    };
    tree.addEventListener('click',e=>{if(e.target.closest('[data-lab]'))renderTree();});
    function editor(){
      const d=c.getSelectedDrawing();
      if(!d)return;
      const labels=['Gaya','Teks','Koordinat','Visibilitas'];
      edit.innerHTML=`<div class="rs-tabs">${labels.map((label,i)=>button('prop'+i,label)).join('')}</div>
      <form id="rsEdit">
        <section><label>Nama<input name="nameTag" maxlength="42"></label><label>Warna<input name="color" type="color"></label>
        <label>Tebal<input name="width" type="range" min="1" max="8"></label>
        <label>Opasitas<input name="opacity" type="range" min=".1" max="1" step=".1"></label>
        <label>Garis<select name="dash"><option value="solid">Penuh</option><option value="dashed">Putus-putus</option><option value="dotted">Titik</option></select></label>
        <label>Isi area<input name="fill" type="range" min="0" max=".9" step=".05"></label></section>
        <section><label>Label<input name="caption" maxlength="240"></label>
        <label>Ukuran<input name="size" type="range" min="10" max="22"></label>
        <label>Letak<select name="anchor"><option value="start">Awal</option><option value="end">Akhir</option></select></label></section>
        <section id="rsCoords"></section><section id="rsVisibility"></section>
        <p role="alert"></p><button class="bt-btn-primary" type="submit">Simpan perubahan</button>
      </form>`;
      const form=id('rsEdit'),f=form.elements;
      f.nameTag.value=d.name||'';f.color.value=d.style.color||'#6ca9fc';f.width.value=d.style.width;f.opacity.value=d.style.opacity;f.dash.value=d.style.lineStyle;
      f.fill.value=d.fill??.15;f.caption.value=d.text;f.size.value=d.fontSize||12;f.anchor.value=d.anchor||'start';
      const fields=d.points.map((pt,i)=>{
        const row=document.createElement('label');
        row.innerHTML=`Titik ${i+1}<input type="datetime-local" step="1" aria-label="Waktu WITA"><input type="number" step="any" required aria-label="Harga">`;
        const [time,px]=row.querySelectorAll('input');
        time.value=new Date((pt.time+28800)*1000).toISOString().slice(0,19);
        time.hidden=c.options.blind;
        px.value=pt.price;
        id('rsCoords').append(row);
        return [time,px];
      });
      if(!c.options.blind)id('rsCoords').prepend('Waktu WITA dan harga');
      for(const tf of ['M1','M5','M15','M30','H1','H4','D1']){
        const label=document.createElement('label');
        label.innerHTML=`${tf}<input type="checkbox" value="${tf}">`;
        label.lastChild.checked=!d.frames?.length||d.frames.includes(tf);id('rsVisibility').append(label);
      }
      const tabs=edit.querySelectorAll('.rs-tabs button');
      tabs.forEach((b,i)=>b.onclick=()=>{
        tabs.forEach((t,j)=>t.classList.toggle('rs-on',i===j));
        form.querySelectorAll('section').forEach((s,j)=>s.hidden=i!==j);
      });
      tabs[0].click();
      const alert=form.querySelector('p');
      if(d.locked||c.drawingsLocked){alert.textContent='Buka kunci untuk mengedit.';form.querySelector('button').disabled=true;}
      form.onsubmit=e=>{
        e.preventDefault();
        if(d.locked||c.drawingsLocked||!c.drawings.includes(d))return;
        const points=fields.map(([time,px],i)=>({time:time.hidden?d.points[i].time:Date.parse(time.value+'+08:00')/1000,price:px.valueAsNumber}));
        const frames=[...id('rsVisibility').querySelectorAll(':checked')].map(cb=>cb.value);
        const pos=c.model.positionStats({...d,points});
        if(!frames.length||points.some(p=>!Number.isFinite(p.time)||!Number.isFinite(p.price))||pos&&!pos.valid){
          alert.textContent='Periksa titik, arah SL dan TP, serta pilihan timeframe.';return;
        }
        c.remember();
        Object.assign(d,{name:f.nameTag.value,text:f.caption.value,points,frames,fontSize:+f.size.value,anchor:f.anchor.value,fill:+f.fill.value,
          style:c.model.normalizeStyle({color:f.color.value=== '#6ca9fc'&&!d.style.color?null:f.color.value,width:+f.width.value,opacity:+f.opacity.value,lineStyle:f.dash.value})});
        commit('Properti disimpan');close();
      };
    }
    function prepare(key){
      if(key==='editor')editor();
      if(key==='tree'){checked.clear();renderTree();}
      if(key==='draw'){
        search.value='';id('rsMagnet').value=c.magnetMode;id('rsStay').checked=c.stayInDrawingMode;
        id('rsHide').checked=c.drawingsHidden;id('rsLock').checked=c.drawingsLocked;render();
      }
    }
    installGestures(api,refresh);
    return {refresh,prepare,name};
  }

  function installGestures(api,refresh){
    const {chart:c,open,updateHint}=api;
    c.options.studio=true;
    c.options.waitingTap=api.waitingTap;
    const touches=new Map(),scale=c.chart.timeScale();
    let pinch,edge,lastTap,move,frame;
    function scroll(){
      edge=0;
      if(!move||pinch||!(c.gestureStart||c.dragState||c.draftPath))return;
      const range=scale.getVisibleLogicalRange(),x=move.clientX-c.container.getBoundingClientRect().left;
      const dir=x<14?-1:x>c.plotWidth()-14?1:0;
      if(!dir||!range)return;
      const shift=dir*(range.to-range.from)*.003;
      scale.setVisibleLogicalRange({from:range.from+shift,to:range.to+shift});
      c.handlePointerMove(move);
      edge=requestAnimationFrame(scroll);
    }
    const pair=()=>{
      const [a,b]=touches.values();
      return {x:(a.clientX+b.clientX)/2-c.container.getBoundingClientRect().left,
        size:Math.max(16,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
    };
    function pointer(e){
      const end=['pointerup','pointercancel'].includes(e.type);
      if(e.type==='pointerdown'){
        touches.set(e.pointerId,e);
        if(touches.size===2&&(c.gesturePointerId!=null||c.overlay.contains(e.target))){
          const range=scale.getVisibleLogicalRange(),p=pair();
          c.handlePointerCancel();
          c.draftPoints=[];
          pinch=range&&{...p,span:range.to-range.from,center:range.from+p.x/c.plotWidth()*(range.to-range.from)};
          move=null;
        }
      }else if(!touches.has(e.pointerId))return;
      if(end){touches.delete(e.pointerId);move=null;}
      if(pinch){
        e.stopImmediatePropagation();
        if(!touches.size){pinch=null;cancelAnimationFrame(frame);frame=0;}
        else if(!end&&touches.size===2){
          touches.set(e.pointerId,e);
          if(!frame)frame=requestAnimationFrame(()=>{
            frame=0;
            if(!pinch||touches.size!==2)return;
            const p=pair(),span=Math.max(4,pinch.span*pinch.size/p.size);
            const from=pinch.center-span*p.x/c.plotWidth();
            scale.setVisibleLogicalRange({from,to:from+span});
          });
        }
        return;
      }
      if(e.type==='pointermove'&&touches.size===1){
        move=e;
        if(!edge)edge=requestAnimationFrame(scroll);
      }
      if(e.type==='pointerup'&&c.overlay.contains(e.target)){
        if(c.activeTool==='select'&&c.selectedId&&!c.dragState?.remembered){
          if(lastTap&&e.timeStamp-lastTap.timeStamp<340&&Math.hypot(e.clientX-lastTap.clientX,e.clientY-lastTap.clientY)<24){
            lastTap=null;requestAnimationFrame(()=>open('editor'));
          }else lastTap=e;
        }
        if(c.options.haptic&&c.activeTool&&c.activeTool!=='select')navigator.vibrate?.(8);
        requestAnimationFrame(()=>{refresh();updateHint();});
      }
    }
    for(const type of ['pointerdown','pointermove','pointercancel','pointerup'])c.container.addEventListener(type,pointer,true);
    c.container.addEventListener('contextmenu',e=>e.preventDefault());
  }


  function render(chart,group,drawing,points,color){
    const [a,b,c]=points,t=drawing.type;
    const w=chart.plotWidth(),h=chart.plotHeight();
    const line=(u,v,attributes={})=>chart.appendLine(group,u,v,{stroke:color,...attributes});
    const label=(p,s)=>chart.appendLabel(group,p.x+3,p.y-12,s,{stroke:color});
    const polygon=ps=>group.appendChild(chart.svgElement('polygon',{
      points:ps.map(p=>p.x+','+p.y).join(' '),stroke:color,fill:color,'fill-opacity':.15
    }));
    if(t==='cross'){
      line({x:0,y:a.y},{x:w,y:a.y});line({x:a.x,y:0},{x:a.x,y:h});
      label(a,drawing.points[0].price.toFixed(2));return true;
    }
    if(!b)return false;
    const dx=b.x-a.x,dy=b.y-a.y;
    const along=(s)=>({x:a.x+dx*s,y:a.y+dy*s});
    if(t==='ray'||t==='extended'){
      const span=(w+h+Math.abs(a.x)+Math.abs(a.y))/Math.max(.001,Math.hypot(dx,dy));
      line(t==='ray'?a:along(-span),along(span));
    }else if(t==='triangle'&&c)polygon([a,b,c]);
    else if(t==='rotated'&&c){
      const offset=((c.y-a.y)*dx-(c.x-a.x)*dy)/(dx*dx+dy*dy||1);
      const shift=p=>({x:p.x-offset*dy,y:p.y+offset*dx});
      polygon([a,b,shift(b),shift(a)]);
    }else if(t==='flat'||['ob','fvg','liquidity','ote','premium','discount'].includes(t)){
      const [top,bottom]=t==='ote'?[.62,.79]:t==='premium'?[0,.5]:t==='discount'?[.5,1]:[0,1];
      const low=t==='ote'?a.y:Math.min(a.y,b.y),height=t==='ote'?dy:Math.abs(dy);
      const y=low+height*top,z=low+height*bottom;
      polygon([{x:a.x,y},{x:b.x,y},{x:b.x,y:z},{x:a.x,y:z}]);
      line({x:a.x,y:(y+z)/2},{x:b.x,y:(y+z)/2},{'stroke-dasharray':'4 4'});
      if(t!=='flat')label({x:Math.min(a.x,b.x),y:Math.min(y,z)},names[t]);
    }else if(t==='ellipse'){
      group.appendChild(chart.svgElement('ellipse',{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,rx:Math.abs(dx/2),ry:Math.abs(dy/2),fill:color,'fill-opacity':.15,stroke:color}));
    }else if(t==='fibTime'){
      for(const n of [0,1,2,3,5,8,13,21,34,55,89]){
        const x=along(n).x;
        if(x>=0&&x<=w){line({x,y:0},{x,y:h});label({x,y:h-12},String(n));}
      }
    }else if(t==='fibChannel'&&c){
      for(const ratio of [0,.236,.382,.5,.618,.786,1,1.618]){
        const p={x:a.x+(c.x-a.x)*ratio,y:a.y+(c.y-a.y)*ratio};
        line(p,{x:p.x+dx,y:p.y+dy});label(p,String(ratio));
      }
    }else if(t==='regression'){
      const [left,right]=drawing.points.map(p=>p.time).sort((x,y)=>x-y);
      const bars=chart.candles.filter(p=>p.time>=left&&p.time<=right);
      const n=bars.length;
      if(n<2){line(a,b);label(a,'Pilih ≥ 2 candle');return true;}
      const mid=(n-1)/2,avg=bars.reduce((s,p)=>s+p.close,0)/n;
      const slope=bars.reduce((s,p,i)=>s+(i-mid)*(p.close-avg),0)*12/(n*(n*n-1));
      const sd=Math.sqrt(bars.reduce((s,p,i)=>s+(p.close-avg-slope*(i-mid))**2,0)/n);
      for(const k of [-2,0,2]){
        const pt=i=>chart.screenPoint({time:bars[i].time,price:avg+slope*(i-mid)+k*sd});
        line(pt(0),pt(n-1),k?{'stroke-dasharray':'5 4'}:{});
      }
    }else if(t==='forecast'||t==='callout'){
      line(a,b);
      if(t==='forecast'){
        const degrees=Math.atan2(dy,dx);
        const wing=d=>({x:b.x-12*Math.cos(degrees+d),y:b.y-12*Math.sin(degrees+d)});
        line(b,wing(.45));line(b,wing(-.45));
        const [start,end]=drawing.points;
        label(b,((end.price/start.price-1)*100).toFixed(2)+'%');
      }else label(b,drawing.text||'Keterangan');
    }else if(t==='dateRange'){
      const dt=Math.abs(drawing.points[1].time-drawing.points[0].time);
      line(a,{x:a.x,y:b.y});line(b,{x:b.x,y:a.y});
      line({x:a.x,y:a.y+dy/2},{x:b.x,y:a.y+dy/2});
      label(along(.5),Math.floor(dt/3600)+'j '+Math.floor(dt%3600/60)+'m');
    }else return false;
    return true;
  }
  root.AmyStudioTools={mount,render};
})(window);
