(()=>{
  function mount(host){
    if(window.AmyPlatform?.isPWA && window.AmyPwaMarketHours)return window.AmyPwaMarketHours.mount(host);
    const native=window.Android;
    if(!host||!native?.marketPreferences)return;
    let data;
    try{data=JSON.parse(native.marketPreferences())}catch{return}
    host.hidden=false;
    const open=location.hash==='#market-hours';
    host.innerHTML=`<details ${open?'open':''}><summary class="settings-group-label">Pengingat pasar · WITA</summary>
      <div class="profile-subtle" role="status"></div><div class="hours-items"></div>
      <small>Jam konvensional dan ICT. Jadwal nominal dapat berbeda saat libur atau feed tutup. Bukan sinyal entry.</small></details>
      <details><summary class="settings-group-label">Privasi · Statistik instalasi</summary>
      <label class="profile-switch-row"><span>Bagikan aktivitas aplikasi</span><input type="checkbox" id="reportPresence"></label>
      <small>ID instalasi acak, versi, status dan waktu aktif. Laporan setiap 5 menit saat dibuka. Data hingga 90 hari. Bisa dicabut kapan saja.</small>
      <p class="profile-subtle"></p></details>`;
    const consent=host.querySelector('#reportPresence'),groups=new Map();
    consent.checked=data.presence;
    host.querySelector('p').textContent=data.presenceState;
    consent.onchange=()=>{native.setPresenceConsent(consent.checked);host.querySelector('p').textContent=consent.checked?'Menunggu sinkronisasi':'Pencabutan diminta'};
    function status(){
      host.querySelector('[role=status]').textContent=!data.allowed?'Notifikasi dinonaktifkan Android. Periksa izin di Setelan.':
        (data.exact?'':'Waktu dapat terlambat · ')+'Berikutnya · '+data.next;
    }
    const checks=[];
    function save(){
      data=JSON.parse(native.setMarketWindows(checks.filter(x=>x.checked).map(x=>x.value).join(',')));
      status();sync();
    }
    function sync(){
      for(const {all,items} of groups.values()){
        all.checked=items.every(x=>x.checked);
        all.indeterminate=!all.checked && items.some(x=>x.checked);
      }
    }
    function control(title,active,group){
      const line=document.createElement('label'),box=document.createElement('input');
      line.className='profile-switch-row';
      line.style.cssText='min-height:44px;font-size:'+(group?'15px;font-weight:700':'13px');
      line.textContent=title;box.type='checkbox';box.checked=active;
      line.append(box);host.querySelector('.hours-items').append(line);
      return box;
    }
    for(const item of data.items){
      if(!groups.has(item.group)){
        const all=control(item.group,false,true),items=[];
        groups.set(item.group,{all,items});
        all.onchange=()=>{items.forEach(x=>x.checked=all.checked);save()};
      }
      const check=control(item.label,item.active,false);
      check.value=item.id;check.onchange=save;checks.push(check);
      groups.get(item.group).items.push(check);
    }
    sync();status();
    if(open)requestAnimationFrame(()=>host.scrollIntoView({block:'start'}));
  }
  window.AmyMarketHours={mount};
})();
