/**
 * Amy FX Pro — OpenCharts v4 Plugins & Geometry Toolkit (MIT)
 * Ported cleanly to zero-dependency Vanilla JS for TradingView Lightweight Charts v4.2.x.
 *
 * Includes:
 *  1. Geometry & Touch-Friendly Hit-Testing (dist, distToSegment, pointInBox, hitTestDrawings)
 *  2. Line Alert Crossing Detector (linePriceAt, detectLineAlertCrossings)
 *  3. CrosshairHighlightPrimitive (TradingView-style active candle column highlight)
 *  4. SessionBreaksPrimitive & SessionHighlightingPrimitive (DST-aware NY 17:00 Gold reset & WITA Killzones)
 *  5. DeltaTooltipPrimitive (2-finger multi-touch & Shift/Alt-drag Gold Pips / USD / % / Bars ruler)
 */
(function initAmyOpenChartsPlugins(globalScope) {
  'use strict';

  const REFIRE_COOLDOWN_SEC = 30;

  /* ── 1. Geometry & Hit-Testing (ported from OpenCharts drawing-tools/geometry.ts & hit-test.ts) ── */
  function dist(a, b) {
    return Math.hypot(Number(a.x) - Number(b.x), Number(a.y) - Number(b.y));
  }

  function distToSegment(p, a, b) {
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) return dist(p, a);
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.y - a.y) * aby) / lenSq));
    return dist(p, { x: a.x + t * abx, y: a.y + t * aby });
  }

  function snapAngle(anchor, p) {
    const dx = p.x - anchor.x;
    const dy = p.y - anchor.y;
    const r = Math.hypot(dx, dy);
    if (r < 1) return p;
    const step = Math.PI / 4;
    const angle = Math.round(Math.atan2(dy, dx) / step) * step;
    return { x: anchor.x + r * Math.cos(angle), y: anchor.y + r * Math.sin(angle) };
  }

  function pointInBox(p, x1, y1, x2, y2, tolerance = 0) {
    const minX = Math.min(x1, x2) - tolerance;
    const maxX = Math.max(x1, x2) + tolerance;
    const minY = Math.min(y1, y2) - tolerance;
    const maxY = Math.max(y1, y2) + tolerance;
    return p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY;
  }

  function hitRectangleEntry(entry, p, tol) {
    const { x1, y1, x2, y2 } = entry;
    if (x1 == null || y1 == null || x2 == null || y2 == null) return null;
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    const corners = [
      { x: x1, y: y1, timeIndex: 0, priceIndex: 0 },
      { x: x2, y: y2, timeIndex: 1, priceIndex: 1 },
      { x: x1, y: y2, timeIndex: 0, priceIndex: 1 },
      { x: x2, y: y1, timeIndex: 1, priceIndex: 0 }
    ];
    for (const c of corners) {
      if (dist(p, c) <= tol.handle) {
        const cursor = (c.x - cx) * (c.y - cy) >= 0 ? 'nwse-resize' : 'nesw-resize';
        return { id: entry.id, region: { kind: 'handle', timeIndex: c.timeIndex, priceIndex: c.priceIndex, cursor } };
      }
    }
    const left = Math.min(x1, x2);
    const right = Math.max(x1, x2);
    const top = Math.min(y1, y2);
    const bottom = Math.max(y1, y2);
    const midX = (left + right) / 2;
    const midY = (top + bottom) / 2;
    const topPriceIdx = y1 <= y2 ? 0 : 1;
    const botPriceIdx = y1 <= y2 ? 1 : 0;
    const leftTimeIdx = x1 <= x2 ? 0 : 1;
    const rightTimeIdx = x1 <= x2 ? 1 : 0;

    if (dist(p, { x: midX, y: top }) <= tol.handle) {
      return { id: entry.id, region: { kind: 'handle', timeIndex: -1, priceIndex: topPriceIdx, cursor: 'ns-resize' } };
    }
    if (dist(p, { x: midX, y: bottom }) <= tol.handle) {
      return { id: entry.id, region: { kind: 'handle', timeIndex: -1, priceIndex: botPriceIdx, cursor: 'ns-resize' } };
    }
    if (dist(p, { x: left, y: midY }) <= tol.handle) {
      return { id: entry.id, region: { kind: 'handle', timeIndex: leftTimeIdx, priceIndex: -1, cursor: 'ew-resize' } };
    }
    if (dist(p, { x: right, y: midY }) <= tol.handle) {
      return { id: entry.id, region: { kind: 'handle', timeIndex: rightTimeIdx, priceIndex: -1, cursor: 'ew-resize' } };
    }
    if (pointInBox(p, x1, y1, x2, y2, tol.line)) {
      return { id: entry.id, region: { kind: 'body', cursor: 'move' } };
    }
    return null;
  }

  function hitTestDrawings(entries, p, touchScale = 1) {
    if (!Array.isArray(entries) || !p) return null;
    const tol = { handle: 10 * touchScale, line: 8 * touchScale };
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      const e = entries[i];
      if (!e || !e.id) continue;
      if (e.type === 'zone' || e.type === 'rectangle') {
        const hit = hitRectangleEntry(e, p, tol);
        if (hit) return hit;
      } else if (e.type === 'line' || e.type === 'horizontal') {
        if (e.y1 != null && Math.abs(p.y - e.y1) <= tol.line) {
          return { id: e.id, region: { kind: 'point', timeIndex: -1, priceIndex: 0, cursor: 'ns-resize' } };
        }
      } else if (e.type === 'trendline' || e.type === 'arrow') {
        if (e.x1 != null && e.y1 != null && dist(p, { x: e.x1, y: e.y1 }) <= tol.handle) {
          return { id: e.id, region: { kind: 'point', timeIndex: 0, priceIndex: 0, cursor: 'move' } };
        }
        if (e.x2 != null && e.y2 != null && dist(p, { x: e.x2, y: e.y2 }) <= tol.handle) {
          return { id: e.id, region: { kind: 'point', timeIndex: 1, priceIndex: 1, cursor: 'move' } };
        }
        if (e.x1 != null && e.y1 != null && e.x2 != null && e.y2 != null) {
          if (distToSegment(p, { x: e.x1, y: e.y1 }, { x: e.x2, y: e.y2 }) <= tol.line) {
            return { id: e.id, region: { kind: 'body', cursor: 'move' } };
          }
        }
      } else if (e.type === 'target100' || e.type === 'position') {
        const { x1, x2, yEntry, yTp, ySl } = e;
        if (x1 != null && x2 != null && yEntry != null) {
          const xa = Math.min(x1, x2);
          const xb = Math.max(x1, x2);
          const ys = [yEntry, yTp ?? yEntry, ySl ?? yEntry];
          const top = Math.min(...ys);
          const bot = Math.max(...ys);
          if (yTp != null && p.x >= xa - tol.line && p.x <= xb + tol.line && Math.abs(p.y - yTp) <= tol.handle) {
            return { id: e.id, region: { kind: 'point', field: 'tp', cursor: 'ns-resize' } };
          }
          if (ySl != null && p.x >= xa - tol.line && p.x <= xb + tol.line && Math.abs(p.y - ySl) <= tol.handle) {
            return { id: e.id, region: { kind: 'point', field: 'sl', cursor: 'ns-resize' } };
          }
          if (pointInBox(p, xa, top, xb, bot, tol.line)) {
            return { id: e.id, region: { kind: 'body', cursor: 'move' } };
          }
        }
      }
    }
    return null;
  }

  /* ── 2. Line Alerts Detector (ported from OpenCharts drawing-tools/line-alerts.ts) ── */
  function linePriceAt(drawing, timeSec) {
    if (!drawing || !drawing.alertEnabled) return null;
    if (drawing.type === 'horizontal' || drawing.type === 'line') {
      const p = Number(drawing.price ?? drawing.points?.[0]?.price);
      return Number.isFinite(p) ? p : null;
    }
    if (drawing.type === 'trendline') {
      const t1 = Number(drawing.time ?? drawing.points?.[0]?.time);
      const p1 = Number(drawing.price ?? drawing.points?.[0]?.price);
      const t2 = Number(drawing.time2 ?? drawing.points?.[1]?.time);
      const p2 = Number(drawing.price2 ?? drawing.points?.[1]?.price);
      if (!Number.isFinite(t1) || !Number.isFinite(t2) || !Number.isFinite(p1) || !Number.isFinite(p2)) return null;
      const dt = t2 - t1;
      if (dt === 0) return null;
      return p1 + ((p2 - p1) / dt) * (timeSec - t1);
    }
    return null;
  }

  function detectLineAlertCrossings(drawings, prevMid, mid, nowSec, firedAt) {
    if (!Array.isArray(drawings) || !Number.isFinite(prevMid) || !Number.isFinite(mid)) return [];
    const map = firedAt instanceof Map ? firedAt : new Map();
    const out = [];
    for (const d of drawings) {
      const lp = linePriceAt(d, nowSec);
      if (lp == null) continue;
      if ((prevMid < lp) === (mid < lp) && mid !== lp) continue;
      const key = String(d.id || lp);
      if (nowSec - (map.get(key) ?? 0) < REFIRE_COOLDOWN_SEC) continue;
      map.set(key, nowSec);
      out.push({ drawing: d, levelPrice: lp });
    }
    return out;
  }

  /* ── Canvas Drawing Helpers ── */
  function positionsLine(positionMedia, pixelRatio, desiredWidthMedia = 1, widthIsBitmap) {
    const scaledWidth = widthIsBitmap ? desiredWidthMedia : Math.round(desiredWidthMedia * pixelRatio);
    const width = Math.max(1, scaledWidth);
    const center = Math.round(positionMedia * pixelRatio);
    const half = Math.floor(width / 2);
    return { position: center - half, length: width };
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function isLightTheme() {
    try {
      return typeof document !== 'undefined' && (
        document.documentElement.dataset.amyfxTheme === 'light' ||
        document.documentElement.dataset.theme === 'light'
      );
    } catch (_) {
      return false;
    }
  }

  function formatWitaDateTime(timeSec) {
    const ts = typeof timeSec === 'number' ? timeSec : Number(timeSec);
    if (!Number.isFinite(ts) || ts <= 0) return ['', ''];
    try {
      const d = new Date(ts * 1000);
      const parts = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Makassar',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(d);
      const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
      return [`${p.day} ${p.month}`, `${p.hour}:${p.minute} WITA`];
    } catch (_) {
      return ['', ''];
    }
  }

  /* ── 3. CrosshairHighlightPrimitive (ported from highlight-bar-crosshair.ts) ── */
  class CrosshairHighlightPrimitive {
    constructor(options = {}) {
      this._options = {
        color: options.color || null
      };
      this._data = { x: 0, visible: false, color: 'rgba(245, 196, 81, 0.09)', barSpacing: 6 };
      this._attachedParams = null;
      this._moveHandler = (param) => this._onMouseMove(param);
      const self = this;
      this._paneViews = [{
        update() {},
        zOrder() { return 'bottom'; },
        renderer() {
          const data = self._data;
          return {
            draw(target) {
              if (!data.visible) return;
              target.useBitmapCoordinateSpace((scope) => {
                const ctx = scope.context;
                const pos = positionsLine(data.x, scope.horizontalPixelRatio, Math.max(2, data.barSpacing));
                ctx.fillStyle = data.color;
                ctx.fillRect(pos.position, 0, pos.length, scope.bitmapSize.height);
              });
            }
          };
        }
      }];
    }

    attached(param) {
      this._attachedParams = param;
      if (param?.chart && typeof param.chart.subscribeCrosshairMove === 'function') {
        param.chart.subscribeCrosshairMove(this._moveHandler);
      }
    }

    detached() {
      const chart = this._attachedParams?.chart;
      if (chart && typeof chart.unsubscribeCrosshairMove === 'function') {
        try { chart.unsubscribeCrosshairMove(this._moveHandler); } catch (_) {}
      }
      this._attachedParams = null;
    }

    paneViews() { return this._paneViews; }
    updateAllViews() {}

    _barSpacing() {
      const chart = this._attachedParams?.chart;
      if (!chart) return 6;
      const ts = chart.timeScale?.();
      const range = ts?.getVisibleLogicalRange?.();
      if (!range || !Number.isFinite(range.to - range.from) || range.to <= range.from) return 6;
      return Math.max(3, Math.min(36, ts.width() / (range.to - range.from)));
    }

    _resolveColor() {
      if (this._options.color) return this._options.color;
      return isLightTheme() ? 'rgba(15, 23, 42, 0.06)' : 'rgba(245, 196, 81, 0.09)';
    }

    _onMouseMove(param) {
      const chart = this._attachedParams?.chart;
      const logical = param?.logical;
      if (logical == null || !chart) {
        this._data = { x: 0, visible: false, color: this._resolveColor(), barSpacing: this._barSpacing() };
        this._attachedParams?.requestUpdate?.();
        return;
      }
      const coord = chart.timeScale?.().logicalToCoordinate?.(logical);
      this._data = {
        x: coord ?? 0,
        visible: coord != null,
        color: this._resolveColor(),
        barSpacing: this._barSpacing()
      };
      this._attachedParams?.requestUpdate?.();
    }
  }

  /* ── 4. SessionBreaksPrimitive (ported from session-breaks.ts, aware of NY 17:00 Gold reset & WITA Killzones) ── */
  class SessionBreaksPrimitive {
    constructor(options = {}) {
      this._options = {
        color: options.color || 'rgba(148, 163, 184, 0.28)',
        width: Number.isFinite(options.width) ? options.width : 1,
        dash: Array.isArray(options.dash) ? options.dash : [4, 4],
        sessionStart: options.sessionStart || 'ny-1700', // 'ny-1700' | 'utc-midnight' | 'wita-killzones'
        visible: options.visible !== false
      };
      this._attachedParams = null;
      this._breakTimes = [];
      this._lastBarTime = 0;
      this._lastSessionKey = null;
      this._nyFormatter = null;
      this._witaFormatter = null;
      this._xs = [];
      this._fireDataUpdated = (scope) => this._onDataUpdated(scope);

      const self = this;
      this._paneViews = [{
        update() {
          if (!self._options.visible || !self._attachedParams?.chart) {
            self._xs = [];
            return;
          }
          const ts = self._attachedParams.chart.timeScale();
          const xs = [];
          for (const t of self._breakTimes) {
            const coord = ts.timeToCoordinate(t);
            if (coord != null) xs.push(coord);
          }
          self._xs = xs;
        },
        zOrder() { return 'bottom'; },
        renderer() {
          const xs = self._xs;
          const opts = self._options;
          return {
            draw(target) {
              if (!opts.visible || !xs.length) return;
              target.useBitmapCoordinateSpace((scope) => {
                const ctx = scope.context;
                ctx.save();
                ctx.strokeStyle = opts.color;
                ctx.lineWidth = Math.max(1, opts.width * scope.horizontalPixelRatio);
                ctx.setLineDash(opts.dash.map((v) => v * scope.verticalPixelRatio));
                for (const x of xs) {
                  const xb = Math.round(x * scope.horizontalPixelRatio);
                  ctx.beginPath();
                  ctx.moveTo(xb, 0);
                  ctx.lineTo(xb, scope.bitmapSize.height);
                  ctx.stroke();
                }
                ctx.restore();
              });
            }
          };
        }
      }];
    }

    setVisible(visible) {
      const next = Boolean(visible);
      if (this._options.visible === next) return;
      this._options.visible = next;
      this.updateAllViews();
      this._attachedParams?.requestUpdate?.();
    }

    setOptions(patch = {}) {
      Object.assign(this._options, patch);
      this._recomputeAll();
      this.updateAllViews();
      this._attachedParams?.requestUpdate?.();
    }

    attached(param) {
      this._attachedParams = param;
      if (param?.series && typeof param.series.subscribeDataChanged === 'function') {
        param.series.subscribeDataChanged(this._fireDataUpdated);
      }
      this._recomputeAll();
    }

    detached() {
      if (this._attachedParams?.series && typeof this._attachedParams.series.unsubscribeDataChanged === 'function') {
        try { this._attachedParams.series.unsubscribeDataChanged(this._fireDataUpdated); } catch (_) {}
      }
      this._attachedParams = null;
    }

    paneViews() { return this._paneViews; }
    updateAllViews() { this._paneViews.forEach((v) => v.update()); }

    _onDataUpdated(scope) {
      if (scope === 'update') this._appendLatest();
      else this._recomputeAll();
      this._attachedParams?.requestUpdate?.();
    }

    _recomputeAll() {
      const series = this._attachedParams?.series;
      const data = typeof series?.data === 'function' ? series.data() : [];
      const breaks = [];
      let prevKey = null;
      let lastTime = 0;
      for (const bar of data) {
        const t = Number(bar?.time);
        if (!Number.isFinite(t)) continue;
        const key = this._sessionKey(t);
        if (prevKey !== null && key !== prevKey) breaks.push(t);
        prevKey = key;
        lastTime = t;
      }
      this._breakTimes = breaks;
      this._lastSessionKey = prevKey;
      this._lastBarTime = lastTime;
    }

    _appendLatest() {
      const series = this._attachedParams?.series;
      const data = typeof series?.data === 'function' ? series.data() : [];
      const last = data[data.length - 1];
      if (!last) return;
      const t = Number(last.time);
      if (!Number.isFinite(t) || t === this._lastBarTime) return;
      if (t < this._lastBarTime) {
        this._recomputeAll();
        return;
      }
      const key = this._sessionKey(t);
      if (this._lastSessionKey !== null && key !== this._lastSessionKey) this._breakTimes.push(t);
      this._lastSessionKey = key;
      this._lastBarTime = t;
    }

    _nyParts(timeSec) {
      if (!this._nyFormatter) {
        this._nyFormatter = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York',
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          hourCycle: 'h23'
        });
      }
      const fields = {};
      for (const part of this._nyFormatter.formatToParts(new Date(timeSec * 1000))) {
        if (part.type !== 'literal') fields[part.type] = Number(part.value);
      }
      return {
        year: fields.year || 1970,
        month: fields.month || 1,
        day: fields.day || 1,
        minutesOfDay: (fields.hour || 0) * 60 + (fields.minute || 0)
      };
    }

    _witaParts(timeSec) {
      if (!this._witaFormatter) {
        this._witaFormatter = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Makassar',
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          hourCycle: 'h23'
        });
      }
      const fields = {};
      for (const part of this._witaFormatter.formatToParts(new Date(timeSec * 1000))) {
        if (part.type !== 'literal') fields[part.type] = Number(part.value);
      }
      return {
        year: fields.year || 1970,
        month: fields.month || 1,
        day: fields.day || 1,
        hour: fields.hour || 0
      };
    }

    _sessionKey(timeSec) {
      if (this._options.sessionStart === 'utc-midnight') {
        return Math.floor(timeSec / 86400);
      }
      const ny = this._nyParts(timeSec);
      let dayMs = Date.UTC(ny.year, ny.month - 1, ny.day);
      // Standard Gold / Forex day rolls at 17:00 America/New_York (05:00/06:00 WITA)
      if (ny.minutesOfDay >= 17 * 60) dayMs += 86400000;
      const tradingDay = Math.floor(dayMs / 86400000);
      if (this._options.sessionStart === 'wita-killzones') {
        const m = ny.minutesOfDay;
        // DST-aware America/New_York ICT windows:
        // 20:00–00:00 NY ASIA | 02:00–05:00 NY LONDON | 07:00–17:00 NY NY | 17:00–18:00 NY ROLLOVER
        let block = 'OFF';
        if (m >= 17 * 60 && m < 18 * 60) block = 'ROLLOVER';
        else if (m >= 20 * 60) block = 'ASIA';
        else if (m >= 2 * 60 && m < 5 * 60) block = 'LONDON';
        else if (m >= 7 * 60 && m < 17 * 60) block = 'NY';
        return `${tradingDay}:${block}`;
      }
      return tradingDay;
    }
  }

  /* ── 5. DeltaTooltipPrimitive (ported from delta-tooltip.ts + delta-tooltip-pane.ts + multi-touch-chart-events.ts) ── */
  const TOOLTIP_STYLES = {
    fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, sans-serif",
    borderRadius: 8,
    itemBlockPadding: 6,
    itemInlinePadding: 10,
    tooltipLineFontWeights: [700, 500, 500],
    tooltipLineFontSizes: [12, 10, 10],
    tooltipLineLineHeights: [16, 13, 13],
    deltaFontWeights: [800, 600],
    deltaFontSizes: [12, 10],
    deltaLineHeights: [16, 14]
  };

  function styleAt(arr, idx, fallback) {
    return arr[idx] ?? arr[arr.length - 1] ?? fallback;
  }

  function measureSectionWidth(ctx, lines, sizes, weights) {
    let maxW = 0;
    ctx.save();
    lines.forEach((line, idx) => {
      ctx.font = `${styleAt(weights, idx, 500)} ${styleAt(sizes, idx, 11)}px ${TOOLTIP_STYLES.fontFamily}`;
      const w = ctx.measureText(String(line)).width;
      if (w > maxW) maxW = w;
    });
    ctx.restore();
    return maxW + TOOLTIP_STYLES.itemInlinePadding * 2;
  }

  function measureSectionHeight(lines, heights) {
    let h = TOOLTIP_STYLES.itemBlockPadding * 1.5;
    lines.forEach((_l, idx) => { h += styleAt(heights, idx, 14); });
    return h;
  }

  class DeltaTooltipPrimitive {
    constructor(options = {}) {
      this._options = {
        lineColor: options.lineColor || 'rgba(245, 196, 81, 0.45)',
        topOffset: Number.isFinite(options.topOffset) ? options.topOffset : 34,
        showTime: options.showTime !== false,
        enabled: options.enabled !== false,
        forceDragMeasure: Boolean(options.forceDragMeasure),
        pipMultiplier: Number.isFinite(options.pipMultiplier) ? options.pipMultiplier : 10, // XAU/USD: $1.00 = 10 pips
        onActiveRange: typeof options.onActiveRange === 'function' ? options.onActiveRange : null
      };
      this._attachedParams = null;
      this._crosshairData = [];
      this._tooltipData = { topSpacing: this._options.topOffset, tooltips: [] };
      this._unSubscribers = [];
      this._mouseState = { drawing: false, startX: null, startLogical: null, startY: null };

      const self = this;
      this._crosshairPaneView = {
        update() {},
        zOrder() { return 'top'; },
        renderer() {
          const items = self._crosshairData;
          return {
            draw(target) {
              if (!items.length) return;
              target.useBitmapCoordinateSpace((scope) => {
                const ctx = scope.context;
                for (const data of items) {
                  const pos = positionsLine(data.x, scope.horizontalPixelRatio, 1.5);
                  ctx.fillStyle = data.color;
                  ctx.fillRect(
                    pos.position,
                    data.topMargin * scope.verticalPixelRatio,
                    pos.length,
                    scope.bitmapSize.height
                  );
                  if (Number.isFinite(data.priceY) && data.priceY >= 0) {
                    ctx.beginPath();
                    ctx.ellipse(
                      data.x * scope.horizontalPixelRatio,
                      data.priceY * scope.verticalPixelRatio,
                      6 * scope.horizontalPixelRatio,
                      6 * scope.verticalPixelRatio,
                      0, 0, Math.PI * 2
                    );
                    ctx.fillStyle = data.markerBorderColor;
                    ctx.fill();
                    ctx.beginPath();
                    ctx.ellipse(
                      data.x * scope.horizontalPixelRatio,
                      data.priceY * scope.verticalPixelRatio,
                      4 * scope.horizontalPixelRatio,
                      4 * scope.verticalPixelRatio,
                      0, 0, Math.PI * 2
                    );
                    ctx.fillStyle = data.markerColor;
                    ctx.fill();
                  }
                }
              });
            }
          };
        }
      };

      this._tooltipPaneView = {
        update() {},
        zOrder() { return 'top'; },
        renderer() {
          const data = self._tooltipData;
          return {
            draw(target) {
              if (!data || !Array.isArray(data.tooltips) || data.tooltips.length < 2) return;
              target.useMediaCoordinateSpace((scope) => {
                const ctx = scope.context;
                const light = isLightTheme();
                const bg = light ? 'rgba(255, 255, 255, 0.96)' : 'rgba(13, 21, 35, 0.94)';
                const borderCol = light ? 'rgba(15, 23, 42, 0.14)' : 'rgba(245, 196, 81, 0.35)';
                const textColors = light ? ['#0F172A', '#475569', '#64748B'] : ['#F8FAFC', '#94A3B8', '#94A3B8'];

                const mainY = data.topSpacing ?? 34;
                const leftH = measureSectionHeight(data.tooltips[0].lineContent, TOOLTIP_STYLES.tooltipLineLineHeights);
                const rightH = measureSectionHeight(data.tooltips[1].lineContent, TOOLTIP_STYLES.tooltipLineLineHeights);
                const deltaLines = [data.deltaTopLine, data.deltaBottomLine].filter(Boolean);
                const deltaH = measureSectionHeight(deltaLines, TOOLTIP_STYLES.deltaLineHeights);
                const mainH = Math.max(leftH, rightH, deltaH);

                const calcPos = (idx) => {
                  const tt = data.tooltips[idx];
                  const w = measureSectionWidth(ctx, tt.lineContent, TOOLTIP_STYLES.tooltipLineFontSizes, TOOLTIP_STYLES.tooltipLineFontWeights);
                  const idealX = Math.min(Math.max(4, tt.x - w / 2), Math.max(4, scope.mediaSize.width - w - 4));
                  return { x: idealX, width: w, leftSpace: idealX, rightSpace: Math.max(0, scope.mediaSize.width - w - idealX) };
                };

                const leftPos = calcPos(0);
                const rightPos = calcPos(1);
                const minDeltaW = measureSectionWidth(ctx, deltaLines, TOOLTIP_STYLES.deltaFontSizes, TOOLTIP_STYLES.deltaFontWeights);
                const overlap = minDeltaW + leftPos.x + leftPos.width - rightPos.x;
                if (overlap > 0) {
                  const half = overlap / 2;
                  if (leftPos.leftSpace >= half && rightPos.rightSpace >= half) {
                    leftPos.x -= half;
                    rightPos.x += half;
                  } else if (leftPos.leftSpace < rightPos.rightSpace) {
                    const rem = overlap - leftPos.leftSpace;
                    leftPos.x -= leftPos.leftSpace;
                    rightPos.x = Math.min(scope.mediaSize.width - rightPos.width - 4, rightPos.x + rem);
                  } else {
                    const rem = overlap - rightPos.rightSpace;
                    leftPos.x = Math.max(4, leftPos.x - rem);
                    rightPos.x += rightPos.rightSpace;
                  }
                }

                const deltaW = Math.max(minDeltaW, Math.round(rightPos.x - leftPos.x - leftPos.width));
                const mainX = Math.round(leftPos.x);
                const mainW = Math.round(leftPos.width + deltaW + rightPos.width);
                const leftCentreX = Math.round(leftPos.x + leftPos.width / 2);
                const deltaCentreX = Math.round(leftPos.x + leftPos.width + deltaW / 2);
                const rightCentreX = Math.round(leftPos.x + leftPos.width + deltaW + rightPos.width / 2);

                ctx.save();
                ctx.fillStyle = bg;
                ctx.strokeStyle = borderCol;
                ctx.lineWidth = 1;
                ctx.shadowBlur = 10;
                ctx.shadowColor = light ? 'rgba(15, 23, 42, 0.16)' : 'rgba(0, 0, 0, 0.5)';
                drawRoundedRectPath(ctx, mainX, mainY, mainW, mainH, TOOLTIP_STYLES.borderRadius);
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.stroke();

                // Center delta tint block
                ctx.fillStyle = data.deltaBackgroundColor || 'rgba(16, 185, 129, 0.18)';
                ctx.fillRect(Math.round(leftPos.x + leftPos.width), mainY + 1, deltaW, mainH - 2);

                // Side tooltips text
                [0, 1].forEach((idx) => {
                  const tt = data.tooltips[idx];
                  const cx = idx === 0 ? leftCentreX : rightCentreX;
                  const secH = idx === 0 ? leftH : rightH;
                  let y = mainY + Math.round(TOOLTIP_STYLES.itemBlockPadding + (mainH - secH) / 2);
                  tt.lineContent.forEach((line, li) => {
                    ctx.font = `${styleAt(TOOLTIP_STYLES.tooltipLineFontWeights, li, 500)} ${styleAt(TOOLTIP_STYLES.tooltipLineFontSizes, li, 10)}px ${TOOLTIP_STYLES.fontFamily}`;
                    ctx.fillStyle = styleAt(textColors, li, '#F8FAFC');
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'top';
                    ctx.fillText(line, cx, y);
                    y += styleAt(TOOLTIP_STYLES.tooltipLineLineHeights, li, 13);
                  });
                });

                // Center delta pips + USD text
                let dy = mainY + Math.round(TOOLTIP_STYLES.itemBlockPadding + (mainH - deltaH) / 2);
                deltaLines.forEach((line, li) => {
                  ctx.font = `${styleAt(TOOLTIP_STYLES.deltaFontWeights, li, 600)} ${styleAt(TOOLTIP_STYLES.deltaFontSizes, li, 10)}px ${TOOLTIP_STYLES.fontFamily}`;
                  ctx.fillStyle = data.deltaTextColor || '#34D399';
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'top';
                  ctx.fillText(line, deltaCentreX, dy);
                  dy += styleAt(TOOLTIP_STYLES.deltaLineHeights, li, 14);
                });
                ctx.restore();
              });
            }
          };
        }
      };

      this._paneViews = [this._crosshairPaneView, this._tooltipPaneView];
    }

    setEnabled(enabled) {
      this._options.enabled = Boolean(enabled);
      if (!this._options.enabled) this.clear();
    }

    setForceDragMeasure(force) {
      this._options.forceDragMeasure = Boolean(force);
      if (!this._options.forceDragMeasure) this.clear();
    }

    clear() {
      this._crosshairData = [];
      this._tooltipData = { topSpacing: this._options.topOffset, tooltips: [] };
      this._options.onActiveRange?.(null);
      this._attachedParams?.requestUpdate?.();
    }

    attached(param) {
      this._attachedParams = param;
      const chart = param?.chart;
      const el = chart?.chartElement?.();
      if (!chart || !el) return;

      const add = (type, fn, opts) => {
        el.addEventListener(type, fn, opts);
        this._unSubscribers.push(() => el.removeEventListener(type, fn, opts));
      };

      const pointForClient = (clientX, clientY) => {
        const box = el.getBoundingClientRect();
        const leftW = chart.priceScale?.('left')?.width?.() || 0;
        const x = clientX - box.left - leftW;
        const tsW = chart.timeScale?.().width?.() || box.width;
        if (x < 0 || x > tsW) return null;
        const logical = chart.timeScale?.().coordinateToLogical?.(x);
        if (logical == null) return null;
        return { x, index: logical, y: clientY - box.top };
      };

      add('touchstart', (ev) => {
        if (!this._options.enabled) return;
        if (ev.targetTouches && ev.targetTouches.length >= 2) {
          this._handleTouchPoints(ev.targetTouches, pointForClient);
        }
      }, { passive: true });

      add('touchmove', (ev) => {
        if (!this._options.enabled) return;
        if (ev.targetTouches && ev.targetTouches.length >= 2) {
          this._handleTouchPoints(ev.targetTouches, pointForClient);
        } else if (this._crosshairData.length) {
          this.clear();
        }
      }, { passive: true });

      const onTouchEnd = (ev) => {
        if (!ev.targetTouches || ev.targetTouches.length < 2) {
          if (this._crosshairData.length) this.clear();
        }
      };
      add('touchend', onTouchEnd, { passive: true });
      add('touchcancel', onTouchEnd, { passive: true });

      add('mousedown', (ev) => {
        if (!this._options.enabled) return;
        if (!(this._options.forceDragMeasure || ev.altKey || ev.shiftKey)) return;
        const pt = pointForClient(ev.clientX, ev.clientY);
        if (!pt) return;
        this._mouseState = { drawing: true, startX: pt.x, startLogical: pt.index, startY: pt.y };
      });

      add('mousemove', (ev) => {
        if (!this._options.enabled || !this._mouseState.drawing) return;
        if (!(this._options.forceDragMeasure || ev.altKey || ev.shiftKey)) {
          this._mouseState.drawing = false;
          this.clear();
          return;
        }
        const pt = pointForClient(ev.clientX, ev.clientY);
        if (!pt) return;
        this._showPoints([
          { x: this._mouseState.startX, index: this._mouseState.startLogical, y: this._mouseState.startY },
          pt
        ]);
      });

      const stopMouse = () => {
        if (this._mouseState.drawing) {
          this._mouseState.drawing = false;
          this.clear();
        }
      };
      add('mouseup', stopMouse);
      add('mouseleave', stopMouse);
    }

    detached() {
      for (const unsub of this._unSubscribers) {
        try { unsub(); } catch (_) {}
      }
      this._unSubscribers = [];
      this._attachedParams = null;
    }

    paneViews() { return this._paneViews; }
    updateAllViews() {}

    _handleTouchPoints(targetTouches, pointForClient) {
      const pts = [];
      for (let i = 0; i < Math.min(2, targetTouches.length); i += 1) {
        const t = targetTouches.item(i);
        if (!t) continue;
        const pt = pointForClient(t.clientX, t.clientY);
        if (pt) pts.push(pt);
      }
      if (pts.length >= 2) this._showPoints(pts);
      else this.clear();
    }

    _showPoints(points) {
      const series = this._attachedParams?.series;
      if (!series || points.length < 2) {
        this.clear();
        return;
      }

      const sorted = [...points.slice(0, 2)].sort((a, b) => a.index - b.index);
      const tooltips = [];
      const crosshairData = [];
      const values = [];
      const light = isLightTheme();
      const markerBorder = light ? '#FFFFFF' : '#06090F';

      for (const pt of sorted) {
        const bar = typeof series.dataByIndex === 'function' ? series.dataByIndex(pt.index) : null;
        if (!bar) continue;
        const price = Number(bar.close ?? bar.value);
        if (!Number.isFinite(price)) continue;
        values.push({ price, index: pt.index });
        const priceY = series.priceToCoordinate?.(price) ?? -1;
        const [dateStr, timeStr] = formatWitaDateTime(bar.time);
        const lineContent = [`$${price.toFixed(2)}`];
        if (this._options.showTime && (dateStr || timeStr)) {
          lineContent.push(dateStr || '', timeStr || '');
        }
        tooltips.push({ x: pt.x, lineContent: lineContent.filter(Boolean) });
        crosshairData.push({
          x: pt.x,
          priceY,
          color: this._options.lineColor,
          topMargin: this._options.topOffset,
          markerColor: '#F5C451',
          markerBorderColor: markerBorder
        });
      }

      if (values.length < 2) {
        this.clear();
        return;
      }

      const diff = values[1].price - values[0].price;
      const pips = diff * this._options.pipMultiplier;
      const pct = values[0].price > 0 ? (diff / values[0].price) * 100 : 0;
      const bars = Math.max(0, Math.round(values[1].index - values[0].index));
      const positive = diff >= 0;
      const sign = positive ? '+' : '';

      this._crosshairData = crosshairData;
      this._tooltipData = {
        topSpacing: this._options.topOffset,
        tooltips,
        deltaTopLine: `${sign}${pips.toFixed(1)} Pips`,
        deltaBottomLine: `${sign}$${diff.toFixed(2)} (${sign}${pct.toFixed(2)}%) · ${bars} bar`,
        deltaBackgroundColor: positive ? 'rgba(16, 185, 129, 0.18)' : 'rgba(239, 68, 68, 0.18)',
        deltaTextColor: positive ? (light ? '#047857' : '#34D399') : (light ? '#DC2626' : '#F87171')
      };
      this._options.onActiveRange?.({
        from: values[0].index,
        to: values[1].index,
        diff,
        pips,
        bars,
        positive
      });
      this._attachedParams?.requestUpdate?.();
    }
  }

  const exported = {
    dist,
    distToSegment,
    snapAngle,
    pointInBox,
    hitTestDrawings,
    linePriceAt,
    detectLineAlertCrossings,
    CrosshairHighlightPrimitive,
    SessionBreaksPrimitive,
    DeltaTooltipPrimitive
  };

  globalScope.AmyOpenChartsPlugins = exported;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
