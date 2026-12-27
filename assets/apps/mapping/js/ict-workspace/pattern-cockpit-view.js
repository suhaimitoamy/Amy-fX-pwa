/* ============================================================
   AMY FX PRO — TAB POLA HISTORIS XAU/USD (2022–2026)
   Menghubungkan Pattern Library, Pattern Recognition Engine,
   Side-by-Side Comparison SVG, dan Amy Pattern Intelligence.
   ============================================================ */

import {
  PATTERN_WINDOW_BARS,
  extractWindowFeatures,
  findMatchingHistoricalPatterns,
  computePatternEvidenceSummary,
  buildDeterministicPatternBrief,
  buildComparisonChartModel,
  classifySessionFromTs,
  normalizeBiasDir
} from './pattern-recognition-engine.js';

const PATTERN_INTEL_STORAGE_KEY = 'amyfx.pattern.intel.v1';

let libraryPromise = null;
let loadedPatterns = null;
let libraryMeta = null;

const state = {
  isActive: false,
  tf: 'M15',
  horizon: '15m',
  filterMode: 'CONTEXT', // 'CONTEXT' | 'ALL'
  selectedIndex: 0,
  lastSig: '',
  lastResult: null,
  lastSummary: null,
  lastDetBrief: null,
  aiCache: new Map(),
  aiInFlightSig: '',
  aiEndpointUnavailable: false
};

function $(id) {
  return document.getElementById(id);
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtUsd(v, signed = false) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  const sign = signed ? (n > 0 ? '+' : n < 0 ? '-' : '') : (n < 0 ? '-' : '');
  return `${sign}$${Math.abs(n).toFixed(2)}`;
}

function getApiBaseUrl() {
  if (typeof window !== 'undefined' && window.location?.origin?.includes('appassets.androidplatform.net')) {
    return 'https://amy-fx.vercel.app';
  }
  return '';
}

async function ensurePatternLibrary() {
  if (loadedPatterns) return loadedPatterns;
  if (libraryPromise) return libraryPromise;

  const dataUrl = new URL('../../data/xauusd-patterns-v1.json', import.meta.url).href;
  libraryPromise = fetch(dataUrl, { headers: { Accept: 'application/json' } })
    .then(async res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json || !Array.isArray(json.patterns)) throw new Error('Format pustaka pola tidak valid.');
      loadedPatterns = json.patterns;
      libraryMeta = json;
      return loadedPatterns;
    })
    .catch(err => {
      libraryPromise = null;
      throw err;
    });

  return libraryPromise;
}

function resolveLiveCandles(tf) {
  const ctx = window.amyfxLastContext || {};
  const amy = ctx?.amy || window.amyfxLastAmy || {};
  const tfKey = tf === 'M5' ? 'M5' : 'M15';

  let raw = Array.isArray(amy?.chartCandles?.[tfKey]) ? amy.chartCandles[tfKey] : [];
  if (!raw.length && tfKey === 'M15' && Array.isArray(window.amyfxLastCandles)) {
    const activeTf = String(window.amyfxLastIndicators?.tf || 'M15').toUpperCase();
    if (activeTf === 'M15') raw = window.amyfxLastCandles;
  }
  if (!raw.length && tfKey === 'M5' && Array.isArray(window.amyfxLastCandlesM5)) {
    raw = window.amyfxLastCandlesM5;
  }
  if (!raw.length) return [];

  // Keep closed candles if at least 21 bars exist (last live forming bar dropped), otherwise use last 20
  return raw.length > PATTERN_WINDOW_BARS + 1 ? raw.slice(0, -1) : raw.slice();
}

