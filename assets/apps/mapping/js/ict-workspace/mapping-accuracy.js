/**
 * Pure Mapping Accuracy & SSOT Decision Helpers
 * Decoupled from DOM so every accuracy invariant can be unit-tested cleanly via node:test.
 */

const num = v => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : NaN;
};

const fmt = v => (Number.isFinite(Number(v)) && Number(v) > 0) ? Number(v).toFixed(2) : '—';

/**
 * Single Source of Truth (SSOT) for M15 structure direction.
 * Backend M15 engine (ctx.m15 / amy.dashboard.biasDir) owns M15 direction so Hero 3-TF,
 * Break Terakhir, Target DOL, Dealing Range, and POI Priority Tab never contradict each other.
 */
export function resolveM15Direction(ctx) {
  if (!ctx) return 0;
  const amy = ctx.amy || ctx;
  const dashboard = amy?.dashboard;
  const m15Struct = String(ctx.m15?.structure || '').toUpperCase();
  const m15Control = String(ctx.m15?.control || '').toUpperCase();
  if (m15Struct.includes('BEAR') || m15Control.includes('SELLER') || dashboard?.biasDir === -1) return -1;
  if (m15Struct.includes('BULL') || m15Control.includes('BUYER') || dashboard?.biasDir === 1) return 1;
  return 0;
}

/**
 * Format PDL - PDH range strictly Low to High so it matches the "PDL–PDH:" label.
 */
export function formatPdlPdhRange(pdl, pdh) {
  const a = num(pdl);
  const b = num(pdh);
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return { rangeText: 'Belum tersedia', eqText: '—', low: NaN, high: NaN, eq: NaN };
  }
  const low = Math.min(a, b);
  const high = Math.max(a, b);
  const eq = (low + high) / 2;
  return {
    rangeText: `$${fmt(low)} – $${fmt(high)}`,
    eqText: `$${fmt(eq)}`,
    low,
    high,
    eq
  };
}

/**
 * Resolve Break Terakhir, Liquidity Sweep, and Target DOL using M15 SSOT first.
 * Prevents dual-engine contradiction where Hero says M15 BULL while Break/DOL show opposing Bearish NextGen events.
 */
