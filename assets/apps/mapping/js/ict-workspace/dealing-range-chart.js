/**
 * Dedicated TradingView Lightweight Charts Dealing Range Component.
 * Uses the exact same LightweightCharts engine, theme palette, WITA clock,
 * and interactive price/time axes as Chart Gold & Peta Harga — stripped of
 * all non-Dealing-Range clutter and focused exclusively on:
 *   - Real XAU/USD Candlesticks (M15 or H1 for PDL–PDH)
 *   - BSL / PDH (100%) · OTE Sell (62–79%) · No-Trade EQ (50%) · OTE Buy (21–38%) · SSL / PDL (0%)
 *   - Optional active BUY / SELL POI bands within the Dealing Range
 */

function toFinite(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

/**
 * Pure integer dimension resolver for ResizeObserver → rAF chart resizing.
 * Floors subpixel widths/heights and suppresses no-op resizes to prevent
 * ResizeObserver feedback loops across flex/grid containers.
 */
export function resolveChartSize(width, height, prevWidth = 0, prevHeight = 0) {
  const w = Math.floor(Number(width) || 0);
  const h = Math.floor(Number(height) || 0);
  if (w <= 0 || h <= 0) {
    return { width: 0, height: 0, changed: false };
  }
  const changed = w !== Math.floor(Number(prevWidth) || 0) || h !== Math.floor(Number(prevHeight) || 0);
  return { width: w, height: h, changed };
}

/**
 * Normalize raw candle rows into strictly ascending, deduplicated
 * TradingView Lightweight Charts bars ({ time, open, high, low, close }).
 */
export function normalizeLightweightCandles(rows, maxBars = 120, livePrice = NaN) {
  if (!Array.isArray(rows) || !rows.length) return [];
  const byTime = new Map();
  for (let i = 0; i < rows.length; i += 1) {
    const c = rows[i];
    if (!c) continue;
    const rawTime = Number(c.open_time ?? c.time);
    const open = Number(c.open);
    const high = Number(c.high);
    const low = Number(c.low);
    const close = Number(c.close);
    if (!Number.isFinite(rawTime) || rawTime <= 0) continue;
    if (!Number.isFinite(open) || !Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close)) continue;
    if (open <= 0 || close <= 0 || high < low) continue;
    // Normalize ms timestamps to unix seconds if needed
    const time = rawTime > 1e11 ? Math.floor(rawTime / 1000) : Math.floor(rawTime);
    byTime.set(time, {
      time,
      open,
      high: Math.max(high, open, close),
      low: Math.min(low, open, close),
      close
    });
  }
  const sorted = Array.from(byTime.values()).sort((a, b) => a.time - b.time);
  const limit = Math.max(10, Math.floor(Number(maxBars) || 120));
  const sliced = sorted.length > limit ? sorted.slice(-limit) : sorted;
  if (sliced.length && Number.isFinite(livePrice) && livePrice > 0) {
    const last = { ...sliced[sliced.length - 1] };
    last.close = livePrice;
    if (livePrice > last.high) last.high = livePrice;
    if (livePrice < last.low) last.low = livePrice;
    sliced[sliced.length - 1] = last;
  }
  return sliced;
}

/**
 * Pure Dealing Range geometry for Lightweight Charts overlays & autoscale bounds.
 */
export function computeDealingRangeZones({
  low = NaN,
  high = NaN,
  eq = NaN,
  topName = 'BSL',
  botName = 'SSL',
  isBslSwept = false,
  isSslSwept = false,
  isBullBreakout = false,
  isBearBreakdown = false
} = {}) {
  const lo = toFinite(low);
  const hi = toFinite(high);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) {
    return { valid: false };
  }
  const span = hi - lo;
  const mid = Number.isFinite(toFinite(eq)) ? toFinite(eq) : (lo + hi) / 2;
  const pad = Math.max(span * 0.12, 1.5);
  return {
    valid: true,
    low: Number(lo.toFixed(2)),
    high: Number(hi.toFixed(2)),
    eq: Number(mid.toFixed(2)),
    span: Number(span.toFixed(2)),
    topName: String(topName || 'BSL'),
    botName: String(botName || 'SSL'),
    isBslSwept: Boolean(isBslSwept),
    isSslSwept: Boolean(isSslSwept),
    isBullBreakout: Boolean(isBullBreakout),
    isBearBreakdown: Boolean(isBearBreakdown),
    oteSellHigh: Number((lo + span * 0.79).toFixed(2)),
    oteSellLow: Number((lo + span * 0.62).toFixed(2)),
    noTradeHigh: Number((lo + span * 0.525).toFixed(2)),
    noTradeLow: Number((lo + span * 0.475).toFixed(2)),
    oteBuyHigh: Number((lo + span * 0.38).toFixed(2)),
    oteBuyLow: Number((lo + span * 0.21).toFixed(2)),
    autoscaleMin: Number((lo - pad).toFixed(2)),
    autoscaleMax: Number((hi + pad).toFixed(2))
  };
}

/**
 * Pure Current Price Position & Dynamic Boundary State evaluator.
 * Shared by both the Lightweight Charts canvas overlay and the
 * precision Dealing Range Position Meter in the Mapping Cockpit.
 */