function evaluatePatternTradeSetup({ tf, summary, queryFeat, liveCtx }) {
  if (!summary || !queryFeat || summary.total < 5) {
    return { qualified: false, reason: 'Sampel kembaran kurang dari 5 pola' };
  }
  const domPct = Math.max(summary.upPct || 0, summary.downPct || 0);
  const domDir = (summary.upPct || 0) > (summary.downPct || 0) ? 1 : ((summary.downPct || 0) > (summary.upPct || 0) ? -1 : 0);
  if (domDir === 0 || domPct < 58 || Math.abs((summary.upPct || 0) - (summary.downPct || 0)) <= 10) {
    return { qualified: false, reason: 'Arah historis belum dominan (>= 58%)' };
  }
  if (tf !== 'M15') {
    return { qualified: false, reason: 'Filter profitable teruji khusus pada TF M15 (M5 noise/spread tinggi)' };
  }
  const er = Number(queryFeat.er || 0);
  const drPct = Number(queryFeat.drPct);
  const ses = String(queryFeat.session || liveCtx?.session || '').toUpperCase();
  const inKz = ses === 'LONDON' || ses === 'NY';
  const inExtreme = (domDir === 1 && drPct <= 35) || (domDir === -1 && drPct >= 65);
  const passKz = inKz && er >= 0.28;
  const passExt = inExtreme && er >= 0.22;

  if (!passKz && !passExt) {
    if (er < 0.22) return { qualified: false, reason: `Market choppy (ER ${er.toFixed(2)} < 0.22)` };
    return { qualified: false, reason: 'Bukan di Killzone (ER >= 0.28) maupun zona ekstrem Discount/Premium' };
  }

  const atr = Math.max(0.5, Number(queryFeat.atr || 2.0));
  const entry = Number(window.amyfxCurrentPrice || queryFeat.lastClose || 0);
  const slDist = 0.8 * atr;
  const tpDist = 1.6 * atr;
  const sl = entry > 0 ? (domDir === 1 ? entry - slDist : entry + slDist) : NaN;
  const tp = entry > 0 ? (domDir === 1 ? entry + tpDist : entry - tpDist) : NaN;
  const tag = passKz && passExt ? 'Killzone + Zona Ekstrem' : (passKz ? 'Killzone (ER >= 0.28)' : 'Zona Ekstrem ICT');

  return {
    qualified: true,
    side: domDir === 1 ? 'BUY' : 'SELL',
    domPct,
    tag,
    atr,
    sl,
    tp,
    slDist,
    tpDist
  };
}

function resolveLiveContext(candles) {
  const ctx = window.amyfxLastContext || {};
  const cockpit = window.AmyMappingLiveCockpit || {};
  const brain = window.AmyExecutionBrain || null;
  const h1Bias = normalizeBiasDir(ctx?.h1?.bias || cockpit?.bias?.h1 || brain?.h1Seq?.dir);

  let drPct = Number(brain?.drPct ?? cockpit?.dealingRange?.pct);
  if (!Number.isFinite(drPct)) {
    const dr = ctx?.m15?.dealingRange;
    const hi = Number(dr?.rangeHigh || dr?.high);
    const lo = Number(dr?.rangeLow || dr?.low);
    const liveP = Number(window.amyfxCurrentPrice || ctx?.price || candles?.[candles.length - 1]?.close || candles?.[candles.length - 1]?.c);
    if (Number.isFinite(hi) && Number.isFinite(lo) && hi > lo && Number.isFinite(liveP)) {
      drPct = Math.max(0, Math.min(100, Math.round(((liveP - lo) / (hi - lo)) * 100)));
    }
  }

  const last = candles?.[candles.length - 1];
  const lastTs = Number(last?.time ?? last?.t ?? Math.floor(Date.now() / 1000));
  const session = classifySessionFromTs(lastTs);

  return {
    h1Bias,
    m15SeqDir: Number(brain?.m15Seq?.dir || 0),
    m15Pattern: brain?.m15Seq?.pattern || '',
    m15TrendLabel: brain?.m15Seq?.trendLabel || '',
    dolCycle: brain?.dolCycle?.cycle || '',
    drPct: Number.isFinite(drPct) ? drPct : undefined,
    session
  };
}

