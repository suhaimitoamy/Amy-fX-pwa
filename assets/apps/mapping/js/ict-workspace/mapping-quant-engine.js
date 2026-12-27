/**
 * Amy FX Pro — Quant-Assisted ICT Engine (Pure Zero-DOM Module)
 *
 * 4 Pillars + Macro Bridge integrated into Mapping Cockpit:
 * 1. Quant Regime & Volatility Engine (Kaufman Efficiency Ratio, ATR Percentile, Session Z-Score)
 * 2. Empirical Edge Score (Bayesian-shrunk historical Win Rate & Expectancy from walk-forward POI records)
 * 3. Dynamic Risk Sizing (Regime + Volatility + Z-Score + Empirical Edge + Macro USD lot multiplier)
 * 4. Quant Health Scorecard (Expectancy R, Profit Factor, Max Drawdown R, SQN & Edge Drift)
 * 5. Macro-to-Mapping Bridge (Kompas Makro USD / DXY / US10Y / VIX alignment -> Gold execution sizing)
 */

import { classifyWitaSession, computePoiRecordPnl, filterByRange } from './mapping-history-engine.js';

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function round(v, dp = 2) {
  if (!Number.isFinite(v)) return 0;
  const p = 10 ** dp;
  return Math.round(v * p) / p;
}

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

function normalizeKind(rawKind) {
  const k = String(rawKind || 'POI').trim().toUpperCase();
  if (k.includes('JUDAS')) return 'JUDAS';
  if (k.includes('SWEEP')) return 'SWEEP';
  if (k.includes('IFVG')) return 'iFVG';
  if (k.includes('FVG')) return 'FVG';
  if (k.includes('BB') || k.includes('BREAKER')) return 'BB';
  if (k.includes('OB') || k.includes('ORDER')) return 'OB';
  return k || 'POI';
}

function normalizeBars(rawBars) {
  if (!Array.isArray(rawBars)) return [];
  const out = [];
  for (const b of rawBars) {
    if (!b || typeof b !== 'object') continue;
    const open = num(b.open ?? b.o);
    const high = num(b.high ?? b.h);
    const low = num(b.low ?? b.l);
    const close = num(b.close ?? b.c);
    if (!Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close) || close <= 0) continue;
    const rawTime = num(b.close_time ?? b.closeTime ?? b.open_time ?? b.time ?? b.t);
    const tsMs = Number.isFinite(rawTime) && rawTime > 0
      ? (rawTime > 10_000_000_000 ? rawTime : rawTime * 1000)
      : 0;
    const volume = Math.max(0, num(b.volume ?? b.v) || 0);
    out.push({
      open: Number.isFinite(open) ? open : close,
      high: Math.max(high, low),
      low: Math.min(high, low),
      close,
      volume,
      tsMs
    });
  }
  return out;
}

/**
 * Pillar 1: Quant Regime & Volatility Engine
 * Computes Kaufman Efficiency Ratio (ER), rolling ATR14 Percentile, and Session TWAP/VWAP Z-Score.
 */
