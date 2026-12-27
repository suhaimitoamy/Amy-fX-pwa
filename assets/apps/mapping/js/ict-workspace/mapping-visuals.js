/**
 * Pure interactive visual geometry & SVG renderers for Mapping Cockpit:
 * 1) XAU/USD Live — Real Wilder RSI(14) M15 Gauge + 3-TF Institutional Structure Data (H1 / M15 / M5) + ADR Energy
 * 2) Dealing Range — Mini Institutional Chart-Canvas Dealing Range (Candlesticks + BSL/PDH, OTE Sell 62–79%,
 *    No-Trade EQ 50%, OTE Buy 21–38%, SSL/PDL + TradingView-style Right Price Axis + Live Price Ray + POI Zones)
 *
 * Pure ES module with zero DOM dependencies so every coordinate, RSI value, and state transition is unit-testable.
 */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function toFinite(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function fmtUsd(v) {
  return Number.isFinite(v) ? `$${v.toFixed(2)}` : '—';
}

function fmtAxisPrice(v) {
  return Number.isFinite(v) ? v.toFixed(2) : '—';
}

function fmtSignedUsd(diff) {
  if (!Number.isFinite(diff)) return '—';
  if (Math.abs(diff) < 0.05) return 'Di level';
  return `${diff > 0 ? '+' : '-'}$${Math.abs(diff).toFixed(2)}`;
}

function escSvg(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function polarToCartesian(cx, cy, r, angleDeg) {
  // 0 deg = top (12 o'clock), -90 = left (9 o'clock), +90 = right (3 o'clock)
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2))
  };
}

function describeArc(cx, cy, r, startDeg, endDeg) {
  const a0 = Math.min(startDeg, endDeg);
  const a1 = Math.max(startDeg, endDeg);
  if (a1 - a0 < 0.2) return '';
  const start = polarToCartesian(cx, cy, r, a0);
  const end = polarToCartesian(cx, cy, r, a1);
  const largeArc = (a1 - a0) > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

function rsiToAngle(val) {
  return Number((-82 + (clamp(val, 0, 100) / 100) * 164).toFixed(1));
}

/**
 * Compute standard Wilder's Smoothing RSI(period) identical to TradingView ta.rsi(close, 14).
 * Accepts either OHLC candle objects ({ close }) or numeric closes.
 */
export function computeWilderRsi(candles, period = 14) {
  const p = Math.max(2, Math.floor(Number(period) || 14));
  if (!Array.isArray(candles) || candles.length < p + 1) {
    return { value: null, prev: null, delta: null, period: p, count: 0 };
  }

  const closes = [];
  for (let i = 0; i < candles.length; i += 1) {
    const item = candles[i];
    const c = typeof item === 'number' ? item : Number(item?.close);
    if (Number.isFinite(c) && c > 0) closes.push(c);
  }
  if (closes.length < p + 1) {
    return { value: null, prev: null, delta: null, period: p, count: closes.length };
  }

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= p; i += 1) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gainSum += diff;
    else if (diff < 0) lossSum += -diff;
  }

  let avgGain = gainSum / p;
  let avgLoss = lossSum / p;

  const toRsi = (ag, al) => {
    if (al === 0) return ag === 0 ? 50 : 100;
    const rs = ag / al;
    return 100 - (100 / (1 + rs));
  };

  let prevRsi = null;
  let curRsi = toRsi(avgGain, avgLoss);

  for (let i = p + 1; i < closes.length; i += 1) {
    prevRsi = curRsi;
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = ((avgGain * (p - 1)) + gain) / p;
    avgLoss = ((avgLoss * (p - 1)) + loss) / p;
    curRsi = toRsi(avgGain, avgLoss);
  }

  const value = Number(clamp(curRsi, 0, 100).toFixed(1));
  const prev = prevRsi !== null ? Number(clamp(prevRsi, 0, 100).toFixed(1)) : null;
  const delta = prev !== null ? Number((value - prev).toFixed(1)) : null;
  return { value, prev, delta, period: p, count: closes.length };
}

function classifyRsiState(val, delta = null, tf = 'M15', period = 14) {
  if (!Number.isFinite(val)) {
    return {
      available: false,
      value: null,
      valueText: '—',
      delta: null,
      deltaText: '',
      tf: String(tf || 'M15').toUpperCase(),
      period,
      zone: 'neutral',
      tone: 'neutral',
      shortLabel: 'Menunggu Data',
      label: 'Memuat RSI(14) M15…',
      needleAngle: 0
    };
  }
  const clean = Number(clamp(val, 0, 100).toFixed(1));
  let zone = 'neutral';
  let tone = 'neutral';
  let shortLabel = 'Netral';
  let label = 'Netral (45–55) · Momentum Seimbang';

  if (clean >= 70) {
    zone = 'overbought';
    tone = 'bear';
    shortLabel = 'Overbought';
    label = 'Overbought (≥70) · Rawan Pullback';
  } else if (clean >= 55) {
    zone = 'bull';
    tone = 'bull';
    shortLabel = 'Momentum Naik';
    label = 'Momentum Naik (55–70) · Buyer Dominan';
  } else if (clean <= 30) {
    zone = 'oversold';
    tone = 'bull';
    shortLabel = 'Oversold';
    label = 'Oversold (≤30) · Rawan Pantulan';
  } else if (clean <= 45) {
    zone = 'bear';
    tone = 'bear';
    shortLabel = 'Momentum Turun';
    label = 'Momentum Turun (30–45) · Seller Dominan';
  }

  const dNum = Number.isFinite(delta) ? Number(delta.toFixed(1)) : null;
  const deltaText = dNum !== null && Math.abs(dNum) >= 0.1
    ? `${dNum > 0 ? '↑' : '↓'} ${Math.abs(dNum).toFixed(1)}`
    : '';

  return {
    available: true,
    value: clean,
    valueText: clean.toFixed(1),
    delta: dNum,
    deltaText,
    tf: String(tf || 'M15').toUpperCase(),
    period,
    zone,
    tone,
    shortLabel,
    label,
    needleAngle: rsiToAngle(clean)
  };
}

/**
 * Pure hero headline resolver matching the exact H1 / M15 / M5 structural tabs.
 * Never claims "H1 + M15 Selaras" unless H1 actually agrees with M15.
 */
export function resolveHeroBiasHeadline({
  h1Dir = 0,
  m15Dir = 0,
  m5Dir = 0,
  isPremiumZone = false,
  isDiscountZone = false
} = {}) {
  const norm = d => (d > 0 ? 1 : d < 0 ? -1 : 0);
  const h1 = norm(h1Dir);
  const m15 = norm(m15Dir);
  const m5 = norm(m5Dir);

  if (m15 === -1 && m5 === -1) {
    if (h1 === -1) return { cls: 'bias-bearish', text: 'Bearish Tren Kuat · 3/3 TF Selaras' };
    if (h1 === 1) return { cls: 'bias-bearish', text: 'Bearish M15/M5 · Koreksi ke Demand H1' };
    return { cls: 'bias-bearish', text: 'Bearish M15 + M5 · H1 Netral' };
  }
  if (m15 === 1 && m5 === 1) {
    if (h1 === 1) return { cls: 'bias-bullish', text: 'Bullish Tren Kuat · 3/3 TF Selaras' };
    if (h1 === -1) return { cls: 'bias-bullish', text: 'Bullish M15/M5 · Pullback ke Supply H1' };
    return { cls: 'bias-bullish', text: 'Bullish M15 + M5 · H1 Netral' };
  }
  if (h1 === -1 && m15 === -1) {
    return { cls: 'bias-bearish', text: 'Bearish Dominan · H1 + M15 Selaras' };
  }
  if (h1 === 1 && m15 === 1) {
    return { cls: 'bias-bullish', text: 'Bullish Dominan · H1 + M15 Selaras' };
  }
  if (h1 === -1 && m15 === 1) {
    return { cls: 'bias-pullback', text: 'Pullback Naik M15 · Uji Supply H1' };
  }
  if (h1 === 1 && m15 === -1) {
    return { cls: 'bias-pullback', text: 'Koreksi Turun M15 · Uji Demand H1' };
  }
  if (m15 === 1 && isPremiumZone) {
    return { cls: 'bias-bullish', text: 'Bullish Lokal M15 · Zona Premium' };
  }
  if (m15 === -1 && isDiscountZone) {
    return { cls: 'bias-bearish', text: 'Bearish Lokal M15 · Zona Diskon' };
  }
  if (m15 === -1 || h1 === -1) {
    return { cls: 'bias-bearish', text: 'Bearish · Tekanan Sell Dominan' };
  }
  if (m15 === 1 || h1 === 1) {
    return { cls: 'bias-bullish', text: 'Bullish · Momentum Buy Aktif' };
  }
  return { cls: 'bias-neutral', text: 'Netral · Tunggu Break Struktur' };
}

/**
 * Resolve one calm, actionable 1-sentence instruction for the Market Context card
 * combining multi-timeframe structure with Dealing Range Premium/Discount location.
 */
