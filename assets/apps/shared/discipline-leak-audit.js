/**
 * Amy FX Pro — Audit Kebocoran Disiplin (Sistem Mapping vs Eksekusi Jurnal Nyata)
 * ===============================================================================
 * Zero-DOM UMD module comparing ideal walk-forward Mapping POI expectancy against
 * real user Journal execution, quantifying SOP compliance vs impulsive violations
 * and early-exit R leakage.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.AmyDisciplineAudit = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DAY_MS = 86400000;
  const HISTORY_STORAGE_KEY = 'amyfx.mapping.reaction_history.v1';

  const VIOLATION_PATTERNS = [
    {
      key: 'Entry Saat Status Skip',
      re: /kelayakan\s*:\s*skip|status\s*skip|langgar\s*skip|masuk\s*saat\s*skip/i,
      tip: 'Patuhi gate Skip pada Mapping; jika skor di bawah syarat, biarkan harga lewat.'
    },
    {
      key: 'FOMO / Kejar Harga',
      re: /\bfomo\b|kejar harga|terburu[- ]?buru|takut ketinggalan|chase/i,
      tip: 'Gunakan limit order di CE/zona POI daripada market order saat harga sudah lari.'
    },
    {
      key: 'Revenge / Overtrade',
      re: /revenge|balas dendam|emosi setelah loss|over\s*trad|kebanyakan entry/i,
      tip: 'Berhenti otomatis setelah 2 loss beruntun; evaluasi dulu sebelum sesi berikutnya.'
    },
    {
      key: 'Pelanggaran SL',
      re: /geser sl|lebar(?:kan)? sl|tanpa sl|hapus sl|tidak pakai sl/i,
      tip: 'Kunci jarak SL sejak sebelum klik entry; jangan pernah melebarkan SL saat floating.'
    },
    {
      key: 'Entry Prematur / Luar SOP',
      re: /entry\s+(?:terlalu\s+)?cepat|prematur|belum konfirmasi|tanpa konfirmasi|di luar sop|luar rencana|impulsif|melawan tren|counter[- ]?trend/i,
      tip: 'Tunggu candle close M15/M5 konfirmasi sesuai checklist Mapping sebelum eksekusi.'
    }
  ];

  const EARLY_EXIT_RE = /cut profit|tp cepat|exit cepat|tutup cepat|early exit|takut balik|fear|ragu[- ]?ragu/i;
  const NEUTRAL_MISTAKE_RE = /^(tidak ada|nihil|none|-|—|ok|aman|disiplin|sesuai sop|sesuai rencana|bagus)$/i;
  const NEGATIVE_PLAN_RE = /^(no|tidak|tdk|false|0|bukan|langgar|melanggar|tidak sesuai|diluar|di luar|impulsif)$/i;
  const POSITIVE_PLAN_RE = /^(yes|ya|iya|true|1|sesuai|disiplin|patuh|ikut|mengikuti)$/i;
  const NEGATIVE_EMOTION_RE = /\bfomo\b|revenge|greed|serakah|tamak|panik|panic|impulsif|emosi|marah|frustrasi|takut ketinggalan|terburu/i;

  function round(v, dp = 2) {
    if (!Number.isFinite(v)) return 0;
    const p = 10 ** dp;
    return Math.round(v * p) / p;
  }

  function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  }

  function normalizeResult(res) {
    const s = String(res || '').trim().toUpperCase();
    if (s === 'WIN' || s === 'PROFIT') return 'Win';
    if (s === 'LOSS' || s === 'RUGI') return 'Loss';
    if (s === 'BREAKEVEN' || s === 'BREAK EVEN' || s === 'BE') return 'BE';
    return null;
  }

  function parseEntryMs(entry) {
    const candidates = [
      entry?.actualEntryTime,
      entry?.entryTime,
      entry?.exitTime,
      entry?.analysisTime,
      entry?.date,
      entry?.createdAt,
      entry?.updatedAt,
      entry?.timestamp
    ];
    for (const val of candidates) {
      if (val == null || val === '') continue;
      if (typeof val === 'number' && Number.isFinite(val)) {
        return val > 1e11 ? val : val * 1000;
      }
      const raw = String(val).trim();
      if (!raw) continue;
      if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        const ms = Date.parse(raw + 'T12:00:00Z');
        if (Number.isFinite(ms)) return ms;
      }
      const ms = Date.parse(raw);
      if (Number.isFinite(ms)) return ms;
    }
    return 0;
  }

  function computeEntryDeltaR(entry, result, options = {}) {
    if (result === 'BE') return 0;
    const explicitMoney = entry?.pnlMoney !== undefined && entry?.pnlMoney !== null && entry?.pnlMoney !== ''
      ? Number(entry.pnlMoney)
      : null;
    const profitNum = Number(entry?.profit) || 0;
    const lossNum = Math.abs(Number(entry?.loss) || 0);
    const hasProfitLoss = (entry?.profit !== undefined && entry?.profit !== '' && profitNum !== 0)
      || (entry?.loss !== undefined && entry?.loss !== '' && lossNum !== 0);

    let deltaMoney = 0;
    let hasMoney = false;
    if (explicitMoney !== null && Number.isFinite(explicitMoney)) {
      deltaMoney = explicitMoney;
      hasMoney = true;
    } else if (hasProfitLoss) {
      deltaMoney = profitNum - lossNum;
      hasMoney = true;
    }

    const riskAmount = (() => {
      const explicitRisk = num(entry?.riskMoney);
      if (Number.isFinite(explicitRisk) && explicitRisk > 0) return explicitRisk;
      const bal = num(options.defaultBalance);
      const riskPct = num(options.defaultRisk);
      if (Number.isFinite(bal) && bal > 0 && Number.isFinite(riskPct) && riskPct > 0) {
        return (bal * riskPct) / 100;
      }
      return 0;
    })();

    const rrNum = num(entry?.riskReward);
    if (hasMoney && riskAmount > 0) {
      const rFromMoney = deltaMoney / riskAmount;
      if (Number.isFinite(rFromMoney)) return round(rFromMoney, 2);
    }
    if (Number.isFinite(rrNum) && rrNum > 0) {
      return result === 'Win' ? round(rrNum, 2) : -1;
    }
    if (result === 'Win') return 2;
    if (result === 'Loss') return -1;
    return 0;
  }

  function computePlannedRR(entry) {
    const e = num(entry?.meta?.entry ?? entry?.actualEntryPrice ?? entry?.entryArea);
    const sl = num(entry?.meta?.sl ?? entry?.stopLoss);
    const tp = num(entry?.meta?.tp1 ?? entry?.takeProfit1 ?? entry?.meta?.tp2 ?? entry?.takeProfit2);
    if (Number.isFinite(e) && Number.isFinite(sl) && Number.isFinite(tp) && Math.abs(e - sl) > 1e-6) {
      const rr = Math.abs((tp - e) / (e - sl));
      if (Number.isFinite(rr) && rr > 0 && rr <= 10) return round(rr, 2);
    }
    const plannedField = num(entry?.plannedRR);
    if (Number.isFinite(plannedField) && plannedField > 0) return round(plannedField, 2);
    return null;
  }

  /**
   * Classifies a single journal entry for SOP compliance, violation cause, and early-exit leak.
   */
  function classifyJournalDiscipline(entry, options = {}) {
    const result = normalizeResult(entry?.result ?? entry?.outcome);
    const deltaR = computeEntryDeltaR(entry, result, options);
    const plannedRR = computePlannedRR(entry);
    const tsMs = parseEntryMs(entry);

    const followedRaw = String(entry?.followedPlan ?? '').trim();
    const mistakeRaw = String(entry?.mistakes ?? entry?.mistake ?? '').trim();
    const emotionRaw = String(entry?.emotion ?? '').trim();
    const evalRaw = String(entry?.evaluation ?? entry?.planNote ?? '').trim();
    const setupRaw = String(entry?.setup ?? entry?.setupType ?? '').trim();

    const combinedText = [mistakeRaw, emotionRaw, evalRaw, setupRaw].filter(Boolean).join(' ');

    const isMappingLinked = entry?.source === 'mapping-poi'
      || /rencana poi mapping|kelayakan\s*:/i.test(evalRaw)
      || /\b(ict|fvg|ifvg|order\s*block|\bob\b|breaker|\bbb\b|judas|sweep)\b/i.test(setupRaw);

    let matchedRule = null;
    for (const rule of VIOLATION_PATTERNS) {
      if (rule.re.test(combinedText)) {
        matchedRule = rule;
        break;
      }
    }

    const explicitPlanBroken = followedRaw !== '' && NEGATIVE_PLAN_RE.test(followedRaw);
    const explicitPlanFollowed = followedRaw !== '' && POSITIVE_PLAN_RE.test(followedRaw);
    const hasNonNeutralMistake = mistakeRaw !== '' && !NEUTRAL_MISTAKE_RE.test(mistakeRaw) && !EARLY_EXIT_RE.test(mistakeRaw);
    const hasNegativeEmotion = emotionRaw !== '' && NEGATIVE_EMOTION_RE.test(emotionRaw);

    const isViolation = Boolean(
      explicitPlanBroken
      || matchedRule
      || hasNonNeutralMistake
      || (hasNegativeEmotion && !explicitPlanFollowed)
    );

    let causeKey = null;
    let causeTip = null;
    if (matchedRule) {
      causeKey = matchedRule.key;
      causeTip = matchedRule.tip;
    } else if (explicitPlanBroken || hasNonNeutralMistake) {
      causeKey = 'Melanggar Rencana SOP';
      causeTip = 'Ikuti rencana entry, SL, dan checklist Mapping tanpa improvisasi saat harga bergerak.';
    } else if (hasNegativeEmotion && isViolation) {
      causeKey = 'Eksekusi Emosional';
      causeTip = 'Jeda 15 menit saat emosi memuncak agar keputusan tetap objektif sesuai rencana.';
    }

    // Early Exit detection on winning trades
    const hasEarlyExitCue = EARLY_EXIT_RE.test([mistakeRaw, emotionRaw, evalRaw].filter(Boolean).join(' '));
    const targetBaseline = plannedRR !== null ? Math.min(plannedRR, 2.0) : 1.5;
    const isUnderCapturedWin = result === 'Win'
      && deltaR > 0
      && (
        (plannedRR !== null && plannedRR >= 1.2 && deltaR < plannedRR * 0.6)
        || (deltaR < 0.85 && hasEarlyExitCue)
      );

    const isEarlyExit = Boolean(isUnderCapturedWin);
    const missedR = isEarlyExit ? round(Math.max(0, targetBaseline - deltaR), 2) : 0;

    return {
      result,
      deltaR,
      plannedRR,
      tsMs,
      isMappingLinked,
      status: isViolation ? 'VIOLATION' : 'COMPLIANT',
      isViolation,
      isEarlyExit,
      missedR,
      causeKey: causeKey || (isEarlyExit ? 'Cut Profit Dini' : null),
      causeTip: causeTip || (isEarlyExit ? 'Biarkan posisi menyentuh minimal TP1 (1.5R) atau geser SL ke BEP daripada cut terlalu dini.' : null)
    };
  }

  function computePoiR(rec) {
    if (!rec) return null;
    const st = String(rec.status || '').toUpperCase();
    if (st !== 'TP1_HIT' && st !== 'TP2_HIT' && st !== 'SL_HIT') return null;

    const entry = num(rec.ce ?? rec.entry);
    const sl = num(rec.sl);
    const tp1 = num(rec.tp1);
    const tp2 = num(rec.tp2);
    const riskDist = Number.isFinite(entry) && Number.isFinite(sl) ? Math.abs(entry - sl) : NaN;

    if (st === 'SL_HIT') return { isWin: false, rr: -1.0 };
    if (st === 'TP2_HIT') {
      const rr = Number.isFinite(riskDist) && riskDist > 0 && Number.isFinite(tp2)
        ? Math.min(8, Math.max(0.5, Math.abs(tp2 - entry) / riskDist))
        : 2.5;
      return { isWin: true, rr: round(rr, 2) };
    }
    const rr = Number.isFinite(riskDist) && riskDist > 0 && Number.isFinite(tp1)
      ? Math.min(6, Math.max(0.5, Math.abs(tp1 - entry) / riskDist))
      : 1.5;
    return { isWin: true, rr: round(rr, 2) };
  }

  function summarizeJournalGroup(items) {
    const count = items.length;
    if (count === 0) {
      return { count: 0, wins: 0, losses: 0, breakevens: 0, winRatePct: null, expectancyR: 0, totalR: 0, lostR: 0 };
    }
    let wins = 0;
    let losses = 0;
    let breakevens = 0;
    let sumR = 0;
    let lostR = 0;
    for (const item of items) {
      if (item.result === 'Win') wins += 1;
      else if (item.result === 'Loss') losses += 1;
      else breakevens += 1;
      sumR += item.deltaR;
      if (item.deltaR < 0) lostR += Math.abs(item.deltaR);
    }
    const decided = wins + losses;
    return {
      count,
      wins,
      losses,
      breakevens,
      winRatePct: decided > 0 ? Math.round((wins / decided) * 100) : 0,
      expectancyR: round(sumR / count, 2),
      totalR: round(sumR, 2),
      lostR: round(lostR, 2)
    };
  }

  function summarizePoiRecords(records, scopeLabel) {
    const realized = [];
    for (const rec of records) {
      const res = computePoiR(rec);
      if (res) realized.push(res);
    }
    const count = realized.length;
    if (count === 0) {
      return {
        available: false,
        count: 0,
        wins: 0,
        losses: 0,
        winRatePct: null,
        expectancyR: 0,
        totalR: 0,
        profitFactor: null,
        scopeLabel
      };
    }
    let wins = 0;
    let losses = 0;
    let sumR = 0;
    let grossWin = 0;
    let grossLoss = 0;
    for (const r of realized) {
      sumR += r.rr;
      if (r.isWin) {
        wins += 1;
        grossWin += Math.max(0, r.rr);
      } else {
        losses += 1;
        grossLoss += Math.abs(Math.min(0, r.rr));
      }
    }
    return {
      available: true,
      count,
      wins,
      losses,
      winRatePct: Math.round((wins / count) * 100),
      expectancyR: round(sumR / count, 2),
      totalR: round(sumR, 2),
      profitFactor: grossLoss > 0 ? round(grossWin / grossLoss, 2) : (grossWin > 0 ? 9.99 : 0),
      scopeLabel
    };
  }

  function filterByRangeMs(items, getMs, range, nowMs) {
    if (!range || range === 'all') return items;
    const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
    const days = daysMap[range];
    if (!days) return items;
    const cutoff = nowMs - days * DAY_MS;
    return items.filter(item => {
      const ms = Number(getMs(item)) || 0;
      return ms > 0 && ms >= cutoff;
    });
  }

  /**
   * Main pure audit synthesizer comparing Mapping System vs Real Journal Execution.
   */
  function computeDisciplineLeakAudit({
    journalEntries = [],
    poiRecords = [],
    range = 'all',
    nowMs = Date.now(),
    defaultBalance = 0,
    defaultRisk = 0
  } = {}) {
    const safeNow = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
    const rawJournal = Array.isArray(journalEntries) ? journalEntries : [];
    const rawPoi = Array.isArray(poiRecords) ? poiRecords : [];

    // 1. Classify closed journal entries and scope by range
    const classifiedAll = rawJournal
      .map(e => classifyJournalDiscipline(e, { defaultBalance, defaultRisk }))
      .filter(c => c.result !== null);

    const classifiedScoped = filterByRangeMs(classifiedAll, c => c.tsMs, range, safeNow);

    // 2. Scope Mapping POI records (fallback to all-time archive if range slice has < 3 closed POIs)
    const poiScoped = filterByRangeMs(rawPoi, r => r?.resolvedAt || r?.touchedAt || r?.createdAt || 0, range, safeNow);
    const rangeNames = { '7d': '7H', '30d': '30H', '90d': '90H', all: 'Semua' };
    let mappingBenchmark = summarizePoiRecords(poiScoped, rangeNames[range] || 'Semua');
    if (range !== 'all' && mappingBenchmark.count < 3) {
      const allBench = summarizePoiRecords(rawPoi, 'Arsip semua');
      if (allBench.count > mappingBenchmark.count) {
        mappingBenchmark = allBench;
      }
    }

    if (classifiedScoped.length === 0) {
      return {
        empty: true,
        status: 'EMPTY',
        tone: 'is-neutral',
        label: 'Belum Ada Trade Tertutup',
        summary: 'Catat hasil trade jurnal (Win/Loss/BE) agar audit perbandingan Sistem Mapping vs Eksekusi Nyata aktif.',
        journalOverall: { count: 0, wins: 0, losses: 0, breakevens: 0, winRatePct: null, expectancyR: 0, totalR: 0, complianceRatePct: null },
        compliant: summarizeJournalGroup([]),
        violation: summarizeJournalGroup([]),
        earlyExit: { count: 0, estimatedMissedR: 0 },
        mappingBenchmark,
        executionGap: { available: false, expDiffR: 0, wrDiffPct: 0, tone: 'is-neutral', label: 'Belum dapat dibandingkan' },
        totalLeakedR: 0,
        topCauses: []
      };
    }

    const compliantItems = classifiedScoped.filter(c => !c.isViolation);
    const violationItems = classifiedScoped.filter(c => c.isViolation);
    const earlyExitItems = classifiedScoped.filter(c => c.isEarlyExit);

    const journalOverallBase = summarizeJournalGroup(classifiedScoped);
    const complianceRatePct = Math.round((compliantItems.length / classifiedScoped.length) * 100);
    const journalOverall = { ...journalOverallBase, complianceRatePct };

    const compliant = summarizeJournalGroup(compliantItems);
    const violation = summarizeJournalGroup(violationItems);
    const estimatedMissedR = round(earlyExitItems.reduce((acc, x) => acc + x.missedR, 0), 2);
    const earlyExit = {
      count: earlyExitItems.length,
      estimatedMissedR
    };

    const totalLeakedR = round(violation.lostR + estimatedMissedR, 2);

    // Aggregate top causes of R leakage
    const causeMap = new Map();
    for (const item of classifiedScoped) {
      if (item.isViolation && item.causeKey) {
        const cur = causeMap.get(item.causeKey) || { key: item.causeKey, count: 0, leakedR: 0, tip: item.causeTip || '' };
        cur.count += 1;
        if (item.deltaR < 0) cur.leakedR = round(cur.leakedR + Math.abs(item.deltaR), 2);
        causeMap.set(item.causeKey, cur);
      }
      if (item.isEarlyExit && item.missedR > 0) {
        const key = 'Cut Profit Dini';
        const cur = causeMap.get(key) || {
          key,
          count: 0,
          leakedR: 0,
          tip: 'Biarkan profit mencapai minimal TP1 atau geser SL ke BEP daripada cut terlalu dini.'
        };
        cur.count += 1;
        cur.leakedR = round(cur.leakedR + item.missedR, 2);
        causeMap.set(key, cur);
      }
    }

    const topCauses = Array.from(causeMap.values())
      .sort((a, b) => b.leakedR - a.leakedR || b.count - a.count)
      .slice(0, 3);

    // Execution Gap: Real Journal Expectancy vs Mapping System Expectancy
    let executionGap = {
      available: false,
      expDiffR: 0,
      wrDiffPct: 0,
      tone: 'is-neutral',
      label: 'Tarik riwayat POI di Mapping'
    };
    if (mappingBenchmark.available && mappingBenchmark.count >= 3) {
      const expDiffR = round(journalOverall.expectancyR - mappingBenchmark.expectancyR, 2);
      const wrDiffPct = (journalOverall.winRatePct ?? 0) - (mappingBenchmark.winRatePct ?? 0);
      let tone = 'is-pos';
      let label = 'Eksekusi melampaui sistem';
      if (expDiffR <= -0.30) {
        tone = 'is-neg';
        label = `Tertinggal ${Math.abs(expDiffR).toFixed(2)}R/trade dari Mapping`;
      } else if (expDiffR < -0.05) {
        tone = 'is-warn';
        label = `Selisih tipis -${Math.abs(expDiffR).toFixed(2)}R/trade`;
      } else if (expDiffR <= 0.05) {
        tone = 'is-pos';
        label = 'Sejalan dengan sistem Mapping';
      } else {
        tone = 'is-pos';
        label = `Unggul +${expDiffR.toFixed(2)}R/trade dari Mapping`;
      }
      executionGap = { available: true, expDiffR, wrDiffPct, tone, label };
    }

    // Overall Discipline Verdict
    let status = 'DISIPLIN';
    let tone = 'is-pos';
    let label = 'Disiplin Solid';
    let summary = `Kepatuhan SOP ${complianceRatePct}% (${compliant.count}/${journalOverall.count} trade) dengan kebocoran minimal.`;

    if (totalLeakedR >= 3.0 || complianceRatePct < 65) {
      status = 'BOCOR_BERAT';
      tone = 'is-neg';
      label = 'Kebocoran Disiplin Tinggi';
      const topName = topCauses[0]?.key || 'pelanggaran SOP';
      summary = `${violation.count} trade di luar SOP & ${earlyExit.count} cut dini membocorkan ~${totalLeakedR.toFixed(2)}R (terbesar: ${topName}).`;
    } else if (totalLeakedR >= 1.0 || violation.count > 0 || earlyExit.count > 0) {
      status = 'BOCOR_RINGAN';
      tone = 'is-warn';
      label = 'Ada Kebocoran Ringan';
      const topName = topCauses[0]?.key || 'eksekusi kurang sabar';
      summary = `Kepatuhan ${complianceRatePct}%, namun masih ada kebocoran ~${totalLeakedR.toFixed(2)}R terutama dari ${topName}.`;
    }

    return {
      empty: false,
      status,
      tone,
      label,
      summary,
      journalOverall,
      compliant,
      violation,
      earlyExit,
      mappingBenchmark,
      executionGap,
      totalLeakedR,
      topCauses
    };
  }

  function loadMappingPoiRecordsFromStorage(storage) {
    try {
      const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!store) return [];
      const raw = store.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed?.poiRecords) ? parsed.poiRecords : [];
    } catch (_) {
      return [];
    }
  }

  return {
    HISTORY_STORAGE_KEY,
    classifyJournalDiscipline,
    computeDisciplineLeakAudit,
    loadMappingPoiRecordsFromStorage
  };
}));