export function computeQuantRegime(m15Candles = [], {
  h1Dir = 0,
  livePrice = NaN,
  erPeriod = 20,
  atrPeriod = 14
} = {}) {
  const bars = normalizeBars(m15Candles);
  const h1 = Number(h1Dir) || 0;

  if (bars.length < 8) {
    const isSideways = h1 === 0;
    return {
      ready: false,
      regime: isSideways ? 'MEAN_REVERSION' : 'BALANCED',
      label: isSideways ? 'Mean-Reversion' : 'Seimbang',
      strategyHint: isSideways ? 'Fokus Sweep · Data candle terbatas' : 'Tunggu sampel candle cukup',
      er: null,
      erDir: h1,
      atrUsd: null,
      atrPercentile: null,
      volState: 'NORMAL',
      volLabel: 'Normal',
      zScore: null,
      anchorPrice: null,
      stretchState: 'BALANCED',
      stretchLabel: 'Seimbang',
      sampleBars: bars.length
    };
  }

  // 1. Kaufman Efficiency Ratio (ER) over recent window
  const erWinLen = Math.min(bars.length - 1, Math.max(6, erPeriod));
  const erStartIdx = bars.length - 1 - erWinLen;
  const netMove = bars[bars.length - 1].close - bars[erStartIdx].close;
  let pathLength = 0;
  for (let i = erStartIdx + 1; i < bars.length; i += 1) {
    pathLength += Math.abs(bars[i].close - bars[i - 1].close);
  }
  const er = pathLength > 1e-6 ? clamp(Math.abs(netMove) / pathLength, 0, 1) : 0;
  const erDir = Math.abs(netMove) < 0.05 ? 0 : (netMove > 0 ? 1 : -1);

  // 2. True Range & Rolling ATR14 Percentile
  const trList = [];
  for (let i = 0; i < bars.length; i += 1) {
    const cur = bars[i];
    const prevClose = i > 0 ? bars[i - 1].close : cur.open;
    const tr = Math.max(
      cur.high - cur.low,
      Math.abs(cur.high - prevClose),
      Math.abs(cur.low - prevClose)
    );
    trList.push(tr);
  }

  const effAtrPeriod = Math.min(atrPeriod, Math.max(4, Math.floor(trList.length / 2)));
  const atrSeries = [];
  let rollingSum = 0;
  for (let i = 0; i < trList.length; i += 1) {
    rollingSum += trList[i];
    if (i >= effAtrPeriod) rollingSum -= trList[i - effAtrPeriod];
    if (i >= effAtrPeriod - 1) {
      atrSeries.push(rollingSum / effAtrPeriod);
    }
  }

  const currentAtr = atrSeries.length ? atrSeries[atrSeries.length - 1] : (trList[trList.length - 1] || 1.5);
  const atrHistory = atrSeries.slice(-160);
  let atrPercentile = 50;
  if (atrHistory.length >= 4) {
    let strictlyBelow = 0;
    let equalCount = 0;
    for (const v of atrHistory) {
      if (v < currentAtr - 1e-9) strictlyBelow += 1;
      else if (Math.abs(v - currentAtr) <= 1e-9) equalCount += 1;
    }
    const midRank = (strictlyBelow + 0.5 * Math.max(0, equalCount - 1)) / Math.max(1, atrHistory.length - 1);
    atrPercentile = clamp(Math.round(midRank * 100), 0, 100);
  }

  let volState = 'NORMAL';
  let volLabel = 'Vol Normal';
  if (atrPercentile >= 85) {
    volState = 'EXTREME';
    volLabel = 'Vol Ekstrem';
  } else if (atrPercentile <= 20) {
    volState = 'LOW';
    volLabel = 'Vol Tenang';
  }

  // 3. Session Anchor (VWAP if volume exists, else equal-weight TWAP) & Z-Score
  const zWindow = bars.slice(-24); // ~6 hours of M15 bars
  let totalWeight = 0;
  let weightedSum = 0;
  const hasVolume = zWindow.some(b => b.volume > 0);
  const typicals = zWindow.map(b => (b.high + b.low + b.close) / 3);
  for (let i = 0; i < zWindow.length; i += 1) {
    const w = hasVolume ? Math.max(1, zWindow[i].volume) : 1;
    weightedSum += typicals[i] * w;
    totalWeight += w;
  }
  const anchorPrice = totalWeight > 0 ? weightedSum / totalWeight : bars[bars.length - 1].close;

  let varSum = 0;
  for (let i = 0; i < zWindow.length; i += 1) {
    const w = hasVolume ? Math.max(1, zWindow[i].volume) : 1;
    const diff = typicals[i] - anchorPrice;
    varSum += diff * diff * w;
  }
  const rawSigma = Math.sqrt(Math.max(0, varSum / Math.max(1, totalWeight)));
  const sigmaFloor = Math.max(0.5, currentAtr * 0.35);
  const sigma = Math.max(rawSigma, sigmaFloor);
  const refPrice = Number.isFinite(Number(livePrice)) && Number(livePrice) > 0
    ? Number(livePrice)
    : bars[bars.length - 1].close;
  const zScore = round(clamp((refPrice - anchorPrice) / sigma, -4.0, 4.0), 2);

  let stretchState = 'BALANCED';
  let stretchLabel = 'Normal';
  if (zScore >= 1.85) {
    stretchState = 'OVEREXTENDED_HIGH';
    stretchLabel = 'Melar Atas';
  } else if (zScore <= -1.85) {
    stretchState = 'OVEREXTENDED_LOW';
    stretchLabel = 'Melar Bawah';
  }

  // 4. Unified Quant Regime Classification
  let regime = 'BALANCED';
  let label = 'Seimbang';
  let strategyHint = 'FVG/OB & Sweep seimbang';

  if (volState === 'EXTREME' && er < 0.32) {
    regime = 'VOLATILE_WHIPSAW';
    label = 'Volatil · Rawan Sweep';
    strategyHint = 'Kurangi lot · tunggu rejection jelas';
  } else if (er >= 0.42 && (h1 !== 0 || er >= 0.50)) {
    regime = 'TREND_EXPANSION';
    label = 'Trend Ekspansi';
    strategyHint = 'Utamakan FVG/OB searah H1';
  } else if (er < 0.25 || h1 === 0) {
    regime = 'MEAN_REVERSION';
    label = 'Mean-Reversion';
    strategyHint = 'Utamakan Judas & Sweep Reversal';
  }

  return {
    ready: true,
    regime,
    label,
    strategyHint,
    er: round(er, 2),
    erDir,
    atrUsd: round(currentAtr, 2),
    atrPercentile,
    volState,
    volLabel,
    zScore,
    anchorPrice: round(anchorPrice, 2),
    stretchState,
    stretchLabel,
    sampleBars: bars.length
  };
}

/**
 * Pillar 2: Empirical Edge Score (Bayesian-Shrunk Historical Probability & Expectancy)
 * Evaluates how similar setups (Kind x TF x Session) actually performed in the walk-forward archive.
 */