export function computeDealingRangePosition({
  low = NaN,
  high = NaN,
  eq = NaN,
  livePrice = NaN,
  topName = 'BSL',
  botName = 'SSL',
  isBslSwept = false,
  isSslSwept = false,
  isBullBreakout = false,
  isBearBreakdown = false
} = {}) {
  const lo = toFinite(low);
  const hi = toFinite(high);
  const price = toFinite(livePrice);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo || !Number.isFinite(price) || price <= 0) {
    return { valid: false };
  }
  const span = hi - lo;
  const mid = Number.isFinite(toFinite(eq)) ? toFinite(eq) : (lo + hi) / 2;
  const rawPct = ((price - lo) / span) * 100;
  const clampedPct = Math.max(0, Math.min(100, rawPct));
  const roundedPct = Math.round(clampedPct);
  const tName = String(topName || 'BSL');
  const bName = String(botName || 'SSL');

  let outOfRange = 'INSIDE';
  let overflowUsd = 0;
  if (price > hi) {
    outOfRange = 'ABOVE';
    overflowUsd = Number((price - hi).toFixed(2));
  } else if (price < lo) {
    outOfRange = 'BELOW';
    overflowUsd = Number((lo - price).toFixed(2));
  }

  const bullBreakout = Boolean(isBullBreakout || (outOfRange === 'ABOVE' && rawPct > 102));
  const bearBreakdown = Boolean(isBearBreakdown || (outOfRange === 'BELOW' && rawPct < -2));
  const topStatus = bullBreakout ? 'BREAK' : (isBslSwept || outOfRange === 'ABOVE' ? 'SWEPT' : 'INTACT');
  const botStatus = bearBreakdown ? 'BREAK' : (isSslSwept || outOfRange === 'BELOW' ? 'SWEPT' : 'INTACT');

  let zoneKey = 'no_trade_eq';
  let zoneLabel = 'Equilibrium · No-Trade';
  let shortZoneLabel = 'EQ · No-Trade';
  let tone = 'eq';

  if (bullBreakout) {
    zoneKey = 'breakout_bull';
    zoneLabel = `Breakout di atas ${tName}`;
    shortZoneLabel = `Breakout > ${tName}`;
    tone = 'break';
  } else if (bearBreakdown) {
    zoneKey = 'breakdown_bear';
    zoneLabel = `Breakdown di bawah ${bName}`;
    shortZoneLabel = `Breakdown < ${bName}`;
    tone = 'break';
  } else if (isBslSwept || outOfRange === 'ABOVE') {
    zoneKey = 'swept_bsl';
    zoneLabel = `Sweep ${tName} · Extreme Premium`;
    shortZoneLabel = `Sweep ${tName}`;
    tone = 'break';
  } else if (isSslSwept || outOfRange === 'BELOW') {
    zoneKey = 'swept_ssl';
    zoneLabel = `Sweep ${bName} · Extreme Discount`;
    shortZoneLabel = `Sweep ${bName}`;
    tone = 'break';
  } else if (rawPct > 79) {
    zoneKey = 'extreme_premium';
    zoneLabel = 'Extreme Premium';
    shortZoneLabel = 'Ext. Premium';
    tone = 'sell';
  } else if (rawPct >= 62) {
    zoneKey = 'ote_sell';
    zoneLabel = 'OTE Sell (62–79%)';
    shortZoneLabel = 'OTE Sell';
    tone = 'sell';
  } else if (rawPct > 52.5) {
    zoneKey = 'premium';
    zoneLabel = 'Zona Premium';
    shortZoneLabel = 'Zona Premium';
    tone = 'sell';
  } else if (rawPct >= 47.5) {
    zoneKey = 'no_trade_eq';
    zoneLabel = 'Equilibrium · No-Trade';
    shortZoneLabel = 'EQ · No-Trade';
    tone = 'eq';
  } else if (rawPct > 38) {
    zoneKey = 'discount';
    zoneLabel = 'Zona Diskon';
    shortZoneLabel = 'Zona Diskon';
    tone = 'buy';
  } else if (rawPct >= 21) {
    zoneKey = 'ote_buy';
    zoneLabel = 'OTE Buy (21–38%)';
    shortZoneLabel = 'OTE Buy';
    tone = 'buy';
  } else {
    zoneKey = 'extreme_discount';
    zoneLabel = 'Extreme Discount';
    shortZoneLabel = 'Ext. Discount';
    tone = 'buy';
  }

  const shortPctText = outOfRange === 'ABOVE'
    ? `>100% (+$${overflowUsd.toFixed(2)})`
    : (outOfRange === 'BELOW' ? `<0% (-$${overflowUsd.toFixed(2)})` : `${roundedPct}%`);
  const markerPctLabel = outOfRange === 'ABOVE'
    ? '>100%'
    : (outOfRange === 'BELOW' ? '<0%' : `${roundedPct}%`);

  const eqDelta = Number((price - mid).toFixed(2));
  const eqDeltaText = `${eqDelta >= 0 ? '+' : '-'}$${Math.abs(eqDelta).toFixed(2)} dari EQ`;

  const highFixed = Number(hi.toFixed(2));
  const lowFixed = Number(lo.toFixed(2));

  return {
    valid: true,
    livePrice: Number(price.toFixed(2)),
    low: lowFixed,
    high: highFixed,
    eq: Number(mid.toFixed(2)),
    span: Number(span.toFixed(2)),
    rawPct: Number(rawPct.toFixed(1)),
    clampedPct: Number(clampedPct.toFixed(1)),
    verticalBottomPct: Number(clampedPct.toFixed(1)),
    roundedPct,
    shortPctText,
    markerPctLabel,
    outOfRange,
    overflowUsd,
    zoneKey,
    zoneLabel,
    shortZoneLabel,
    tone,
    eqDelta,
    eqDeltaText,
    topName: tName,
    botName: bName,
    boundaryState: { topStatus, botStatus },
    topBoundaryHighlight: {
      status: topStatus,
      breached: topStatus !== 'INTACT',
      pct: 100,
      price: highFixed,
      label: tName
    },
    bottomBoundaryHighlight: {
      status: botStatus,
      breached: botStatus !== 'INTACT',
      pct: 0,
      price: lowFixed,
      label: bName
    }
  };
}

const NY_WEEKEND_FMT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
  weekday: 'short'
});

const WITA_CROSSHAIR_FMT = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Makassar',
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

const WITA_DAY_FMT = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Makassar',
  day: '2-digit',
  month: 'short'
});

const WITA_HM_FMT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Makassar',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

function isWeekendClosure(timeSec) {
  try {
    const parts = NY_WEEKEND_FMT.formatToParts(new Date(timeSec * 1000));
    let weekday = '';
    let h = 0;
    let m = 0;
    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      if (p.type === 'weekday') weekday = p.value;
      else if (p.type === 'hour') h = Number(p.value || 0);
      else if (p.type === 'minute') m = Number(p.value || 0);
    }
    const hour = h + m / 60;
    if (weekday === 'Sat') return true;
    if (weekday === 'Sun') return hour < 17;
    if (weekday === 'Fri') return hour >= 17;
    return false;
  } catch (_) {
    const d = new Date(timeSec * 1000);
    const day = d.getUTCDay();
    return day === 6 || day === 0;
  }
}

function formatWitaCrosshairTime(timeSec) {
  const ts = typeof timeSec === 'number' ? timeSec : Number(timeSec);
  if (!Number.isFinite(ts) || ts <= 0) return '';
  try {
    const parts = WITA_CROSSHAIR_FMT.formatToParts(new Date(ts * 1000));
    let day = '';
    let month = '';
    let hour = '';
    let minute = '';
    for (let i = 0; i < parts.length; i += 1) {
      const x = parts[i];
      if (x.type === 'day') day = x.value;
      else if (x.type === 'month') month = x.value;
      else if (x.type === 'hour') hour = x.value;
      else if (x.type === 'minute') minute = x.value;
    }
    return `${day} ${month} ${hour}:${minute} WITA`;
  } catch (_) {
    return '';
  }
}

function formatWitaTickMark(timeSec, tickMarkType) {
  const ts = typeof timeSec === 'number' ? timeSec : Number(timeSec);
  if (!Number.isFinite(ts) || ts <= 0) return '';
  try {
    const d = new Date(ts * 1000);
    if (tickMarkType <= 2) {
      return WITA_DAY_FMT.format(d);
    }
    const parts = WITA_HM_FMT.formatToParts(d);
    let hour = '';
    let minute = '';
    for (let i = 0; i < parts.length; i += 1) {
      const x = parts[i];
      if (x.type === 'hour') hour = x.value;
      else if (x.type === 'minute') minute = x.value;
    }
    return `${hour}:${minute}`;
  } catch (_) {
    return '';
  }
}