export function resolveMarketActionCue({
  h1Dir = 0,
  m15Dir = 0,
  m5Dir = 0,
  isPremiumZone = false,
  isDiscountZone = false
} = {}) {
  const norm = d => (d > 0 ? 1 : d < 0 ? -1 : 0);
  const h1 = norm(h1Dir);
  const m15 = norm(m15Dir);
  const m5 = norm(m5Dir);

  if (m15 === -1 && (h1 === -1 || m5 === -1)) {
    if (isPremiumZone) return 'Fokus SELL di area Premium — pantau rejection di Premium POI (OB/FVG) terdekat.';
    if (isDiscountZone) return 'Tren turun aktif — sabar tunggu retracement ke Premium POI, hindari kejar jual di dasar.';
    return 'Tren turun aktif — tunggu harga masuk zona Premium POI (OB/FVG) sebelum eksekusi SELL.';
  }
  if (m15 === 1 && (h1 === 1 || m5 === 1)) {
    if (isDiscountZone) return 'Fokus BUY di area Discount — pantau reaksi di Discount POI (OB/FVG) terdekat.';
    if (isPremiumZone) return 'Tren naik aktif — sabar tunggu retracement ke Discount POI, hindari kejar beli di pucuk.';
    return 'Tren naik aktif — tunggu harga masuk zona Discount POI (OB/FVG) sebelum eksekusi BUY.';
  }
  if (h1 === -1 && m15 === 1) {
    return 'Koreksi naik jangka pendek — tunggu reaksi di Premium POI H1 atau konfirmasi MSS M5.';
  }
  if (h1 === 1 && m15 === -1) {
    return 'Koreksi turun jangka pendek — tunggu reaksi di Discount POI H1 atau konfirmasi MSS M5.';
  }
  if (m15 === -1 || h1 === -1) {
    return 'Condong Bearish — prioritaskan SELL di area Premium dengan konfirmasi M5.';
  }
  if (m15 === 1 || h1 === 1) {
    return 'Condong Bullish — prioritaskan BUY di area Discount dengan konfirmasi M5.';
  }
  return 'Struktur belum searah — tahan entry hingga muncul BOS atau MSS yang jelas.';
}

/**
 * Distill Verdict, Session/News Lock, Daily Guard, Zone status, and Counter-Trend state
 * into ONE unambiguous decision label + ONE primary reason sentence for the POI card.
 */
export function resolvePrimaryDecisionReason({
  side = 'BUY',
  verdict = null,
  sessionGuard = null,
  newsLock = null,
  dailyGuard = null,
  zone = null,
  livePrice = NaN,
  isInPlay = false,
  isReacting = false,
  isTpHit = false,
  isSlHit = false,
  isCounterTrend = false,
  isWrongHalf = false,
  pct = 50,
  needRej = false
} = {}) {
  const isSell = String(side).toUpperCase() === 'SELL';
  const sideName = isSell ? 'SELL' : 'BUY';
  const zoneKindName = zone?.kind ? `${zone.kind} ${zone.tf || ''}`.trim() : (isSell ? 'Supply' : 'Demand');
  const price = toFinite(livePrice);
  const zLo = toFinite(zone?.low);
  const zHi = toFinite(zone?.high);
  const distToEdge = (Number.isFinite(price) && Number.isFinite(zLo) && Number.isFinite(zHi))
    ? (isSell ? Math.max(0, zLo - price) : Math.max(0, price - zHi))
    : NaN;

  // 1. Hard blocks (News Lock, Daily Circuit Breaker, Session Blocked, SL Hit, No Zone / Breached)
  if (newsLock?.level === 'LOCK') {
    return {
      state: 'HOLD',
      badge: 'TAHAN · NEWS LOCK',
      reason: newsLock.message || 'Berita berdampak tinggi USD sedang aktif — risiko dikunci 0%.'
    };
  }
  if (dailyGuard?.status === 'LOCKED' || dailyGuard?.status === 'HARD_STOP') {
    return {
      state: 'HOLD',
      badge: 'TAHAN · DAILY GUARD',
      reason: dailyGuard.detail || dailyGuard.headline || dailyGuard.message || 'Batas rugi harian tercapai — hentikan eksekusi hari ini.'
    };
  }
  if (isSlHit) {
    return {
      state: 'HOLD',
      badge: 'TAHAN · SL TERKENA',
      reason: `Invalidasi ${sideName} sudah tembus — tunggu struktur dan zona baru terbentuk.`
    };
  }
  if (sessionGuard?.blocked) {
    return {
      state: 'HOLD',
      badge: 'TAHAN · SESI TUTUP',
      reason: sessionGuard.label || 'Pasar sedang tutup atau rollover spread lebar — hindari entry.'
    };
  }
  if (!zone || zone.breached) {
    return {
      state: 'HOLD',
      badge: 'TAHAN · BELUM ADA ZONA',
      reason: zone?.breached
        ? `Zona ${zoneKindName} sudah jebol — tunggu pembentukan zona ${isSell ? 'Supply' : 'Demand'} baru.`
        : `Belum ada zona ${isSell ? 'Supply' : 'Demand'} valid — tunggu konfirmasi struktur berikutnya.`
    };
  }

  // 2. Active TP hit / active runner management
  if (isTpHit) {
    return {
      state: 'READY',
      badge: 'TARGET TERCAPAI',
      reason: `Setup ${sideName} telah mencapai TP1 — amankan sebagian profit dan geser SL ke BEP.`
    };
  }

  // 3. Verdict SKIP / v10 VOLATILE_WHIPSAW Shield & Off-Killzone Wait
  if (verdict?.isVolatileWhipsaw) {
    return {
      state: 'HOLD',
      badge: 'TAHAN · PASAR WHIPSAW',
      reason: 'Volatilitas ekstrem dengan arah acak (whipsaw) — tahan entry hingga struktur kembali bersih.'
    };
  }
  if (verdict?.isAsiaSidewaysWait) {
    return {
      state: 'WAIT',
      badge: 'TAHAN · ASIA SIDEWAYS',
      reason: 'Mode Asia + NY aktif, tetapi pasar Asia sedang sideways (Mean-Reversion) — tunggu tren berarah (ER ≥ 0,25) searah H1.'
    };
  }
  if (verdict?.isOffKillzone !== false && (verdict?.killzone === 'ASIA_ACCUMULATION' || verdict?.isAsiaAccumulation)) {
    return {
      state: 'WAIT',
      badge: 'TAHAN · AKUMULASI ASIA',
      reason: 'Sesi Asia adalah fase akumulasi likuiditas — zona M15 siap dipantau sambil menunggu NY COMEX (08:00 NY).'
    };
  }
  if (verdict?.killzone === 'LONDON_MANIPULATION') {
    return {
      state: 'WAIT',
      badge: 'TAHAN · MANIPULASI LONDON',
      reason: 'Sesi London (02:00–07:00 NY) rawan manipulasi — pantau reaksi zona sambil menunggu NY COMEX (08:00 NY).'
    };
  }
  if (verdict?.killzone === 'PRE_NY_TRAP') {
    return {
      state: 'WAIT',
      badge: 'TAHAN · TRANSISI PRE-NY',
      reason: 'Jendela 07:00–08:00 NY rawan sapuan palsu jelang rilis makro — tunggu pembukaan NY COMEX 08:00 NY.'
    };
  }
  if (verdict?.killzone === 'POST_COMEX') {
    return {
      state: 'WAIT',
      badge: 'TAHAN · PASCA-COMEX',
      reason: 'Likuiditas emas menipis pasca penutupan COMEX (13:00 NY) — lindungi profit dan tunggu sesi utama berikutnya.'
    };
  }
  if (verdict?.skip) {
    if (isCounterTrend) {
      return {
        state: 'HOLD',
        badge: 'TAHAN · LAWAN TREN',
        reason: `Lawan arus tren utama (H1 + M15) — hanya layak setelah muncul Sweep + MSS ${sideName} M5.`
      };
    }
    const failCheck = Array.isArray(verdict.checks) ? verdict.checks.find(c => !c.ok && !c.warn) : null;
    return {
      state: 'HOLD',
      badge: 'TAHAN · SKIP',
      reason: failCheck
        ? `Belum memenuhi syarat scalper (${failCheck.label}) — tunggu setup yang lebih bersih.`
        : `Rasio risiko/target ${sideName} belum ideal — tunggu zona dengan R:R yang lebih sehat.`
    };
  }

  // 4. Upcoming high-impact news warning
  if (newsLock?.level === 'WARN') {
    return {
      state: 'WAIT',
      badge: 'WASPADA BERITA',
      reason: newsLock.message || 'Berita USD berdampak tinggi mendekat — kurangi risiko atau tunggu rilis selesai.'
    };
  }

  // 5. Active reaction inside / moving out of zone
  if (isReacting) {
    return {
      state: 'READY',
      badge: `REAKSI ${sideName} AKTIF`,
      reason: isWrongHalf
        ? `Harga sudah bergerak menuju target (${pct}%) — jangan tambah posisi baru, kawal SL ke BEP.`
        : `Reaksi ${sideName} aktif dari ${zoneKindName} — kawal posisi menuju TP1 dan amankan BEP.`
    };
  }

  // 6. Verdict READY (Grade A+ / A)
  const isReadyClass = verdict?.cls === 'is-ready' || verdict?.cls === 'is-ready-sell';
  if (isReadyClass) {
    if (isInPlay) {
      return {
        state: 'READY',
        badge: needRej ? 'SIAP · TUNGGU CLOSE REJECTION' : 'SIAP EKSEKUSI',
        reason: needRej
          ? `Harga di dalam ${zoneKindName} — entry setelah candle M5 tutup rejection bersih.`
          : `Harga sedang menguji ${zoneKindName} — semua syarat utama terpenuhi untuk eksekusi ${sideName}.`
      };
    }
    if (Number.isFinite(distToEdge) && distToEdge > 0.25) {
      return {
        state: 'WAIT',
        badge: 'SIAP · TUNGGU PULLBACK',
        reason: `Setup ${sideName} valid — sabar tunggu harga ${isSell ? 'naik' : 'turun'} $${distToEdge.toFixed(2)} masuk ke ${zoneKindName}.`
      };
    }
    return {
      state: 'READY',
      badge: 'SIAP EKSEKUSI',
      reason: `Struktur, rasio R:R, dan zona ${zoneKindName} selaras untuk rencana ${sideName}.`
    };
  }

  // 7. Default WAIT (pullback or confirmation needed)
  if (isCounterTrend) {
    return {
      state: 'WAIT',
      badge: 'TUNGGU · LAWAN TREN',
      reason: `Melawan arah tren utama — wajib tunggu Sweep + MSS ${sideName} M5 sebelum masuk.`
    };
  }
  if (isInPlay && needRej) {
    return {
      state: 'WAIT',
      badge: 'TUNGGU REJECTION M5',
      reason: `Harga di dalam ${zoneKindName} — wajib tunggu close candle rejection ${sideName} sebelum entry.`
    };
  }
  if (Number.isFinite(distToEdge) && distToEdge > 0.25) {
    return {
      state: 'WAIT',
      badge: 'TUNGGU PULLBACK',
      reason: `Tunggu harga ${isSell ? 'naik' : 'turun'} $${distToEdge.toFixed(2)} ke ${zoneKindName}${needRej ? ' lalu konfirmasi rejection M5' : ''}.`
    };
  }
  const warnCheck = Array.isArray(verdict?.checks) ? verdict.checks.find(c => !c.ok) : null;
  return {
    state: 'WAIT',
    badge: 'TUNGGU KONFIRMASI',
    reason: warnCheck
      ? `Pantau ${zoneKindName} — menunggu validasi (${warnCheck.label}).`
      : `Pantau reaksi harga di sekitar ${zoneKindName} sebelum eksekusi ${sideName}.`
  };
}