export function computeEmpiricalEdge(poiRecords = [], {
  kind = 'FVG',
  tf = 'M15',
  session = null,
  nowMs = Date.now(),
  shrinkageK = 8
} = {}) {
  const list = Array.isArray(poiRecords) ? poiRecords : [];
  const targetKind = normalizeKind(kind);
  const targetTf = String(tf || 'M15').toUpperCase() === 'M5' ? 'M5' : 'M15';
  const targetSession = session || classifyWitaSession(nowMs);

  const realized = [];
  for (const rec of list) {
    if (!rec) continue;
    const st = String(rec.status || '').toUpperCase();
    if (st !== 'TP1_HIT' && st !== 'TP2_HIT' && st !== 'SL_HIT') continue;
    const pnl = computePoiRecordPnl(rec, 100);
    if (!pnl.isRealized) continue;
    realized.push({
      kind: normalizeKind(rec.kind),
      tf: String(rec.tf || 'M15').toUpperCase() === 'M5' ? 'M5' : 'M15',
      session: classifyWitaSession(rec.touchedAt || rec.createdAt || 0),
      isWin: pnl.isWin,
      rr: pnl.rr
    });
  }

  // Global prior from archive (fallback neutral-conservative prior if archive is sparse)
  const globalN = realized.length;
  const globalWins = realized.reduce((n, r) => n + (r.isWin ? 1 : 0), 0);
  const globalSumR = realized.reduce((s, r) => s + r.rr, 0);
  const priorWr = globalN >= 5 ? globalWins / globalN : 0.48;
  const priorExpR = globalN >= 5 ? globalSumR / globalN : 0.12;

  const exact = realized.filter(r => r.kind === targetKind && r.tf === targetTf && r.session === targetSession);
  const byKindSession = realized.filter(r => r.kind === targetKind && r.session === targetSession);
  const byKindTf = realized.filter(r => r.kind === targetKind && r.tf === targetTf);
  const byKind = realized.filter(r => r.kind === targetKind);

  let matched = exact;
  let matchedScope = 'EXACT';
  let scopeLabel = `${targetKind} ${targetTf} · ${targetSession}`;

  if (matched.length < 6 && byKindSession.length > matched.length) {
    matched = byKindSession;
    matchedScope = 'KIND_SESSION';
    scopeLabel = `${targetKind} · ${targetSession}`;
  }
  if (matched.length < 6 && byKindTf.length > matched.length) {
    matched = byKindTf;
    matchedScope = 'KIND_TF';
    scopeLabel = `${targetKind} ${targetTf}`;
  }
  if (matched.length < 6 && byKind.length > matched.length) {
    matched = byKind;
    matchedScope = 'KIND';
    scopeLabel = `${targetKind} Semua Sesi`;
  }
  if (matched.length < 3 && realized.length > matched.length) {
    matched = realized;
    matchedScope = 'GLOBAL';
    scopeLabel = 'Semua POI';
  }

  const n = matched.length;
  const wins = matched.reduce((acc, r) => acc + (r.isWin ? 1 : 0), 0);
  const losses = n - wins;
  const sumR = matched.reduce((acc, r) => acc + r.rr, 0);

  const k = Math.max(1, Number(shrinkageK) || 8);
  const shrunkWr = (wins + k * priorWr) / (n + k);
  const shrunkExpR = (sumR + k * priorExpR) / (n + k);

  let confidence = 'PRIOR';
  if (n >= 20) confidence = 'HIGH';
  else if (n >= 8) confidence = 'MEDIUM';
  else if (n >= 3) confidence = 'LOW';

  let tone = 'is-neutral';
  if (n >= 3) {
    if (shrunkExpR >= 0.25) tone = 'is-pos';
    else if (shrunkExpR < 0) tone = 'is-neg';
    else tone = 'is-warn';
  }

  return {
    hasData: n >= 3,
    matchedScope,
    scopeLabel,
    sampleSize: n,
    globalSampleSize: globalN,
    wins,
    losses,
    rawWrPct: n > 0 ? Math.round((wins / n) * 100) : null,
    rawExpR: n > 0 ? round(sumR / n, 2) : null,
    shrunkWrPct: Math.round(shrunkWr * 100),
    shrunkExpR: round(shrunkExpR, 2),
    confidence,
    tone
  };
}

/**
 * Pillar 3: Dynamic Risk Sizing (Quant Lot Multiplier)
 * Translates Regime + Volatility + Z-Score Stretch + Empirical Edge into a crisp risk multiplier.
 */