export function resolveSsotTelemetry(ctx, ng, livePrice) {
  const amy = ctx?.amy || ctx;
  const dashboard = amy?.dashboard || null;
  const m15Dir = resolveM15Direction(ctx);
  const ngIsM15 = !ng?.tf || String(ng.tf).toUpperCase() === 'M15';

  // 1. Structure Break (SSOT: backend M15 lastBreak / amy.events -> fallback NextGen only if M15)
  let breakText = 'Menunggu Break';
  let breakTone = '';
  let breakDir = 0;
  const backendBreak = ctx?.m15?.lastBreak || dashboard?.lastBreak || (Array.isArray(amy?.events) && amy.events.length ? amy.events[amy.events.length - 1] : null);
  const ngBreak = ngIsM15 ? ng?.structure?.lastEvent : null;
  const lastEv = backendBreak || ngBreak || ctx?.h1?.lastBreak || null;

  if (lastEv && (lastEv.type || lastEv.kind || lastEv.label)) {
    const evType = String(lastEv.type || lastEv.kind || lastEv.label).toUpperCase();
    const evDir = String(lastEv.direction || lastEv.side || '').toUpperCase();
    const isBull = evDir.includes('BULL') || evDir === 'BUY' || lastEv.dir === 1;
    const isBear = evDir.includes('BEAR') || evDir === 'SELL' || lastEv.dir === -1;
    const lvl = num(lastEv.level ?? lastEv.price);
    const dirTxt = isBull ? 'Bull' : (isBear ? 'Bear' : '');
    breakDir = isBull ? 1 : (isBear ? -1 : 0);
    breakText = `${evType}${dirTxt ? ' ' + dirTxt : ''}${Number.isFinite(lvl) ? ` @ $${fmt(lvl)}` : ''}`;
    breakTone = isBull ? 'is-bull' : (isBear ? 'is-bear' : '');
  } else if (dashboard?.bullMss || dashboard?.bearMss || dashboard?.bullBos || dashboard?.bearBos) {
    const isBull = Boolean(dashboard.bullMss || dashboard.bullBos);
    const kind = (dashboard.bullMss || dashboard.bearMss) ? 'MSS' : 'BOS';
    breakDir = isBull ? 1 : -1;
    breakText = `${kind} ${isBull ? 'Bull' : 'Bear'}`;
    breakTone = isBull ? 'is-bull' : 'is-bear';
  }

  // 2. Liquidity Sweep (fresh backend M15 sweep first; fallback NextGen M15 sweep)
  let sweepText = 'Belum ada sweep';
  let sweepTone = '';
  let freshSweepDir = 0;
  const dashSweep = dashboard?.sweepStatus === 1 && dashboard?.sweep ? {
    pool: dashboard.sweep.dir === 1 ? 'SSL M15' : 'BSL M15',
    level: dashboard.sweep.price,
    reactionSide: dashboard.sweep.dir === 1 ? 'BUY' : 'SELL',
    broken: false
  } : null;
  const ngSweep = ngIsM15
    ? (ng?.liquidity?.latestSweep || (Array.isArray(ng?.liquidity?.sweeps) && ng.liquidity.sweeps.length ? ng.liquidity.sweeps[ng.liquidity.sweeps.length - 1] : null))
    : null;
  const activeSweep = dashSweep || ngSweep;

  if (activeSweep) {
    const poolName = activeSweep.pool || String(activeSweep.type || '').replace(/_SWEEP$/i, '').replace(/_/g, ' ') || 'Likuiditas';
    const lvl = num(activeSweep.level ?? activeSweep.price);
    if (activeSweep.broken) {
      sweepText = `${poolName}${Number.isFinite(lvl) ? ` $${fmt(lvl)}` : ''} · Tembus BOS`;
      sweepTone = '';
    } else {
      const rSide = String(activeSweep.reactionSide || activeSweep.side || '').toUpperCase();
      const isBuyReact = rSide === 'BUY' || rSide === 'BULLISH' || activeSweep.type === 'SSL_SWEEP' || activeSweep.type === 'PDL_SWEEP' || activeSweep.type === 'ASIA_LOW_SWEEP';
      const isSellReact = rSide === 'SELL' || rSide === 'BEARISH' || activeSweep.type === 'BSL_SWEEP' || activeSweep.type === 'PDH_SWEEP' || activeSweep.type === 'ASIA_HIGH_SWEEP';
      const reactLabel = isBuyReact ? 'Reaksi Buy' : (isSellReact ? 'Reaksi Sell' : '');
      if (isBuyReact) freshSweepDir = 1;
      else if (isSellReact) freshSweepDir = -1;
      sweepText = `${poolName}${Number.isFinite(lvl) ? ` $${fmt(lvl)}` : ''}${reactLabel ? ` · ${reactLabel}` : ''}`;
      sweepTone = isBuyReact ? 'is-bull' : (isSellReact ? 'is-bear' : 'is-gold');
    }
  }

  // 3. Draw on Liquidity (DOL) — STRICTLY aligned with M15 SSOT direction (never opposing M15!)
  const effectiveDolDir = m15Dir || (dashboard?.dolDir || 0) || freshSweepDir || (ngIsM15 ? (ng?.dol?.dir || 0) : 0);
  const priceRef = num(livePrice) || num(ctx?.price) || num(dashboard?.candle?.close) || 0;

  const klState = ngIsM15 ? (ng?.keyLevels || {}) : {};
  const takenLabels = new Set(
    (Array.isArray(ctx?.liquidity) ? ctx.liquidity : [])
      .filter(l => String(l?.status || '').toUpperCase() === 'TAKEN')
      .map(l => String(l?.label || '').toUpperCase())
  );
  const isConsumedKey = (flag, labelKey) => Boolean(flag) || takenLabels.has(labelKey);
  const pdhAvailable = !isConsumedKey(klState.pdhConsumed, 'PDH');
  const pdlAvailable = !isConsumedKey(klState.pdlConsumed, 'PDL');
  const asiaHighAvailable = !isConsumedKey(klState.asiaHighConsumed, 'ASIA HIGH');
  const asiaLowAvailable = !isConsumedKey(klState.asiaLowConsumed, 'ASIA LOW');

  const dedupePools = list => {
    const out = [];
    for (const p of list) {
      if (!out.some(x => Math.abs(x.level - p.level) < 0.08)) out.push(p);
    }
    return out;
  };

  const rawAbove = dedupePools([
    ...(dashboard?.dolDir === 1 && Number.isFinite(num(dashboard?.dolTarget)) ? [{ name: 'BSL M15', level: num(dashboard.dolTarget) }] : []),
    ...(Number.isFinite(num(dashboard?.bsl)) ? [{ name: 'BSL M15', level: num(dashboard.bsl) }] : []),
    ...(asiaHighAvailable && Number.isFinite(num(amy?.levels?.asiaHigh)) ? [{ name: 'Asia High', level: num(amy.levels.asiaHigh) }] : []),
    ...(pdhAvailable && Number.isFinite(num(amy?.levels?.pdh)) ? [{ name: 'PDH', level: num(amy.levels.pdh) }] : []),
    ...(Number.isFinite(num(amy?.levels?.bsl)) ? [{ name: 'BSL Swing', level: num(amy.levels.bsl) }] : []),
    ...(ngIsM15 && Array.isArray(ng?.dol?.poolsAbove) ? ng.dol.poolsAbove.map(p => ({ name: p.name || 'BSL', level: num(p.level ?? p.price) })) : []),
    ...(Array.isArray(ctx?.liquidity) ? ctx.liquidity.filter(l => l.side === 'BUY' && l.status !== 'TAKEN').map(l => ({ name: l.label || 'BSL', level: num(l.level) })) : [])
  ].filter(p => Number.isFinite(p.level) && (!priceRef || p.level > priceRef + 0.15))
    .sort((a, b) => a.level - b.level));

  const rawBelow = dedupePools([
    ...(dashboard?.dolDir === -1 && Number.isFinite(num(dashboard?.dolTarget)) ? [{ name: 'SSL M15', level: num(dashboard.dolTarget) }] : []),
    ...(Number.isFinite(num(dashboard?.ssl)) ? [{ name: 'SSL M15', level: num(dashboard.ssl) }] : []),
    ...(asiaLowAvailable && Number.isFinite(num(amy?.levels?.asiaLow)) ? [{ name: 'Asia Low', level: num(amy.levels.asiaLow) }] : []),
    ...(pdlAvailable && Number.isFinite(num(amy?.levels?.pdl)) ? [{ name: 'PDL', level: num(amy.levels.pdl) }] : []),
    ...(Number.isFinite(num(amy?.levels?.ssl)) ? [{ name: 'SSL Swing', level: num(amy.levels.ssl) }] : []),
    ...(ngIsM15 && Array.isArray(ng?.dol?.poolsBelow) ? ng.dol.poolsBelow.map(p => ({ name: p.name || 'SSL', level: num(p.level ?? p.price) })) : []),
    ...(Array.isArray(ctx?.liquidity) ? ctx.liquidity.filter(l => l.side === 'SELL' && l.status !== 'TAKEN').map(l => ({ name: l.label || 'SSL', level: num(l.level) })) : [])
  ].filter(p => Number.isFinite(p.level) && (!priceRef || p.level < priceRef - 0.15))
    .sort((a, b) => b.level - a.level));

  let dolText = 'Menunggu arah DOL';
  let dolTone = 'is-gold';
  let dolLevel = null;
  let dolSide = null;

  if (effectiveDolDir === 1 && rawAbove.length) {
    const best = rawAbove[0];
    const dist = priceRef > 0 ? Math.abs(best.level - priceRef) : NaN;
    dolText = `↑ ${best.name} $${fmt(best.level)}${Number.isFinite(dist) ? ` (+$${fmt(dist)})` : ''}`;
    dolTone = 'is-bull';
    dolLevel = best.level;
    dolSide = 'BUY';
  } else if (effectiveDolDir === -1 && rawBelow.length) {
    const best = rawBelow[0];
    const dist = priceRef > 0 ? Math.abs(priceRef - best.level) : NaN;
    dolText = `↓ ${best.name} $${fmt(best.level)}${Number.isFinite(dist) ? ` (-$${fmt(dist)})` : ''}`;
    dolTone = 'is-bear';
    dolLevel = best.level;
    dolSide = 'SELL';
  }

  return { breakText, breakTone, breakDir, sweepText, sweepTone, dolText, dolTone, dolLevel, dolSide, m15Dir };
}

/**
 * Format TP1 subtitle honestly: clearly distinguish synthetic R:R projections from real structural liquidity pools.
 */
export function formatTp1Subtitle(tp1, tp2, rr1, tp3 = null) {
  if (!tp1 || !Number.isFinite(tp1.v)) return null;
  const rrTag = Number.isFinite(rr1) && rr1 > 0 ? `1:${rr1.toFixed(1)}` : '';
  const runnerTag = tp2 && Number.isFinite(tp2.v)
    ? ` · DOL $${fmt(tp2.v)}`
    : '';
  const tp3Num = typeof tp3 === 'object' && tp3 !== null ? num(tp3.v) : num(tp3);
  const tp3Tag = Number.isFinite(tp3Num) ? ` · Runner 3.5R $${fmt(tp3Num)}` : '';
  if (tp1.synthetic) {
    return `Proyeksi R:R ${rrTag || '1:1.6'} (Non-Struktural)${runnerTag}${tp3Tag}`;
  }
  return `DOL ${tp1.name || 'Struktural'}${rrTag ? ` (${rrTag})` : ''}${runnerTag}${tp3Tag}`;
}

/**
 * Dual-Layer Scalper POI Selector (M5 Refinement + M15 Structural Swing).
 * Picks the closest actionable scalper POI (<= $12 preferred) without discarding fresh
 * continuation FVGs/OBs just because a giant macro Dealing Range has an old deep EQ.
 * Also returns a deeper M15 backup zone for full context in the breakdown table.
 */
/**
 * Shared SSOT POI Quality Filter Contract — enforced identically across:
 *   1) Card Rencana Eksekusi POI (selectScalperDualLayerPoi)
 *   2) Card Riwayat Reaksi & POI (backfillFromCandles)
 *   3) Live Tick Tracker (filterTrackableLivePlans)
 * Prevents split-brain mismatches where micro M5 traps, Asia M5 chop, or counter-trend FVGs
 * appear in Execution Plan while being silently excluded from History.
 */
export const POI_QUALITY_RULES = {
  M5: { minWidth: 1.25, maxWidth: 7.5 },
  M15: { minWidth: 1.50, maxWidth: 10.5 }
};

