(function(root){
  'use strict';
  const paths={
    back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',next:'m9 6 6 6-6 6',
    close:'m6 6 12 12M6 18 18 6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    more:'M12 4v.6m0 7v.6m0 7v.6',book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14M5 16q3-1 5 1m4 0q2-2 5-1',
    path:'M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM22 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM4.5 15.5V13q0-3 3-3h9q3 0 3-2V7.5',
    chart:'M5 4v4m0 8v5M3 8h4v8H3zM12 6v6m0 6v4m-2-10h4v6h-4zm9-10v3m0 8v5M17 5h4v8h-4z',
    bars:'M2 20v-5h4v5zm7 0V9h4v11zm7 0V3h4v17z',check:'m4 12 5 5L20 6',note:'M11 4H5Q3 4 3 6v13q0 2 2 2h13q2 0 2-2v-7M9 12 19 2l3 3-10 10-4 1Z',
    mark:'M6 21V3h12v18l-6-4Z',layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
    focus:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-14 4 2.5-5.5L16 8l-2.5 5.5Z',
    list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    filter:'M2 4h20l-8 9v6l-4 2v-8Z',replay:'M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m2 0v8l6-4Z',
    award:'M4 18Q0 12 4 6m16 12q4-6 0-12M6 7 12 4l6 3v6q-1 5-6 7-5-2-6-7Zm3 5 2 2 4-5',
    time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',tip:'M9 21h6m-5-4c0-4-4-4-4-9a6 6 0 0 1 12 0c0 5-4 5-4 9Z'
  };
  const icon=(key,cls='')=>`<svg viewBox="0 0 24 24" class="ico ${cls}" aria-hidden="true"><path d="${paths[key]||paths.next}" ${key==='more'?'stroke-width="3"':''}/></svg>`;
  const {esc}=AmyCourse;
  const price=x=>x.toLocaleString('id-ID',{maximumFractionDigits:3});
  function candles(rows,labels=[],pins=[],bands=[],interactive=false){
    if(!rows.length)return '<p>Belum ada candle tertutup.</p>';
    const hi=Math.max(...rows.map(r=>r[1])),lo=Math.min(...rows.map(r=>r[2])),dx=282/rows.length;
    const y=p=>16+(hi-p)*166/(hi-lo||1),x=i=>9+dx*(i+.5),width=Math.min(36,.59*dx);
    const line=(x,y,a,b,stroke,w=1)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${stroke}" stroke-width="${w}"/>`;
    return `<svg class="candle" viewBox="0 0 338 211" role="img" aria-label="Grafik candlestick. Rincian tersedia pada daftar harga.">
      ${[0,1,2,3,4].map(i=>line(6,16+i*41.5,291,16+i*41.5,'var(--lg-line)')+`<text x="335" text-anchor="end" y="${20+i*41.5}" style="font-size:10px">${price(hi-i*(hi-lo)/4)}</text>`).join('')}
      ${bands.map(([a,b])=>`<rect x="8" width="282" y="${y(Math.max(a,b))}" height="${Math.abs(y(a)-y(b))}" fill="var(--lg-accent)" opacity=".22"/>`).join('')}
      ${rows.map(([o,h,l,c],i)=>{
        const color=c>=o?'var(--lg-buy)':'var(--lg-sell)';
        return line(x(i),y(h),x(i),y(l),color,1.6)+`<rect x="${x(i)-width/2}" y="${y(Math.max(o,c))}" width="${width}" height="${Math.max(1,Math.abs(y(o)-y(c)))}" fill="${color}"/>`+
          (labels[i]?`<text x="${x(i)}" y="203" text-anchor="middle">${esc(labels[i])}</text>`:'');
      }).join('')}
      ${pins.map(([i,k])=>`<circle cx="${x(i)}" cy="${y(rows[i][k])}" r="5" fill="var(--lg-solid)" stroke="var(--lg-accent)" stroke-width="2"/>`).join('')}
      ${interactive?rows.map((r,i)=>[1,2].map(k=>{const mid=(y(r[1])+y(r[2]))/2;return `<rect data-point="${i},${k}" x="${x(i)-dx/2}" y="${k===1?0:mid}" height="${k===1?mid:190-mid}" width="${dx}" fill="transparent"/>`}).join('')).join(''):''}
    </svg>`;
  }
  const examples={
    5:[[2400,2406,2398,2404],[2404,2405,2396,2399]],
    7:[[2401,2404,2400,2403],[2403,2408,2402,2405],[2405,2406,2401,2402]],
    11:[[10,14,9,13],[13,16,12,15],[15,15,11,12],[12,18,12,17]],
    12:[[15,16,10,11],[11,14,11,13],[13,13,8,9],[9,16,9,15]],
    21:[[10,12,8,11],[11,14,10,12],[12,13,10,11],[11,16,11,13]],
    31:[[2410,2411,2407,2408],[2408,2415,2408,2414],[2414,2419,2413,2418]],
    42:[[2400,2405,2399,2404],[2404,2412,2403,2406]]
  };
  const describe={5:'Baca open, high, low dan close pada dua candle.',7:'Bandingkan high di tengah dengan dua tetangganya.',11:'Dalam tren naik, amati close terakhir terhadap high 16.',12:'Cari close di atas LH 14 setelah low 8.',21:'Harga melewati 14. Di mana close terakhir?',31:'Mulai dari dorongan naik. Cari candle turun terakhir.',42:'Bandingkan panjang body dan wick pada dua candle.'};
  function illustration(n,i){
    let rows=i===0?examples[n]:null,labels=[],caption=describe[n];
    if(n===30&&[1,4].includes(i)){
      rows=i===1?[[2484,2485,2482.4,2483],[2483,2483.5,2477.5,2478],[2478,2481.2,2476,2477]]:[[2411.8,2413.2,2411,2412.6],[2412.6,2417.9,2412.3,2417.4],[2417.4,2418.1,2414.7,2415.1]];
      labels=i===1?['14.00','14.15','14.30']:['09.00','09.15','09.30'];
      caption='XAU/USD · M15 · WITA';
    }
    if(rows)return `<figure><div class="flex"><small>${caption}</small><button class="icon" data-do="expand" aria-label="Perbesar chart">${icon('expand')}</button></div>${candles(rows,labels)}
      <details><summary>Lihat data OHLC</summary>${rows.map((r,j)=>`<small>${labels[j]||j+1} · ${r.map((v,k)=>'OHLC'[k]+' '+price(v)).join(' · ')}</small>`).join('')}</details>
      <figcaption>Simulasi · ${n===30?'Waktu buka candle':'Contoh terpisah dari naskah'}</figcaption></figure>`;
    if(i>0)return '';
    const type=['','price','spread','leverage','order'][n]||(n===6?'clock':n>=24&&n<=29?'range':n>=47&&n<=51?'risk':n>=52&&n<=54?'partial':null);
    if(!type)return '';
    const [title,min,max,value,step]={
      price:['Harga tutup · masuk 2.400',2395,2405,2403,.5],clock:['Jumlah M5 tertutup',1,3,2,1],
      spread:['Spread · Bid 2.400',.05,1,.25,.05],
      leverage:['Leverage · 0,10 lot (10 oz) di 2.400',50,500,100,50],
      order:['Harga pemicu · Bid 2.400 dan Ask 2.400,25',2396,2404,2398,.25],
      range:['Harga · impuls naik 2.400 → 2.420',2400,2420,2406,.1],
      risk:['Jarak SL · risiko $10, biaya $0,35/oz',.5,6,2,.1],partial:['Persentase ditutup · 10 oz',0,100,50,10]
    }[type];
    return `<figure><small>Simulasi terpisah · XAU/USD</small><label>${title}<input type="range" data-sim="${type}" min="${min}" max="${max}" value="${value}" step="${step}"></label><output></output></figure>`;
  }
  function simulate(el){
    const v=Number(el.value),p=price;
    el.parentElement.nextElementSibling.textContent=({
      price:`${p(v)} · BUY ${p(v-2400)} USD · SELL ${p(2400-v)} USD per oz sebelum biaya`,
      spread:`Bid 2.400 · Ask ${p(2400+v)} · BUY di Ask, tutup di Bid. Selisih awal −$${p(v)} per oz.`,
      leverage:`1:${v} · Margin $${p(24000/v)} · Perubahan $1 per oz tetap bernilai $10.`,
      order:`${p(v)} · ${v===2400.25?'BUY Market':v>2400.25?'BUY Stop':'BUY Limit'} · ${v===2400?'SELL Market':v>2400?'SELL Limit':'SELL Stop'}`,
      clock:`${v*5} menit · ${v===3?'M15 selesai':'M15 masih berjalan'}`,
      range:`${p(v)} · ${v===2410?'EQ':v<2410?'Discount':'Premium'} · Retracement ${p((2420-v)*5)}% · OTE 2.404,28–2.407,64`,
      risk:`SL ${p(v)} · RR net ke target $4 = ${p(3.65/(v+.35))}R · Batas volume ${p(Math.floor(1000/(v+.35))/100)} oz`,
      partial:`Tutup ${v}% · Sisa ${p(10-v/10)} oz`
    })[el.dataset.sim];
  }
  root.StudyVisual={icon,candles,illustration,simulate};
})(globalThis);