/**
 * Format compact, truthful Lot & Risk preview for the primary "Hitung Lot" button.
 */
export function formatLotCtaPreview({
  plan = null,
  balanceUsd = 0,
  baseRiskPct = 1.0,
  verdictSkip = false,
  newsLocked = false,
  calculateLotFn = null
} = {}) {
  if (!plan || !Number.isFinite(Number(plan.entry)) || !Number.isFinite(Number(plan.sl))) {
    return { text: '', tone: 'neutral', blocked: false };
  }
  const effectiveRisk = (newsLocked || verdictSkip || plan.suggestedRiskPct === 0)
    ? 0
    : (Number.isFinite(Number(plan.suggestedRiskPct)) && Number(plan.suggestedRiskPct) > 0
        ? Number(plan.suggestedRiskPct)
        : Number(baseRiskPct));

  if (effectiveRisk <= 0) {
    return { text: '0.00 lot · Tahan', tone: 'hold', blocked: true };
  }
  if (typeof calculateLotFn !== 'function' || !Number.isFinite(Number(balanceUsd)) || Number(balanceUsd) <= 0) {
    return { text: `${effectiveRisk.toFixed(1)}% risiko`, tone: 'neutral', blocked: false };
  }
  const calc = calculateLotFn({
    balance: Number(balanceUsd),
    riskPercent: effectiveRisk,
    entry: Number(plan.entry),
    sl: Number(plan.sl),
    tp1: Number(plan.tp1) || 0,
    tp2: Number(plan.tp2) || 0,
    side: plan.side || 'BUY'
  });
  if (!calc || calc.lot <= 0) {
    return { text: '0.00 lot · Tahan', tone: 'hold', blocked: true };
  }
  if (calc.overRisk) {
    return {
      text: `${calc.lot.toFixed(2)} lot · Over-risk (${calc.actualRiskPct.toFixed(1)}%)`,
      tone: 'warn',
      blocked: false
    };
  }
  return {
    text: `${calc.lot.toFixed(2)} lot · $${calc.actualRiskAmount.toFixed(0)}`,
    tone: 'ready',
    blocked: false
  };
}

/**
 * Compute pure data model for the XAU/USD Live card:
 * Real Wilder RSI(14) M15 Gauge + 3-TF Institutional Structure Alignment + ADR Energy.
 */
export function computeBiasCompassModel({
  h1Dir = 0,
  m15Dir = 0,
  m5Dir = 0,
  h1Desc = 'Struktur netral — tunggu break',
  m15Desc = 'Konsolidasi — tunggu break',
  m5Desc = 'Choppy — tunggu trigger',
  adrPct = NaN,
  adrText = '—',
  adrTone = '',
  rsiValue = NaN,
  rsiPrev = NaN,
  rsiTf = 'M15',
  rsiPeriod = 14,
  candles = null
} = {}) {
  const normDir = d => (d > 0 ? 1 : d < 0 ? -1 : 0);
  const dH1 = normDir(h1Dir);
  const dM15 = normDir(m15Dir);
  const dM5 = normDir(m5Dir);

  // Weighted institutional hierarchy: H1 (50) + M15 (35) + M5 (15) = [-100 .. +100]
  const score = (dH1 * 50) + (dM15 * 35) + (dM5 * 15);
  const biasNeedleAngle = Number(((score / 100) * 78).toFixed(1));
  const tone = score >= 25 ? 'bull' : (score <= -25 ? 'bear' : 'neutral');

  const bullCount = [dH1, dM15, dM5].filter(d => d === 1).length;
  const bearCount = [dH1, dM15, dM5].filter(d => d === -1).length;

  let alignmentLabel = 'Netral · Tunggu Break';
  if (bullCount === 3) alignmentLabel = 'Selaras Bullish · 3/3 TF';
  else if (bearCount === 3) alignmentLabel = 'Selaras Bearish · 3/3 TF';
  else if (dH1 === 1 && dM15 === 1) alignmentLabel = 'Dominan Bullish · H1 + M15';
  else if (dH1 === -1 && dM15 === -1) alignmentLabel = 'Dominan Bearish · H1 + M15';
  else if ((dH1 === 1 && dM15 === -1) || (dH1 === -1 && dM15 === 1)) alignmentLabel = 'Tarik-Menarik · H1 vs M15';
  else if (score > 0) alignmentLabel = 'Condong Bullish';
  else if (score < 0) alignmentLabel = 'Condong Bearish';

  let resolvedRsiVal = toFinite(rsiValue);
  let resolvedRsiDelta = Number.isFinite(resolvedRsiVal) && Number.isFinite(toFinite(rsiPrev))
    ? (resolvedRsiVal - toFinite(rsiPrev))
    : null;
  if (!Number.isFinite(resolvedRsiVal) && Array.isArray(candles) && candles.length >= 15) {
    const calc = computeWilderRsi(candles, rsiPeriod);
    if (calc.value !== null) {
      resolvedRsiVal = calc.value;
      resolvedRsiDelta = calc.delta;
    }
  }
  const rsi = classifyRsiState(resolvedRsiVal, resolvedRsiDelta, rsiTf, rsiPeriod);

  const makeSeg = (key, role, weight, dir, desc, radius) => ({
    key,
    role,
    weight,
    dir,
    dirLabel: dir === 1 ? 'BULL' : (dir === -1 ? 'BEAR' : 'NETRAL'),
    tone: dir === 1 ? 'bull' : (dir === -1 ? 'bear' : 'neutral'),
    desc: String(desc || '—'),
    radius
  });

  const segments = [
    makeSeg('H1', 'HTF', 50, dH1, h1Desc, 96),
    makeSeg('M15', 'MTF', 35, dM15, m15Desc, 79),
    makeSeg('M5', 'LTF', 15, dM5, m5Desc, 62)
  ];

  const cleanAdrPct = toFinite(adrPct);
  const adrBarPct = Number.isFinite(cleanAdrPct) ? clamp(Math.round(cleanAdrPct), 0, 100) : 0;
  let adrState = 'neutral';
  if (Number.isFinite(cleanAdrPct)) {
    if (cleanAdrPct >= 115) adrState = 'exhausted';
    else if (cleanAdrPct >= 88) adrState = 'warm';
    else adrState = 'fresh';
  } else if (adrTone === 'is-bear') adrState = 'exhausted';
  else if (adrTone === 'is-gold') adrState = 'warm';
  else if (adrTone === 'is-bull') adrState = 'fresh';

  return {
    score,
    scoreText: score > 0 ? `+${score}` : `${score}`,
    needleAngle: rsi.available ? rsi.needleAngle : biasNeedleAngle,
    biasNeedleAngle,
    tone,
    bullCount,
    bearCount,
    alignmentLabel,
    rsi,
    segments,
    adr: {
      pct: Number.isFinite(cleanAdrPct) ? Math.round(cleanAdrPct) : null,
      barPct: adrBarPct,
      state: adrState,
      text: String(adrText || '—')
    }
  };
}

/**
 * Render precision institutional RSI(14) M15 semicircular gauge SVG.
 * Unmistakable 0–30–50–70–100 RSI scale with zone arcs, momentum sweep, crisp needle,
 * and explicit RSI(14) · M15 readout so it can never be mistaken for another indicator.
 */
