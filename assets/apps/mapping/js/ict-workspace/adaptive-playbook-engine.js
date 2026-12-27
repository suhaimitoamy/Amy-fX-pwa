import {isGoldHoliday} from '../../../shared/market-time.js';
import { completeH4, assessMapping } from './mapping-policy.js';
/**
 * Amy FX Pro — Adaptive Multi-Playbook Engine (v11)
 * Walk-Forward Validated on Raw XAUUSD M1 Data (2019–2025 Design: 7/7 Years Green, +638.7R, PF 1.28;
 * Single-Shot Blind Holdout 2026 Jan–Sep: +48.7R, PF 1.18, +52.3% Comp 1%, Asia KZ PF 2.11).
 *
 * Pure, DOM-free module designed for live Mapping Cockpit execution and deterministic node:test unit verification.
 *
 * Core Adaptive Principles:
 *   1. Regime-Adaptive Playbooks (never monotonous):
 *      - EXPANSION_PULLBACK (Tier A): H4 + H1 + M15 aligned + EXPANSION/BALANCED + M15 FVG/OB tap + M5 MSS
 *      - RANGE_EDGE         (Tier A): RANGING (ER < 0.24) + Dealing Range extreme (<=24% / >=76%) + M5 MSS -> Scalp Swing
 *      - JUDAS_SWEEP        (Tier B): PDH/PDL/Asia H-L/BSL-SSL sweep rejected back inside, aligned with H4+H1+M15 -> Runner 2R–9R
 *      - EXPANSION_BREAKOUT (Tier B): Fast EXPANSION in 3 User Killzones (~09:00, ~14:00, ~22/23:00 WITA) -> Runner 2R–9R
 *      - HTF_POI_WATCH      (Radar) : Price tapping H4/H1 FVG/OB -> wait for M15 MSS + M5 before counter-trend
 *   2. Zoom-In M5 Confirmation & Structural POI / M5 Swing SL
 *   3. Dual Step-Trailing Modes:
 *      - R_STEP    (Scale-Invariant Default): +1.2R -> BEP (strictly <= TP1), +2.2R -> +1.0R, +3.2R -> +2.0R (Cap 9R)
 *      - FIXED_USD (User Manual Pips):       +$8 (80p) -> BEP (strictly <= TP1), +$15 (150p) -> +$5 (50p), every +$5 -> +$5 (Cap 9R)
 */

export const ADAPTIVE_ENGINE_VERSION = 13;

export const ADAPTIVE_TRAIL_MODES = {
  R_STEP: 'R_STEP',
  FIXED_USD: 'FIXED_USD'
};

export const ADAPTIVE_MANUAL_MODES = {
  AUTO: 'AUTO',
  BUY: 'BUY',
  SELL: 'SELL'
};

export function normalizeManualSide(mode) {
  const up = String(mode || '').toUpperCase();
  if (up === 'BUY') return ADAPTIVE_MANUAL_MODES.BUY;
  if (up === 'SELL') return ADAPTIVE_MANUAL_MODES.SELL;
  return ADAPTIVE_MANUAL_MODES.AUTO;
}

export const ADAPTIVE_PLAYBOOK_META = {
  EXPANSION_PULLBACK: {
    id: 'EXPANSION_PULLBACK',
    name: 'Expansion Pullback',
    shortName: 'Pullback M15',
    tier: 'TIER A',
    wfaTag: '8/8 Thn · PF 1.36',
    targetStyle: 'RUNNER',
    desc: 'Tren H4+H1+M15 searah + pullback ke FVG/OB Chart Gold (Discount/Premium) + konfirmasi break M5.'
  },
  RANGE_EDGE: {
    id: 'RANGE_EDGE',
    name: 'Range Edge Bounce',
    shortName: 'Tepi Range',
    tier: 'TIER A',
    wfaTag: '8/8 Thn · PF 1.23',
    targetStyle: 'SCALP',
    desc: 'Market sideways di ujung ekstrem Dealing Range (≤24% / ≥76%) + konfirmasi M5, TP liquidity Fresh.'
  },
  JUDAS_SWEEP: {
    id: 'JUDAS_SWEEP',
    name: 'Judas Liquidity Sweep',
    shortName: 'Judas Sweep',
    tier: 'TIER B',
    wfaTag: 'Taktikal · Runner',
    targetStyle: 'RUNNER',
    desc: 'Sapuan wick PDH/PDL/Asia/BSL-SSL yang close balik ke dalam + break swing M5 → Runner 2R–9R.'
  },
  EXPANSION_BREAKOUT: {
    id: 'EXPANSION_BREAKOUT',
    name: 'Liquidity Run · Expansion',
    shortName: 'Liquidity Run',
    tier: 'TIER B',
    wfaTag: '3 Killzone · Runner',
    targetStyle: 'RUNNER',
    desc: 'Body close menembus likuiditas (Liquidity Run) / ekspansi cepat Killzone — jangan lawan arus!'
  },
  HTF_POI_WATCH: {
    id: 'HTF_POI_WATCH',
    name: 'Radar POI H4/H1',
    shortName: 'POI H4/H1',
    tier: 'RADAR',
    wfaTag: 'Wajib M15 MSS',
    targetStyle: 'RUNNER',
    desc: 'Harga menyentuh zona besar H4/H1. Tunggu pergeseran M15 (MSS) + konfirmasi M5 sebelum reversal.'
  }
};

export function normalizeTrailMode(mode) {
  return String(mode || '').toUpperCase() === 'FIXED_USD'
    ? ADAPTIVE_TRAIL_MODES.FIXED_USD
    : ADAPTIVE_TRAIL_MODES.R_STEP;
}

const NY_PARTS_FMT = (() => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch {
    return null;
  }
})();

export function getWitaHourFromMs(tsMs) {
  const n = Number(tsMs);
  if (!Number.isFinite(n) || n <= 0) return 14;
  return Math.floor((((Math.floor(n / 1000) + 8 * 3600) % 86400) + 86400) % 86400 / 3600);
}

export function getNyClockInfo(tsMs) {
  const n = Number(tsMs);
  if (!Number.isFinite(n) || n <= 0) {
    return { nyHour: 9, nyMinute: 0, nyWeekday: 'Mon', isWeekendClosed: false, nyDayKey: '1970-01-01' };
  }
  if (NY_PARTS_FMT) {
    try {
      const parts = NY_PARTS_FMT.formatToParts(new Date(n));
      const m = {};
      for (const p of parts) if (p.type !== 'literal') m[p.type] = p.value;
      const nyHour = Number(m.hour) === 24 ? 0 : Number(m.hour);
      const nyMinute = Number(m.minute) || 0;
      const nyWeekday = String(m.weekday || '').slice(0, 3);
      const isWeekendClosed = (nyWeekday === 'Fri' && nyHour >= 17)
        || nyWeekday === 'Sat'
        || (nyWeekday === 'Sun' && nyHour < 17);
      const dayDate = new Date(Date.UTC(Number(m.year), Number(m.month) - 1, Number(m.day)));
      if (nyHour >= 17) dayDate.setUTCDate(dayDate.getUTCDate() + 1);
      return { nyHour, nyMinute, nyWeekday, isWeekendClosed, nyDayKey: dayDate.toISOString().slice(0, 10) };
    } catch {
      // fallback below
    }
  }
  const utc = new Date(n);
  const year = utc.getUTCFullYear();
  const mar1Dow = new Date(Date.UTC(year, 2, 1)).getUTCDay();
  const dstStartDay = 1 + ((7 - mar1Dow) % 7) + 7; // 2nd Sunday in March
  const nov1Dow = new Date(Date.UTC(year, 10, 1)).getUTCDay();
  const dstEndDay = 1 + ((7 - nov1Dow) % 7); // 1st Sunday in November
  const dstStartMs = Date.UTC(year, 2, dstStartDay, 7, 0, 0); // 02:00 EST = 07:00 UTC
  const dstEndMs = Date.UTC(year, 10, dstEndDay, 6, 0, 0); // 02:00 EDT = 06:00 UTC
  const offsetHours = n >= dstStartMs && n < dstEndMs ? -4 : -5;
  const nyDate = new Date(n + offsetHours * 3600 * 1000);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const nyWeekday = days[nyDate.getUTCDay()];
  const nyHour = nyDate.getUTCHours();
  const nyMinute = nyDate.getUTCMinutes();
  const isWeekendClosed = (nyWeekday === 'Fri' && nyHour >= 17)
    || nyWeekday === 'Sat'
    || (nyWeekday === 'Sun' && nyHour < 17);
  const dayDate = new Date(Date.UTC(nyDate.getUTCFullYear(), nyDate.getUTCMonth(), nyDate.getUTCDate()));
  if (nyHour >= 17) dayDate.setUTCDate(dayDate.getUTCDate() + 1);
  return {
    nyHour,
    nyMinute,
    nyWeekday,
    isWeekendClosed,
    nyDayKey: dayDate.toISOString().slice(0, 10)
  };
}

/**
 * Classifies the user's 3 core intraday Killzones + Rollover guard + Gold Weekend Closure (DST-exact for America/New_York):
 * - WEEKEND_CLOSED: Fri >= 17:00 NY through Sun < 17:00 NY (Gold closed)
 * - ROLLOVER:       Mon–Thu (and Sun 17:00 open) 17:00–17:59 America/New_York (Daily spread spike — skip)
 * - NY_KZ:          07:00–11:00 America/New_York (DST-aware NY Killzone)
 * - TRANSITION:     08:00–08:59 WITA (Pre-Asia transition — wait for Tokyo 09:00 WITA open)
 * - ASIA_KZ:        20:00–00:00 America/New_York (DST-aware ICT Asia Killzone, post-09:00 WITA)
 * - LONDON_KZ:      02:00–05:00 America/New_York (DST-aware London Killzone)
 * - ACTIVE_FLOW:    Other open hours (valid for Expansion Pullback & Range Edge)
 */
