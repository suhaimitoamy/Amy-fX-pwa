/* ============================================================
   AMY FX PRO — HISTORICAL PATTERN RECOGNITION ENGINE (v1.0)
   Pure numeric & structural similarity + statistical evidence
   Zero DOM dependencies · Safe in Browser & Node test runner
   ============================================================ */

export const PATTERN_ENGINE_VERSION = 'v1.0';
export const PATTERN_WINDOW_BARS = 20;
export const DEFAULT_MIN_SAMPLE_SIZE = 15;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function toNum(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function normalizeCandle(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    const o = Number(raw[0]);
    const h = Number(raw[1]);
    const l = Number(raw[2]);
    const c = Number(raw[3]);
    if (![o, h, l, c].every(Number.isFinite)) return null;
    return { t: Number(raw[4] || 0), o, h, l, c };
  }
  const o = Number(raw.open ?? raw.o);
  const h = Number(raw.high ?? raw.h);
  const l = Number(raw.low ?? raw.l);
  const c = Number(raw.close ?? raw.c);
  if (![o, h, l, c].every(Number.isFinite)) return null;
  const rawT = raw.time ?? raw.t ?? raw.ts ?? 0;
  let t = Number(rawT);
  if (t > 1e12) t = Math.floor(t / 1000);
  return { t: Number.isFinite(t) ? t : 0, o, h, l, c };
}

export function normalizeBiasDir(bias) {
  if (bias === 1 || bias === -1 || bias === 0) return bias;
  const s = String(bias ?? '').toUpperCase();
  if (/BULL|NAIK|BUY/.test(s)) return 1;
  if (/BEAR|TURUN|SELL/.test(s)) return -1;
  return 0;
}

export function classifySessionFromTs(tsSec) {
  const ms = Number(tsSec) > 1e12 ? Number(tsSec) : Number(tsSec) * 1000;
  if (!Number.isFinite(ms) || ms <= 0) return 'NY';
  try {
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      hour12: false
    }).format(new Date(ms));
    const wh = Number(hourStr);
    if (wh >= 6 && wh <= 13) return 'ASIA';
    if (wh >= 14 && wh <= 19) return 'LONDON';
    return 'NY';
  } catch (_) {
    return 'NY';
  }
}

export function computeAtrFromBars(bars, period = 14) {
  if (!Array.isArray(bars) || !bars.length) return 1.0;
  const n = bars.length;
  const start = Math.max(1, n - period);
  let sum = 0;
  let cnt = 0;
  for (let i = start; i < n; i++) {
    const cur = bars[i];
    const prev = bars[i - 1];
    const tr = Math.max(
      cur.h - cur.l,
      Math.abs(cur.h - prev.c),
      Math.abs(cur.l - prev.c)
    );
    if (Number.isFinite(tr)) {
      sum += tr;
      cnt += 1;
    }
  }
  if (cnt === 0) return Math.max(0.25, bars[n - 1].h - bars[n - 1].l);
  return Math.max(0.25, sum / cnt);
}

function buildFeatureVectors(bars, atrInput) {
  const n = bars.length;
  const atr = Number.isFinite(atrInput) && atrInput > 0 ? atrInput : computeAtrFromBars(bars, 14);
  const closes = bars.map(b => b.c);
  const meanC = closes.reduce((a, b) => a + b, 0) / n;
  const varC = closes.reduce((a, c) => a + (c - meanC) * (c - meanC), 0) / n;
  const stdC = Math.sqrt(varC);
  const scale = Math.max(atr * 1.5, stdC, 0.5);

  const zClose = closes.map(c => (c - meanC) / scale);
  const candleVec = bars.map(b => clamp((b.c - b.o) / atr, -3, 3));
  const wickVec = bars.map(b => {
    const bodyHi = Math.max(b.o, b.c);
    const bodyLo = Math.min(b.o, b.c);
    const upWick = Math.max(0, b.h - bodyHi);
    const dnWick = Math.max(0, bodyLo - b.l);
    return clamp((upWick - dnWick) / atr, -2.5, 2.5);
  });

  const net = Math.abs(bars[n - 1].c - bars[0].o);
  let path = 0;
  for (let i = 1; i < n; i++) path += Math.abs(bars[i].c - bars[i - 1].c);
  const er = path > 1e-6 ? clamp(net / path, 0, 1) : 0;

  const netMoveAtr = (bars[n - 1].c - bars[0].o) / atr;
  const md = netMoveAtr > 0.6 ? 1 : (netMoveAtr < -0.6 ? -1 : 0);

  return { atr, zClose, candleVec, wickVec, er, netMoveAtr, md };
}