export function computeDynamicRiskSizing({
  baseRiskPct = 1.5,
  side = 'BUY',
  kind = 'FVG',
  regime = null,
  edge = null,
  sessionGuard = null,
  verdict = null,
  macroAlignment = null,
  dailyGuard = null
} = {}) {
  const safeBase = clamp(Number(baseRiskPct) || 1.5, 0.1, 25);
  const normSide = String(side || 'BUY').toUpperCase() === 'SELL' ? 'SELL' : 'BUY';
  const normKind = normalizeKind(kind);
  const isReversalSetup = normKind === 'JUDAS' || normKind === 'SWEEP' || normKind === 'BB';
  const reasons = [];

  // Adaptive Daily Drawdown Circuit Breaker takes highest protective priority
  if (dailyGuard?.status === 'LOCKED') {
    const reason = dailyGuard.shortLabel
      || `Batas harian tercapai (${dailyGuard.lossCount || 0}/${dailyGuard.maxDailySl || 2} SL)`;
    return {
      multiplier: 0,
      baseRiskPct: round(safeBase, 2),
      suggestedRiskPct: 0,
      label: 'Kunci · Cooling-Off',
      shortLabel: 'Kunci · Cooling-Off',
      tone: 'is-neg',
      lockedByGuard: true,
      reasons: [reason]
    };
  }

  if (sessionGuard?.blocked || verdict?.skip) {
    const blockReason = sessionGuard?.blocked
      ? (sessionGuard.label || 'Sesi/News Lock')
      : 'Verdict Skip';
    return {
      multiplier: 0,
      baseRiskPct: round(safeBase, 2),
      suggestedRiskPct: 0,
      label: 'Skip Entry',
      shortLabel: 'Skip',
      tone: 'is-neg',
      reasons: [blockReason]
    };
  }

  let mult = 1.0;

  if (dailyGuard?.status === 'WARNING') {
    mult = Math.min(mult, 0.5);
    reasons.push(dailyGuard.shortLabel || 'Daily Guard: Mode Defensif');
  }

  if (regime && regime.ready) {
    // Mapping POI Engine v10 — Hard Shield against VOLATILE_WHIPSAW (ATR Pct >= 85 & ER < 0.32):
    // 7-year WFA + 2026 Holdout proved VOLATILE_WHIPSAW is pure negative-EV drawdown drag.
    if (regime.regime === 'VOLATILE_WHIPSAW') {
      return {
        multiplier: 0,
        baseRiskPct: round(safeBase, 2),
        suggestedRiskPct: 0,
        label: 'Skip · Pasar Whipsaw',
        shortLabel: '0× · Whipsaw',
        tone: 'is-neg',
        reasons: [`Pasar volatil choppy (ATR ${regime.atrPercentile ?? '≥85'}% · ER ${regime.er ?? '<0.32'})`]
      };
    }

    // Volatility extreme guard (when directional ER >= 0.32 — trim size, do not skip clean breakouts)
    if (regime.volState === 'EXTREME') {
      mult *= 0.5;
      reasons.push(`ATR ${regime.atrPercentile}% ekstrem`);
    }

    // Regime vs setup fit
    if (regime.regime === 'MEAN_REVERSION' && !isReversalSetup) {
      mult = Math.min(mult, 0.75);
      reasons.push('Regime sideways');
    } else if (regime.regime === 'TREND_EXPANSION' && isReversalSetup) {
      const hasStretchFuel = (normSide === 'SELL' && regime.zScore >= 1.85)
        || (normSide === 'BUY' && regime.zScore <= -1.85);
      if (!hasStretchFuel) {
        mult = Math.min(mult, 0.75);
        reasons.push('Tren ekspansi aktif');
      }
    }
    // Note (v10 WFA): High-Z continuation retests (+1.85σ BUY / -1.85σ SELL) delivered PF 1.35 (+0.186R)
    // across 2019–2025, so v10 intentionally preserves full 1.0× sizing on institutional expansion pullbacks.
  }

  // Empirical Edge guard (only penalize when enough real samples exist)
  if (edge && edge.sampleSize >= 8) {
    if (edge.shrunkExpR < -0.05) {
      mult = Math.min(mult, 0.25);
      reasons.push(`Edge negatif (${edge.shrunkExpR.toFixed(2)}R)`);
    } else if (edge.shrunkExpR < 0.10) {
      mult = Math.min(mult, 0.5);
      reasons.push(`Edge tipis (${edge.shrunkExpR >= 0 ? '+' : ''}${edge.shrunkExpR.toFixed(2)}R)`);
    }
  }

  // Macro USD alignment guard (from Kompas Makro / DXY / US10Y / VIX)
  if (macroAlignment && (macroAlignment.state === 'NEWS_LOCK' || Number(macroAlignment.riskCap) === 0)) {
    return {
      multiplier: 0,
      baseRiskPct: round(safeBase, 2),
      suggestedRiskPct: 0,
      label: 'Tahan · News Lock USD',
      shortLabel: '0× · News Lock',
      tone: 'is-neg',
      reasons: ['News Lock USD aktif']
    };
  }
  if (macroAlignment && Number.isFinite(Number(macroAlignment.riskCap)) && Number(macroAlignment.riskCap) < 1) {
    mult = Math.min(mult, Number(macroAlignment.riskCap));
    if (macroAlignment.state === 'STRONG_HEADWIND') {
      reasons.push('Makro USD lawan kuat');
    } else if (macroAlignment.state === 'HEADWIND') {
      reasons.push('Makro USD berlawanan');
    }
  }

  // Respect existing session halfLot rule
  if (sessionGuard?.halfLot) {
    mult = Math.min(mult, 0.5);
    reasons.push('Filter sesi 50%');
  }

  // Snap to crisp discrete tiers: 0.25, 0.5, 0.75, 1.0
  let snapped = 1.0;
  if (mult <= 0.30) snapped = 0.25;
  else if (mult <= 0.60) snapped = 0.5;
  else if (mult <= 0.85) snapped = 0.75;
  else snapped = 1.0;

  const suggestedRiskPct = round(Math.max(0.1, safeBase * snapped), 2);
  let label = `Risiko 1.0× (${suggestedRiskPct}%)`;
  let shortLabel = `1.0× · ${suggestedRiskPct}%`;
  let tone = 'is-pos';

  if (snapped === 0.75) {
    label = `Risiko 0.75× (${suggestedRiskPct}%)`;
    shortLabel = `0.75× · ${suggestedRiskPct}%`;
    tone = 'is-warn';
  } else if (snapped === 0.5) {
    label = `Risiko 0.5× (${suggestedRiskPct}%)`;
    shortLabel = `0.5× · ${suggestedRiskPct}%`;
    tone = 'is-warn';
  } else if (snapped === 0.25) {
    label = `Risiko 0.25× (${suggestedRiskPct}%)`;
    shortLabel = `0.25× · ${suggestedRiskPct}%`;
    tone = 'is-neg';
  }

  return {
    multiplier: snapped,
    baseRiskPct: round(safeBase, 2),
    suggestedRiskPct,
    label,
    shortLabel,
    tone,
    reasons: reasons.length ? reasons : ['Kondisi quant sehat']
  };
}

/**
 * Pillar 4: Quant Health Scorecard (For Riwayat Reaksi & POI)
 * Computes Expectancy (R/trade), Profit Factor, Max Drawdown (R), SQN, and Recent Edge Drift.
 */