function renderCandlestickSvg(svgEl, { bars, pastCount, bounds, emptyText, futureLabel, isTwin }) {
  if (!svgEl) return;
  const W = 440;
  const H = 250;
  const padL = 10;
  const padR = 54;
  const padT = 24;
  const padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  if (!Array.isArray(bars) || !bars.length || !bounds) {
    svgEl.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--ck-muted, #94a3b8)" font-size="12">${esc(emptyText || 'Belum ada data candle')}</text>`;
    return;
  }

  const minP = bounds.min;
  const maxP = bounds.max;
  const span = Math.max(0.2, maxP - minP);
  const yOf = p => padT + ((maxP - p) / span) * plotH;

  // For current chart, reserve extra projection strip on the right when futureCount === 0
  const futureSlots = isTwin ? Math.max(0, bars.length - pastCount) : 4;
  const totalSlots = pastCount + futureSlots;
  const slotW = plotW / Math.max(1, totalSlots);
  const bodyW = Math.max(4, Math.min(13, slotW * 0.64));

  const out = [];

  // Grid lines + right-hand Y labels
  const gridSteps = 4;
  for (let s = 0; s <= gridSteps; s++) {
    const val = minP + (span * s) / gridSteps;
    const y = yOf(val).toFixed(1);
    out.push(`<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--ck-border-subtle, rgba(148,163,184,0.14))" stroke-width="1"/>`);
    out.push(`<text x="${W - padR + 6}" y="${Number(y) + 3.5}" fill="var(--ck-muted, #94a3b8)" font-size="10" font-family="var(--ck-mono, monospace)">$${val.toFixed(1)}</text>`);
  }

  // Shaded aftermath / horizon zone
  const splitX = padL + pastCount * slotW;
  const zoneW = Math.max(16, W - padR - splitX);
  out.push(
    `<rect x="${splitX.toFixed(1)}" y="${padT}" width="${zoneW.toFixed(1)}" height="${plotH}" fill="${isTwin ? 'rgba(245, 196, 81, 0.08)' : 'rgba(56, 189, 248, 0.06)'}" rx="4"/>`
  );
  out.push(
    `<line x1="${splitX.toFixed(1)}" y1="${padT}" x2="${splitX.toFixed(1)}" y2="${H - padB}" stroke="var(--ck-gold, #f5c451)" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.75"/>`
  );
  out.push(
    `<text x="${(splitX + zoneW / 2).toFixed(1)}" y="${padT - 8}" text-anchor="middle" fill="${isTwin ? 'var(--ck-gold, #f5c451)' : 'var(--ck-muted, #94a3b8)'}" font-size="9.5" font-weight="700">${esc(futureLabel)}</text>`
  );

  // Anchor horizontal close reference at bar #20
  const anchorBar = bars[Math.min(pastCount - 1, bars.length - 1)];
  if (anchorBar) {
    const ay = yOf(anchorBar.c).toFixed(1);
    out.push(
      `<line x1="${padL}" y1="${ay}" x2="${W - padR}" y2="${ay}" stroke="var(--ck-text-secondary, #cbd5e1)" stroke-width="1" stroke-dasharray="2 3" opacity="0.45"/>`
    );
  }

  // Draw candlesticks
  bars.forEach((b, idx) => {
    const cx = padL + idx * slotW + slotW * 0.5;
    const isBull = b.c >= b.o;
    const color = isBull ? 'var(--ck-buy, #34d399)' : 'var(--ck-sell, #f87171)';
    const yH = yOf(b.h);
    const yL = yOf(b.l);
    const yO = yOf(b.o);
    const yC = yOf(b.c);
    const rectY = Math.min(yO, yC);
    const rectH = Math.max(1.8, Math.abs(yC - yO));
    const opacity = b.isFuture ? '0.96' : '0.88';

    out.push(
      `<line x1="${cx.toFixed(1)}" y1="${yH.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yL.toFixed(1)}" stroke="${color}" stroke-width="1.3" opacity="${opacity}"/>`
    );
    out.push(
      `<rect x="${(cx - bodyW / 2).toFixed(1)}" y="${rectY.toFixed(1)}" width="${bodyW.toFixed(1)}" height="${rectH.toFixed(1)}" fill="${color}" rx="1.2" opacity="${opacity}"/>`
    );
  });

  // Footer labels
  out.push(`<text x="${padL + 2}" y="${H - 6}" fill="var(--ck-muted, #94a3b8)" font-size="9.5">Bar -${pastCount}</text>`);
  out.push(`<text x="${(splitX - 4).toFixed(1)}" y="${H - 6}" text-anchor="end" fill="var(--ck-muted, #94a3b8)" font-size="9.5">Candle ke-${pastCount}</text>`);

  svgEl.innerHTML = out.join('');
}

function renderIntelligenceCard(brief, { sourceLabel = 'Statistik Terukur', isLoadingAi = false } = {}) {
  const srcEl = $('pat-intel-source');
  const headEl = $('pat-intel-headline');
  const bodyEl = $('pat-intel-body');
  if (srcEl) {
    srcEl.textContent = isLoadingAi ? 'Menyusun narasi AI…' : sourceLabel;
    srcEl.classList.toggle('is-ai', sourceLabel.includes('AI') && !isLoadingAi);
  }
  if (!brief) return;

  const hText = brief.headline || 'Analisis Bukti Historis';
  const lead = brief.evidenceNarrative || brief.leadSentence || '';
  const struct = brief.structureNote || '';
  const inv = brief.invalidationNote || '';
  const conc = brief.honestConclusion || brief.conclusion || '';

  if (headEl) headEl.textContent = hText;
  if (bodyEl) {
    bodyEl.innerHTML = [
      lead ? `<div class="pat-intel-row"><span class="pat-intel-k">Bukti Historis</span><p>${esc(lead)}</p></div>` : '',
      struct ? `<div class="pat-intel-row"><span class="pat-intel-k">Kondisi Struktur</span><p>${esc(struct)}</p></div>` : '',
      inv ? `<div class="pat-intel-row"><span class="pat-intel-k">Kapan Pola Tidak Relevan</span><p>${esc(inv)}</p></div>` : '',
      conc ? `<div class="pat-intel-row is-conclusion"><span class="pat-intel-k">Kesimpulan Jujur</span><p>${esc(conc)}</p></div>` : ''
    ].filter(Boolean).join('');
  }
}

