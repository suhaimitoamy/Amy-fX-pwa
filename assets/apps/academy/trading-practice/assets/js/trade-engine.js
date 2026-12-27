/* Amy FX Backtest Lab — pure trade execution, gap-safe evaluation, BE, partial close, & Akun Pro PnL math. */
(function (root) {
  'use strict';

  if (root.AmyPracticeTrades) return;
  var core = root.AmyPracticeCore;
  var CONTRACT_OZ = 100; // Pro Standard 1.00 lot = 100 oz XAU/USD (never Cent)

  function round2(v) { return Math.round(Number(v || 0) * 100) / 100; }

  function plannedR(bias, entry, stopLoss, takeProfit) {
    var risk = Math.abs(Number(entry) - Number(stopLoss));
    var reward = Math.abs(Number(takeProfit) - Number(entry));
    return risk > 0 && reward > 0 ? round2(reward / risk) : null;
  }

  function requiredNumber(value) {
    if (value == null || String(value).trim() === '') return null;
    return core.finite(value);
  }

  function stableKey(value) {
    var text = String(value || 'local');
    var hash = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function decisionId(input) {
    var symbol = String(input.symbol || 'XAUUSD').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var timeframe = String(input.timeframe || 'M15').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var suffix = input.nonce ? ('-' + String(input.nonce)) : '';
    return 'decision-' + symbol + '-' + timeframe + '-' + Math.round(Number(input.tradeTime || 0)) + '-' + stableKey(input.sourceId) + suffix;
  }

  function computeLotFromRisk(balanceUsd, riskPercent, entry, stopLoss) {
    var bal = Math.max(0, Number(balanceUsd) || 0);
    var pct = Math.max(0.05, Math.min(20, Number(riskPercent) || 1));
    var dist = Math.abs(Number(entry) - Number(stopLoss));
    if (!Number.isFinite(dist) || dist <= 0 || bal <= 0) return 0.01;
    var riskUsd = bal * (pct / 100);
    var rawLot = riskUsd / (dist * CONTRACT_OZ);
    return Math.max(0.01, Math.min(50, Math.floor(rawLot * 100) / 100));
  }

  function validate(input) {
    var bias = String(input.bias || 'WAIT').toUpperCase();
    if (!['BUY', 'SELL', 'WAIT'].includes(bias)) throw new Error('Keputusan harus BUY, SELL, atau WAIT.');
    if (bias === 'WAIT') return { bias: bias, entry: null, stopLoss: null, takeProfit: null };
    var entry = requiredNumber(input.entry);
    var stopLoss = requiredNumber(input.stopLoss);
    var takeProfit = requiredNumber(input.takeProfit);
    if (![entry, stopLoss, takeProfit].every(Number.isFinite)) throw new Error('Entry, Stop Loss, dan Take Profit wajib diisi.');
    if (bias === 'BUY' && !(stopLoss < entry && entry < takeProfit)) throw new Error('Setup BUY wajib memiliki SL < Entry < TP.');
    if (bias === 'SELL' && !(takeProfit < entry && entry < stopLoss)) throw new Error('Setup SELL wajib memiliki TP < Entry < SL.');
    return { bias: bias, entry: entry, stopLoss: stopLoss, takeProfit: takeProfit };
  }

  function resolveSpread(candle, spreadUsdOption) {
    var candleRange = (candle && Number.isFinite(Number(candle.high)) && Number.isFinite(Number(candle.low)))
      ? Math.max(0.1, Number(candle.high) - Number(candle.low))
      : 2.0;
    var isVolatile = candleRange > 4.0;
    var customSpreadUsd = core.finite(spreadUsdOption);
    var rawSpreadPoints = customSpreadUsd != null && customSpreadUsd >= 0
      ? customSpreadUsd
      : (isVolatile ? 0.45 : 0.20);
    var baseSpreadPips = round2(rawSpreadPoints * 10);
    var spreadPoints = round2(baseSpreadPips * 0.10);
    return {
      candleRange: candleRange,
      spreadUsd: spreadPoints,
      spreadPoints: spreadPoints,
      baseSpreadPips: baseSpreadPips
    };
  }

  function calculateExecutionFriction(bias, entryPrice, candle, options) {
    options = options || {};
    if (!Number.isFinite(entryPrice)) {
      return { fillPrice: entryPrice, spreadPips: 0, spreadUsd: 0, spreadPoints: 0, slippagePips: 0, frictionCost: 0 };
    }
    var spreadInfo = resolveSpread(candle, options.spreadUsd);
    var candleRange = spreadInfo.candleRange;
    var spreadPoints = spreadInfo.spreadPoints;
    var baseSpreadPips = spreadInfo.baseSpreadPips;

    var isMarket = Boolean(options.isMarket);
    var slippagePips = isMarket ? ((candleRange > 6.0 ? 1.5 : 0.5) * (options.slippageFactor !== undefined ? options.slippageFactor : 1.0)) : 0;
    var slippagePoints = slippagePips * 0.10;

    var rawFill = entryPrice;
    if (bias === 'BUY') rawFill = round2(entryPrice + (spreadPoints / 2) + slippagePoints);
    else if (bias === 'SELL') rawFill = round2(entryPrice - (spreadPoints / 2) - slippagePoints);

    // Guard: friction must never push fillPrice past SL or TP on creation
    var sl = core.finite(options.stopLoss);
    var tp = core.finite(options.takeProfit);
    if (bias === 'BUY') {
      if (tp != null && rawFill >= tp) rawFill = round2(Math.max(entryPrice, tp - 0.01));
      if (sl != null && rawFill <= sl) rawFill = entryPrice;
    } else if (bias === 'SELL') {
      if (tp != null && rawFill <= tp) rawFill = round2(Math.min(entryPrice, tp + 0.01));
      if (sl != null && rawFill >= sl) rawFill = entryPrice;
    }

    return {
      fillPrice: rawFill,
      spreadPips: baseSpreadPips,
      spreadUsd: spreadInfo.spreadUsd,
      spreadPoints: spreadPoints,
      slippagePips: round2(slippagePips),
      frictionCost: round2(Math.abs(rawFill - entryPrice))
    };
  }

  function create(input) {
    var geometry = validate(input);
    var currentPrice = core.finite(input.currentPrice);
    var requestedType = String(input.orderType || '').toUpperCase();
    var stopLimit = requestedType === 'STOP_LIMIT';
    var trigger = Number(input.triggerPrice);
    if (stopLimit && geometry.bias !== 'WAIT') {
      var sign = geometry.bias === 'BUY' ? 1 : -1;
      if (!(trigger>0 && currentPrice>0 && (trigger-currentPrice)*sign>0 &&
          (trigger-geometry.entry)*sign>=0 && (geometry.takeProfit-trigger)*sign>0))
        throw new Error('Pemicu Stop Limit harus melewati harga kini, di antara limit dan TP.');
    }
    var isStop = requestedType === 'STOP';
    var isLimit = requestedType === 'LIMIT' || stopLimit;
    if (isStop && currentPrice != null && geometry.entry != null) {
      if (geometry.bias === 'BUY' && geometry.entry <= currentPrice) {
        throw new Error('BUY STOP wajib memiliki Entry di atas harga saat ini (' + currentPrice.toFixed(2) + ').');
      }
      if (geometry.bias === 'SELL' && geometry.entry >= currentPrice) {
        throw new Error('SELL STOP wajib memiliki Entry di bawah harga saat ini (' + currentPrice.toFixed(2) + ').');
      }
    }
    var isMarket = requestedType === 'MARKET' ||
      (!isLimit && !isStop && currentPrice != null && geometry.entry != null && Math.abs(currentPrice - geometry.entry) <= 0.25);
    var activeAtSave = geometry.bias !== 'WAIT' && isMarket;
    var tradeTime = Number(input.tradeTime);
    if (!Number.isFinite(tradeTime)) throw new Error('Timestamp keputusan tidak valid. Tunggu sampai cursor replay siap.');

    var spreadInfo = geometry.bias === 'WAIT'
      ? { spreadUsd: 0, spreadPoints: 0, baseSpreadPips: 0 }
      : resolveSpread(input.currentCandle, input.spreadUsd);

    var friction = activeAtSave
      ? calculateExecutionFriction(geometry.bias, geometry.entry, input.currentCandle, {
          isMarket: true,
          spreadUsd: input.spreadUsd,
          slippageFactor: input.slippageFactor,
          stopLoss: geometry.stopLoss,
          takeProfit: geometry.takeProfit
        })
      : {
          fillPrice: geometry.entry,
          spreadPips: spreadInfo.baseSpreadPips,
          spreadUsd: spreadInfo.spreadUsd,
          spreadPoints: spreadInfo.spreadPoints,
          slippagePips: 0,
          frictionCost: 0
        };

    var initialRiskPrice = geometry.bias === 'WAIT'
      ? 0
      : Math.max(0.01, Math.abs((friction.fillPrice != null ? friction.fillPrice : geometry.entry) - geometry.stopLoss));

    var lot = geometry.bias === 'WAIT'
      ? 0
      : Math.max(0.01, round2(core.finite(input.lot) != null
          ? Number(input.lot)
          : computeLotFromRisk(input.balanceUsd || 1000, input.riskPercent || 1, geometry.entry, geometry.stopLoss)));

    var riskUsd = geometry.bias === 'WAIT' ? 0 : round2(initialRiskPrice * lot * CONTRACT_OZ);
    if (input.tp1 && geometry.bias !== 'WAIT' && !(lot>=0.02 && Number(input.tp1)>Math.min(friction.fillPrice,geometry.takeProfit)
      && Number(input.tp1)<Math.max(friction.fillPrice,geometry.takeProfit))) throw Error('TP1 harus di antara entry dan TP akhir dengan lot minimal 0,02.');
    var resolvedOrderType = stopLimit ? "STOP_LIMIT" : isStop ? 'STOP' : (isLimit ? 'LIMIT' : (activeAtSave ? 'MARKET' : 'LIMIT'));

    return {
      id: input.id || (input.lockDecision ? decisionId(input) : (root.AmyPracticeStorage ? root.AmyPracticeStorage.identifier('trade') : ('trade-' + Date.now()))),
      sessionId: String(input.sessionId || 'default'),
      symbol: String(input.symbol || 'XAUUSD').toUpperCase(),
      timeframe: String(input.timeframe || 'M15').toUpperCase(),
      replayStartTime: Number(input.replayStartTime || input.tradeTime),
      tradeTime: tradeTime,
      decisionCandleTime: tradeTime,
      orderType: resolvedOrderType,
      triggerPrice: stopLimit ? trigger : null,
      commissionPerLot: Math.max(0, Number(input.commissionPerLot)||0),
      dynamicSpread: Boolean(input.dynamicSpread),
      tp1: input.tp1 && geometry.bias !== 'WAIT' ? Number(input.tp1) : null,
      mappingAtEntry: input.mappingAtEntry || null,
      mappingTrade: input.mappingTrade || null,
      replayVersion: input.replayVersion || null,
      excursions: {mae:0,mfe:0},
      placedAtPrice: currentPrice != null ? currentPrice : null,
      sourceId: String(input.sourceId || ''),
      locked: Boolean(input.lockDecision),
      lockedAt: input.lockDecision ? Number(input.lockedAt || Date.now()) : null,
      bias: geometry.bias,
      setupType: String(input.setupType || '').trim() || null,
      entry: geometry.entry,
      fillPrice: friction.fillPrice,
      spreadUsd: friction.spreadUsd,
      spreadPoints: friction.spreadPoints,
      spreadPips: friction.spreadPips,
      slippagePips: friction.slippagePips,
      frictionCost: friction.frictionCost,
      initialStopLoss: geometry.stopLoss,
      stopLoss: geometry.stopLoss,
      takeProfit: geometry.takeProfit,
      initialRiskPrice: initialRiskPrice,
      lot: lot,
      remainingLot: lot,
      remainingFraction: 1,
      riskUsd: riskUsd,
      realizedR: 0,
      realizedUsd: 0,
      partials: [],
      breakevenMoved: false,
      result: geometry.bias === 'WAIT' ? 'WAIT' : 'OPEN',
      entryStatus: geometry.bias === 'WAIT' ? 'NOT_APPLICABLE' : (activeAtSave ? 'ACTIVE' : 'WAITING_FILL'),
      entryActivatedAt: activeAtSave ? tradeTime : null,
      plannedR: geometry.bias === 'WAIT' ? null : plannedR(geometry.bias, geometry.entry, geometry.stopLoss, geometry.takeProfit),
      r: null,
      pnlUsd: null,
      notes: String(input.notes || '').trim(),
      createdAt: Number(input.createdAt || Date.now()),
      updatedAt: Date.now()
    };
  }

  function addSpread(price, spreadPoints) {
    return Math.round((Number(price) + Number(spreadPoints || 0)) * 1e6) / 1e6;
  }

  function touched(candle, level, spreadPoints) {
    var sp = Number(spreadPoints || 0);
    var lo = addSpread(candle.low, sp);
    var hi = addSpread(candle.high, sp);
    var target = Number(level);
    return lo <= target && hi >= target;
  }

  function directionalPriceDiff(bias, entryPrice, exitPrice) {
    return bias === 'BUY' ? (Number(exitPrice) - Number(entryPrice)) : (Number(entryPrice) - Number(exitPrice));
  }

  function initialRiskDist(record) {
    if (Number.isFinite(Number(record.initialRiskPrice)) && Number(record.initialRiskPrice) > 0) {
      return Number(record.initialRiskPrice);
    }
    var refEntry = Number.isFinite(Number(record.fillPrice)) ? Number(record.fillPrice) : Number(record.entry);
    var refSl = Number.isFinite(Number(record.initialStopLoss)) ? Number(record.initialStopLoss) : Number(record.stopLoss);
    return Math.max(0.01, Math.abs(refEntry - refSl));
  }

  function computeFloatingPnl(record, currentPrice) {
    if (!record || !['BUY', 'SELL'].includes(record.bias)) return null;
    if (record.result !== 'OPEN' || record.entryStatus !== 'ACTIVE') return null;
    var px = core.finite(currentPrice);
    if (px == null) return null;
    var entryPx = Number.isFinite(Number(record.fillPrice)) ? Number(record.fillPrice) : Number(record.entry);
    var remFrac = record.remainingFraction != null ? Number(record.remainingFraction) : 1;
    var remLot = record.remainingLot != null ? Number(record.remainingLot) : (Number(record.lot) || 0.01);
    var diff = directionalPriceDiff(record.bias, entryPx, px);
    var riskDist = initialRiskDist(record);
    diff -= (record.commissionPerLot || 0)/CONTRACT_OZ;
    var floatingR = round2((diff / riskDist) * remFrac);
    var floatingUsd = round2(diff * remLot * CONTRACT_OZ);
    var pips = round2(diff * 10);
    return {
      pips: pips,
      floatingR: floatingR,
      floatingUsd: floatingUsd,
      totalR: round2(Number(record.realizedR || 0) + floatingR),
      totalUsd: round2(Number(record.realizedUsd || 0) + floatingUsd)
    };
  }

  function finalizeClose(next, exitPrice, closeTime, resolution, evidence) {
    var entryPx = Number.isFinite(Number(next.fillPrice)) ? Number(next.fillPrice) : Number(next.entry);
    var remFrac = next.remainingFraction != null ? Number(next.remainingFraction) : 1;
    var remLot = next.remainingLot != null ? Number(next.remainingLot) : (Number(next.lot) || 0.01);
    var diff = directionalPriceDiff(next.bias, entryPx, exitPrice);
    var riskDist = initialRiskDist(next);

    var fee = (next.commissionPerLot || 0) * remLot;
    next.commissionUsd = round2((next.commissionUsd || 0) + fee);
    diff -= (next.commissionPerLot || 0) / CONTRACT_OZ;
    var legR = (diff / riskDist) * remFrac;
    var legUsd = diff * remLot * CONTRACT_OZ;
    var totalR = round2(Number(next.realizedR || 0) + legR);
    var totalUsd = round2(Number(next.realizedUsd || 0) + legUsd);

    next.exitPrice = round2(exitPrice);
    next.r = totalR;
    next.pnlUsd = totalUsd;
    next.remainingFraction = 0;
    next.remainingLot = 0;
    next.closedAt = closeTime;
    next.resolution = resolution;
    next.outcomeEvidence = evidence;

    if (Math.abs(totalR) < 0.05 && !next.commissionPerLot) {
      next.result = 'BE';
      next.r = 0;
      next.pnlUsd = Math.abs(totalUsd) < 0.5 ? 0 : totalUsd;
    } else {
      next.result = totalUsd > 0 ? 'WIN' : totalUsd < 0 ? 'LOSS' : 'BE';
    }
    next.updatedAt = Date.now();
    return next;
  }

  function moveStopToBreakeven(record, currentPrice) {
    if (!record || record.result !== 'OPEN' || record.entryStatus !== 'ACTIVE') {
      throw new Error('Hanya posisi aktif yang dapat dipindahkan ke BE.');
    }
    var entryPx = Number.isFinite(Number(record.fillPrice)) ? Number(record.fillPrice) : Number(record.entry);
    var px = core.finite(currentPrice);
    if (px != null) {
      var inProfit = record.bias === 'BUY' ? px > entryPx : px < entryPx;
      if (!inProfit) throw new Error('Harga harus sedang profit sebelum menggeser SL ke BE.');
    }
    var next = Object.assign({}, record, {
      initialStopLoss: record.initialStopLoss != null ? record.initialStopLoss : record.stopLoss,
      stopLoss: entryPx,
      breakevenMoved: true,
      updatedAt: Date.now()
    });
    return next;
  }

  function modifyLevels(record, patch, currentPrice) {
    if (!record || record.result !== 'OPEN' || !['BUY', 'SELL'].includes(record.bias)) {
      throw new Error('Hanya posisi atau order OPEN yang bisa diubah levelnya.');
    }
    patch = patch || {};
    var isActive = record.entryStatus === 'ACTIVE';
    var nextEntry = (!isActive && core.finite(patch.entry) != null)
      ? round2(Number(patch.entry))
      : Number(record.entry);
    var refEntry = isActive && Number.isFinite(Number(record.fillPrice)) ? Number(record.fillPrice) : nextEntry;
    var nextSl = core.finite(patch.stopLoss) != null ? round2(Number(patch.stopLoss)) : Number(record.stopLoss);
    var nextTp = core.finite(patch.takeProfit) != null ? round2(Number(patch.takeProfit)) : Number(record.takeProfit);
    var px = core.finite(currentPrice);

    if (![nextEntry, nextSl, nextTp].every(Number.isFinite)) {
      throw new Error('Harga Entry, SL, dan TP harus berupa angka valid.');
    }

    if (isActive) {
      if (record.bias === 'BUY') {
        if (nextSl >= nextTp) throw new Error('SL BUY harus di bawah TP.');
        if (px != null && nextSl >= px) throw new Error('SL BUY harus di bawah harga saat ini (' + px.toFixed(2) + ').');
        if (px != null && nextTp <= px) throw new Error('TP BUY harus di atas harga saat ini (' + px.toFixed(2) + ').');
      } else {
        if (nextSl <= nextTp) throw new Error('SL SELL harus di atas TP.');
        if (px != null && nextSl <= px) throw new Error('SL SELL harus di atas harga saat ini (' + px.toFixed(2) + ').');
        if (px != null && nextTp >= px) throw new Error('TP SELL harus di bawah harga saat ini (' + px.toFixed(2) + ').');
      }
    } else {
      if (record.bias === 'BUY' && !(nextSl < nextEntry && nextEntry < nextTp)) {
        throw new Error('Order BUY wajib memiliki SL < Entry < TP.');
      }
      if (record.bias === 'SELL' && !(nextTp < nextEntry && nextEntry < nextSl)) {
        throw new Error('Order SELL wajib memiliki TP < Entry < SL.');
      }
    }

    var sign = record.bias === 'BUY' ? 1 : -1;
    if (record.tp1 && !record.tp1Done && ((record.tp1-refEntry)*sign<=0 || (nextTp-record.tp1)*sign<=0))
      throw Error('TP1 harus tetap di antara entry dan TP akhir.');
    if (!isActive && record.triggerPrice && ((record.triggerPrice-nextEntry)*sign<0 || (nextTp-record.triggerPrice)*sign<=0))
      throw Error('Level tidak sesuai dengan pemicu Stop Limit.');

    var beFlag = isActive && (
      (record.bias === 'BUY' && nextSl >= refEntry - 0.005) ||
      (record.bias === 'SELL' && nextSl <= refEntry + 0.005)
    );

    var next = Object.assign({}, record, {
      entry: nextEntry,
      fillPrice: isActive ? record.fillPrice : nextEntry,
      initialStopLoss: record.initialStopLoss != null ? record.initialStopLoss : record.stopLoss,
      stopLoss: nextSl,
      takeProfit: nextTp,
      breakevenMoved: beFlag,
      updatedAt: Date.now()
    });

    if (!isActive) {
      var newRiskDist = Math.max(0.01, Math.abs(nextEntry - nextSl));
      next.initialStopLoss = nextSl;
      next.initialRiskPrice = newRiskDist;
      next.riskUsd = round2(newRiskDist * Number(next.lot || 0.01) * CONTRACT_OZ);
      next.plannedR = plannedR(next.bias, nextEntry, nextSl, nextTp);
    } else {
      var origRisk = initialRiskDist(next);
      var rewardDist = Math.abs(nextTp - refEntry);
      next.plannedR = origRisk > 0 && rewardDist > 0 ? round2(rewardDist / origRisk) : next.plannedR;
    }

    return next;
  }

  function closePartial(record, currentPrice, fraction, closeTime) {
    if (!record || record.result !== 'OPEN' || record.entryStatus !== 'ACTIVE') {
      throw new Error('Hanya posisi aktif yang bisa di-partial close.');
    }
    var px = core.finite(currentPrice);
    if (px == null) throw new Error('Harga penutupan parsial tidak valid.');
    var frac = Math.max(0.1, Math.min(0.9, Number(fraction) || 0.5));
    var remFrac = record.remainingFraction != null ? Number(record.remainingFraction) : 1;
    var remLot = record.remainingLot != null ? Number(record.remainingLot) : (Number(record.lot) || 0.01);
    if (remFrac <= 0.15 || remLot < 0.02) throw new Error('Sisa lot terlalu kecil untuk partial close (gunakan Tutup Manual).');

    var closeLot = Math.min(round2(remLot - 0.01), Math.max(0.01, round2(remLot * frac)));
    var actualFrac = remLot > 0 ? (closeLot / remLot) : frac;
    var closeFrac = round2(remFrac * actualFrac);
    var entryPx = Number.isFinite(Number(record.fillPrice)) ? Number(record.fillPrice) : Number(record.entry);
    var diff = directionalPriceDiff(record.bias, entryPx, px);
    var riskDist = initialRiskDist(record);
    diff -= (record.commissionPerLot || 0) / CONTRACT_OZ;
    var partR = round2((diff / riskDist) * closeFrac);
    var partUsd = round2(diff * closeLot * CONTRACT_OZ);

    var next = Object.assign({}, record);
    next.commissionUsd = round2((record.commissionUsd || 0) + (record.commissionPerLot || 0)*closeLot);
    next.partials = (Array.isArray(record.partials) ? record.partials : []).concat([{
      time: closeTime || Date.now(),
      price: round2(px),
      fraction: closeFrac,
      lot: closeLot,
      r: partR,
      pnlUsd: partUsd
    }]);
    next.realizedR = round2(Number(record.realizedR || 0) + partR);
    next.realizedUsd = round2(Number(record.realizedUsd || 0) + partUsd);
    next.remainingFraction = round2(Math.max(0, remFrac - closeFrac));
    next.remainingLot = round2(Math.max(0, remLot - closeLot));
    next.updatedAt = Date.now();
    return next;
  }

  function closeManual(record, currentPrice, closeTime) {
    if (!record || record.result !== 'OPEN') return record;
    var next = Object.assign({}, record);
    if (next.entryStatus !== 'ACTIVE') {
      next.result = 'CANCELLED';
      next.entryStatus = 'CANCELLED_MANUAL';
      next.r = 0;
      next.pnlUsd = 0;
      next.closedAt = closeTime || Date.now();
      next.resolution = 'CANCELLED_MANUAL';
      next.outcomeEvidence = {
        type: 'CANCELLED', level: Number(next.entry), candleTime: closeTime || Date.now(),
        candleHigh: Number(currentPrice || next.entry), candleLow: Number(currentPrice || next.entry),
        ambiguous: false
      };
      next.updatedAt = Date.now();
      return next;
    }
    var px = core.finite(currentPrice);
    if (px == null) throw new Error('Harga tutup manual tidak valid.');
    return finalizeClose(next, px, closeTime || Date.now(), 'MANUAL_CLOSE', {
      type: 'MANUAL', level: round2(px), candleTime: closeTime || Date.now(),
      candleHigh: round2(px), candleLow: round2(px), ambiguous: false
    });
  }

  function evaluate(record, candles, options) {
    if (!record || !['BUY', 'SELL'].includes(record.bias)) return record;
    options = options || {};
    var needsEvidenceRepair = ['WIN', 'LOSS'].includes(record.result) && !record.outcomeEvidence;
    if (record.result !== 'OPEN' && !needsEvidenceRepair) return record;

    var next = Object.assign({}, record);
    if (needsEvidenceRepair) {
      next.result = 'OPEN';
      next.r = null;
      next.pnlUsd = null;
      delete next.closedAt;
      delete next.resolution;
    }

    var decisionTs = Number(next.tradeTime || 0);
    var activatedTs = Number(next.entryActivatedAt || decisionTs);

    // Prefer fine-grained subCandles (e.g. M1) when supplied for true intra-bar SL/TP chronology
    var evalSource = (Array.isArray(options.subCandles) && options.subCandles.length)
      ? options.subCandles
      : candles;
    var isTrusted = options.trustedSeries === true || (Array.isArray(options.subCandles) && options.subCandles.length > 0);
    var baseSeq = isTrusted ? evalSource : core.normalizeCandles(evalSource);

    // Strictly evaluate candles AFTER decision/activation timestamp (prevents same-candle instant SL!)
    var sequence = baseSeq.filter(function (candle) {
      if (!candle || !Number.isFinite(Number(candle.time))) return false;
      if (next.evaluatedUntil && Number(candle.time)<=next.evaluatedUntil) return false;
      if (next.entryStatus === 'ACTIVE') {
        return Number(candle.time) > activatedTs;
      }
      return Number(candle.time) > decisionTs;
    });

    var isStopOrder = String(next.orderType || '').toUpperCase() === 'STOP';
    var isBuy = next.bias === 'BUY';
    var spreadPoints = Number.isFinite(Number(next.spreadPoints)) && Number(next.spreadPoints) >= 0
      ? Number(next.spreadPoints)
      : (Number.isFinite(Number(next.spreadUsd)) && Number(next.spreadUsd) >= 0
        ? round2(Number(next.spreadUsd))
        : (Number.isFinite(Number(next.spreadPips)) && Number(next.spreadPips) >= 0
          ? round2(Number(next.spreadPips) * 0.10)
          : 0));

    for (var i = 0; i < sequence.length; i += 1) {
      var candle = sequence[i];
      next.evaluatedUntil = Number(candle.time);
      if (next.dynamicSpread) spreadPoints = resolveSpread(candle, null).spreadPoints;
      var bidOpen = Number(candle.open);
      var bidHigh = Number(candle.high);
      var bidLow = Number(candle.low);
      var askOpen = addSpread(bidOpen, spreadPoints);
      var askHigh = addSpread(bidHigh, spreadPoints);
      var askLow = addSpread(bidLow, spreadPoints);

      if (next.entryStatus !== 'ACTIVE') {
        var entryVal = Number(next.entry);
        var slVal = Number(next.stopLoss);
        var tpVal = Number(next.takeProfit);
        var entryHit = false;
        var gapFillPrice = null;

        if (next.orderType === 'STOP_LIMIT') {
          // OHLC cannot establish whether the limit was visited after the trigger.
          if (!next.triggeredAt) {
            if (isBuy ? askHigh >= next.triggerPrice : bidLow <= next.triggerPrice) next.triggeredAt = candle.time;
            continue;
          }
          if (isBuy ? askOpen <= entryVal : bidOpen >= entryVal) gapFillPrice = isBuy ? askOpen : bidOpen;
          else entryHit = isBuy ? askLow <= entryVal : bidHigh >= entryVal;
        } else if (isStopOrder) {
          if (isBuy) {
            if (askOpen >= entryVal) gapFillPrice = askOpen;
            else if (askHigh >= entryVal) entryHit = true;
          } else {
            if (bidOpen <= entryVal) gapFillPrice = bidOpen;
            else if (bidLow <= entryVal) entryHit = true;
          }
        } else {
          entryHit = touched(candle, entryVal, isBuy ? spreadPoints : 0);
          if (!entryHit && next.placedAtPrice != null && Number.isFinite(Number(next.placedAtPrice))) {
            var placed = Number(next.placedAtPrice);
            if (isBuy) {
              if (placed > entryVal && askOpen <= entryVal && askOpen > slVal) gapFillPrice = askOpen;
              else if (placed < entryVal && askOpen >= entryVal && askOpen < tpVal) gapFillPrice = askOpen;
            } else {
              if (placed < entryVal && bidOpen >= entryVal && bidOpen < slVal) gapFillPrice = bidOpen;
              else if (placed > entryVal && bidOpen <= entryVal && bidOpen > tpVal) gapFillPrice = bidOpen;
            }
          }
        }

        if (entryHit || gapFillPrice != null) {
          next.entryStatus = 'ACTIVE';
          next.entryActivatedAt = candle.time;
          if (gapFillPrice != null) next.fillPrice = round2(gapFillPrice);
          // Evaluate SL/TP on fill candle conservatively (SL checked first)
        } else {
          var targetHitBeforeEntry = !isStopOrder && (
            (isBuy && bidHigh >= tpVal) ||
            (!isBuy && askLow <= tpVal)
          );
          if (targetHitBeforeEntry) {
            next.result = 'MISSED';
            next.entryStatus = 'EXPIRED_TARGET_HIT_FIRST';
            next.r = 0;
            next.pnlUsd = 0;
            next.closedAt = candle.time;
            next.resolution = 'TARGET_HIT_BEFORE_FILL';
            next.outcomeEvidence = {
              type: 'MISSED', level: tpVal, candleTime: candle.time,
              candleHigh: bidHigh, candleLow: bidLow,
              ambiguous: false
            };
            break;
          }
          var slHitBeforeEntry =
            (isBuy && bidLow <= slVal) ||
            (!isBuy && askHigh >= slVal);
          if (slHitBeforeEntry) {
            next.result = 'CANCELLED';
            next.entryStatus = 'CANCELLED_GAP_SL';
            next.r = 0;
            next.pnlUsd = 0;
            next.closedAt = candle.time;
            next.resolution = 'SL_HIT_BEFORE_FILL';
            next.outcomeEvidence = {
              type: 'CANCELLED_GAP', level: slVal, candleTime: candle.time,
              candleHigh: bidHigh, candleLow: bidLow,
              ambiguous: false
            };
            break;
          }
          continue;
        }
      }

      // Gap-safe directional SL & TP hit detection using Bid (candle) for BUY exits & Ask (candle + spreadPoints) for SELL exits
      var slLevel = Number(next.stopLoss);
      var tpLevel = Number(next.takeProfit);
      var stopHit = isBuy ? bidLow <= slLevel : askHigh >= slLevel;
      var targetHit = isBuy ? bidHigh >= tpLevel : askLow <= tpLevel;

      // Use completed non-exit bars for excursions. Avoid prices after exit.
      if (!stopHit && !targetHit && candle.time > next.entryActivatedAt) {
        var old = next.excursions || {mae:0,mfe:0};
        var risk = initialRiskDist(next);
        next.excursions = {
          mae:Math.max(old.mae,(isBuy ? next.fillPrice-bidLow : askHigh-next.fillPrice)/risk),
          mfe:Math.max(old.mfe,(isBuy ? bidHigh-next.fillPrice : next.fillPrice-askLow)/risk)
        };
      }
      if (!stopHit && next.tp1 && !next.tp1Done && next.remainingLot>=0.02 && next.remainingFraction>0.15 &&
          (isBuy ? bidHigh>=next.tp1 : askLow<=next.tp1)) {
        next = closePartial(next,next.tp1,0.5,candle.time);
        next.tp1Done = true;
      }
      if (stopHit) {
        var gappedSl = isBuy ? bidOpen < slLevel : askOpen > slLevel;
        var slFill = gappedSl ? (isBuy ? bidOpen : askOpen) : slLevel;
        finalizeClose(next, slFill, candle.time,
          targetHit ? 'SL_FIRST_AMBIGUOUS_CANDLE' : (gappedSl ? 'SL_GAP_HIT' : (next.breakevenMoved ? 'BE_HIT' : 'SL_HIT')),
          {
            type: next.breakevenMoved ? 'BE' : 'SL',
            level: round2(slFill),
            candleTime: candle.time,
            candleHigh: bidHigh,
            candleLow: bidLow,
            ambiguous: Boolean(targetHit),
            gapped: Boolean(gappedSl)
          });
        break;
      }

      if (targetHit) {
        var gappedTp = isBuy ? bidOpen > tpLevel : askOpen < tpLevel;
        var tpFill = gappedTp ? (isBuy ? bidOpen : askOpen) : tpLevel;
        finalizeClose(next, tpFill, candle.time, gappedTp ? 'TP_GAP_HIT' : 'TP_HIT', {
          type: 'TP',
          level: round2(tpFill),
          candleTime: candle.time,
          candleHigh: bidHigh,
          candleLow: bidLow,
          ambiguous: false,
          gapped: Boolean(gappedTp)
        });
        break;
      }
    }

    if (needsEvidenceRepair && next.result === 'OPEN') return record;
    next.updatedAt = Date.now();
    return next;
  }

  root.AmyPracticeTrades = Object.freeze({
    CONTRACT_OZ: CONTRACT_OZ,
    create: create,
    validate: validate,
    evaluate: evaluate,
    plannedR: plannedR,
    decisionId: decisionId,
    computeLotFromRisk: computeLotFromRisk,
    calculateExecutionFriction: calculateExecutionFriction,
    computeFloatingPnl: computeFloatingPnl,
    moveStopToBreakeven: moveStopToBreakeven,
    modifyLevels: modifyLevels,
    closePartial: closePartial,
    closeManual: closeManual
  });
})(typeof window !== 'undefined' ? window : globalThis);