export function computeQuantHealthScorecard(poiRecords = [], {
  range = 'ALL',
  nowMs = Date.now()
} = {}) {
  const scoped = range === 'ALL'
    ? (Array.isArray(poiRecords) ? poiRecords : [])
    : filterByRange(poiRecords, 'touchedAt', range, nowMs);

  const realized = scoped
    .filter(r => r && (r.status === 'SL_HIT' || r.status === 'TP1_HIT' || r.status === 'TP2_HIT'))
    .slice()
    .sort((a, b) => Number(a.resolvedAt || a.touchedAt || 0) - Number(b.resolvedAt || b.touchedAt || 0))
    .map(rec => ({
      rec,
      pnl: computePoiRecordPnl(rec, 100),
      session: classifyWitaSession(rec.touchedAt || rec.createdAt || 0),
      kind: normalizeKind(rec.kind)
    }))
    .filter(x => x.pnl.isRealized);

  const n = realized.length;
  if (n === 0) {
    return {
      closedCount: 0,
      wins: 0,
      losses: 0,
      winRatePct: null,
      totalR: 0,
      expectancyR: 0,
      profitFactor: null,
      maxDrawdownR: 0,
      sqn: null,
      healthLabel: 'Belum Ada Data',
      healthTone: 'is-neutral',
      driftLabel: '—',
      driftTone: 'is-neutral',
      bySession: [],
      byKind: []
    };
  }

  let wins = 0;
  let losses = 0;
  let grossWinR = 0;
  let grossLossR = 0;
  let equityR = 0;
  let peakR = 0;
  let maxDdR = 0;
  const rSeries = [];

  for (const item of realized) {
    const r = item.pnl.rr;
    rSeries.push(r);
    if (item.pnl.isWin) {
      wins += 1;
      grossWinR += Math.max(0, r);
    } else {
      losses += 1;
      grossLossR += Math.abs(Math.min(0, r));
    }
    equityR += r;
    if (equityR > peakR) peakR = equityR;
    const dd = peakR - equityR;
    if (dd > maxDdR) maxDdR = dd;
  }

  const totalR = round(equityR, 2);
  const expectancyR = round(equityR / n, 2);
  const winRatePct = Math.round((wins / n) * 100);
  const profitFactor = grossLossR > 0
    ? round(grossWinR / grossLossR, 2)
    : (grossWinR > 0 ? 9.99 : 0);

  // Sample standard deviation of R-multiples for SQN
  let sqn = null;
  if (n >= 5) {
    const mean = equityR / n;
    let sqDiff = 0;
    for (const r of rSeries) {
      const d = r - mean;
      sqDiff += d * d;
    }
    const stdR = Math.sqrt(sqDiff / Math.max(1, n - 1));
    if (stdR > 1e-6) {
      sqn = round((mean / stdR) * Math.sqrt(Math.min(n, 100)), 2);
    }
  }

  let healthLabel = 'Sampel Tipis';
  let healthTone = 'is-neutral';
  if (n >= 8 && sqn !== null) {
    if (sqn >= 2.5 && expectancyR >= 0.35) {
      healthLabel = 'Prima';
      healthTone = 'is-pos';
    } else if (sqn >= 1.5 && expectancyR > 0) {
      healthLabel = 'Sehat';
      healthTone = 'is-pos';
    } else if (expectancyR >= 0) {
      healthLabel = 'Cukup';
      healthTone = 'is-warn';
    } else {
      healthLabel = 'Lemah';
      healthTone = 'is-neg';
    }
  } else if (n >= 3) {
    healthLabel = expectancyR > 0 ? 'Positif Awal' : (expectancyR < 0 ? 'Negatif Awal' : 'Impas');
    healthTone = expectancyR > 0 ? 'is-pos' : (expectancyR < 0 ? 'is-neg' : 'is-warn');
  }

  // Recent Edge Drift (last 15 trades vs overall expectancy)
  let driftLabel = 'Stabil';
  let driftTone = 'is-neutral';
  if (n >= 16) {
    const recent = rSeries.slice(-15);
    const recentExp = recent.reduce((s, r) => s + r, 0) / recent.length;
    const delta = recentExp - (equityR / n);
    if (delta >= 0.20) {
      driftLabel = 'Meningkat';
      driftTone = 'is-pos';
    } else if (delta <= -0.25) {
      driftLabel = 'Menurun';
      driftTone = 'is-neg';
    } else {
      driftLabel = 'Stabil';
      driftTone = 'is-neutral';
    }
  } else {
    driftLabel = `${n} trade`;
  }

  const summarizeGroup = (keyFn) => {
    const map = new Map();
    for (const item of realized) {
      const k = keyFn(item);
      const row = map.get(k) || { key: k, n: 0, wins: 0, sumR: 0, grossWin: 0, grossLoss: 0 };
      row.n += 1;
      if (item.pnl.isWin) {
        row.wins += 1;
        row.grossWin += Math.max(0, item.pnl.rr);
      } else {
        row.grossLoss += Math.abs(Math.min(0, item.pnl.rr));
      }
      row.sumR += item.pnl.rr;
      map.set(k, row);
    }
    return Array.from(map.values())
      .map(r => ({
        key: r.key,
        n: r.n,
        winRatePct: Math.round((r.wins / r.n) * 100),
        expectancyR: round(r.sumR / r.n, 2),
        profitFactor: r.grossLoss > 0 ? round(r.grossWin / r.grossLoss, 2) : (r.grossWin > 0 ? 9.99 : 0)
      }))
      .sort((a, b) => b.expectancyR - a.expectancyR || b.n - a.n);
  };

  return {
    closedCount: n,
    wins,
    losses,
    winRatePct,
    totalR,
    expectancyR,
    profitFactor,
    maxDrawdownR: round(maxDdR, 2),
    sqn,
    healthLabel,
    healthTone,
    driftLabel,
    driftTone,
    bySession: summarizeGroup(x => x.session),
    byKind: summarizeGroup(x => x.kind)
  };
}

/**
 * Pillar 5: Macro-to-Mapping Bridge (Kompas Makro USD -> Gold Execution Context)
 * Resolves live Gold Macro Bias (-100..+100) from Market Intel's Kompas Bridge (preferred when fresh)
 * or computes directly from /api/macro-snapshot quotes (DXY, US10Y, VIX, XAU/XAG) using identical weights.
 */