export function renderBiasCompassSvg(model) {
  const m = model || computeBiasCompassModel();
  const rState = m.rsi || classifyRsiState(NaN);
  const cx = 140;
  const cy = 128;
  const mainR = 88;
  const innerR = 73;

  // Exact angular boundaries for 0..30 (Oversold), 30..70 (Neutral), 70..100 (Overbought)
  const osPath = describeArc(cx, cy, mainR, rsiToAngle(0), rsiToAngle(29.2));
  const midPath = describeArc(cx, cy, mainR, rsiToAngle(30.8), rsiToAngle(69.2));
  const obPath = describeArc(cx, cy, mainR, rsiToAngle(70.8), rsiToAngle(100));

  // Inner subtle guide track & active momentum arc sweeping from 50 to current RSI
  const innerTrackPath = describeArc(cx, cy, innerR, rsiToAngle(0), rsiToAngle(100));
  let activeSweepPath = '';
  if (rState.available && Math.abs(rState.value - 50) >= 0.8) {
    activeSweepPath = describeArc(
      cx,
      cy,
      innerR,
      Math.min(rsiToAngle(50), rState.needleAngle),
      Math.max(rsiToAngle(50), rState.needleAngle)
    );
  }

  // Calibration ticks at 0, 15, 30, 50, 70, 85, 100
  const tickValues = [0, 15, 30, 50, 70, 85, 100];
  const ticks = tickValues.map(val => {
    const ang = rsiToAngle(val);
    const isMajor = val === 0 || val === 30 || val === 50 || val === 70 || val === 100;
    const p1 = polarToCartesian(cx, cy, 97, ang);
    const p2 = polarToCartesian(cx, cy, isMajor ? 104 : 101, ang);
    const cls = val === 50
      ? 'rsi-tick rsi-tick--mid'
      : (val === 30 ? 'rsi-tick rsi-tick--os' : (val === 70 ? 'rsi-tick rsi-tick--ob' : 'rsi-tick'));
    return `<line class="${cls}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" />`;
  }).join('');

  // Scale numeric labels (0, 30, 50, 70, 100) positioned cleanly around outer rim
  const labelSpecs = [
    { val: 0, text: '0', cls: 'rsi-scale-lbl rsi-scale--os', r: 115, dy: 3 },
    { val: 30, text: '30', cls: 'rsi-scale-lbl rsi-scale--os', r: 114, dy: 2 },
    { val: 50, text: '50', cls: 'rsi-scale-lbl rsi-scale--mid', r: 114, dy: 1 },
    { val: 70, text: '70', cls: 'rsi-scale-lbl rsi-scale--ob', r: 114, dy: 2 },
    { val: 100, text: '100', cls: 'rsi-scale-lbl rsi-scale--ob', r: 115, dy: 3 }
  ];
  const scaleLabels = labelSpecs.map(spec => {
    const pos = polarToCartesian(cx, cy, spec.r, rsiToAngle(spec.val));
    return `<text class="${spec.cls}" x="${pos.x}" y="${(pos.y + spec.dy).toFixed(1)}" text-anchor="middle">${spec.text}</text>`;
  }).join('');

  const toneCls = rState.zone === 'overbought'
    ? 'ob'
    : (rState.zone === 'oversold' ? 'os' : rState.tone);

  const ariaDesc = rState.available
    ? `RSI(${rState.period}) ${rState.tf} ${rState.valueText} ${rState.shortLabel}`
    : `RSI(${rState.period}) ${rState.tf} sedang memuat`;

  return `
    <svg class="bias-compass-svg rsi-gauge-svg" viewBox="0 0 280 152" role="img" aria-label="${escSvg(ariaDesc)}">
      <g class="rsi-ticks">${ticks}</g>
      <g class="rsi-scale-labels">${scaleLabels}</g>

      <!-- Outer RSI Zone Arcs: Oversold (0–30) · Neutral (30–70) · Overbought (70–100) -->
      <path class="rsi-arc rsi-arc--os ${rState.zone === 'oversold' ? 'is-hot' : ''}" d="${osPath}" />
      <path class="rsi-arc rsi-arc--mid" d="${midPath}" />
      <path class="rsi-arc rsi-arc--ob ${rState.zone === 'overbought' ? 'is-hot' : ''}" d="${obPath}" />

      <!-- Inner Momentum Track & Active Sweep from 50 -->
      <path class="rsi-inner-track" d="${innerTrackPath}" />
      ${activeSweepPath ? `<path class="rsi-inner-fill rsi-fill--${toneCls}" d="${activeSweepPath}" />` : ''}

      <!-- Left/Right Zone Tags -->
      <text class="rsi-zone-tag rsi-zone-tag--os" x="20" y="144" text-anchor="start">OVERSOLD</text>
      <text class="rsi-zone-tag rsi-zone-tag--ob" x="260" y="144" text-anchor="end">OVERBOUGHT</text>

      <!-- Arc-Riding Precision Pointer (Never crosses center typography) -->
      <g class="bc-needle-wrap" style="transform: rotate(${rState.needleAngle}deg); transform-origin: ${cx}px ${cy}px;">
        <polygon class="rsi-pointer-wedge rsi-needle--${toneCls}" points="${cx},${cy - 98} ${cx - 4.4},${cy - 89} ${cx + 4.4},${cy - 89}" />
        <line class="rsi-pointer-tick rsi-needle--${toneCls}" x1="${cx}" y1="${cy - 93}" x2="${cx}" y2="${cy - 67}" />
        <circle class="rsi-pointer-dot rsi-hub--${toneCls}" cx="${cx}" cy="${cy - 73}" r="4.2" />
      </g>

      <!-- Center Explicit RSI Readout (100% Unobstructed) -->
      <text class="rsi-readout-val rsi-val--${toneCls}" x="${cx}" y="106" text-anchor="middle">${escSvg(rState.valueText)}</text>
      <text class="rsi-readout-kicker" x="${cx}" y="122" text-anchor="middle">RSI(${rState.period}) · ${escSvg(rState.tf)}${rState.deltaText ? ` · ${escSvg(rState.deltaText)}` : ''}</text>
    </svg>
  `.trim();
}

function normalizeChartCandles(rows, maxCount = 32, livePrice = NaN) {
  if (!Array.isArray(rows) || !rows.length) return [];
  const cleaned = [];
  for (let i = 0; i < rows.length; i += 1) {
    const c = rows[i];
    if (!c) continue;
    const o = Number(c.open);
    const h = Number(c.high);
    const l = Number(c.low);
    const cl = Number(c.close);
    if (!Number.isFinite(o) || !Number.isFinite(h) || !Number.isFinite(l) || !Number.isFinite(cl)) continue;
    if (h < l || o <= 0 || cl <= 0) continue;
    cleaned.push({
      time: Number(c.open_time ?? c.time) || i,
      open: o,
      high: h,
      low: l,
      close: cl
    });
  }
  if (!cleaned.length) return [];
  const slice = cleaned.slice(-maxCount).map(c => ({ ...c }));
  // Sync final active candle close/wick with live price tick for genuine real-time chart feel
  if (Number.isFinite(livePrice) && livePrice > 0 && slice.length) {
    const last = slice[slice.length - 1];
    last.close = livePrice;
    if (livePrice > last.high) last.high = livePrice;
    if (livePrice < last.low) last.low = livePrice;
  }
  return slice;
}

/**
 * Compute pure data model for the Mini Institutional Chart-Style Dealing Range.
 * Renders real candlesticks plotted inside the exact BSL/PDH, OTE Sell, No-Trade EQ,
 * OTE Buy, and SSL/PDL coordinate space with TradingView-style right price axis.
 */