export function extractWindowFeatures(rawCandles, context = {}) {
  const cleaned = (Array.isArray(rawCandles) ? rawCandles : [])
    .map(normalizeCandle)
    .filter(Boolean);
  if (cleaned.length < 10) {
    return null;
  }
  const win = cleaned.slice(-PATTERN_WINDOW_BARS);
  const atr = computeAtrFromBars(cleaned.slice(-Math.max(PATTERN_WINDOW_BARS, 24)), 14);
  const vecs = buildFeatureVectors(win, atr);

  let drPct = Number(context.drPct);
  if (!Number.isFinite(drPct)) {
    const look = cleaned.slice(-48);
    const hi = Math.max(...look.map(b => b.h));
    const lo = Math.min(...look.map(b => b.l));
    const span = hi - lo;
    drPct = span > 0.1 ? clamp(Math.round(((win[win.length - 1].c - lo) / span) * 100), 0, 100) : 50;
  } else {
    drPct = clamp(Math.round(drPct), 0, 100);
  }

  const lastBar = win[win.length - 1];
  const session = context.session
    ? String(context.session).toUpperCase()
    : classifySessionFromTs(lastBar.t);

  return {
    windowBars: win,
    atr: Number(vecs.atr.toFixed(2)),
    zClose: vecs.zClose,
    candleVec: vecs.candleVec,
    wickVec: vecs.wickVec,
    er: Number(vecs.er.toFixed(2)),
    netMoveAtr: Number(vecs.netMoveAtr.toFixed(2)),
    md: vecs.md,
    h1Bias: normalizeBiasDir(context.h1Bias),
    drPct,
    session,
    lastClose: Number(lastBar.c.toFixed(2)),
    lastTime: lastBar.t
  };
}

function cosineSimilarity(a, b) {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < len; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  if (denom <= 1e-8) return 0;
  return clamp(dot / denom, -1, 1);
}

function getCandidateFeatures(rec) {
  if (rec && rec._cachedFeat) return rec._cachedFeat;
  if (!rec || !Array.isArray(rec.pb) || rec.pb.length < 10) return null;
  const bars = rec.pb.map(p => ({ t: 0, o: Number(p[0]), h: Number(p[1]), l: Number(p[2]), c: Number(p[3]) }));
  const vecs = buildFeatureVectors(bars, Number(rec.atr) || 1.0);
  if (typeof rec === 'object') {
    Object.defineProperty(rec, '_cachedFeat', {
      value: vecs,
      enumerable: false,
      configurable: true
    });
  }
  return vecs;
}

export function computePatternSimilarity(queryFeat, candidate) {
  if (!queryFeat || !candidate) return { score: 0, shapeSim: 0, candleSim: 0, contextBonus: 0 };
  const candFeat = getCandidateFeatures(candidate);
  if (!candFeat) return { score: 0, shapeSim: 0, candleSim: 0, contextBonus: 0 };

  const zCos = cosineSimilarity(queryFeat.zClose, candFeat.zClose);
  // Resample-safe L1 distance penalty so flat scale differences don't inflate noisy mirrors
  const len = Math.min(queryFeat.zClose.length, candFeat.zClose.length);
  let absErr = 0;
  for (let i = 0; i < len; i++) absErr += Math.abs(queryFeat.zClose[i] - candFeat.zClose[i]);
  const l1Sim = clamp(1 - (absErr / Math.max(1, len)) / 2.2, 0, 1);
  const shapeSim = clamp(((zCos + 1) * 0.5) * 0.65 + l1Sim * 0.35, 0, 1);

  const cCos = cosineSimilarity(queryFeat.candleVec, candFeat.candleVec);
  const candleSim = clamp((cCos + 1) * 0.5, 0, 1);

  const wCos = cosineSimilarity(queryFeat.wickVec, candFeat.wickVec);
  const wickSim = clamp((wCos + 1) * 0.5, 0, 1);

  const erSim = clamp(1 - Math.abs(queryFeat.er - toNum(candidate.er, candFeat.er)), 0, 1);
  const drSim = clamp(1 - Math.abs(queryFeat.drPct - toNum(candidate.dr, 50)) / 100, 0, 1);
  const h1Match = queryFeat.h1Bias === 0 || candidate.h1 === queryFeat.h1Bias ? 1 : (candidate.h1 === 0 ? 0.5 : 0.15);
  const sesMatch = candidate.ses === queryFeat.session ? 1 : 0.45;
  const contextBonus = erSim * 0.3 + drSim * 0.3 + h1Match * 0.25 + sesMatch * 0.15;

  const rawScore = (shapeSim * 0.56 + candleSim * 0.24 + wickSim * 0.08 + contextBonus * 0.12) * 100;
  return {
    score: Number(clamp(rawScore, 0, 99.9).toFixed(1)),
    shapeSim: Number((shapeSim * 100).toFixed(1)),
    candleSim: Number((candleSim * 100).toFixed(1)),
    contextBonus: Number((contextBonus * 100).toFixed(1))
  };
}