export function computeMacroGoldBridge({
  kompasBridge = null,
  macroSnapshot = null,
  nowMs = Date.now(),
  maxAgeMs = 45 * 60 * 1000
} = {}) {
  const safeNow = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const safeMaxAge = Math.max(60_000, Number(maxAgeMs) || 45 * 60 * 1000);

  const fmtSigned = (v, dp = 2, suffix = '%') => {
    if (!Number.isFinite(v)) return null;
    const sign = v > 0 ? '+' : '';
    return `${sign}${v.toFixed(dp)}${suffix}`;
  };

  const buildTelemetryLine = ({ dxyChangePct, us10yChangeBps, vixPrice, score }) => {
    const parts = [];
    if (Number.isFinite(dxyChangePct)) parts.push(`DXY ${fmtSigned(dxyChangePct, 2, '%')}`);
    if (Number.isFinite(us10yChangeBps)) parts.push(`10Y ${fmtSigned(us10yChangeBps, 1, 'bps')}`);
    if (parts.length < 2 && Number.isFinite(vixPrice)) parts.push(`VIX ${vixPrice.toFixed(1)}`);
    if (!parts.length && Number.isFinite(score)) {
      parts.push(`Kompas ${score > 0 ? '+' : ''}${Math.round(score)}`);
    }
    return parts.join(' · ') || 'Feed makro aktif';
  };

  // 1. Prefer fresh Kompas bridge published by Market Intel (includes released USD calendar actuals)
  if (kompasBridge && typeof kompasBridge === 'object' && Number(kompasBridge.activeFactorCount) > 0) {
    const updatedAt = Number(kompasBridge.updatedAt) || 0;
    const ageMs = updatedAt > 0 ? Math.max(0, safeNow - updatedAt) : Infinity;
    if (ageMs <= safeMaxAge) {
      const score = clamp(Math.round(Number(kompasBridge.score) || 0), -100, 100);
      const isNewsLock = Boolean(kompasBridge.isNewsLockWindow || kompasBridge.tone === 'lock');
      const goldBias = score >= 24 ? 'BULL_GOLD' : (score <= -24 ? 'BEAR_GOLD' : 'NEUTRAL');
      const dxyChangePct = Number.isFinite(num(kompasBridge.dxyChangePct)) ? num(kompasBridge.dxyChangePct) : null;
      const us10yChangeBps = Number.isFinite(num(kompasBridge.us10yChangeBps)) ? num(kompasBridge.us10yChangeBps) : null;
      const vixPrice = Number.isFinite(num(kompasBridge.vixPrice)) ? num(kompasBridge.vixPrice) : null;
      return {
        available: true,
        source: 'KOMPAS',
        stale: false,
        score,
        goldBias,
        isNewsLock,
        activeFactorCount: Number(kompasBridge.activeFactorCount) || 0,
        dxyChangePct,
        us10yChangeBps,
        vixPrice,
        telemetryLine: buildTelemetryLine({ dxyChangePct, us10yChangeBps, vixPrice, score }),
        updatedAt
      };
    }
  }

  // 2. Fallback: compute directly from /api/macro-snapshot quotes (exact parity with kompas-engine.js)
  const quotes = macroSnapshot?.quotes || null;
  if (quotes && typeof quotes === 'object') {
    const snapTs = Number(macroSnapshot._fetchedAt)
      || Date.parse(macroSnapshot.updatedAt || macroSnapshot.fetchedAt || '')
      || safeNow;
    const ageMs = Math.max(0, safeNow - snapTs);
    const stale = ageMs > safeMaxAge;

    let weightedSum = 0;
    let totalWeight = 0;
    let activeFactorCount = 0;

    let dxyChangePct = null;
    if (quotes.dxy && Number.isFinite(num(quotes.dxy.price))) {
      const pct = num(quotes.dxy.changePct) || 0;
      dxyChangePct = round(pct, 2);
      const dir = pct <= -0.15 ? 1 : (pct >= 0.15 ? -1 : 0);
      weightedSum += dir * 35;
      totalWeight += 35;
      activeFactorCount += 1;
    }

    let us10yChangeBps = null;
    if (quotes.us10y && Number.isFinite(num(quotes.us10y.price))) {
      const bps = Number.isFinite(num(quotes.us10y.changeBps))
        ? num(quotes.us10y.changeBps)
        : (Number.isFinite(num(quotes.us10y.prevClose))
          ? Number(((num(quotes.us10y.price) - num(quotes.us10y.prevClose)) * 100).toFixed(1))
          : 0);
      us10yChangeBps = round(bps, 1);
      const dir = bps <= -3.0 ? 1 : (bps >= 3.0 ? -1 : 0);
      weightedSum += dir * 30;
      totalWeight += 30;
      activeFactorCount += 1;
    }

    let vixPrice = null;
    if (quotes.vix && Number.isFinite(num(quotes.vix.price))) {
      const v = num(quotes.vix.price);
      const pct = num(quotes.vix.changePct) || 0;
      vixPrice = round(v, 2);
      let dir = 0;
      if (v >= 20 || pct >= 6) dir = 1;
      else if (v <= 13.5 && pct <= -3) dir = -0.5;
      weightedSum += dir * 15;
      totalWeight += 15;
      activeFactorCount += 1;
    }

    if (quotes.gold && quotes.silver
      && Number.isFinite(num(quotes.gold.changePct))
      && Number.isFinite(num(quotes.silver.changePct))) {
      const gPct = num(quotes.gold.changePct);
      const sPct = num(quotes.silver.changePct);
      let dir = 0;
      if (gPct >= 0.25 && sPct >= 0.25) dir = 0.5;
      else if (gPct <= -0.25 && sPct <= -0.25) dir = -0.5;
      weightedSum += dir * 10;
      totalWeight += 10;
      activeFactorCount += 1;
    }

    if (activeFactorCount > 0 && totalWeight > 0) {
      const score = clamp(Math.round((weightedSum / totalWeight) * 100), -100, 100);
      const goldBias = score >= 24 ? 'BULL_GOLD' : (score <= -24 ? 'BEAR_GOLD' : 'NEUTRAL');
      return {
        available: true,
        source: 'SNAPSHOT',
        stale,
        score,
        goldBias,
        isNewsLock: false,
        activeFactorCount,
        dxyChangePct,
        us10yChangeBps,
        vixPrice,
        telemetryLine: buildTelemetryLine({ dxyChangePct, us10yChangeBps, vixPrice, score }),
        updatedAt: snapTs
      };
    }
  }

  return {
    available: false,
    source: 'OFFLINE',
    stale: true,
    score: 0,
    goldBias: 'OFFLINE',
    isNewsLock: false,
    activeFactorCount: 0,
    dxyChangePct: null,
    us10yChangeBps: null,
    vixPrice: null,
    telemetryLine: 'Menunggu feed DXY/US10Y',
    updatedAt: 0
  };
}