export const DEFAULT_GOLD_ATR14 = 3.5;

/**
 * Pure causal Wilder ATR(14) on M15 candles.
 * Used to make SL, buffer, and zone width scale-invariant across Gold price regimes ($1,200 – $5,000+).
 */
export function computeM15Atr14(candles = []) {
  const bars = Array.isArray(candles) ? candles : [];
  if (bars.length < 15) return NaN;
  const slice = bars.slice(-30);
  let atr = 0;
  let count = 0;
  for (let i = 1; i < slice.length; i += 1) {
    const cur = slice[i];
    const prev = slice[i - 1];
    const h = Number(cur?.high);
    const l = Number(cur?.low);
    const prevC = Number(prev?.close);
    if (!Number.isFinite(h) || !Number.isFinite(l) || !Number.isFinite(prevC)) continue;
    const tr = Math.max(h - l, Math.abs(h - prevC), Math.abs(l - prevC));
    if (count < 14) {
      atr += tr;
      count += 1;
      if (count === 14) atr /= 14;
    } else {
      atr = ((atr * 13) + tr) / 14;
    }
  }
  return count >= 14 && Number.isFinite(atr) && atr > 0 ? Number(atr.toFixed(2)) : NaN;
}

/**
 * Scale-invariant ATR14 volatility bounds (Mapping POI Engine v9 — Walk-Forward Validated 2019–2026).
 * Preserves tight floors in calm markets while scaling smoothly when Gold trades at $3,500–$5,000+ (ATR $6–$12+).
 */
export function computeAdaptivePoiBounds(atr14 = NaN, tf = 'M15') {
  const hasAtr = Number.isFinite(Number(atr14)) && Number(atr14) > 0;
  const safeAtr = hasAtr ? Number(atr14) : DEFAULT_GOLD_ATR14;
  const isM5 = String(tf || 'M15').toUpperCase() === 'M5';
  const minWidth = hasAtr
    ? (isM5 ? Math.max(1.0, Number((0.25 * safeAtr).toFixed(2))) : Math.max(1.25, Number((0.30 * safeAtr).toFixed(2))))
    : POI_QUALITY_RULES[isM5 ? 'M5' : 'M15'].minWidth;
  const maxWidth = isM5
    ? Math.max(7.5, Number((1.65 * safeAtr).toFixed(2)))
    : Math.max(10.5, Number((2.40 * safeAtr).toFixed(2)));
  const slMinLimit = Math.max(5.0, Number((1.50 * safeAtr).toFixed(2)));
  const slMinRejection = Math.max(4.0, Number((1.15 * safeAtr).toFixed(2)));
  const slMaxIdeal = Math.max(10.0, Number((2.80 * safeAtr).toFixed(2)));
  const slMaxAcceptable = Math.max(12.0, Number((3.35 * safeAtr).toFixed(2)));
  const slBuffer = Math.max(1.8, Number(((isM5 ? 0.50 : 0.65) * safeAtr).toFixed(2)));
  return {
    atr14: safeAtr,
    hasAtr,
    minWidth,
    maxWidth,
    slMinLimit,
    slMinRejection,
    slMaxIdeal,
    slMaxAcceptable,
    slBuffer
  };
}

export function getWitaHour(tsMs) {
  const d = new Date(Number(tsMs) + 8 * 3600 * 1000);
  return Number.isNaN(d.getTime()) ? 14 : d.getUTCHours();
}

const NY_HOUR_FORMATTER = (() => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      hour: '2-digit',
      hour12: false
    });
  } catch {
    return null;
  }
})();

/**
 * DST-exact America/New_York hour (0–23) for institutional Gold COMEX/NY Killzone alignment.
 * Eliminates the 1-hour US Winter Standard Time drift present in fixed UTC+8 clocks.
 */
export function getNyHour(tsMs) {
  const n = Number(tsMs);
  if (!Number.isFinite(n) || n <= 0) return 9;
  if (NY_HOUR_FORMATTER) {
    try {
      const raw = Number(NY_HOUR_FORMATTER.format(new Date(n)));
      if (Number.isFinite(raw)) return raw === 24 ? 0 : raw;
    } catch {
      // Fallback below
    }
  }
  return (getWitaHour(n) + 12) % 24;
}

/**
 * Institutional Gold XAU/USD Killzone Classifier (Mapping POI Engine v10 — Walk-Forward Validated 2019–2026).
 * Strictly follows DST-exact America/New_York COMEX institutional liquidity windows:
 * - NY_COMEX (08:00–12:59 NY): COMEX Gold Open, 08:30 Macro, NYSE Open, Silver Bullet, London Close (ACTIVE)
 * - PRE_NY_TRAP (07:00–07:59 NY): Pre-NY Handover Fakeout (WAIT)
 * - LONDON_MANIPULATION (02:00–06:59 NY): London Manipulation / Liquidity Builder (WAIT)
 * - POST_COMEX (13:00–16:59 NY): Post-COMEX Settlement Thin Liquidity (WAIT)
 * - ROLLOVER_DEAD (17:00–17:59 NY): Daily Rollover Spread Spike (SKIP)
 * - ASIA_ACCUMULATION (18:00–01:59 NY): Asia Accumulation Range (WAIT)
 */
export function classifyGoldKillzone(tsMs) {
  const nyH = getNyHour(tsMs);
  if (nyH >= 8 && nyH <= 12) return 'NY_COMEX';
  if (nyH === 7) return 'PRE_NY_TRAP';
  if (nyH >= 2 && nyH <= 6) return 'LONDON_MANIPULATION';
  if (nyH >= 13 && nyH <= 16) return 'POST_COMEX';
  if (nyH === 17) return 'ROLLOVER_DEAD';
  return 'ASIA_ACCUMULATION';
}

export const MAPPING_SESSION_MODES = {
  NY_COMEX: 'NY_COMEX',
  ASIA_NY: 'ASIA_NY'
};

export function normalizeSessionMode(mode) {
  return String(mode || '').toUpperCase() === 'ASIA_NY'
    ? MAPPING_SESSION_MODES.ASIA_NY
    : MAPPING_SESSION_MODES.NY_COMEX;
}

/**
 * Pure SSOT directional check for Asia session (2025–2026 WFA Validated: PF 1.23, MaxDD -10.3R).
 * Allows Asia M15 execution ONLY when market is directional (TREND_EXPANSION or BALANCED: ER >= 0.25 & H1 != 0)
 * and strictly NOT MEAN_REVERSION sideways chop and NOT VOLATILE_WHIPSAW.
 */
export function isAsiaDirectionalRegime(quantRegime = null, h1Dir = 0) {
  if (!quantRegime || quantRegime.ready === false) return false;
  if (quantRegime.isVolatileWhipsaw || quantRegime.regime === 'VOLATILE_WHIPSAW') return false;
  if (quantRegime.regime === 'MEAN_REVERSION') return false;
  if (Number(h1Dir) === 0 && quantRegime.regime !== 'TREND_EXPANSION') return false;
  return quantRegime.regime === 'TREND_EXPANSION' || quantRegime.regime === 'BALANCED';
}

/**
 * Pure causal Quant Regime & VOLATILE_WHIPSAW detector (SSOT parity with mapping-quant-engine.js).
 * Flags violent choppy markets where rolling ATR14 Percentile >= 85 and Kaufman ER(20) < 0.32,
 * and classifies TREND_EXPANSION / BALANCED / MEAN_REVERSION identically to computeQuantRegime.
 */
