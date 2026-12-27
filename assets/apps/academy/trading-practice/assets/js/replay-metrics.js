(function(root) {
  'use strict';
  const fmt = n=>Number.isFinite(n) ? n.toFixed(2) : '—';
  function stats(records) {
    let peak=0, net=0, dd=0, wins=0, w=0, l=0, winRun=0, lossRun=0, squares=0, downside=0;
    const list = records.filter(t=>['WIN','LOSS','BE'].includes(t.result) && Number.isFinite(t.r))
      .sort((a,b)=>a.closedAt-b.closedAt);
    const n=list.length;
    for (const {r} of list) {
      net+=r;
      peak=Math.max(peak,net);
      dd=Math.max(dd,peak-net);
      squares+=r*r;
      downside+=Math.min(0,r)**2;
      if(r>0) wins++;
      w=r>0?w+1:0;
      l=r<0?l+1:0;
      winRun=Math.max(w,winRun);
      lossRun=Math.max(l,lossRun);
    }
    const avg=net/n, sd=Math.sqrt(squares/n-avg**2);
    return {list,n,net,dd,avg,win:n?Math.round(wins*100/n):0,winRun,lossRun,
      recovery:net/dd,sharpe:avg/sd,sortino:avg/Math.sqrt(downside/n)};
  }
  // Repeatable bootstrap with replacement. Each path has the same length as the sample.
  function bootstrap(list) {
    let seed=498;
    const paths=[];
    for(let i=0;i<300;i++) {
      let peak=0,sum=0,dd=0;
      for(let j=0;j<list.length;j++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        sum+=list[Math.floor(seed/4294967296*list.length)].r;
        peak=Math.max(peak,sum);
        dd=Math.max(dd,peak-sum);
      }
      paths.push(dd);
    }
    return paths.sort((a,b)=>a-b)[284];
  }
  function render(records) {
    const output=document.getElementById('labStats');
    const s=stats(records);
    const picker=document.getElementById('labGroup');
    picker.onchange=()=>render(records);
    if(!s.n) {output.textContent='Belum ada posisi tertutup dengan hasil R.'; return;}
    const groups=new Map();
    for(const t of s.list) {
      const dt=new Date((Number(t.tradeTime)+28800)*1000);
      const iso=Number.isFinite(dt.getTime())?dt.toISOString():'';
      const key=({setup:t.setupType,playbook:t.mappingAtEntry?.playbook,side:t.bias,
        day:iso.slice(0,10),month:iso.slice(0,7),hour:iso.slice(11,13),
        weekday:['Min','Sen','Sel','Rab','Kam','Jum','Sab'][dt.getUTCDay()]})[picker.value] || 'Tanpa label';
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(t);
    }
    const moves=s.list.filter(t=>t.excursions);
    const mean=key=>fmt(moves.reduce((v,t)=>v+t.excursions[key],0)/moves.length);
    output.textContent=[
      'Ekspektasi '+fmt(s.avg)+'R · Recovery '+fmt(s.recovery)+' · Seri menang '+s.winRun+' / kalah '+s.lossRun,
      'Sharpe '+fmt(s.sharpe)+' · Sortino '+fmt(s.sortino)+' per trade, acuan 0R',
      'Rata-rata MAE '+mean('mae')+'R · MFE '+mean('mfe')+'R · '+moves.length+' posisi, bar penuh sebelum exit',
      s.n<20?'Monte Carlo aktif mulai 20 trade.':'Monte Carlo 300 simulasi · persentil 95 drawdown '+fmt(bootstrap(s.list))+'R',
      ...[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>{
        const g=stats(v);
        return k+' · '+g.n+' trade · '+g.win+'% menang · '+fmt(g.net)+'R · rata-rata '+fmt(g.avg)+'R';
      })
    ].join('\n');
  }

  function indicators(candles) {
    if(candles.length<34) return 'RSI, ATR dan MACD menunggu 34 bar.';
    let up=0,down=0,atr=0,fast=0,slow=0,signal=0,macd=0;
    candles.forEach(({high,low,close},i)=>{
      const prev=i?candles[i-1].close:close;
      const tr=Math.max(high-low,Math.abs(high-prev),Math.abs(low-prev));
      const gain=Math.max(0,close-prev),loss=Math.max(0,prev-close);
      if(i>0) {
        up=i<=14?up+gain/14:(13*up+gain)/14;
        down=i<=14?down+loss/14:(13*down+loss)/14;
      }
      atr=i<14?atr+tr/14:(13*atr+tr)/14;
      fast=i?fast+(close-fast)*2/13:close;
      slow=i?slow+(close-slow)*2/27:close;
      macd=fast-slow;
      signal+=(macd-signal)*0.2;
    });
    return 'RSI 14  '+fmt(up+down?100*up/(up+down):50)+' · ATR 14  '+fmt(atr)+
      ' · MACD 12/26  '+fmt(macd)+' · Sinyal 9  '+fmt(signal)+' · Hist  '+fmt(macd-signal);
  }
  function profile(candles) {
    const rows=candles.slice(-100);
    if(!rows.length || rows.some(b=>!Number.isFinite(b.volume))) return 'Profil volume perlu pack berisi volume.';
    const low=Math.min(...rows.map(b=>b.low)),high=Math.max(...rows.map(b=>b.high));
    const bins=Array(10).fill(0), step=(high-low)/10 || 0.01;
    for(const b of rows) bins[Math.min(9,Math.floor((b.close-low)/step))]+=b.volume;
    const max=Math.max(...bins);
    if(!max) return 'Volume nol.';
    return ['Volume per harga penutupan · '+rows.length+' bar',
      ...bins.map((v,i)=>fmt(low+i*step)+'  '+'▰'.repeat(Math.round(v/max*10))+' '+fmt(v)+(v===max?' POC':'')).reverse()].join('\n');
  }
  root.AmyReplayMetrics={stats,bootstrap,render,indicators,profile};
})(globalThis);