function getThemePalette() {
  const light = typeof document !== 'undefined' && (
    document.documentElement.dataset.amyfxTheme === 'light' ||
    document.documentElement.dataset.theme === 'light'
  );
  if (light) {
    return {
      light: true,
      bg: '#FFFFFF',
      text: '#475569',
      grid: '#E2E8F0',
      border: '#CBD5E1',
      crosshair: '#64748B',
      crosshairBg: '#1E293B',
      up: '#059669',
      down: '#E11D48',
      sellLine: '#DC2626',
      buyLine: '#059669',
      eqLine: '#B45309',
      premTop: 'rgba(220, 38, 38, 0.065)',
      premBot: 'rgba(220, 38, 38, 0.01)',
      discTop: 'rgba(5, 150, 105, 0.01)',
      discBot: 'rgba(5, 150, 105, 0.065)',
      oteSellFill: 'rgba(220, 38, 38, 0.095)',
      oteSellStroke: 'rgba(220, 38, 38, 0.34)',
      oteBuyFill: 'rgba(5, 150, 105, 0.095)',
      oteBuyStroke: 'rgba(5, 150, 105, 0.34)',
      eqFill: 'rgba(217, 119, 6, 0.09)',
      eqHatch: 'rgba(180, 83, 9, 0.16)',
      badgeBg: 'rgba(255, 255, 255, 0.90)',
      sellText: '#B91C1C',
      buyText: '#047857',
      eqText: '#B45309',
      poiSellFill: 'rgba(220, 38, 38, 0.14)',
      poiSellStroke: 'rgba(220, 38, 38, 0.55)',
      poiBuyFill: 'rgba(5, 150, 105, 0.14)',
      poiBuyStroke: 'rgba(5, 150, 105, 0.55)',
      outsideVeil: 'rgba(15, 23, 42, 0.065)',
      topBoundGlow: 'rgba(220, 38, 38, 0.28)',
      topBoundGlowOuter: 'rgba(220, 38, 38, 0.14)',
      topGlowShadow: 'rgba(220, 38, 38, 0.48)',
      topCoreLine: '#FCA5A5',
      botBoundGlow: 'rgba(5, 150, 105, 0.28)',
      botBoundGlowOuter: 'rgba(5, 150, 105, 0.14)',
      botGlowShadow: 'rgba(5, 150, 105, 0.48)',
      botCoreLine: '#6EE7B7',
      breachGlow: 'rgba(217, 119, 6, 0.34)',
      breachGlowOuter: 'rgba(217, 119, 6, 0.16)',
      breachGlowShadow: 'rgba(217, 119, 6, 0.55)',
      breachCoreLine: '#FDE68A',
      breachLine: '#D97706',
      corridorRightBorder: 'rgba(15, 23, 42, 0.14)',
      liveSell: '#DC2626',
      liveBuy: '#059669',
      liveEq: '#B45309',
      liveBreak: '#D97706',
      liveBadgeBg: 'rgba(15, 23, 42, 0.90)',
      liveBadgeText: '#FFFFFF'
    };
  }
  return {
    light: false,
    bg: '#06090F',
    text: '#94A3B8',
    grid: '#141B29',
    border: '#1E293B',
    crosshair: '#64748B',
    crosshairBg: '#1E293B',
    up: '#00C896',
    down: '#FF4D6A',
    sellLine: '#F87171',
    buyLine: '#34D399',
    eqLine: '#F5C451',
    premTop: 'rgba(239, 68, 68, 0.10)',
    premBot: 'rgba(239, 68, 68, 0.015)',
    discTop: 'rgba(16, 185, 129, 0.015)',
    discBot: 'rgba(16, 185, 129, 0.10)',
    oteSellFill: 'rgba(239, 68, 68, 0.135)',
    oteSellStroke: 'rgba(248, 113, 113, 0.38)',
    oteBuyFill: 'rgba(16, 185, 129, 0.135)',
    oteBuyStroke: 'rgba(52, 211, 153, 0.38)',
    eqFill: 'rgba(245, 196, 81, 0.095)',
    eqHatch: 'rgba(245, 196, 81, 0.18)',
    badgeBg: 'rgba(6, 9, 15, 0.88)',
    sellText: '#FCA5A5',
    buyText: '#6EE7B7',
    eqText: '#F5C451',
    poiSellFill: 'rgba(239, 68, 68, 0.20)',
    poiSellStroke: 'rgba(248, 113, 113, 0.62)',
    poiBuyFill: 'rgba(16, 185, 129, 0.20)',
    poiBuyStroke: 'rgba(52, 211, 153, 0.62)',
    outsideVeil: 'rgba(2, 6, 14, 0.50)',
    topBoundGlow: 'rgba(248, 113, 113, 0.36)',
    topBoundGlowOuter: 'rgba(248, 113, 113, 0.16)',
    topGlowShadow: 'rgba(248, 113, 113, 0.78)',
    topCoreLine: '#FECACA',
    botBoundGlow: 'rgba(52, 211, 153, 0.36)',
    botBoundGlowOuter: 'rgba(52, 211, 153, 0.16)',
    botGlowShadow: 'rgba(52, 211, 153, 0.78)',
    botCoreLine: '#A7F3D0',
    breachGlow: 'rgba(245, 196, 81, 0.40)',
    breachGlowOuter: 'rgba(245, 196, 81, 0.18)',
    breachGlowShadow: 'rgba(245, 196, 81, 0.82)',
    breachCoreLine: '#FEF3C7',
    breachLine: '#F5C451',
    corridorRightBorder: 'rgba(148, 163, 184, 0.22)',
    liveSell: '#F87171',
    liveBuy: '#34D399',
    liveEq: '#F5C451',
    liveBreak: '#FBBF24',
    liveBadgeBg: 'rgba(15, 23, 42, 0.94)',
    liveBadgeText: '#F8FAFC'
  };
}

/**
 * Create a dedicated Lightweight Charts Dealing Range instance inside `element`.
 */
