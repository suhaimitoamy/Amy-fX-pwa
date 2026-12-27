/* Amy FX Trading Practice — responsive Lightweight Charts surface + editable TIME/PRICE drawings. */
(function (root) {
  'use strict';

  if (root.AmyCandleChart) return;

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var FIB_LEVELS = Object.freeze([0, 0.236, 0.382, 0.5, 0.618, 0.705, 0.786, 1]);
  var COLORS = Object.freeze({
    horizontal: '#9ca3af', horizontalRay: '#94a3b8', vertical: '#94a3b8', trend: '#60a5fa', parallelChannel: '#38bdf8',
    fibExtension:'#38bdf8', fibonacci: '#f59e0b', longPosition: '#22c55e', shortPosition: '#ef4444', priceRange: '#facc15',
    datePriceRange: '#38bdf8', rectangle: '#a78bfa', arrow: '#60a5fa', path: '#e2e8f0', circle: '#c084fc', text: '#f8fafc',
    note: '#fbbf24', priceNote: '#fbbf24', entry: '#facc15', stop: '#ef4444', target: '#22c55e', measure: '#38bdf8'
  });
  var TOOL_LABELS = Object.freeze({
    horizontal: 'Garis Horizontal', horizontalRay: 'Sinar Horizontal', vertical: 'Garis Vertikal', trend: 'Trend Line', parallelChannel: 'Kanal Paralel',
    fibExtension:'Fibonacci Extension', fibonacci: 'Fibonacci Retracement', longPosition: 'Posisi Pembelian', shortPosition: 'Posisi Penjualan', priceRange: 'Rentang Harga',
    datePriceRange: 'Rentang Harga & Waktu', rectangle: 'Rectangle', arrow: 'Panah', path: 'Path / Free Line', circle: 'Lingkaran', text: 'Teks', note: 'Catatan',
    priceNote: 'Catatan Harga', entry: 'Entry', stop: 'Stop', target: 'Target', select: 'Pilih / Edit', measure: 'Pengukur (Ruler)'
  });
  var INDICATOR_META = Object.freeze({
    ema20: { color: '#38bdf8', width: 1.6, style: 0 },
    ema50: { color: '#f59e0b', width: 1.7, style: 0 },
    ema200: { color: '#a855f7', width: 2, style: 0 },
    vwap: { color: '#f472b6', width: 1.8, style: 2 },
    bbUpper: { color: '#64748b', width: 1.2, style: 2 },
    bbMiddle: { color: '#94a3b8', width: 1.1, style: 1 },
    bbLower: { color: '#64748b', width: 1.2, style: 2 }
  });

  function clamp(value, minimum, maximum) { return Math.max(minimum, Math.min(maximum, value)); }
  function priceText(value) { return Number(value).toFixed(2); }
  function distance(a, b) { return Math.hypot(Number(a.x) - Number(b.x), Number(a.y) - Number(b.y)); }
  function segmentDistance(point, a, b) {
    var dx = b.x - a.x;
    var dy = b.y - a.y;
    if (dx === 0 && dy === 0) return distance(point, a);
    var ratio = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
    return distance(point, { x: a.x + ratio * dx, y: a.y + ratio * dy });
  }

  function computeCursorVisibleRange(totalBars, preferredBars, rightOffset) {
    var count = Number(totalBars || 0);
    if (!Number.isFinite(count) || count <= 0) return null;
    var span = Math.max(20, Math.round(Number(preferredBars) || 70));
    var right = Number.isFinite(Number(rightOffset)) ? Number(rightOffset) : 5;
    var lastIdx = count - 1;
    var to = lastIdx + right;
    if (count <= span) {
      return { from: -1, to: to };
    }
    return { from: to - span, to: to };
  }

  function guardVisibleLogicalRange(range, prevCount, nextCount, followReplay, preferredBars, rightOffset) {
    var count = Number(nextCount || 0);
    if (!Number.isFinite(count) || count <= 0) return null;
    var fallback = computeCursorVisibleRange(count, preferredBars, rightOffset);
    if (!range || !Number.isFinite(Number(range.from)) || !Number.isFinite(Number(range.to))) {
      return fallback;
    }
    var from = Number(range.from);
    var to = Number(range.to);
    var span = to - from;
    if (!Number.isFinite(span) || span <= 1) return fallback;
    var shift = followReplay ? (count - Number(prevCount || 0)) : 0;
    var nextFrom = from + shift;
    var nextTo = to + shift;
    var lastIdx = count - 1;
    // Never allow an empty off-screen viewport with zero visible candles
    if (nextFrom > lastIdx - 1 || nextTo < 1) return fallback;
    // When following replay, keep the active cursor candle comfortably inside view
    if (followReplay && (nextTo < lastIdx + 0.5 || nextFrom > lastIdx - 2)) return fallback;
    // Prevent extreme over-zoomed-out states (e.g. thousands of M1 bars squished into 0.5px hairlines)
    var maxReadableSpan = Math.max(220, Math.round((Number(preferredBars) || 70) * 3.5));
    if (count > (Number(preferredBars) || 70) && span > maxReadableSpan) return fallback;
    return { from: nextFrom, to: nextTo };
  }

  function CandleChart(container, options) {
    options = options || {};
    if (!container) throw new Error('Container chart tidak ditemukan.');
    if (!root.LightweightCharts) throw new Error('Lightweight Charts lokal belum dimuat.');
    if (!root.AmyPracticeDrawing) throw new Error('Drawing model Practice belum dimuat.');

    this.container = container;
    this.options = options;
    this.model = root.AmyPracticeDrawing;
    this.drawingStyle = this.model.normalizeStyle();
    this.storageKey = options.storageKey || '';
    this.drawingTimeBoundary = options.drawingTimeBoundary != null && Number.isFinite(Number(options.drawingTimeBoundary))
      ? Number(options.drawingTimeBoundary)
      : null;
    this.activeTool = 'select';
    this.stayInDrawingMode = options.stayInDrawingMode === true;
    this.tapAnchor = null;
    this.selectedId = null;
    this.gestureStart = null;
    this.hoverPoint = null;
    this.draftPoints = [];
    this.draftPath = null;
    this.dragState = null;
    this.textEditor = null;
    this.drawingSyncFrame = null;
    this.drawings = this.loadDrawings();
    this.history = [];
    this.redoHistory = [];
    this.followReplay = options.followReplay !== false;
    this.gesturePointerId = null;
    this.pendingCandles = null;
    this.candles = [];
    this.priceLines = [];
    this.ictPriceLines = [];
    this.lastTradeLevels = [];
    this.lastIctLevels = [];
    this.tradeMarkers = [];
    this.tradeLevelDrag = null;
    this.studyZone = null;
    this.chartStyle = options.chartStyle || 'candles';
    this.priceScaleMode = 'normal';
    this.magnetMode = 'off';
    this.drawingsLocked = false;
    this.drawingsHidden = false;
    this.indicators = { ema20: false, ema50: false, ema200: false, vwap: false, bb: false, sessions: false };
    this.indicatorSeries = {};
    this.measureBox = null;
    this.cutMode = null;
    this.watermarkText = options.watermarkText || '';
    this.onCrosshair = typeof options.onCrosshair === 'function' ? options.onCrosshair : function () {};
    this.onChartTap = typeof options.onChartTap === 'function' ? options.onChartTap : function () {};
    this.onDrawingState = typeof options.onDrawingState === 'function' ? options.onDrawingState : function () {};
    this.onCutModeChange = typeof options.onCutModeChange === 'function' ? options.onCutModeChange : function () {};
    this.onTradeLevelDrag = typeof options.onTradeLevelDrag === 'function' ? options.onTradeLevelDrag : null;
    this.onTradeLevelClose = typeof options.onTradeLevelClose === 'function' ? options.onTradeLevelClose : null;
    this.onContextMenu = typeof options.onContextMenu === 'function' ? options.onContextMenu : null;

    container.classList.add('practice-chart-shell');
    this.host = document.createElement('div');
    this.host.className = 'practice-chart-canvas';
    this.overlay = document.createElementNS(SVG_NS, 'svg');
    this.overlay.classList.add('practice-chart-overlay', 'is-selecting');
    this.overlay.setAttribute('aria-hidden', 'true');
    this._lastOverlayW = 0;
    this._lastOverlayH = 0;
    this.liveSyncFrame = null;
    this.staticLayer = document.createElementNS(SVG_NS, 'g');
    this.staticLayer.setAttribute('data-layer', 'static');
    this.liveLayer = document.createElementNS(SVG_NS, 'g');
    this.liveLayer.setAttribute('data-layer', 'live');
    var initDefs = document.createElementNS(SVG_NS, 'defs');
    var initMarker = document.createElementNS(SVG_NS, 'marker');
    initMarker.setAttribute('id', 'amy-practice-arrow');
    initMarker.setAttribute('markerWidth', '8');
    initMarker.setAttribute('markerHeight', '8');
    initMarker.setAttribute('refX', '7');
    initMarker.setAttribute('refY', '3');
    initMarker.setAttribute('orient', 'auto');
    initMarker.setAttribute('markerUnits', 'strokeWidth');
    var initMarkerPath = document.createElementNS(SVG_NS, 'path');
    initMarkerPath.setAttribute('d', 'M0,0 L0,6 L8,3 z');
    initMarkerPath.setAttribute('fill', '#60a5fa');
    initMarker.appendChild(initMarkerPath);
    initDefs.appendChild(initMarker);
    this.overlay.appendChild(initDefs);
    this.overlay.appendChild(this.staticLayer);
    this.overlay.appendChild(this.liveLayer);
    container.appendChild(this.host);
    container.appendChild(this.overlay);
    this.deleteButton = document.createElement('button');
    this.deleteButton.type = 'button';
    this.deleteButton.className = 'practice-chart-delete';
    this.deleteButton.textContent = '× Hapus';
    this.deleteButton.setAttribute('aria-label', 'Hapus gambar terpilih');
    this.deleteButton.hidden = true;
    this.deleteButton.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
    this.deleteButton.addEventListener('click', function (event) {
      event.stopPropagation();
      if (this.deleteButton.hidden || this.dragState || this.gesturePointerId != null) return;
      if (this.deleteSelected()) {
        this.container.setAttribute('tabindex', '-1');
        this.container.focus({ preventScroll: true });
      }
    }.bind(this));
    container.appendChild(this.deleteButton);

    var isLight = typeof document !== 'undefined' && document.documentElement.dataset.amyfxTheme === 'light';
    this.chart = root.LightweightCharts.createChart(this.host, {
      width: Math.max(240, container.clientWidth || 800),
      height: Math.max(200, Number(options.height || container.clientHeight || 480)),
      layout: {
        background: { color: isLight ? '#ffffff' : '#0b111a' },
        textColor: isLight ? '#334155' : '#a8b3c4',
        fontSize: 12
      },
      grid: {
        vertLines: { color: isLight ? '#e8eef5' : '#17202d' },
        horzLines: { color: isLight ? '#e8eef5' : '#17202d' }
      },
      crosshair: { mode: root.LightweightCharts.CrosshairMode.Normal },
      rightPriceScale: {
        visible: true, borderVisible: true, borderColor: isLight ? '#cbd5e1' : '#263244', minimumWidth: 92,
        entireTextOnly: true, alignLabels: true, scaleMargins: { top: 0.08, bottom: 0.12 }
      },
      timeScale: { borderColor: isLight ? '#cbd5e1' : '#263244', timeVisible: true, secondsVisible: false, rightOffset: 4, shiftVisibleRangeOnNewBar: this.followReplay },
      handleScale: {
        axisPressedMouseMove: { time: true, price: true },
        axisDoubleClickReset: { time: true, price: true },
        mouseWheel: true,
        pinch: true
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true
      },
      localization: {
        locale: 'id-ID',
        priceFormatter: function (price) { return Number.isFinite(Number(price)) ? Number(price).toFixed(2) : '—'; }
      }
    });
    this.series = this.createMainSeries(this.chartStyle, isLight);
    this.openChartsPlugins = null;
    this.attachOpenChartsPlugins();

    this.handleCrosshair = this.handleCrosshair.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.renderDrawings = this.renderDrawings.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handlePointerCancel = this.handlePointerCancel.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.scheduleDrawingSync = this.scheduleDrawingSync.bind(this);
    this.scheduleLiveSync = this.scheduleLiveSync.bind(this);
    this.handleChartTransform = this.handleChartTransform.bind(this);
    this.chart.subscribeCrosshairMove(this.handleCrosshair);
    this.chart.subscribeClick(this.handleClick);
    this.chart.timeScale().subscribeVisibleTimeRangeChange(this.scheduleDrawingSync);
    this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.scheduleDrawingSync);
    this.chart.timeScale().subscribeSizeChange(this.scheduleDrawingSync);
    this.overlay.addEventListener('pointerdown', this.handlePointerDown);
    this.pickInChart = event => {
      if (!this.options.studio || event.button!==0 || event.isPrimary===false ||
          this.activeTool && this.activeTool!=='select' || this.cutMode?.active ||
          this.gesturePointerId!=null || this.options.waitingTap?.() || this.tradeLevelDrag ||
          event.target.closest?.('button,input,textarea,select,[data-trade-close],[data-trade-level],[data-point-index]')) return;
      if(!this.overlay.contains(event.target) && event.target.tagName!=='CANVAS') return;
      const rect=this.overlay.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
      if(x<0||y<0||x>this.plotWidth()||y>this.plotHeight()) return;
      const hit=this.findDrawingAt(x,y);
      const painted=event.target.closest?.('[data-drawing-id]')?.getAttribute('data-drawing-id');
      if(!hit && !painted){
        if(this.activeTool==='select') this.setTool(null);
        return;
      }
      let picked=painted || hit.id;
      if(this.selectedId===picked && this.lastPick && event.timeStamp-this.lastPick.time>380 &&
          Math.hypot(x-this.lastPick.x,y-this.lastPick.y)<10){
        const next=this.findDrawingAt(x,y,picked);
        if(next) picked=next.id;
      }
      this.lastPick={x,y,time:event.timeStamp};
      if(!this.activeTool) this.setTool('select');
      this.pendingPick=picked;
      try { this.handlePointerDown(event); } finally { this.pendingPick=null; }
    };
    this.container.addEventListener('pointerdown',this.pickInChart,true);
    this.overlay.addEventListener('pointermove', this.handlePointerMove);
    this.overlay.addEventListener('pointerup', this.handlePointerUp);
    this.overlay.addEventListener('pointercancel', this.handlePointerCancel);
    this.handleContextMenu = function (event) {
      if (this.options.studio && (event.pointerType==='touch' || event.sourceCapabilities?.firesTouchEvents)) {event.preventDefault(); return;}
      if (!this.onContextMenu) return;
      var rect = this.container.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > this.plotWidth() || y > this.plotHeight()) return;
      event.preventDefault();
      var price = this.series ? this.series.coordinateToPrice(y) : null;
      var rawTime = this.chart && this.chart.timeScale ? this.chart.timeScale().coordinateToTime(x) : null;
      if (typeof rawTime === 'object' && rawTime) rawTime = Date.UTC(rawTime.year, rawTime.month - 1, rawTime.day) / 1000;
      if (!Number.isFinite(Number(price))) return;
      this.onContextMenu({
        price: Math.round(Number(price) * 100) / 100,
        time: Number.isFinite(Number(rawTime)) ? Number(rawTime) : null,
        x: x,
        y: y,
        clientX: event.clientX,
        clientY: event.clientY
      });
    }.bind(this);
    this.container.addEventListener('contextmenu', this.handleContextMenu);
    this.handleNavigationStart = function (e) {
      if (this.options.studio && e) {
        if (e.type === 'touchstart') return;
        if (e.type === 'pointerdown') { this.navigationOrigin = e; return; }
        if (e.type === 'pointermove') {
          var start = this.navigationOrigin;
          if (!start || !e.buttons || start.pointerId !== e.pointerId || Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY) < 5) return;
          this.navigationOrigin = null;
        }
      }
      if (this.followReplay) { this.followReplay = false; this.chart.applyOptions({ timeScale: { shiftVisibleRangeOnNewBar: false } }); this.notify('Posisi chart bebas. Tekan Ke cursor untuk mengikuti replay.'); }
    }.bind(this);
    this.host.addEventListener('pointerdown', this.handleNavigationStart, { passive: true });
    this.host.addEventListener('touchstart', this.handleNavigationStart, { passive: true });
    this.host.addEventListener('pointermove', this.handleNavigationStart, { passive:true });
    this.host.addEventListener('wheel', this.handleNavigationStart, { passive: true });
    this.host.addEventListener('wheel', this.handleChartTransform, { passive: true });
    this.host.addEventListener('pointermove', this.handleChartTransform, { passive: true });
    this.host.addEventListener('pointerup', this.handleChartTransform, { passive: true });
    this.host.addEventListener('touchmove', this.handleChartTransform, { passive: true });
    this.host.addEventListener('touchend', this.handleChartTransform, { passive: true });
    document.addEventListener('keydown', this.handleKeyDown);

    var self = this;
    this.resizeObserver = root.ResizeObserver ? new root.ResizeObserver(function () { self.resize(); }) : null;
    if (this.resizeObserver) this.resizeObserver.observe(container);
    this.handleThemeChange = function (evt) {
      var nextTheme = (evt && evt.detail && evt.detail.theme) || document.documentElement.dataset.amyfxTheme || 'dark';
      self.applyTheme(nextTheme);
    };
    root.addEventListener('amyfx:theme-change', this.handleThemeChange);
    root.addEventListener('resize', this.renderDrawings);
    this.resize();
    this.notify('Pilih alat gambar untuk mulai.');
  }

  CandleChart.prototype.createMainSeries = function (style, isLight) {
    var up = isLight ? '#0d9488' : '#2dd4bf';
    var down = isLight ? '#e11d48' : '#fb7185';
    var bg = isLight ? '#ffffff' : '#0b111a';
    var pf = { type: 'price', precision: 2, minMove: 0.01 };
    var mode = String(style || 'candles').toLowerCase();

    if (mode === 'hollow') {
      return this.chart.addCandlestickSeries({
        upColor: bg, downColor: down, borderVisible: true,
        borderUpColor: up, borderDownColor: down,
        wickUpColor: up, wickDownColor: down,
        lastValueVisible: true, priceLineVisible: true, priceFormat: pf
      });
    }
    if (mode === 'bars' && typeof this.chart.addBarSeries === 'function') {
      return this.chart.addBarSeries({
        upColor: up, downColor: down, thinBars: false,
        lastValueVisible: true, priceLineVisible: true, priceFormat: pf
      });
    }
    if (mode === 'line' && typeof this.chart.addLineSeries === 'function') {
      return this.chart.addLineSeries({
        color: isLight ? '#b45309' : '#facc15', lineWidth: 2,
        lastValueVisible: true, priceLineVisible: true, priceFormat: pf
      });
    }
    if (mode === 'area' && typeof this.chart.addAreaSeries === 'function') {
      return this.chart.addAreaSeries({
        lineColor: isLight ? '#0d9488' : '#2dd4bf',
        topColor: isLight ? 'rgba(13, 148, 136, 0.28)' : 'rgba(45, 212, 191, 0.26)',
        bottomColor: isLight ? 'rgba(13, 148, 136, 0.02)' : 'rgba(45, 212, 191, 0.02)',
        lineWidth: 2, lastValueVisible: true, priceLineVisible: true, priceFormat: pf
      });
    }
    return this.chart.addCandlestickSeries({
      upColor: up, downColor: down, borderVisible: false,
      wickUpColor: up, wickDownColor: down,
      lastValueVisible: true, priceLineVisible: true, priceFormat: pf
    });
  };

  CandleChart.prototype.formatSeriesPoint = function (bar) {
    if (this.chartStyle === 'line' || this.chartStyle === 'area') {
      return { time: bar.time, value: bar.close };
    }
    return bar;
  };

  CandleChart.prototype.detachOpenChartsPlugins = function () {
    if (!this.openChartsPlugins || !this.series || typeof this.series.detachPrimitive !== 'function') {
      this.openChartsPlugins = null;
      return;
    }
    var p = this.openChartsPlugins;
    ['crosshair', 'sessionBreaks', 'deltaTooltip'].forEach(function (k) {
      if (p[k]) {
        try { this.series.detachPrimitive(p[k]); } catch (_) {}
      }
    }.bind(this));
    this.openChartsPlugins = null;
  };

  CandleChart.prototype.attachOpenChartsPlugins = function () {
    var pluginsApi = root.AmyOpenChartsPlugins;
    if (!pluginsApi || !this.series || typeof this.series.attachPrimitive !== 'function') return;
    this.detachOpenChartsPlugins();
    var crosshair = new pluginsApi.CrosshairHighlightPrimitive();
    var sessionBreaks = new pluginsApi.SessionBreaksPrimitive({
      sessionStart: 'wita-killzones',
      visible: Boolean(this.indicators && this.indicators.sessions)
    });
    var deltaTooltip = new pluginsApi.DeltaTooltipPrimitive({
      topOffset: 18,
      showTime: !this.options.blind,
      enabled: true
    });
    try {
      this.series.attachPrimitive(crosshair);
      this.series.attachPrimitive(sessionBreaks);
      this.series.attachPrimitive(deltaTooltip);
      this.openChartsPlugins = {
        crosshair: crosshair,
        sessionBreaks: sessionBreaks,
        deltaTooltip: deltaTooltip
      };
    } catch (_) {
      this.openChartsPlugins = null;
    }
  };

  function heikinBar(bar, prior) {
    var close = (bar.open+bar.high+bar.low+bar.close)/4;
    var open = prior ? (prior.open+prior.close)/2 : (bar.open+bar.close)/2;
    return {time:bar.time,open:open,close:close,high:Math.max(open,close,bar.high),low:Math.min(open,close,bar.low)};
  }
  CandleChart.prototype.displaySeries = function (bars) {
    if(this.chartStyle !== 'heikin') return bars.map(this.formatSeriesPoint.bind(this));
    var prior;
    this.heikinBars = bars.map(function(bar){return prior=heikinBar(bar,prior);});
    return this.heikinBars;
  };

  CandleChart.prototype.setChartStyle = function (style) {
    var next = ['candles', 'hollow', 'bars', 'line', 'area', 'heikin'].indexOf(String(style || '').toLowerCase()) >= 0
      ? String(style).toLowerCase()
      : 'candles';
    if (next === this.chartStyle && this.series) return;
    var range = this.chart.timeScale().getVisibleLogicalRange ? this.chart.timeScale().getVisibleLogicalRange() : null;
    this.detachOpenChartsPlugins();
    if (this.series) {
      try { this.chart.removeSeries(this.series); } catch (_) {}
    }
    this.chartStyle = next;
    var isLight = typeof document !== 'undefined' && document.documentElement.dataset.amyfxTheme === 'light';
    this.series = this.createMainSeries(next, isLight);
    this.attachOpenChartsPlugins();
    if (this.candles.length) {
      this.series.setData(this.displaySeries(this.candles));
    }
    if (range && this.chart.timeScale().setVisibleLogicalRange) {
      this.chart.timeScale().setVisibleLogicalRange(range);
    }
    this.setPriceScaleMode(this.priceScaleMode);
    this.setTradeLevels(this.lastTradeLevels);
    this.setIctLevels(this.lastIctLevels);
    this.syncIndicatorSeries();
    this.renderDrawings();
    this.notify('Tipe chart diubah ke ' + next.toUpperCase() + '.');
  };

  CandleChart.prototype.setPriceScaleMode = function (mode) {
    var normalized = ['normal', 'log', 'percent'].indexOf(String(mode || '').toLowerCase()) >= 0
      ? String(mode).toLowerCase()
      : 'normal';
    this.priceScaleMode = normalized;
    var modes = root.LightweightCharts && root.LightweightCharts.PriceScaleMode;
    if (!modes || !this.chart) return;
    var lwMode = normalized === 'log' ? modes.Logarithmic : (normalized === 'percent' ? modes.Percentage : modes.Normal);
    this.chart.applyOptions({ rightPriceScale: { mode: lwMode } });
    this.scheduleDrawingSync();
  };

  CandleChart.prototype.resetChartScale = function () {
    if (!this.chart) return;
    this.focusCursorWindow({ follow: true });
    this.notify('Skala harga & waktu di-reset (Auto).');
  };

  CandleChart.prototype.setWatermark = function (text) {
    this.watermarkText = String(text || '').trim();
    if(this.container?.dataset) this.container.dataset.interval=this.watermarkText.split(' · ').pop();
    this.scheduleDrawingSync();
  };

  CandleChart.prototype.setMagnetMode = function (mode) {
    var next = ['off', 'weak', 'strong'].indexOf(String(mode || '').toLowerCase()) >= 0
      ? String(mode).toLowerCase()
      : 'off';
    this.magnetMode = next;
    this.notify('Magnet OHLC: ' + (next === 'off' ? 'Mati' : (next === 'weak' ? 'Lemah (Snap dekat)' : 'Kuat (Selalu snap OHLC)')));
  };

  CandleChart.prototype.setStayInDrawingMode = function (enabled) {
    this.stayInDrawingMode = Boolean(enabled);
    this.notify(this.stayInDrawingMode ? 'Mode Tetap Menggambar aktif.' : 'Mode Tetap Menggambar mati.');
  };

  CandleChart.prototype.setDrawingsLocked = function (locked) {
    this.drawingsLocked = Boolean(locked);
    this.renderDrawings();
    this.notify(this.drawingsLocked ? 'Semua objek gambar dikunci.' : 'Kunci objek gambar dibuka.');
  };

  CandleChart.prototype.setDrawingsHidden = function (hidden) {
    this.drawingsHidden = Boolean(hidden);
    if (this.drawingsHidden) this.selectedId = null;
    this.renderDrawings();
    this.notify(this.drawingsHidden ? 'Semua objek gambar disembunyikan.' : 'Objek gambar ditampilkan kembali.');
  };

  CandleChart.prototype.toggleDrawingVisibility = function (id) {
    var d = this.drawings.find(function (item) { return item.id === id; });
    if (!d) return;
    this.remember();
    d.visible = d.visible === false;
    if (d.visible === false && this.selectedId === id) this.selectedId = null;
    this.saveDrawings();
    this.renderDrawings();
    this.notify(d.visible ? 'Objek ditampilkan.' : 'Objek disembunyikan.');
  };

  CandleChart.prototype.toggleDrawingLock = function (id) {
    var d = this.drawings.find(function (item) { return item.id === id; });
    if (!d) return;
    this.remember();
    d.locked = !d.locked;
    this.saveDrawings();
    this.renderDrawings();
    this.notify(d.locked ? 'Objek dikunci.' : 'Kunci objek dibuka.');
  };

  CandleChart.prototype.deleteDrawingById = function (id) {
    var exists = this.drawings.some(function (item) { return item.id === id; });
    if (!exists) return false;
    this.remember();
    this.drawings = this.drawings.filter(function (item) { return item.id !== id; });
    if (this.selectedId === id) this.selectedId = null;
    this.saveDrawings();
    this.renderDrawings();
    this.notify('Objek dihapus.');
    return true;
  };

  CandleChart.prototype.getSelectedDrawing = function () {
    var id = this.selectedId;
    if (!id) return null;
    return this.drawings.find(function (item) { return item.id === id; }) || null;
  };

  CandleChart.prototype.setIndicators = function (patch) {
    this.indicators = Object.assign({}, this.indicators, patch || {});
    if (this.openChartsPlugins && this.openChartsPlugins.sessionBreaks) {
      this.openChartsPlugins.sessionBreaks.setVisible(Boolean(this.indicators.sessions));
    }
    this.syncIndicatorSeries();
    this.renderDrawings();
  };

  CandleChart.prototype.syncIndicatorSeries = function () {
    var indApi = root.AmyReplayIndicators;
    if (!indApi || !this.chart) return;
    var active = this.indicators || {};
    var candles = this.candles || [];
    var dataMap = {};

    if (active.ema20) dataMap.ema20 = indApi.computeEMA(candles, 20);
    if (active.ema50) dataMap.ema50 = indApi.computeEMA(candles, 50);
    if (active.ema200) dataMap.ema200 = indApi.computeEMA(candles, 200);
    if (active.vwap) dataMap.vwap = indApi.computeIntradayVWAP(candles);
    if (active.bb) {
      var bb = indApi.computeBollingerBands(candles, 20, 2);
      dataMap.bbUpper = bb.upper;
      dataMap.bbMiddle = bb.middle;
      dataMap.bbLower = bb.lower;
    }

    var self = this;
    Object.keys(INDICATOR_META).forEach(function (key) {
      var points = dataMap[key];
      if (!points) {
        if (self.indicatorSeries[key]) {
          try { self.chart.removeSeries(self.indicatorSeries[key]); } catch (_) {}
          delete self.indicatorSeries[key];
        }
        return;
      }
      if (!self.indicatorSeries[key]) {
        var meta = INDICATOR_META[key];
        self.indicatorSeries[key] = self.chart.addLineSeries({
          color: meta.color,
          lineWidth: meta.width,
          lineStyle: meta.style,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false
        });
      }
      self.indicatorSeries[key].setData(points);
    });
  };

  CandleChart.prototype.setCutMode = function (enabled, fullCandles, onSelect) {
    if (!enabled) {
      if (!this.cutMode) return;
      var saved = this.cutMode.savedCandles;
      var savedFollow = this.cutMode.savedFollow;
      this.cutMode = null;
      this.overlay.classList.remove('is-cutting');
      this.followReplay = savedFollow;
      if (Array.isArray(saved) && saved.length) {
        this.setCandles(saved, false);
      }
      this.setTool(null);
      this.onCutModeChange(false);
      this.renderDrawings();
      return;
    }
    var full = Array.isArray(fullCandles) && fullCandles.length ? fullCandles : this.candles.slice();
    this.cutMode = {
      active: true,
      savedCandles: this.candles.slice(),
      savedFollow: this.followReplay,
      fullCandles: full,
      hoverX: null,
      hoverBar: null,
      onSelect: typeof onSelect === 'function' ? onSelect : function () {}
    };
    this.selectedId = null;
    this.activeTool = null;
    this.measureBox = null;
    this.setCandles(full, 'fit-all');
    this.overlay.classList.remove('is-panning', 'is-drawing', 'is-selecting');
    this.overlay.classList.add('is-cutting');
    this.overlay.setAttribute('aria-hidden', 'false');
    this.onCutModeChange(true);
    this.renderDrawings();
    this.notify('Mode Potong Bar aktif: klik candle mana saja untuk memulai Replay dari titik tersebut (Esc untuk batal).');
  };

  CandleChart.prototype.exportSnapshotDataUrl = function (metaLabel) {
    var w = Math.max(300, this.container.clientWidth || 800);
    var h = Math.max(240, this.container.clientHeight || 480);
    var dpr = Math.min(2, root.devicePixelRatio || 1);
    var out = document.createElement('canvas');
    out.width = Math.round(w * dpr);
    out.height = Math.round(h * dpr);
    var ctx = out.getContext('2d');
    if (!ctx) return null;
    ctx.scale(dpr, dpr);

    var isLight = typeof document !== 'undefined' && document.documentElement.dataset.amyfxTheme === 'light';
    ctx.fillStyle = isLight ? '#ffffff' : '#0b111a';
    ctx.fillRect(0, 0, w, h);

    var containerRect = this.container.getBoundingClientRect();
    var canvases = this.host.querySelectorAll('canvas');
    canvases.forEach(function (cv) {
      try {
        var r = cv.getBoundingClientRect();
        ctx.drawImage(cv, r.left - containerRect.left, r.top - containerRect.top, r.width, r.height);
      } catch (_) {}
    });

    // Stamp subtle header label
    ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.72)' : 'rgba(248, 250, 252, 0.78)';
    ctx.font = '700 12px Inter, system-ui, sans-serif';
    ctx.fillText(String(metaLabel || 'Amy FX Backtest Replay · XAU/USD'), 12, 20);

    return new Promise(function (resolve) {
      try {
        var svgData = new XMLSerializer().serializeToString(this.overlay);
        var blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var img = new Image();
        img.onload = function () {
          try { ctx.drawImage(img, 0, 0, this.plotWidth(), this.plotHeight()); } catch (_) {}
          URL.revokeObjectURL(url);
          try { resolve(out.toDataURL('image/png')); } catch (_) { resolve(null); }
        }.bind(this);
        img.onerror = function () {
          URL.revokeObjectURL(url);
          try { resolve(out.toDataURL('image/png')); } catch (_) { resolve(null); }
        };
        img.src = url;
      } catch (_) {
        try { resolve(out.toDataURL('image/png')); } catch (__) { resolve(null); }
      }
    }.bind(this));
  };

  CandleChart.prototype.applyTheme = function (theme) {
    var isLight = String(theme || '').toLowerCase() === 'light';
    if (this.chart) {
      this.chart.applyOptions({
        layout: {
          background: { color: isLight ? '#ffffff' : '#0b111a' },
          textColor: isLight ? '#334155' : '#a8b3c4'
        },
        grid: {
          vertLines: { color: isLight ? '#e8eef5' : '#17202d' },
          horzLines: { color: isLight ? '#e8eef5' : '#17202d' }
        },
        rightPriceScale: { borderColor: isLight ? '#cbd5e1' : '#263244' },
        timeScale: { borderColor: isLight ? '#cbd5e1' : '#263244' }
      });
    }
    if (this.series) {
      var up = isLight ? '#0d9488' : '#2dd4bf';
      var down = isLight ? '#e11d48' : '#fb7185';
      var bg = isLight ? '#ffffff' : '#0b111a';
      if (this.chartStyle === 'hollow') {
        this.series.applyOptions({ upColor: bg, downColor: down, borderUpColor: up, borderDownColor: down, wickUpColor: up, wickDownColor: down });
      } else if (this.chartStyle === 'line') {
        this.series.applyOptions({ color: isLight ? '#b45309' : '#facc15' });
      } else if (this.chartStyle === 'area') {
        this.series.applyOptions({ lineColor: up });
      } else if (this.chartStyle === 'bars') {
        this.series.applyOptions({ upColor: up, downColor: down });
      } else {
        this.series.applyOptions({ upColor: up, downColor: down, wickUpColor: up, wickDownColor: down });
      }
    }
    this.scheduleDrawingSync();
  };

  CandleChart.prototype.loadDrawings = function () {
    if (!this.storageKey) return [];
    try {
      var value = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
      if (!Array.isArray(value)) return [];
      return value.map(this.model.normalizeDrawing).filter(Boolean);
    } catch (_) { return []; }
  };

  CandleChart.prototype.saveDrawings = function () {
    if (this.options.onSavedDrawings) this.options.onSavedDrawings();
    if (!this.storageKey) return;
    try { localStorage.setItem(this.storageKey, JSON.stringify(this.drawings)); } catch (_) {}
  };

  CandleChart.prototype.remember = function () {
    this.redoHistory = [];
    this.history.push(JSON.stringify(this.drawings));
    if (this.history.length > 30) this.history.shift();
  };

  CandleChart.prototype.notify = function (message) {
    this.onDrawingState({
      activeTool: this.activeTool,
      selectedId: this.selectedId,
      selectedDrawing: this.getSelectedDrawing(),
      count: this.drawings.length,
      followReplay: this.followReplay,
      stayInDrawingMode: this.stayInDrawingMode,
      magnetMode: this.magnetMode,
      drawingsLocked: this.drawingsLocked,
      drawingsHidden: this.drawingsHidden,
      chartStyle: this.chartStyle,
      priceScaleMode: this.priceScaleMode,
      cutMode: Boolean(this.cutMode && this.cutMode.active),
      message: String(message || '')
    });
  };

  CandleChart.prototype.plotWidth = function () {
    var value = Number(this.chart.timeScale().width());
    if (Number.isFinite(value) && value > 0) return value;
    var scaleWidth = Number(this.chart.priceScale('right').width()) || 92;
    return Math.max(1, (this.container.clientWidth || 800) - scaleWidth);
  };

  CandleChart.prototype.plotHeight = function () {
    var height = this.container.clientHeight || Number(this.options.height || 520);
    var axisHeight = this.options.blind ? 0 : Number(this.chart.timeScale().height()) || 26;
    return Math.max(1, height - axisHeight);
  };

  CandleChart.prototype.syncOverlaySize = function () {
    var width = Math.max(1, this.plotWidth());
    var height = Math.max(1, this.plotHeight());
    if (this._lastOverlayW === width && this._lastOverlayH === height) return;
    this._lastOverlayW = width;
    this._lastOverlayH = height;
    this.overlay.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    this.overlay.setAttribute('width', width);
    this.overlay.setAttribute('height', height);
    this.overlay.style.width = width + 'px';
    this.overlay.style.height = height + 'px';
  };

  CandleChart.prototype.scheduleLiveSync = function () {
    if (this.liveSyncFrame != null || this.drawingSyncFrame != null) return;
    var self = this;
    var requestFrame = root.requestAnimationFrame || function (callback) { return setTimeout(callback, 0); };
    this.liveSyncFrame = requestFrame(function () {
      self.liveSyncFrame = null;
      self.renderLiveLayer();
    });
  };

  CandleChart.prototype.scheduleDrawingSync = function () {
    if (this.drawingSyncFrame != null) return;
    if (this.liveSyncFrame != null) {
      var cancelFrame = root.cancelAnimationFrame || clearTimeout;
      cancelFrame(this.liveSyncFrame);
      this.liveSyncFrame = null;
    }
    var self = this;
    var requestFrame = root.requestAnimationFrame || function (callback) { return setTimeout(callback, 0); };
    this.drawingSyncFrame = requestFrame(function () {
      self.drawingSyncFrame = null;
      self.renderDrawings();
    });
  };

  CandleChart.prototype.handleChartTransform = function (event) {
    if (event && event.type === 'pointermove' && !event.buttons && !event.pressure && event.pointerType !== 'touch') return;
    this.scheduleDrawingSync();
  };

  CandleChart.prototype.preferredVisibleBarCount = function () {
    var width = this.plotWidth();
    return clamp(Math.round(width / 6.5), 42, 105);
  };

  CandleChart.prototype.focusCursorWindow = function (options) {
    options = options || {};
    if (!this.chart) return;
    if (options.follow !== false) {
      this.followReplay = true;
      this.chart.applyOptions({
        rightPriceScale: { autoScale: true },
        timeScale: { shiftVisibleRangeOnNewBar: true }
      });
    } else {
      this.chart.applyOptions({ rightPriceScale: { autoScale: true } });
    }
    var scale = this.chart.timeScale();
    if (this.candles.length) {
      var target = computeCursorVisibleRange(
        this.candles.length,
        options.bars || this.preferredVisibleBarCount(),
        options.rightOffset != null ? options.rightOffset : 5
      );
      if (target && scale && typeof scale.setVisibleLogicalRange === 'function') {
        scale.setVisibleLogicalRange(target);
      } else if (scale && typeof scale.fitContent === 'function') {
        scale.fitContent();
      }
    }
    this.syncOverlaySize();
    this.renderDrawings();
  };

  CandleChart.prototype.ensureCursorVisibleForPlayback = function () {
    if (!this.chart) return;
    var scale = this.chart.timeScale();
    var range = scale.getVisibleLogicalRange && scale.getVisibleLogicalRange();
    var span = range && range.to - range.from;
    var lastIdx = this.candles.length - 1;
    // Resuming follow must not reset the price scale, pinch zoom or right margin.
    if (!this.followReplay) {
      this.followReplay = true;
      this.chart.applyOptions({ timeScale: { shiftVisibleRangeOnNewBar: true } });
    }
    if (lastIdx < 0) return;
    if (!range || !Number.isFinite(span) || span <= 0) {
      this.focusCursorWindow({ follow: true });
    } else if ((range.to < lastIdx || range.from > lastIdx) && scale.setVisibleLogicalRange) {
      var targetTo = lastIdx + Math.min(5, span / 4);
      scale.setVisibleLogicalRange({ from: targetTo - span, to: targetTo });
      this.scheduleDrawingSync();
    }
  };

  CandleChart.prototype.resize = function () {
    var cw = this.container.clientWidth;
    var ch = this.container.clientHeight;
    if (!cw && !ch) return;
    var compact = document.body.classList.contains('rs-active');
    var width = Math.max(compact ? 1 : 240, cw || 800);
    var height = compact ? Math.max(1,ch) : document.body.classList.contains('replay-fullscreen')
      ? Math.max(100, ch || 320)
      : Math.max(200, Number(this.options.height || ch || 480));
    this.chart.applyOptions({
      width: width,
      height: height,
      layout: { fontSize: compact && width < 270 ? 10 : 12 },
      rightPriceScale: { minimumWidth: compact ? (width < 270 ? 52 : 68) : width <= 420 ? 84 : 92, entireTextOnly: true, visible: true }
    });
    this.syncOverlaySize();
    this.renderDrawings();
  };

  CandleChart.prototype.setCandles = function (candles, fit) {
    var safe = (Array.isArray(candles) ? candles : []).map(function (candle) {
      return { ...(Number.isFinite(candle.lastSourceTime)?{lastSourceTime:candle.lastSourceTime}:{}),time: Number(candle.time), open: Number(candle.open), high: Number(candle.high), low: Number(candle.low), close: Number(candle.close), ...(Number.isFinite(candle.volume)?{volume:candle.volume}:{}) };
    }).filter(function (candle) {
      return [candle.time, candle.open, candle.high, candle.low, candle.close].every(Number.isFinite);
    }).sort(function (a, b) { return a.time - b.time; });
    // Defer data changes while an object is being dragged: its TIME/PRICE
    // conversion must use one unchanged scale until the pointer is released.
    if (this.dragState || this.gestureStart || this.draftPath) {
      this.pendingCandles = { candles: safe, fit: fit };
      return;
    }
    var scale = this.chart.timeScale();
    var range = scale.getVisibleLogicalRange ? scale.getVisibleLogicalRange() : null;
    var previous = this.candles;
    var unique = [];
    safe.forEach(function (bar) {
      if (unique.length && unique[unique.length - 1].time === bar.time) unique[unique.length - 1] = bar;
      else unique.push(bar);
    });
    safe = unique;
    var incremental = fit === false && previous.length > 0 && safe.length >= previous.length;
    for (var i = 0; incremental && i < previous.length; i += 1) {
      var old = previous[i], next = safe[i];
      if (old.time !== next.time || (i < previous.length - 1 &&
        (old.open !== next.open || old.high !== next.high || old.low !== next.low || old.close !== next.close))) incremental = false;
    }
    this.candles = safe;
    root.AmyIndicators?.update(this);
    if (incremental) {
      // The native scale already follows appended bars. A second range write here
      // used to periodically jump several bars, especially with zero right margin.
      var tail = previous[previous.length - 1];
      var nextTail = safe[previous.length - 1];
      var reviseTail = tail.open !== nextTail.open || tail.high !== nextTail.high ||
        tail.low !== nextTail.low || tail.close !== nextTail.close;
      for (var j = previous.length - (reviseTail ? 1 : 0); j < safe.length; j += 1) {
        if(this.chartStyle === 'heikin'){
          this.heikinBars[j]=heikinBar(safe[j],this.heikinBars[j-1]);
          this.series.update(this.heikinBars[j]);
        } else this.series.update(this.formatSeriesPoint(safe[j]));
      }
    } else this.series.setData(this.displaySeries(safe));
    this.syncIndicatorSeries();
    if (fit === 'fit-all' && safe.length) {
      this.chart.applyOptions({ rightPriceScale: { autoScale: true } });
      scale.fitContent();
    } else if (fit !== false && safe.length) {
      this.focusCursorWindow({ follow: true });
    } else if (!incremental && safe.length && scale.setVisibleLogicalRange) {
      var guarded = guardVisibleLogicalRange(
        range,
        previous.length,
        safe.length,
        this.followReplay,
        this.preferredVisibleBarCount(),
        5
      );
      if (guarded) scale.setVisibleLogicalRange(guarded);
    }
    if (this.options?.studio) return this.scheduleDrawingSync();
    this.syncOverlaySize();
    this.renderDrawings();
    var self = this;
    (root.requestAnimationFrame || function (callback) { return setTimeout(callback, 0); })(function () {
      self.syncOverlaySize();
      self.renderDrawings();
    });
  };

  CandleChart.prototype.fitStudyRange = function (count) {
    var total = Number(count || this.candles.length || 0);
    if (!total || !this.chart) return;
    var scale = this.chart.timeScale();
    if (scale && typeof scale.setVisibleLogicalRange === 'function') {
      scale.setVisibleLogicalRange({ from: -0.8, to: total + 0.8 });
    } else if (scale && typeof scale.fitContent === 'function') {
      scale.fitContent();
    }
    this.syncOverlaySize();
    this.renderDrawings();
  };

  CandleChart.prototype.flushPendingCandles = function () {
    var pending = this.pendingCandles;
    this.pendingCandles = null;
    if (pending) this.setCandles(pending.candles, pending.fit);
  };

  CandleChart.prototype.goToCursor = function () {
    this.focusCursorWindow({ follow: true });
  };

  CandleChart.prototype.redo = function () {
    if (!this.redoHistory.length) return false;
    this.history.push(JSON.stringify(this.drawings));
    this.drawings = JSON.parse(this.redoHistory.pop()).map(this.model.normalizeDrawing).filter(Boolean);
    this.selectedId = null;
    this.saveDrawings();
    this.renderDrawings();
    this.notify('Perubahan gambar diterapkan kembali.');
    return true;
  };

  CandleChart.prototype.setDrawingTimeBoundary = function (timestamp) {
    var value = Number(timestamp);
    this.drawingTimeBoundary = timestamp != null && Number.isFinite(value) ? value : null;
    var selected = this.drawings.find(function (drawing) { return drawing.id === this.selectedId; }, this);
    var selectionCleared = Boolean(selected && !this.isDrawingVisible(selected));
    if (selectionCleared) this.selectedId = null;
    if(this.options.studio) this.scheduleDrawingSync(); else this.renderDrawings();
    if (selectionCleared) this.notify('Drawing setelah cursor replay disembunyikan.');
  };

  CandleChart.prototype.isDrawingVisible = function (drawing, ignoreFrame) {
    if (!ignoreFrame && drawing && drawing.frames && drawing.frames.length && root.AmyPracticeCore &&
      !drawing.frames.some(function(tf){return root.AmyPracticeCore.timeframeSeconds(tf) === this.options.timeframeSeconds;},this)) return false;
    if (!drawing || this.drawingTimeBoundary == null) return Boolean(drawing);
    if (this.options.allowDrawingProjection && drawing.replayCreatedAt != null) return drawing.replayCreatedAt <= this.drawingTimeBoundary;
    return drawing.points.every(function (point) { return Number(point.time) <= this.drawingTimeBoundary; }, this);
  };

  CandleChart.prototype.updateCandle = function (candle) {
    if (!candle) return;
    var value = { time: Number(candle.time), open: Number(candle.open), high: Number(candle.high), low: Number(candle.low), close: Number(candle.close) };
    if (![value.time, value.open, value.high, value.low, value.close].every(Number.isFinite)) return;
    var last = this.candles.length ? this.candles[this.candles.length - 1] : null;
    if (last && value.time < last.time) return;
    if (last && value.time === last.time) this.candles[this.candles.length - 1] = value;
    else this.candles.push(value);
    this.series.update(this.formatSeriesPoint(value));
    this.syncIndicatorSeries();
    this.syncOverlaySize();
    this.renderDrawings();
  };

  CandleChart.prototype.setTool = function (tool) {
    if (this.cutMode && this.cutMode.active && tool !== null) {
      this.setCutMode(false);
    }
    var requested = (tool === 'select' || tool === 'measure') ? tool : this.model.normalizeType(tool);
    this.activeTool = requested || null;
    this.tapAnchor = null;
    this.gestureStart = null;
    this.hoverPoint = null;
    this.draftPoints = [];
    this.draftPath = null;
    this.dragState = null;
    this.gesturePointerId = null;
    if (this.activeTool !== 'measure') this.measureBox = null;
    this.flushPendingCandles();
    if (this.activeTool !== 'select') this.selectedId = null;
    this.overlay.classList.toggle('is-panning', !this.activeTool && !(this.cutMode && this.cutMode.active));
    this.overlay.classList.toggle('is-drawing', Boolean(this.activeTool && this.activeTool !== 'select'));
    this.overlay.classList.toggle('is-selecting', this.activeTool === 'select');
    this.overlay.setAttribute('aria-hidden', (this.activeTool || (this.cutMode && this.cutMode.active)) ? 'false' : 'true');
    this.renderDrawings();
    this.notify(this.activeTool ? ((TOOL_LABELS[this.activeTool] || this.activeTool) + ' aktif.') : 'Gesture chart aktif.');
  };

  CandleChart.prototype.clearDrawings = function () {
    if (this.drawings.length) this.remember();
    this.drawings = [];
    this.selectedId = null;
    this.saveDrawings();
    this.setTool(null);
    this.notify('Semua gambar dihapus.');
  };

  CandleChart.prototype.selectDrawing = function (id) {
    var drawing = this.drawings.find(function (item) { return item.id === id; });
    if (!drawing || !this.isDrawingVisible(drawing)) return;
    this.selectedId = id;
    this.setTool('select');
    this.notify('Objek dipilih. Seret bagian tengah atau pegangan putih di tepinya.');
  };

  CandleChart.prototype.duplicateSelected = function () {
    var drawing = this.drawings.find(function (item) { return item.id === this.selectedId; }, this);
    if (!drawing) return;
    var copy = this.model.normalizeDrawing(Object.assign({},drawing,{id:null,locked:false,createdAt:Date.now(),replayCreatedAt:this.drawingTimeBoundary}));
    this.remember();
    this.drawings.push(copy);
    this.saveDrawings();
    this.selectDrawing(copy.id);
  };

  CandleChart.prototype.deleteSelected = function () {
    if (!this.selectedId) {
      this.notify('Pilih satu gambar terlebih dahulu.');
      return false;
    }
    this.remember();
    var id = this.selectedId;
    this.drawings = this.drawings.filter(function (drawing) { return drawing.id !== id; });
    this.selectedId = null;
    this.saveDrawings();
    this.renderDrawings();
    this.notify('Gambar terpilih dihapus.');
    return true;
  };

  CandleChart.prototype.undo = function () {
    if (!this.history.length) {
      this.notify('Belum ada perubahan gambar untuk diurungkan.');
      return false;
    }
    this.redoHistory.push(JSON.stringify(this.drawings));
    var previous = JSON.parse(this.history.pop() || '[]');
    this.drawings = previous.map(this.model.normalizeDrawing).filter(Boolean);
    this.selectedId = null;
    this.saveDrawings();
    this.renderDrawings();
    this.notify('Perubahan gambar diurungkan.');
    return true;
  };

  CandleChart.prototype.addDrawing = function (type, points, text) {
    var drawing = this.model.create(type, points, { text: text, style: this.drawingStyle, replayCreatedAt: this.options.allowDrawingProjection ? this.drawingTimeBoundary : null });
    if (!drawing) {
      this.notify('Titik gambar belum lengkap.');
      return null;
    }
    var position = this.model.positionStats(drawing);
    if (position && !position.valid) {
      this.setTool(type);
      this.notify(type === 'longPosition' ? 'LONG: mulai Entry, lalu TP di atas dan SL di bawah Entry.' : 'SHORT: mulai Entry, lalu TP di bawah dan SL di atas Entry.');
      return null;
    }
    if (!this.isDrawingVisible(drawing)) {
      this.notify('Drawing replay tidak boleh melewati cursor aktif.');
      return null;
    }
    this.remember();
    this.drawings.push(drawing);
    this.saveDrawings();
    this.selectedId = drawing.id;
    this.setTool(this.stayInDrawingMode ? type : 'select');
    this.notify((TOOL_LABELS[drawing.type] || drawing.type) + ' tersimpan dan siap digeser atau diedit.');
    return drawing;
  };

  CandleChart.prototype.timeToX = function (timestamp) {
    var target = Number(timestamp);
    if (!Number.isFinite(target)) return null;
    var direct = this.chart.timeScale().timeToCoordinate(target);
    if (direct != null) return Number(direct);
    var items = this.candles;
    if (!items.length) return null;
    if (this.options.allowDrawingProjection) {
      var last = items.length - 1;
      var step = Number(this.options.timeframeSeconds) || (last > 0 ? items[last].time - items[last - 1].time : 60);
      if (target < items[0].time) return this.chart.timeScale().logicalToCoordinate((target - items[0].time) / step);
      if (target > items[last].time) return this.chart.timeScale().logicalToCoordinate(last + (target - items[last].time) / step);
    }
    var low = 0;
    var high = items.length;
    while (low < high) {
      var middle = Math.floor((low + high) / 2);
      if (items[middle].time < target) low = middle + 1;
      else high = middle;
    }
    var rightIndex = clamp(low, 0, items.length - 1);
    var leftIndex = clamp(rightIndex - (items[rightIndex].time > target ? 1 : 0), 0, items.length - 1);
    if (leftIndex === rightIndex) {
      if (rightIndex === 0 && items.length > 1) rightIndex = 1;
      else if (leftIndex === items.length - 1 && items.length > 1) leftIndex -= 1;
    }
    var left = items[leftIndex];
    var right = items[rightIndex];
    var leftX = this.chart.timeScale().timeToCoordinate(left.time);
    var rightX = this.chart.timeScale().timeToCoordinate(right.time);
    if (leftX == null || rightX == null) return null;
    if (right.time === left.time) return Number(leftX);
    return Number(leftX) + (target - left.time) / (right.time - left.time) * (Number(rightX) - Number(leftX));
  };

  CandleChart.prototype.screenPoint = function (point) {
    if (!point) return null;
    var x = this.timeToX(point.time);
    var y = this.series.priceToCoordinate(point.price);
    return x == null || y == null ? null : { x: Number(x), y: Number(y) };
  };

  CandleChart.prototype.pointFromEvent = function (event) {
    var rect = this.overlay.getBoundingClientRect();
    var x = clamp(event.clientX - rect.left, 0, this.plotWidth());
    var offset = this.options.aim && event.pointerType === 'touch' && this.activeTool && this.activeTool !== 'select' && !this.tradeLevelDrag ? 32 : 0;
    var y = clamp(event.clientY - rect.top - offset, 0, this.plotHeight());
    var scale = this.chart.timeScale();
    var time = scale.coordinateToTime(x);
    if (this.options.allowDrawingProjection && this.candles.length) {
      var logical = scale.coordinateToLogical(x);
      if (logical != null) {
        var items = this.candles, last = items.length - 1;
        var step = Number(this.options.timeframeSeconds) || (last > 0 ? items[last].time - items[last - 1].time : 60);
        if (logical < 0) time = items[0].time + logical * step;
        else if (logical > last) time = items[last].time + (logical - last) * step;
        else {
          var left = Math.floor(logical), right = Math.min(last, left + 1);
          time = items[left].time + (logical - left) * (items[right].time - items[left].time);
        }
      }
    }
    var price = this.series.coordinateToPrice(y);
    if (time == null || price == null) return null;
    if (typeof time === 'object') time = Date.UTC(time.year, time.month - 1, time.day) / 1000;
    if (this.drawingTimeBoundary != null && !this.options.allowDrawingProjection) time = Math.min(Number(time), this.drawingTimeBoundary);
    var pt = { time: Number(time), price: Number(price), x: x, y: y, snapped: false };
    var useMagnet = this.magnetMode && this.magnetMode !== 'off' && !(this.cutMode && this.cutMode.active) && this.activeTool && (this.activeTool !== 'select' || this.dragState?.mode==='point') && root.AmyReplayIndicators;
    if (useMagnet && this.candles.length) {
      var topPx = this.series.coordinateToPrice(Math.max(0, y - 18));
      var botPx = this.series.coordinateToPrice(Math.min(this.plotHeight(), y + 18));
      var tol = (topPx != null && botPx != null) ? Math.abs(Number(topPx) - Number(botPx)) : 2.5;
      var snapped = root.AmyReplayIndicators.snapPointToCandleOHLC(pt, this.candles, this.magnetMode, tol);
      if (snapped && snapped.snapped) {
        var sx = this.timeToX(snapped.time);
        var sy = this.series.priceToCoordinate(snapped.price);
        pt = {
          time: snapped.time,
          price: snapped.price,
          x: sx != null ? Number(sx) : x,
          y: sy != null ? Number(sy) : y,
          snapped: true,
          ohlcKey: snapped.ohlcKey
        };
      }
    }
    return pt;
  };

  CandleChart.prototype.svgElement = function (name, attributes) {
    var element = document.createElementNS(SVG_NS, name);
    Object.keys(attributes || {}).forEach(function (key) { element.setAttribute(key, attributes[key]); });
    return element;
  };

  CandleChart.prototype.appendLine = function (group, a, b, attributes) {
    group.appendChild(this.svgElement('line', {
      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      stroke: 'transparent', 'stroke-width': 28, 'stroke-linecap': 'round',
      'vector-effect': 'non-scaling-stroke', 'pointer-events': 'stroke', class: 'practice-drawing-hit'
    }));
    var line = this.svgElement('line', Object.assign({
      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      stroke: '#e2e8f0', 'stroke-width': 2, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke'
    }, attributes || {}));
    group.appendChild(line);
    return line;
  };

  CandleChart.prototype.appendLabel = function (group, x, y, text, options) {
    options = options || {};
    var value = String(text || '').slice(0, 80);
    var width = Math.min(Math.max(34, value.length * 6.6 + 12), Math.max(34, this.plotWidth() - 4));
    var height = 21;
    var left = clamp(Number(x), 2, Math.max(2, this.plotWidth() - width - 2));
    var top = clamp(Number(y) - height / 2, 2, Math.max(2, this.plotHeight() - height - 2));
    group.appendChild(this.svgElement('rect', {
      x: left, y: top, width: width, height: height, rx: 5,
      fill: options.background || 'rgba(8, 15, 25, .92)', stroke: options.stroke || 'rgba(148,163,184,.45)', 'stroke-width': 1
    }));
    var label = this.svgElement('text', {
      x: left + 6, y: top + 14.5, fill: options.color || '#e2e8f0', 'font-size': 11, 'font-weight': 700,
      'font-family': 'Inter, sans-serif', 'pointer-events': 'none'
    });
    label.textContent = value;
    group.appendChild(label);
  };

  CandleChart.prototype.renderPosition = function (group, drawing, points) {
    var entry = points[0];
    var target = points[1];
    var stop = points[2];
    if (!entry || !target || !stop) return;
    var endX = this.options.studio && target.x<entry.x && stop.x<entry.x ? Math.min(target.x,stop.x) : Math.max(entry.x + 12, target.x, stop.x);
    var stats = this.model.positionStats(drawing);
    var targetColor = stats.valid ? (this.options.studio ? '#27cbb0':'#22c55e') : '#94a3b8';
    var stopColor = stats.valid ? '#ef4444' : '#94a3b8';
    group.appendChild(this.svgElement('rect', {
      x: Math.min(entry.x, endX), y: Math.min(entry.y, target.y), width: Math.abs(endX - entry.x), height: Math.max(1, Math.abs(target.y - entry.y)),
      fill: targetColor, 'fill-opacity': this.options.studio ? .3 :.16, stroke: targetColor, 'stroke-width': 1
    }));
    group.appendChild(this.svgElement('rect', {
      x: Math.min(entry.x, endX), y: Math.min(entry.y, stop.y), width: Math.abs(endX - entry.x), height: Math.max(1, Math.abs(stop.y - entry.y)),
      fill: stopColor, 'fill-opacity': this.options.studio ? .3 :.14, stroke: stopColor, 'stroke-width': 1
    }));
    this.appendLine(group, { x: entry.x, y: entry.y }, { x: endX, y: entry.y }, { stroke: '#facc15', 'stroke-width': 2 });
    if(this.options.studio){
      [{y:target.y,text:'Target',color:'#5ddbc0'}, {y:entry.y,text:'Entry',color:'#f1f5fa'}, {y:stop.y,text:'Stop',color:'#ff9191'}].forEach(function(tag){
        var x=clamp(endX<entry.x?endX+10:endX-tag.text.length*6.5-18,2,Math.max(2,this.plotWidth()-58));
        var y=clamp(tag.y,10,this.plotHeight()-10);
        group.appendChild(this.svgElement('rect',{x:x,y:y-9,width:tag.text.length*6.5+10,height:18,rx:4,fill:tag.color}));
        var text=this.svgElement('text',{x:x+5,y:y+3.5,fill:'#071a20','font-size':10,'font-weight':700});
        text.textContent=tag.text;
        group.appendChild(text);
      },this);
      return;
    }
    var labels = [
      {y:entry.y,text:(drawing.type === 'longPosition' ? 'LONG' : 'SHORT') + ' · Entry ' + priceText(stats.entry) + (stats.valid ? ' · '+stats.rr.toFixed(2)+'R' : ' · TIDAK VALID'),color:'#facc15'},
      {y:target.y,text:'TP '+priceText(stats.target),color:targetColor},
      {y:stop.y,text:'SL '+priceText(stats.stop),color:stopColor}
    ].sort(function(a,b){return a.y-b.y;});
    var bottom = this.plotHeight()-13;
    labels.forEach(function(label,i){label.labelY=Math.max(13,Math.min(bottom,label.y),i?labels[i-1].labelY+24:13);});
    if(labels[2].labelY>bottom){labels[2].labelY=bottom;for(var i=1;i>=0;i--)labels[i].labelY=Math.min(labels[i].labelY,labels[i+1].labelY-24);}
    labels.forEach(function(label){this.appendLabel(group,entry.x+5,label.labelY,label.text,{stroke:label.color,color:label.color});},this);
  };

  CandleChart.prototype.renderDrawing = function (drawing, draft, rawScreenPoints) {
    var width = this.plotWidth();
    var selfRender = this;
    var points = drawing.points.map(function (pt, idx) {
      var raw = draft && Array.isArray(rawScreenPoints) ? rawScreenPoints[idx] : null;
      if (raw && Number.isFinite(Number(raw.x)) && Number.isFinite(Number(raw.y))) {
        return { x: Number(raw.x), y: Number(raw.y) };
      }
      return selfRender.screenPoint(pt);
    });
    var domain = drawing.points;
    var group = this.svgElement('g', {
      class: 'practice-drawing' + (drawing.id === this.selectedId ? ' is-selected' : '') + (draft ? ' is-draft' : ''),
      'data-drawing-id': draft ? '' : drawing.id
    });
    var style = this.model.normalizeStyle(drawing.style);
    var color = style.color || (this.options.studio && ['trend','extended','ray'].includes(drawing.type) ? '#479bff' : COLORS[drawing.type]) ||
      (document.documentElement.dataset.amyfxTheme==='light'?'#365a85':'#a2caff');
    var a = points[0];
    var b = points[1];
    var c = points[2];
    if (!a) return null;

    if (root.AmyStudioTools && root.AmyStudioTools.render(this,group,drawing,points,color)) {
      // Additional replay tools share the same style and edit handles.
    } else if (['horizontal', 'entry', 'stop', 'target'].indexOf(drawing.type) >= 0) {
      this.appendLine(group, { x: 0, y: a.y }, { x: width, y: a.y }, {
        stroke: color, 'stroke-width': drawing.type === 'horizontal' ? 1.5 : 2,
        'stroke-dasharray': drawing.type === 'horizontal' ? '6 5' : 'none'
      });
      this.appendLabel(group, width - 90, a.y, (TOOL_LABELS[drawing.type] || 'Harga') + ' ' + priceText(domain[0].price), { stroke: color, color: color });
    } else if (drawing.type === 'vertical') {
      var h = this.plotHeight();
      this.appendLine(group, { x: a.x, y: 0 }, { x: a.x, y: h }, {
        stroke: color, 'stroke-width': 1.6, 'stroke-dasharray': '5 4'
      });
      var vTimeLabel = this.options.blind ? '│' : root.AmyPracticeCore && root.AmyPracticeCore.formatWita
        ? root.AmyPracticeCore.formatWita(domain[0].time, true)
        : new Date(domain[0].time * 1000).toISOString().slice(5, 16).replace('T', ' ');
      this.appendLabel(group, a.x + 6, h - 18, vTimeLabel, { stroke: color, color: color });
    } else if (drawing.type === 'horizontalRay') {
      this.appendLine(group, a, { x: width, y: a.y }, { stroke: color, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
      this.appendLabel(group, a.x + 7, a.y - 13, 'Ray ' + priceText(domain[0].price), { stroke: color });
    } else if (drawing.type === 'trend' && b) {
      this.appendLine(group, a, b, { stroke: color, 'stroke-width': 2.2 });
    } else if (drawing.type === 'arrow' && b) {
      var markerId = 'arrow-' + drawing.id.replace(/[^a-zA-Z0-9_-]/g, '');
      var marker = this.svgElement('marker', { id: markerId, markerWidth: 8, markerHeight: 8, refX: 7, refY: 3, orient: 'auto', markerUnits: 'strokeWidth' });
      marker.appendChild(this.svgElement('path', { d: 'M0,0 L0,6 L8,3 z', fill: color }));
      group.appendChild(marker);
      this.appendLine(group, a, b, { stroke: color, 'stroke-width': 2.2, 'marker-end': 'url(#' + markerId + ')' });
    } else if (drawing.type === 'rectangle' && b) {
      group.appendChild(this.svgElement('rect', {
        x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.max(1, Math.abs(a.x - b.x)), height: Math.max(1, Math.abs(a.y - b.y)),
        fill: color, 'fill-opacity': .16, stroke: color, 'stroke-width': 1.6, 'pointer-events': 'stroke'
      }));
      group.appendChild(this.svgElement('rect', {
        x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.max(1, Math.abs(a.x - b.x)), height: Math.max(1, Math.abs(a.y - b.y)),
        fill: 'none', stroke: 'transparent', 'stroke-width': 20, 'pointer-events': 'stroke', class: 'practice-drawing-hit'
      }));
    } else if (drawing.type === 'datePriceRange' && b) {
      var rx = Math.min(a.x, b.x);
      var ry = Math.min(a.y, b.y);
      var rw = Math.max(2, Math.abs(a.x - b.x));
      var rh = Math.max(2, Math.abs(a.y - b.y));
      var stats = root.AmyReplayIndicators
        ? root.AmyReplayIndicators.computeMeasureStats(domain[0], domain[1], this.candles, this.options.timeframeSeconds)
        : null;
      var boxColor = style.color || (stats && !stats.bullish ? '#fb7185' : '#38bdf8');
      group.appendChild(this.svgElement('rect', {
        x: rx, y: ry, width: rw, height: rh, rx: 3,
        fill: boxColor, 'fill-opacity': .14, stroke: boxColor, 'stroke-width': 1.5, 'pointer-events': 'all', class: 'practice-drawing-hit'
      }));
      if (stats) {
        var sign = stats.deltaPrice >= 0 ? '+' : '';
        var topTxt = sign + priceText(stats.deltaPrice) + ' (' + sign + stats.pips.toFixed(1) + 'p · ' + sign + stats.pct.toFixed(2) + '%)';
        var botTxt = stats.bars + ' bar · ' + stats.durationLabel;
        this.appendLabel(group, rx + 4, ry > 28 ? ry - 14 : ry + rh + 14, topTxt + ' | ' + botTxt, { stroke: boxColor, color: boxColor });
      }
    } else if (drawing.type === 'circle' && b) {
      group.appendChild(this.svgElement('ellipse', {
        cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, rx: Math.max(2, Math.abs(a.x - b.x) / 2), ry: Math.max(2, Math.abs(a.y - b.y) / 2),
        fill: color, 'fill-opacity': .08, stroke: color, 'stroke-width': 1.8
      }));
    } else if (['path','highlighter','polyline'].includes(drawing.type) && points.filter(Boolean).length > 1) {
      group.appendChild(this.svgElement('polyline', {
        points: points.filter(Boolean).map(function (point) { return point.x + ',' + point.y; }).join(' '),
        fill: 'none', stroke: 'transparent', 'stroke-width': 28, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
        'vector-effect': 'non-scaling-stroke', 'pointer-events': 'stroke', class: 'practice-drawing-hit'
      }));
      group.appendChild(this.svgElement('polyline', {
        points: points.filter(Boolean).map(function (point) { return point.x + ',' + point.y; }).join(' '),
        fill: 'none', stroke: color, 'stroke-width': 2.3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
      }));
    } else if (drawing.type === 'priceRange' && b) {
      this.appendLine(group, a, b, { stroke: color, 'stroke-width': 2 });
      this.appendLine(group, { x: a.x - 7, y: a.y }, { x: a.x + 7, y: a.y }, { stroke: color });
      this.appendLine(group, { x: b.x - 7, y: b.y }, { x: b.x + 7, y: b.y }, { stroke: color });
      var delta = domain[1].price - domain[0].price;
      var percent = domain[0].price === 0 ? 0 : delta / domain[0].price * 100;
      this.appendLabel(group, (a.x + b.x) / 2 + 7, (a.y + b.y) / 2, (delta >= 0 ? '+' : '') + priceText(delta) + ' · ' + percent.toFixed(2) + '%', { stroke: color, color: color });
    } else if (drawing.type === 'fibExtension' && b) {
      this.appendLine(group,a,b,{stroke:color});
      if (c) {
        this.appendLine(group,b,c,{stroke:color,'stroke-dasharray':'4 4'});
        [0.618,1,1.272,1.618,2,2.618].forEach(function (ratio) {
          var target = domain[2].price + (domain[1].price-domain[0].price)*ratio;
          var y = this.series.priceToCoordinate(target);
          if (y == null) return;
          this.appendLine(group,{x:Math.min(a.x,c.x),y:y},{x:c.x+60,y:y},{stroke:color});
          this.appendLabel(group,c.x+4,y,ratio+' · '+priceText(target),{stroke:color});
        },this);
      }
    } else if (drawing.type === 'fibonacci' && b) {
      var left = Math.min(a.x, b.x);
      var right = Math.max(a.x, b.x);
      var self = this;
      FIB_LEVELS.forEach(function (level) {
        var levelPrice = domain[0].price + (domain[1].price - domain[0].price) * level;
        var y = self.series.priceToCoordinate(levelPrice);
        if (y == null) return;
        self.appendLine(group, { x: left, y: y }, { x: right, y: y }, {
          stroke: level === .5 || level === .705 ? '#fbbf24' : color,
          'stroke-width': level === .5 || level === .705 ? 1.7 : 1,
          'stroke-opacity': .9
        });
        self.appendLabel(group, right + 4, y, Math.round(level * 1000) / 10 + '% ' + priceText(levelPrice), { stroke: color });
      });
    } else if (drawing.type === 'parallelChannel' && b && c) {
      var dDomain = { time: domain[2].time + (domain[1].time - domain[0].time), price: domain[2].price + (domain[1].price - domain[0].price) };
      var d = this.screenPoint(dDomain);
      if (d) {
        group.appendChild(this.svgElement('polygon', {
          points: [a, b, d, c].map(function (point) { return point.x + ',' + point.y; }).join(' '),
          fill: color, 'fill-opacity': .09, stroke: 'none'
        }));
        this.appendLine(group, a, b, { stroke: color, 'stroke-width': 2 });
        this.appendLine(group, c, d, { stroke: color, 'stroke-width': 2 });
        this.appendLine(group, a, c, { stroke: color, 'stroke-width': 1, 'stroke-dasharray': '4 4', 'stroke-opacity': .7 });
      }
    } else if ((drawing.type === 'longPosition' || drawing.type === 'shortPosition') && b && c) {
      this.renderPosition(group, drawing, points);
    } else if (drawing.type === 'text') {
      this.appendLabel(group, a.x, a.y, drawing.text || 'Teks', { stroke: color, color: color });
    } else if (drawing.type === 'note') {
      group.appendChild(this.svgElement('circle', { cx: a.x, cy: a.y, r: 7, fill: color, stroke: '#111827', 'stroke-width': 2 }));
      this.appendLabel(group, a.x + 11, a.y, drawing.text || 'Catatan', { stroke: color });
    } else if (drawing.type === 'priceNote') {
      this.appendLine(group, a, { x: width, y: a.y }, { stroke: color, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' });
      this.appendLabel(group, a.x + 7, a.y, (drawing.text || 'Harga') + ' · ' + priceText(domain[0].price), { stroke: color, color: color });
    }
    if (drawing.text && !['text','priceNote','note','callout'].includes(drawing.type)) {
      var labelPoint=drawing.anchor==='end' ? c||b||a : a;
      this.appendLabel(group,labelPoint.x,labelPoint.y-15,drawing.text,{stroke:color});
    }
    if(drawing.fontSize && drawing.text) group.querySelectorAll('text').forEach(function(el){
      if(el.textContent.indexOf(drawing.text.slice(0,20))===0) el.setAttribute('font-size',drawing.fontSize);
    });
    if(drawing.fill!=null) group.querySelectorAll('[fill-opacity]').forEach(function(el){el.setAttribute('fill-opacity',drawing.fill);});
    var dashPattern = style.lineStyle === 'dashed' ? '7 5' : (style.lineStyle === 'dotted' ? '2 4' : null);
    group.querySelectorAll('[stroke]').forEach(function (element) {
      if (element.getAttribute('stroke') === 'transparent' || element.getAttribute('stroke') === 'none') return;
      element.setAttribute('stroke-width', drawing.type==='highlighter'?style.width+10:style.width);
      if (style.color) element.setAttribute('stroke', style.color);
      if (dashPattern && (element.tagName === 'line' || element.tagName === 'polyline' || element.tagName === 'rect' || element.tagName === 'ellipse')) {
        element.setAttribute('stroke-dasharray', dashPattern);
      }
    });
    group.setAttribute('opacity', drawing.type==='highlighter'?style.opacity*.32:style.opacity);
    return group;
  };

  CandleChart.prototype.setDrawingStyle = function (patch) {
    var selected = this.drawings.find(function (item) { return item.id === this.selectedId; }, this);
    this.drawingStyle = this.model.normalizeStyle(Object.assign({}, selected ? selected.style : this.drawingStyle, patch));
    if (selected) {
      this.remember();
      selected.style = this.model.normalizeStyle(this.drawingStyle);
      this.saveDrawings();
    }
    this.renderDrawings();
    this.notify(selected ? 'Style gambar tersimpan.' : 'Style untuk gambar berikutnya.');
  };

  CandleChart.prototype.renderHandles = function (drawing) {
    var self = this;
    var handles = drawing.points.map(function (point, index) { return { point: point, timeIndex: index, priceIndex: index }; });
    if (['path','highlighter'].includes(drawing.type) && handles.length > 2) handles = [handles[0], handles[handles.length - 1]];
    if (drawing.type === 'rectangle') {
      var a = drawing.points[0], b = drawing.points[1];
      handles = [
        {point:a,timeIndex:0,priceIndex:0}, {point:b,timeIndex:1,priceIndex:1},
        {point:{time:a.time,price:b.price},timeIndex:0,priceIndex:1},
        {point:{time:b.time,price:a.price},timeIndex:1,priceIndex:0},
        {point:{time:(a.time+b.time)/2,price:a.price},timeIndex:-1,priceIndex:0},
        {point:{time:(a.time+b.time)/2,price:b.price},timeIndex:-1,priceIndex:1},
        {point:{time:a.time,price:(a.price+b.price)/2},timeIndex:0,priceIndex:-1},
        {point:{time:b.time,price:(a.price+b.price)/2},timeIndex:1,priceIndex:-1}
      ];
    }
    var liveTarget = this.liveLayer || this.overlay;
    handles.forEach(function (handle) {
      var point = self.screenPoint(handle.point);
      if (!point) return;
      var attrs = { cx:point.x, cy:point.y, 'data-drawing-id':drawing.id,
        'data-point-index':handle.timeIndex, 'data-time-index':handle.timeIndex, 'data-price-index':handle.priceIndex };
      liveTarget.appendChild(self.svgElement('circle', Object.assign({}, attrs, {
        r:18, fill:'transparent', 'pointer-events':'all', class:'practice-drawing-handle-hit'
      })));
      liveTarget.appendChild(self.svgElement('circle', Object.assign({}, attrs, {
        r:6, fill:'#f8fafc', stroke:'#0ea5e9', 'stroke-width':2, class:'practice-drawing-handle'
      })));
    });
  };

  CandleChart.prototype.renderWatermark = function () {
    if (!this.watermarkText) return;
    var w = this.plotWidth();
    var h = this.plotHeight();
    var isLight = typeof document !== 'undefined' && document.documentElement.dataset.amyfxTheme === 'light';
    var txt = this.svgElement('text', {
      x: w / 2, y: h / 2 + 8,
      'text-anchor': 'middle',
      fill: isLight ? 'rgba(15, 23, 42, 0.055)' : 'rgba(226, 232, 240, 0.055)',
      'font-size': Math.max(20, Math.min(44, Math.round(w * 0.055))),
      'font-weight': 800,
      'letter-spacing': '0.08em',
      'font-family': 'Inter, system-ui, sans-serif',
      'pointer-events': 'none'
    });
    txt.textContent = this.watermarkText;
    (this.staticLayer || this.overlay).appendChild(txt);
  };

  CandleChart.prototype.renderSessionBands = function () {
    if (!this.indicators || !this.indicators.sessions || !root.AmyReplayIndicators || !this.candles.length) return;
    var bands = root.AmyReplayIndicators.computeSessionBands(this.candles);
    var h = this.plotHeight();
    var w = this.plotWidth();
    var colors = {
      Asia: 'rgba(56, 189, 248, 0.07)',
      London: 'rgba(245, 158, 11, 0.075)',
      'New York': 'rgba(45, 212, 191, 0.075)'
    };
    var strokes = { Asia: '#38bdf8', London: '#f59e0b', 'New York': '#2dd4bf' };
    var group = this.svgElement('g', { class: 'practice-session-bands', 'pointer-events': 'none' });
    var self = this;
    bands.forEach(function (band) {
      var x1 = self.timeToX(band.startTime);
      var x2 = self.timeToX(band.endTime);
      if (x1 == null && x2 == null) return;
      var left = Math.max(0, x1 != null ? x1 : 0);
      var right = Math.min(w, x2 != null ? x2 + 6 : w);
      var bw = right - left;
      if (bw < 3) return;
      group.appendChild(self.svgElement('rect', {
        x: left, y: 0, width: bw, height: h,
        fill: colors[band.session] || 'rgba(148,163,184,0.05)'
      }));
      if (bw >= 34) {
        var lbl = self.svgElement('text', {
          x: left + 5, y: 14, fill: strokes[band.session] || '#94a3b8',
          'font-size': 9.5, 'font-weight': 700, 'fill-opacity': 0.72,
          'font-family': 'Inter, sans-serif', 'pointer-events': 'none'
        });
        lbl.textContent = band.session === 'New York' ? 'NY' : band.session.toUpperCase();
        group.appendChild(lbl);
      }
    });
    (this.staticLayer || this.overlay).appendChild(group);
  };

  CandleChart.prototype.renderMeasureBox = function () {
    if (!this.measureBox || !this.measureBox.a || !this.measureBox.b) return;
    var a = this.screenPoint(this.measureBox.a);
    var b = this.screenPoint(this.measureBox.b);
    if (!a || !b) return;
    var stats = root.AmyReplayIndicators
      ? root.AmyReplayIndicators.computeMeasureStats(this.measureBox.a, this.measureBox.b, this.candles, this.options.timeframeSeconds)
      : null;
    var bullish = stats ? stats.bullish : (this.measureBox.b.price >= this.measureBox.a.price);
    var col = bullish ? '#38bdf8' : '#fb7185';
    var fill = bullish ? 'rgba(56, 189, 248, 0.16)' : 'rgba(251, 113, 133, 0.16)';
    var x = Math.min(a.x, b.x);
    var y = Math.min(a.y, b.y);
    var w = Math.max(2, Math.abs(b.x - a.x));
    var h = Math.max(2, Math.abs(b.y - a.y));
    var group = this.svgElement('g', { class: 'practice-measure-box', 'pointer-events': 'none' });
    group.appendChild(this.svgElement('rect', {
      x: x, y: y, width: w, height: h, rx: 3, fill: fill, stroke: col, 'stroke-width': 1.4
    }));
    group.appendChild(this.svgElement('line', {
      x1: a.x, y1: y + h / 2, x2: b.x, y2: y + h / 2, stroke: col, 'stroke-width': 1.1, 'stroke-dasharray': '4 3'
    }));
    group.appendChild(this.svgElement('line', {
      x1: x + w / 2, y1: a.y, x2: x + w / 2, y2: b.y, stroke: col, 'stroke-width': 1.1, 'stroke-dasharray': '4 3'
    }));
    if (stats) {
      var sign = stats.deltaPrice >= 0 ? '+' : '';
      var line1 = sign + priceText(stats.deltaPrice) + ' (' + sign + stats.pips.toFixed(1) + ' pips · ' + sign + stats.pct.toFixed(2) + '%)';
      var line2 = stats.bars + ' bar · ' + stats.durationLabel;
      var labelY = bullish ? Math.max(28, y - 16) : Math.min(this.plotHeight() - 16, y + h + 16);
      this.appendLabel(group, x + w / 2 - 90, labelY, line1 + '  |  ' + line2, {
        stroke: col, color: '#f8fafc', background: bullish ? 'rgba(12, 74, 110, 0.94)' : 'rgba(136, 19, 55, 0.94)'
      });
    }
    (this.liveLayer || this.overlay).appendChild(group);
  };

  CandleChart.prototype.renderCutOverlay = function () {
    if (!this.cutMode || !this.cutMode.active) return;
    var w = this.plotWidth();
    var h = this.plotHeight();
    var group = this.svgElement('g', { class: 'practice-cut-overlay', 'pointer-events': 'none' });
    var hx = this.cutMode.hoverX;
    if (hx != null) {
      group.appendChild(this.svgElement('rect', {
        x: hx, y: 0, width: Math.max(0, w - hx), height: h,
        fill: 'rgba(15, 23, 42, 0.56)'
      }));
      group.appendChild(this.svgElement('line', {
        x1: hx, y1: 0, x2: hx, y2: h,
        stroke: '#38bdf8', 'stroke-width': 2, 'stroke-dasharray': '6 4'
      }));
      var bar = this.cutMode.hoverBar;
      var tsLabel = this.options.blind ? 'Pilih bar' : bar && root.AmyPracticeCore && root.AmyPracticeCore.formatWita
        ? root.AmyPracticeCore.formatWita(bar.time, true)
        : 'Klik untuk potong di sini';
      this.appendLabel(group, hx - 74, 24, '✂ Potong: ' + tsLabel, {
        stroke: '#38bdf8', color: '#e0f2fe', background: 'rgba(12, 74, 110, 0.95)'
      });
    } else {
      this.appendLabel(group, Math.max(12, w / 2 - 150), 24, '✂ Geser & klik candle untuk memilih titik mulai Replay', {
        stroke: '#38bdf8', color: '#e0f2fe', background: 'rgba(12, 74, 110, 0.95)'
      });
    }
    (this.liveLayer || this.overlay).appendChild(group);
  };

  CandleChart.prototype.renderLiveLayer = function () {
    if (!this.overlay || !this.series) return;
    var live = this.liveLayer || this.overlay;
    if (this.liveLayer) {
      while (live.firstChild) live.removeChild(live.firstChild);
    }
    var self = this;
    if (this.activeTool==='polyline' && this.draftPoints.length) {
      var chain=this.draftPoints.concat(this.hoverPoint?[this.hoverPoint]:[]);
      var poly=this.model.create('polyline',chain,{style:this.drawingStyle});
      if(poly)live.appendChild(this.renderDrawing(poly,true));
    } else if (this.draftPath && this.draftPath.length > 1) {
      var pathDraft = this.model.create(this.activeTool, this.draftPath, { style: this.drawingStyle });
      var pathGroup = pathDraft && this.renderDrawing(pathDraft, true, this.draftPath);
      if (pathGroup) live.appendChild(pathGroup);
    } else if (this.gestureStart && this.hoverPoint && this.activeTool && this.activeTool !== 'select' && this.activeTool !== 'measure') {
      var previewRaw = this.draftPoints.length ? this.draftPoints.concat([this.hoverPoint]) : [this.gestureStart, this.hoverPoint];
      var required = this.model.requiredPoints(this.activeTool);
      if (previewRaw.length >= required) {
        var slicedRaw = required===1 ? [this.hoverPoint] : previewRaw.slice(0, required);
        var preview = this.model.create(this.activeTool, slicedRaw, { style: this.drawingStyle });
        var previewGroup = preview && this.renderDrawing(preview, true, slicedRaw);
        if (previewGroup) live.appendChild(previewGroup);
      }
    } else if (this.draftPoints.length === 2 && this.hoverPoint && this.activeTool && this.activeTool !== 'measure') {
      var thirdRaw = this.draftPoints.concat([this.hoverPoint]);
      var thirdPreview = this.model.create(this.activeTool, thirdRaw, { style: this.drawingStyle });
      var thirdGroup = thirdPreview && this.renderDrawing(thirdPreview, true, thirdRaw);
      if (thirdGroup) live.appendChild(thirdGroup);
    }
    if (this.hoverPoint && this.hoverPoint.snapped && this.activeTool && this.activeTool !== 'select') {
      live.appendChild(this.svgElement('circle', {
        cx: this.hoverPoint.x, cy: this.hoverPoint.y, r: 5.5,
        fill: 'rgba(250, 204, 21, 0.25)', stroke: '#facc15', 'stroke-width': 1.8, 'pointer-events': 'none'
      }));
    }
    if(this.options.studio && this.hoverPoint && this.gestureStart && this.activeTool!=='measure'){
      var aim=this.hoverPoint;
      var stamp=this.options.blind ? '' : new Date((aim.time+28800)*1000).toISOString().slice(11,16)+' · ';
      this.appendLabel(live,aim.x-48,aim.y-30,stamp+priceText(aim.price),{stroke:'#f4d397'});
      live.appendChild(this.svgElement('circle',{cx:aim.x,cy:aim.y,r:5,fill:'#f4d397','pointer-events':'none'}));
    }
    if(this.tapAnchor && !this.gestureStart){
      var pin=this.screenPoint(this.tapAnchor);
      if(pin) live.appendChild(this.svgElement('circle',{cx:pin.x,cy:pin.y,r:5,fill:'#f4d397'}));
    }
    this.renderMeasureBox();
    this.renderCutOverlay();
    var selected = this.drawings.find(function (drawing) { return drawing.id === self.selectedId; });
    var selectable = !this.drawingsHidden && this.activeTool === 'select' && selected && selected.visible !== false && this.isDrawingVisible(selected);
    var hasExternalFloatingBar = typeof document !== 'undefined' && Boolean(document.getElementById('tvFloatingObjBar'));
    this.deleteButton.hidden = hasExternalFloatingBar || !selectable || Boolean(this.dragState || this.gestureStart);
    if(selectable && this.dragState && this.dragState.remembered && this.options.studio){
      var old=this.staticLayer.querySelector('.practice-drawing.is-selected');
      var updated=this.renderDrawing(selected,false);
      if(old && updated) old.replaceWith(updated);
    }
    if (selectable && !this.drawingsLocked && !selected.locked) this.renderHandles(selected);
  };

  CandleChart.prototype.renderDrawings = function () {
    root.AmyIndicators?.paint(this);
    if (!this.overlay || !this.series) return;
    this.syncOverlaySize();
    var target = this.staticLayer || this.overlay;
    while (target.firstChild) target.removeChild(target.firstChild);
    var self = this;
    this.renderSessionBands();
    this.renderWatermark();
    root.AmyReplayMap?.draw(this);
    if (this.studyZone) {
      this.renderStudyZone(this.studyZone);
    }
    if (!this.drawingsHidden) {
      this.drawings.filter(function (drawing) { return drawing.visible !== false && self.isDrawingVisible(drawing); }).forEach(function (drawing) {
        var group = self.renderDrawing(drawing, false);
        if (group) target.appendChild(group);
      });
    }
    this.renderTradeMarkers();
    this.renderTradeLevelControls();
    this.renderLiveLayer();
  };

  CandleChart.prototype.setTradeMarkers = function (markers) {
    this.tradeMarkers = Array.isArray(markers) ? markers.slice() : [];
    this.scheduleDrawingSync();
  };

  CandleChart.prototype.renderTradeMarkers = function () {
    if (!this.overlay || !this.series || !Array.isArray(this.tradeMarkers) || !this.tradeMarkers.length) return;
    var w = this.plotWidth();
    var h = this.plotHeight();
    var isLight = typeof document !== 'undefined' && document.documentElement.dataset.amyfxTheme === 'light';
    var group = this.svgElement('g', { class: 'practice-trade-markers', 'pointer-events': 'none' });
    var bars = Array.isArray(this.candles) ? this.candles : [];
    var tfSec = Number(this.options && this.options.timeframeSeconds) || 900;

    function resolveBarTime(rawTs) {
      var ts = Number(rawTs);
      if (!Number.isFinite(ts)) return null;
      if (!bars.length) return Math.floor(ts / tfSec) * tfSec;
      if (ts < Number(bars[0].time)) return ts;
      var lo = 0;
      var hi = bars.length - 1;
      var best = 0;
      while (lo <= hi) {
        var mid = (lo + hi) >> 1;
        var mt = Number(bars[mid].time);
        if (mt <= ts) {
          best = mid;
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }
      return Number(bars[best].time);
    }

    for (var i = 0; i < this.tradeMarkers.length; i += 1) {
      var m = this.tradeMarkers[i];
      if (!m) continue;
      var ex = this.timeToX(resolveBarTime(m.entryTime));
      var ey = this.series.priceToCoordinate(Number(m.entryPrice));
      if (ex == null || ey == null || !Number.isFinite(ex) || !Number.isFinite(ey)) continue;

      var isBuy = m.bias === 'BUY';
      var entryColor = isBuy ? (isLight ? '#0d9488' : '#2dd4bf') : (isLight ? '#e11d48' : '#fb7185');

      // Connector line & exit marker for closed trades
      if (m.closed && m.exitTime != null && m.exitPrice != null) {
        var xx = this.timeToX(resolveBarTime(m.exitTime));
        var xy = this.series.priceToCoordinate(Number(m.exitPrice));
        if (xx != null && xy != null && Number.isFinite(xx) && Number.isFinite(xy)) {
          var resColor = m.result === 'WIN'
            ? (isLight ? '#0d9488' : '#2dd4bf')
            : (m.result === 'LOSS' ? (isLight ? '#e11d48' : '#fb7185') : '#38bdf8');
          if ((ex >= -40 || xx >= -40) && (ex <= w + 40 || xx <= w + 40)) {
            group.appendChild(this.svgElement('line', {
              x1: ex, y1: ey, x2: xx, y2: xy,
              stroke: resColor, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', opacity: 0.85
            }));
          }
          if (xx >= -16 && xx <= w + 16 && xy >= -16 && xy <= h + 16) {
            group.appendChild(this.svgElement('circle', {
              cx: xx, cy: xy, r: 4.5,
              fill: resColor, stroke: isLight ? '#ffffff' : '#0b111a', 'stroke-width': 1.5
            }));
            var rLabel = m.result === 'BE'
              ? 'BE'
              : (m.r != null ? ((Number(m.r) >= 0 ? '+' : '') + Number(m.r).toFixed(1) + 'R') : m.result);
            var tagW = Math.max(36, rLabel.length * 6.5 + 10);
            var tagX = clamp(xx - tagW / 2, 4, w - tagW - 4);
            var tagY = xy > 26 ? xy - 22 : xy + 8;
            group.appendChild(this.svgElement('rect', {
              x: tagX, y: tagY, width: tagW, height: 16, rx: 4,
              fill: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(11,17,26,0.92)',
              stroke: resColor, 'stroke-width': 1
            }));
            var rTxt = this.svgElement('text', {
              x: tagX + tagW / 2, y: tagY + 11.5, 'text-anchor': 'middle',
              fill: resColor, 'font-size': 10, 'font-weight': 800,
              'font-family': 'JetBrains Mono, ui-monospace, monospace'
            });
            rTxt.textContent = rLabel;
            group.appendChild(rTxt);
          }
        }
      }

      if (ex < -16 || ex > w + 16 || ey < -16 || ey > h + 16) continue;
      // TradingView-style triangle execution marker
      var triPath = isBuy
        ? ('M' + ex + ',' + (ey + 4) + ' L' + (ex - 5.5) + ',' + (ey + 13) + ' L' + (ex + 5.5) + ',' + (ey + 13) + ' Z')
        : ('M' + ex + ',' + (ey - 4) + ' L' + (ex - 5.5) + ',' + (ey - 13) + ' L' + (ex + 5.5) + ',' + (ey - 13) + ' Z');
      group.appendChild(this.svgElement('path', {
        d: triPath,
        fill: entryColor,
        stroke: isLight ? '#ffffff' : '#0b111a',
        'stroke-width': 1
      }));
      var badgeTxt = this.svgElement('text', {
        x: ex, y: isBuy ? (ey + 23) : (ey - 16), 'text-anchor': 'middle',
        fill: entryColor, 'font-size': 9.5, 'font-weight': 800,
        'font-family': 'JetBrains Mono, ui-monospace, monospace'
      });
      badgeTxt.textContent = isBuy ? 'B' : 'S';
      group.appendChild(badgeTxt);
    }

    (this.staticLayer || this.overlay).appendChild(group);
  };

  CandleChart.prototype.renderTradeLevelControls = function () {
    if (!this.overlay || !this.series || !Array.isArray(this.lastTradeLevels) || !this.lastTradeLevels.length) return;
    if (this.cutMode && this.cutMode.active) return;
    var interactiveLevels = this.lastTradeLevels.filter(function (lv) { return lv && lv.tradeId; });
    if (!interactiveLevels.length) return;

    var w = this.plotWidth();
    var h = this.plotHeight();
    var isLight = typeof document !== 'undefined' && document.documentElement.dataset.amyfxTheme === 'light';
    var group = this.svgElement('g', { class: 'practice-trade-controls' });

    for (var i = 0; i < interactiveLevels.length; i += 1) {
      var lv = interactiveLevels[i];
      var isDraggingThis = this.tradeLevelDrag &&
        this.tradeLevelDrag.tradeId === lv.tradeId &&
        this.tradeLevelDrag.field === lv.field;
      var activePrice = isDraggingThis ? this.tradeLevelDrag.currentPrice : Number(lv.price);
      var y = this.series.priceToCoordinate(activePrice);
      if (y == null || !Number.isFinite(y) || y < -2 || y > h + 2) continue;

      var color = lv.color || COLORS[lv.type] || '#facc15';
      var bg = isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(13, 20, 32, 0.95)';
      var textColor = isLight ? '#0f172a' : '#f8fafc';

      // While dragging, draw high-contrast live horizontal guide line across plot
      if (isDraggingThis) {
        group.appendChild(this.svgElement('line', {
          x1: 0, y1: y, x2: w, y2: y,
          stroke: color, 'stroke-width': 2, 'stroke-dasharray': '5 3', 'pointer-events': 'none'
        }));
      }

      var labelText = lv.pillText || lv.title || '';
      if (isDraggingThis && lv.field && Number.isFinite(activePrice)) {
        var dragMetric = '';
        if (lv.refEntry != null && lv.riskDist > 0 && lv.lot > 0) {
          var diff = lv.bias === 'BUY' ? (activePrice - lv.refEntry) : (lv.refEntry - activePrice);
          var rVal = (diff / lv.riskDist) * (lv.remFrac != null ? lv.remFrac : 1);
          var usdVal = diff * lv.lot * 100;
          var pipsVal = diff * 10;
          dragMetric = ' · ' + (rVal >= 0 ? '+' : '') + rVal.toFixed(2) + 'R (' + (usdVal >= 0 ? '+' : '-') + '$' + Math.abs(usdVal).toFixed(0) + ' · ' + (pipsVal >= 0 ? '+' : '') + pipsVal.toFixed(0) + 'p)';
        }
        var prefix = lv.field === 'stopLoss' ? 'SL' : (lv.field === 'takeProfit' ? 'TP' : 'ENTRY');
        labelText = prefix + ' ' + activePrice.toFixed(2) + dragMetric;
      }

      var pillH = 22;
      var closeW = lv.canClose ? 22 : 0;
      var dragW = Math.min(w - 28 - closeW, Math.max(92, labelText.length * 6.4 + 24));
      var totalW = dragW + closeW;
      var rightPad = 8;
      var x = Math.max(8, w - totalW - rightPad);
      var pillY = clamp(y - pillH / 2, 4, h - pillH - 4);

      var pillGroup = this.svgElement('g', {
        class: 'tv-trade-pill' + (lv.draggable ? ' is-draggable' : '') + (isDraggingThis ? ' is-dragging' : ''),
        'data-trade-id': lv.tradeId,
        'data-trade-field': lv.field || '',
        'data-trade-drag': lv.draggable ? '1' : '0'
      });

      pillGroup.appendChild(this.svgElement('rect', {
        x: x, y: pillY, width: dragW, height: pillH, rx: 5,
        fill: bg, stroke: color, 'stroke-width': isDraggingThis ? 2 : 1.25
      }));

      // Left color accent tab inside pill
      pillGroup.appendChild(this.svgElement('rect', {
        x: x, y: pillY, width: 4, height: pillH, rx: 2,
        fill: color, 'pointer-events': 'none'
      }));

      if (lv.draggable) {
        var gripTxt = this.svgElement('text', {
          x: x + 11, y: pillY + 14.5, fill: color, 'font-size': 10, 'font-weight': 800,
          'pointer-events': 'none'
        });
        gripTxt.textContent = '↕';
        pillGroup.appendChild(gripTxt);
      }

      var txt = this.svgElement('text', {
        x: x + (lv.draggable ? 21 : 10), y: pillY + 14.5,
        fill: isDraggingThis ? color : textColor,
        'font-size': 10.5, 'font-weight': 700,
        'font-family': 'JetBrains Mono, ui-monospace, monospace',
        'pointer-events': 'none'
      });
      txt.textContent = labelText;
      pillGroup.appendChild(txt);
      group.appendChild(pillGroup);

      if (lv.canClose) {
        var closeGroup = this.svgElement('g', {
          class: 'tv-trade-close',
          'data-trade-close': lv.tradeId
        });
        closeGroup.appendChild(this.svgElement('rect', {
          x: x + dragW + 2, y: pillY, width: 20, height: pillH, rx: 5,
          fill: isLight ? 'rgba(225, 29, 72, 0.12)' : 'rgba(251, 113, 133, 0.2)',
          stroke: isLight ? '#e11d48' : '#fb7185', 'stroke-width': 1
        }));
        var xTxt = this.svgElement('text', {
          x: x + dragW + 12, y: pillY + 14.5, 'text-anchor': 'middle',
          fill: isLight ? '#e11d48' : '#fecdd3', 'font-size': 12, 'font-weight': 800,
          'pointer-events': 'none'
        });
        xTxt.textContent = '×';
        closeGroup.appendChild(xTxt);
        group.appendChild(closeGroup);
      }
    }

    (this.staticLayer || this.overlay).appendChild(group);
  };

  CandleChart.prototype.findDrawingAt = function (x, y, skipId) {
    if (this.drawingsHidden) return null;
    var hit = { x: x, y: y };
    for (var index = this.drawings.length - 1; index >= 0; index -= 1) {
      var drawing = this.drawings[index];
      if (drawing.id===skipId || drawing.visible === false || !this.isDrawingVisible(drawing)) continue;
      var points = drawing.points.map(this.screenPoint.bind(this));
      var a = points[0];
      var b = points[1];
      var c = points[2];
      if (!a) continue;
      if (['horizontal', 'entry', 'stop', 'target'].indexOf(drawing.type) >= 0 && Math.abs(y - a.y) <= 14) return drawing;
      if(drawing.type==='cross' && (Math.abs(x-a.x)<14 || Math.abs(y-a.y)<14)) return drawing;
      if(b && ['ray','extended','fibTime'].includes(drawing.type)){
        var dx=b.x-a.x,dy=b.y-a.y;
        if(drawing.type==='fibTime'){
          if([0,1,2,3,5,8,13,21,34,55,89].some(function(n){return Math.abs(x-a.x-dx*n)<10;}))return drawing;
        }else if(Math.abs(dx*(a.y-y)-dy*(a.x-x))<14*Math.hypot(dx,dy) &&
          (drawing.type==='extended'||(x-a.x)*dx+(y-a.y)*dy>=0))return drawing;
      }
      if (drawing.type === 'vertical' && Math.abs(x - a.x) <= 14) return drawing;
      if ((drawing.type === 'horizontalRay' || drawing.type === 'priceNote') && x >= a.x - 14 && Math.abs(y - a.y) <= 14) return drawing;
      if (['text', 'note'].indexOf(drawing.type) >= 0 && distance(hit, a) <= 30) return drawing;
      if (['path','highlighter','polyline'].includes(drawing.type)) {
        for (var p = 1; p < points.length; p += 1) if (points[p - 1] && points[p] && segmentDistance(hit, points[p - 1], points[p]) <= 15) return drawing;
      }
      if (['trend', 'arrow', 'priceRange'].indexOf(drawing.type) >= 0 && b && segmentDistance(hit, a, b) <= 15) return drawing;
      if (['fibExtension','parallelChannel'].includes(drawing.type) && b && c && (segmentDistance(hit, a, b) <= 15 || distance(hit, c) <= 25)) return drawing;
      if (drawing.type === 'circle' && b) {
        var rx = Math.max(4, Math.abs(a.x - b.x) / 2);
        var ry = Math.max(4, Math.abs(a.y - b.y) / 2);
        var cx = (a.x + b.x) / 2;
        var cy = (a.y + b.y) / 2;
        if (Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) <= 1.25) return drawing;
      }
      if (b && ['rectangle', 'datePriceRange', 'fibonacci', 'longPosition', 'shortPosition','flat','rotated','triangle','ellipse','fibChannel','regression','callout','dateRange','forecast','ob','fvg','liquidity','ote','premium','discount'].indexOf(drawing.type) >= 0) {
        var xs = points.filter(Boolean).map(function (point) { return point.x; });
        var ys = points.filter(Boolean).map(function (point) { return point.y; });
        if (x >= Math.min.apply(null, xs) - 14 && x <= Math.max.apply(null, xs) + 14 && y >= Math.min.apply(null, ys) - 14 && y <= Math.max.apply(null, ys) + 14) return drawing;
      }
    }
    return null;
  };

  CandleChart.prototype.openTextEditor = function (type, point) {
    this.removeTextEditor();
    var form = document.createElement('form');
    form.className = 'practice-drawing-editor';
    form.setAttribute('role', 'dialog');
    form.setAttribute('aria-modal', 'true');
    form.setAttribute('aria-label', (TOOL_LABELS[type] || 'Anotasi') + ' chart');
    var label = document.createElement('label');
    label.textContent = (TOOL_LABELS[type] || 'Anotasi') + ' chart';
    var input = document.createElement('textarea');
    input.maxLength = 240;
    input.placeholder = type === 'priceNote' ? 'Contoh: Area reaksi' : 'Tulis anotasi…';
    input.setAttribute('aria-label', label.textContent);
    var actions = document.createElement('div');
    var save = document.createElement('button');
    save.type = 'submit'; save.textContent = 'Simpan';
    var cancel = document.createElement('button');
    cancel.type = 'button'; cancel.textContent = 'Batal';
    actions.appendChild(save); actions.appendChild(cancel);
    form.appendChild(label); form.appendChild(input); form.appendChild(actions);
    (document.fullscreenElement || document.body || this.container).appendChild(form);
    this.textEditor = form;
    var self = this;
    this.setTool(null);
    form.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      self.removeTextEditor();
      self.addDrawing(type, [point], input.value || TOOL_LABELS[type]);
    });
    cancel.addEventListener('click', function () {
      self.removeTextEditor();
      self.setTool(self.drawings.length ? 'select' : null);
      self.notify('Anotasi dibatalkan.');
    });
    input.focus();
  };

  CandleChart.prototype.removeTextEditor = function () {
    if (this.textEditor && this.textEditor.parentNode) this.textEditor.parentNode.removeChild(this.textEditor);
    this.textEditor = null;
  };

  CandleChart.prototype.capturePointer = function (event) {
    try { this.overlay.setPointerCapture(event.pointerId); } catch (_) {}
  };

  CandleChart.prototype.handlePointerDown = function (event) {
    // 1. Direct interactive close button on chart position pill
    var closeEl = event.target && event.target.closest ? event.target.closest('[data-trade-close]') : null;
    if (closeEl && (!event.button || event.button === 0)) {
      event.preventDefault();
      event.stopPropagation();
      var closeId = closeEl.getAttribute('data-trade-close');
      if (closeId && this.onTradeLevelClose) this.onTradeLevelClose(closeId);
      return;
    }

    // 2. Direct vertical drag of SL / TP / Pending Entry pill on chart (works in ANY tool mode!)
    var pillEl = event.target && event.target.closest ? event.target.closest('[data-trade-drag="1"]') : null;
    if (pillEl && (!event.button || event.button === 0)) {
      event.preventDefault();
      event.stopPropagation();
      var dragTradeId = pillEl.getAttribute('data-trade-id');
      var dragField = pillEl.getAttribute('data-trade-field');
      var lvMatch = this.lastTradeLevels.find(function (l) {
        return l && l.tradeId === dragTradeId && l.field === dragField;
      });
      if (lvMatch) {
        this.gesturePointerId = event.pointerId;
        this.capturePointer(event);
        this.tradeLevelDrag = {
          tradeId: dragTradeId,
          field: dragField,
          startPrice: Number(lvMatch.price),
          currentPrice: Number(lvMatch.price),
          level: lvMatch
        };
        this.renderDrawings();
        return;
      }
    }

    if (this.cutMode && this.cutMode.active) {
      if (event.button != null && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      var cutPt = this.pointFromEvent(event);
      var targetBar = null;
      if (cutPt && root.AmyReplayIndicators && this.cutMode.fullCandles.length) {
        var found = root.AmyReplayIndicators.findNearestCandle(this.cutMode.fullCandles, cutPt.time);
        targetBar = found ? found.candle : null;
      }
      if (targetBar) {
        var cb = this.cutMode.onSelect;
        this.cutMode.savedCandles = null;
        this.setCutMode(false);
        cb(targetBar.time);
      }
      return;
    }
    if (!this.activeTool || (event.button != null && event.button !== 0)) return;
    if (this.gesturePointerId != null && this.gesturePointerId !== event.pointerId) return;
    this.gesturePointerId = event.pointerId;
    event.preventDefault();
    event.stopPropagation();
    var point = this.pointFromEvent(event);
    if (!point) return;
    this.capturePointer(event);
    if (this.activeTool === 'measure') {
      if (this.measureBox && !this.measureBox.finalized) {
        this.measureBox.b = point;
        this.measureBox.finalized = true;
        this.gestureStart = null;
        this.renderDrawings();
        return;
      }
      this.measureBox = { a: point, b: point, finalized: false };
      this.gestureStart = point;
      this.hoverPoint = point;
      this.renderDrawings();
      return;
    }
    if (this.activeTool === 'select') {
      var handle = event.target.closest && event.target.closest('[data-point-index]');
      var painted = event.target.closest && event.target.closest('[data-drawing-id]');
      var targetId = this.pendingPick || ((handle || painted) && (handle || painted).getAttribute('data-drawing-id'));
      var drawing = targetId ? this.drawings.find(function (item) { return item.id === targetId; }) : null;
      if (!drawing || drawing.visible===false || !this.isDrawingVisible(drawing)) drawing = this.findDrawingAt(point.x, point.y);
      this.selectedId = drawing ? drawing.id : null;
      var canDrag = drawing && !this.drawingsLocked && !drawing.locked;
      this.dragState = canDrag ? {
        id: drawing.id,
        mode: handle ? 'point' : 'move',
        pointIndex: handle ? Number(handle.getAttribute('data-point-index')) : null,
        timeIndex: handle ? Number(handle.getAttribute('data-time-index')) : null,
        priceIndex: handle ? Number(handle.getAttribute('data-price-index')) : null,
        startPoint: point,
        original: this.model.clone(drawing),
        remembered: false
      } : null;
      this.renderDrawings();
      if (drawing && !canDrag) {
        this.notify('Gambar terpilih sedang dikunci. Buka kunci untuk menggeser.');
      } else {
        this.notify(drawing ? 'Gambar dipilih. Geser objek atau handle putih untuk mengedit.' : 'Tidak ada gambar pada titik ini.');
      }
      return;
    }
    if (['path','highlighter'].includes(this.activeTool)) {
      this.draftPath = [point];
      this.hoverPoint = point;
      return;
    }
    if (this.model.THREE_POINT.indexOf(this.activeTool) >= 0 && this.draftPoints.length === 2) {
      this.gestureStart = point;
      this.hoverPoint = point;
      return;
    }
    this.gestureStart = this.tapAnchor || point;
    this.hoverPoint = point;
    if(this.options.studio)this.scheduleLiveSync();
  };

  CandleChart.prototype.handlePointerMove = function (event) {
    if (this.tradeLevelDrag) {
      if (event.pointerId != null && this.gesturePointerId != null && event.pointerId !== this.gesturePointerId) return;
      event.preventDefault();
      var rect = this.container.getBoundingClientRect();
      var y = clamp(event.clientY - rect.top, 6, this.plotHeight() - 6);
      var px = this.series ? this.series.coordinateToPrice(y) : null;
      if (Number.isFinite(Number(px))) {
        this.tradeLevelDrag.currentPrice = Math.round(Number(px) * 100) / 100;
        this.scheduleDrawingSync();
      }
      return;
    }
    if (this.cutMode && this.cutMode.active) {
      var cutPt = this.pointFromEvent(event);
      if (cutPt && root.AmyReplayIndicators && this.cutMode.fullCandles.length) {
        var found = root.AmyReplayIndicators.findNearestCandle(this.cutMode.fullCandles, cutPt.time);
        this.cutMode.hoverBar = found ? found.candle : null;
        this.cutMode.hoverX = this.cutMode.hoverBar ? this.timeToX(this.cutMode.hoverBar.time) : cutPt.x;
        this.scheduleLiveSync();
      }
      return;
    }
    if (event.pointerId != null && this.gesturePointerId != null && event.pointerId !== this.gesturePointerId) return;
    if (!this.activeTool) return;
    var point = this.pointFromEvent(event);
    if (!point) return;
    if (this.activeTool === 'measure' && this.measureBox && !this.measureBox.finalized) {
      this.measureBox.b = point;
      this.hoverPoint = point;
      this.scheduleLiveSync();
      return;
    }
    if (this.activeTool === 'select' && this.dragState) {
      event.preventDefault();
      var next;
      if (!this.dragState.remembered && distance(point, this.dragState.startPoint) <= 2) return;
      if (!this.dragState.remembered) {
        this.remember();
        this.dragState.remembered = true;
      }
      if (this.dragState.mode === 'point') {
        next = this.model.clone(this.dragState.original);
        if (this.dragState.timeIndex >= 0) next.points[this.dragState.timeIndex].time = Math.round(point.time);
        if (this.dragState.priceIndex >= 0) next.points[this.dragState.priceIndex].price = point.price;
        if(this.options.studio && ['longPosition','shortPosition'].includes(next.type) && this.dragState.timeIndex>0){
          next.points[1].time=next.points[2].time=Math.round(point.time);
        }
      }
      else {
        var deltaTime = point.time - this.dragState.startPoint.time;
        if (this.drawingTimeBoundary != null && !this.options.allowDrawingProjection) {
          var latestTime = Math.max.apply(null, this.dragState.original.points.map(function (item) { return Number(item.time); }));
          deltaTime = Math.min(deltaTime, this.drawingTimeBoundary - latestTime);
        }
        next = this.model.move(this.dragState.original, deltaTime, point.price - this.dragState.startPoint.price);
      }
      var position = this.model.positionStats(next);
      if (position && !position.valid) {
        this.notify('Level tidak valid: TP harus di sisi profit dan SL di sisi risiko.');
        return;
      }
      var index = this.drawings.findIndex(function (drawing) { return drawing.id === next.id; });
      if (index >= 0) this.drawings[index] = next;
      if(this.options.studio) this.scheduleLiveSync(); else this.scheduleDrawingSync();
      return;
    }
    if (['path','highlighter'].includes(this.activeTool) && this.draftPath) {
      var last = this.draftPath[this.draftPath.length - 1];
      if (!last || distance(point, last) >= 3) this.draftPath.push(point);
      this.hoverPoint = point;
      this.scheduleLiveSync();
      return;
    }
    if (this.gestureStart || this.draftPoints.length === 2 || (this.magnetMode !== 'off' && this.activeTool !== 'select')) {
      this.hoverPoint = point;
      this.scheduleLiveSync();
    }
  };

  CandleChart.prototype.handlePointerUp = function (event) {
    if (this.tradeLevelDrag) {
      if (event.pointerId != null && this.gesturePointerId != null && event.pointerId !== this.gesturePointerId) return;
      this.gesturePointerId = null;
      try { this.overlay.releasePointerCapture(event.pointerId); } catch (_) {}
      event.preventDefault();
      var finished = this.tradeLevelDrag;
      this.tradeLevelDrag = null;
      this.renderDrawings();
      if (this.onTradeLevelDrag && Number.isFinite(finished.currentPrice) && Math.abs(finished.currentPrice - finished.startPrice) >= 0.01) {
        this.onTradeLevelDrag({
          tradeId: finished.tradeId,
          field: finished.field,
          price: finished.currentPrice
        });
      }
      return;
    }
    if (this.cutMode && this.cutMode.active) return;
    if (event.pointerId != null && this.gesturePointerId != null && event.pointerId !== this.gesturePointerId) return;
    this.gesturePointerId = null;
    try { this.overlay.releasePointerCapture(event.pointerId); } catch (_) {}
    if (!this.activeTool) return;
    event.preventDefault();
    var point = this.pointFromEvent(event);
    if (!point) { this.handlePointerCancel(event); return; }
    try {
    if (this.activeTool === 'measure') {
      if (this.measureBox && !this.measureBox.finalized && this.gestureStart && distance(this.gestureStart, point) >= 4) {
        this.measureBox.b = point;
        this.measureBox.finalized = true;
      }
      this.renderDrawings();
      return;
    }
    if (this.activeTool === 'select') {
      if (this.dragState && point) this.handlePointerMove(event);
      if (this.dragState && this.dragState.remembered) {
        this.saveDrawings();
        this.notify('Perubahan gambar tersimpan.');
      }
      this.dragState = null;
      this.flushPendingCandles();
      this.renderDrawings();
      return;
    }
    if (['path','highlighter'].includes(this.activeTool)) {
      var path = this.draftPath || [];
      this.draftPath = null;
      if (point && path.length && distance(path[path.length - 1], point) >= 2) path.push(point);
      if (path.length >= 2) this.addDrawing(this.activeTool, path);
      else this.notify('Seret untuk membuat Path / Free Line.');
      return;
    }
    if (!point || !this.gestureStart) return;
    var tool = this.activeTool;
    if(tool==='polyline'){
      this.draftPoints.push(point);
      this.hoverPoint=null;
      this.notify('Tambah titik atau selesai.');
      this.renderLiveLayer();
      return;
    }
    if (this.model.SINGLE_POINT.indexOf(tool) >= 0) {
      var anchor = this.options.studio ? point : this.gestureStart;
      if (['text', 'note', 'priceNote'].indexOf(tool) >= 0) this.openTextEditor(tool, anchor);
      else this.addDrawing(tool, [anchor]);
      return;
    }
    if (this.model.TWO_POINT.indexOf(tool) >= 0) {
      if (distance(this.gestureStart, point) < 3) {
        var touched = this.findDrawingAt(point.x, point.y);
        if (!this.options.studio && !this.tapAnchor && touched) { this.selectDrawing(touched.id); return; }
        this.tapAnchor = this.gestureStart;
        this.notify('Titik awal dipasang. Tap titik akhir, atau seret untuk menggambar.');
        this.gestureStart = null;
        this.hoverPoint = null;
        this.renderDrawings();
        return;
      }
      this.addDrawing(tool, [this.gestureStart, point]);
      return;
    }
    if (this.model.THREE_POINT.indexOf(tool) >= 0) {
      if (this.draftPoints.length === 2) {
        this.addDrawing(tool, this.draftPoints.concat([point]));
        return;
      }
      if (distance(this.gestureStart, point) < 3) {
        if(this.options.studio && ['longPosition','shortPosition'].includes(tool)){
          var direction=tool==='longPosition'?1:-1;
          var risk=Math.max(.01,Math.abs(Number(this.series.coordinateToPrice(point.y+this.plotHeight()*.1))-point.price));
          var edge=this.plotWidth()-14;
          var x=point.x>edge-60 ? Math.max(8,point.x-108) : Math.min(edge,point.x+108);
          var time=this.chart.timeScale().coordinateToTime(x) || point.time+(Number(this.options.timeframeSeconds)||60)*12;
          this.addDrawing(tool,[point,{time:time,price:point.price+risk*direction*2},{time:time,price:point.price-risk*direction}]);
          return;
        }
        if(this.options.studio) this.tapAnchor=this.gestureStart;
        this.notify('Pilih titik kedua.');
        this.gestureStart = null;
        this.hoverPoint = null;
        return;
      }
      this.tapAnchor=null;
      this.draftPoints = [this.gestureStart, point];
      this.gestureStart = null;
      this.hoverPoint = point;
      this.renderDrawings();
      this.notify(['longPosition','shortPosition'].includes(tool) ? 'Tap titik ketiga untuk menentukan Stop Loss.' : 'Pilih titik ketiga.');
    }
    } finally {
      // Pointer ended: keep multi-tap anchors, but never block queued candles.
      this.gestureStart = null;
      this.draftPath = null;
      this.flushPendingCandles();
    }
  };

  CandleChart.prototype.handlePointerCancel = function (event) {
    if (event && event.pointerId != null && this.gesturePointerId != null && event.pointerId !== this.gesturePointerId) return;
    this.gesturePointerId = null;
    this.tradeLevelDrag = null;
    this.tapAnchor = null;
    this.draftPoints=[];
    if(this.dragState && this.dragState.remembered){
      var index=this.drawings.findIndex(function(item){return item.id===this.dragState.id;},this);
      if(index>=0)this.drawings[index]=this.model.clone(this.dragState.original);
      this.history.pop();
    }
    this.gestureStart = null;
    this.hoverPoint = null;
    this.draftPath = null;
    this.dragState = null;
    this.flushPendingCandles();
    this.renderDrawings();
  };

  CandleChart.prototype.handleKeyDown = function (event) {
    if (event.key === 'Escape' && this.cutMode && this.cutMode.active) {
      event.preventDefault();
      this.setCutMode(false);
      this.notify('Mode Potong Bar dibatalkan.');
      return;
    }
    if (event.key === 'Escape' && this.textEditor) {
      event.preventDefault();
      this.removeTextEditor();
      this.setTool(this.drawings.length ? 'select' : null);
      this.notify('Anotasi dibatalkan.');
      return;
    }
    if (event.key === 'Escape' && this.measureBox) {
      this.measureBox = null;
      this.setTool(null);
      return;
    }
    if (event.key === 'Escape' && this.activeTool) this.setTool(null);
    var isEditor = Boolean(event.target && event.target.matches && event.target.matches('input, textarea, select, [contenteditable="true"]'));
    if (!isEditor && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo(); else this.undo();
    }
    if (!isEditor && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd' && this.selectedId) {
      event.preventDefault();
      this.duplicateSelected();
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && this.activeTool === 'select' && this.selectedId && !isEditor) {
      event.preventDefault();
      this.deleteSelected();
    }
  };

  CandleChart.prototype.handleCrosshair = function (parameter) {
    var candle = parameter && parameter.seriesData && parameter.seriesData.get(this.series);
    this.onCrosshair(candle || null, parameter && parameter.time != null ? parameter.time : null);
  };

  CandleChart.prototype.handleClick = function (parameter) {
    if (this.options.studio && parameter && parameter.point && (!this.activeTool || this.activeTool==='select') &&
        !(this.cutMode && this.cutMode.active) && !this.options.waitingTap()) {
      var hit=this.findDrawingAt(parameter.point.x,parameter.point.y);
      if(hit) this.selectDrawing(hit.id);
      else if(root.AmyReplayMap?.inspect(this,parameter.point)) return;
      else if(this.activeTool) this.setTool(null);
      return;
    }
    if (this.activeTool === 'select') {
      if (this.selectedId) {
        this.selectedId = null;
        this.renderDrawings();
        this.notify('Pilihan drawing dilepas. Area kosong tetap bisa digeser atau di-zoom.');
      }
      return;
    }
    if (!parameter || !parameter.point || this.activeTool) return;
    if(this.options.mappingPane && root.AmyReplayMap?.inspect(this,parameter.point)) return;
    var time = parameter.time;
    if (typeof time === 'object' && time) time = Date.UTC(time.year, time.month - 1, time.day) / 1000;
    var price = this.series.coordinateToPrice(parameter.point.y);
    this.onChartTap({ time: Number(time), price: Number(price), x: parameter.point.x, y: parameter.point.y });
  };

  CandleChart.prototype.setTradeLevels = function (levels) {
    var self = this;
    this.lastTradeLevels = Array.isArray(levels) ? levels.slice() : [];
    this.priceLines.forEach(function (line) { try { self.series.removePriceLine(line); } catch (_) {} });
    this.priceLines = [];
    this.lastTradeLevels.forEach(function (level) {
      if (!Number.isFinite(Number(level.price))) return;
      self.priceLines.push(self.series.createPriceLine({
        price: Number(level.price),
        color: level.color || COLORS[level.type] || '#facc15',
        lineWidth: level.lineWidth || 2,
        lineStyle: level.solid ? root.LightweightCharts.LineStyle.Solid : root.LightweightCharts.LineStyle.Dashed,
        axisLabelVisible: true,
        title: level.tradeId ? '' : String(level.title || level.type || '').toUpperCase()
      }));
    });
    this.scheduleDrawingSync();
  };

  CandleChart.prototype.setIctLevels = function (levels) {
    var self = this;
    this.lastIctLevels = Array.isArray(levels) ? levels.slice() : [];
    this.ictPriceLines.forEach(function (line) { try { self.series.removePriceLine(line); } catch (_) {} });
    this.ictPriceLines = [];
    if (root.AmyIndicators?.ict(this) === false) return;
    this.lastIctLevels.forEach(function (level) {
      if (!Number.isFinite(Number(level.price))) return;
      var color = level.type === 'pdh' ? '#f59e0b' : (level.type === 'pdl' ? '#f59e0b' : '#38bdf8');
      self.ictPriceLines.push(self.series.createPriceLine({
        price: Number(level.price),
        color: level.color || color,
        lineWidth: 1,
        lineStyle: root.LightweightCharts.LineStyle.Dotted,
        axisLabelVisible: true,
        title: String(level.title || '').toUpperCase()
      }));
    });
  };

  CandleChart.prototype.setStudyZone = function (zone) {
    this.studyZone = zone || null;
    this.renderDrawings();
  };

  CandleChart.prototype.renderStudyZone = function (zone) {
    if (!zone || !this.overlay || !this.series) return;
    var width = this.plotWidth();
    var group = this.svgElement('g', { class: 'practice-study-zone', 'pointer-events': 'none' });

    if (zone.type === 'fvg') {
      var topY = this.series.priceToCoordinate(zone.topPrice);
      var bottomY = this.series.priceToCoordinate(zone.bottomPrice);
      if (topY == null || bottomY == null) return;
      var startX = zone.startTime ? this.timeToX(zone.startTime) : null;
      var endX = zone.endTime ? this.timeToX(zone.endTime) : null;
      var boxLeft = startX != null ? Math.max(0, startX) : 10;
      var boxRight = endX != null ? Math.min(width - 4, Math.max(endX + 60, (boxLeft + endX) / 2 + 100)) : width - 4;
      var boxWidth = Math.max(30, boxRight - boxLeft);
      var boxTop = Math.min(topY, bottomY);
      var boxHeight = Math.max(2, Math.abs(bottomY - topY));
      var isBull = zone.direction === 'bullish';
      var color = isBull ? '#2dd4bf' : '#fb7185';
      var fill = isBull ? 'rgba(45, 212, 191, 0.18)' : 'rgba(251, 113, 133, 0.18)';
      var badgeBg = isBull ? 'rgba(6, 44, 40, 0.94)' : 'rgba(50, 10, 20, 0.94)';

      // 1. Shaded Box
      group.appendChild(this.svgElement('rect', {
        x: boxLeft, y: boxTop, width: boxWidth, height: boxHeight, rx: 4,
        fill: fill, stroke: color, 'stroke-width': 1.6
      }));

      // 2. Consequent Encroachment (50% CE)
      if (Number.isFinite(zone.cePrice)) {
        var ceY = this.series.priceToCoordinate(zone.cePrice);
        if (ceY != null) {
          group.appendChild(this.svgElement('line', {
            x1: boxLeft, y1: ceY, x2: boxLeft + boxWidth, y2: ceY,
            stroke: '#facc15', 'stroke-width': 1.3, 'stroke-dasharray': '5 3'
          }));
          if (boxHeight >= 18) {
            this.appendLabel(group, Math.max(4, boxLeft + boxWidth - 102), ceY, '50% CE ' + Number(zone.cePrice).toFixed(2), {
              stroke: '#facc15', color: '#fef08a', background: 'rgba(15, 23, 42, 0.92)'
            });
          }
        }
      }

      // 3. Main FVG Title Badge neatly above box (zero collision with CE line or candles)
      var titleText = zone.title || (isBull ? 'FVG (Bullish) · BISI' : 'FVG (Bearish) · SIBI');
      var titleX = Math.max(4, Math.min(boxLeft, width - 160));
      var titleY = boxTop > 22 ? boxTop - 11 : Math.min(this.plotHeight() - 12, boxTop + boxHeight + 12);
      this.appendLabel(group, titleX, titleY, titleText, {
        stroke: color, color: color, background: badgeBg
      });
    } else if (zone.type === 'sweep') {
      var levelY = this.series.priceToCoordinate(zone.level);
      if (levelY != null) {
        var isHigh = zone.direction === 'high';
        var sweepColor = isHigh ? '#38bdf8' : '#f59e0b';
        var startSweepX = zone.startTime ? this.timeToX(zone.startTime) : 10;
        var endSweepX = zone.endTime ? this.timeToX(zone.endTime) : width - 10;
        var lineLeft = Math.max(0, (startSweepX || 10) - 20);
        var lineRight = Math.min(width - 4, (endSweepX || width - 20) + 70);
        
        group.appendChild(this.svgElement('line', {
          x1: lineLeft, y1: levelY, x2: lineRight, y2: levelY,
          stroke: sweepColor, 'stroke-width': 1.8, 'stroke-dasharray': '6 4'
        }));
        
        var poolTitle = isHigh ? '✕ ✕ ✕  BSL (Buy-Side Liquidity)  ✕ ✕ ✕' : '✕ ✕ ✕  SSL (Sell-Side Liquidity)  ✕ ✕ ✕';
        this.appendLabel(group, lineLeft + 10, isHigh ? levelY - 14 : levelY + 14, poolTitle, {
          stroke: sweepColor, color: sweepColor, background: 'rgba(8, 15, 25, 0.94)'
        });
        
        if (endSweepX != null) {
          this.appendLabel(group, endSweepX - 10, isHigh ? levelY - 26 : levelY + 26, '⚡ SWEEP & RECLAIM', {
            stroke: '#ec4899', color: '#fbcfe8', background: 'rgba(76, 5, 25, 0.92)'
          });
        }
      }
    } else if (zone.type === 'break') {
      var breakY = this.series.priceToCoordinate(zone.level);
      if (breakY != null) {
        var isUp = zone.direction === 'up';
        var breakColor = isUp ? '#22c55e' : '#ef4444';
        var startBreakX = zone.startTime ? this.timeToX(zone.startTime) : 10;
        var endBreakX = zone.endTime ? this.timeToX(zone.endTime) : width - 10;
        var bLeft = Math.max(0, (startBreakX || 10) - 10);
        var bRight = Math.min(width - 4, (endBreakX || width - 20) + 60);
        
        group.appendChild(this.svgElement('line', {
          x1: bLeft, y1: breakY, x2: bRight, y2: breakY,
          stroke: breakColor, 'stroke-width': 1.8, 'stroke-dasharray': '5 4'
        }));
        
        var breakLabel = isUp ? 'BOS (Break of Structure) ▲' : 'BOS (Break of Structure) ▼';
        this.appendLabel(group, bRight - 150, breakY, breakLabel, {
          stroke: breakColor, color: breakColor, background: 'rgba(15, 23, 42, 0.92)'
        });
      }
    } else if (zone.type === 'range') {
      var lowY = this.series.priceToCoordinate(zone.lowPrice);
      var highY = this.series.priceToCoordinate(zone.highPrice);
      var eqY = this.series.priceToCoordinate(zone.eqPrice);
      if (lowY != null && highY != null && eqY != null) {
        var rLeft = Math.max(0, (zone.startTime ? this.timeToX(zone.startTime) : 10) - 10);
        var rRight = Math.min(width - 4, (zone.endTime ? this.timeToX(zone.endTime) : width - 20) + 60);
        var rWidth = Math.max(30, rRight - rLeft);
        
        var premTop = Math.min(highY, eqY);
        var premHeight = Math.abs(eqY - highY);
        group.appendChild(this.svgElement('rect', {
          x: rLeft, y: premTop, width: rWidth, height: premHeight,
          fill: 'rgba(251, 113, 133, 0.10)', stroke: 'rgba(251, 113, 133, 0.4)', 'stroke-width': 1
        }));
        this.appendLabel(group, rLeft + 8, premTop + 14, 'PREMIUM ZONE (> 50%)', {
          stroke: '#fb7185', color: '#fda4af', background: 'rgba(50, 10, 20, 0.88)'
        });
        
        var discTop = Math.min(lowY, eqY);
        var discHeight = Math.abs(lowY - eqY);
        group.appendChild(this.svgElement('rect', {
          x: rLeft, y: discTop, width: rWidth, height: discHeight,
          fill: 'rgba(45, 212, 191, 0.10)', stroke: 'rgba(45, 212, 191, 0.4)', 'stroke-width': 1
        }));
        this.appendLabel(group, rLeft + 8, discTop + discHeight - 14, 'DISCOUNT ZONE (< 50%)', {
          stroke: '#2dd4bf', color: '#5eead4', background: 'rgba(6, 44, 40, 0.88)'
        });
        
        group.appendChild(this.svgElement('line', {
          x1: rLeft, y1: eqY, x2: rLeft + rWidth, y2: eqY,
          stroke: '#facc15', 'stroke-width': 1.4, 'stroke-dasharray': '5 3'
        }));
        this.appendLabel(group, rLeft + rWidth - 140, eqY, 'Equilibrium 50% · ' + Number(zone.eqPrice).toFixed(2), {
          stroke: '#facc15', color: '#fef08a', background: 'rgba(15, 23, 42, 0.94)'
        });
      }
    } else if (zone.type === 'risk') {
      var entryY = this.series.priceToCoordinate(zone.entryPrice);
      var stopY = this.series.priceToCoordinate(zone.stopPrice);
      var targetY = this.series.priceToCoordinate(zone.targetPrice);
      if (entryY != null && stopY != null && targetY != null) {
        var startX = Math.max(0, (zone.startTime ? this.timeToX(zone.startTime) : width / 2) - 20);
        var boxWidth = Math.min(width - startX - 4, 180);
        
        var targetTop = Math.min(entryY, targetY);
        var targetH = Math.abs(entryY - targetY);
        group.appendChild(this.svgElement('rect', {
          x: startX, y: targetTop, width: boxWidth, height: targetH, rx: 4,
          fill: 'rgba(34, 197, 94, 0.18)', stroke: '#22c55e', 'stroke-width': 1.4
        }));
        var riskDist = Math.abs(Number(zone.entryPrice) - Number(zone.stopPrice)) || 1;
        var rrRatio = (Math.abs(Number(zone.targetPrice) - Number(zone.entryPrice)) / riskDist).toFixed(1);
        this.appendLabel(group, startX + 8, targetTop + 14, 'TARGET (TP) · +' + rrRatio + 'R', {
          stroke: '#22c55e', color: '#bbf7d0', background: 'rgba(5, 46, 22, 0.92)'
        });
        
        var stopTop = Math.min(entryY, stopY);
        var stopH = Math.abs(entryY - stopY);
        group.appendChild(this.svgElement('rect', {
          x: startX, y: stopTop, width: boxWidth, height: stopH, rx: 4,
          fill: 'rgba(239, 68, 68, 0.18)', stroke: '#ef4444', 'stroke-width': 1.4
        }));
        this.appendLabel(group, startX + 8, stopTop + stopH - 14, 'STOP LOSS (SL) · -1.0R', {
          stroke: '#ef4444', color: '#fecaca', background: 'rgba(69, 10, 10, 0.92)'
        });
        
        group.appendChild(this.svgElement('line', {
          x1: startX, y1: entryY, x2: startX + boxWidth, y2: entryY,
          stroke: '#facc15', 'stroke-width': 1.6
        }));
        this.appendLabel(group, startX + boxWidth - 85, entryY, 'ENTRY · ' + Number(zone.entryPrice).toFixed(2), {
          stroke: '#facc15', color: '#fef08a', background: 'rgba(15, 23, 42, 0.94)'
        });
      }
    } else if (zone.type === 'ob') {
      var obTopY = this.series.priceToCoordinate(zone.topPrice);
      var obBotY = this.series.priceToCoordinate(zone.bottomPrice);
      if (obTopY != null && obBotY != null) {
        var obStartX = zone.startTime ? this.timeToX(zone.startTime) : null;
        var obLeft = obStartX != null ? Math.max(0, obStartX - 6) : 10;
        var obRight = width - 6;
        var obWidth = Math.max(36, obRight - obLeft);
        var obBoxTop = Math.min(obTopY, obBotY);
        var obBoxH = Math.max(4, Math.abs(obBotY - obTopY));
        var isBullOb = zone.direction === 'bullish';
        var obColor = isBullOb ? '#a78bfa' : '#f472b6';
        var obFill = isBullOb ? 'rgba(167, 139, 250, 0.16)' : 'rgba(244, 114, 182, 0.16)';
        var obBg = isBullOb ? 'rgba(30, 20, 62, 0.92)' : 'rgba(62, 16, 42, 0.92)';

        group.appendChild(this.svgElement('rect', {
          x: obLeft, y: obBoxTop, width: obWidth, height: obBoxH, rx: 4,
          fill: obFill, stroke: obColor, 'stroke-width': 1.5
        }));

        if (Number.isFinite(zone.midPrice)) {
          var mtY = this.series.priceToCoordinate(zone.midPrice);
          if (mtY != null) {
            group.appendChild(this.svgElement('line', {
              x1: obLeft, y1: mtY, x2: obLeft + obWidth, y2: mtY,
              stroke: '#facc15', 'stroke-width': 1.3, 'stroke-dasharray': '5 3'
            }));
            if (obBoxH >= 18) {
              this.appendLabel(group, Math.max(4, obLeft + obWidth - 104), mtY, '50% MT ' + Number(zone.midPrice).toFixed(2), {
                stroke: '#facc15', color: '#fef08a', background: 'rgba(15, 23, 42, 0.92)'
              });
            }
          }
        }

        var obTitleX = Math.max(4, Math.min(obLeft, width - 160));
        var obTitleY = obBoxTop > 22 ? obBoxTop - 11 : Math.min(this.plotHeight() - 12, obBoxTop + obBoxH + 12);
        this.appendLabel(group, obTitleX, obTitleY, zone.title || (isBullOb ? 'Valid Bullish OB' : 'Valid Bearish OB'), {
          stroke: obColor, color: obColor, background: obBg
        });
      }
    }

    (this.staticLayer || this.overlay).appendChild(group);
  };

  CandleChart.prototype.destroy = function () {
    root.AmyIndicators?.dispose(this);
    if (this.liveSyncFrame != null) {
      var cancelFrame = root.cancelAnimationFrame || clearTimeout;
      cancelFrame(this.liveSyncFrame);
      this.liveSyncFrame = null;
    }
    if (this.resizeObserver) this.resizeObserver.disconnect();
    root.removeEventListener('resize', this.renderDrawings);
    if (this.handleThemeChange) root.removeEventListener('amyfx:theme-change', this.handleThemeChange);
    document.removeEventListener('keydown', this.handleKeyDown);
    this.container.removeEventListener('pointerdown',this.pickInChart,true);
    this.overlay.removeEventListener('pointerdown', this.handlePointerDown);
    this.overlay.removeEventListener('pointermove', this.handlePointerMove);
    this.overlay.removeEventListener('pointerup', this.handlePointerUp);
    this.overlay.removeEventListener('pointercancel', this.handlePointerCancel);
    if (this.handleContextMenu) this.container.removeEventListener('contextmenu', this.handleContextMenu);
    this.host.removeEventListener('pointerdown', this.handleNavigationStart);
    this.host.removeEventListener('touchstart', this.handleNavigationStart);
    this.host.removeEventListener('pointermove', this.handleNavigationStart);
    this.host.removeEventListener('wheel', this.handleNavigationStart);
    this.host.removeEventListener('wheel', this.handleChartTransform);
    this.host.removeEventListener('pointermove', this.handleChartTransform);
    this.host.removeEventListener('pointerup', this.handleChartTransform);
    this.host.removeEventListener('touchmove', this.handleChartTransform);
    this.host.removeEventListener('touchend', this.handleChartTransform);
    this.chart.timeScale().unsubscribeVisibleTimeRangeChange(this.scheduleDrawingSync);
    this.chart.timeScale().unsubscribeVisibleLogicalRangeChange(this.scheduleDrawingSync);
    this.chart.timeScale().unsubscribeSizeChange(this.scheduleDrawingSync);
    if (this.drawingSyncFrame != null) {
      var cancelFrame = root.cancelAnimationFrame || clearTimeout;
      cancelFrame(this.drawingSyncFrame);
      this.drawingSyncFrame = null;
    }
    this.chart.unsubscribeCrosshairMove(this.handleCrosshair);
    this.chart.unsubscribeClick(this.handleClick);
    this.detachOpenChartsPlugins();
    this.removeTextEditor();
    this.deleteButton.remove();
    this.chart.remove();
  };

  root.AmyCandleChart = Object.freeze({
    CandleChart: CandleChart,
    COLORS: COLORS,
    TOOL_LABELS: TOOL_LABELS,
    FIB_LEVELS: FIB_LEVELS,
    computeCursorVisibleRange: computeCursorVisibleRange,
    guardVisibleLogicalRange: guardVisibleLogicalRange
  });
})(typeof window !== 'undefined' ? window : globalThis);