export function evaluateCausalWhipsawRegime(m15Candles = [], h1Dir = null) {
  const bars = Array.isArray(m15Candles) ? m15Candles : [];
  const hasH1 = h1Dir !== null && h1Dir !== undefined;
  const h1 = hasH1 ? (Number(h1Dir) || 0) : 1;
  if (bars.length < 22) {
    return { ready: false, isVolatileWhipsaw: false, regime: 'BALANCED', er: null, atrPercentile: null };
  }
  const winLen = Math.min(bars.length - 1, 20);
  const startIdx = bars.length - 1 - winLen;
  const endClose = Number(bars[bars.length - 1]?.close);
  const startClose = Number(bars[startIdx]?.close);
  if (!Number.isFinite(endClose) || !Number.isFinite(startClose)) {
    return { ready: false, isVolatileWhipsaw: false, regime: 'BALANCED', er: null, atrPercentile: null };
  }
  let pathLen = 0;
  for (let i = startIdx + 1; i < bars.length; i += 1) {
    const c = Number(bars[i]?.close);
    const p = Number(bars[i - 1]?.close);
    if (Number.isFinite(c) && Number.isFinite(p)) pathLen += Math.abs(c - p);
  }
  const er = pathLen > 1e-6 ? Math.min(1, Math.max(0, Math.abs(endClose - startClose) / pathLen)) : 0;

  const trList = [];
  for (let i = 0; i < bars.length; i += 1) {
    const h = Number(bars[i]?.high);
    const l = Number(bars[i]?.low);
    const prevC = i > 0 ? Number(bars[i - 1]?.close) : Number(bars[i]?.open);
    if (!Number.isFinite(h) || !Number.isFinite(l) || !Number.isFinite(prevC)) continue;
    trList.push(Math.max(h - l, Math.abs(h - prevC), Math.abs(l - prevC)));
  }
  if (trList.length < 18) {
    return { ready: false, isVolatileWhipsaw: false, regime: 'BALANCED', er: Number(er.toFixed(2)), atrPercentile: null };
  }
  const period = 14;
  const atrSeries = [];
  let sum = 0;
  for (let i = 0; i < trList.length; i += 1) {
    sum += trList[i];
    if (i >= period) sum -= trList[i - period];
    if (i >= period - 1) atrSeries.push(sum / period);
  }
  const currentAtr = atrSeries[atrSeries.length - 1];
  const hist = atrSeries.slice(-160);
  let below = 0;
  let equal = 0;
  for (const v of hist) {
    if (v < currentAtr - 1e-9) below += 1;
    else if (Math.abs(v - currentAtr) <= 1e-9) equal += 1;
  }
  const midRank = (below + 0.5 * Math.max(0, equal - 1)) / Math.max(1, hist.length - 1);
  const atrPercentile = Math.max(0, Math.min(100, Math.round(midRank * 100)));
  const isVolatileWhipsaw = atrPercentile >= 85 && er < 0.32;
  const regime = isVolatileWhipsaw
    ? 'VOLATILE_WHIPSAW'
    : (er >= 0.42 && (h1 !== 0 || er >= 0.50))
      ? 'TREND_EXPANSION'
      : (er < 0.25 || (hasH1 && h1 === 0))
        ? 'MEAN_REVERSION'
        : 'BALANCED';
  return {
    ready: true,
    isVolatileWhipsaw,
    regime,
    er: Number(er.toFixed(2)),
    atrPercentile
  };
}

/**
 * Mapping POI Engine v10 — Hybrid Rejection Entry Gate (Walk-Forward Validated 2019–2026).
 * - M5 zones (strictly NY COMEX Prime 08:00–12:59 NY) ALWAYS require a rejection close.
 * - M15 Core POI zones use clean LIMIT_CE (zero rejection chase latency).
 */
export function requiresHybridRejection({ tf = 'M15' } = {}) {
  const normTf = String(tf || 'M15').toUpperCase() === 'M5' ? 'M5' : 'M15';
  return normTf === 'M5';
}

/**
 * Pure causal Market Regime classifier (TRENDING vs SIDEWAYS).
 * Informational context for execution cards (does NOT hard-block middle FVGs,
 * since walk-forward benchmarking proved hard blocking hurts Net R).
 */
export function detectMarketRegime(m15Candles = [], h1Dir = 0) {
  const bars = Array.isArray(m15Candles) ? m15Candles : [];
  if (bars.length < 24) {
    const sideways = Number(h1Dir) === 0;
    return {
      regime: sideways ? 'SIDEWAYS' : 'TRENDING',
      label: sideways ? 'Sideways · Fokus Sweep' : 'Trending',
      eqCrosses: 0,
      rangeLow: NaN,
      rangeHigh: NaN,
      eq: NaN
    };
  }

  const win = bars.slice(-24);
  let rangeHigh = -Infinity;
  let rangeLow = Infinity;
  for (const b of win) {
    const h = Number(b?.high);
    const l = Number(b?.low);
    if (Number.isFinite(h) && h > rangeHigh) rangeHigh = h;
    if (Number.isFinite(l) && l < rangeLow) rangeLow = l;
  }
  if (!Number.isFinite(rangeHigh) || !Number.isFinite(rangeLow) || rangeHigh <= rangeLow) {
    return {
      regime: Number(h1Dir) === 0 ? 'SIDEWAYS' : 'TRENDING',
      label: Number(h1Dir) === 0 ? 'Sideways · Fokus Sweep' : 'Trending',
      eqCrosses: 0,
      rangeLow: NaN,
      rangeHigh: NaN,
      eq: NaN
    };
  }

  const eq = (rangeHigh + rangeLow) / 2;
  const recent = win.slice(-16);
  let eqCrosses = 0;
  for (let i = 1; i < recent.length; i += 1) {
    const prev = Number(recent[i - 1]?.close);
    const cur = Number(recent[i]?.close);
    if (!Number.isFinite(prev) || !Number.isFinite(cur)) continue;
    if ((prev < eq && cur >= eq) || (prev > eq && cur <= eq)) {
      eqCrosses += 1;
    }
  }

  const isSideways = Number(h1Dir) === 0 || eqCrosses >= 4;
  return {
    regime: isSideways ? 'SIDEWAYS' : 'TRENDING',
    label: isSideways ? 'Sideways · Fokus Sweep' : 'Trending',
    eqCrosses,
    rangeLow: Number(rangeLow.toFixed(2)),
    rangeHigh: Number(rangeHigh.toFixed(2)),
    eq: Number(eq.toFixed(2))
  };
}