export function computeDealingLadderModel({
  rLow = NaN,
  rHigh = NaN,
  eq = NaN,
  livePrice = NaN,
  pdl = NaN,
  pdh = NaN,
  mode = 'M15',
  buyPoi = null,
  sellPoi = null,
  candles = null,
  candlesM15 = null,
  candlesH1 = null,
  isBslSwept = false,
  isSslSwept = false,
  isBullBreakout = false,
  isBearBreakdown = false
} = {}) {
  const m15Lo = toFinite(rLow);
  const m15Hi = toFinite(rHigh);
  const majLo = toFinite(pdl);
  const majHi = toFinite(pdh);
  const hasMajor = Number.isFinite(majLo) && Number.isFinite(majHi) && majHi > majLo;
  const activeMode = (mode === 'MAJOR' && hasMajor) ? 'MAJOR' : 'M15';

  const low = activeMode === 'MAJOR' ? majLo : m15Lo;
  const high = activeMode === 'MAJOR' ? majHi : m15Hi;
  const valid = Number.isFinite(low) && Number.isFinite(high) && high > low;
  const span = valid ? (high - low) : 1;
  const mid = valid
    ? (activeMode === 'M15' && Number.isFinite(toFinite(eq)) ? toFinite(eq) : (low + high) / 2)
    : NaN;

  const price = toFinite(livePrice);
  const rawPct = (valid && Number.isFinite(price))
    ? ((price - low) / span) * 100
    : 50;
  const pct = Math.round(clamp(rawPct, 0, 100));

  // Select appropriate timeframe candles for the active Dealing Range mode
  const rawSeries = activeMode === 'MAJOR'
    ? (Array.isArray(candlesH1) && candlesH1.length >= 6 ? candlesH1 : (candles || candlesM15))
    : (Array.isArray(candlesM15) && candlesM15.length >= 6 ? candlesM15 : candles);
  const chartCandles = normalizeChartCandles(rawSeries, 30, price);

  // Chart viewport geometry (460x286 viewBox):
  // Left chart canvas: x 8..358 (width 350), Right price axis: x 360..456 (width 96)
  const plotLeft = 8;
  const plotRight = 358;
  const plotTop = 16;
  const plotBot = 264;
  const plotH = plotBot - plotTop;

  // Dynamic headroom & footroom so sweeps/breakouts above BSL or below SSL render authentically
  let viewLow = valid ? low - span * 0.12 : 0;
  let viewHigh = valid ? high + span * 0.12 : 100;
  if (valid) {
    const minCap = low - span * 0.28;
    const maxCap = high + span * 0.28;
    let obsLow = low;
    let obsHigh = high;
    if (Number.isFinite(price)) {
      obsLow = Math.min(obsLow, price);
      obsHigh = Math.max(obsHigh, price);
    }
    for (let i = 0; i < chartCandles.length; i += 1) {
      obsLow = Math.min(obsLow, chartCandles[i].low);
      obsHigh = Math.max(obsHigh, chartCandles[i].high);
    }
    if (obsLow < low) viewLow = Math.max(minCap, obsLow - span * 0.06);
    if (obsHigh > high) viewHigh = Math.min(maxCap, obsHigh + span * 0.06);
  }
  const viewSpan = Math.max(0.01, viewHigh - viewLow);

  const priceToY = pr => {
    if (!valid || !Number.isFinite(pr)) return Number(((plotTop + plotBot) / 2).toFixed(1));
    const norm = (pr - viewLow) / viewSpan;
    return Number((plotBot - clamp(norm, -0.02, 1.02) * plotH).toFixed(1));
  };
  const pctToY = p => {
    if (!valid) return Number((plotBot - (clamp(p, 0, 100) / 100) * plotH).toFixed(1));
    return priceToY(low + (p / 100) * span);
  };

  const oteSellHigh = valid ? low + span * 0.79 : NaN;
  const oteSellLow = valid ? low + span * 0.62 : NaN;
  const noTradeHigh = valid ? low + span * 0.525 : NaN;
  const noTradeLow = valid ? low + span * 0.475 : NaN;
  const oteBuyHigh = valid ? low + span * 0.38 : NaN;
  const oteBuyLow = valid ? low + span * 0.21 : NaN;

  const topY = pctToY(100);
  const botY = pctToY(0);
  const eqY = priceToY(mid);
  const liveY = priceToY(price);

  // Project candlesticks into SVG coordinates
  const candleBars = [];
  if (valid && chartCandles.length) {
    const padL = 14;
    const padR = 14;
    const usableW = (plotRight - plotLeft) - padL - padR;
    const count = chartCandles.length;
    const slotW = usableW / Math.max(count, 10);
    const bodyW = clamp(Number((slotW * 0.58).toFixed(1)), 3.2, 8.2);
    const startX = plotLeft + padL + (count < 10 ? (usableW - count * slotW) : 0);

    for (let i = 0; i < count; i += 1) {
      const c = chartCandles[i];
      const cx = Number((startX + (i + 0.5) * slotW).toFixed(1));
      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);
      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);
      const isBull = c.close >= c.open;
      const bodyTop = Math.min(yOpen, yClose);
      const bodyH = Math.max(1.4, Math.abs(yClose - yOpen));
      candleBars.push({
        cx,
        bodyX: Number((cx - bodyW / 2).toFixed(1)),
        bodyW,
        bodyTop: Number(bodyTop.toFixed(1)),
        bodyH: Number(bodyH.toFixed(1)),
        yHigh,
        yLow,
        isBull,
        isLast: i === count - 1
      });
    }
  }

  let zoneKey = 'eq';
  let zoneLabel = 'No-Trade EQ';
  let zoneTone = 'neutral';
  if (valid && Number.isFinite(price)) {
    if (rawPct > 100) {
      zoneKey = 'bsl';
      zoneLabel = activeMode === 'M15' && isBullBreakout ? 'Breakout Atas' : 'Sweep / Di Atas High';
      zoneTone = 'bull';
    } else if (rawPct < 0) {
      zoneKey = 'ssl';
      zoneLabel = activeMode === 'M15' && isBearBreakdown ? 'Breakdown Bawah' : 'Sweep / Di Bawah Low';
      zoneTone = 'bear';
    } else if (rawPct >= 62 && rawPct <= 79) {
      zoneKey = 'ote_sell';
      zoneLabel = 'OTE Sell (62–79%)';
      zoneTone = 'bear';
    } else if (rawPct > 52.5) {
      zoneKey = 'bsl';
      zoneLabel = 'Zona Premium';
      zoneTone = 'bear';
    } else if (rawPct >= 21 && rawPct <= 38) {
      zoneKey = 'ote_buy';
      zoneLabel = 'OTE Buy (21–38%)';
      zoneTone = 'bull';
    } else if (rawPct < 47.5) {
      zoneKey = 'ssl';
      zoneLabel = 'Zona Diskon';
      zoneTone = 'bull';
    }
  }

  const topName = activeMode === 'MAJOR' ? 'PDH' : 'BSL';
  const botName = activeMode === 'MAJOR' ? 'PDL' : 'SSL';

  const makePoiMarker = (poi, side) => {
    if (!valid || !poi) return null;
    const ce = toFinite(poi.ce ?? ((toFinite(poi.low) + toFinite(poi.high)) / 2));
    if (!Number.isFinite(ce)) return null;
    if (ce < viewLow - span * 0.05 || ce > viewHigh + span * 0.05) return null;
    const lo = toFinite(poi.low);
    const hi = toFinite(poi.high);
    const yCe = priceToY(ce);
    const yTop = Number.isFinite(hi) ? priceToY(hi) : yCe - 4;
    const yBot = Number.isFinite(lo) ? priceToY(lo) : yCe + 4;
    return {
      side,
      kind: String(poi.kind || 'POI'),
      tf: String(poi.tf || 'M15'),
      ce: Number(ce.toFixed(2)),
      y: yCe,
      bandTop: Number(Math.min(yTop, yBot).toFixed(1)),
      bandHeight: Number(Math.max(5, Math.abs(yBot - yTop)).toFixed(1)),
      diffText: Number.isFinite(price) ? fmtSignedUsd(ce - price) : ''
    };
  };

  const poiMarkers = [
    makePoiMarker(sellPoi, 'SELL'),
    makePoiMarker(buyPoi, 'BUY')
  ].filter(Boolean);

  const distToHigh = (valid && Number.isFinite(price)) ? Number((high - price).toFixed(2)) : NaN;
  const distToLow = (valid && Number.isFinite(price)) ? Number((low - price).toFixed(2)) : NaN;
  const rangeWidth = valid ? Number(span.toFixed(2)) : NaN;

  const zones = [
    {
      key: 'bsl',
      name: activeMode === 'MAJOR' ? 'PDH (High Harian)' : 'Range High (BSL)',
      priceText: fmtUsd(high),
      diffText: valid && Number.isFinite(price) ? fmtSignedUsd(high - price) : '',
      hint: activeMode === 'M15' && isBslSwept
        ? `${topName} ${fmtUsd(high)} sudah tersapu — pantau konfirmasi arah`
        : `${topName} ${fmtUsd(high)}${valid && Number.isFinite(price) ? ` (${fmtSignedUsd(high - price)})` : ''} · Target likuiditas atas (100%)`
    },
    {
      key: 'ote_sell',
      name: 'OTE Sell (62%–79%)',
      priceText: valid ? `${fmtUsd(oteSellLow)}–${fmtUsd(oteSellHigh)}` : '—',
      diffText: '',
      hint: valid ? `OTE Sell ${fmtUsd(oteSellLow)}–${fmtUsd(oteSellHigh)} · Zona emas Supply Premium (62–79%)` : 'Menunggu range'
    },
    {
      key: 'eq',
      name: 'No-Trade EQ (50%)',
      priceText: valid ? `${fmtUsd(noTradeLow)}–${fmtUsd(noTradeHigh)}` : '—',
      diffText: valid && Number.isFinite(price) ? fmtSignedUsd(mid - price) : '',
      hint: valid ? `No-Trade EQ ${fmtUsd(noTradeLow)}–${fmtUsd(noTradeHigh)} · Hindari entry di tengah range (50%)` : 'Menunggu range'
    },
    {
      key: 'ote_buy',
      name: 'OTE Buy (21%–38%)',
      priceText: valid ? `${fmtUsd(oteBuyLow)}–${fmtUsd(oteBuyHigh)}` : '—',
      diffText: '',
      hint: valid ? `OTE Buy ${fmtUsd(oteBuyLow)}–${fmtUsd(oteBuyHigh)} · Zona emas Demand Diskon (21–38%)` : 'Menunggu range'
    },
    {
      key: 'ssl',
      name: activeMode === 'MAJOR' ? 'PDL (Low Harian)' : 'Range Low (SSL)',
      priceText: fmtUsd(low),
      diffText: valid && Number.isFinite(price) ? fmtSignedUsd(low - price) : '',
      hint: activeMode === 'M15' && isSslSwept
        ? `${botName} ${fmtUsd(low)} sudah tersapu — pantau konfirmasi arah`
        : `${botName} ${fmtUsd(low)}${valid && Number.isFinite(price) ? ` (${fmtSignedUsd(low - price)})` : ''} · Target likuiditas bawah (0%)`
    }
  ];

  return {
    valid,
    mode: activeMode,
    hasMajor,
    topName,
    botName,
    low: valid ? Number(low.toFixed(2)) : NaN,
    high: valid ? Number(high.toFixed(2)) : NaN,
    eq: Number.isFinite(mid) ? Number(mid.toFixed(2)) : NaN,
    livePrice: Number.isFinite(price) ? Number(price.toFixed(2)) : NaN,
    rangeWidth,
    distToHigh,
    distToLow,
    rawPct: Number(rawPct.toFixed(1)),
    pct,
    zoneKey,
    zoneLabel,
    zoneTone,
    isBslSwept: activeMode === 'M15' && isBslSwept,
    isSslSwept: activeMode === 'M15' && isSslSwept,
    isBullBreakout: activeMode === 'M15' && isBullBreakout,
    isBearBreakdown: activeMode === 'M15' && isBearBreakdown,
    candles: candleBars,
    candleTf: activeMode === 'MAJOR' ? (Array.isArray(candlesH1) && candlesH1.length >= 6 ? 'H1' : 'M15') : 'M15',
    coords: {
      plotLeft,
      plotRight,
      plotTop,
      plotBot,
      topY,
      botY,
      eqY,
      liveY,
      oteSellTopY: pctToY(79),
      oteSellBotY: pctToY(62),
      noTradeTopY: pctToY(52.5),
      noTradeBotY: pctToY(47.5),
      oteBuyTopY: pctToY(38),
      oteBuyBotY: pctToY(21)
    },
    poiMarkers,
    zones
  };
}

