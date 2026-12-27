/* Amy FX Backtest Lab — fast, zero-future-leak, low-RAM timestamp-owned replay controller. */
(function (root) {
  'use strict';

  if (root.AmyReplayEngine) return;
  var core = root.AmyPracticeCore;

  function lowerBound(items, value) {
    var low = 0;
    var high = items.length;
    while (low < high) {
      var middle = (low + high) >> 1;
      if (items[middle] < value) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  function ReplayController(options) {
    options = options || {};
    this.provider = options.provider || root.AmyPracticeData;
    this.symbol = options.symbol || 'XAUUSD';
    this.timeframe = options.timeframe || 'M15';
    this.stepTimeframe = String(options.stepTimeframe || 'AUTO').toUpperCase();
    this.sourceId = options.sourceId || null;
    this.cursor = null;
    this.startTime = null;
    this.timeline = [];
    this.stepTimeline = [];
    this.playTimer = null;
    this.playSessionId = 0;
    this.requestSequence = 0;
    this.movePending = false;
    this.speedMs = Number(options.speedMs || 900);
    this.isDefaultInitial = true;
    this.onChange = typeof options.onChange === 'function' ? options.onChange : function () {};
    this.onEnd = typeof options.onEnd === 'function' ? options.onEnd : function () {};
  }

  ReplayController.prototype.getEffectiveStepTimeframe = function (chartTf) {
    var activeTf = String(chartTf || this.timeframe || 'M15').toUpperCase();
    var req = String(this.stepTimeframe || 'AUTO').toUpperCase();
    if (req === 'AUTO') return activeTf;
    var reqSec = core.timeframeSeconds(req);
    var chartSec = core.timeframeSeconds(activeTf);
    if (!reqSec || !chartSec || reqSec >= chartSec) return activeTf;
    return req;
  };

  ReplayController.prototype.activeTimeline = function () {
    return (Array.isArray(this.stepTimeline) && this.stepTimeline.length) ? this.stepTimeline : this.timeline;
  };

  ReplayController.prototype.fetchTimelinesFor = async function (targetTimeframe) {
    var tf = String(targetTimeframe || this.timeframe || 'M15').toUpperCase();
    var primary = await this.provider.getTimeline({
      symbol: this.symbol,
      timeframe: tf,
      sourceId: this.sourceId
    });
    if (!Array.isArray(primary) || !primary.length) throw new Error('Timeline replay kosong.');
    var effStep = this.getEffectiveStepTimeframe(tf);
    var stepTl = primary;
    if (effStep !== tf) {
      try {
        var candidate = await this.provider.getTimeline({
          symbol: this.symbol,
          timeframe: effStep,
          sourceId: this.sourceId
        });
        if (Array.isArray(candidate) && candidate.length) stepTl = candidate;
      } catch (_) {
        stepTl = primary;
      }
    }
    return { timeline: primary, stepTimeline: stepTl, effective: stepTl === primary ? tf : effStep };
  };

  ReplayController.prototype.loadTimeline = async function () {
    var loaded = await this.fetchTimelinesFor(this.timeframe);
    this.timeline = loaded.timeline;
    this.stepTimeline = loaded.stepTimeline;
    this.loadedStep = loaded.effective;
    return this.timeline.slice();
  };

  ReplayController.prototype.setStepTimeframe = async function (stepTf) {
    this.pause();
    this.movePending = false;
    this.requestSequence += 1;
    var next = String(stepTf || 'AUTO').toUpperCase();
    this.stepTimeframe = (next === 'AUTO' || core.timeframeSeconds(next)) ? next : 'AUTO';
    await this.loadTimeline();
    return this.emit('stepTimeframe', this.cursor);
  };

  ReplayController.prototype.start = async function (timestamp) {
    this.pause();
    await this.loadTimeline();
    var requested = core.finite(timestamp);
    var active = this.activeTimeline();
    if (requested == null || requested < active[0] - core.timeframeSeconds(this.loadedStep) + 1 || requested > active[active.length - 1]) {
      var index = Math.min(80, this.timeline.length - 1);
      this.isDefaultInitial = true;
      this.cursor = this.timeline[index];
    } else {
      this.isDefaultInitial = false;
      this.cursor = requested;
    }
    this.startTime = this.cursor;
    return this.emit('start', null);
  };

  ReplayController.prototype.setTimeframe = async function (timeframe) {
    this.pause();
    this.movePending = false;
    var seq = ++this.requestSequence;
    var nextTf = String(timeframe || 'M15').toUpperCase();
    // Transactional load: never mutate this.timeframe if target timeframe is unavailable on current pack
    var loaded = await this.fetchTimelinesFor(nextTf);
    if (seq !== this.requestSequence) return null;
    this.pause();
    this.timeframe = nextTf;
    this.timeline = loaded.timeline;
    this.stepTimeline = loaded.stepTimeline;
    this.loadedStep = loaded.effective;
    var activeTl = this.activeTimeline();
    if (this.cursor == null) {
      this.cursor = this.timeline[Math.min(80, this.timeline.length - 1)];
      this.startTime = this.cursor;
    } else if (activeTl.length) {
      // Clamp cursor inside target timeframe bounds so lower TF (M1/M5) never renders 0 candles
      if (this.cursor > activeTl[activeTl.length - 1]) this.cursor = activeTl[activeTl.length - 1];
    }
    return this.emit('timeframe', this.cursor);
  };

  ReplayController.prototype.setSource = async function (sourceId, timestamp) {
    this.pause();
    this.movePending = false;
    this.requestSequence += 1;
    this.sourceId = sourceId || null;
    this.cursor = null;
    this.startTime = null;
    this.timeline = [];
    this.stepTimeline = [];
    this.isDefaultInitial = true;
    return this.start(timestamp == null ? null : timestamp);
  };

  ReplayController.prototype.move = async function (count, opts) {
    opts = opts || {};
    var autoplayToken = opts.autoplayToken != null ? opts.autoplayToken : null;
    this.isDefaultInitial = false;
    if (!this.timeline.length) await this.loadTimeline();
    if (autoplayToken != null && autoplayToken !== this.playSessionId) return null;
    var tl = this.activeTimeline();
    var previous = this.cursor;
    var insertion = lowerBound(tl, this.cursor == null ? tl[0] : this.cursor);
    var currentIndex = tl[insertion] === this.cursor ? insertion : Math.max(0, insertion - 1);
    var delta = Number(count || 0);
    if (this.cursor != null && tl[insertion] !== this.cursor) currentIndex = delta < 0 ? insertion : insertion-1;
    var targetIndex = Math.max(0, Math.min(tl.length - 1, currentIndex + delta));
    this.cursor = tl[targetIndex];
    if (targetIndex === tl.length - 1 && Number(count || 0) > 0) {
      this.pause();
      this.onEnd();
      return this.emit(count < 0 ? 'previous' : 'advance', previous, null);
    }
    return this.emit(count < 0 ? 'previous' : 'advance', previous, autoplayToken);
  };

  ReplayController.prototype.seek = async function (timestamp) {
    this.pause();
    this.isDefaultInitial = false;
    if (!this.timeline.length) await this.loadTimeline();
    var requested = core.finite(timestamp);
    if (requested == null) throw new Error('Timestamp replay tidak valid.');
    var tl = this.activeTimeline();
    var previous = this.cursor;
    var index = lowerBound(tl, requested);
    index = Math.max(0, Math.min(index, tl.length - 1));
    this.cursor = tl[index];
    if (this.startTime == null) this.startTime = this.cursor;
    return this.emit('seek', previous);
  };

  ReplayController.prototype.jumpToKillzone = async function (targetSession) {
    this.pause();
    if (!this.timeline.length) await this.loadTimeline();
    var nextTs = core.findNextKillzoneCursor(this.timeline, this.cursor, targetSession);
    if (nextTs == null) return null;
    return this.seek(nextTs);
  };

  ReplayController.prototype.getProgress = function () {
    var tl = this.activeTimeline();
    var total = tl.length;
    if (!total) return { index: 0, total: 0, percent: 0, cursor: this.cursor, startTime: this.startTime, endTime: null };
    var insertion = lowerBound(tl, this.cursor == null ? tl[0] : this.cursor);
    var idx = tl[insertion] === this.cursor ? insertion : Math.max(0, insertion - 1);
    return {
      index: idx,
      total: total,
      percent: total > 1 ? Math.round((idx / (total - 1)) * 1000) / 10 : 100,
      cursor: this.cursor,
      startTime: tl[0],
      endTime: tl[total - 1]
    };
  };

  ReplayController.prototype.seekByIndex = async function (targetIndex) {
    this.pause();
    this.isDefaultInitial = false;
    if (!this.timeline.length) await this.loadTimeline();
    var tl = this.activeTimeline();
    var idx = Math.max(0, Math.min(tl.length - 1, Math.round(Number(targetIndex || 0))));
    var previous = this.cursor;
    this.cursor = tl[idx];
    if (this.startTime == null) this.startTime = this.cursor;
    return this.emit('seek', previous);
  };

  ReplayController.prototype.jumpToRandom = async function () {
    this.pause();
    if (!this.timeline.length) await this.loadTimeline();
    var tl = this.activeTimeline();
    if (tl.length < 12) return this.seekByIndex(Math.floor(tl.length / 2));
    var minIdx = Math.max(10, Math.floor(tl.length * 0.12));
    var maxIdx = Math.max(minIdx + 1, Math.floor(tl.length * 0.85));
    var idx = minIdx + Math.floor(Math.random() * (maxIdx - minIdx));
    return this.seekByIndex(idx);
  };

  ReplayController.prototype.getFullTimelineCandles = async function () {
    if (!this.timeline.length) await this.loadTimeline();
    var endTs = this.timeline[this.timeline.length - 1];
    var result = await this.provider.getCandles({
      symbol: this.symbol,
      timeframe: this.timeframe,
      sourceId: this.sourceId,
      cursor: endTs
    });
    return result && Array.isArray(result.candles) ? result.candles : [];
  };

  ReplayController.prototype.emit = async function (reason, previousCursor, autoplayToken) {
    var sequence = ++this.requestSequence;
    var cursor = this.cursor;
    var timeframe = this.timeframe;
    var sourceId = this.sourceId;

    var result = await this.provider.getCandles({
      symbol: this.symbol,
      timeframe: timeframe,
      sourceId: sourceId,
      cursor: cursor
    });

    if (autoplayToken != null && autoplayToken !== this.playSessionId) {
      if (previousCursor != null && this.cursor === cursor) this.cursor = previousCursor;
      return null;
    }

    if (sequence !== this.requestSequence || cursor !== this.cursor || timeframe !== this.timeframe || sourceId !== this.sourceId) {
      return null;
    }

    this.sourceId = result.sourceId || this.sourceId;
    if (result.candles.length) {
      var last = result.candles[result.candles.length - 1];
      if (last.time > this.cursor || Number(last.lastSourceTime || last.time) > this.cursor) {
        throw new Error('NO FUTURE LEAK invariant gagal.');
      }
    }

    var tl = this.activeTimeline();
    var endTime = tl.length ? tl[tl.length - 1] : null;
    var progress = this.getProgress();
    var effStep = this.loadedStep || this.getEffectiveStepTimeframe();
    var payload = {
      reason: reason,
      sourceId: this.sourceId,
      symbol: this.symbol,
      timeframe: this.timeframe,
      stepTimeframe: this.stepTimeframe,
      effectiveStepTimeframe: effStep,
      stepFallback: effStep !== this.getEffectiveStepTimeframe(),
      sourceTimeframe: result.sourceTimeframe || effStep,
      baseCandle: result.baseCandle || null,
      isIntraBar: effStep !== this.timeframe,
      cursor: this.cursor,
      previousCursor: previousCursor,
      startTime: this.startTime,
      endTime: endTime,
      cursorIndex: progress.index,
      totalBars: progress.total,
      progressPercent: progress.percent,
      atEnd: endTime != null && this.cursor >= endTime,
      source: result.source,
      sampleOnly: result.sampleOnly,
      candles: result.candles
    };
    await this.onChange(payload);
    return payload;
  };

  ReplayController.prototype.play = function () {
    var self = this;
    if (self.playTimer) return;
    var tl = self.activeTimeline();
    if (tl.length && self.cursor != null && self.cursor >= tl[tl.length - 1]) {
      self.onEnd();
      return;
    }
    var token = ++self.playSessionId;
    self.movePending = false;
    function runStep() {
      if (self.movePending || token !== self.playSessionId) return;
      self.movePending = true;
      var started = Date.now();
      self.move(1, { autoplayToken: token }).catch(function () {
        if (token === self.playSessionId) {
          self.pause();
          self.onEnd();
        }
      }).finally(function () {
        if (token === self.playSessionId) {
          self.movePending = false;
          // Keep the requested cadence without a burst after a slow render.
          var elapsed = Math.max(0, Date.now() - started);
          self.playTimer = setTimeout(runStep, Math.max(self.speedMs / 2, self.speedMs - elapsed));
        }
      });
    }
    var firstDelay = Math.min(80, Math.max(20, Math.floor(self.speedMs * 0.15)));
    self.playTimer = setTimeout(runStep, firstDelay);
  };

  ReplayController.prototype.pause = function () {
    this.playSessionId += 1;
    if (this.playTimer) clearTimeout(this.playTimer);
    this.playTimer = null;
    this.movePending = false;
  };

  ReplayController.prototype.isPlaying = function () {
    return Boolean(this.playTimer);
  };

  ReplayController.prototype.setSpeed = function (milliseconds) {
    var wasPlaying = this.isPlaying();
    this.pause();
    this.speedMs = Math.max(35, Number(milliseconds || 900));
    if (wasPlaying) this.play();
  };

  ReplayController.prototype.destroy = function () {
    this.pause();
    this.movePending = false;
    this.requestSequence += 1;
  };

  root.AmyReplayEngine = Object.freeze({ ReplayController: ReplayController, lowerBound: lowerBound });
})(typeof window !== 'undefined' ? window : globalThis);