function publishPatternSnapshot(summary, brief) {
  const snap = {
    version: 1,
    updatedAt: Date.now(),
    tf: state.tf,
    horizon: state.horizon,
    filterMode: state.filterMode,
    summary,
    brief: {
      headline: brief?.headline || '',
      conclusion: brief?.honestConclusion || brief?.conclusion || ''
    }
  };
  try {
    window.AmyPatternIntelligence = snap;
    localStorage.setItem(PATTERN_INTEL_STORAGE_KEY, JSON.stringify(snap));
  } catch (_) {}

  const quickMeta = $('adp-pattern-quick-meta');
  if (quickMeta && summary && summary.total > 0) {
    const isAmbiguous = Math.abs((summary.upPct || 0) - (summary.downPct || 0)) <= 10;
    quickMeta.textContent = isAmbiguous
      ? `${summary.total} pola · Terbelah (Netral) · Ikuti Rencana Eksekusi`
      : `${summary.total} pola · ${summary.downPct}% turun / ${summary.upPct}% naik (${state.horizon})`;
  }
}

async function requestAiNarrative(sig, { queryFeat, summary, matches, detBrief }) {
  if (state.aiCache.has(sig)) {
    const cached = state.aiCache.get(sig);
    renderIntelligenceCard(cached.brief, { sourceLabel: `Amy AI (${cached.model || 'Gemini'}) · Terikat Statistik` });
    publishPatternSnapshot(summary, cached.brief);
    return;
  }
  if (state.aiEndpointUnavailable || state.aiInFlightSig === sig) return;
  state.aiInFlightSig = sig;
  renderIntelligenceCard(detBrief, { isLoadingAi: true });

  try {
    const resp = await fetch(`${getApiBaseUrl()}/api/pattern-intelligence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tf: state.tf,
        horizon: state.horizon,
        filterMode: state.filterMode,
        queryContext: {
          session: queryFeat.session,
          h1Bias: queryFeat.h1Bias === 1 ? 'BULLISH' : (queryFeat.h1Bias === -1 ? 'BEARISH' : 'NETRAL'),
          drPct: queryFeat.drPct,
          er: queryFeat.er,
          atr: queryFeat.atr,
          lastClose: queryFeat.lastClose
        },
        summary,
        sampleMatches: matches.slice(0, 6).map(m => ({
          wita: m.pattern.wita,
          similarity: m.similarity,
          ses: m.pattern.ses,
          h1: m.pattern.h1,
          dr: m.pattern.dr,
          dir: m.outcome[0] === 1 ? 'NAIK' : (m.outcome[0] === -1 ? 'TURUN' : 'DATAR'),
          retAtr: m.outcome[1]
        })),
        deterministicBrief: detBrief
      }),
      signal: AbortSignal.timeout(13000)
    });

    if (resp.status === 404) {
      state.aiEndpointUnavailable = true;
      renderIntelligenceCard(detBrief, { sourceLabel: 'Analisis Statistik Terukur' });
      return;
    }

    const data = await resp.json().catch(() => null);
    if (state.lastSig !== sig) return;

    if (resp.ok && data && data.ok && data.brief) {
      const merged = {
        ...detBrief,
        headline: data.brief.headline || detBrief.headline,
        evidenceNarrative: data.brief.evidenceNarrative || detBrief.leadSentence,
        invalidationNote: data.brief.invalidationNote || detBrief.invalidationNote,
        honestConclusion: data.brief.honestConclusion || detBrief.conclusion
      };
      state.aiCache.set(sig, { brief: merged, model: data.model });
      renderIntelligenceCard(merged, { sourceLabel: `Amy AI (${data.model || 'Gemini'}) · Terikat Statistik` });
      publishPatternSnapshot(summary, merged);
    } else {
      renderIntelligenceCard(detBrief, { sourceLabel: 'Analisis Statistik Terukur' });
    }
  } catch (_) {
    if (state.lastSig === sig) {
      renderIntelligenceCard(detBrief, { sourceLabel: 'Analisis Statistik Terukur' });
    }
  } finally {
    if (state.aiInFlightSig === sig) state.aiInFlightSig = '';
  }
}

function renderComparisonSection(candles, matches) {
  const idx = Math.max(0, Math.min(state.selectedIndex, Math.max(0, matches.length - 1)));
  state.selectedIndex = idx;
  const activeMatch = matches[idx] || null;
  const model = buildComparisonChartModel({
    currentCandles: candles,
    matchItem: activeMatch,
    horizon: state.horizon
  });

  const curMetaEl = $('pat-cmp-current-meta');
  const twinMetaEl = $('pat-cmp-twin-meta');
  const twinBadgeEl = $('pat-cmp-twin-outcome');

  if (curMetaEl) {
    const lastC = candles[candles.length - 1];
    const lp = Number(lastC?.close ?? lastC?.c);
    curMetaEl.textContent = `${state.tf} · ${PATTERN_WINDOW_BARS} candle terakhir${Number.isFinite(lp) ? ` · Close $${lp.toFixed(2)}` : ''}`;
  }

  if (activeMatch && activeMatch.pattern) {
    const p = activeMatch.pattern;
    const [dir, retAtr] = activeMatch.outcome || [0, 0];
    const retUsd = (retAtr * Number(p.atr || 1)).toFixed(2);
    const dirTxt = dir === 1 ? 'Naik' : (dir === -1 ? 'Turun' : 'Datar');
    if (twinMetaEl) {
      twinMetaEl.textContent = `${p.wita} WITA · Sesi ${p.ses} · DR ${p.dr}% · Mirip ${activeMatch.similarity}%`;
    }
    if (twinBadgeEl) {
      twinBadgeEl.textContent = `${dirTxt} ${Number(retUsd) >= 0 ? '+' : ''}$${retUsd} (${retAtr >= 0 ? '+' : ''}${retAtr} ATR)`;
      twinBadgeEl.className = `pat-cmp-badge ${dir === 1 ? 'is-buy' : (dir === -1 ? 'is-sell' : 'is-flat')}`;
    }
  } else {
    if (twinMetaEl) twinMetaEl.textContent = 'Pilih baris pola cocok di bawah untuk melihat perbandingan';
    if (twinBadgeEl) {
      twinBadgeEl.textContent = 'Belum ada kembaran';
      twinBadgeEl.className = 'pat-cmp-badge';
    }
  }

  renderCandlestickSvg($('pat-svg-current'), {
    bars: model?.currentBars || [],
    pastCount: model?.currentBars?.length || PATTERN_WINDOW_BARS,
    bounds: model?.currentBounds || null,
    emptyText: 'Menunggu data candle chart saat ini…',
    futureLabel: `Horizon ${state.horizon} →`,
    isTwin: false
  });

  renderCandlestickSvg($('pat-svg-twin'), {
    bars: model?.twinBars || [],
    pastCount: model?.twinPastCount || PATTERN_WINDOW_BARS,
    bounds: model?.twinBounds || null,
    emptyText: 'Tidak ada pola cocok pada filter saat ini',
    futureLabel: `Sesudah ${state.horizon} →`,
    isTwin: true
  });
}

function renderMatchesTable(matches) {
  const tbody = $('pat-matches-tbody');
  if (!tbody) return;
  if (!matches.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="pat-empty-cell">Tidak ada pola historis yang melewati ambang kemiripan. Coba ganti filter ke "Semua Sesi".</td></tr>';
    return;
  }

  tbody.innerHTML = matches.slice(0, 30).map((m, idx) => {
    const p = m.pattern;
    const [dir, retAtr] = m.outcome || [0, 0];
    const retUsd = (retAtr * Number(p.atr || 1));
    const h1Label = p.h1 === 1 ? 'Bull' : (p.h1 === -1 ? 'Bear' : 'Netral');
    const dirLabel = dir === 1 ? 'NAIK' : (dir === -1 ? 'TURUN' : 'DATAR');
    const dirCls = dir === 1 ? 'is-buy' : (dir === -1 ? 'is-sell' : 'is-muted');
    const isSelected = idx === state.selectedIndex;
    return `<tr class="pat-match-row${isSelected ? ' is-selected' : ''}" data-pat-idx="${idx}" tabindex="0">
      <td class="pat-td-mono">${esc(p.wita)}</td>
      <td class="pat-td-mono"><strong>${m.similarity.toFixed(1)}%</strong></td>
      <td>${esc(p.ses)} · H1 ${h1Label}</td>
      <td class="pat-td-mono">${p.dr}%</td>
      <td class="pat-td-mono ${dirCls}">${retAtr >= 0 ? '+' : ''}${retAtr.toFixed(2)} ATR <span class="pat-td-sub">${fmtUsd(retUsd, true)}</span></td>
      <td class="pat-td-res ${dirCls}">${dirLabel}</td>
    </tr>`;
  }).join('');
}

function renderSummaryHero(summary, queryFeat) {
  const badgeEl = $('pat-status-badge');
  const titleEl = $('pat-hero-title');
  const subEl = $('pat-hero-sub');
  const totalEl = $('pat-kpi-total');
  const downEl = $('pat-kpi-down');
  const upEl = $('pat-kpi-up');
  const moveEl = $('pat-kpi-move');
  const barDown = $('pat-prob-down');
  const barUp = $('pat-prob-up');
  const barMeta = $('pat-prob-meta');

  if (!summary || !queryFeat) {
    if (titleEl) titleEl.textContent = 'Menyiapkan Data Candle Gold…';
    return;
  }

  const hLabel = state.horizon === '60m' ? '60 menit' : (state.horizon === '30m' ? '30 menit' : '15 menit');
  if (totalEl) totalEl.textContent = String(summary.total);
  if (downEl) downEl.textContent = `${summary.downCount} (${summary.downPct}%)`;
  if (upEl) upEl.textContent = `${summary.upCount} (${summary.upPct}%)`;
  if (moveEl) {
    moveEl.textContent = `${fmtUsd(summary.medianRetUsd, true)}`;
    moveEl.className = summary.medianRetUsd > 0 ? 'is-buy' : (summary.medianRetUsd < 0 ? 'is-sell' : '');
  }

  if (barDown) barDown.style.width = `${Math.max(0, Math.min(100, summary.downPct))}%`;
  if (barUp) barUp.style.width = `${Math.max(0, Math.min(100, summary.upPct))}%`;
  if (barMeta) {
    barMeta.textContent = summary.total > 0
      ? `Turun ${summary.downPct}% · Naik ${summary.upPct}%${summary.flatCount ? ` · Datar ${summary.flatCount}` : ''} · Rata-rata kemiripan ${summary.avgSimilarity}%`
      : 'Belum ada distribusi sampel';
  }

  if (badgeEl) {
    if (summary.lowSample) {
      badgeEl.textContent = `Sampel Terbatas (${summary.total} < ${summary.minSampleSize})`;
      badgeEl.className = 'pat-status-label is-warn';
    } else if (summary.verdictKind === 'TEND_DOWN') {
      badgeEl.textContent = `Cenderung Turun · ${summary.downPct}%`;
      badgeEl.className = 'pat-status-label is-sell';
    } else if (summary.verdictKind === 'TEND_UP') {
      badgeEl.textContent = `Cenderung Naik · ${summary.upPct}%`;
      badgeEl.className = 'pat-status-label is-buy';
    } else {
      badgeEl.textContent = 'Campuran · Belum Konklusif';
      badgeEl.className = 'pat-status-label is-warn';
    }
  }

  if (titleEl) {
    if (summary.total === 0) {
      titleEl.textContent = 'Belum Ada Pola Historis Cocok di Filter Ini';
    } else {
      titleEl.textContent = `Ditemukan ${summary.total} Pola Cocok: ${summary.downCount} Turun vs ${summary.upCount} Naik (${hLabel})`;
    }
  }
  if (subEl) {
    const h1Name = queryFeat.h1Bias === 1 ? 'Bullish' : (queryFeat.h1Bias === -1 ? 'Bearish' : 'Netral');
    subEl.textContent = `Sesi ${queryFeat.session} · Bias H1 ${h1Name} · Dealing Range ${queryFeat.drPct}% · ATR ${state.tf} $${queryFeat.atr.toFixed(2)}`;
  }
}

export async function refreshPatternCockpit({ forceAi = false } = {}) {
  const loadNoticeEl = $('pat-loading-note');
  if (!state.isActive && !loadedPatterns) return;

  if (loadNoticeEl && !loadedPatterns) {
    loadNoticeEl.textContent = 'Memuat pustaka historis XAU/USD 2019–2026 (10.109 pola)…';
    loadNoticeEl.hidden = false;
  }

  let patterns = null;
  try {
    patterns = await ensurePatternLibrary();
    if (loadNoticeEl) loadNoticeEl.hidden = true;
  } catch (err) {
    if (loadNoticeEl) {
      loadNoticeEl.textContent = `Gagal memuat pustaka pola historis: ${err?.message || 'cek koneksi'}.`;
      loadNoticeEl.hidden = false;
    }
    return;
  }

  const candles = resolveLiveCandles(state.tf);
  if (!candles || candles.length < 14) {
    renderSummaryHero(null, null);
    renderComparisonSection([], []);
    renderIntelligenceCard({
      headline: 'Menunggu Data Candle Chart Gold',
      evidenceNarrative: `Chart ${state.tf} belum memiliki minimal 14 candle tertutup. Tunggu sinkronisasi data candle selesai.`,
      invalidationNote: 'Pastikan tab atau koneksi data Chart Gold aktif.',
      conclusion: 'Pencarian pola otomatis berjalan segera setelah candle tersedia.'
    }, { sourceLabel: 'Menunggu Candle' });
    return;
  }

  const liveCtx = resolveLiveContext(candles);
  const lastCandle = candles[candles.length - 1];
  const lastTs = Number(lastCandle?.time ?? lastCandle?.t ?? 0);
  const sig = `${state.tf}|${state.horizon}|${state.filterMode}|${lastTs}|${liveCtx.h1Bias}|${liveCtx.m15SeqDir}|${liveCtx.drPct ?? ''}|${liveCtx.session}`;

  if (forceAi || sig !== state.lastSig) {
    state.lastSig = sig;
    state.selectedIndex = 0;

    const searchRes = findMatchingHistoricalPatterns({
      candles,
      libraryPatterns: patterns,
      tf: state.tf,
      horizon: state.horizon,
      filterMode: state.filterMode,
      context: liveCtx,
      minSimilarity: 62,
      maxMatches: 60
    });

    let alignedMatches = searchRes.matches;
    let alignedByBrain = false;
    if (state.filterMode === 'CONTEXT' && liveCtx.m15SeqDir !== 0 && Array.isArray(searchRes.matches)) {
      const filtered = searchRes.matches.filter(m => Number(m?.pattern?.md || m?.pattern?.h1 || 0) === liveCtx.m15SeqDir);
      if (filtered.length >= 5) {
        alignedMatches = filtered;
        alignedByBrain = true;
      }
    }

    const summary = computePatternEvidenceSummary({
      matches: alignedMatches,
      horizon: state.horizon,
      currentAtr: searchRes.queryFeat?.atr || 4.0
    });

    const detBrief = buildDeterministicPatternBrief({
      summary,
      queryFeat: searchRes.queryFeat,
      tf: state.tf,
      horizon: state.horizon,
      filterMode: state.filterMode
    });

    const isAmbiguous = summary.total > 0 && Math.abs((summary.upPct || 0) - (summary.downPct || 0)) <= 10;
    const setupEval = evaluatePatternTradeSetup({ tf: state.tf, summary, queryFeat: searchRes.queryFeat, liveCtx });
    if (isAmbiguous) {
      const brainTag = liveCtx.m15SeqDir !== 0
        ? `${liveCtx.m15TrendLabel} (${liveCtx.m15Pattern})`
        : 'Rencana Eksekusi';
      detBrief.headline = `Historis Terbelah (Netral ${summary.upPct}% Naik vs ${summary.downPct}% Turun) · Ikuti ${brainTag}`;
      detBrief.conclusion =
        `Data historis saat ini terbelah hampir seimbang (selisih <= 10%), sehingga tidak dipakai menebak arah. Tetap ikuti struktur Rencana Eksekusi (${brainTag}${liveCtx.dolCycle ? ` · DOL ${liveCtx.dolCycle}` : ''}).`;
    } else if (setupEval.qualified) {
      const slTxt = Number.isFinite(setupEval.sl) ? `$${setupEval.sl.toFixed(2)}` : `-${setupEval.slDist.toFixed(2)}`;
      const tpTxt = Number.isFinite(setupEval.tp) ? `$${setupEval.tp.toFixed(2)}` : `+${setupEval.tpDist.toFixed(2)}`;
      detBrief.headline = `Peluang Valid M15 · ${setupEval.side} (${setupEval.domPct}% · ${setupEval.tag})`;
      detBrief.conclusion =
        `Lolos filter teruji backtest 2024–2026 (PF 2.19, RR 1:2). Rencana terukur: SL ${slTxt} (0.8 ATR) · TP ${tpTxt} (1.6 ATR). Tetap konfirmasi candle M5 sebelum eksekusi.`;
    } else {
      detBrief.headline = `Belum Memenuhi Syarat Profitable (Tahan / Skip)`;
      detBrief.conclusion =
        `Filter kualitas menahan sinyal (${setupEval.reason}). Jangan entry hanya dari pola candle ini—ikuti Rencana Eksekusi ICT.`;
      if (alignedByBrain) {
        detBrief.structureNote = `${detBrief.structureNote || ''} (Terkunci searah struktur M15 ${liveCtx.m15TrendLabel} ${liveCtx.m15Pattern}).`.trim();
      }
    }

    state.lastResult = { ...searchRes, matches: alignedMatches, candles };
    state.lastSummary = summary;
    state.lastDetBrief = detBrief;

    renderSummaryHero(summary, searchRes.queryFeat);
    renderComparisonSection(candles, alignedMatches);
    renderMatchesTable(alignedMatches);
    renderIntelligenceCard(detBrief, { sourceLabel: 'Analisis Statistik Terukur' });
    publishPatternSnapshot(summary, detBrief);

    if (forceAi) state.aiCache.delete(sig);
    if (summary.total > 0 && !isAmbiguous) {
      requestAiNarrative(sig, {
        queryFeat: searchRes.queryFeat,
        summary,
        matches: alignedMatches,
        detBrief
      });
    }
  } else if (state.lastResult) {
    renderSummaryHero(state.lastSummary, state.lastResult.queryFeat);
    renderComparisonSection(candles, state.lastResult.matches);
    renderMatchesTable(state.lastResult.matches);
  }

  const libCountEl = $('pat-lib-count');
  if (libCountEl && libraryMeta?.counts?.total) {
    libCountEl.textContent = `${libraryMeta.counts.total.toLocaleString('id-ID')} jendela (2019–2026)`;
  }
}

function syncSegmentButtons() {
  document.querySelectorAll('[data-pat-tf]').forEach(btn => {
    const active = btn.getAttribute('data-pat-tf') === state.tf;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  document.querySelectorAll('[data-pat-horizon]').forEach(btn => {
    const active = btn.getAttribute('data-pat-horizon') === state.horizon;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  document.querySelectorAll('[data-pat-filter]').forEach(btn => {
    const active = btn.getAttribute('data-pat-filter') === state.filterMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

let initialized = false;
export function initPatternCockpitView({ onOpenPatternsTab } = {}) {
  if (initialized) return;
  initialized = true;

  document.querySelectorAll('[data-pat-tf]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-pat-tf');
      if (next && next !== state.tf) {
        state.tf = next === 'M5' ? 'M5' : 'M15';
        syncSegmentButtons();
        refreshPatternCockpit();
      }
    });
  });

  document.querySelectorAll('[data-pat-horizon]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-pat-horizon');
      if (next && next !== state.horizon) {
        state.horizon = next;
        syncSegmentButtons();
        refreshPatternCockpit();
      }
    });
  });

  document.querySelectorAll('[data-pat-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-pat-filter');
      if (next && next !== state.filterMode) {
        state.filterMode = next === 'ALL' ? 'ALL' : 'CONTEXT';
        syncSegmentButtons();
        refreshPatternCockpit();
      }
    });
  });

  const btnAiRefresh = $('btn-pat-refresh-ai');
  if (btnAiRefresh) {
    btnAiRefresh.addEventListener('click', () => {
      refreshPatternCockpit({ forceAi: true });
    });
  }

  const btnAskAmy = $('btn-pat-ask-amy');
  if (btnAskAmy) {
    btnAskAmy.addEventListener('click', () => {
      const s = state.lastSummary;
      const prompt = s && s.total > 0
        ? `Analisa bukti ${s.total} pola historis XAU/USD (${state.tf}, horizon ${state.horizon}): ${s.downCount} turun (${s.downPct}%) vs ${s.upCount} naik (${s.upPct}%). Kapan pola ini tidak relevan dan apa risikonya dengan kondisi Mapping sekarang?`
        : 'Tolong cek bukti pola historis XAU/USD saat ini dibanding kondisi Mapping sekarang.';
      window.AmyLocalAssistant?.openWithPrompt?.(prompt);
    });
  }

  const tbody = $('pat-matches-tbody');
  if (tbody) {
    const pickRow = ev => {
      const tr = ev.target?.closest?.('tr[data-pat-idx]');
      if (!tr || !state.lastResult) return;
      const idx = Number(tr.getAttribute('data-pat-idx'));
      if (Number.isFinite(idx) && idx >= 0 && idx < state.lastResult.matches.length) {
        state.selectedIndex = idx;
        tbody.querySelectorAll('tr.is-selected').forEach(r => r.classList.remove('is-selected'));
        tr.classList.add('is-selected');
        renderComparisonSection(state.lastResult.candles, state.lastResult.matches);
      }
    };
    tbody.addEventListener('click', pickRow);
    tbody.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        const tr = ev.target?.closest?.('tr[data-pat-idx]');
        if (tr) {
          ev.preventDefault();
          pickRow(ev);
        }
      }
    });
  }

  const quickOpenBtn = $('btn-open-patterns-tab');
  if (quickOpenBtn && typeof onOpenPatternsTab === 'function') {
    quickOpenBtn.addEventListener('click', () => onOpenPatternsTab());
  }

  syncSegmentButtons();
}

export function setPatternTabActive(active) {
  state.isActive = Boolean(active);
  if (state.isActive) {
    refreshPatternCockpit();
  }
}

export function notifyPatternMarketUpdated() {
  if (state.isActive) {
    refreshPatternCockpit();
  }
}