/**
 * Render grand institutional Chart-Canvas Dealing Range SVG.
 * Features TradingView-style price axis, real candlesticks inside Dealing Range bands,
 * clickable OTE / EQ / Liquidity rails, non-colliding POI zones, and live price ray.
 */
export function renderDealingLadderSvg(model, selectedZone = null) {
  const m = model || computeDealingLadderModel();
  const c = m.coords;
  const xL = c.plotLeft;   // 8
  const xR = c.plotRight;  // 358
  const chartW = xR - xL;  // 350
  const axisX = xR + 2;    // 360
  const tagX = xR + 5;     // 363
  const tagW = 91;
  const liveTagY = clamp(c.liveY, c.plotTop + 10, c.plotBot - 10);

  const isSel = key => selectedZone === key;
  const premiumH = Math.max(0, c.noTradeTopY - c.topY);
  const noTradeH = Math.max(10, c.noTradeBotY - c.noTradeTopY);
  const discountH = Math.max(0, c.botY - c.noTradeBotY);
  const oteSellH = Math.max(10, c.oteSellBotY - c.oteSellTopY);
  const oteBuyH = Math.max(10, c.oteBuyBotY - c.oteBuyTopY);

  // Subtle vertical chart gridlines (institutional terminal backdrop)
  const vGridXs = [xL + 70, xL + 140, xL + 210, xL + 280];
  const vGridLines = vGridXs
    .map(gx => `<line class="dl-grid-v" x1="${gx}" y1="${c.plotTop}" x2="${gx}" y2="${c.plotBot}" />`)
    .join('');

  // Candlesticks SVG (clipped neatly inside chart canvas)
  const candlesSvg = (m.candles || []).map(bar => {
    const cls = bar.isBull ? 'dl-candle--bull' : 'dl-candle--bear';
    const lastCls = bar.isLast ? 'is-last' : '';
    return `
      <g class="dl-candle ${cls} ${lastCls}">
        <line class="dl-wick" x1="${bar.cx}" y1="${bar.yHigh}" x2="${bar.cx}" y2="${bar.yLow}" />
        <rect class="dl-body" x="${bar.bodyX}" y="${bar.bodyTop}" width="${bar.bodyW}" height="${bar.bodyH}" rx="0.8" />
      </g>
    `;
  }).join('');

  // Right-aligned POI bands (behind candles) and POI tags (above candles with halo for 100% legibility)
  const poiStartX = xL + Math.round(chartW * 0.56);
  const poiW = xR - poiStartX - 3;
  const poiBandsSvg = (m.poiMarkers || []).map(p => {
    const cls = p.side === 'BUY' ? 'dl-poi--buy' : 'dl-poi--sell';
    return `
      <g class="dl-poi ${cls}">
        <rect class="dl-poi-band" x="${poiStartX}" y="${p.bandTop}" width="${poiW}" height="${p.bandHeight}" rx="3" />
        <line class="dl-poi-ce" x1="${poiStartX}" y1="${p.y}" x2="${xR - 2}" y2="${p.y}" />
        <circle class="dl-poi-dot" cx="${poiStartX + 5}" cy="${p.y}" r="2.4" />
      </g>
    `;
  }).join('');
  const poiLabelsSvg = (m.poiMarkers || []).map(p => {
    const cls = p.side === 'BUY' ? 'dl-poi--buy' : 'dl-poi--sell';
    const labelText = `${p.side} ${p.kind} $${p.ce.toFixed(0)}`;
    const lblY = p.bandTop > c.plotTop + 14 ? p.bandTop - 3 : p.y - 3;
    return `<g class="dl-poi ${cls}"><text class="dl-poi-tag dl-halo-txt" x="${xR - 6}" y="${lblY}" text-anchor="end">${escSvg(labelText)}</text></g>`;
  }).join('');

  const topPriceLabel = m.valid ? fmtAxisPrice(m.high) : '—';
  const eqPriceLabel = m.valid ? fmtAxisPrice(m.eq) : '—';
  const botPriceLabel = m.valid ? fmtAxisPrice(m.low) : '—';
  const liveAxisText = Number.isFinite(m.livePrice) ? fmtUsd(m.livePrice) : '—';

  // Only soften axis reference label when physically overlapped by the 21px Live Price tag
  const nearLive = y => Math.abs(y - liveTagY) < 13.5;

  // Last candle horizontal connector start X
  const lastBar = m.candles && m.candles.length ? m.candles[m.candles.length - 1] : null;
  const rayStartX = xL + 2;

  return `
    <svg class="dealing-ladder-svg dealing-chart-svg" viewBox="0 0 460 286" role="img" aria-label="Chart Dealing Range ${escSvg(m.mode)} posisi ${m.pct}%">
      <defs>
        <clipPath id="dl-chart-clip">
          <rect x="${xL}" y="${c.plotTop}" width="${chartW}" height="${c.plotBot - c.plotTop}" rx="8" />
        </clipPath>
        <pattern id="dl-notrade-hatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" class="dl-hatch-line" />
        </pattern>
        <linearGradient id="dl-premium-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(239, 68, 68, 0.14)" />
          <stop offset="100%" stop-color="rgba(239, 68, 68, 0.02)" />
        </linearGradient>
        <linearGradient id="dl-discount-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(16, 185, 129, 0.02)" />
          <stop offset="100%" stop-color="rgba(16, 185, 129, 0.14)" />
        </linearGradient>
      </defs>

      <!-- Chart Canvas Backdrop -->
      <rect class="dl-chart-bg" x="${xL}" y="${c.plotTop}" width="${chartW}" height="${c.plotBot - c.plotTop}" rx="8" />

      <!-- Clipped Interior: Grid + Dealing Range Zones + Candlesticks + Haloed Labels -->
      <g clip-path="url(#dl-chart-clip)">
        <!-- Subtle vertical time grid -->
        ${vGridLines}

        <!-- Premium (52.5–100%) & Discount (0–47.5%) vertical gradient fields -->
        <rect class="dl-zone-premium" x="${xL}" y="${c.topY}" width="${chartW}" height="${premiumH}" />
        <rect class="dl-zone-discount" x="${xL}" y="${c.noTradeBotY}" width="${chartW}" height="${discountH}" />

        <!-- OTE Sell (62–79%) Clickable Band -->
        <g class="dl-hit-zone ${isSel('ote_sell') ? 'is-selected' : ''}" data-dr-zone="ote_sell" role="button" tabindex="0" aria-label="OTE Sell 62 sampai 79 persen">
          <rect class="dl-ote-sell" x="${xL}" y="${c.oteSellTopY}" width="${chartW}" height="${oteSellH}" />
        </g>

        <!-- OTE Buy (21–38%) Clickable Band -->
        <g class="dl-hit-zone ${isSel('ote_buy') ? 'is-selected' : ''}" data-dr-zone="ote_buy" role="button" tabindex="0" aria-label="OTE Buy 21 sampai 38 persen">
          <rect class="dl-ote-buy" x="${xL}" y="${c.oteBuyTopY}" width="${chartW}" height="${oteBuyH}" />
        </g>

        <!-- No-Trade EQ 50% Hatched Band -->
        <g class="dl-hit-zone ${isSel('eq') ? 'is-selected' : ''}" data-dr-zone="eq" role="button" tabindex="0" aria-label="Zona Equilibrium 50 persen No-Trade">
          <rect class="dl-notrade-fill" x="${xL}" y="${c.noTradeTopY}" width="${chartW}" height="${noTradeH}" />
          <rect fill="url(#dl-notrade-hatch)" x="${xL}" y="${c.noTradeTopY}" width="${chartW}" height="${noTradeH}" />
          <line class="dl-eq-line" x1="${xL}" y1="${c.eqY}" x2="${xR}" y2="${c.eqY}" />
        </g>

        <!-- Active BUY / SELL POI Overlay Bands -->
        ${poiBandsSvg}

        <!-- Real Institutional Candlesticks inside Dealing Range -->
        <g class="dl-candles-layer" aria-hidden="true">
          ${candlesSvg}
        </g>

        <!-- Top BSL / PDH Liquidity Rail (100%) -->
        <g class="dl-hit-zone ${isSel('bsl') ? 'is-selected' : ''}" data-dr-zone="bsl" role="button" tabindex="0" aria-label="${escSvg(m.topName)} ${escSvg(topPriceLabel)}">
          <rect class="dl-edge-hit" x="${xL}" y="${c.topY - 11}" width="${chartW}" height="22" />
          <line class="dl-bound-line dl-bound-line--high ${m.isBslSwept ? 'is-swept' : ''}" x1="${xL}" y1="${c.topY}" x2="${xR}" y2="${c.topY}" />
          <text class="dl-bound-tag dl-bound-tag--high dl-halo-txt" x="${xL + 8}" y="${c.topY - 4}">${escSvg(m.topName)} · 100%${m.isBslSwept ? (m.isBullBreakout ? ' · BREAK' : ' · SWEPT') : ''}</text>
        </g>

        <!-- Bottom SSL / PDL Liquidity Rail (0%) -->
        <g class="dl-hit-zone ${isSel('ssl') ? 'is-selected' : ''}" data-dr-zone="ssl" role="button" tabindex="0" aria-label="${escSvg(m.botName)} ${escSvg(botPriceLabel)}">
          <rect class="dl-edge-hit" x="${xL}" y="${c.botY - 11}" width="${chartW}" height="22" />
          <line class="dl-bound-line dl-bound-line--low ${m.isSslSwept ? 'is-swept' : ''}" x1="${xL}" y1="${c.botY}" x2="${xR}" y2="${c.botY}" />
          <text class="dl-bound-tag dl-bound-tag--low dl-halo-txt" x="${xL + 8}" y="${c.botY + 11}">${escSvg(m.botName)} · 0%${m.isSslSwept ? (m.isBearBreakdown ? ' · BREAK' : ' · SWEPT') : ''}</text>
        </g>

        <!-- Haloed Zone & POI Labels Rendered Above Candlesticks (Zero Overlap Legibility) -->
        <g class="dl-labels-top" pointer-events="none">
          <text class="dl-band-label dl-band-label--sell dl-halo-txt" x="${xL + 8}" y="${c.oteSellTopY + 11}">OTE SELL · 62–79%</text>
          <text class="dl-eq-inner-label dl-halo-txt" x="${xL + 8}" y="${c.eqY - 3}">EQ 50% · NO-TRADE</text>
          <text class="dl-band-label dl-band-label--buy dl-halo-txt" x="${xL + 8}" y="${c.oteBuyBotY - 4}">OTE BUY · 21–38%</text>
          ${poiLabelsSvg}
          <text class="dl-canvas-tf dl-halo-txt" x="${xR - 8}" y="${c.plotTop + 12}" text-anchor="end">${escSvg(m.mode === 'MAJOR' ? 'PDL–PDH' : 'M15 RANGE')} · ${escSvg(m.candleTf)}</text>
        </g>

        <!-- Horizontal Dotted Live Price Ray across chart -->
        <line class="dl-live-line dl-live-line--${m.zoneTone}" x1="${rayStartX}" y1="${c.liveY}" x2="${xR}" y2="${c.liveY}" />
        ${lastBar ? `<circle class="dl-live-pulse dl-live-dot--${m.zoneTone}" cx="${lastBar.cx}" cy="${c.liveY}" r="3.2" />` : ''}
      </g>

      <!-- Crisp Chart Outer Frame & TradingView Right Axis Divider -->
      <rect class="dl-chart-border" x="${xL}" y="${c.plotTop}" width="${chartW}" height="${c.plotBot - c.plotTop}" rx="8" />
      <line class="dl-axis-divider" x1="${axisX}" y1="${c.plotTop}" x2="${axisX}" y2="${c.plotBot}" />

      <!-- Right Price Axis Ticks & Reference Prices -->
      <line class="dl-axis-tick dl-axis-tick--high" x1="${axisX}" y1="${c.topY}" x2="${axisX + 4}" y2="${c.topY}" />
      <text class="dl-price-ref dl-price-ref--high ${nearLive(c.topY) ? 'is-faded' : ''}" x="${axisX + 7}" y="${c.topY + 3.5}">${escSvg(topPriceLabel)}</text>

      <text class="dl-fib-tick ${nearLive(c.oteSellTopY) ? 'is-faded' : ''}" x="${axisX + 7}" y="${c.oteSellTopY + 3}">79%</text>
      <text class="dl-fib-tick ${nearLive(c.oteSellBotY) ? 'is-faded' : ''}" x="${axisX + 7}" y="${c.oteSellBotY + 3}">62%</text>

      <line class="dl-axis-tick dl-axis-tick--eq" x1="${axisX}" y1="${c.eqY}" x2="${axisX + 4}" y2="${c.eqY}" />
      <text class="dl-price-ref dl-price-ref--eq ${nearLive(c.eqY) ? 'is-faded' : ''}" x="${axisX + 7}" y="${c.eqY + 3.5}">${escSvg(eqPriceLabel)}</text>

      <text class="dl-fib-tick ${nearLive(c.oteBuyTopY) ? 'is-faded' : ''}" x="${axisX + 7}" y="${c.oteBuyTopY + 3}">38%</text>
      <text class="dl-fib-tick ${nearLive(c.oteBuyBotY) ? 'is-faded' : ''}" x="${axisX + 7}" y="${c.oteBuyBotY + 3}">21%</text>

      <line class="dl-axis-tick dl-axis-tick--low" x1="${axisX}" y1="${c.botY}" x2="${axisX + 4}" y2="${c.botY}" />
      <text class="dl-price-ref dl-price-ref--low ${nearLive(c.botY) ? 'is-faded' : ''}" x="${axisX + 7}" y="${c.botY + 3.5}">${escSvg(botPriceLabel)}</text>

      <!-- TradingView-Style Solid Live Price Flag on Right Axis -->
      <g class="dl-live-pin dl-live-pin--${m.zoneTone}">
        <polygon class="dl-live-arrow" points="${axisX + 1},${liveTagY} ${tagX + 1},${liveTagY - 5} ${tagX + 1},${liveTagY + 5}" />
        <rect class="dl-live-tag" x="${tagX}" y="${liveTagY - 10.5}" width="${tagW}" height="21" rx="4.5" />
        <text class="dl-live-val" x="${tagX + 6}" y="${liveTagY + 3.5}">${escSvg(liveAxisText)}</text>
        <text class="dl-live-pct" x="${tagX + tagW - 6}" y="${liveTagY + 3.2}" text-anchor="end">${m.pct}%</text>
      </g>

      <!-- Subtle Bottom Axis Legend (Interactive cue) -->
      <text class="dl-axis-foot" x="${xL + 2}" y="280">Ketuk zona (BSL · OTE · EQ · SSL) untuk rincian harga</text>
      <text class="dl-axis-foot dl-axis-foot--right" x="${xR}" y="280" text-anchor="end">${m.candles?.length ? `${m.candles.length} candle ${escSvg(m.candleTf)}` : 'Menunggu candle'}</text>
    </svg>
  `.trim();
}