/**
 * Evaluates whether current Macro USD conditions act as Tailwind or Headwind for a Gold BUY/SELL setup.
 */
export function evaluateMacroAlignment(macroBridge, side = 'BUY') {
  const normSide = String(side || 'BUY').toUpperCase() === 'SELL' ? 'SELL' : 'BUY';
  if (!macroBridge || !macroBridge.available) {
    return {
      state: 'OFFLINE',
      label: 'Makro Offline',
      shortLabel: 'Offline',
      detail: macroBridge?.telemetryLine || 'Menunggu feed DXY/US10Y',
      tone: 'is-neutral',
      riskCap: 1.0,
      score: 0
    };
  }

  const score = clamp(Math.round(Number(macroBridge.score) || 0), -100, 100);
  const detail = macroBridge.telemetryLine || `Skor Kompas ${score > 0 ? '+' : ''}${score}`;

  if (macroBridge.isNewsLock) {
    return {
      state: 'NEWS_LOCK',
      label: 'News Lock USD',
      shortLabel: 'News Lock',
      detail,
      tone: 'is-neg',
      riskCap: 0,
      score
    };
  }

  const sideDir = normSide === 'SELL' ? -1 : 1;
  const alignedScore = sideDir * score;

  if (alignedScore >= 24) {
    return {
      state: 'TAILWIND',
      label: 'Makro Tailwind',
      shortLabel: 'Tailwind',
      detail,
      tone: 'is-pos',
      riskCap: 1.0,
      score
    };
  }

  if (alignedScore <= -50) {
    return {
      state: 'STRONG_HEADWIND',
      label: 'Headwind Kuat',
      shortLabel: 'Headwind Kuat',
      detail,
      tone: 'is-neg',
      riskCap: 0.5,
      score
    };
  }

  if (alignedScore <= -24) {
    return {
      state: 'HEADWIND',
      label: 'Makro Headwind',
      shortLabel: 'Headwind',
      detail,
      tone: 'is-warn',
      riskCap: 0.75,
      score
    };
  }

  return {
    state: 'NEUTRAL',
    label: 'Makro Netral',
    shortLabel: 'Netral',
    detail,
    tone: 'is-neutral',
    riskCap: 1.0,
    score
  };
}

export const DAILY_GUARD_SNAPSHOT_KEY = 'amy_daily_guard_snapshot_v1';
const DAILY_GUARD_CONFIG_KEY = 'amy_daily_loss_guard_v1';
const JOURNALS_STORAGE_KEY = 'tradingLibraryManager.journals.v1';