export function horizonToKey(horizon) {
  const h = String(horizon || '15m').toLowerCase();
  if (h.includes('60') || h.includes('1h')) return 'o60';
  if (h.includes('30')) return 'o30';
  return 'o15';
}

export function findMatchingHistoricalPatterns({
  candles,
  libraryPatterns = [],
  tf = 'M15',
  horizon = '15m',
  filterMode = 'CONTEXT',
  context = {},
  minSimilarity = 62,
  maxMatches = 60
} = {}) {
  const queryFeat = extractWindowFeatures(candles, context);
  if (!queryFeat) {
    return {
      queryFeat: null,
      matches: [],
      candidateCount: 0,
      filterMode,
      tf: String(tf || 'M15').toUpperCase(),
      horizon
    };
  }

  const targetTf = String(tf || 'M15').toUpperCase() === 'M5' ? 'M5' : 'M15';
  const mode = String(filterMode || 'CONTEXT').toUpperCase() === 'ALL' ? 'ALL' : 'CONTEXT';
  const outKey = horizonToKey(horizon);

  const pool = (Array.isArray(libraryPatterns) ? libraryPatterns : []).filter(p => {
    if (!p || p.tf !== targetTf || !Array.isArray(p[outKey])) return false;
    if (mode === 'CONTEXT') {
      if (queryFeat.h1Bias !== 0 && p.h1 !== queryFeat.h1Bias) return false;
      if (p.ses !== queryFeat.session) return false;
      if (Math.abs(toNum(p.dr, 50) - queryFeat.drPct) > 32) return false;
    }
    return true;
  });

  const scored = [];
  for (const p of pool) {
    const sim = computePatternSimilarity(queryFeat, p);
    if (sim.score >= minSimilarity) {
      scored.push({
        pattern: p,
        similarity: sim.score,
        shapeSim: sim.shapeSim,
        candleSim: sim.candleSim,
        outcome: p[outKey] // [dir, retAtr, mfeUpAtr, maeDnAtr]
      });
    }
  }

  scored.sort((a, b) => b.similarity - a.similarity);

  // Deduplicate by trading day so overlapping intraday bars from the same afternoon do not inflate N
  const usedDays = new Set();
  const deduped = [];
  for (const item of scored) {
    const dayKey = item.pattern.day || String(item.pattern.wita || '').slice(0, 10) || item.pattern.id;
    if (usedDays.has(dayKey)) continue;
    usedDays.add(dayKey);
    deduped.push(item);
    if (deduped.length >= maxMatches) break;
  }

  return {
    queryFeat,
    matches: deduped,
    candidateCount: pool.length,
    filterMode: mode,
    tf: targetTf,
    horizon,
    outKey
  };
}

