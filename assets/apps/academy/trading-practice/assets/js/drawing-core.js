/* Amy FX Trading Practice — pure TIME + PRICE drawing model. */
(function (root) {
  'use strict';

  if (root.AmyPracticeDrawing) return;

  var TYPE_ALIASES = Object.freeze({ zone: 'rectangle' });
  var SINGLE_POINT = Object.freeze(['horizontal', 'horizontalRay', 'vertical', 'cross', 'entry', 'stop', 'target', 'text', 'note', 'priceNote']);
  var TWO_POINT = Object.freeze(['trend', 'fibonacci', 'priceRange', 'datePriceRange', 'rectangle', 'arrow', 'circle', 'ray', 'extended', 'regression', 'flat', 'fibTime', 'ellipse', 'forecast', 'dateRange', 'callout', 'ob', 'fvg', 'liquidity', 'ote', 'premium', 'discount']);
  var THREE_POINT = Object.freeze(['fibExtension', 'parallelChannel', 'rotated', 'triangle', 'fibChannel', 'longPosition', 'shortPosition']);
  var SUPPORTED = Object.freeze(SINGLE_POINT.concat(TWO_POINT, THREE_POINT, ['path', 'highlighter', 'polyline']));

  function finite(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function normalizePoint(value) {
    if (!value) return null;
    var time = finite(value.time);
    var price = finite(value.price);
    if (time == null || price == null) return null;
    return { time: Math.round(time), price: price };
  }

  function normalizeType(value) {
    var requested = String(value || '');
    var type = TYPE_ALIASES[requested] || requested;
    return SUPPORTED.indexOf(type) >= 0 ? type : null;
  }

  function requiredPoints(type) {
    var normalized = normalizeType(type);
    if (SINGLE_POINT.indexOf(normalized) >= 0) return 1;
    if (TWO_POINT.indexOf(normalized) >= 0) return 2;
    if (THREE_POINT.indexOf(normalized) >= 0) return 3;
    if (['path','highlighter','polyline'].includes(normalized)) return 2;
    return 0;
  }

  function identifier() {
    if (root.crypto && typeof root.crypto.randomUUID === 'function') return 'drawing-' + root.crypto.randomUUID();
    return 'drawing-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function normalizeStyle(style) {
    style = style || {};
    var colorStr = String(style.color || '').trim();
    var isValidColor = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(colorStr) || /^(rgb|hsl)a?\(/.test(colorStr);
    var ls = String(style.lineStyle || 'solid').toLowerCase();
    var lineStyle = (ls === 'dashed' || ls === 'dotted') ? ls : 'solid';
    return {
      color: isValidColor ? colorStr : null,
      width: Number.isFinite(Number(style.width)) ? Math.max(1, Math.min(8, Number(style.width))) : 2,
      opacity: style.opacity != null && Number.isFinite(Number(style.opacity)) ? Math.max(.1, Math.min(1, Number(style.opacity))) : 1,
      lineStyle: lineStyle
    };
  }

  function normalizeDrawing(input) {
    if (!input) return null;
    var type = normalizeType(input.type);
    if (!type) return null;
    var rawPoints = Array.isArray(input.points) ? input.points : [input.a, input.b, input.c];
    var points = rawPoints.map(normalizePoint).filter(Boolean);
    if (points.length < requiredPoints(type)) return null;
    return {
      id: String(input.id || identifier()),
      type: type,
      points: points,
      style: normalizeStyle(input.style),
      replayCreatedAt: input.replayCreatedAt == null ? null : finite(input.replayCreatedAt),
      text: String(input.text || '').trim().slice(0, 240),
      name: String(input.name || '').trim().slice(0,48),
      frames: Array.isArray(input.frames) ? input.frames.filter(function (v) { return /^(M1|M5|M15|M30|H1|H4|D1)$/.test(v); }) : [],
      fill: input.fill == null || !Number.isFinite(+input.fill) ? null : Math.min(1,Math.max(0,+input.fill)),
      fontSize: Math.min(30,Math.max(8,Number(input.fontSize)||12)),
      anchor: input.anchor === 'end' ? 'end' : 'start',
      group: String(input.group || '').slice(0,32),
      locked: Boolean(input.locked),
      visible: input.visible !== false,
      createdAt: Number(input.createdAt || Date.now())
    };
  }

  function create(type, points, options) {
    options = options || {};
    return normalizeDrawing({
      id: options.id, name: options.name, group: options.group, frames: options.frames, fill: options.fill, fontSize: options.fontSize, anchor: options.anchor,
      type: type,
      points: points,
      style: options.style,
      replayCreatedAt: options.replayCreatedAt,
      text: options.text,
      locked: options.locked,
      visible: options.visible,
      createdAt: options.createdAt
    });
  }

  function clone(drawing) {
    var normalized = normalizeDrawing(drawing);
    if (!normalized) return null;
    return {
      id: normalized.id,
      type: normalized.type,
      points: normalized.points.map(function (point) { return { time: point.time, price: point.price }; }),
      style: normalizeStyle(normalized.style),
      replayCreatedAt: normalized.replayCreatedAt,
      text: normalized.text,
      group: normalized.group, name: normalized.name, frames: normalized.frames, fill: normalized.fill, fontSize: normalized.fontSize, anchor: normalized.anchor,
      locked: normalized.locked,
      visible: normalized.visible,
      createdAt: normalized.createdAt
    };
  }

  function move(drawing, deltaTime, deltaPrice) {
    var normalized = clone(drawing);
    var time = finite(deltaTime);
    var price = finite(deltaPrice);
    if (!normalized || time == null || price == null) return normalized;
    normalized.points = normalized.points.map(function (point) {
      return { time: Math.round(point.time + time), price: point.price + price };
    });
    return normalized;
  }

  function updatePoint(drawing, index, point) {
    var normalized = clone(drawing);
    var nextPoint = normalizePoint(point);
    var target = Number(index);
    if (!normalized || !nextPoint || !Number.isInteger(target) || target < 0 || target >= normalized.points.length) return normalized;
    normalized.points[target] = nextPoint;
    return normalized;
  }

  function positionStats(drawing) {
    var normalized = normalizeDrawing(drawing);
    if (!normalized || ['longPosition', 'shortPosition'].indexOf(normalized.type) < 0) return null;
    var entry = normalized.points[0].price;
    var target = normalized.points[1].price;
    var stop = normalized.points[2].price;
    var sign = normalized.type === 'longPosition' ? 1 : -1;
    var risk = (entry - stop) * sign;
    var reward = (target - entry) * sign;
    var valid = entry > 0 && target > 0 && stop > 0 && risk > 0 && reward > 0;
    return { entry: entry, target: target, stop: stop, risk: risk, reward: reward, valid: valid, rr: valid ? reward / risk : null };
  }

  root.AmyPracticeDrawing = Object.freeze({
    SUPPORTED: SUPPORTED,
    SINGLE_POINT: SINGLE_POINT,
    TWO_POINT: TWO_POINT,
    THREE_POINT: THREE_POINT,
    normalizeStyle: normalizeStyle,
    normalizePoint: normalizePoint,
    normalizeDrawing: normalizeDrawing,
    normalizeType: normalizeType,
    requiredPoints: requiredPoints,
    create: create,
    clone: clone,
    move: move,
    updatePoint: updatePoint,
    positionStats: positionStats
  });
})(typeof window !== 'undefined' ? window : globalThis);