function getWitaTodayKey(nowMs = Date.now()) {
  const shifted = new Date(Number(nowMs) + (8 * 3600 * 1000));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTradeWitaDayKey(trade) {
  const raw = String(trade?.closedAt || trade?.openedAt || trade?.date || '').trim();
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const ts = Date.parse(raw);
  if (Number.isFinite(ts)) return getWitaTodayKey(ts);
  const m = raw.match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '';
}

function normalizeDailyGuardState(raw, fallbackDayKey) {
  if (!raw || typeof raw !== 'object') return null;
  const status = String(raw.status || 'SAFE').toUpperCase();
  const lossCount = Math.max(0, Number(raw.lossCount || 0));
  const maxLosses = Math.max(1, Number(raw.maxLosses || 2));
  const netUsd = Number(raw.netUsd || 0);
  const maxLossUsd = Number(raw.maxLossUsd || 0);
  const dailyLossUsd = Math.max(0, Number(raw.dailyLossUsd ?? (netUsd < 0 ? Math.abs(netUsd) : 0)));
  const remainingLosses = Math.max(0, Number(raw.remainingLosses ?? Math.max(0, maxLosses - lossCount)));
  const locked = status === 'LOCKED' || raw.locked === true;
  const warning = !locked && (status === 'WARNING' || raw.warning === true);
  const normalizedStatus = locked ? 'LOCKED' : warning ? 'WARNING' : (status === 'OFF' ? 'OFF' : 'SAFE');

  let headline = String(raw.headline || '').trim();
  let detail = String(raw.detail || '').trim();
  let shortLabel = 'Batas Aman';
  if (normalizedStatus === 'LOCKED') {
    shortLabel = 'Batas Harian Tercapai';
    if (!headline) headline = 'Daily Circuit Breaker Aktif · Cooling-Off';
    if (!detail) {
      detail = maxLossUsd > 0 && dailyLossUsd >= maxLossUsd
        ? `Rugi hari ini -$${dailyLossUsd.toFixed(0)} mencapai batas -$${maxLossUsd.toFixed(0)}. Hindari entry impulsif hingga besok WITA.`
        : `${lossCount}/${maxLosses} trade SL hari ini. Disarankan berhenti trading untuk melindungi modal.`;
    }
  } else if (normalizedStatus === 'WARNING') {
    shortLabel = `Sisa ${remainingLosses} SL · 0.5x`;
    if (!headline) headline = 'Mode Defensif · Sisa 1 Kesempatan Hari Ini';
    if (!detail) {
      detail = `Tercatat ${lossCount}/${maxLosses} SL hari ini (Net ${netUsd >= 0 ? '+' : '-'}$${Math.abs(netUsd).toFixed(0)}). Risiko otomatis dipotong 0.5x.`;
    }
  }

  return {
    status: normalizedStatus,
    locked,
    warning,
    dayKey: String(raw.dayKey || fallbackDayKey),
    lossCount,
    maxLosses,
    remainingLosses,
    netUsd: Number(netUsd.toFixed(2)),
    dailyLossUsd: Number(dailyLossUsd.toFixed(2)),
    maxLossUsd: Number(maxLossUsd.toFixed(2)),
    headline,
    detail,
    shortLabel
  };
}

/**
 * Cross-module Adaptive Daily Drawdown Circuit Breaker reader.
 * Reads live WITA snapshot persisted by Jurnal, or computes directly from
 * `amy_daily_loss_guard_v1` + `tradingLibraryManager.journals.v1` (excluding backtest-lab).
 * Automatically resets to SAFE when a new WITA trading day starts.
 */
export function readDailyCircuitBreaker(storage = null, nowMs = Date.now()) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  const todayKey = getWitaTodayKey(nowMs);
  const safeDefault = normalizeDailyGuardState({ status: 'SAFE', dayKey: todayKey, lossCount: 0, maxLosses: 2, netUsd: 0 }, todayKey);
  if (!store || typeof store.getItem !== 'function') return safeDefault;

  try {
    const snapRaw = store.getItem(DAILY_GUARD_SNAPSHOT_KEY);
    if (snapRaw) {
      const snap = JSON.parse(snapRaw);
      if (snap && snap.dayKey === todayKey && typeof snap.status === 'string') {
        return normalizeDailyGuardState(snap, todayKey);
      }
    }
  } catch { /* fallback to direct computation */ }

  try {
    const cfgRaw = store.getItem(DAILY_GUARD_CONFIG_KEY);
    const cfg = cfgRaw ? JSON.parse(cfgRaw) : { enabled: true, maxLosses: 2, maxLossUsd: 0 };
    if (cfg && cfg.enabled === false) {
      return normalizeDailyGuardState({ status: 'OFF', dayKey: todayKey }, todayKey);
    }
    const maxLosses = Math.max(1, Number(cfg?.maxLosses || 2));
    const maxLossUsd = Math.max(0, Number(cfg?.maxLossUsd || 0));

    const journalsRaw = store.getItem(JOURNALS_STORAGE_KEY);
    if (!journalsRaw) return normalizeDailyGuardState({ status: 'SAFE', dayKey: todayKey, maxLosses, maxLossUsd }, todayKey);
    const journals = JSON.parse(journalsRaw);
    if (!Array.isArray(journals) || !journals.length) {
      return normalizeDailyGuardState({ status: 'SAFE', dayKey: todayKey, maxLosses, maxLossUsd }, todayKey);
    }

    let lossCount = 0;
    let netUsd = 0;
    for (const j of journals) {
      if (!j || j.id === 'backtest-lab' || !Array.isArray(j.trades)) continue;
      for (const t of j.trades) {
        if (!t || getTradeWitaDayKey(t) !== todayKey) continue;
        const pnl = Number(t.pnl ?? t.netPnl ?? t.profit ?? 0);
        if (!Number.isFinite(pnl)) continue;
        netUsd += pnl;
        const res = String(t.result || '').toUpperCase();
        if (res === 'LOSS' || res === 'SL' || (res !== 'WIN' && res !== 'TP' && res !== 'BE' && pnl < -0.001)) {
          lossCount += 1;
        }
      }
    }

    const dailyLossUsd = netUsd < 0 ? Math.abs(netUsd) : 0;
    const hitCount = lossCount >= maxLosses;
    const hitUsd = maxLossUsd > 0 && dailyLossUsd >= maxLossUsd;
    const nearCount = !hitCount && (maxLosses - lossCount === 1) && lossCount > 0;
    const nearUsd = !hitUsd && maxLossUsd > 0 && dailyLossUsd >= maxLossUsd * 0.7;

    const status = (hitCount || hitUsd) ? 'LOCKED' : (nearCount || nearUsd) ? 'WARNING' : 'SAFE';
    return normalizeDailyGuardState({
      status,
      dayKey: todayKey,
      lossCount,
      maxLosses,
      remainingLosses: Math.max(0, maxLosses - lossCount),
      netUsd,
      dailyLossUsd,
      maxLossUsd
    }, todayKey);
  } catch {
    return safeDefault;
  }
}

if (typeof window !== 'undefined') {
  window.AmyMappingQuant = {
    computeQuantRegime,
    computeEmpiricalEdge,
    computeDynamicRiskSizing,
    computeQuantHealthScorecard,
    computeMacroGoldBridge,
    evaluateMacroAlignment,
    readDailyCircuitBreaker,
    DAILY_GUARD_SNAPSHOT_KEY
  };
}