function median(nums) {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function computeFailureDrivers(matches, dominantSide) {
  if (!Array.isArray(matches) || matches.length < 4 || dominantSide === 'MIXED') {
    return [
      'Kondisi belum menunjukkan dominasi kuat; sinyal berbalik mudah terjadi di tengah equilibrium (DR 40%–60%) atau menjelang rilis berita USD.'
    ];
  }

  const oppDir = dominantSide === 'UP' ? -1 : 1;
  const minority = matches.filter(m => m.outcome[0] === oppDir);
  if (!minority.length) {
    return ['Semua pola cocok bergerak searah, tetap awasi pembatalan jika struktur H1 berbalik atau likuiditas ekstrem tersapu.'];
  }

  const drivers = [];
  const totalMin = minority.length;

  const counterH1Min = minority.filter(m => {
    const p = m.pattern;
    return dominantSide === 'UP' ? p.h1 === -1 : p.h1 === 1;
  }).length;
  if (counterH1Min / totalMin >= 0.35) {
    drivers.push(
      `${counterH1Min} dari ${totalMin} pola yang berbalik ${dominantSide === 'UP' ? 'turun' : 'naik'} terjadi saat melawan arah tren H1.`
    );
  }

  const extremeDrMin = minority.filter(m => {
    const dr = toNum(m.pattern.dr, 50);
    return dominantSide === 'UP' ? dr >= 68 : dr <= 32;
  }).length;
  if (extremeDrMin / totalMin >= 0.35) {
    drivers.push(
      dominantSide === 'UP'
        ? `${extremeDrMin} dari ${totalMin} kasus gagal naik terjadi ketika harga sudah berada di zona Premium (DR ≥ 68%).`
        : `${extremeDrMin} dari ${totalMin} kasus gagal turun terjadi ketika harga sudah berada di zona Diskon (DR ≤ 32%).`
    );
  }

  const chopErMin = minority.filter(m => toNum(m.pattern.er, 0.5) < 0.25).length;
  if (chopErMin / totalMin >= 0.4) {
    drivers.push(
      `${chopErMin} dari ${totalMin} pola gagal terjadi pada struktur choppy (Efficiency Ratio < 0.25) dengan tarik-ulur likuiditas dua arah.`
    );
  }

  if (!drivers.length) {
    drivers.push(
      dominantSide === 'UP'
        ? `${totalMin} pola berbalik turun dipicu kegagalan mempertahankan higher low dan penolakan kuat di level supply intraday.`
        : `${totalMin} pola berbalik naik dipicu pantulan tajam setelah sapuan likuiditas bawah (sweep SSL) dan perubahan momentum cepat.`
    );
  }

  return drivers.slice(0, 3);
}

export function computePatternEvidenceSummary({
  matches = [],
  horizon = '15m',
  currentAtr = 4.0,
  minSampleSize = DEFAULT_MIN_SAMPLE_SIZE
} = {}) {
  const total = matches.length;
  let upCount = 0;
  let downCount = 0;
  let flatCount = 0;
  const rets = [];
  const ups = [];
  const dns = [];
  const sims = [];

  for (const m of matches) {
    const [dir, retAtr, upAtr, dnAtr] = m.outcome || [0, 0, 0, 0];
    if (dir === 1) upCount += 1;
    else if (dir === -1) downCount += 1;
    else flatCount += 1;
    rets.push(toNum(retAtr, 0));
    ups.push(toNum(upAtr, 0));
    dns.push(toNum(dnAtr, 0));
    sims.push(toNum(m.similarity, 0));
  }

  const upPct = total > 0 ? Number(((upCount / total) * 100).toFixed(1)) : 0;
  const downPct = total > 0 ? Number(((downCount / total) * 100).toFixed(1)) : 0;
  const flatPct = total > 0 ? Number(((flatCount / total) * 100).toFixed(1)) : 0;
  const avgSimilarity = total > 0 ? Number((sims.reduce((a, b) => a + b, 0) / total).toFixed(1)) : 0;

  let dominantSide = 'MIXED';
  if (total > 0) {
    if (upCount > downCount && upPct >= 55) dominantSide = 'UP';
    else if (downCount > upCount && downPct >= 55) dominantSide = 'DOWN';
  }

  const lowSample = total < minSampleSize;
  const isConclusive = !lowSample && Math.max(upPct, downPct) >= 62;
  const verdictKind = lowSample
    ? 'LOW_SAMPLE'
    : (isConclusive ? (dominantSide === 'UP' ? 'TEND_UP' : 'TEND_DOWN') : 'MIXED');

  const atr = Number.isFinite(currentAtr) && currentAtr > 0 ? currentAtr : 4.0;
  const medRetAtr = Number(median(rets).toFixed(2));
  const avgRetAtr = total > 0 ? Number((rets.reduce((a, b) => a + b, 0) / total).toFixed(2)) : 0;
  const medMfeUpAtr = Number(median(ups).toFixed(2));
  const medMaeDnAtr = Number(median(dns).toFixed(2));

  return {
    horizon,
    minSampleSize,
    total,
    upCount,
    downCount,
    flatCount,
    upPct,
    downPct,
    flatPct,
    avgSimilarity,
    dominantSide,
    lowSample,
    isConclusive,
    verdictKind,
    medianRetAtr: medRetAtr,
    avgRetAtr,
    medianRetUsd: Number((medRetAtr * atr).toFixed(2)),
    medianMfeUpAtr: medMfeUpAtr,
    medianMaeDnAtr: medMaeDnAtr,
    medianMfeUpUsd: Number((medMfeUpAtr * atr).toFixed(2)),
    medianMaeDnUsd: Number((medMaeDnAtr * atr).toFixed(2)),
    invalidationDrivers: computeFailureDrivers(matches, dominantSide)
  };
}

export function buildDeterministicPatternBrief({
  summary,
  queryFeat,
  tf = 'M15',
  horizon = '15m',
  filterMode = 'CONTEXT'
} = {}) {
  const s = summary || computePatternEvidenceSummary({ matches: [], horizon });
  const hLabel = horizon === '60m' ? '60 menit' : (horizon === '30m' ? '30 menit' : '15 menit');
  const filterNote = filterMode === 'ALL' ? 'semua sesi & bias (lintas kondisi)' : 'konteks sesi, H1, dan Dealing Range searah';

  if (!queryFeat || s.total === 0) {
    return {
      headline: 'Belum Ada Pola Historis yang Memenuhi Ambang Kemiripan',
      leadSentence: `Tidak ditemukan pola historis ${tf} yang cukup mirip pada filter ${filterNote}.`,
      structureNote: 'Struktur candle saat ini relatif unik dibanding arsip atau perlu filter konteks yang lebih luas.',
      invalidationNote: 'Gunakan opsi "Semua Sesi" untuk melihat referensi historis lebih luas, atau tunggu candle tutup berikutnya.',
      conclusion: 'Belum ada dasar statistik yang memadai dari bukti historis untuk menyimpulkan kecenderungan arah.'
    };
  }

  const leadSentence =
    `Ditemukan ${s.total} pola historis ${tf} (2019–2026) yang memenuhi kriteria kemiripan (rata-rata ${s.avgSimilarity}%, filter ${filterNote}). ` +
    (s.dominantSide === 'DOWN'
      ? `Sebanyak ${s.downCount} pola (${s.downPct}%) mengalami penurunan dalam horizon ${hLabel}. Namun, ${s.upCount} pola lainnya (${s.upPct}%) mengalami kenaikan${s.flatCount ? ` dan ${s.flatCount} pola bergerak datar` : ''}.`
      : `Sebanyak ${s.upCount} pola (${s.upPct}%) mengalami kenaikan dalam horizon ${hLabel}. Namun, ${s.downCount} pola lainnya (${s.downPct}%) mengalami penurunan${s.flatCount ? ` dan ${s.flatCount} pola bergerak datar` : ''}.`);

  const h1Txt = queryFeat.h1Bias === 1 ? 'Bullish' : (queryFeat.h1Bias === -1 ? 'Bearish' : 'Netral');
  const erTxt = queryFeat.er >= 0.45 ? 'impulsif terarah' : (queryFeat.er >= 0.25 ? 'seimbang' : 'choppy / konsolidasi');
  const structureNote =
    `Struktur saat ini berada di sesi ${queryFeat.session} dengan bias H1 ${h1Txt}, posisi Dealing Range ${queryFeat.drPct}%, karakter gerak ${erTxt} (ER ${queryFeat.er}), dan ATR ${tf} $${queryFeat.atr.toFixed(2)}.`;

  const invalidationNote = s.invalidationDrivers.join(' ');

  let headline = 'Bukti Historis Masih Campuran — Belum Konklusif';
  let conclusion =
    'Kondisi market saat ini memiliki kemiripan struktur dengan pola historis di atas, tetapi distribusi naik dan turun masih berimbang sehingga belum cukup kuat untuk memastikan arah selanjutnya.';

  if (s.lowSample) {
    headline = `Sampel Terbatas (${s.total} Pola) — Belum Cukup Kuat`;
    conclusion =
      `Jumlah kecocokan yang lolos filter hanya ${s.total} pola (di bawah batas minimal ${s.minSampleSize} sampel), sehingga probabilitas historis ini belum reliabel untuk dijadikan dasar keputusan arah.`;
  } else if (s.verdictKind === 'TEND_DOWN') {
    headline = `Kecenderungan Historis Turun (${s.downPct}% dari ${s.total} Pola)`;
    conclusion =
      `Bukti historis condong ke penurunan (${s.downCount}/${s.total} pola turun, median gerak ${s.medianRetUsd >= 0 ? '+' : ''}$${s.medianRetUsd.toFixed(2)}), namun skenario tetap harus memantau konfirmasi M5 karena ${s.upCount} pola pembanding berbalik naik.`;
  } else if (s.verdictKind === 'TEND_UP') {
    headline = `Kecenderungan Historis Naik (${s.upPct}% dari ${s.total} Pola)`;
    conclusion =
      `Bukti historis condong ke kenaikan (${s.upCount}/${s.total} pola naik, median gerak ${s.medianRetUsd >= 0 ? '+' : ''}$${s.medianRetUsd.toFixed(2)}), namun tetap tunggu konfirmasi entry karena ${s.downCount} pola pembanding berbalik turun.`;
  }

  return { headline, leadSentence, structureNote, invalidationNote, conclusion };
}

export function buildComparisonChartModel({
  currentCandles = [],
  matchItem = null,
  horizon = '15m'
} = {}) {
  const curNorm = (Array.isArray(currentCandles) ? currentCandles : [])
    .map(normalizeCandle)
    .filter(Boolean)
    .slice(-PATTERN_WINDOW_BARS);

  if (!curNorm.length) return null;

  const p = matchItem?.pattern || null;
  const hKey = horizonToKey(horizon);
  const fwdStepMap = p?.tf === 'M5'
    ? { o15: 3, o30: 6, o60: 12 }
    : { o15: 1, o30: 2, o60: 4 };
  const fwdCount = fwdStepMap[hKey] || 1;

  let twinPast = [];
  let twinFuture = [];
  if (p && Array.isArray(p.pb)) {
    const bp = toNum(p.bp, 0);
    twinPast = p.pb.map(r => ({
      o: bp + toNum(r[0]),
      h: bp + toNum(r[1]),
      l: bp + toNum(r[2]),
      c: bp + toNum(r[3]),
      isFuture: false
    }));
    const rawFb = Array.isArray(p.fb) ? p.fb.slice(0, fwdCount) : [];
    twinFuture = rawFb.map(r => ({
      o: bp + toNum(r[0]),
      h: bp + toNum(r[1]),
      l: bp + toNum(r[2]),
      c: bp + toNum(r[3]),
      isFuture: true
    }));
  }

  const computeBounds = bars => {
    if (!bars.length) return { min: 0, max: 1, last: 0.5 };
    let lo = Infinity;
    let hi = -Infinity;
    for (const b of bars) {
      if (b.l < lo) lo = b.l;
      if (b.h > hi) hi = b.h;
    }
    const pad = Math.max(0.25, (hi - lo) * 0.12);
    return {
      min: lo - pad,
      max: hi + pad,
      last: bars[bars.length - 1].c
    };
  };

  const twinAll = [...twinPast, ...twinFuture];
  return {
    currentBars: curNorm,
    currentBounds: computeBounds(curNorm),
    twinPastCount: twinPast.length,
    twinFutureCount: twinFuture.length,
    twinBars: twinAll,
    twinBounds: computeBounds(twinAll),
    anchorClose: twinPast.length ? twinPast[twinPast.length - 1].c : null,
    twinOutcome: matchItem?.outcome || p?.[hKey] || null
  };
}
