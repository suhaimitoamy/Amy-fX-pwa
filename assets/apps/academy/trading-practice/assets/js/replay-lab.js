/* Replay uses the same decision gate as Mapping, with a pack-local clock. */
(function (root) {
  'use strict';
  const core = root.AmyPracticeCore;
  const el = id => document.getElementById(id);
  let current, latest, sequence = 0;
  function project(record,cursor) {
    if (cursor == null) return record;
    if (record.tradeTime > cursor) return null;
    if (Math.max(record.evaluatedUntil || 0,record.closedAt || 0,record.entryActivatedAt || 0,
      record.partials?.at(-1)?.time || 0) <= cursor) return record;
    const checkpoints = (record.checkpoints || []).filter(c => c.at <= cursor);
    if (!checkpoints.length) return null;
    return {...checkpoints.at(-1).state,checkpoints,previewOnly:true};
  }

  async function analyze(payload,provider) {
    const {cursor,sourceId,symbol,sourceTimeframe} = payload;
    const base = core.timeframeSeconds(sourceTimeframe);
    if (!base || base > 300) throw Error('Mapping perlu pack M1 atau M5.');
    const end = (payload.baseCandle?.time ?? cursor) + base;
    const {replayDecision}=await import('./replay-decision.js');
    function costFor(bar){
      if(typeof document==='undefined' || !el('labDynamic')) return .35;
      const fx=root.AmyPracticeTrades.calculateExecutionFriction('BUY',bar.close,bar,{
        isMarket:true,spreadUsd:el('labDynamic').checked?null:payload.spreadUsd,
        slippageFactor:Math.max(0,Number(el('labSlip').value)||0)});
      return Math.round(100*(fx.spreadUsd+fx.slippagePips*.1+
        Math.max(0,Number(el('labFee').value)||0)/root.AmyPracticeTrades.CONTRACT_OZ))/100;
    }
    const {state,views,trace}=await replayDecision(payload,provider,base,end,costFor);
    const {decision:d,executionPlan:p}=state;
    const snapshot={cursor,sourceId,code:d.code,confirmed:d.confirmed,side:p.side,reason:d.reason,
      playbook:'Mapping Replay',entry:p.entry,sl:p.sl,tp:p.swingTp,tp2:p.maxRunnerPrice,
      plan:state.plan,base,end,invalidation:d.invalidation,scenario:d.scenario,
      killzone:state.killzone.shortLabel,checks:d.checks,news:'REPLAY'};
    return {snapshot,state,views,trace};
  }

  async function update(payload) {
    const previous=current?.snapshot;
    latest = payload;
    const ticket = ++sequence;
    current = null;
    root.AmyReplaySession=null;
    el('mapCopy').disabled = true;
    // Leave the last measured layout intact while a new decision is pending.
    if (payload.reason === 'start') {
      el('mapDetail').textContent = '';
      el('mapHeadline').textContent = 'Membaca candle tertutup…';
    }
    el('labStep').textContent = 'Data '+payload.sourceTimeframe+' · langkah '+payload.effectiveStepTimeframe+
      (payload.stepFallback ? ' · '+payload.stepTimeframe+' tidak tersedia' : '');
    try {
      const result = await analyze({...payload,previous,cancelled:()=>ticket!==sequence},root.AmyPracticeData);
      if (ticket!==sequence) return false;
      root.AmyReplayMap.render(result,payload);
      current = result;
      root.AmyReplaySession={cursor:payload.cursor,sourceId:payload.sourceId,levels:result.state.sessionLevels};
      el('mapCopy').disabled = !result.snapshot.confirmed;
    } catch (error) {
      if (ticket!==sequence) return false;
      el('mapDetail').textContent = '';
      root.AmyReplayMap?.clear();
      el('mapHeadline').textContent = 'Mapping belum tersedia · '+error.message;
    }
    return true;
  }

  function snapshot(cursor,sourceId) {
    const m = current?.snapshot;
    return m && m.cursor===cursor && m.sourceId===sourceId ? m : null;
  }
  function orderOptions(spread,cursor,sourceId,main=false) {
    const dynamicSpread = el('labDynamic').checked;
    const settings = {spreadUsd:dynamicSpread ? null : spread,dynamicSpread,
      commissionPerLot:Math.max(0,Number(el('labFee').value)||0),
      slippageFactor:Math.max(0,Number(el('labSlip').value)||0)};
    if (!latest || latest.cursor!==cursor || latest.sourceId!==sourceId)
      throw Error('Tunggu sampai grafik selesai berpindah.');
    const currentCandle = latest.baseCandle || latest.candles.at(-1);
    const mappingAtEntry = snapshot(cursor,sourceId);
    let mappingTrade = null;
    if (mappingAtEntry?.confirmed) {
      const m=mappingAtEntry;
      mappingTrade={model:'L2L',base:m.base,end:m.end,plan:{...m.plan,entry:m.entry}};
    }
    return {...settings,currentCandle,replayVersion:1,mappingAtEntry,mappingTrade,
      tp1:main ? Number(el('labTp1').value) : null,triggerPrice:main ? Number(el('labTrigger').value) : null};
  }

  // Evaluate the simultaneous Mapping market entry only up to the displayed cursor.
  let reviewId = 0;
  async function review(list,cursor,sourceId) {
    const id = ++reviewId;
    const closed = list.filter(t=>t.sourceId===sourceId && ['WIN','LOSS','BE'].includes(t.result));
    const pairs = closed.filter(t=>t.mappingTrade);
    let matched = [], benchmark = [];
    if (pairs.length) {
      const {openPosition,advancePosition}=await import('../../../../mapping/js/ict-workspace/map-execution.js');
      const bars = await root.AmyPracticeData.getSubCandles({sourceId,cursor,
        fromTime:Math.min(...pairs.map(t=>t.tradeTime))-16*300,symbol:'XAUUSD'});
      if (id!==reviewId) return;
      for (const t of pairs) {
        const m=t.mappingTrade;
        let other;
        if(m.model==='L2L'){
          let pos=openPosition(m.plan,m.end);
          const rows=core.aggregateCandles(bars,'M5').filter(b=>
            b.time+300<=cursor+m.base && (b.sourceCount??1)*m.base===300)
            .map(b=>({t:b.time,o:b.open,h:b.high,l:b.low,c:b.close}));
          for(let i=0;i<rows.length && pos.remaining;i++){
            const b=rows[i];
            if(b.t>=m.end) pos=advancePosition(pos,b,rows.slice(Math.max(0,i-159),i+1));
            else if(b.t+300>m.end){
              for(const raw of bars.filter(x=>x.time>=m.end && x.time<b.t+300)){
                pos=advancePosition(pos,{t:raw.time,o:raw.open,h:raw.high,l:raw.low,c:raw.close});
              }
            }
          }
          if(pos.remaining) continue;
          other={closedAt:pos.closed,r:pos.realized,result:pos.realized>0?'WIN':pos.realized<0?'LOSS':'BE'};
        }else other=root.AmyPracticeTrades.evaluate(m,bars,{trustedSeries:true});
        if (other.result==='OPEN') continue;
        matched.push(t);
        benchmark.push(other);
      }
    }
    const stats = root.AmyReplayMetrics.stats;
    const score = records=>{
      const s = stats(records);
      return s.net.toFixed(2)+'R · menang '+s.win+'% · DD '+s.dd.toFixed(2)+'R';
    };
    const sample = closed.slice().sort((a,b)=>a.closedAt-b.closedAt).slice(0,20);
    const s = stats(sample);
    const max = Math.max(0.1,Number(el('labDD').value)||5);
    const opposed = closed.filter(t=>t.mappingAtEntry?.confirmed && t.bias!==t.mappingAtEntry.side);
    const waiting = closed.filter(t=>t.mappingAtEntry && !t.mappingAtEntry.confirmed);
    const last = closed.slice().sort((a,b)=>a.closedAt-b.closedAt).at(-1);
    const feedback = s.dd>max ? 'Batas drawdown terlewati. Tinjau ukuran risiko sebelum meneruskan.' :
      opposed.length ? 'Periksa '+opposed.length+' entry yang melawan arah Mapping.' :
      waiting.length ? 'Tinjau '+waiting.length+' entry saat Mapping masih menunggu.' :
      s.lossRun>=3 ? 'Ada tiga loss beruntun. Periksa kondisi sesi dan invalidasi.' :
      'Catat alasan entry dan invalidasi sebelum membuka posisi.';
    el('mapReview').textContent = [
      'Tantangan sesi · '+sample.length+'/20 · DD '+s.dd.toFixed(2)+'R / '+max+'R · '+
        (s.dd>max?'Batas terlewati':sample.length===20?'Selesai dalam batas':'Berjalan'),
      feedback,
      last && 'Terakhir · '+last.bias+' '+last.result+' · '+(last.mappingAtEntry?.reason || 'Tanpa snapshot Mapping'),
      'Perbandingan '+matched.length+' pasang tertutup dari '+pairs.length+' konfirmasi',
      matched.length && 'Trader · '+score(matched),
      matched.length && 'Mapping · '+score(benchmark)
    ].filter(Boolean).join('\n');
  }
  root.AmyLab = {project,analyze,update,review,snapshot,orderOptions};
})(globalThis);