export function createDealingRangeChart(element, { onCrosshairChange = null } = {}) {
  if (!element || typeof window === 'undefined' || !window.LightweightCharts) {
    return null;
  }

  let palette = getThemePalette();
  let currentZones = { valid: false };
  let currentCandles = [];
  let currentTf = 'M15';
  let currentMode = 'M15';
  let currentPois = { buy: null, sell: null };
  let currentLivePrice = NaN;
  let dataKey = '';
  let priceLinesKey = '';
  let priceLines = [];
  let activeBar = null;
  let isHovering = false;
  let rafId = null;
  let needsResizeSync = false;
  const initSize = resolveChartSize(element.clientWidth || 380, element.clientHeight || 318);
  let lastW = initSize.width || 380;
  let lastH = initSize.height || 318;

  // Use explicit width/height + rAF-deferred ResizeObserver instead of LW Charts'
  // synchronous `autoSize: true` so container mutations never trigger
  // "ResizeObserver loop completed with undelivered notifications."
  const chart = window.LightweightCharts.createChart(element, {
    autoSize: false,
    width: lastW,
    height: lastH,
    localization: {
      timeFormatter: formatWitaCrosshairTime
    },
    layout: {
      background: { color: palette.bg },
      textColor: palette.text,
      fontSize: 11,
      fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace"
    },
    grid: {
      vertLines: { color: palette.grid },
      horzLines: { color: palette.grid }
    },
    crosshair: {
      vertLine: { color: palette.crosshair, labelBackgroundColor: palette.crosshairBg },
      horzLine: { color: palette.crosshair, labelBackgroundColor: palette.crosshairBg }
    },
    timeScale: {
      timeVisible: true,
      secondsVisible: false,
      borderColor: palette.border,
      rightOffset: 4,
      tickMarkFormatter: formatWitaTickMark
    },
    rightPriceScale: {
      minimumWidth: 66,
      autoScale: true,
      borderColor: palette.border,
      scaleMargins: { top: 0.08, bottom: 0.08 }
    },
    handleScale: {
      pinch: true,
      mouseWheel: true,
      axisPressedMouseMove: { time: true, price: true },
      axisDoubleClickReset: { time: true, price: true }
    },
    handleScroll: {
      vertTouchDrag: false,
      horzTouchDrag: true,
      pressedMouseMove: true,
      mouseWheel: true
    }
  });

  const series = chart.addCandlestickSeries({
    upColor: palette.up,
    downColor: palette.down,
    borderVisible: false,
    wickUpColor: palette.up,
    wickDownColor: palette.down,
    priceLineVisible: true,
    lastValueVisible: true,
    autoscaleInfoProvider: (original) => {
      const res = original ? original() : null;
      if (!currentZones.valid) return res;
      let minValue = currentZones.autoscaleMin;
      let maxValue = currentZones.autoscaleMax;
      if (res && res.priceRange) {
        const cMin = res.priceRange.minValue;
        const cMax = res.priceRange.maxValue;
        if (Number.isFinite(cMin) && Number.isFinite(cMax)) {
          minValue = Math.min(minValue, cMin);
          maxValue = Math.max(maxValue, cMax);
          const maxSpan = currentMode === 'MAJOR' ? 140 : 95;
          if (maxValue - minValue > maxSpan) {
            const center = (currentZones.low + currentZones.high) / 2;
            minValue = Math.min(currentZones.autoscaleMin, center - maxSpan / 2);
            maxValue = Math.max(currentZones.autoscaleMax, center + maxSpan / 2);
          }
        }
      }
      return {
        priceRange: { minValue, maxValue },
        margins: { above: 10, below: 10 }
      };
    }
  });

  // Dedicated Dealing Range Canvas Overlay (clipped strictly inside plot area)
  const overlay = document.createElement('canvas');
  overlay.className = 'dr-chart-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  element.appendChild(overlay);
  const ctx = overlay.getContext('2d');

  function schedulePaint(withResize = false) {
    if (withResize) needsResizeSync = true;
    if (rafId == null) {
      rafId = requestAnimationFrame(paintOverlay);
    }
  }

  function paintOverlay() {
    rafId = null;
    if (!ctx || !element) return;
    const size = resolveChartSize(element.clientWidth, element.clientHeight, lastW, lastH);
    if (!size.width || !size.height) return;
    if (needsResizeSync || size.changed) {
      needsResizeSync = false;
      if (size.changed && typeof chart.resize === 'function') {
        lastW = size.width;
        lastH = size.height;
        chart.resize(size.width, size.height);
      }
    }
    const w = size.width;
    const h = size.height;
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (overlay.width !== targetW || overlay.height !== targetH) {
      overlay.width = targetW;
      overlay.height = targetH;
      overlay.style.width = `${w}px`;
      overlay.style.height = `${h}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (!currentZones.valid || !currentCandles.length) return;

    const priceAxisW = chart.priceScale('right')?.width?.() || 66;
    const timeAxisH = chart.timeScale()?.height?.() || 26;
    const plotRight = Math.max(0, w - priceAxisW);
    const plotBottom = Math.max(0, h - timeAxisH);
    if (plotRight < 40 || plotBottom < 40) return;

    const yOf = p => series.priceToCoordinate(p);
    const yHigh = yOf(currentZones.high);
    const yLow = yOf(currentZones.low);
    const yEq = yOf(currentZones.eq);
    const yOteSellHi = yOf(currentZones.oteSellHigh);
    const yOteSellLo = yOf(currentZones.oteSellLow);
    const yNtHi = yOf(currentZones.noTradeHigh);
    const yNtLo = yOf(currentZones.noTradeLow);
    const yOteBuyHi = yOf(currentZones.oteBuyHigh);
    const yOteBuyLo = yOf(currentZones.oteBuyLow);

    if (yHigh == null || yLow == null || yEq == null) return;

    const p = palette;
    const spineX = 8;
    const badgeLeftX = 20;
    const placedBadges = [];
    // Reserve top-left safe band for OHLC HUD
    placedBadges.push({ left: 0, right: Math.min(plotRight, 268), top: 0, bottom: 25 });

    const drawBadge = (text, bxReq, byCenter, textColor, borderColor, alignRight = false, bgOverride = null, glowColor = null) => {
      if (!text) return false;
      ctx.font = "700 9.5px ui-monospace, 'SFMono-Regular', Menlo, monospace";
      const tw = ctx.measureText(text).width;
      const padX = 5.5;
      const boxW = tw + padX * 2;
      const boxH = 15.5;
      const bx = alignRight
        ? Math.max(badgeLeftX, Math.min(bxReq - boxW, plotRight - boxW - 6))
        : Math.max(badgeLeftX, Math.min(bxReq, plotRight - boxW - 6));
      const by = byCenter - boxH / 2;
      if (by < 2 || by + boxH > plotBottom - 2) return false;

      const rect = { left: bx, right: bx + boxW, top: by, bottom: by + boxH };
      const collides = placedBadges.some(b =>
        rect.left < b.right + 3 && rect.right > b.left - 3 &&
        rect.top < b.bottom + 2 && rect.bottom > b.top - 2
      );
      if (collides) return false;
      placedBadges.push(rect);

      ctx.save();
      if (glowColor) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = p.light ? 6 : 10;
      }
      ctx.fillStyle = bgOverride || p.badgeBg;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(bx, by, boxW, boxH, 3.5);
      } else {
        ctx.rect(bx, by, boxW, boxH);
      }
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = glowColor ? 1.3 : 0.9;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = textColor;
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + padX, by + boxH / 2 + 0.3);
      ctx.restore();
      return true;
    };

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, plotRight, plotBottom);
    ctx.clip();

    // 0. Outside-Range Subtle Dimming Veil — frames the active [0%..100%] Dealing Range cleanly
    if (yHigh > 0) {
      ctx.fillStyle = p.outsideVeil;
      ctx.fillRect(0, 0, plotRight, Math.min(plotBottom, yHigh));
    }
    if (yLow < plotBottom) {
      const belowStart = Math.max(0, yLow);
      ctx.fillStyle = p.outsideVeil;
      ctx.fillRect(0, belowStart, plotRight, plotBottom - belowStart);
    }

    // 1. Subtle Premium (52.5%..100%) and Discount (0%..47.5%) vertical gradients
    if (yNtHi != null && yNtHi > yHigh) {
      const gradPrem = ctx.createLinearGradient(0, yHigh, 0, yNtHi);
      gradPrem.addColorStop(0, p.premTop);
      gradPrem.addColorStop(1, p.premBot);
      ctx.fillStyle = gradPrem;
      ctx.fillRect(spineX, yHigh, plotRight - spineX, yNtHi - yHigh);
    }
    if (yNtLo != null && yLow > yNtLo) {
      const gradDisc = ctx.createLinearGradient(0, yNtLo, 0, yLow);
      gradDisc.addColorStop(0, p.discTop);
      gradDisc.addColorStop(1, p.discBot);
      ctx.fillStyle = gradDisc;
      ctx.fillRect(spineX, yNtLo, plotRight - spineX, yLow - yNtLo);
    }

    // Resolve Current Price Position & Dynamic Boundary State once (SSOT for both boundaries and live beacon)
    const fallbackClose = activeBar?.close ?? currentCandles[currentCandles.length - 1]?.close;
    const liveVal = Number.isFinite(currentLivePrice) && currentLivePrice > 0 ? currentLivePrice : fallbackClose;
    const posState = computeDealingRangePosition({
      low: currentZones.low,
      high: currentZones.high,
      eq: currentZones.eq,
      livePrice: liveVal,
      topName: currentZones.topName,
      botName: currentZones.botName,
      isBslSwept: currentZones.isBslSwept,
      isSslSwept: currentZones.isSslSwept,
      isBullBreakout: currentZones.isBullBreakout,
      isBearBreakdown: currentZones.isBearBreakdown
    });

    // 1b. Dynamic Top & Bottom Range Boundary Highlights (luminous dual-layer border + glow + corner brackets + axis pointers)
    const topStatus = posState.valid
      ? posState.topBoundaryHighlight.status
      : (currentZones.isBullBreakout ? 'BREAK' : (currentZones.isBslSwept ? 'SWEPT' : 'INTACT'));
    const botStatus = posState.valid
      ? posState.bottomBoundaryHighlight.status
      : (currentZones.isBearBreakdown ? 'BREAK' : (currentZones.isSslSwept ? 'SWEPT' : 'INTACT'));
    const topBreached = topStatus !== 'INTACT';
    const botBreached = botStatus !== 'INTACT';
    const topRailColor = topBreached ? p.breachLine : p.sellLine;
    const botRailColor = botBreached ? p.breachLine : p.buyLine;
    const topGlowShadow = topBreached ? p.breachGlowShadow : p.topGlowShadow;
    const botGlowShadow = botBreached ? p.breachGlowShadow : p.botGlowShadow;
    const topCoreLine = topBreached ? p.breachCoreLine : p.topCoreLine;
    const botCoreLine = botBreached ? p.breachCoreLine : p.botCoreLine;
    const bracketLen = 18;
    const bracketDrop = 12;
    const rightEdgeX = plotRight - 1.5;

    // Subtle vertical corridor border on the right plot edge framing [High..Low]
    if (yLow > yHigh + 4) {
      const frameTop = Math.max(0, yHigh);
      const frameBot = Math.min(plotBottom, yLow);
      if (frameBot > frameTop) {
        ctx.save();
        ctx.strokeStyle = p.corridorRightBorder;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(rightEdgeX, frameTop);
        ctx.lineTo(rightEdgeX, frameBot);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (yHigh > -20 && yHigh < plotBottom + 20) {
      // Luminous symmetric outer + inner glow aura around Top Price Level (High)
      const topOuterSpan = topBreached ? 14 : 9;
      const topInnerSpan = topBreached ? 26 : 22;
      const gradTop = ctx.createLinearGradient(0, yHigh - topOuterSpan, 0, yHigh + topInnerSpan);
      const peakStop = topOuterSpan / (topOuterSpan + topInnerSpan);
      gradTop.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradTop.addColorStop(Math.max(0.05, peakStop - 0.14), topBreached ? p.breachGlowOuter : p.topBoundGlowOuter);
      gradTop.addColorStop(peakStop, topBreached ? p.breachGlow : p.topBoundGlow);
      gradTop.addColorStop(Math.min(0.95, peakStop + 0.18), topBreached ? p.breachGlowOuter : p.topBoundGlowOuter);
      gradTop.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradTop;
      ctx.fillRect(spineX, yHigh - topOuterSpan, rightEdgeX - spineX, topOuterSpan + topInnerSpan);

      // Glowing primary boundary border + crisp specular core + corner brackets (┌ ... ┐) + right-axis pointer
      ctx.save();
      ctx.shadowColor = topGlowShadow;
      ctx.shadowBlur = p.light ? 8 : 13;
      ctx.strokeStyle = topRailColor;
      ctx.lineWidth = topBreached ? 3 : 2.6;
      ctx.setLineDash(topBreached ? [7, 3] : []);
      ctx.beginPath();
      ctx.moveTo(spineX, yHigh);
      ctx.lineTo(rightEdgeX, yHigh);
      ctx.stroke();
      ctx.setLineDash([]);

      // Specular inner core hairline for razor-sharp definition
      ctx.shadowBlur = 0;
      ctx.strokeStyle = topCoreLine;
      ctx.globalAlpha = p.light ? 0.55 : 0.72;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(spineX + 2, yHigh);
      ctx.lineTo(rightEdgeX - 4, yHigh);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Glowing corner brackets framing the top of the Dealing Range
      ctx.shadowColor = topGlowShadow;
      ctx.shadowBlur = p.light ? 6 : 10;
      ctx.strokeStyle = topRailColor;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(spineX, yHigh + bracketDrop);
      ctx.lineTo(spineX, yHigh);
      ctx.lineTo(spineX + bracketLen, yHigh);
      ctx.moveTo(rightEdgeX - bracketLen, yHigh);
      ctx.lineTo(rightEdgeX, yHigh);
      ctx.lineTo(rightEdgeX, yHigh + bracketDrop);
      ctx.stroke();

      // Right-edge triangular pointer anchoring directly into the High price-axis badge
      ctx.fillStyle = topRailColor;
      ctx.beginPath();
      ctx.moveTo(plotRight, yHigh);
      ctx.lineTo(plotRight - 6, yHigh - 4);
      ctx.lineTo(plotRight - 6, yHigh + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (yLow > -20 && yLow < plotBottom + 20) {
      // Luminous symmetric outer + inner glow aura around Bottom Price Level (Low)
      const botInnerSpan = botBreached ? 26 : 22;
      const botOuterSpan = botBreached ? 14 : 9;
      const gradBot = ctx.createLinearGradient(0, yLow - botInnerSpan, 0, yLow + botOuterSpan);
      const peakStop = botInnerSpan / (botInnerSpan + botOuterSpan);
      gradBot.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradBot.addColorStop(Math.max(0.05, peakStop - 0.18), botBreached ? p.breachGlowOuter : p.botBoundGlowOuter);
      gradBot.addColorStop(peakStop, botBreached ? p.breachGlow : p.botBoundGlow);
      gradBot.addColorStop(Math.min(0.95, peakStop + 0.14), botBreached ? p.breachGlowOuter : p.botBoundGlowOuter);
      gradBot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradBot;
      ctx.fillRect(spineX, yLow - botInnerSpan, rightEdgeX - spineX, botInnerSpan + botOuterSpan);

      // Glowing primary boundary border + crisp specular core + corner brackets (└ ... ┘) + right-axis pointer
      ctx.save();
      ctx.shadowColor = botGlowShadow;
      ctx.shadowBlur = p.light ? 8 : 13;
      ctx.strokeStyle = botRailColor;
      ctx.lineWidth = botBreached ? 3 : 2.6;
      ctx.setLineDash(botBreached ? [7, 3] : []);
      ctx.beginPath();
      ctx.moveTo(spineX, yLow);
      ctx.lineTo(rightEdgeX, yLow);
      ctx.stroke();
      ctx.setLineDash([]);

      // Specular inner core hairline for razor-sharp definition
      ctx.shadowBlur = 0;
      ctx.strokeStyle = botCoreLine;
      ctx.globalAlpha = p.light ? 0.55 : 0.72;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(spineX + 2, yLow);
      ctx.lineTo(rightEdgeX - 4, yLow);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Glowing corner brackets framing the bottom of the Dealing Range
      ctx.shadowColor = botGlowShadow;
      ctx.shadowBlur = p.light ? 6 : 10;
      ctx.strokeStyle = botRailColor;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(spineX, yLow - bracketDrop);
      ctx.lineTo(spineX, yLow);
      ctx.lineTo(spineX + bracketLen, yLow);
      ctx.moveTo(rightEdgeX - bracketLen, yLow);
      ctx.lineTo(rightEdgeX, yLow);
      ctx.lineTo(rightEdgeX, yLow - bracketDrop);
      ctx.stroke();

      // Right-edge triangular pointer anchoring directly into the Low price-axis badge
      ctx.fillStyle = botRailColor;
      ctx.beginPath();
      ctx.moveTo(plotRight, yLow);
      ctx.lineTo(plotRight - 6, yLow - 4);
      ctx.lineTo(plotRight - 6, yLow + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. OTE Sell Band (62%–79%)
    if (yOteSellHi != null && yOteSellLo != null && yOteSellLo > yOteSellHi) {
      const hBand = yOteSellLo - yOteSellHi;
      ctx.fillStyle = p.oteSellFill;
      ctx.fillRect(spineX, yOteSellHi, plotRight - spineX, hBand);
      ctx.strokeStyle = p.oteSellStroke;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(spineX, yOteSellHi);
      ctx.lineTo(plotRight, yOteSellHi);
      ctx.moveTo(spineX, yOteSellLo);
      ctx.lineTo(plotRight, yOteSellLo);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 3. OTE Buy Band (21%–38%)
    if (yOteBuyHi != null && yOteBuyLo != null && yOteBuyLo > yOteBuyHi) {
      const hBand = yOteBuyLo - yOteBuyHi;
      ctx.fillStyle = p.oteBuyFill;
      ctx.fillRect(spineX, yOteBuyHi, plotRight - spineX, hBand);
      ctx.strokeStyle = p.oteBuyStroke;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(spineX, yOteBuyHi);
      ctx.lineTo(plotRight, yOteBuyHi);
      ctx.moveTo(spineX, yOteBuyLo);
      ctx.lineTo(plotRight, yOteBuyLo);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 4. No-Trade EQ Band (47.5%–52.5%) with subtle diagonal hatch
    if (yNtHi != null && yNtLo != null && yNtLo > yNtHi) {
      const ntH = Math.max(8, yNtLo - yNtHi);
      const ntMid = (yNtHi + yNtLo) / 2;
      const ntTop = ntMid - ntH / 2;
      ctx.fillStyle = p.eqFill;
      ctx.fillRect(spineX, ntTop, plotRight - spineX, ntH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(spineX, ntTop, plotRight - spineX, ntH);
      ctx.clip();
      ctx.strokeStyle = p.eqHatch;
      ctx.lineWidth = 1;
      for (let gx = spineX - ntH; gx < plotRight + ntH; gx += 9) {
        ctx.beginPath();
        ctx.moveTo(gx, ntTop + ntH);
        ctx.lineTo(gx + ntH, ntTop);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4b. Left-Edge Dynamic Range Boundary Caliper Spine (0% SSL/PDL ↔ 50% EQ ↔ 100% BSL/PDH)
    const topCapColor = topBreached ? p.breachLine : p.sellLine;
    const botCapColor = botBreached ? p.breachLine : p.buyLine;
    const clampedTopY = Math.max(2, Math.min(plotBottom - 2, yHigh));
    const clampedBotY = Math.max(2, Math.min(plotBottom - 2, yLow));
    const clampedEqY = Math.max(clampedTopY, Math.min(clampedBotY, yEq));

    ctx.save();
    ctx.lineCap = 'round';
    // Upper Premium half of caliper
    ctx.strokeStyle = topCapColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(spineX, clampedTopY);
    ctx.lineTo(spineX, clampedEqY);
    ctx.stroke();

    // Lower Discount half of caliper
    ctx.strokeStyle = botCapColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(spineX, clampedEqY);
    ctx.lineTo(spineX, clampedBotY);
    ctx.stroke();

    // Crisp horizontal boundary end-caps at 100% and 0%
    ctx.lineWidth = 2.2;
    if (yHigh >= -2 && yHigh <= plotBottom + 2) {
      ctx.strokeStyle = topCapColor;
      ctx.beginPath();
      ctx.moveTo(spineX - 3, yHigh);
      ctx.lineTo(spineX + 9, yHigh);
      ctx.stroke();
    }
    if (yLow >= -2 && yLow <= plotBottom + 2) {
      ctx.strokeStyle = botCapColor;
      ctx.beginPath();
      ctx.moveTo(spineX - 3, yLow);
      ctx.lineTo(spineX + 9, yLow);
      ctx.stroke();
    }

    // Center 50% EQ notch on caliper
    if (yEq >= 2 && yEq <= plotBottom - 2) {
      ctx.strokeStyle = p.eqLine;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(spineX - 2.5, yEq);
      ctx.lineTo(spineX + 7, yEq);
      ctx.stroke();
    }

    // Subtle OTE tick marks along caliper (79%, 62%, 38%, 21%)
    ctx.lineWidth = 1.1;
    [
      [yOteSellHi, p.oteSellStroke],
      [yOteSellLo, p.oteSellStroke],
      [yOteBuyHi, p.oteBuyStroke],
      [yOteBuyLo, p.oteBuyStroke]
    ].forEach(([ty, col]) => {
      if (ty != null && ty > 3 && ty < plotBottom - 3) {
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(spineX + 1, ty);
        ctx.lineTo(spineX + 5.5, ty);
        ctx.stroke();
      }
    });
    ctx.restore();

    // 4c. On-Canvas Current Price Position Beacon (Highest Visual Priority)
    if (posState.valid) {
      const yLive = yOf(posState.livePrice);
      if (yLive != null) {
        const liveColor = posState.tone === 'sell'
          ? p.liveSell
          : (posState.tone === 'buy'
            ? p.liveBuy
            : (posState.tone === 'break' ? p.liveBreak : p.liveEq));
        const markerY = Math.max(8, Math.min(plotBottom - 8, yLive));

        // Subtle live position horizontal reference ray across range corridor
        if (yLive >= 1 && yLive <= plotBottom - 1) {
          ctx.save();
          ctx.strokeStyle = liveColor;
          ctx.globalAlpha = p.light ? 0.52 : 0.45;
          ctx.lineWidth = 1.1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(spineX + 6, yLive);
          ctx.lineTo(plotRight, yLive);
          ctx.stroke();
          ctx.restore();
        }

        // Precision diamond pointer pinned directly to the left range caliper spine
        ctx.save();
        ctx.translate(spineX, markerY);
        ctx.fillStyle = liveColor;
        ctx.strokeStyle = p.bg;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -5.2);
        ctx.lineTo(5.2, 0);
        ctx.lineTo(0, 5.2);
        ctx.lineTo(-5.2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Compact Current Price Position callout badge next to caliper
        const liveTag = posState.outOfRange === 'ABOVE'
          ? `NOW >100% ▲`
          : (posState.outOfRange === 'BELOW' ? `NOW <0% ▼` : `NOW ${posState.roundedPct}%`);
        drawBadge(liveTag, badgeLeftX, markerY, p.liveBadgeText, liveColor, false, p.liveBadgeBg);
      }
    }

    // 4d. Highlighted Top & Bottom Range Boundary Price Badges (with subtle luminous border glow)
    const topLabelSuffix = topBreached ? ` · ${topStatus}` : '';
    const botLabelSuffix = botBreached ? ` · ${botStatus}` : '';
    drawBadge(
      `${currentZones.topName} 100% · $${currentZones.high.toFixed(2)}${topLabelSuffix}`,
      badgeLeftX,
      yHigh + 11,
      topBreached ? p.eqText : p.sellText,
      topCapColor,
      false,
      null,
      topGlowShadow
    );
    drawBadge(
      `${currentZones.botName} 0% · $${currentZones.low.toFixed(2)}${botLabelSuffix}`,
      badgeLeftX,
      yLow - 11,
      botBreached ? p.eqText : p.buyText,
      botCapColor,
      false,
      null,
      botGlowShadow
    );

    if (yOteSellHi != null && yOteSellLo != null && (yOteSellLo - yOteSellHi) >= 14) {
      drawBadge('OTE SELL · 62–79%', badgeLeftX, yOteSellHi + Math.min(11, (yOteSellLo - yOteSellHi) / 2), p.sellText, p.oteSellStroke);
    }
    if (yOteBuyHi != null && yOteBuyLo != null && (yOteBuyLo - yOteBuyHi) >= 14) {
      drawBadge('OTE BUY · 21–38%', badgeLeftX, yOteBuyLo - Math.min(11, (yOteBuyLo - yOteBuyHi) / 2), p.buyText, p.oteBuyStroke);
    }
    if (yNtHi != null && yNtLo != null && yNtLo > yNtHi) {
      drawBadge('EQ 50% · NO-TRADE', badgeLeftX, yEq, p.eqText, p.eqLine + '66');
    }

    // 5. Optional subtle active BUY / SELL POI overlay (right 30% of plot, only if inside range)
    const drawPoi = (poi, side) => {
      if (!poi) return;
      const lo = toFinite(poi.low);
      const hi = toFinite(poi.high);
      const ce = toFinite(poi.ce ?? (lo + hi) / 2);
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return;
      if (ce < currentZones.low - currentZones.span * 0.1 || ce > currentZones.high + currentZones.span * 0.1) return;
      const yTop = yOf(hi);
      const yBot = yOf(lo);
      const yCe = yOf(ce);
      if (yTop == null || yBot == null) return;
      const boxTop = Math.min(yTop, yBot);
      const boxH = Math.max(5, Math.abs(yBot - yTop));
      const boxLeft = Math.round(plotRight * 0.66);
      const boxW = Math.max(24, plotRight - boxLeft - 2);
      const isBuy = side === 'BUY';

      ctx.fillStyle = isBuy ? p.poiBuyFill : p.poiSellFill;
      ctx.fillRect(boxLeft, boxTop, boxW, boxH);
      ctx.strokeStyle = isBuy ? p.poiBuyStroke : p.poiSellStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(boxLeft + 0.5, boxTop + 0.5, boxW - 1, boxH - 1);

      if (yCe != null) {
        ctx.strokeStyle = isBuy ? p.buyLine : p.sellLine;
        ctx.setLineDash([2.5, 2.5]);
        ctx.beginPath();
        ctx.moveTo(boxLeft, yCe);
        ctx.lineTo(plotRight - 2, yCe);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const kind = String(poi.kind || 'POI').toUpperCase();
      drawBadge(
        `${side} ${kind} $${ce.toFixed(0)}`,
        plotRight - 4,
        boxTop > 28 ? boxTop - 9 : boxTop + boxH + 9,
        isBuy ? p.buyText : p.sellText,
        isBuy ? p.poiBuyStroke : p.poiSellStroke,
        true
      );
    };
    drawPoi(currentPois.sell, 'SELL');
    drawPoi(currentPois.buy, 'BUY');

    ctx.restore();
  }

  function syncPriceLines(force = false) {
    const z = currentZones;
    const liveVal = Number.isFinite(currentLivePrice) && currentLivePrice > 0
      ? currentLivePrice
      : (activeBar?.close ?? currentCandles[currentCandles.length - 1]?.close);
    const topBreached = Boolean(z.valid && (z.isBullBreakout || z.isBslSwept || (Number.isFinite(liveVal) && liveVal > z.high)));
    const botBreached = Boolean(z.valid && (z.isBearBreakdown || z.isSslSwept || (Number.isFinite(liveVal) && liveVal < z.low)));
    const sig = z.valid
      ? `${z.topName}:${z.high}:${z.eq}:${z.botName}:${z.low}:${topBreached}:${botBreached}:${z.isBullBreakout}:${z.isBearBreakdown}:${palette.light}`
      : 'NONE';
    if (!force && sig === priceLinesKey) return;
    priceLinesKey = sig;

    priceLines.forEach(l => { try { series.removePriceLine(l); } catch (_) {} });
    priceLines = [];
    if (!z.valid || typeof series.createPriceLine !== 'function') return;

    const topSuffix = topBreached ? (z.isBullBreakout ? ' BREAK' : ' SWEPT') : '';
    const botSuffix = botBreached ? (z.isBearBreakdown ? ' BREAK' : ' SWEPT') : '';

    priceLines.push(series.createPriceLine({
      price: z.high,
      title: `${z.topName}${topSuffix}`,
      color: topBreached ? palette.breachLine : palette.sellLine,
      lineWidth: 2,
      lineStyle: topBreached ? 2 : 0,
      axisLabelVisible: true
    }));
    priceLines.push(series.createPriceLine({
      price: z.eq,
      title: 'EQ 50%',
      color: palette.eqLine,
      lineWidth: 1,
      lineStyle: 2,
      axisLabelVisible: true
    }));
    priceLines.push(series.createPriceLine({
      price: z.low,
      title: `${z.botName}${botSuffix}`,
      color: botBreached ? palette.breachLine : palette.buyLine,
      lineWidth: 2,
      lineStyle: botBreached ? 2 : 0,
      axisLabelVisible: true
    }));
  }

  function fitView() {
    if (!currentCandles.length) return;
    const w = element.clientWidth || 380;
    const rightPad = w < 480 ? 2.5 : 4;
    chart.applyOptions({ timeScale: { rightOffset: rightPad } });
    chart.priceScale('right')?.applyOptions?.({ autoScale: true });
    const ts = chart.timeScale();
    if (typeof ts?.setVisibleLogicalRange === 'function') {
      const total = currentCandles.length;
      const desiredBars = currentMode === 'MAJOR'
        ? (w < 480 ? 28 : 42)
        : (w < 480 ? 24 : 36);
      const spanBars = Math.min(total, desiredBars);
      const from = Math.max(0, total - spanBars);
      const to = (total - 1) + rightPad;
      ts.setVisibleLogicalRange({ from, to });
    } else if (typeof ts?.fitContent === 'function') {
      ts.fitContent();
    }
    schedulePaint();
  }

  function emitHud(bar, hovering) {
    if (typeof onCrosshairChange !== 'function' || !bar) return;
    const c = Number(bar.close);
    if (!Number.isFinite(c)) return;
    const pct = currentZones.valid
      ? Math.round(Math.max(0, Math.min(100, ((c - currentZones.low) / currentZones.span) * 100)))
      : null;
    onCrosshairChange({
      tf: currentTf,
      mode: currentMode,
      open: Number(bar.open),
      high: Number(bar.high),
      low: Number(bar.low),
      close: c,
      pct,
      hovering: Boolean(hovering)
    });
  }

  const onRangeChange = () => schedulePaint();
  chart.timeScale().subscribeVisibleLogicalRangeChange(onRangeChange);
  chart.timeScale().subscribeVisibleTimeRangeChange(onRangeChange);

  const onCrosshair = (param) => {
    const bar = param?.seriesData?.get?.(series);
    if (bar && Number.isFinite(bar.close)) {
      isHovering = true;
      emitHud(bar, true);
    } else {
      isHovering = false;
      const latest = activeBar || currentCandles[currentCandles.length - 1];
      if (latest) emitHud(latest, false);
    }
  };
  chart.subscribeCrosshairMove(onCrosshair);

  function applyTheme() {
    palette = getThemePalette();
    chart.applyOptions({
      layout: { background: { color: palette.bg }, textColor: palette.text },
      grid: { vertLines: { color: palette.grid }, horzLines: { color: palette.grid } },
      timeScale: { borderColor: palette.border },
      rightPriceScale: { borderColor: palette.border },
      crosshair: {
        vertLine: { color: palette.crosshair, labelBackgroundColor: palette.crosshairBg },
        horzLine: { color: palette.crosshair, labelBackgroundColor: palette.crosshairBg }
      }
    });
    series.applyOptions({
      upColor: palette.up,
      downColor: palette.down,
      wickUpColor: palette.up,
      wickDownColor: palette.down
    });
    syncPriceLines(true);
    schedulePaint();
  }

  window.addEventListener('amyfx:theme-change', applyTheme);
  let themeObserver = null;
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    themeObserver = new MutationObserver(() => applyTheme());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-amyfx-theme', 'data-theme']
    });
  }

  const onWindowResize = () => schedulePaint(true);
  window.addEventListener('resize', onWindowResize, { passive: true });

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    const observeTarget = element.parentElement || element;
    resizeObserver = new ResizeObserver(() => schedulePaint(true));
    resizeObserver.observe(observeTarget);
  }

  return {
    update({
      candles = [],
      tf = 'M15',
      mode = 'M15',
      low = NaN,
      high = NaN,
      eq = NaN,
      topName = 'BSL',
      botName = 'SSL',
      isBslSwept = false,
      isSslSwept = false,
      isBullBreakout = false,
      isBearBreakdown = false,
      buyPoi = null,
      sellPoi = null,
      livePrice = NaN
    } = {}) {
      const prevMode = currentMode;
      currentTf = String(tf || 'M15').toUpperCase();
      currentMode = mode === 'MAJOR' ? 'MAJOR' : 'M15';
      currentPois = { buy: buyPoi || null, sell: sellPoi || null };
      if (Number.isFinite(toFinite(livePrice)) && toFinite(livePrice) > 0) {
        currentLivePrice = toFinite(livePrice);
      }
      currentZones = computeDealingRangeZones({
        low,
        high,
        eq,
        topName,
        botName,
        isBslSwept,
        isSslSwept,
        isBullBreakout,
        isBearBreakdown
      });

      const normalized = normalizeLightweightCandles(candles, 120, livePrice);
      const first = normalized[0];
      const last = normalized[normalized.length - 1];
      if (!Number.isFinite(currentLivePrice) && last && Number.isFinite(last.close)) {
        currentLivePrice = last.close;
      }
      const nextKey = `${currentMode}:${currentTf}:${normalized.length}:${first?.time}:${last?.time}:${last?.open}:${last?.high}:${last?.low}:${last?.close}`;
      const modeChanged = prevMode !== currentMode;

      if (nextKey !== dataKey && normalized.length) {
        const isFirstLoad = !dataKey;
        currentCandles = normalized;
        activeBar = null;
        series.setData(normalized);
        dataKey = nextKey;
        if (isFirstLoad || modeChanged) {
          fitView();
        }
      } else if (modeChanged) {
        fitView();
      }

      syncPriceLines(false);
      schedulePaint();

      if (!isHovering && last) {
        emitHud(last, false);
      }
    },

    updateLivePrice(price, timeMs = Date.now()) {
      if (!Number.isFinite(price) || price <= 0 || !currentCandles.length) return;
      currentLivePrice = price;
      const lastClosed = currentCandles[currentCandles.length - 1];
      if (!lastClosed || !Number.isFinite(lastClosed.time)) return;

      const nowSec = Math.floor((Number(timeMs) || Date.now()) / 1000);
      if (isWeekendClosure(nowSec)) return;

      const duration = currentTf === 'H1' ? 3600 : 900;
      const bucketTime = Math.floor(nowSec / duration) * duration;
      const barTime = Math.max(lastClosed.time, bucketTime);

      if (barTime <= lastClosed.time) {
        lastClosed.high = Math.max(lastClosed.high, price);
        lastClosed.low = Math.min(lastClosed.low, price);
        lastClosed.close = price;
        series.update(lastClosed);
        if (!isHovering) emitHud(lastClosed, false);
        schedulePaint();
        return;
      }

      if (!activeBar || activeBar.time !== barTime) {
        activeBar = {
          time: barTime,
          open: lastClosed.close,
          high: Math.max(lastClosed.close, price),
          low: Math.min(lastClosed.close, price),
          close: price
        };
      } else {
        activeBar.high = Math.max(activeBar.high, price);
        activeBar.low = Math.min(activeBar.low, price);
        activeBar.close = price;
      }
      series.update(activeBar);
      if (!isHovering) emitHud(activeBar, false);
      schedulePaint();
    },

    resetView() {
      fitView();
    },

    resize() {
      schedulePaint(true);
    },

    destroy() {
      if (rafId != null) cancelAnimationFrame(rafId);
      window.removeEventListener('amyfx:theme-change', applyTheme);
      window.removeEventListener('resize', onWindowResize);
      if (themeObserver) { try { themeObserver.disconnect(); } catch (_) {} }
      if (resizeObserver) { try { resizeObserver.disconnect(); } catch (_) {} }
      try { chart.timeScale().unsubscribeVisibleLogicalRangeChange(onRangeChange); } catch (_) {}
      try { chart.timeScale().unsubscribeVisibleTimeRangeChange(onRangeChange); } catch (_) {}
      try { chart.unsubscribeCrosshairMove(onCrosshair); } catch (_) {}
      priceLines.forEach(l => { try { series.removePriceLine(l); } catch (_) {} });
      priceLines = [];
      overlay.remove();
      chart.remove();
    }
  };
}