/**
 * Pure geometry model for the POI Trade Execution Rail (SL -> Entry Zone -> TP1 -> TP2/Runner).
 * Left-to-right always reads intuitively as Risk (SL) -> Entry Band -> Reward (TP1 -> TP2),
 * for both BUY and SELL setups, while displaying exact dollar prices and a live price cursor.
 */
export function computePoiExecutionRailModel({
  side = 'BUY',
  entryLow = NaN,
  entryHigh = NaN,
  entryCe = NaN,
  sl = NaN,
  tp1 = NaN,
  tp2 = NaN,
  livePrice = NaN,
  rr1 = NaN,
  rr2 = NaN,
  tp1Label = 'TP1',
  tp2Label = 'TP2',
  triggered = null
} = {}) {
  const isSell = String(side).toUpperCase() === 'SELL';
  const dir = isSell ? -1 : 1;
  const eLo = toFinite(entryLow);
  const eHi = toFinite(entryHigh);
  const lo = Number.isFinite(eLo) && Number.isFinite(eHi) ? Math.min(eLo, eHi) : NaN;
  const hi = Number.isFinite(eLo) && Number.isFinite(eHi) ? Math.max(eLo, eHi) : NaN;
  const ce = Number.isFinite(toFinite(entryCe))
    ? toFinite(entryCe)
    : (Number.isFinite(lo) && Number.isFinite(hi) ? (lo + hi) / 2 : NaN);
  const slNum = toFinite(sl);
  const tp1Num = toFinite(tp1);
  const tp2Num = toFinite(tp2);
  const liveNum = toFinite(livePrice);

  const hasValidRisk = Number.isFinite(ce) && Number.isFinite(slNum) && (dir * (ce - slNum) > 0.05);
  const hasValidTp1 = Number.isFinite(ce) && Number.isFinite(tp1Num) && (dir * (tp1Num - ce) > 0.05);
  if (!hasValidRisk || !hasValidTp1) {
    return { valid: false, side: isSell ? 'SELL' : 'BUY' };
  }

  const riskUsd = Math.abs(ce - slNum);
  const tp1Dist = Math.abs(tp1Num - ce);
  const hasTp2 = Number.isFinite(tp2Num) && (dir * (tp2Num - tp1Num) > 0.25);
  const farTarget = hasTp2 ? tp2Num : tp1Num;
  const totalRewardUsd = Math.abs(farTarget - ce);
  const totalSpan = Math.max(0.5, riskUsd + totalRewardUsd);

  // Map any price to directional progress from SL (0%) to Far Target (100%)
  const mapPriceToPct = (price) => {
    const signedFromSl = dir * (price - slNum);
    return (signedFromSl / totalSpan) * 100;
  };

  // Reserve small inner padding (3% .. 97%) so markers never clip against track caps
  const toTrackPct = (rawPct) => Number((3 + clamp(rawPct, 0, 100) * 0.94).toFixed(2));

  const slPct = toTrackPct(0);
  const ceRawPct = mapPriceToPct(ce);
  const cePct = toTrackPct(ceRawPct);
  const zoneNearPrice = isSell ? hi : lo; // side of entry band closer to SL
  const zoneFarPrice = isSell ? lo : hi;  // side of entry band closer to TP
  const zoneStartPct = Number.isFinite(zoneNearPrice)
    ? toTrackPct(Math.max(0, mapPriceToPct(zoneNearPrice)))
    : Math.max(slPct, cePct - 2);
  const zoneEndPct = Number.isFinite(zoneFarPrice)
    ? toTrackPct(Math.min(100, mapPriceToPct(zoneFarPrice)))
    : Math.min(97, cePct + 2);
  const zoneWidthPct = Number(Math.max(2.2, zoneEndPct - zoneStartPct).toFixed(2));

  const tp1Pct = toTrackPct(mapPriceToPct(tp1Num));
  const tp2Pct = hasTp2 ? toTrackPct(100) : null;

  const computedRr1 = Number.isFinite(toFinite(rr1)) && toFinite(rr1) > 0
    ? Number(toFinite(rr1).toFixed(1))
    : Number((tp1Dist / riskUsd).toFixed(1));
  const computedRr2 = hasTp2
    ? (Number.isFinite(toFinite(rr2)) && toFinite(rr2) > 0
        ? Number(toFinite(rr2).toFixed(1))
        : Number((totalRewardUsd / riskUsd).toFixed(1)))
    : null;

  let liveRawPct = NaN;
  let livePct = cePct;
  let liveState = 'WAIT';
  let liveTone = 'neutral';
  let liveStatusText = 'Menunggu harga live';
  let liveOverflow = 'INSIDE';

  if (Number.isFinite(liveNum) && liveNum > 0) {
    liveRawPct = mapPriceToPct(liveNum);
    livePct = toTrackPct(liveRawPct);
    if (liveRawPct < 0) liveOverflow = 'BELOW_SL';
    else if (liveRawPct > 100) liveOverflow = 'ABOVE_TP';

    const inZone = Number.isFinite(lo) && Number.isFinite(hi)
      && liveNum >= lo - 0.25 && liveNum <= hi + 0.25;
    const pastSl = dir * (liveNum - slNum) <= 0;
    const pastTp2 = hasTp2 && dir * (liveNum - tp2Num) >= 0;
    const pastTp1 = dir * (liveNum - tp1Num) >= 0;

    if (pastSl) {
      liveState = 'SL_BREACHED';
      liveTone = 'danger';
      liveStatusText = `Tembus SL (-$${Math.abs(liveNum - slNum).toFixed(2)})`;
    } else if (pastTp2) {
      if (triggered === false) {
        const distFromZoneEdge = isSell ? Math.max(0, lo - liveNum) : Math.max(0, liveNum - hi);
        const sign = isSell ? '+' : '-';
        liveState = 'WAIT_PULLBACK';
        liveTone = 'wait';
        liveStatusText = `Belum Tersentuh · Harga ${isSell ? 'di bawah' : 'di atas'} TP2 (${sign}$${distFromZoneEdge.toFixed(2)})`;
      } else {
        liveState = 'TP2_HIT';
        liveTone = 'profit';
        liveStatusText = `Target TP2 tercapai (+${computedRr2.toFixed(1)}R)`;
      }
    } else if (pastTp1) {
      if (triggered === false) {
        const distFromZoneEdge = isSell ? Math.max(0, lo - liveNum) : Math.max(0, liveNum - hi);
        const sign = isSell ? '+' : '-';
        liveState = 'WAIT_PULLBACK';
        liveTone = 'wait';
        liveStatusText = `Belum Tersentuh · Harga ${isSell ? 'di bawah' : 'di atas'} TP1 (${sign}$${distFromZoneEdge.toFixed(2)})`;
      } else {
        liveState = 'TP1_HIT';
        liveTone = 'profit';
        const curR = Math.abs(liveNum - ce) / riskUsd;
        liveStatusText = `Lewat TP1 (+${curR.toFixed(1)}R) · Kawal BEP`;
      }
    } else if (inZone) {
      liveState = 'IN_ZONE';
      liveTone = 'active';
      liveStatusText = `Di Dalam Zona Entry · $${liveNum.toFixed(2)}`;
    } else {
      const distFromZoneEdge = isSell
        ? (liveNum < lo ? lo - liveNum : liveNum - hi)
        : (liveNum > hi ? liveNum - hi : lo - liveNum);
      const isApproachingFromProfitSide = dir * (liveNum - ce) > 0;
      if (isApproachingFromProfitSide) {
        liveState = 'WAIT_PULLBACK';
        liveTone = 'wait';
        const sign = isSell ? '+' : '-';
        liveStatusText = `Jarak ke Zona ${sign}$${distFromZoneEdge.toFixed(2)}`;
      } else {
        liveState = 'RISK_ZONE';
        liveTone = 'warn';
        liveStatusText = `Dekat SL ($${Math.abs(liveNum - slNum).toFixed(2)} tersisa)`;
      }
    }
  }

  return {
    valid: true,
    side: isSell ? 'SELL' : 'BUY',
    sl: slNum,
    entryLow: lo,
    entryHigh: hi,
    entryCe: ce,
    tp1: tp1Num,
    tp2: hasTp2 ? tp2Num : null,
    livePrice: Number.isFinite(liveNum) ? liveNum : null,
    riskUsd: Number(riskUsd.toFixed(2)),
    riskPips: Math.round(riskUsd * 10),
    tp1DistUsd: Number(tp1Dist.toFixed(2)),
    rr1: computedRr1,
    rr2: computedRr2,
    slPct,
    cePct,
    zoneStartPct,
    zoneWidthPct,
    tp1Pct,
    tp2Pct,
    hasTp2,
    tp1Label: String(tp1Label || 'TP1'),
    tp2Label: String(tp2Label || 'TP2'),
    livePct,
    liveOverflow,
    liveState,
    liveTone,
    liveStatusText
  };
}