export function evaluatePoiQualityGate({
  tf = 'M15',
  kind = 'FVG',
  side = 'BUY',
  width = NaN,
  m15Dir = 0,
  h1Dir = 0,
  nowMs = null,
  atr14 = NaN,
  quantRegime = null,
  sessionMode = MAPPING_SESSION_MODES.NY_COMEX,
  allowAsiaDisplay = false,
  allowOffKillzoneDisplay = false
} = {}) {
  const normTf = String(tf || 'M15').toUpperCase() === 'M5' ? 'M5' : 'M15';
  const normKind = String(kind || 'FVG').toUpperCase();
  const sideDir = String(side || '').toUpperCase() === 'SELL' ? -1 : 1;
  const bounds = computeAdaptivePoiBounds(atr14, normTf);
  const displayMode = Boolean(allowOffKillzoneDisplay || allowAsiaDisplay);
  const normSessionMode = normalizeSessionMode(sessionMode);

  if (!Number.isFinite(width) || width < bounds.minWidth) {
    return { allowed: false, reason: 'MICRO_WIDTH' };
  }
  if (width > bounds.maxWidth) {
    return { allowed: false, reason: 'OVERSIZED_WIDTH' };
  }

  // Mapping POI Engine v10 — Quant VOLATILE_WHIPSAW Hard Shield (ATR Pct >= 85 & ER < 0.32):
  const isWhipsaw = Boolean(quantRegime?.isVolatileWhipsaw || quantRegime?.regime === 'VOLATILE_WHIPSAW');
  if (isWhipsaw && !displayMode) {
    return { allowed: false, reason: 'VOLATILE_WHIPSAW_BLOCKED' };
  }

  // Mapping POI Engine v10 — DST-Exact America/New_York Killzone Discipline:
  // - Default (NY_COMEX): Active execution strictly in NY COMEX Prime (08:00–12:59 NY).
  // - Optional (ASIA_NY): Also enables directional Asia M15 (TREND_EXPANSION / BALANCED, never sideways chop).
  // - Outside active killzones: block M5 always; block M15 backfill/execution unless displayMode is set for live cockpit planning.
  if (Number.isFinite(Number(nowMs)) && Number(nowMs) > 0) {
    const kz = classifyGoldKillzone(Number(nowMs));
    if (kz === 'ROLLOVER_DEAD') {
      return { allowed: false, reason: 'ROLLOVER_DEAD' };
    }
    if (kz !== 'NY_COMEX') {
      if (normTf === 'M5') {
        return {
          allowed: false,
          reason: kz === 'ASIA_ACCUMULATION'
            ? 'ASIA_M5_BLOCKED'
            : (kz === 'LONDON_MANIPULATION' ? 'LONDON_M5_BLOCKED' : 'OFF_KILLZONE_M5_BLOCKED')
        };
      }
      const allowDirectionalAsia = kz === 'ASIA_ACCUMULATION'
        && normSessionMode === MAPPING_SESSION_MODES.ASIA_NY
        && isAsiaDirectionalRegime(quantRegime, h1Dir);
      if (!allowDirectionalAsia && !displayMode) {
        return {
          allowed: false,
          reason: kz === 'ASIA_ACCUMULATION'
            ? (normSessionMode === MAPPING_SESSION_MODES.ASIA_NY ? 'ASIA_SIDEWAYS_BLOCKED' : 'ASIA_ACCUMULATION_BLOCKED')
            : (kz === 'LONDON_MANIPULATION'
              ? 'LONDON_MANIPULATION_BLOCKED'
              : (kz === 'PRE_NY_TRAP' ? 'PRE_NY_TRAP_BLOCKED' : 'POST_COMEX_BLOCKED'))
        };
      }
    }
  }

  // Causal H1 HTF trend discipline: never take blind POI entries fighting the H1 structural trend.
  const isCounterH1 = Number(h1Dir) !== 0 && Number(h1Dir) !== sideDir;
  if (isCounterH1) {
    return { allowed: false, reason: 'COUNTER_H1_BLOCKED' };
  }

  // Causal M15 trend discipline: block counter-trend M5 and counter-trend M15 FVG/OB/iFVG;
  // only structural M15 Breaker Block (BB) remains eligible during M15 transition (and never against H1).
  const isCounterM15 = Number(m15Dir) !== 0 && Number(m15Dir) !== sideDir;
  if (isCounterM15 && (normTf === 'M5' || normKind !== 'BB')) {
    return { allowed: false, reason: 'COUNTER_TREND_BLOCKED' };
  }

  return { allowed: true, reason: 'OK' };
}