export function classifyUserKillzone(nowMs = Date.now()) {
  const ts = Number(nowMs);
  const witaH = getWitaHourFromMs(ts);
  const ny = getNyClockInfo(ts);
  const holiday=isGoldHoliday(ts/1000);
  if (holiday || ny.isWeekendClosed) {
    return {
      id: holiday?'HOLIDAY_CLOSED':'WEEKEND_CLOSED',
      label: holiday?'Pasar Tutup · Hari Libur':'Pasar Tutup · Akhir Pekan',
      shortLabel: 'Pasar Tutup',
      inKillzone: false,
      isRollover: false,
      isWeekendClosed: true,
      isTransition: false,
      witaWindow: holiday?'Hari libur':'Buka kembali Senin pagi WITA',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (ny.nyHour === 17) {
    return {
      id: 'ROLLOVER',
      label: 'Jeda Pergantian Hari (Spread Lebar)',
      shortLabel: 'Rollover',
      inKillzone: false,
      isRollover: true,
      isWeekendClosed: false,
      isTransition: false,
      witaWindow: '05:00–06:59 WITA (DST/EST)',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (ny.nyHour >= 7 && ny.nyHour < 11) {
    return {
      id: 'NY_KZ',
      label: 'NY Killzone',
      shortLabel: 'NY 07–11 NY',
      inKillzone: true,
      isRollover: false,
      isWeekendClosed: false,
      witaWindow: '19:00–23:59 WITA (DST/EST)',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (witaH === 8) {
    return {
      id: 'TRANSITION',
      label: 'Transisi Pra-Asia',
      shortLabel: 'Pra-Asia (<09 WITA)',
      inKillzone: false,
      isRollover: false,
      isWeekendClosed: false,
      isTransition: true,
      witaWindow: '08:00–08:59 WITA · Tunggu 09:00',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (ny.nyHour >= 20 && ny.nyHour <= 23) {
    return {
      id: 'ASIA_KZ',
      label: 'Asia Killzone',
      shortLabel: 'Asia 20–00 NY',
      inKillzone: true,
      isRollover: false,
      isWeekendClosed: false,
      isTransition: false,
      witaWindow: '08:00–12:59 WITA (20–00 NY DST)',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (ny.nyHour >= 2 && ny.nyHour < 5) {
    return {
      id: 'LONDON_KZ',
      label: 'London Killzone',
      shortLabel: 'London 02–05 NY',
      inKillzone: true,
      isRollover: false,
      isWeekendClosed: false,
      isTransition: false,
      witaWindow: '14:00–17:59 WITA (02–05 NY DST)',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  return {
    id: 'ACTIVE_FLOW',
    label: 'Sesi Aktif',
    shortLabel: 'Alur Aktif',
    inKillzone: false,
    isRollover: false,
    isWeekendClosed: false,
    isTransition: false,
    witaWindow: 'Standby Pullback / Range',
    witaHour: witaH,
    nyHour: ny.nyHour
  };
}

export function normalizeBars(rawBars = [], options = {}) {
  if (!Array.isArray(rawBars) || rawBars.length === 0) return [];
  const { closedOnly = false, nowMs = NaN, periodSec = 0 } = options || {};
  const nowSec = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0
    ? Math.floor(Number(nowMs) / 1000)
    : NaN;
  const out = [];
  for (let i = 0; i < rawBars.length; i += 1) {
    const b = rawBars[i];
    if (!b) continue;
    if (b.isClosed === false || b.closed === false || b.is_closed === false || b.synthetic === true || b.amyfxSyntheticCurrent === true) {
      continue;
    }
    let rawT = Number(b.open_time ?? b.time ?? b.t);
    if (!Number.isFinite(rawT) && typeof b.datetime === 'string' && b.datetime.trim()) {
      const parsedMs = Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(b.datetime) ? b.datetime : b.datetime.replace(' ', 'T')+'Z');
      if (Number.isFinite(parsedMs)) rawT = parsedMs;
    }
    const t = rawT > 1e11 ? Math.floor(rawT / 1000) : Math.floor(rawT);
    if(periodSec>0 && periodSec<86400 && isGoldHoliday(t,periodSec))continue;
    if (Number.isFinite(nowSec)) {
      if (periodSec > 0 && t + periodSec > nowSec) continue;
      let rawCloseT = Number(b.close_time ?? b.closeTime);
      if (!Number.isFinite(rawCloseT) && typeof b.close_datetime === 'string' && b.close_datetime.trim()) {
        const parsedCloseMs = Date.parse(/Z$|[+-]\d\d:?\d\d$/i.test(b.close_datetime) ? b.close_datetime : b.close_datetime.replace(' ','T')+'Z');
        if (Number.isFinite(parsedCloseMs)) rawCloseT = parsedCloseMs;
      }
      if (Number.isFinite(rawCloseT) && rawCloseT > 0) {
        const closeT = rawCloseT > 1e11 ? Math.floor(rawCloseT / 1000) : Math.floor(rawCloseT);
        if (closeT > nowSec) continue;
      }
    }
    const o = Number(b.open ?? b.o);
    const h = Number(b.high ?? b.h);
    const l = Number(b.low ?? b.l);
    const c = Number(b.close ?? b.c);
    if (Number.isFinite(t) && t > 0 && Number.isFinite(o) && Number.isFinite(h) && Number.isFinite(l) && Number.isFinite(c) && h >= Math.max(o,c) && l <= Math.min(o,c) && l > 0) {
      out.push({ t, o, h, l, c });
    }
  }
  out.sort((a, b) => a.t - b.t);
  // Deduplicate identical timestamps (keep latest)
  const dedup = [];
  for (const bar of out) {
    if (dedup.length && dedup[dedup.length - 1].t === bar.t) {
      dedup[dedup.length - 1] = bar;
    } else {
      dedup.push(bar);
    }
  }
  return dedup;
}

export function aggregateBarsByPeriod(bars = [], periodSec = 14400) {
  const clean = normalizeBars(bars);
  if (!clean.length) return [];
  const out = [];
  let cur = null;
  for (const b of clean) {
    const bucket = Math.floor(b.t / periodSec) * periodSec;
    if (!cur || cur.t !== bucket) {
      if (cur) out.push(cur);
      cur = { t: bucket, o: b.o, h: b.h, l: b.l, c: b.c };
    } else {
      if (b.h > cur.h) cur.h = b.h;
      if (b.l < cur.l) cur.l = b.l;
      cur.c = b.c;
    }
  }
  if (cur) out.push(cur);
  return out;
}

function isSwingHigh(bars, center, left = 2, right = 2) {
  if (center - left < 0 || center + right >= bars.length) return false;
  const v = bars[center].h;
  for (let i = center - left; i < center; i += 1) {
    if (bars[i].h > v) return false;
  }
  for (let i = center + 1; i <= center + right; i += 1) {
    if (bars[i].h >= v) return false;
  }
  return true;
}

function isSwingLow(bars, center, left = 2, right = 2) {
  if (center - left < 0 || center + right >= bars.length) return false;
  const v = bars[center].l;
  for (let i = center - left; i < center; i += 1) {
    if (bars[i].l < v) return false;
  }
  for (let i = center + 1; i <= center + right; i += 1) {
    if (bars[i].l <= v) return false;
  }
  return true;
}

export function computeAtrSeries(bars = [], period = 14) {
  const atr = new Array(bars.length).fill(0);
  let sum = 0;
  for (let i = 0; i < bars.length; i += 1) {
    const tr = i === 0
      ? (bars[i].h - bars[i].l)
      : Math.max(
          bars[i].h - bars[i].l,
          Math.abs(bars[i].h - bars[i - 1].c),
          Math.abs(bars[i].l - bars[i - 1].c)
        );
    if (i < period) {
      sum += tr;
      atr[i] = i === period - 1 ? sum / period : sum / (i + 1);
    } else {
      atr[i] = ((atr[i - 1] * (period - 1)) + tr) / period;
    }
  }
  return atr;
}

export function computeEfficiencyRatio(bars = [], idx = bars.length - 1, win = 20) {
  if (!bars.length || idx < win) return 0.30;
  const net = Math.abs(bars[idx].c - bars[idx - win].c);
  let pathLen = 0;
  for (let i = idx - win + 1; i <= idx; i += 1) {
    pathLen += Math.abs(bars[i].c - bars[i - 1].c);
  }
  return pathLen > 1e-6 ? Math.min(1, Math.max(0, net / pathLen)) : 0;
}

export function computeAtrPercentile(atrArr = [], idx = atrArr.length - 1, lookback = 80) {
  if (!atrArr.length || idx < 20) return 50;
  const start = Math.max(14, idx - lookback);
  const cur = atrArr[idx];
  let below = 0;
  let total = 0;
  for (let i = start; i <= idx; i += 1) {
    if (atrArr[i] < cur) below += 1;
    total += 1;
  }
  return total > 1 ? Math.round((below / (total - 1)) * 100) : 50;
}

export function analyzeTfStructure(bars = [], left = 2, right = 2) {
  const clean = normalizeBars(bars);
  if (clean.length < left + right + 3) {
    return {
      dir: 0,
      label: 'Netral',
      swingHighs: [],
      swingLows: [],
      freshSwingHighs: [],
      freshSwingLows: [],
      lastSwingHigh: NaN,
      lastSwingLow: NaN,
      activeUnbrokenHigh: NaN,
      activeUnbrokenLow: NaN,
      lastBreak: null
    };
  }
  let dir = 0;
  let lastSh = NaN;
  let lastSl = NaN;
  let lastBreak = null;
  const swingHighs = [];
  const swingLows = [];

  for (let i = left + right; i < clean.length; i += 1) {
    const cIdx = i - right;
    if (isSwingHigh(clean, cIdx, left, right)) {
      lastSh = clean[cIdx].h;
      swingHighs.push({ idx: cIdx, price: clean[cIdx].h, t: clean[cIdx].t, fresh: true });
      if (swingHighs.length > 24) swingHighs.shift();
    }
    if (isSwingLow(clean, cIdx, left, right)) {
      lastSl = clean[cIdx].l;
      swingLows.push({ idx: cIdx, price: clean[cIdx].l, t: clean[cIdx].t, fresh: true });
      if (swingLows.length > 24) swingLows.shift();
    }
    const cur = clean[i];
    // Mark any prior swing exceeded by subsequent price action as Taken (not Fresh)
    for (const sh of swingHighs) {
      if (sh.fresh && i > sh.idx + right && cur.h > sh.price + 0.05) {
        sh.fresh = false;
      }
    }
    for (const sl of swingLows) {
      if (sl.fresh && i > sl.idx + right && cur.l < sl.price - 0.05) {
        sl.fresh = false;
      }
    }
    if (Number.isFinite(lastSh) && cur.c > lastSh) {
      const kind = dir === -1 ? 'MSS' : 'BOS';
      dir = 1;
      lastBreak = { kind, side: 'BUY', level: lastSh, t: cur.t, idx: i };
      lastSh = NaN;
    } else if (Number.isFinite(lastSl) && cur.c < lastSl) {
      const kind = dir === 1 ? 'MSS' : 'BOS';
      dir = -1;
      lastBreak = { kind, side: 'SELL', level: lastSl, t: cur.t, idx: i };
      lastSl = NaN;
    }
  }

  // Fallback directional hint if no formal swing break yet in short H4 slices
  if (dir === 0 && clean.length >= 6) {
    const recent = clean[clean.length - 1].c - clean[Math.max(0, clean.length - 6)].c;
    if (Math.abs(recent) > 1.0) dir = recent > 0 ? 1 : -1;
  }

  const freshSwingHighs = swingHighs.filter(s => s.fresh);
  const freshSwingLows = swingLows.filter(s => s.fresh);
  const latestSh = freshSwingHighs.length
    ? freshSwingHighs[freshSwingHighs.length - 1].price
    : (swingHighs.length ? swingHighs[swingHighs.length - 1].price : NaN);
  const latestSl = freshSwingLows.length
    ? freshSwingLows[freshSwingLows.length - 1].price
    : (swingLows.length ? swingLows[swingLows.length - 1].price : NaN);

  return {
    dir,
    label: dir === 1 ? 'Bullish' : (dir === -1 ? 'Bearish' : 'Netral'),
    swingHighs,
    swingLows,
    freshSwingHighs,
    freshSwingLows,
    lastSwingHigh: latestSh,
    lastSwingLow: latestSl,
    activeUnbrokenHigh: lastSh,
    activeUnbrokenLow: lastSl,
    lastBreak
  };
}

const TF_PERIOD_SEC = { M5: 300, M15: 900, H1: 3600, H4: 14400 };

function isContiguousZonePair(a, b, expectedSec = 900) {
  if (!a || !b) return false;
  const dt = b.t - a.t;
  if (dt <= 0 || dt > expectedSec * 2) return false;
  // Reject skipped rollover bars around 17:00 NY
  if (dt > expectedSec) {
    const nyA = getNyClockInfo(a.t * 1000);
    const nyB = getNyClockInfo(b.t * 1000);
    if (nyA.nyHour === 16 || nyA.nyHour === 17 || nyB.nyHour === 17 || nyB.nyHour === 18) return false;
  }
  return true;
}

function detectFvgAtIndex(bars, i, atr, expectedSec, tf) {
  if (i < 2) return null;
  const b0 = bars[i - 2];
  const b1 = bars[i - 1];
  const b2 = bars[i];
  if (!isContiguousZonePair(b0, b1, expectedSec) || !isContiguousZonePair(b1, b2, expectedSec)) return null;

  const b1Body = Math.abs(b1.c - b1.o);
  const b1Range = Math.max(b1.h - b1.l, 0.01);
  const b1Ratio = b1Body / b1Range;
  let bodySum = 0;
  let bodyCount = 0;
  for (let j = Math.max(0, i - 5); j <= i - 1; j += 1) {
    bodySum += Math.abs(bars[j].c - bars[j].o);
    bodyCount += 1;
  }
  const meanBody = bodyCount ? bodySum / bodyCount : b1Body;
  if (b1Ratio < 0.45 || b1Body < Math.max(atr * 0.45, meanBody * 0.9)) return null;

  if (b1.c > b1.o && b2.l > b0.h && (b2.l - b0.h) >= atr * 0.22 && (b2.l - b0.h) <= atr * 2.6) {
    return { side: 'BUY', kind: 'FVG', tf, lo: b0.h, hi: b2.l, ce: (b0.h + b2.l) / 2, createdIdx: i, mitigated: false };
  }
  if (b1.c < b1.o && b2.h < b0.l && (b0.l - b2.h) >= atr * 0.22 && (b0.l - b2.h) <= atr * 2.6) {
    return { side: 'SELL', kind: 'FVG', tf, lo: b2.h, hi: b0.l, ce: (b2.h + b0.l) / 2, createdIdx: i, mitigated: false };
  }
  return null;
}

function findOriginObOnBreak(bars, breakIdx, side, atr, tf, maxBack = 10) {
  const minObThick = Math.max(0.40, atr * 0.20);
  const maxObWidth = atr * 2.6;
  const isBuy = side === 'BUY';
  for (let off = 1; off <= maxBack && breakIdx - off >= 0; off += 1) {
    const originIdx = breakIdx - off;
    const cand = bars[originIdx];
    const nextBar = bars[originIdx + 1];
    if (nextBar && (nextBar.t - cand.t) > 12 * 3600) break;
    const isOpposing = isBuy ? cand.c < cand.o : cand.c > cand.o;
    if (!isOpposing) continue;

    const fullThick = cand.h - cand.l;
    if (fullThick < minObThick) continue;
    const bodyBot = Math.min(cand.o, cand.c);
    const bodyTop = Math.max(cand.o, cand.c);
    const bodyThick = bodyTop - bodyBot;
    const useBodyRange = bodyThick >= minObThick && bodyThick <= maxObWidth;
    const lo = useBodyRange ? bodyBot : cand.l;
    const hi = useBodyRange ? bodyTop : cand.h;
    if (hi <= lo || (hi - lo) > maxObWidth) continue;

    let preBroken = false;
    for (let m = originIdx + 1; m <= breakIdx; m += 1) {
      if (isBuy ? bars[m].c < lo : bars[m].c > hi) {
        preBroken = true;
        break;
      }
    }
    if (preBroken) continue;

    return { side, kind: 'OB', tf, lo, hi, ce: (lo + hi) / 2, createdIdx: breakIdx, mitigated: false };
  }
  return null;
}

function extractActiveZones(bars = [], atrSeries = [], tf = 'M15') {
  const zones = [];
  if (bars.length < 5) return zones;
  const expectedSec = TF_PERIOD_SEC[tf] || 900;
  let lastSh = NaN;
  let lastSl = NaN;

  for (let i = 0; i < bars.length; i += 1) {
    const b2 = bars[i];
    const atr = atrSeries[i] || 3.0;
    if (i >= 4) {
      const cIdx = i - 2;
      if (isSwingHigh(bars, cIdx, 2, 2)) lastSh = bars[cIdx].h;
      if (isSwingLow(bars, cIdx, 2, 2)) lastSl = bars[cIdx].l;
    }

    const bullBreak = Number.isFinite(lastSh) && b2.c > lastSh;
    const bearBreak = Number.isFinite(lastSl) && b2.c < lastSl;
    if (bullBreak) {
      lastSh = NaN;
      const ob = findOriginObOnBreak(bars, i, 'BUY', atr, tf, 10);
      if (ob && !zones.some(z => !z.mitigated && z.kind === 'OB' && z.side === ob.side && Math.abs(z.lo - ob.lo) < 0.05 && Math.abs(z.hi - ob.hi) < 0.05)) {
        zones.push(ob);
      }
    } else if (bearBreak) {
      lastSl = NaN;
      const ob = findOriginObOnBreak(bars, i, 'SELL', atr, tf, 10);
      if (ob && !zones.some(z => !z.mitigated && z.kind === 'OB' && z.side === ob.side && Math.abs(z.lo - ob.lo) < 0.05 && Math.abs(z.hi - ob.hi) < 0.05)) {
        zones.push(ob);
      }
    }

    const fvg = detectFvgAtIndex(bars, i, atr, expectedSec, tf);
    if (fvg) zones.push(fvg);

    // Mark breached zones on close through
    for (const z of zones) {
      if (z.mitigated || z.createdIdx >= i) continue;
      if (z.side === 'BUY' && b2.c < z.lo) z.mitigated = true;
      if (z.side === 'SELL' && b2.c > z.hi) z.mitigated = true;
    }
    if (zones.length > 24) zones.splice(0, zones.length - 24);
  }
  return zones.filter(z => !z.mitigated);
}

/**
 * Generates exact Step-Trailing Ladder milestones for a concrete Entry & M5 Swing SL.
 * Supports BOTH:
 *   - R_STEP    (Default): BEP @ +1.2R (capped <= TP1), Lock +1.0R @ +2.2R, +2.0R @ +3.2R, +3.0R @ +4.5R, +4.5R @ +6.0R
 *   - FIXED_USD (User Manual Pips): BEP @ +$8 (80p, capped <= TP1), Lock +$5 (50p) @ +$15 (150p), Step +$5 every +$5
 */
export function computeStepTrailingLadder({
  side = 'BUY',
  entry = NaN,
  sl = NaN,
  trailMode = ADAPTIVE_TRAIL_MODES.R_STEP,
  isRunner = true,
  swingTp = NaN
} = {}) {
  const isBuy = String(side).toUpperCase() !== 'SELL';
  const mode = normalizeTrailMode(trailMode);
  const e = Number(entry);
  const s = Number(sl);
  const risk = isBuy ? (e - s) : (s - e);
  if (!Number.isFinite(e) || !Number.isFinite(s) || !Number.isFinite(risk) || risk <= 0.3) {
    return { valid: false, mode, riskUsd: NaN, riskPips: NaN, steps: [], maxRunnerPrice: NaN };
  }

  const movePrice = delta => Number((isBuy ? (e + delta) : (e - delta)).toFixed(2));
  const toPips = usd => Math.round(usd * 10);
  const maxRunnerUsd = risk * 9.0;
  const maxRunnerPrice = movePrice(maxRunnerUsd);

  const swingTpNum = Number(swingTp);
  const swingTpDist = Number.isFinite(swingTpNum)
    ? (isBuy ? (swingTpNum - e) : (e - swingTpNum))
    : NaN;

  const steps = [];
  if (mode === ADAPTIVE_TRAIL_MODES.FIXED_USD) {
    const rawBepUsd = 8.0;
    const bepUsd = Number.isFinite(swingTpDist) && swingTpDist > 0.5 && swingTpDist < rawBepUsd
      ? Number(Math.max(Math.min(swingTpDist, risk * 0.9), swingTpDist * 0.85).toFixed(2))
      : rawBepUsd;
    steps.push({
      stage: 'BEP',
      label: 'Geser SL → Entry',
      triggerUsd: bepUsd,
      triggerPips: toPips(bepUsd),
      triggerR: Number((bepUsd / risk).toFixed(1)),
      triggerPrice: movePrice(bepUsd),
      lockUsd: 0,
      lockPips: 0,
      lockPrice: Number(e.toFixed(2))
    });
    const fixedMilestones = [
      { trig: 15.0, lock: 5.0 },
      { trig: 20.0, lock: 10.0 },
      { trig: 25.0, lock: 15.0 },
      { trig: 30.0, lock: 20.0 }
    ];
    for (let idx = 0; idx < fixedMilestones.length; idx += 1) {
      const m = fixedMilestones[idx];
      steps.push({
        stage: `LOCK_${idx + 1}`,
        label: `Kunci +${toPips(m.lock)}p`,
        triggerUsd: m.trig,
        triggerPips: toPips(m.trig),
        triggerR: Number((m.trig / risk).toFixed(1)),
        triggerPrice: movePrice(m.trig),
        lockUsd: m.lock,
        lockPips: toPips(m.lock),
        lockPrice: movePrice(m.lock)
      });
    }
  } else {
    // BEP @ +1.2R (strictly capped at or before Target Fresh TP1 so BEP NEVER sits past TP1!)
    const defaultBepR = 1.2;
    const rawBepUsd = risk * defaultBepR;
    const cappedBepUsd = Number.isFinite(swingTpDist) && swingTpDist > 0.5 && swingTpDist < rawBepUsd
      ? Number(Math.min(swingTpDist, Math.max(risk * 0.85, swingTpDist * 0.85)).toFixed(2))
      : Number(rawBepUsd.toFixed(2));
    const effBepR = Number((cappedBepUsd / risk).toFixed(1));

    const rMilestones = [
      { stage: 'BEP', label: 'Geser SL → Entry', trigR: effBepR, lockR: 0, overrideTrigUsd: cappedBepUsd },
      { stage: 'LOCK_1', label: 'Kunci +1.0R', trigR: 2.2, lockR: 1.0 },
      { stage: 'LOCK_2', label: 'Kunci +2.0R', trigR: 3.2, lockR: 2.0 },
      { stage: 'LOCK_3', label: 'Kunci +3.0R', trigR: 4.5, lockR: 3.0 },
      { stage: 'RUNNER', label: 'Kunci +4.5R · Max 9R', trigR: 6.0, lockR: 4.5 }
    ];
    for (const m of rMilestones) {
      const trigUsd = Number.isFinite(m.overrideTrigUsd) ? m.overrideTrigUsd : Number((risk * m.trigR).toFixed(2));
      const lockUsd = Number((risk * m.lockR).toFixed(2));
      steps.push({
        stage: m.stage,
        label: m.label,
        triggerUsd: trigUsd,
        triggerPips: toPips(trigUsd),
        triggerR: m.trigR,
        triggerPrice: movePrice(trigUsd),
        lockUsd,
        lockPips: toPips(lockUsd),
        lockPrice: movePrice(lockUsd)
      });
    }
  }

  return {
    valid: true,
    mode,
    side: isBuy ? 'BUY' : 'SELL',
    entry: Number(e.toFixed(2)),
    sl: Number(s.toFixed(2)),
    riskUsd: Number(risk.toFixed(2)),
    riskPips: toPips(risk),
    isRunner: Boolean(isRunner),
    swingTp: Number.isFinite(Number(swingTp)) ? Number(Number(swingTp).toFixed(2)) : NaN,
    maxRunnerPrice,
    steps
  };
}

function extractZonesFromNextGen(ng, tf = 'M15') {
  if (!ng || !ng.poi) return null;
  const out = [];
  const pushList = (arr, kind) => {
    if (!Array.isArray(arr)) return;
    for (const z of arr) {
      if (!z || z.mitigated) continue;
      const hi = Number(z.top ?? z.hi);
      const lo = Number(z.bot ?? z.lo);
      if (!Number.isFinite(hi) || !Number.isFinite(lo) || hi <= lo) continue;
      const side = String(z.side || '').toUpperCase() === 'SELL' ? 'SELL' : 'BUY';
      out.push({
        side,
        kind,
        tf,
        lo: Number(lo.toFixed(2)),
        hi: Number(hi.toFixed(2)),
        ce: Number(((hi + lo) / 2).toFixed(2)),
        lifecycle: z.lifecycle || (z.tested ? 'TESTED' : 'FRESH'),
        tested: Boolean(z.tested),
        mitigated: false,
        source: 'CHART_GOLD'
      });
    }
  };
  pushList(ng.poi.ob, 'OB');
  pushList(ng.poi.fvg, 'FVG');
  pushList(ng.poi.bb, 'BB');
  pushList(ng.poi.ifvg, 'iFVG');
  return out;
}

function parseNgTrendDir(ng) {
  const t = String(ng?.structure?.trend || ng?.keyLevels?.trend || '').toUpperCase();
  if (t === 'BULL') return 1;
  if (t === 'BEAR') return -1;
  return 0;
}

function dirToLabel(dir) {
  return dir === 1 ? 'Bullish' : (dir === -1 ? 'Bearish' : 'Netral');
}

/**
 * Computes the complete live Fact-Map & M5 Trigger Execution Cockpit State (v12).
 * Synchronizes 100% with Chart Gold's AMY_ICT_NextGen engine when ngM15/ngM5/ngH1 are supplied.
 */
export function analyzeAdaptivePlaybook({
  h1Candles = [],
  m15Candles = [],
  m5Candles = [],
  livePrice = NaN,
  nowMs = Date.now(),
  pdh = NaN,
  pdl = NaN,
  asiaHigh = NaN,
  asiaLow = NaN,
  ngM15 = null,
  ngM5 = null,
  ngH1 = null,
  unifiedDr = null,
  manualSide = ADAPTIVE_MANUAL_MODES.AUTO,
  trailMode = ADAPTIVE_TRAIL_MODES.R_STEP,
  closedOnly = true,
  newsStatus = "UNVERIFIED", degraded = false
} = {}) {
  const mode = normalizeTrailMode(trailMode);
  const controlMode = normalizeManualSide(manualSide);
  const h1 = normalizeBars(h1Candles, { closedOnly, nowMs, periodSec: 3600 }).slice(-168);
  const m15 = normalizeBars(m15Candles, { closedOnly, nowMs, periodSec: 900 }).slice(-160);
  const m5 = normalizeBars(m5Candles, { closedOnly, nowMs, periodSec: 300 }).slice(-160);
  const h4 = completeH4(h1, aggregateBarsByPeriod);

  const kz = classifyUserKillzone(nowMs);
  const h4Struct = analyzeTfStructure(h4, 2, 2);
  const h1Struct = analyzeTfStructure(h1, 2, 2);
  const m15Struct = analyzeTfStructure(m15, 2, 2);
  const m5Struct = analyzeTfStructure(m5, 2, 2);

  // Sync structure directions with Chart Gold NextGen engine whenever available
  const ngH1Dir = parseNgTrendDir(ngH1);
  const ngM15Dir = parseNgTrendDir(ngM15);
  const ngM5Dir = parseNgTrendDir(ngM5);

  const h1Dir = ngH1Dir !== 0 ? ngH1Dir : h1Struct.dir;
  const effH4Dir = h4.length >= 12 && h4Struct.dir !== 0 ? h4Struct.dir : 0;
  const m15Dir = ngM15Dir !== 0 ? ngM15Dir : m15Struct.dir;
  const m5Dir = ngM5Dir !== 0 ? ngM5Dir : m5Struct.dir;

  const m15AtrArr = computeAtrSeries(m15, 14);
  const m5AtrArr = computeAtrSeries(m5, 14);
  const h1AtrArr = computeAtrSeries(h1, 14);
  const h4AtrArr = computeAtrSeries(h4, 14);

  const atr15 = m15AtrArr.length ? Number(m15AtrArr[m15AtrArr.length - 1].toFixed(2)) : 3.5;
  const atr5 = m5AtrArr.length ? Number(m5AtrArr[m5AtrArr.length - 1].toFixed(2)) : 1.8;

  const er15 = m15.length >= 22 ? Number(computeEfficiencyRatio(m15, m15.length - 1, 20).toFixed(2)) : 0.30;
  const atrPct15 = m15.length >= 22 ? computeAtrPercentile(m15AtrArr, m15AtrArr.length - 1, 80) : 50;
  const isWhipsaw = atrPct15 >= 88 && er15 < 0.28;
  const regime = isWhipsaw
    ? 'WHIPSAW'
    : (er15 >= 0.34 ? 'EXPANSION' : (er15 < 0.24 ? 'RANGING' : 'BALANCED'));

  const tickPrice = Number.isFinite(Number(livePrice)) && Number(livePrice)>0 ? Number(livePrice) : m5.at(-1)?.c;
  const refPrice = controlMode === ADAPTIVE_MANUAL_MODES.AUTO ? m5.at(-1)?.c ?? tickPrice : tickPrice;

  // Resolve authoritative key levels from Chart Gold NextGen first, then arguments
  const kl = ngM15?.keyLevels || {};
  const effPdh = Number.isFinite(Number(kl.pdh)) && Number(kl.pdh) > 0 ? Number(kl.pdh) : (Number.isFinite(Number(pdh)) && Number(pdh) > 0 ? Number(pdh) : NaN);
  const effPdl = Number.isFinite(Number(kl.pdl)) && Number(kl.pdl) > 0 ? Number(kl.pdl) : (Number.isFinite(Number(pdl)) && Number(pdl) > 0 ? Number(pdl) : NaN);
  const effPwh = Number.isFinite(Number(kl.pwh)) && Number(kl.pwh) > 0 ? Number(kl.pwh) : NaN;
  const effPwl = Number.isFinite(Number(kl.pwl)) && Number(kl.pwl) > 0 ? Number(kl.pwl) : NaN;
  const effAsiaHigh = Number.isFinite(Number(kl.asiaHigh)) && Number(kl.asiaHigh) > 0 ? Number(kl.asiaHigh) : (Number.isFinite(Number(asiaHigh)) && Number(asiaHigh) > 0 ? Number(asiaHigh) : NaN);
  const effAsiaLow = Number.isFinite(Number(kl.asiaLow)) && Number(kl.asiaLow) > 0 ? Number(kl.asiaLow) : (Number.isFinite(Number(asiaLow)) && Number(asiaLow) > 0 ? Number(asiaLow) : NaN);

  // Dealing Range — 100% synced to Chart Gold & Unified DR (never 24-bar rolling)
  let drHigh = NaN;
  let drLow = NaN;
  let drSource = 'FALLBACK_M15';
  const uHi = Number(unifiedDr?.rHigh ?? unifiedDr?.rangeHigh ?? unifiedDr?.high);
  const uLo = Number(unifiedDr?.rLow ?? unifiedDr?.rangeLow ?? unifiedDr?.low);
  if (Number.isFinite(uHi) && Number.isFinite(uLo) && uHi > uLo) {
    drHigh = uHi;
    drLow = uLo;
    drSource = 'UNIFIED_DR';
  } else if (ngM15?.dealingRange && Number.isFinite(ngM15.dealingRange.rangeHigh) && Number.isFinite(ngM15.dealingRange.rangeLow) && ngM15.dealingRange.rangeHigh > ngM15.dealingRange.rangeLow) {
    drHigh = Number(ngM15.dealingRange.rangeHigh);
    drLow = Number(ngM15.dealingRange.rangeLow);
    drSource = 'CHART_GOLD_DR';
  } else if (Number.isFinite(effPdh) && Number.isFinite(effPdl) && effPdh > effPdl) {
    drHigh = effPdh;
    drLow = effPdl;
    drSource = 'PDL_PDH';
  } else if (m15.length) {
    const drSlice = m15.slice(-80);
    drHigh = Math.max(...drSlice.map(b => b.h));
    drLow = Math.min(...drSlice.map(b => b.l));
  }
  const drSpan = Number.isFinite(drHigh) && Number.isFinite(drLow) ? (drHigh - drLow) : 0;
  const drEq = Number.isFinite(drHigh) && Number.isFinite(drLow) ? Number(((drHigh + drLow) / 2).toFixed(2)) : NaN;
  const rawDrPct = drSpan > 0.5 && Number.isFinite(tickPrice)
    ? ((tickPrice - drLow) / drSpan) * 100
    : 50;
  const drPos = Math.min(1, Math.max(0, rawDrPct / 100));
  const drPct = Math.min(100, Math.max(0, Math.round(rawDrPct)));
  // Strict ICT 50% Equilibrium alignment matching Chart Gold badge (<47.5% Discount, >52.5% Premium)
  const drZone = rawDrPct > 52.5 ? 'PREMIUM' : (rawDrPct < 47.5 ? 'DISCOUNT' : 'EQUILIBRIUM');

  // Active M15 FVG/OB/BB/iFVG zones — 100% synced to Chart Gold NextGen when supplied
  const ngM15Zones = extractZonesFromNextGen(ngM15, 'M15');
  const m15Zones = ngM15Zones !== null ? ngM15Zones : extractActiveZones(m15, m15AtrArr, 'M15');
  const ngH1Zones = extractZonesFromNextGen(ngH1, 'H1');
  const htfZones = [
    ...extractActiveZones(h4, h4AtrArr, 'H4'),
    ...(ngH1Zones !== null ? ngH1Zones : extractActiveZones(h1, h1AtrArr, 'H1'))
  ];
  const zoneSource = ngM15Zones !== null ? 'CHART_GOLD' : 'LOCAL_FALLBACK';

  // Recent M5 bars for tap / sweep / run checks
  const recentM5 = m5.slice(-6);
  const findTappedZone = (zones, side) => {
    for (let i = zones.length - 1; i >= 0; i -= 1) {
      const z = zones[i];
      if (z.side !== side) continue;
      for (const b of recentM5) {
        if (b.l <= z.hi && b.h >= z.lo) return z;
      }
    }
    return null;
  };
  const findNearestZone = (zones, side) => {
    if (!Number.isFinite(refPrice)) return null;
    const isBuy = side === 'BUY';
    const matching = zones
      .filter(z => z.side === side && (isBuy ? z.lo <= refPrice + atr15 * 0.35 : z.hi >= refPrice - atr15 * 0.35))
      .map(z => ({
        ...z,
        dist: isBuy ? Math.max(0, refPrice - z.hi) : Math.max(0, z.lo - refPrice)
      }))
      .sort((a, b) => a.dist - b.dist);
    return matching[0] || null;
  };

  // Build unified Fresh Liquidity Pools (above & below live price) strictly excluding Taken/Consumed levels
  const collectFreshPools = () => {
    const above = [];
    const below = [];
    const pushPool = (price, name, priority = 2) => {
      const p = Number(price);
      if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(refPrice)) return;
      const targetArr = p > refPrice + 0.25 ? above : (p < refPrice - 0.25 ? below : null);
      if (!targetArr) return;
      const dup = targetArr.find(x => Math.abs(x.price - p) < 0.35);
      if (dup) {
        if (priority > dup.priority) {
          dup.name = name;
          dup.priority = priority;
        }
        return;
      }
      targetArr.push({ price: Number(p.toFixed(2)), name, priority });
    };

    if (Number.isFinite(effPdh) && !kl.pdhConsumed) pushPool(effPdh, 'PDH', 5);
    if (Number.isFinite(effPdl) && !kl.pdlConsumed) pushPool(effPdl, 'PDL', 5);
    if (Number.isFinite(effPwh) && !kl.pwhConsumed) pushPool(effPwh, 'PWH', 5);
    if (Number.isFinite(effPwl) && !kl.pwlConsumed) pushPool(effPwl, 'PWL', 5);
    if (Number.isFinite(effAsiaHigh) && !kl.asiaHighConsumed) pushPool(effAsiaHigh, 'Asia High', 4);
    if (Number.isFinite(effAsiaLow) && !kl.asiaLowConsumed) pushPool(effAsiaLow, 'Asia Low', 4);

    if (Array.isArray(ngM15?.liquidity?.bsl)) {
      for (const l of ngM15.liquidity.bsl) {
        if (!l.consumed) pushPool(l.level, l.label || 'BSL M15', 4);
      }
    }
    if (Array.isArray(ngM15?.liquidity?.ssl)) {
      for (const l of ngM15.liquidity.ssl) {
        if (!l.consumed) pushPool(l.level, l.label || 'SSL M15', 4);
      }
    }
    if (Array.isArray(ngM15?.dol?.poolsAbove)) {
      for (const p of ngM15.dol.poolsAbove) pushPool(p.level, p.name || 'DOL Atas', 4);
    }
    if (Array.isArray(ngM15?.dol?.poolsBelow)) {
      for (const p of ngM15.dol.poolsBelow) pushPool(p.level, p.name || 'DOL Bawah', 4);
    }

    for (const sh of m15Struct.freshSwingHighs) pushPool(sh.price, 'BSL M15 Fresh', 3);
    for (const sl of m15Struct.freshSwingLows) pushPool(sl.price, 'SSL M15 Fresh', 3);
    for (const sh of m5Struct.freshSwingHighs) pushPool(sh.price, 'Swing M5 Fresh', 2);
    for (const sl of m5Struct.freshSwingLows) pushPool(sl.price, 'Swing M5 Fresh', 2);

    above.sort((a, b) => a.price - b.price);
    below.sort((a, b) => b.price - a.price);
    return { above, below };
  };
  const freshPools = collectFreshPools();

  // Detect Liquidity Sweep (wick reject + close back inside) vs Liquidity Run (decisive body close through)
  const detectLiquidityEvent = () => {
    const highPools = [];
    if (Number.isFinite(effPdh) && !kl.pdhConsumed) highPools.push({ name: 'PDH', price: effPdh });
    if (Number.isFinite(effAsiaHigh) && !kl.asiaHighConsumed) highPools.push({ name: 'Asia High', price: effAsiaHigh });
    if (Array.isArray(ngM15?.liquidity?.bsl)) {
      for (const l of ngM15.liquidity.bsl) {
        if (!l.consumed) highPools.push({ name: l.label || 'BSL M15', price: Number(l.level) });
      }
    } else {
      for (const sh of m15Struct.swingHighs.slice(-3)) highPools.push({ name: 'BSL M15', price: sh.price });
    }

    const lowPools = [];
    if (Number.isFinite(effPdl) && !kl.pdlConsumed) lowPools.push({ name: 'PDL', price: effPdl });
    if (Number.isFinite(effAsiaLow) && !kl.asiaLowConsumed) lowPools.push({ name: 'Asia Low', price: effAsiaLow });
    if (Array.isArray(ngM15?.liquidity?.ssl)) {
      for (const l of ngM15.liquidity.ssl) {
        if (!l.consumed) lowPools.push({ name: l.label || 'SSL M15', price: Number(l.level) });
      }
    } else {
      for (const sl of m15Struct.swingLows.slice(-3)) lowPools.push({ name: 'SSL M15', price: sl.price });
    }

    // 1. Scan most recent M5 bars from newest to oldest: Run vs Sweep
    const minRunBody = Math.max(0.60, atr5 * 0.65);
    for (let k = recentM5.length - 1; k >= 0; k -= 1) {
      const b = recentM5[k];
      const prev = k > 0 ? recentM5[k - 1] : null;
      const barsAgo = recentM5.length - 1 - k;
      const bodyUp = b.c - b.o;
      const bodyDn = b.o - b.c;

      // Check upside Liquidity Run (decisive bullish close ABOVE pool without closing back inside)
      if (barsAgo <= 2 && bodyUp >= minRunBody) {
        for (const lv of highPools) {
          const crossedFromBelow = prev ? prev.c <= lv.price + 0.25 : b.o <= lv.price + 0.25;
          if (crossedFromBelow && b.c > lv.price + 0.30 && (!Number.isFinite(refPrice) || refPrice >= lv.price)) {
            return {
              kind: 'RUN',
              side: 'BUY',
              levelName: lv.name,
              levelPrice: Number(lv.price.toFixed(2)),
              extreme: b.h,
              barsAgo,
              warning: `Liquidity Run menembus ${lv.name} ($${lv.price.toFixed(2)}) — Jangan lawan arus SELL!`
            };
          }
        }
      }
      // Check downside Liquidity Run (decisive bearish close BELOW pool without closing back inside)
      if (barsAgo <= 2 && bodyDn >= minRunBody) {
        for (const lv of lowPools) {
          const crossedFromAbove = prev ? prev.c >= lv.price - 0.25 : b.o >= lv.price - 0.25;
          if (crossedFromAbove && b.c < lv.price - 0.30 && (!Number.isFinite(refPrice) || refPrice <= lv.price)) {
            return {
              kind: 'RUN',
              side: 'SELL',
              levelName: lv.name,
              levelPrice: Number(lv.price.toFixed(2)),
              extreme: b.l,
              barsAgo,
              warning: `Liquidity Run menembus ${lv.name} ($${lv.price.toFixed(2)}) — Jangan lawan arus BUY!`
            };
          }
        }
      }

      // Check upside Sweep (wick above pool + close back below)
      for (const lv of highPools) {
        if (b.h > lv.price + 0.20 && b.c < lv.price) {
          // Invalidate sweep if any subsequent M5 bar closes above lv.price (breaks the sweep)
          const invalidated = recentM5.slice(k + 1).some(nb => nb.c > lv.price);
          if (!invalidated) {
            return {
              kind: 'SWEEP',
              side: 'SELL',
              levelName: lv.name,
              levelPrice: Number(lv.price.toFixed(2)),
              extreme: b.h,
              barsAgo,
              warning: null
            };
          }
        }
      }
      // Check downside Sweep (wick below pool + close back above)
      for (const lv of lowPools) {
        if (b.l < lv.price - 0.20 && b.c > lv.price) {
          const invalidated = recentM5.slice(k + 1).some(nb => nb.c < lv.price);
          if (!invalidated) {
            return {
              kind: 'SWEEP',
              side: 'BUY',
              levelName: lv.name,
              levelPrice: Number(lv.price.toFixed(2)),
              extreme: b.l,
              barsAgo,
              warning: null
            };
          }
        }
      }
    }

    // 2. Fallback to Chart Gold NextGen fresh sweep if M5 window didn't capture it
    const ngSw = (ngM5?.liquidity?.latestSweep?.fresh && !ngM5.liquidity.latestSweep.broken)
      ? ngM5.liquidity.latestSweep
      : ((ngM15?.liquidity?.latestSweep?.fresh && !ngM15.liquidity.latestSweep.broken) ? ngM15.liquidity.latestSweep : null);
    if (ngSw && Number.isFinite(Number(ngSw.level))) {
      const swLvl = Number(ngSw.level);
      const swSide = ngSw.reactionSide === 'BUY' || ngSw.side === 'BUY' ? 'BUY' : 'SELL';
      const swTime = Number(ngSw.time || 0);
      const brokenByM5 = recentM5.some(nb => nb.t > swTime && (swSide === 'SELL' ? nb.c > swLvl : nb.c < swLvl));
      if (!brokenByM5) {
        return {
          kind: 'SWEEP',
          side: swSide,
          levelName: ngSw.pool || ngSw.type || 'Liquidity',
          levelPrice: Number(swLvl.toFixed(2)),
          extreme: Number.isFinite(Number(ngSw.price)) ? Number(ngSw.price) : swLvl,
          barsAgo: 0,
          warning: null
        };
      }
    }

    return { kind: 'NONE', side: null, levelName: null, levelPrice: NaN, extreme: NaN, barsAgo: -1, warning: null };
  };

  const liquidityEvent = detectLiquidityEvent();
  const activeSweep = liquidityEvent.kind === 'SWEEP' ? liquidityEvent : null;
  const activeRun = liquidityEvent.kind === 'RUN' ? liquidityEvent : null;

  // Unbroken M5 Zoom-In Trigger Levels (NEVER returns a stale already-broken swing!)
  const lastM5 = m5.length ? m5[m5.length - 1] : null;
  const prevM5 = m5.length >= 2 ? m5[m5.length - 2] : null;

  const findUnbrokenM5High = () => {
    if (!Number.isFinite(refPrice)) return NaN;
    const freshAboveSh = m5Struct.freshSwingHighs
      .map(s => s.price)
      .filter(p => p > refPrice + 0.15)
      .sort((a, b) => a - b);
    if (freshAboveSh.length) return Number(freshAboveSh[0].toFixed(2));
    const localAbove = m5.slice(-10)
      .map(b => b.h)
      .filter(h => h > refPrice + 0.15);
    if (localAbove.length) return Number(Math.max(...localAbove).toFixed(2));
    return NaN;
  };

  const findUnbrokenM5Low = () => {
    if (!Number.isFinite(refPrice)) return NaN;
    const freshBelowSl = m5Struct.freshSwingLows
      .map(s => s.price)
      .filter(p => p < refPrice - 0.15)
      .sort((a, b) => b - a);
    if (freshBelowSl.length) return Number(freshBelowSl[0].toFixed(2));
    const localBelow = m5.slice(-10)
      .map(b => b.l)
      .filter(l => l < refPrice - 0.15);
    if (localBelow.length) return Number(Math.min(...localBelow).toFixed(2));
    return NaN;
  };

  const m5TriggerHigh = findUnbrokenM5High();
  const m5TriggerLow = findUnbrokenM5Low();

  // Causal fallback trigger evaluated against bars PRIOR to lastM5 so lastM5 crossing is reachable
  const findPriorBreakHigh = () => {
    if (!prevM5 || m5.length < 3) return NaN;
    const priorEndIdx = m5.length - 2;
    const unbrokenPriorSh = m5Struct.swingHighs
      .filter(sh => sh.idx <= m5.length - 4 && sh.price >= prevM5.c)
      .filter(sh => {
        for (let k = sh.idx + 3; k <= priorEndIdx; k += 1) {
          if (m5[k].c > sh.price) return false;
        }
        return true;
      })
      .map(sh => sh.price)
      .sort((a, b) => a - b);
    if (unbrokenPriorSh.length) return Number(unbrokenPriorSh[0].toFixed(2));
    const localAbove = m5.slice(-10, -1)
      .map(b => b.h)
      .filter(h => h >= prevM5.c);
    if (localAbove.length) return Number(Math.max(...localAbove).toFixed(2));
    return NaN;
  };

  const findPriorBreakLow = () => {
    if (!prevM5 || m5.length < 3) return NaN;
    const priorEndIdx = m5.length - 2;
    const unbrokenPriorSl = m5Struct.swingLows
      .filter(sl => sl.idx <= m5.length - 4 && sl.price <= prevM5.c)
      .filter(sl => {
        for (let k = sl.idx + 3; k <= priorEndIdx; k += 1) {
          if (m5[k].c < sl.price) return false;
        }
        return true;
      })
      .map(sl => sl.price)
      .sort((a, b) => b - a);
    if (unbrokenPriorSl.length) return Number(unbrokenPriorSl[0].toFixed(2));
    const localBelow = m5.slice(-10, -1)
      .map(b => b.l)
      .filter(l => l <= prevM5.c);
    if (localBelow.length) return Number(Math.min(...localBelow).toFixed(2));
    return NaN;
  };

  const priorBreakHigh = findPriorBreakHigh();
  const priorBreakLow = findPriorBreakLow();

  // Causal M5 close confirmation on the latest bar — must align with m5Dir & live price (prevents stale/false triggers!)
  const latestM5Break = m5Struct.lastBreak;
  const isFreshM5Break = Boolean(latestM5Break && m5.length && latestM5Break.idx >= m5.length - 2);
  const bullBreakHeld = !Number.isFinite(refPrice) || !latestM5Break || refPrice >= latestM5Break.level - 0.15;
  const bearBreakHeld = !Number.isFinite(refPrice) || !latestM5Break || refPrice <= latestM5Break.level + 0.15;
  const m5BullBreak = Boolean(
    lastM5 && prevM5 && m5Dir !== -1 && (
      (isFreshM5Break && latestM5Break.side === 'BUY' && bullBreakHeld && (lastM5.c - lastM5.o) >= atr5 * 0.25)
      || (Number.isFinite(priorBreakHigh) && lastM5.c > priorBreakHigh && prevM5.c <= priorBreakHigh && (!Number.isFinite(refPrice) || refPrice >= priorBreakHigh - 0.15) && (lastM5.c - lastM5.o) >= atr5 * 0.25)
    )
  );
  const m5BearBreak = Boolean(
    lastM5 && prevM5 && m5Dir !== 1 && (
      (isFreshM5Break && latestM5Break.side === 'SELL' && bearBreakHeld && (lastM5.o - lastM5.c) >= atr5 * 0.25)
      || (Number.isFinite(priorBreakLow) && lastM5.c < priorBreakLow && prevM5.c >= priorBreakLow && (!Number.isFinite(refPrice) || refPrice <= priorBreakLow + 0.15) && (lastM5.o - lastM5.c) >= atr5 * 0.25)
    )
  );

  // Real Structural M5 Swing SL (anchors strictly to actual M5 swing / sweep extreme — NEVER synthetic)
  const calcStructuralM5Sl = (side, entryRef) => {
    const isBuy = side === 'BUY';
    if (!Number.isFinite(entryRef)) {
      return { sl: NaN, risk: NaN, slStatus: 'NONE', anchorLabel: null };
    }

    let extreme = NaN;
    let anchorLabel = 'Swing M5';
    if (isBuy) {
      const structLows = m5Struct.swingLows
        .slice(-6)
        .filter(s => s.price < entryRef - 0.25);
      if (structLows.length) {
        extreme = structLows[structLows.length - 1].price;
        anchorLabel = 'Swing Low M5';
      } else {
        const recentLows = m5.slice(-10).map(b => b.l).filter(l => l < entryRef - 0.25);
        if (recentLows.length) {
          extreme = Math.min(...recentLows);
          anchorLabel = 'Low Leg M5';
        }
      }
      if (activeSweep && activeSweep.side === 'BUY' && Number.isFinite(activeSweep.extreme) && activeSweep.extreme < entryRef - 0.20) {
        if (!Number.isFinite(extreme) || activeSweep.extreme < extreme) {
          extreme = activeSweep.extreme;
          anchorLabel = `Wick Sweep ${activeSweep.levelName}`;
        }
      }
    } else {
      const structHighs = m5Struct.swingHighs
        .slice(-6)
        .filter(s => s.price > entryRef + 0.25);
      if (structHighs.length) {
        extreme = structHighs[structHighs.length - 1].price;
        anchorLabel = 'Swing High M5';
      } else {
        const recentHighs = m5.slice(-10).map(b => b.h).filter(h => h > entryRef + 0.25);
        if (recentHighs.length) {
          extreme = Math.max(...recentHighs);
          anchorLabel = 'High Leg M5';
        }
      }
      if (activeSweep && activeSweep.side === 'SELL' && Number.isFinite(activeSweep.extreme) && activeSweep.extreme > entryRef + 0.20) {
        if (!Number.isFinite(extreme) || activeSweep.extreme > extreme) {
          extreme = activeSweep.extreme;
          anchorLabel = `Wick Sweep ${activeSweep.levelName}`;
        }
      }
    }

    if (!Number.isFinite(extreme)) {
      return { sl: NaN, risk: NaN, slStatus: 'NONE', anchorLabel: null };
    }

    const buf = Math.max(0.40, Math.min(1.50, atr5 * 0.30));
    const sl = Number((isBuy ? (extreme - buf) : (extreme + buf)).toFixed(2));
    const risk = Number((isBuy ? (entryRef - sl) : (sl - entryRef)).toFixed(2));
    if (!Number.isFinite(risk) || risk <= 0.3) {
      return { sl: NaN, risk: NaN, slStatus: 'NONE', anchorLabel: null };
    }
    const riskPips = Math.round(risk * 10);
    const slStatus = riskPips <= 80 ? 'IDEAL' : (riskPips <= 100 ? 'MODERATE' : 'WIDE');
    return { sl, risk, slStatus, anchorLabel };
  };

  // Fresh Liquidity TP (NEVER uses Taken pools, NEVER invents a synthetic 2.2R target)
  const calcFreshLiquidityTp = (side, entryRef, risk) => {
    const isBuy = side === 'BUY';
    if (!Number.isFinite(entryRef) || !Number.isFinite(risk) || risk <= 0) {
      return { price: NaN, label: null, rr: NaN, runnerDol: null };
    }
    const minDist = Math.max(risk * 1.0, 2.0);
    const poolList = isBuy ? freshPools.above : freshPools.below;
    const qualified = poolList.filter(p => (isBuy ? (p.price >= entryRef + minDist) : (p.price <= entryRef - minDist)));
    if (!qualified.length) {
      return { price: NaN, label: 'Discovery · Ikuti Trailing', rr: NaN, runnerDol: null };
    }
    const primary = qualified[0];
    const rr = Number((Math.abs(primary.price - entryRef) / risk).toFixed(1));
    // Major Fresh DOL for Runner 2R–9R reference
    const majorDol = qualified.find(p => p.priority >= 4 && Math.abs(p.price - entryRef) >= risk * 2.0)
      || qualified[qualified.length - 1]
      || null;
    return {
      price: primary.price,
      label: primary.name,
      rr,
      runnerDol: majorDol ? { price: majorDol.price, name: majorDol.name, rr: Number((Math.abs(majorDol.price - entryRef) / risk).toFixed(1)) } : null
    };
  };

  // Build Chart Gold Watch Zones (displayed transparently during NO TRADE / PANTAU)
  const buildWatchZones = () => {
    const sellPoi = findNearestZone(m15Zones, 'SELL');
    const buyPoi = findNearestZone(m15Zones, 'BUY');
    const topLiq = freshPools.above[0] || null;
    const botLiq = freshPools.below[0] || null;

    const formatSide = (poi, liq, fallbackLabel) => {
      const parts = [];
      if (poi) parts.push(`${poi.kind} ${poi.tf} $${poi.lo.toFixed(2)}–$${poi.hi.toFixed(2)}`);
      if (liq) parts.push(`${liq.name} $${liq.price.toFixed(2)}`);
      return {
        poi,
        liq,
        summary: parts.length ? parts.join(' · ') : fallbackLabel
      };
    };

    return {
      upper: formatSide(sellPoi, topLiq, 'Belum ada zona atas Fresh'),
      lower: formatSide(buyPoi, botLiq, 'Belum ada zona bawah Fresh')
    };
  };
  const watchZones = buildWatchZones();

  // Evaluate 4 Adaptive Playbooks + HTF POI Radar (strictly respecting Dealing Range & Sweep vs Run)
  const alignedDir = (effH4Dir !== 0 && effH4Dir === h1Dir && h1Dir === m15Dir) ? m15Dir : 0;
  const alignedSide = alignedDir === 1 ? 'BUY' : (alignedDir === -1 ? 'SELL' : null);

  // Strict ICT 50% Equilibrium discipline: BUY in Discount/EQ (<=52.5%), SELL in Premium/EQ (>=47.5%)
  const drAllowsSide = side => (side === 'BUY' ? rawDrPct <= 52.5 : (side === 'SELL' ? rawDrPct >= 47.5 : false));
  const tappedM15Zone = alignedSide && drAllowsSide(alignedSide) ? findTappedZone(m15Zones, alignedSide) : null;
  const nearestM15Zone = alignedSide ? findNearestZone(m15Zones, alignedSide) : null;
  const tappedHtfZone = findTappedZone(htfZones, 'BUY') || findTappedZone(htfZones, 'SELL');

  const evaluateStatusForSide = (side, condMet, armedCond) => {
    if (isWhipsaw || kz.isRollover || kz.isWeekendClosed) return 'BLOCKED';
    if (!condMet || !side) return 'INACTIVE';
    const triggered = (side === 'BUY' && m5BullBreak) || (side === 'SELL' && m5BearBreak);
    if (armedCond && triggered) return 'TRIGGERED';
    if (armedCond) return 'ARMED';
    return 'STANDBY';
  };

  // 1) EXPANSION_PULLBACK — aligned HTF+M15 + tapped Chart Gold M15 POI in valid Discount/Premium
  const pbCond = (regime === 'EXPANSION' || regime === 'BALANCED') && Boolean(alignedSide);
  const pbArmed = pbCond && Boolean(tappedM15Zone);
  const pbStatus = evaluateStatusForSide(alignedSide, pbCond, pbArmed);

  // 2) RANGE_EDGE — Ranging regime at Dealing Range extreme (<=24% / >=76%)
  const rangeSide = drPos <= 0.24 ? 'BUY' : (drPos >= 0.76 ? 'SELL' : null);
  const rangeCond = regime === 'RANGING';
  const rangeArmed = rangeCond && Boolean(rangeSide);
  const rangeStatus = evaluateStatusForSide(rangeSide, rangeCond, rangeArmed);

  // 3) JUDAS_SWEEP — Fresh Sweep aligned with trend OR at clear Premium/Discount extreme
  const sweepAtExtreme = Boolean(
    activeSweep && (
      (activeSweep.side === 'SELL' && drPos >= 0.65)
      || (activeSweep.side === 'BUY' && drPos <= 0.35)
    )
  );
  const judasSide = activeSweep && (activeSweep.side === alignedSide || sweepAtExtreme)
    ? activeSweep.side
    : alignedSide;
  const judasArmed = Boolean(activeSweep && (activeSweep.side === alignedSide || sweepAtExtreme) && regime !== 'RANGING');
  const judasCond = Boolean((judasArmed || alignedSide) && regime !== 'RANGING');
  const judasStatus = evaluateStatusForSide(judasSide, judasCond, judasArmed);

  // 4) EXPANSION_BREAKOUT / LIQUIDITY RUN — Active Run OR Killzone Fast Expansion
  const brkBodyOk = Boolean(lastM5 && Math.abs(lastM5.c - lastM5.o) >= atr5 * 0.70);
  const runSide = activeRun ? activeRun.side : null;
  const brkSide = runSide || alignedSide;
  const brkCond = Boolean(runSide) || (regime === 'EXPANSION' && kz.inKillzone && Boolean(alignedSide));
  const brkArmed = Boolean(runSide) || (regime === 'EXPANSION' && kz.inKillzone && Boolean(alignedSide) && brkBodyOk);
  const brkStatus = evaluateStatusForSide(brkSide, brkCond, brkArmed);

  // 5) HTF_POI_WATCH
  const htfWatchStatus = tappedHtfZone ? 'RADAR_ACTIVE' : 'INACTIVE';

  const playbookStates = [
    {
      ...ADAPTIVE_PLAYBOOK_META.EXPANSION_PULLBACK,
      side: alignedSide,
      status: pbStatus,
      isRunner: kz.inKillzone || regime === 'EXPANSION',
      zone: tappedM15Zone || nearestM15Zone,
      detail: !alignedSide
        ? 'Menunggu H4 + H1 + M15 searah.'
        : !drAllowsSide(alignedSide)
          ? `Harga masih di zona ${drZone} (${drPct}%) — tunggu pullback ke ${alignedSide === 'BUY' ? 'Discount' : 'Premium'}.`
          : tappedM15Zone
            ? `Harga di ${tappedM15Zone.kind} M15 Chart Gold ($${tappedM15Zone.lo.toFixed(2)}–$${tappedM15Zone.hi.toFixed(2)}).`
            : nearestM15Zone
              ? `Pantau pullback ke ${nearestM15Zone.kind} M15 ($${nearestM15Zone.lo.toFixed(2)}–$${nearestM15Zone.hi.toFixed(2)}).`
              : 'Menunggu FVG/OB M15 Chart Gold segar terbentuk.'
    },
    {
      ...ADAPTIVE_PLAYBOOK_META.RANGE_EDGE,
      side: rangeSide,
      status: rangeStatus,
      isRunner: false,
      zone: Number.isFinite(drLow) && Number.isFinite(drHigh) ? { lo: drLow, hi: drHigh } : null,
      detail: regime !== 'RANGING'
        ? `Regime ${regime} (ER ${er15.toFixed(2)}) — bukan sideways.`
        : rangeSide
          ? `Harga di tepi ${rangeSide === 'BUY' ? 'bawah' : 'atas'} DR (${drPct}%) — siap konfirmasi M5.`
          : `Harga di tengah DR (${drPct}%) — hindari tengah, tunggu ≤24% / ≥76%.`
    },
    {
      ...ADAPTIVE_PLAYBOOK_META.JUDAS_SWEEP,
      side: judasArmed ? activeSweep.side : alignedSide,
      status: judasStatus,
      isRunner: true,
      sweep: judasArmed ? activeSweep : null,
      detail: judasArmed
        ? `Sweep ${activeSweep.levelName} $${activeSweep.levelPrice.toFixed(2)} ditolak masuk kembali!`
        : 'Pantau sapuan wick PDH / PDL / Asia H-L / BSL-SSL yang close balik ke dalam.'
    },
    {
      ...ADAPTIVE_PLAYBOOK_META.EXPANSION_BREAKOUT,
      side: brkSide,
      status: brkStatus,
      isRunner: true,
      run: activeRun,
      detail: activeRun
        ? activeRun.warning
        : !kz.inKillzone
          ? `Aktif saat Liquidity Run atau 3 Killzone (~09:00, ~14:00, ~22/23:00 WITA).`
          : regime !== 'EXPANSION'
            ? `Menunggu percepatan Expansion (ER ≥ 0.34, kini ${er15.toFixed(2)}).`
            : 'Killzone Expansion aktif — pantau breakout M5 tanpa pullback dalam.'
    }
  ];

  // Select Primary Active Playbook
  const rankStatus = s => (s === 'TRIGGERED' ? 4 : s === 'ARMED' ? 3 : s === 'STANDBY' ? 2 : 0);
  let activePlaybook = playbookStates.find(p => p.status === 'TRIGGERED')
    || playbookStates.find(p => p.status === 'ARMED')
    || playbookStates.slice().sort((a, b) => rankStatus(b.status) - rankStatus(a.status))[0];

  if (kz.isWeekendClosed || isWhipsaw || kz.isRollover) {
    activePlaybook = {
      id: kz.isWeekendClosed ? 'WEEKEND_SHIELD' : (isWhipsaw ? 'WHIPSAW_SHIELD' : 'ROLLOVER_SHIELD'),
      name: kz.isWeekendClosed
        ? 'Pasar Sedang Tutup (Akhir Pekan)'
        : (isWhipsaw ? 'Kondisi Pasar Terlalu Liar' : 'Jeda Pergantian Hari (Spread Lebar)'),
      shortName: kz.isWeekendClosed ? 'Pasar Tutup' : (isWhipsaw ? 'Pasar Liar' : 'Rollover'),
      tier: 'SHIELD',
      wfaTag: 'Proteksi Modal',
      targetStyle: 'NONE',
      side: null,
      status: 'BLOCKED',
      isRunner: false,
      detail: kz.isWeekendClosed
        ? 'Pasar emas tutup Jumat 17:00 NY s.d. Senin pagi WITA. Gunakan area pantau di bawah untuk persiapan pembukaan Senin.'
        : (isWhipsaw
          ? 'Gerakan harga sangat acak dan berisiko tersapu bolak-balik. Lebih aman menunggu arah jelas dulu.'
          : 'Jam pergantian hari pasar (17:00 NY) spread melebar. Tunggu sesi Asia buka sekitar jam 09:00 WITA.')
    };
  }

  // Strict Anti-Force-Signal Rule + User Manual Steering (AUTO | BUY | SELL)
  const isManualOverride = controlMode === ADAPTIVE_MANUAL_MODES.BUY || controlMode === ADAPTIVE_MANUAL_MODES.SELL;
  const hasAutoSetup = (activePlaybook.status === 'TRIGGERED' || activePlaybook.status === 'ARMED') && Boolean(activePlaybook.side);
  const hasSetup = isManualOverride || hasAutoSetup;
  const planSide = isManualOverride ? controlMode : (hasAutoSetup ? activePlaybook.side : null);

  // Helper: Find best ICT Pullback / Retest POI from Chart Gold (NEVER chase breakout into BSL/SSL when a real POI exists!)
  const findBestPullbackPoi = (side) => {
    if (!Number.isFinite(refPrice)) return null;
    const isBuy = side === 'BUY';
    const tapped = findTappedZone(m15Zones, side);
    if (tapped) return { ...tapped, isTapped: true };
    const candidates = m15Zones
      .filter(z => z.side === side && (isBuy ? z.ce <= refPrice + atr5 * 0.25 : z.ce >= refPrice - atr5 * 0.25))
      .map(z => ({
        ...z,
        isTapped: refPrice >= z.lo - atr5 * 0.25 && refPrice <= z.hi + atr5 * 0.25,
        dist: Math.abs(refPrice - z.ce)
      }))
      .sort((a, b) => a.dist - b.dist);
    return candidates[0] || null;
  };

  // Structural POI SL anchored tightly beyond POI edge (prevents distant 250-pip swing SLs on pullback entries)
  const calcPoiStructuralSl = (side, entryRef, poi) => {
    const isBuy = side === 'BUY';
    if (!Number.isFinite(entryRef) || !poi) return calcStructuralM5Sl(side, entryRef);
    const buf = Math.max(0.50, Math.min(1.50, atr5 * 0.35));
    let extreme = isBuy ? poi.lo : poi.hi;
    let anchorLabel = `Batas ${poi.kind} ${poi.tf}`;
    if (activeSweep && activeSweep.side === side && Number.isFinite(activeSweep.extreme)) {
      if (isBuy && activeSweep.extreme < extreme && (entryRef - activeSweep.extreme) <= Math.max(12, atr15 * 2.2)) {
        extreme = activeSweep.extreme;
        anchorLabel = `Wick Sweep ${activeSweep.levelName}`;
      } else if (!isBuy && activeSweep.extreme > extreme && (activeSweep.extreme - entryRef) <= Math.max(12, atr15 * 2.2)) {
        extreme = activeSweep.extreme;
        anchorLabel = `Wick Sweep ${activeSweep.levelName}`;
      }
    }
    const sl = Number((isBuy ? (extreme - buf) : (extreme + buf)).toFixed(2));
    const risk = Number((isBuy ? (entryRef - sl) : (sl - entryRef)).toFixed(2));
    if (!Number.isFinite(risk) || risk <= 0.4) return calcStructuralM5Sl(side, entryRef);
    const riskPips = Math.round(risk * 10);
    const slStatus = riskPips <= 80 ? 'IDEAL' : (riskPips <= 100 ? 'MODERATE' : 'WIDE');
    return { sl, risk, slStatus, anchorLabel };
  };

  let entryAnchor = NaN;
  let entryType = 'NONE'; // 'POI_PULLBACK' | 'M5_CONFIRMED' | 'M5_TRIGGER'
  let entryZone = null;
  let slInfo = { sl: NaN, risk: NaN, slStatus: 'NONE', anchorLabel: null };
  let tpInfo = { price: NaN, label: null, rr: NaN, runnerDol: null };
  let trailing = { valid: false, mode, riskUsd: NaN, riskPips: NaN, steps: [], maxRunnerPrice: NaN };
  let alignmentNote = null;
  let alignmentLevel = 'ALIGNED'; // 'ALIGNED' | 'CAUTION' | 'CONFLICT'
  let alignmentCategory = 'ALIGNED'; // 'ALIGNED' | 'WAIT_LOCATION' | 'COUNTER_TREND' | 'MARKET_CLOSED' | 'CAUTION'
  let hasTrendConflict = false;
  let hasLocationMismatch = false;
  let planWarnings = [];

  if (hasSetup && planSide) {
    const isTriggered = (!isManualOverride && activePlaybook.status === 'TRIGGERED')
      || (isManualOverride && ((planSide === 'BUY' && m5BullBreak) || (planSide === 'SELL' && m5BearBreak)));

    const isLiquidityRunPlay = Boolean(activeRun && activeRun.side === planSide && !isManualOverride);
    const bestPoi = !isLiquidityRunPlay ? findBestPullbackPoi(planSide) : null;

    if (bestPoi && (!isManualOverride ? activePlaybook.id !== 'RANGE_EDGE' : true)) {
      entryZone = bestPoi;
      if (bestPoi.isTapped && isTriggered && Number.isFinite(refPrice)) {
        entryAnchor = isManualOverride ? refPrice : lastM5.c;
        entryType = 'M5_CONFIRMED';
      } else {
        entryAnchor = bestPoi.ce;
        entryType = 'POI_PULLBACK';
      }
    } else if (isTriggered && Number.isFinite(refPrice)) {
      entryAnchor = isManualOverride ? refPrice : lastM5.c;
      entryType = 'M5_CONFIRMED';
    } else {
      entryAnchor = planSide === 'BUY'
        ? (Number.isFinite(m5TriggerHigh) ? m5TriggerHigh : refPrice)
        : (Number.isFinite(m5TriggerLow) ? m5TriggerLow : refPrice);
      entryType = 'M5_TRIGGER';
    }

    if (Number.isFinite(entryAnchor)) {
      slInfo = entryZone
        ? calcPoiStructuralSl(planSide, entryAnchor, entryZone)
        : calcStructuralM5Sl(planSide, entryAnchor);
      tpInfo = calcFreshLiquidityTp(planSide, entryAnchor, slInfo.risk);
      trailing = computeStepTrailingLadder({
        side: planSide,
        entry: entryAnchor,
        sl: slInfo.sl,
        trailMode: mode,
        isRunner: isManualOverride ? (regime === 'EXPANSION' || kz.inKillzone || Boolean(activeSweep || activeRun)) : Boolean(activePlaybook.isRunner),
        swingTp: tpInfo.price
      });
    }

    // Strict, honest multi-TF + Premium/Discount + Session + Liquidity Trap guardrails
    const warnings = [];
    let hasHardConflict = false;

    const opposesH4 = effH4Dir !== 0 && ((planSide === 'BUY' && effH4Dir === -1) || (planSide === 'SELL' && effH4Dir === 1));
    const opposesH1 = h1Dir !== 0 && ((planSide === 'BUY' && h1Dir === -1) || (planSide === 'SELL' && h1Dir === 1));
    const opposesM15 = m15Dir !== 0 && ((planSide === 'BUY' && m15Dir === -1) || (planSide === 'SELL' && m15Dir === 1));
    hasTrendConflict = opposesH4 || opposesH1 || opposesM15;

    if (opposesH4 && opposesH1) {
      warnings.push(`melawan H4/H1 ${dirToLabel(h1Dir)}`);
      hasHardConflict = true;
    } else if (opposesH1) {
      warnings.push(`melawan H1 ${dirToLabel(h1Dir)}`);
      hasHardConflict = true;
    } else if (opposesH4) {
      warnings.push(`melawan H4 ${dirToLabel(effH4Dir)}`);
      hasHardConflict = true;
    }
    if (opposesM15) {
      warnings.push(`melawan M15 ${dirToLabel(m15Dir)}`);
      hasHardConflict = true;
    }

    // Check Premium / Discount strictly at 50% Equilibrium (matching Chart Gold!)
    if (planSide === 'SELL' && rawDrPct < 47.5) {
      warnings.push(`SELL di Zona Diskon (DR ${drPct}% — rawan mantul naik)`);
      hasHardConflict = true;
      hasLocationMismatch = true;
    } else if (planSide === 'BUY' && rawDrPct > 52.5) {
      warnings.push(`BUY di Zona Premium (DR ${drPct}% — rawan banting turun)`);
      hasHardConflict = true;
      hasLocationMismatch = true;
    }

    if (kz.isWeekendClosed) {
      warnings.push('pasar sedang tutup akhir pekan');
      hasHardConflict = true;
    } else if (kz.isRollover) {
      warnings.push('jam pergantian hari (spread lebar)');
      hasHardConflict = true;
    } else if (kz.isTransition) {
      warnings.push('jam transisi sebelum sesi Asia buka (09:00 WITA)');
    } else if (!kz.inKillzone) {
      warnings.push('di luar jam ramai pasar');
    }

    if (isWhipsaw) {
      warnings.push('pasar terlalu acak — tahan entry');
      hasHardConflict = true;
    }
    if (activeRun && activeRun.side !== planSide) {
      warnings.push(`melawan dorongan kuat ${activeRun.side}`);
      hasHardConflict = true;
    }
    if (slInfo.slStatus === 'WIDE') {
      warnings.push(`SL agak lebar (${Math.round(slInfo.risk * 10)}p) — kecilkan lot`);
    }
    if (entryType === 'M5_TRIGGER' && Number.isFinite(entryAnchor)) {
      const opposingPools = planSide === 'BUY' ? freshPools.above : freshPools.below;
      const nearPool = opposingPools.find(p => Math.abs(p.price - entryAnchor) <= 1.5 && p.priority >= 4);
      if (nearPool) {
        warnings.push(`trigger dekat ${nearPool.name} ($${nearPool.price.toFixed(2)}) — rawan sapuan`);
      }
    }

    planWarnings = warnings;
    if (hasTrendConflict) {
      alignmentCategory = 'COUNTER_TREND';
    } else if (hasLocationMismatch) {
      alignmentCategory = 'WAIT_LOCATION';
    } else if (kz.isWeekendClosed) {
      alignmentCategory = 'MARKET_CLOSED';
    } else if (warnings.length) {
      alignmentCategory = 'CAUTION';
    } else {
      alignmentCategory = 'ALIGNED';
    }

    if (warnings.length) {
      alignmentLevel = hasHardConflict ? 'CONFLICT' : 'CAUTION';
      alignmentNote = `⚠ Peringatan: ${warnings.join(' · ')}.`;
    } else if (isManualOverride && alignedSide === planSide) {
      alignmentLevel = 'ALIGNED';
      alignmentNote = `Selaras konteks (H4/H1/M15 ${dirToLabel(h1Dir)} · DR ${drPct}% · ${kz.shortLabel}).`;
    } else if (isManualOverride) {
      alignmentLevel = 'CAUTION';
      alignmentNote = `⚠ Struktur multi-TF belum seragam penuh (DR ${drPct}%) — tunggu konfirmasi M5.`;
    }
  }

  // Plain-Indonesian Verdict & Human Guidance (zero confusing contradictions!)
  let verdictStatusLabel = 'Pantau';
  let verdictTitle = 'Memantau Kondisi Pasar';
  let verdictKicker = 'Sinkron dengan Chart Gold';
  let headlineCue = '';

  const entryZoneRangeTxt = entryZone
    ? `${entryZone.kind} ${entryZone.tf} ($${entryZone.lo.toFixed(2)}–$${entryZone.hi.toFixed(2)})`
    : 'area pantau';
  const trigPriceTxt = Number.isFinite(entryAnchor) ? `$${entryAnchor.toFixed(2)}` : 'area entry';
  const slSimpleTxt = Number.isFinite(slInfo.sl) ? `$${slInfo.sl.toFixed(2)} (${Math.round(slInfo.risk * 10)} pips)` : 'belum tersedia';
  const tpSimpleTxt = Number.isFinite(tpInfo.price) ? `$${tpInfo.price.toFixed(2)} (${tpInfo.label})` : 'mengikuti trailing profit';
  const closedPrefix = kz.isWeekendClosed ? 'Catatan: pasar sedang tutup akhir pekan. ' : '';

  if (isManualOverride && planSide) {
    if (alignmentCategory === 'COUNTER_TREND') {
      verdictStatusLabel = kz.isWeekendClosed ? 'Simulasi (Tutup)' : 'Hati-hati · Lawan Tren';
      verdictTitle = `Simulasi ${planSide} — Melawan Arah Tren Utama`;
      verdictKicker = kz.isWeekendClosed ? 'Bekal pantau pembukaan Senin · Risiko tinggi' : 'Peta cadangan · Tren utama berlawanan';
      const oppositeTrendTxt = planSide === 'SELL' ? 'masih naik' : 'masih turun';
      const reasonPrefix = hasLocationMismatch
        ? (planSide === 'SELL'
          ? `Harga saat ini masih murah (${drPct}%), dan tren utama ${oppositeTrendTxt}.`
          : `Harga saat ini masih mahal (${drPct}%), dan tren utama ${oppositeTrendTxt}.`)
        : `Posisi harga sedang di area ${drPct}%, namun arah tren H4/H1/M15 masih berlawanan dengan ${planSide}.`;
      headlineCue = `${closedPrefix}${reasonPrefix} Skenario ${planSide} hanya opsi cadangan jika harga memberi konfirmasi pembalikan di M5 sekitar ${trigPriceTxt} (SL ${slSimpleTxt}).`;
    } else if (alignmentCategory === 'WAIT_LOCATION') {
      verdictStatusLabel = kz.isWeekendClosed ? 'Simulasi (Tutup)' : 'Searah · Tunggu Harga Ideal';
      verdictTitle = planSide === 'BUY'
        ? `Simulasi BUY — Tren Naik, Tunggu Harga Turun Dulu`
        : `Simulasi SELL — Tren Turun, Tunggu Harga Naik Dulu`;
      verdictKicker = `Arah sudah searah · Posisi harga saat ini ${drPct}% (${planSide === 'BUY' ? 'terlalu tinggi' : 'terlalu rendah'})`;
      const pullAction = planSide === 'BUY'
        ? `Harga sekarang sudah tinggi (${drPct}%), jangan dikejar beli di atas. Tunggu harga turun dulu ke ${entryZone ? `area beli ${entryZoneRangeTxt}` : trigPriceTxt} lalu lihat pantulan M5`
        : `Harga sekarang sudah rendah (${drPct}%), jangan dikejar jual di bawah. Tunggu harga naik dulu ke ${entryZone ? `area jual ${entryZoneRangeTxt}` : trigPriceTxt} lalu lihat penolakan M5`;
      headlineCue = `${closedPrefix}Tren H4, H1, dan M15 memang mendukung ${planSide}. ${pullAction} (Entry ${trigPriceTxt}, SL ${slSimpleTxt}).`;
    } else if (alignmentCategory === 'MARKET_CLOSED') {
      verdictStatusLabel = 'Simulasi (Tutup)';
      verdictTitle = `Rencana ${planSide} — Bekal Pembukaan Senin`;
      verdictKicker = `Pasar tutup akhir pekan · Area ${drPct}%`;
      headlineCue = `Pasar sedang tutup akhir pekan. Jika pembukaan Senin tetap menjaga arah ini, pantau area ${entryZone ? entryZoneRangeTxt : trigPriceTxt} dengan batas SL ${slSimpleTxt} dan target ${tpSimpleTxt}.`;
    } else if (alignmentCategory === 'CAUTION') {
      verdictStatusLabel = 'Simulasi · Waspada';
      verdictTitle = `Rencana ${planSide} — Tunggu Konfirmasi Jelas`;
      verdictKicker = 'Perlu konfirmasi candle M5 sebelum masuk';
      headlineCue = `Pantau titik entry ${trigPriceTxt} (SL ${slSimpleTxt}, target ${tpSimpleTxt}). Pastikan candle M5 menutup meyakinkan terlebih dahulu.`;
    } else {
      verdictStatusLabel = 'Simulasi · Searah';
      verdictTitle = `Rencana ${planSide} — Arah & Lokasi Selaras`;
      verdictKicker = `Tren & area harga (${drPct}%) saling mendukung`;
      headlineCue = `Arah tren, area harga (${drPct}%), dan sesi pasar mendukung ${planSide}. Tunggu sentuhan ${entryZone ? entryZoneRangeTxt : trigPriceTxt} + konfirmasi M5 (SL ${slSimpleTxt}, target ${tpSimpleTxt}).`;
    }
  } else if (activePlaybook.status === 'BLOCKED') {
    verdictStatusLabel = kz.isWeekendClosed ? 'Pasar Tutup' : 'Tahan Entry';
    verdictTitle = activePlaybook.name;
    verdictKicker = kz.isWeekendClosed ? 'Buka kembali Senin pagi WITA' : 'Lindungi modal dari kondisi kurang ideal';
    headlineCue = activePlaybook.detail;
  } else if (activePlaybook.status === 'TRIGGERED' && planSide) {
    verdictStatusLabel = 'Setup Terkonfirmasi';
    verdictTitle = `Peluang ${planSide} Terkonfirmasi M5`;
    verdictKicker = activePlaybook.shortName;
    headlineCue = `Skenario ${activePlaybook.shortName} ${planSide} sudah terkonfirmasi candle M5! Titik entry ${trigPriceTxt}, batas rugi (SL) ${slSimpleTxt}, dan target ${tpSimpleTxt}.`;
  } else if (activePlaybook.status === 'ARMED' && planSide) {
    verdictStatusLabel = 'Siaga di Area';
    verdictTitle = `Harga Masuk Area ${planSide} — Tunggu Konfirmasi M5`;
    verdictKicker = activePlaybook.shortName;
    headlineCue = activeRun
      ? `Harga sedang bergerak cepat searah ${planSide}. Tunggu konfirmasi M5 di ${trigPriceTxt} sebelum masuk (SL ${slSimpleTxt}).`
      : entryType === 'POI_PULLBACK' && entryZone
        ? `Harga masuk ke area ${entryZoneRangeTxt}. Sabar tunggu candle M5 menutup searah ${planSide} di sekitar ${trigPriceTxt} sebelum entry (SL ${slSimpleTxt}).`
        : `Harga sudah berada di lokasi ideal untuk ${planSide}. Tunggu candle M5 menutup menembus ${trigPriceTxt} agar lebih aman.`;
  } else if (regime === 'RANGING') {
    verdictStatusLabel = 'Tahan Dulu';
    verdictTitle = 'Pasar Bergerak Mendatar (Sideways)';
    verdictKicker = `Posisi harga di tengah (${drPct}%) — rawan bolak-balik`;
    headlineCue = `Pasar sedang bolak-balik di tengah area (${drPct}%). Jangan masuk di tengah — tunggu harga sampai ke area jual atas atau area beli bawah dulu.`;
  } else if (!alignedSide) {
    verdictStatusLabel = 'Tahan Dulu';
    verdictTitle = 'Arah Timeframe Besar & Kecil Belum Kompak';
    verdictKicker = `H4 ${dirToLabel(effH4Dir)} · H1 ${dirToLabel(h1Dir)} · M15 ${dirToLabel(m15Dir)}`;
    headlineCue = `Timeframe besar (${dirToLabel(effH4Dir)}/${dirToLabel(h1Dir)}) dan M15 (${dirToLabel(m15Dir)}) masih berlawanan arah. Lebih aman tahan posisi sambil memantau batas atas atau bawah di bawah ini.`;
  } else if (alignedSide && !drAllowsSide(alignedSide)) {
    verdictStatusLabel = 'Tahan Dulu';
    verdictTitle = alignedSide === 'BUY'
      ? `Tren Naik, Tapi Harga Masih Kemahalan (${drPct}%)`
      : `Tren Turun, Tapi Harga Masih Kemurahan (${drPct}%)`;
    verdictKicker = alignedSide === 'BUY'
      ? 'Jangan kejar beli di pucuk — tunggu harga turun dulu'
      : 'Jangan kejar jual di bawah — tunggu harga memantul naik';
    headlineCue = alignedSide === 'BUY'
      ? `Semua timeframe utama (H4, H1, M15) sepakat naik, tetapi posisi harga sekarang masih tinggi (${drPct}%). Sabar tunggu harga turun ke area beli di bawah ini.`
      : `Semua timeframe utama (H4, H1, M15) sepakat turun, tetapi posisi harga sekarang masih rendah (${drPct}%). Sabar tunggu harga naik ke area jual di bawah ini.`;
  } else {
    verdictStatusLabel = 'Pantau';
    verdictTitle = `Tren ${alignedSide === 'BUY' ? 'Naik' : 'Turun'} — Belum Masuk Area Entry`;
    verdictKicker = 'Menunggu harga mendekati area pantau';
    headlineCue = `Arah pasar cenderung ${alignedSide === 'BUY' ? 'naik' : 'turun'}, namun harga belum menyentuh area pantau maupun memberi konfirmasi M5. Tunggu di area bawah/atas yang tertera.`;
  }

  const closePct = drSpan > 0.5 ? (lastM5?.c-drLow)*100/drSpan : NaN;
  const invalidClose = activePlaybook.status === 'TRIGGERED' && (planSide === 'BUY'
    ? closePct > (activePlaybook.id==='RANGE_EDGE'?24:52.5)
    : closePct < (activePlaybook.id==='RANGE_EDGE'?76:47.5));
  const decision = assessMapping({
    h1,h4,m15,m5,nowMs,news:newsStatus,degraded,playbook:activePlaybook,manual:isManualOverride,
    side:planSide,alignment:alignmentLevel,trendConflict:hasTrendConflict,locationConflict:hasLocationMismatch || invalidClose,
    aligned:alignedSide,htfReady:effH4Dir !== 0,entry:entryAnchor,entryType,sl:slInfo.sl,tp:tpInfo.price,
    livePrice:tickPrice,atr5,zone:entryZone,drSpan
  });
  const withheld = !isManualOverride && !decision.confirmed && decision.code !== 'ARMED';
  if (withheld && activePlaybook.status !== 'BLOCKED') {
    activePlaybook = { ...activePlaybook, status:'BLOCKED', detail:decision.reason };
    verdictStatusLabel = ({COUNTER_TREND:'Lawan tren', DATA_INVALID:'Periksa data',
      WAIT_LOCATION:'Tunggu lokasi', WAIT_HTF:'Tunggu struktur', MISSED:'Jangan kejar harga'})[decision.code] || 'Tahan Entry';
    verdictTitle = decision.reason;
    verdictKicker = hasAutoSetup ? decision.scenario : 'Pantau area';
    headlineCue = planWarnings.length ? planWarnings.join(' · ') : 'Pantau area atas dan bawah. Evaluasi lagi saat candle berikutnya ditutup.';
  }
  const levels = [['PDH',effPdh,kl.pdhConsumed],['PDL',effPdl,kl.pdlConsumed],
    ['PWH',effPwh,kl.pwhConsumed],['PWL',effPwl,kl.pwlConsumed],
    ['Asia High',effAsiaHigh,kl.asiaHighConsumed],['Asia Low',effAsiaLow,kl.asiaLowConsumed]]
    .filter(([,price])=>Number.isFinite(price)).map(([name,price,used])=>({
      name, price, status:liquidityEvent?.levelName === name && ['RUN','SWEEP'].includes(liquidityEvent.kind)
        ? (liquidityEvent.kind === 'RUN' ? 'Broken':'Swept') : used ? 'Consumed':'Fresh'
    }));
  return {
    version: ADAPTIVE_ENGINE_VERSION, decision, levels, lastM15: m15.at(-1),
    trailMode: mode,
    controlMode,
    zoneSource,
    killzone: kz,
    regime: {
      code: regime,
      label: regime === 'EXPANSION' ? 'Tren Kuat'
        : regime === 'BALANCED' ? 'Tren Sehat'
        : regime === 'RANGING' ? 'Sideways (Mendatar)'
        : 'Kondisi Liar',
      er15,
      atrPct15,
      atr15,
      atr5,
      drPos: Number(drPos.toFixed(2)),
      drPct,
      drZone,
      drSource,
      drLow: Number.isFinite(drLow) ? Number(drLow.toFixed(2)) : NaN,
      drHigh: Number.isFinite(drHigh) ? Number(drHigh.toFixed(2)) : NaN,
      drEq,
      isWhipsaw
    },
    structure: {
      h4: { dir: effH4Dir, label: dirToLabel(effH4Dir), bars: h4.length },
      h1: { dir: h1Dir, label: dirToLabel(h1Dir) },
      m15: { dir: m15Dir, label: dirToLabel(m15Dir) },
      m5: { dir: m5Dir, label: dirToLabel(m5Dir), triggerHigh: m5TriggerHigh, triggerLow: m5TriggerLow, bullBreak: m5BullBreak, bearBreak: m5BearBreak },
      alignedDir,
      alignedSide
    },
    activePlaybook,
    playbooks: playbookStates,
    reviewedPlaybooks: playbookStates.map(p=>['TRIGGERED','ARMED'].includes(p.status) &&
      (p.id!==activePlaybook.id || activePlaybook.status==='BLOCKED' || isManualOverride)
      ? {...p,status:'STANDBY',detail:decision.reason} : p),
    htfRadar: {
      status: htfWatchStatus,
      zone: tappedHtfZone
    },
    activeSweep,
    activeRun,
    liquidityEvent,
    watchZones,
    freshPools: {
      above: freshPools.above.slice(0, 5),
      below: freshPools.below.slice(0, 5)
    },
    executionPlan: {
      hasSetup, actionable: decision.confirmed,
      mode: controlMode,
      side: planSide,
      status: isManualOverride ? 'MANUAL' : activePlaybook.status,
      entryType,
      entryZone,
      entry: Number.isFinite(entryAnchor) ? Number(entryAnchor.toFixed(2)) : NaN,
      sl: slInfo.sl,
      slAnchorLabel: slInfo.anchorLabel,
      riskUsd: slInfo.risk,
      riskPips: Number.isFinite(slInfo.risk) ? Math.round(slInfo.risk * 10) : NaN,
      slStatus: slInfo.slStatus,
      isRunner: isManualOverride ? (regime === 'EXPANSION' || kz.inKillzone || Boolean(activeSweep || activeRun)) : Boolean(activePlaybook.isRunner),
      swingTp: tpInfo.price,
      swingTpLabel: tpInfo.label,
      swingTpRr: tpInfo.rr,
      runnerDol: tpInfo.runnerDol,
      maxRunnerPrice: trailing.maxRunnerPrice,
      triggerHigh: m5TriggerHigh,
      triggerLow: m5TriggerLow,
      alignmentLevel,
      alignmentCategory,
      hasTrendConflict,
      hasLocationMismatch,
      warnings: planWarnings,
      alignmentNote,
      trailing
    },
    verdictStatusLabel,
    verdictTitle,
    verdictKicker,
    headlineCue
  };
}

/**
 * Causal Adaptive Multi-Playbook Backfill on recent closed M5 + M15 + H1 candles
 * (reuses live selection and risk policy).
 */
export function backfillAdaptivePlaybookTrades({
  h1Candles = [],
  m15Candles = [],
  m5Candles = [],
  trailMode = ADAPTIVE_TRAIL_MODES.R_STEP,
  nowMs = Date.now(), daily = [], newsAt = null, indicatorsAt = null, commission = 0,
  spreadSlip = 0.35
} = {}) {
  const mode = normalizeTrailMode(trailMode);
  const historyBars = (rows,periodSec) => normalizeBars(rows,{periodSec,nowMs,closedOnly:true});
  const h1 = historyBars(h1Candles,3600);
  const m15 = historyBars(m15Candles,900);
  const m5 = historyBars(m5Candles,300);
  const trades = [];
  let i15 = 0, ih = 0, busyUntilIdx = -1;
  for (let i=19; i<m5.length; i++) {
    if (i <= busyUntilIdx) continue;
    const bar = m5[i], closeT = bar.t + 300;
    while (ih < h1.length && h1[ih].t + 3600 <= closeT) ih++;
    while (i15 < m15.length && m15[i15].t + 900 <= closeT) i15++;
    if (ih < 48 || i15 < 22) continue;
    const inputs = {
      h1Candles:h1.slice(Math.max(0,ih-168),ih),
      m15Candles:m15.slice(Math.max(0,i15-160),i15),
      m5Candles:m5.slice(Math.max(0,i-159),i+1),
      livePrice:bar.c, nowMs:closeT*1000, trailMode:mode, daily:daily.filter(day=>day.close_time<=closeT),
      newsStatus:newsAt ? newsAt(closeT) : 'REPLAY'
    };
    const state = analyzeAdaptivePlaybook({...inputs,...indicatorsAt?.(inputs)});
    if (!state.decision.confirmed) continue;
    const kz = state.killzone, playbook = state.activePlaybook.id, regime = state.regime.code;
    const {side,sl:rawSl,isRunner,swingTp:hardTp,trailing} = state.executionPlan;
    const isBuy = side === 'BUY';
    const effEntry = bar.c + (isBuy ? 1 : -1)*spreadSlip/2;
    const risk = isBuy ? effEntry-rawSl : rawSl-effEntry;
    if (risk <= 0 || (isBuy ? hardTp-effEntry : effEntry-hardTp) <= 0) continue;
    let curSl = rawSl;
    let peakFav = 0;
    const maxIdx = Math.min(m5.length - 1, i + 12 * 16);
    let exitPrice = effEntry;
    let exitIdx = maxIdx;
    let exitReason = 'OPEN';

    for (let j = i + 1; j <= maxIdx; j += 1) {
      const fb = m5[j];
      const slHit = isBuy ? (fb.l <= curSl + spreadSlip * 0.5) : (fb.h >= curSl - spreadSlip * 0.5);
      if (slHit) {
        exitPrice = isBuy ? Math.min(curSl, fb.o-spreadSlip/2) : Math.max(curSl, fb.o+spreadSlip/2);
        exitIdx = j;
        exitReason = curSl === rawSl ? 'SL' : (Math.abs(curSl - effEntry) < 0.05 ? 'BEP' : 'TRAIL_WIN');
        break;
      }
      const tpHit = isBuy ? (fb.h >= hardTp + spreadSlip * 0.5) : (fb.l <= hardTp - spreadSlip * 0.5);
      if (tpHit) {
        exitPrice = hardTp;
        exitIdx = j;
        exitReason = 'TP';
        break;
      }
      const barFav = isBuy ? (fb.h - effEntry - spreadSlip * 0.5) : (effEntry - fb.l - spreadSlip * 0.5);
      if (barFav > peakFav) {
        peakFav = barFav;
        for (const step of trailing.steps) {
          if (peakFav >= step.triggerUsd) curSl = isBuy ? Math.max(curSl,step.lockPrice) : Math.min(curSl,step.lockPrice);
        }
      }
      if (j === maxIdx) {
        exitPrice = isBuy ? (fb.c - spreadSlip * 0.5) : (fb.c + spreadSlip * 0.5);
        exitIdx = j;
        exitReason = j === m5.length - 1 ? 'OPEN' : 'TIME';
      }
    }

    busyUntilIdx = exitIdx;
    const pnlR = Number(((((isBuy ? (exitPrice - effEntry) : (effEntry - exitPrice)) - commission) / risk)).toFixed(2));
    trades.push({
      id: `adp-${bar.t}-${side}-${playbook}`,
      t: closeT * 1000,
      exitT: (m5[exitIdx].t + 300) * 1000,
      side,
      playbook,
      playbookName: ADAPTIVE_PLAYBOOK_META[playbook]?.shortName || playbook,
      tier: ADAPTIVE_PLAYBOOK_META[playbook]?.tier || 'TIER A',
      killzone: kz.shortLabel,
      regime,
      isRunner,
      entry: Number(effEntry.toFixed(2)),
      sl: Number(rawSl.toFixed(2)),
      exitPrice: Number(exitPrice.toFixed(2)),
      riskUsd: Number(risk.toFixed(2)),
      pnlR,
      peakR: Number((peakFav / risk).toFixed(2)),
      exitReason
    });
  }

  // Summarize closed trades
  const closed = trades.filter(t => t.exitReason !== 'OPEN');
  let netR = 0, grossW = 0, grossL = 0, wins = 0, losses = 0, beps = 0;
  const byPlaybook = {};
  for (const t of closed) {
    netR += t.pnlR;
    if (t.pnlR > 0.05) { wins += 1; grossW += t.pnlR; }
    else if (t.pnlR < -0.05) { losses += 1; grossL += Math.abs(t.pnlR); }
    else beps += 1;
    if (!byPlaybook[t.playbook]) byPlaybook[t.playbook] = { n: 0, wins: 0, netR: 0 };
    const row = byPlaybook[t.playbook];
    row.n += 1;
    const net = row.netR + t.pnlR;
    row.peak = Math.max(row.peak || 0, net);
    row.maxDD = Math.max(row.maxDD || 0, row.peak - net);
    row.expectancy = net / row.n;
    if (t.pnlR > 0.05) byPlaybook[t.playbook].wins += 1;
    byPlaybook[t.playbook].netR = Number((byPlaybook[t.playbook].netR + t.pnlR).toFixed(2));
  }

  return {
    trades: trades.reverse(), // newest first for UI
    summary: {
      total: closed.length,
      open: trades.length - closed.length,
      wins,
      losses,
      beps,
      wr: closed.length ? Number(((wins / closed.length) * 100).toFixed(1)) : 0,
      netR: Number(netR.toFixed(2)),
      pf: grossL > 0 ? Number((grossW / grossL).toFixed(2)) : (grossW > 0 ? Infinity : 0)
    },
    byPlaybook,
    trailMode: mode
  };
}

/**
 * Evaluates Adaptive Multi-Playbook state transitions and Step-Trailing SL milestones
 * for top-of-screen phone notifications (WebView + Android NotificationGate).
 */
export function evaluateAdaptiveNotificationEvents({
  state,
  activeSetup = null,
  livePrice = NaN,
  nowMs = Date.now()
} = {}) {
  const alerts = [];
  let nextActiveSetup = activeSetup ? { ...activeSetup } : null;

  if (!state || !state.activePlaybook) {
    return { alerts, nextActiveSetup };
  }

  const refPrice = Number.isFinite(Number(livePrice)) && Number(livePrice) > 0
    ? Number(livePrice)
    : Number(state.executionPlan?.entry);

  // 1. Evaluate Step-Trailing SL Milestones & SL Hit for any active triggered setup (< 12h old)
  if (nextActiveSetup && Number.isFinite(refPrice) && refPrice > 0) {
    const ageMs = nowMs - (Number(nextActiveSetup.triggeredAt) || nowMs);
    if (ageMs > 12 * 3600 * 1000) {
      nextActiveSetup = null;
    } else {
      const isBuy = nextActiveSetup.side === 'BUY';
      const hitSl = Number.isFinite(nextActiveSetup.sl)
        && ((isBuy && refPrice <= nextActiveSetup.sl) || (!isBuy && refPrice >= nextActiveSetup.sl));
      const hitLock1 = Number.isFinite(nextActiveSetup.lock1Price)
        && ((isBuy && refPrice >= nextActiveSetup.lock1Price) || (!isBuy && refPrice <= nextActiveSetup.lock1Price));
      const hitBep = Number.isFinite(nextActiveSetup.bepPrice)
        && ((isBuy && refPrice >= nextActiveSetup.bepPrice) || (!isBuy && refPrice <= nextActiveSetup.bepPrice));

      if (hitSl) {
        if (!nextActiveSetup.slHit && !nextActiveSetup.bepHit && !nextActiveSetup.lock1Hit) {
          alerts.push({
            type: 'ADAPTIVE_SL',
            poiId: `adp_${nextActiveSetup.id}`,
            title: `🛡️ SL Ketat Tersentuh · ${nextActiveSetup.playbookName} ${nextActiveSetup.side}`,
            body: `Batas SL Swing M5 $${Number(nextActiveSetup.sl).toFixed(2)} tersentuh (-${nextActiveSetup.riskPips}p). Disiplin risiko terjaga.`,
            sound: 'default'
          });
        }
        nextActiveSetup = null;
      } else if (hitLock1 && !nextActiveSetup.lock1Hit) {
        nextActiveSetup.bepHit = true;
        nextActiveSetup.lock1Hit = true;
        const lockLabel = nextActiveSetup.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? '+150p Lock +50p' : '+2.2R Lock +1.0R';
        alerts.push({
          type: 'ADAPTIVE_LOCK',
          poiId: `adp_${nextActiveSetup.id}`,
          title: `🔒 ${lockLabel} · ${nextActiveSetup.playbookName} ${nextActiveSetup.side}`,
          body: `Harga sentuh $${Number(nextActiveSetup.lock1Price).toFixed(2)}. Geser SL kunci profit ke $${Number(nextActiveSetup.lock1Sl).toFixed(2)}!`,
          sound: 'gold'
        });
      } else if (hitBep && !nextActiveSetup.bepHit) {
        nextActiveSetup.bepHit = true;
        const bepLabel = nextActiveSetup.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? '+80p BEP' : '+1.2R BEP';
        alerts.push({
          type: 'ADAPTIVE_BEP',
          poiId: `adp_${nextActiveSetup.id}`,
          title: `🛡️ ${bepLabel} Tercapai · ${nextActiveSetup.playbookName} ${nextActiveSetup.side}`,
          body: `Harga sentuh $${Number(nextActiveSetup.bepPrice).toFixed(2)}. Geser SL ke Entry $${Number(nextActiveSetup.entry).toFixed(2)} (Bebas Risiko).`,
          sound: 'gold'
        });
      }
    }
  }

  const pb = state.activePlaybook;
  const plan = state.executionPlan || {};
  if (state.decision && (state.decision.code === 'MANUAL' || nowMs > state.decision.expiresAt ||
      (pb.status === 'TRIGGERED' && !state.decision.confirmed) ||
      (pb.status === 'ARMED' && state.decision.code !== 'ARMED'))) return {alerts,nextActiveSetup};
  const sideIcon = plan.side === 'SELL' ? '🔴' : '🟢';
  const isFixed = state.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD;
  const steps = Array.isArray(plan.trailing?.steps) ? plan.trailing.steps : [];
  const bepStep = steps[0] || null;
  const lockStep = steps[1] || null;

  // 2. Evaluate Primary Adaptive Playbook Event
  if (pb.status === 'BLOCKED' && pb.id === 'WHIPSAW_SHIELD' && state.killzone?.inKillzone) {
    const bucket = Math.floor(nowMs / (30 * 60 * 1000));
    alerts.push({
      type: 'ADAPTIVE_WHIPSAW',
      poiId: `adp_whipsaw_${bucket}`,
      title: '🛡️ Perisai Whipsaw Aktif · Tahan Entry',
      body: String(pb.detail || 'Volatilitas acak ekstrem. Tahan entry sampai struktur arah jelas.'),
      sound: 'default'
    });
  } else if (pb.status === 'TRIGGERED' && plan.side && Number.isFinite(plan.entry) && Number.isFinite(plan.sl)) {
    const setupId = state.decision?.id || `${pb.id}_${plan.side}_${plan.entry.toFixed(1)}_${plan.sl.toFixed(1)}`;
    const bepText = bepStep
      ? `BEP ${isFixed ? `+${bepStep.triggerPips}p` : `+${bepStep.triggerR}R`} $${bepStep.triggerPrice.toFixed(2)}`
      : (isFixed ? 'BEP +80p' : 'BEP +1.2R');
    const targetText = Number.isFinite(plan.swingTp) ? 'Likuiditas $' + plan.swingTp.toFixed(2) : 'Target belum tersedia';
    if (!nextActiveSetup || nextActiveSetup.id !== setupId) {
      nextActiveSetup = {
        id: setupId,
        playbookId: pb.id,
        playbookName: pb.shortName || pb.name,
        side: plan.side,
        entry: plan.entry,
        sl: plan.sl,
        riskUsd: plan.riskUsd,
        riskPips: plan.riskPips,
        isRunner: Boolean(pb.isRunner),
        swingTp: plan.swingTp,
        trailMode: state.trailMode,
        bepPrice: bepStep ? bepStep.triggerPrice : NaN,
        lock1Price: lockStep ? lockStep.triggerPrice : NaN,
        lock1Sl: lockStep ? lockStep.lockPrice : NaN,
        bepHit: false,
        lock1Hit: false,
        slHit: false,
        triggeredAt: nowMs
      };
      alerts.push({
        type: 'ADAPTIVE_TRIGGERED',
        poiId: `adp_${setupId}`,
        title: `⚡ ${sideIcon} ${pb.shortName || pb.name} · Terkonfirmasi M5 (${plan.side})`,
        body: `Entry $${plan.entry.toFixed(2)} | SL Ketat $${plan.sl.toFixed(2)} ($${Number(plan.riskUsd || 0).toFixed(2)}/${plan.riskPips}p) | ${bepText} | ${targetText}`,
        sound: 'gold'
      });
    }
  } else if (pb.status === 'ARMED' && plan.side && Number.isFinite(plan.entry) && Number.isFinite(plan.sl)) {
    const armedId = `${pb.id}_${plan.side}_${plan.entry.toFixed(1)}`;
    alerts.push({
      type: 'ADAPTIVE_ARMED',
      poiId: `adp_${armedId}`,
      title: `👀 ${sideIcon} ${pb.shortName || pb.name} · Siaga di Lokasi (${plan.side})`,
      body: `${pb.detail} · Zoom in M5, tunggu close M5 tembus $${plan.entry.toFixed(2)} (SL Ketat $${plan.sl.toFixed(2)}).`,
      sound: 'gold'
    });
  }

  return { alerts, nextActiveSetup };
}