/**
 * Render the proportional POI Trade Execution Geometry Rail HTML.
 */
export function renderPoiExecutionRailHtml(model) {
  if (!model || !model.valid) return '';
  const isSell = model.side === 'SELL';
  const riskWidth = Number(Math.max(0, model.cePct - model.slPct).toFixed(2));
  const rewardWidth = Number(Math.max(0, (model.hasTp2 ? model.tp2Pct : model.tp1Pct) - model.cePct).toFixed(2));
  const rrText = model.hasTp2 && Number.isFinite(model.rr2)
    ? `R:R 1:${model.rr1.toFixed(1)} · DOL 1:${model.rr2.toFixed(1)}`
    : `R:R 1:${model.rr1.toFixed(1)}`;
  const liveTagText = Number.isFinite(model.livePrice)
    ? (model.liveOverflow === 'BELOW_SL'
        ? `◀ $${model.livePrice.toFixed(2)}`
        : (model.liveOverflow === 'ABOVE_TP'
            ? `$${model.livePrice.toFixed(2)} ▶`
            : `$${model.livePrice.toFixed(2)}`))
    : '';
  const alignClass = model.livePct > 82 ? 'is-align-right' : (model.livePct < 18 ? 'is-align-left' : '');

  return `
    <div class="poi-rail-head">
      <div class="poi-rail-title-wrap">
        <span class="poi-rail-kicker">Peta Risiko &amp; Target</span>
        <span class="poi-rail-sep" aria-hidden="true">·</span>
        <span class="poi-rail-state is-${escSvg(model.liveTone)}">${escSvg(model.liveStatusText)}</span>
      </div>
      <span class="poi-rail-rr">${escSvg(rrText)}</span>
    </div>
    <div class="poi-rail-track-wrap" role="img" aria-label="Peta posisi harga ${escSvg(model.side)}: SL ${fmtUsd(model.sl)}, Entry CE ${fmtUsd(model.entryCe)}, TP1 ${fmtUsd(model.tp1)}${model.hasTp2 ? `, TP2 ${fmtUsd(model.tp2)}` : ''}">
      <div class="poi-rail-track">
        <span class="poi-rail-seg poi-rail-seg--risk" style="left:${model.slPct}%;width:${riskWidth}%"></span>
        <span class="poi-rail-seg poi-rail-seg--reward ${isSell ? 'is-sell' : 'is-buy'}" style="left:${model.cePct}%;width:${rewardWidth}%"></span>
        <span class="poi-rail-zone ${isSell ? 'is-sell' : 'is-buy'}" style="left:${model.zoneStartPct}%;width:${model.zoneWidthPct}%"></span>
        <span class="poi-rail-tick poi-rail-tick--sl" style="left:${model.slPct}%"></span>
        <span class="poi-rail-tick poi-rail-tick--ce" style="left:${model.cePct}%"></span>
        <span class="poi-rail-tick poi-rail-tick--tp1" style="left:${model.tp1Pct}%"></span>
        ${model.hasTp2 ? `<span class="poi-rail-tick poi-rail-tick--tp2" style="left:${model.tp2Pct}%"></span>` : ''}
        ${Number.isFinite(model.livePrice) ? `
          <div class="poi-rail-cursor is-${escSvg(model.liveTone)} ${alignClass}" style="left:${model.livePct}%">
            <span class="poi-rail-cursor-tag">${escSvg(liveTagText)}</span>
            <span class="poi-rail-cursor-diamond"></span>
          </div>
        ` : ''}
      </div>
    </div>
    <div class="poi-rail-axis">
      <span class="poi-rail-node poi-rail-node--sl"><em>SL</em><b>${fmtUsd(model.sl)}</b></span>
      <span class="poi-rail-node poi-rail-node--ce ${isSell ? 'is-sell' : 'is-buy'}"><em>Entry CE</em><b>${fmtUsd(model.entryCe)}</b></span>
      <span class="poi-rail-node poi-rail-node--tp1"><em>TP1</em><b>${fmtUsd(model.tp1)}</b></span>
      ${model.hasTp2 ? `<span class="poi-rail-node poi-rail-node--tp2"><em>TP2 DOL</em><b>${fmtUsd(model.tp2)}</b></span>` : ''}
    </div>
  `.trim();
}

/**
 * Render a 5-segment confluence strength micro-bar next to the numeric score (e.g. 3/5).
 */
export function renderConfluenceSegmentsHtml(checks = []) {
  const list = Array.isArray(checks) && checks.length ? checks.slice(0, 5) : [];
  const total = Math.max(5, list.length);
  const segs = [];
  for (let i = 0; i < total; i += 1) {
    const c = list[i];
    const cls = c ? (c.ok ? 'is-pass' : (c.warn ? 'is-warn' : 'is-fail')) : 'is-empty';
    segs.push(`<span class="poi-conf-seg ${cls}"></span>`);
  }
  return segs.join('');
}

if (typeof window !== 'undefined') {
  window.AmyMappingVisuals = {
    computeWilderRsi,
    computeBiasCompassModel,
    renderBiasCompassSvg,
    computeDealingLadderModel,
    renderDealingLadderSvg,
    computePoiExecutionRailModel,
    renderPoiExecutionRailHtml,
    renderConfluenceSegmentsHtml
  };
}