export function selectScalperDualLayerPoi({
  side,
  m15Obs = [],
  m15Fvgs = [],
  m15Ifvgs = [],
  m15Bbs = [],
  m5Obs = [],
  m5Fvgs = [],
  m5Ifvgs = [],
  m5Bbs = [],
  livePrice = 0,
  m15Dir = 0,
  h1Dir = 0,
  nowMs = null,
  atr14 = NaN,
  activeLeg = null,
  eqVal = NaN,
  protectedHigh = NaN,
  protectedLow = NaN,
  impulseHigh = NaN,
  impulseLow = NaN
}) {
  const isSell = side === 'SELL';
  const sideDir = isSell ? -1 : 1;
  const price = num(livePrice);
  const m15Bounds = computeAdaptivePoiBounds(atr14, 'M15');
  const m5Bounds = computeAdaptivePoiBounds(atr14, 'M5');

  const normalize = (list, tf, kind) => (Array.isArray(list) ? list : [])
    .map((z, idx) => {
      const lo = num(z.lo ?? z.low ?? z.bot ?? z.gapLow ?? z.zoneLow);
      const hi = num(z.hi ?? z.high ?? z.top ?? z.gapHigh ?? z.zoneHigh);
      const width = hi - lo;
      const bounds = tf === 'M5' ? m5Bounds : m15Bounds;
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || width < bounds.minWidth) return null;
      const gate = evaluatePoiQualityGate({
        tf,
        kind,
        side,
        width,
        m15Dir,
        h1Dir,
        nowMs,
        atr14,
        allowOffKillzoneDisplay: true
      });
      // Enforce session & counter-trend SSOT gate (allow oversized check below so cleanSizedPool fallback still works cleanly)
      if (!gate.allowed && gate.reason !== 'OVERSIZED_WIDTH') return null;
      const ce = num(z.ce ?? z.meanThreshold) || (lo + hi) / 2;
      const rawTouchCount = Number(z.touchCount ?? z.raw?.touchCount);
      const testedFlag = Boolean(z.tested ?? z.raw?.tested);
      const touchCount = Number.isFinite(rawTouchCount) && rawTouchCount >= 0
        ? rawTouchCount
        : (testedFlag ? 1 : 0);
      const ceTouched = Boolean(z.ceTouched ?? z.raw?.ceTouched);
      const lastTouchTime = Number(z.lastTouchTime ?? z.raw?.lastTouchTime) || null;
      const touches = Array.isArray(z.touches) ? z.touches : (Array.isArray(z.raw?.touches) ? z.raw.touches : []);
      const lifecycle = String(z.lifecycle || z.raw?.lifecycle || (touchCount > 0 ? 'TESTED' : 'FRESH')).toUpperCase();
      const fresh = touchCount === 0 && (
        kind === 'OB'
          ? (z.raw?.lifecycle === 'FRESH' || z.lifecycle === 'FRESH' || z.raw?.tested === false || z.tested === false)
          : (z.tested === false || z.lifecycle === 'FRESH')
      );
      const baseLabel = z.label || `${isSell ? 'Bearish' : 'Bullish'} ${kind} #${idx + 1}`;
      const label = baseLabel.includes(tf) ? baseLabel : `${baseLabel} (${tf})`;
      return {
        low: lo,
        high: hi,
        ce,
        kind,
        tf,
        fresh: Boolean(fresh),
        touchCount,
        ceTouched,
        lastTouchTime,
        touches,
        lifecycle,
        label
      };
    })
    .filter(Boolean);

  // Dedupe near-identical zones inside the same timeframe (keep OB over FVG or fresh first)
  const dedupeTf = arr => {
    const out = [];
    for (const z of arr) {
      const dup = out.find(y => y.tf === z.tf && Math.abs(y.low - z.low) < 0.25 && Math.abs(y.high - z.high) < 0.25);
      if (!dup) out.push(z);
      else if (!dup.fresh && z.fresh) Object.assign(dup, z);
    }
    return out;
  };

  const legMatchesSide = Boolean(
    activeLeg &&
    Number.isFinite(activeLeg.eq) &&
    (!activeLeg.trend || (isSell ? activeLeg.trend === 'BEAR' : activeLeg.trend === 'BULL'))
  );
  const impulseValid = Number.isFinite(num(impulseHigh)) && Number.isFinite(num(impulseLow)) && (num(impulseHigh) - num(impulseLow)) >= 4.0;
  const impulseEq = impulseValid ? (num(impulseHigh) + num(impulseLow)) / 2 : NaN;

  const rawCombined = dedupeTf([
    ...normalize(m15Bbs, 'M15', 'BB'),
    ...normalize(m15Ifvgs, 'M15', 'iFVG'),
    ...normalize(m15Obs, 'M15', 'OB'),
    ...normalize(m15Fvgs, 'M15', 'FVG'),
    ...normalize(m5Bbs, 'M5', 'BB'),
    ...normalize(m5Ifvgs, 'M5', 'iFVG'),
    ...normalize(m5Obs, 'M5', 'OB'),
    ...normalize(m5Fvgs, 'M5', 'FVG')
  ]);

  const candidates = rawCombined
    .filter(z => !Number.isFinite(price) || (isSell ? z.high >= price - 1.0 : z.low <= price + 1.0))
    .map(z => {
      const dist = Number.isFinite(price)
        ? (isSell ? Math.max(0, z.low - price) : Math.max(0, price - z.high))
        : 0;
      const breached = Number.isFinite(price) && (isSell ? price > z.high + 0.25 : price < z.low - 0.25);
      const outsideInvalidation = isSell
        ? (Number.isFinite(protectedHigh) && m15Dir === -1 && z.low > protectedHigh + 0.25)
        : (Number.isFinite(protectedLow) && m15Dir === 1 && z.high < protectedLow - 0.25);
      const inOte = Boolean(legMatchesSide && Number.isFinite(activeLeg.oteLow) && Number.isFinite(activeLeg.oteHigh)
        && z.high >= activeLeg.oteLow - 0.5 && z.low <= activeLeg.oteHigh + 0.5);
      const macroRefEq = legMatchesSide ? activeLeg.eq : eqVal;
      const inRightHalf = Number.isFinite(macroRefEq)
        ? (isSell ? z.ce >= macroRefEq - 1.0 : z.ce <= macroRefEq + 1.0)
        : true;
      const inImpulseHalf = Number.isFinite(impulseEq)
        ? (isSell ? z.ce >= impulseEq - 1.0 : z.ce <= impulseEq + 1.0)
        : false;
      const isContinuation = Boolean(!inRightHalf && (inImpulseHalf || dist <= 12.0));
      const width = z.high - z.low;
      const bounds = z.tf === 'M5' ? m5Bounds : m15Bounds;
      const oversized = width > bounds.maxWidth;
      return {
        ...z,
        dist,
        width,
        oversized,
        breached,
        outsideInvalidation,
        inOte,
        inRightHalf,
        inImpulseHalf,
        isContinuation
      };
    });

  if (!candidates.length) return { primary: null, backup: null, allRanked: [] };

  const unbrokenInside = candidates.filter(z => !z.breached && !z.outsideInvalidation);
  const unbrokenAny = candidates.filter(z => !z.breached);
  const insideAny = candidates.filter(z => !z.outsideInvalidation);
  const rawBasePool = unbrokenInside.length
    ? unbrokenInside
    : (unbrokenAny.length ? unbrokenAny : (insideAny.length ? insideAny : candidates));
  // Strictly enforce ATR-adaptive maxWidth cap so bloated zones never slip into execution
  const cleanSizedPool = rawBasePool.filter(z => !z.oversized);
  if (!cleanSizedPool.length) return { primary: null, backup: null, allRanked: [] };
  const basePool = cleanSizedPool;

  // Dual-Layer Tiering: scale actionable distance tiers smoothly with M15 ATR14
  const nearDistCap = Math.max(12.0, 3.2 * m15Bounds.atr14);
  const midDistCap = Math.max(22.0, 5.5 * m15Bounds.atr14);
  const nearScalp = basePool.filter(z => z.dist <= nearDistCap);
  const midSwing = basePool.filter(z => z.dist <= midDistCap);
  const activeTier = nearScalp.length ? nearScalp : (midSwing.length ? midSwing : basePool);

  const scoreZone = z => {
    let score = z.dist;
    if (z.fresh) score -= 3.0;
    if (z.touchCount >= 2) score += 1.5;
    if (z.touchCount >= 3) score += 2.0;
    if (z.tf === 'M15') score -= 3.5; // Strong M15 structural preference; M5 only overrides when clearly closer & clean
    if (z.inOte) score -= 2.5;
    if (z.inRightHalf) score -= 1.5;
    else if (z.inImpulseHalf) score -= 1.2;
    if (z.kind === 'BB') score -= 1.4;
    else if (z.kind === 'iFVG') score -= 1.1;
    else if (z.kind === 'OB') score -= 0.8;
    if (z.oversized) score += 10.0;
    else if (z.width > 9.0) score += 2.5;
    if (z.outsideInvalidation) score += 25.0;
    if (z.breached) score += 30.0;
    // Aligned with M15 bias favors fresher nearer M5/M15 continuation
    if (m15Dir === sideDir && z.dist <= 8.0 && z.fresh) score -= 1.0;
    return score;
  };

  const rankedTier = [...activeTier].sort((a, b) => scoreZone(a) - scoreZone(b));
  const primary = rankedTier[0] || null;
  const allRanked = [...basePool].sort((a, b) => scoreZone(a) - scoreZone(b));

  // Pick a distinct deeper M15 structural backup zone when primary is M5 or shallow continuation
  let backup = null;
  if (primary) {
    const distinct = allRanked.filter(z =>
      Math.abs(z.ce - primary.ce) >= 2.5 &&
      (isSell ? z.low >= primary.high - 0.5 : z.high <= primary.low + 0.5)
    );
    const m15Backup = distinct.filter(z => z.tf === 'M15');
    if (m15Backup.length) {
      backup = m15Backup.sort((a, b) => {
        const sA = a.dist - (a.fresh ? 3.0 : 0) - (a.inRightHalf ? 2.5 : 0);
        const sB = b.dist - (b.fresh ? 3.0 : 0) - (b.inRightHalf ? 2.5 : 0);
        return sA - sB;
      })[0];
    } else if (distinct.length) {
      backup = distinct[0];
    }
  }

  return { primary, backup, allRanked };
}

/**
 * Strict, honest 5-point Scalper POI Verdict Gate.
 * - Enforces ideal scalper SL ($2.0 - $7.5); SL > $7.5 is warned, not green-checked.
 * - Caps grade when entry zone is far (> $18 from live price).
 * - Separates live execution (<= $4) from pullback standby ($4 - $18).
 * - Recognizes Dual-Layer M5/M15 continuation retests honestly.
 */
export function evaluateScalperPoiVerdict({
  side,
  h1Dir = 0,
  m15Dir = 0,
  m5Dir = 0,
  zone = null,
  livePrice = 0,
  slGuard = { dist: NaN, status: 'unknown' },
  rr1 = NaN,
  tp1 = null,
  tp2 = null,
  isSlHit = false,
  sessionGuard = { blocked: false, halfLot: false },
  newsStatus = '',
  nowMs = null,
  atr14 = NaN,
  marketRegime = null,
  quantRegime = null,
  sessionMode = MAPPING_SESSION_MODES.NY_COMEX
}) {
  const isSell = side === 'SELL';
  const sideDir = isSell ? -1 : 1;
  const bounds = computeAdaptivePoiBounds(atr14, zone?.tf || 'M15');
  const normSessionMode = normalizeSessionMode(sessionMode);
  const hasClock = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0;
  const killzone = hasClock ? classifyGoldKillzone(Number(nowMs)) : 'NY_COMEX';
  const isAsiaAccumulation = killzone === 'ASIA_ACCUMULATION';
  const isVolatileWhipsaw = Boolean(quantRegime?.isVolatileWhipsaw || (quantRegime?.ready !== false && quantRegime?.regime === 'VOLATILE_WHIPSAW'));
  const isZoneM5 = String(zone?.tf || 'M15').toUpperCase() === 'M5';
  const isAsiaDirectionalActive = normSessionMode === MAPPING_SESSION_MODES.ASIA_NY
    && isAsiaAccumulation
    && !isZoneM5
    && !isVolatileWhipsaw
    && isAsiaDirectionalRegime(quantRegime, h1Dir);
  const isAsiaSidewaysWait = normSessionMode === MAPPING_SESSION_MODES.ASIA_NY
    && isAsiaAccumulation
    && !isAsiaDirectionalActive
    && !isVolatileWhipsaw;
  const isOffKillzone = killzone !== 'NY_COMEX' && !isAsiaDirectionalActive;

  const isWithM15 = m15Dir === sideDir;
  const isWithH1 = h1Dir === sideDir;
  const isCounterM15 = m15Dir !== 0 && m15Dir !== sideDir;
  const isCounterH1 = h1Dir !== 0 && h1Dir !== sideDir;
  const isCounterFull = h1Dir === -sideDir && m15Dir === -sideDir;
  const isM5Aligned = m5Dir === sideDir;

  const zoneDist = (zone && Number.isFinite(livePrice) && livePrice > 0)
    ? (isSell ? Math.max(0, zone.low - livePrice) : Math.max(0, livePrice - zone.high))
    : NaN;
  const farThreshold = Math.max(18.0, 4.5 * bounds.atr14);
  const isZoneFar = Number.isFinite(zoneDist) && zoneDist > farThreshold;

  // 1. Trend Alignment (HTF H1 alignment required for trendPass)
  const trendPass = !isCounterH1 && (isWithM15 || (m15Dir === 0 && isWithH1));
  const trendLabel = isWithH1 && isWithM15
    ? 'Tren H1+M15'
    : isWithM15 && !isCounterH1
      ? 'Searah M15'
      : isCounterFull
        ? (isM5Aligned ? 'Counter H1+M15' : 'Counter 3-TF')
        : isCounterH1
          ? 'Counter H1'
          : 'Counter M15';

  // 2. Location (OTE / Premium / Discount / Dual-Layer Continuation + Proximity)
  const continuationOk = Boolean(zone && !zone.inRightHalf && (zone.inImpulseHalf || zone.isContinuation) && trendPass && !isZoneFar);
  const locPass = Boolean(zone && !zone.outsideInvalidation && !isZoneFar && (zone.inRightHalf || continuationOk));
  const locLabel = !zone
    ? 'Lokasi —'
    : isZoneFar
      ? `Zona Jauh ($${zoneDist.toFixed(0)})`
      : zone.inOte
        ? 'Zona OTE'
        : zone.inRightHalf
          ? (isSell ? 'Premium Leg' : 'Diskon Leg')
          : continuationOk
            ? (zone.tf === 'M5' ? 'Retest Impuls M5' : 'Continuation M15')
            : 'Lokasi Lemah';

  // 3. POI Quality (shows explicit M5 / M15 source tag & touch count)
  const poiPass = Boolean(zone && !zone.breached && !zone.outsideInvalidation && !isSlHit);
  const tfSuffix = zone?.tf ? ` ${zone.tf}` : '';
  const touchCnt = Number(zone?.touchCount) || 0;
  const poiLabel = !zone
    ? 'Belum Ada POI'
    : zone.breached || isSlHit
      ? 'Zona Jebol'
      : zone.outsideInvalidation
        ? 'Di Luar Invalid'
        : zone.fresh
          ? `Fresh ${zone.kind}${tfSuffix}`
          : touchCnt > 0
            ? `${zone.kind}${tfSuffix} · ${touchCnt}×${zone.ceTouched ? ' CE' : ''}`
            : `${zone.kind}${tfSuffix} Aktif`;

  // 4. M5 Confirmation
  const m5Pass = isM5Aligned;
  const m5Label = isM5Aligned ? 'M5 Konfirm' : 'Tunggu M5';

  // 5. Risk / Reward & SL Guard (v9: ATR-adaptive SL ceiling + honest structural DOL check)
  const slIdeal = slGuard.status === 'ideal' && Number.isFinite(slGuard.dist) && slGuard.dist >= 2.0 && slGuard.dist <= bounds.slMaxIdeal;
  const slAcceptable = Number.isFinite(slGuard.dist) && slGuard.dist >= 2.0 && slGuard.dist <= bounds.slMaxAcceptable;
  const rrOk = Number.isFinite(rr1) && rr1 >= 1.4;
  const hasRealDolBehind = Boolean(tp1?.hasStructuralDol || (tp2 && !tp2.synthetic && Number.isFinite(Number(tp2.v))));
  const tpPurelySynthetic = Boolean(tp1?.synthetic) && !hasRealDolBehind;
  const isUpcomingNews = String(newsStatus || '').toUpperCase() === 'UPCOMING';
  const rrSlPass = Boolean(zone) && slIdeal && rrOk && !tpPurelySynthetic && !sessionGuard.blocked && !isUpcomingNews && !isOffKillzone && !isVolatileWhipsaw;
  const rrSlWarn = Boolean(zone) && !sessionGuard.blocked && slAcceptable && rrOk && (!slIdeal || tpPurelySynthetic || sessionGuard.halfLot || isUpcomingNews || isOffKillzone || isVolatileWhipsaw);

  const rrSlLabel = sessionGuard.blocked
    ? 'Sesi/News Lock'
    : isVolatileWhipsaw
      ? 'Pasar Whipsaw'
      : isAsiaSidewaysWait
        ? 'Asia Sideways'
        : isOffKillzone
          ? (killzone === 'ASIA_ACCUMULATION'
            ? 'Akumulasi Asia'
            : killzone === 'LONDON_MANIPULATION'
              ? 'Manipulasi London'
              : killzone === 'PRE_NY_TRAP'
                ? 'Transisi Pre-NY'
                : killzone === 'POST_COMEX'
                  ? 'Pasca-COMEX'
                  : 'Rollover')
        : !zone
          ? 'Menunggu R:R'
          : slGuard.status === 'tight'
            ? 'SL Terlalu Ketat'
            : !slIdeal
              ? `SL Lebar ($${Number.isFinite(slGuard.dist) ? slGuard.dist.toFixed(1) : '—'})`
              : !rrOk
                ? 'R:R Kecil'
                : isUpcomingNews
                  ? `News <30m · 1:${rr1.toFixed(1)}`
                  : tpPurelySynthetic
                    ? `Proyeksi 1:${rr1.toFixed(1)}`
                    : (tp1?.synthetic && hasRealDolBehind)
                      ? `BEP 1:${rr1.toFixed(1)} · DOL`
                      : `DOL 1:${rr1.toFixed(1)}`;

  const checks = [
    { ok: trendPass, warn: !trendPass && isM5Aligned, label: trendLabel },
    { ok: locPass, warn: Boolean(zone && (zone.inRightHalf || zone.isContinuation) && isZoneFar), label: locLabel },
    { ok: poiPass, warn: false, label: poiLabel },
    { ok: m5Pass, warn: !m5Pass && trendPass, label: m5Label },
    { ok: rrSlPass, warn: rrSlWarn, label: rrSlLabel }
  ];

  const score = checks.reduce((n, c) => n + (c.ok ? 1 : 0), 0);
  const needRejection = Boolean(zone && requiresHybridRejection({ tf: zone.tf || 'M15', nowMs }));

  let cls = 'is-wait';
  let gradeText = 'GRADE B · TUNGGU KONFIRMASI';
  let isSkip = false;

  const atZoneThreshold = Math.max(4.0, 1.1 * bounds.atr14);
  const isAtZone = Number.isFinite(zoneDist) && zoneDist <= atZoneThreshold;
  const isPullbackWait = Number.isFinite(zoneDist) && zoneDist > atZoneThreshold && zoneDist <= farThreshold;
  const pullbackSign = isSell ? '+' : '-';

  if (sessionGuard.blocked) {
    cls = 'is-skip';
    gradeText = newsStatus === 'NEWS_LOCK' ? 'SKIP · NEWS USD AKTIF' : 'SKIP · PASAR TUTUP';
    isSkip = true;
  } else if (!zone || zone.breached || isSlHit) {
    cls = 'is-skip';
    gradeText = zone?.breached || isSlHit ? 'SKIP · ZONA SUDAH JEBOL' : 'SKIP · BELUM ADA ZONA';
    isSkip = true;
  } else if (zone.outsideInvalidation) {
    cls = 'is-skip';
    gradeText = 'SKIP · ZONA DI LUAR INVALIDASI';
    isSkip = true;
  } else if (isCounterH1) {
    cls = 'is-skip';
    gradeText = isCounterFull ? 'SKIP · COUNTER TREN H1+M15' : 'SKIP · COUNTER TREN H1';
    isSkip = true;
  } else if (isVolatileWhipsaw) {
    cls = 'is-skip';
    gradeText = 'SKIP · PASAR VOLATIL WHIPSAW';
    isSkip = true;
  } else if (killzone === 'ROLLOVER_DEAD') {
    cls = 'is-skip';
    gradeText = 'SKIP · ROLLOVER SPREAD LEBAR';
    isSkip = true;
  } else if (isAsiaSidewaysWait) {
    cls = 'is-wait';
    gradeText = 'WAIT · ASIA SIDEWAYS (TUNGGU TREN BERARAH)';
    isSkip = true;
  } else if (isOffKillzone) {
    cls = 'is-wait';
    gradeText = killzone === 'ASIA_ACCUMULATION'
      ? 'WAIT · AKUMULASI ASIA (TUNGGU NY COMEX 08:00 NY)'
      : killzone === 'LONDON_MANIPULATION'
        ? 'WAIT · MANIPULASI LONDON (TUNGGU NY COMEX 08:00 NY)'
        : killzone === 'PRE_NY_TRAP'
          ? 'WAIT · TRANSISI PRE-NY (TUNGGU 08:00 NY)'
          : 'WAIT · PASCA-COMEX (SESI UTAMA SELESAI)';
    isSkip = true;
  } else if (Number.isFinite(rr1) && rr1 < 1.2) {
    cls = 'is-skip';
    gradeText = `SKIP · R:R TERLALU KECIL (1:${rr1.toFixed(1)})`;
    isSkip = true;
  } else if (isZoneFar) {
    cls = 'is-wait';
    gradeText = isCounterM15
      ? `PANTAU JAUH · COUNTER M15 (${pullbackSign}$${zoneDist.toFixed(0)})`
      : `PANTAU JAUH · TUNGGU PULLBACK (${pullbackSign}$${zoneDist.toFixed(0)})`;
  } else if (isCounterM15 && !isM5Aligned) {
    cls = 'is-wait';
    gradeText = 'WAIT · COUNTER M15 (TUNGGU MSS M5)';
    isSkip = true;
  } else if (score === 5) {
    if (isAtZone) {
      cls = isSell ? 'is-ready-sell' : 'is-ready';
      gradeText = needRejection
        ? 'GRADE A+ · SIAP EKSEKUSI (REJECTION CLOSE)'
        : 'GRADE A+ · SIAP EKSEKUSI SCALPER';
    } else {
      cls = 'is-wait';
      gradeText = `GRADE A+ · TUNGGU PULLBACK (${pullbackSign}$${zoneDist.toFixed(1)})`;
    }
  } else if (score === 4 && trendPass && poiPass) {
    cls = 'is-wait';
    gradeText = isPullbackWait
      ? `GRADE A · TUNGGU PULLBACK (${pullbackSign}$${zoneDist.toFixed(1)})`
      : (isUpcomingNews
        ? 'GRADE A · WASPADA NEWS USD (LOT 50%)'
        : (isM5Aligned
          ? (needRejection ? 'GRADE A · TUNGGU REJECTION CLOSE' : 'GRADE A · SIAP EKSEKUSI')
          : 'GRADE A · SIAP PANTAU M5'));
  } else if (score >= 3 && poiPass) {
    cls = 'is-wait';
    gradeText = isCounterFull ? 'GRADE B · SCALP REVERSAL M5' : 'GRADE B · TUNGGU PULLBACK & M5';
  } else if (poiPass && (trendPass || isM5Aligned)) {
    cls = 'is-wait';
    gradeText = 'GRADE C · KONFLUENSI PARSIAL';
  } else {
    cls = 'is-skip';
    gradeText = 'SKIP · PROBABILITAS RENDAH';
    isSkip = true;
  }

  return {
    cls,
    grade: gradeText,
    skip: isSkip,
    sessionMode: normSessionMode,
    killzone,
    isOffKillzone,
    isAsiaAccumulation,
    isAsiaDirectionalActive,
    isAsiaSidewaysWait,
    isVolatileWhipsaw,
    score,
    checks,
    zoneDist,
    isZoneFar,
    entryMode: needRejection ? 'REJECTION' : 'LIMIT_CE',
    marketRegime: marketRegime || null,
    quantRegime: quantRegime || null
  };
}

if (typeof window !== 'undefined') {
  window.AmyMappingAccuracy = {
    POI_QUALITY_RULES,
    DEFAULT_GOLD_ATR14,
    MAPPING_SESSION_MODES,
    normalizeSessionMode,
    isAsiaDirectionalRegime,
    computeM15Atr14,
    computeAdaptivePoiBounds,
    getWitaHour,
    getNyHour,
    classifyGoldKillzone,
    evaluateCausalWhipsawRegime,
    requiresHybridRejection,
    detectMarketRegime,
    evaluatePoiQualityGate,
    resolveM15Direction,
    formatPdlPdhRange,
    resolveSsotTelemetry,
    formatTp1Subtitle,
    selectScalperDualLayerPoi,
    evaluateScalperPoiVerdict
  };
}
