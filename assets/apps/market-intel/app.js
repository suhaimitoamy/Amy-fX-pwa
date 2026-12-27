function resolveApiBase() {
  const host = typeof location !== 'undefined' ? String(location.hostname || '') : '';
  const isLocal = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
  return isLocal ? '/api' : 'https://amy-fx.vercel.app/api';
}
const API_BASE = resolveApiBase();
const REFRESH_INTERVAL = 60 * 1000;

// ─── State ───────────────────────────────────────────────
let currentTab = 'news';
let pendingNewsId = '';
let newsFetchSequence = 0;
let isCalendarLive = false;
let latestNewsItems = [];
let currentNewsFilter = 'gold';
let calendarEvents = [];
let currentCalendarFilter = 'gold';

const CALENDAR_ENDPOINTS = [
  ...(typeof location !== 'undefined'
    && location.origin
    && !location.origin.startsWith('file:')
    && String(location.hostname || '').toLowerCase() !== 'appassets.androidplatform.net'
    ? [`${location.origin}/api/calendar`]
    : []),
  'https://amy-fx.vercel.app/api/calendar',
  'https://nfs.faireconomy.media/ff_calendar_thisweek.json'
];
const CALENDAR_CACHE_KEY = 'amy_economic_calendar_v1';
const RELEASE_CACHE_KEY = 'amy.market.release_history.v1';
const NEWS_CACHE_KEY = 'amyfx.assistant.news.v1';
const MACRO_CACHE_KEY = 'amy_macro_snapshot_v1';
const MACRO_MEMORY_TTL_MS = 45 * 1000;
const MACRO_CACHE_MAX_AGE_MS = 15 * 60 * 1000;
let latestMacroSnapshot = null;
let macroFetchInFlight = null;

// ─── Shared Helpers ──────────────────────────────────────
function newsId(item) {
  return String(item?.id || `${item?.time || ''}:${item?.textOriginal || item?.text || ''}`);
}

function newsTargetUrl(id) {
  return `file:///android_asset/apps/market-intel/index.html#news=${encodeURIComponent(id)}`;
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ');
}

function cleanNewsContent(value) {
  return decodeHtmlEntities(value)
    .replace(/\r\n?/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\u200b|\u200c|\u200d|\ufeff/g, '')
    .replace(/https?:\/\/(?:t\.me|telegram\.me|telegram\.dog)\/\S+/gi, '')
    .replace(/Please open Telegram to view this post/gi, '')
    .replace(/VIEW IN TELEGRAM/gi, '')
    .replace(/Buka Telegram untuk melihat postingan ini/gi, '')
    .replace(/LIHAT DI TELEGRAM/gi, '')
    .replace(/@?SM[\s_-]*News[\s_-]*(?:24h?|24[\s_-]*jam)?/gi, '')
    .replace(/Follow\s+For\s+Real-Time\s+Company\s+Profit\s+Reports!?/gi, '')
    .replace(/Ikuti\s+Untuk\s+Laporan\s+Laba\s+Perusahaan\s+Real-Time!?/gi, '')
    .replace(/^\s*(?:Updates\s+From|Explore\s+Results\s+On|Info\s+Terbaru\s+dari|Telusuri\s+Hasil\s+Pada)\b.*$/gim, '')
    .replace(/^\s*(?:sumber|source|via)\s*[:·].*$/gim, '')
    .replace(/^\s*[|·]\s*/gm, '')
    .replace(/[_\u2014\u2013\-]{5,}/g, '')
    .replace(/(?:[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\s*\d+\s*)+$/gmu, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isStockNoise(textLower) {
  return (
    textLower.includes('earnings report') ||
    textLower.includes('laporan laba') ||
    textLower.includes('eps |') ||
    textLower.includes('market cap:') ||
    textLower.includes('min left for the new york session') ||
    textLower.includes('menit lagi menjelang sesi new york') ||
    textLower.includes('us30 companies') ||
    textLower.includes('perusahaan us30') ||
    textLower.includes('usnas100') ||
    /\bipo\b/i.test(textLower)
  );
}

const GOLD_CORE_KEYWORDS = [
  'gold', 'xau', 'emas', 'bullion', 'fed', 'fomc', 'powell', 'warsh',
  'inflation', 'inflasi', 'cpi', 'pce', 'ppi', 'treasury', 'yield', 'obligasi',
  'dxy', 'dollar', 'dolar', 'nfp', 'payroll', 'jobless', 'unemployment', 'klaim pengangguran',
  'war', 'perang', 'geopolit', 'iran', 'israel', 'hormuz', 'russia', 'rusia', 'ukraine', 'ukraina',
  'putin', 'gencatan senjata', 'ceasefire', 'nuklir', 'nuclear', 'serangan', 'attack', 'strike',
  'rudal', 'missile', 'safe haven', 'central bank', 'bank sentral', 'suku bunga', 'interest rate',
  'rate cut', 'rate hike', 'tariff', 'tarif', 'sanctions', 'sanksi', 'oil', 'minyak', 'brent', 'opec',
  'gdp', 'pdb', 'retail sales', 'pmi', 'recession', 'resesi', 'sofr', 'financing rate'
];

function isNewsRelevantForGold(item) {
  if (!item) return false;
  const text = `${item.text || ''} ${item.textOriginal || ''}`.toLowerCase();
  const hasCoreKeyword = GOLD_CORE_KEYWORDS.some(kw => text.includes(kw));
  if (isStockNoise(text) && !hasCoreKeyword) return false;
  if (hasCoreKeyword) return true;
  return item.relevant === true && !isStockNoise(text);
}

function classifyNewsCategory(item) {
  const t = `${item?.text || ''} ${item?.textOriginal || ''}`.toLowerCase();
  if (/\b(fed|fomc|powell|warsh|suku bunga|interest rate|rate cut|rate hike|bank sentral|central bank|sofr|yield|treasury|obligasi)\b/i.test(t)) {
    return { label: 'The Fed & Yield', cls: 'cat-fed' };
  }
  if (/\b(cpi|pce|ppi|inflasi|inflation|nfp|payroll|jobless|unemployment|klaim|gdp|pdb|retail sales|pmi|philly fed)\b/i.test(t)) {
    return { label: 'Data Makro AS', cls: 'cat-macro' };
  }
  if (/\b(iran|israel|hormuz|russia|rusia|ukraine|ukraina|putin|war|perang|nuklir|nuclear|rudal|missile|ceasefire|gencatan|geopolit|serangan|attack|retaliat|pentagon|crimea|krimea|tariff|tarif|sanksi|sanctions)\b/i.test(t)) {
    return { label: 'Geopolitik', cls: 'cat-geo' };
  }
  if (/\b(oil|minyak|brent|wti|opec|energi|energy)\b/i.test(t)) {
    return { label: 'Energi', cls: 'cat-energy' };
  }
  if (/\b(gold|xau|emas|bullion|dxy|dollar|dolar|safe haven)\b/i.test(t)) {
    return { label: 'Gold & USD', cls: 'cat-gold' };
  }
  return { label: 'Pasar Global', cls: 'cat-global' };
}

function getNewsImpactLevel(item) {
  if (String(item?.impact || '').toLowerCase() === 'high') return 'high';
  const t = `${item?.text || ''} ${item?.textOriginal || ''}`.toLowerCase();
  if (/\b(fomc|powell|cpi|nfp|payroll|pce|ppi|rate cut|rate hike|war|perang|nuklir|nuclear|rudal|missile|hormuz|retaliat|ceasefire|gencatan|recession|resesi|tariff|tarif|sanctions|sanksi)\b/i.test(t)) {
    return 'high';
  }
  return 'medium';
}

function prepareNewsItem(item) {
  const prepared = { ...item, provenance:item.provenance||{source:item.source,id:item.id,link:item.link} };
  prepared.textOriginal = cleanNewsContent(prepared.textOriginal);
  prepared.text = cleanNewsContent(prepared.text) || prepared.textOriginal || 'Berita terbaru XAU/USD.';
  prepared.impact = getNewsImpactLevel(prepared);
  prepared.relevant = isNewsRelevantForGold(prepared);
  prepared.text = model.terms(prepared.text);
  prepared.link = model.sourceLink(prepared.link);
  return prepared;
}

window.openEvidenceNews = function(id) {
  activateTab('news');
  if (!focusNewsItem(id)) {
    setNewsFilter('all');
    focusNewsItem(id);
  }
};

window.openEvidenceCalendar = function() {
  activateTab('calendar');
};

function readNewsRoute() {
  try {
    const hash = (location.hash || '').replace(/^#/, '');
    const params = new URLSearchParams(hash.includes('=') ? hash : location.search);
    return params.get('news') || '';
  } catch (_) {
    return '';
  }
}
function truncate(text, max) {
  const s = String(text || '');
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}

function parseCalendarNumber(str) {
  const match = String(str ?? '').trim().match(/^([-+]?\d+(?:[.,]\d+)?)\s*([%KMB]?)$/i);
  if (!match) return null;
  return Number(match[1].replace(',', '.'));
}

function analyzeMacroEvent(ev) {
  if (!ev) return null;
  const title = String(ev.title || '').trim();
  const fVal = parseCalendarNumber(ev.forecast);
  const pVal = parseCalendarNumber(ev.previous);
  const aVal = parseCalendarNumber(ev.actual);
  const isReleased = aVal !== null;
  const category = /claims/i.test(title) ? 'claims' : /unemployment rate/i.test(title) ? 'labor' :
    /non-?farm|payroll|nfp|\badp\b/i.test(title) ? 'jobs' : /cpi|ppi|pce|inflation/i.test(title) ? 'inflation' : 'other';
  const inverseUsd = category === 'claims' || category === 'labor';
  const value = isReleased ? aVal : fVal;
  const ref = isReleased ? fVal ?? pVal : pVal;
  const delta = value === null || ref === null ? 0 : value - ref;
  const pressure = delta * (inverseUsd ? -1 : 1);
  const bias = !pressure || category === 'other' ? 'NEUTRAL' : pressure > 0 ? 'BEARISH_PRESSURE' : 'BULLISH_BOUNCE';
  const scenarioDesc = category === 'other' || !delta ? '' :
    `${title} ${delta > 0 ? 'di atas' : 'di bawah'} Forecast. Dalam model Kompas, selisih ini ${pressure > 0 ? 'menekan' : 'mendukung'} emas. Bandingkan dengan reaksi DXY dan US 10Y.`;
  return { title, category, bias, scenarioDesc, fVal, pVal, aVal, isReleased, inverseUsd };
}
// ─── Live Macro Snapshot Fetcher (DXY, US10Y, VIX, Gold, Silver) ───
function readCachedMacroSnapshot() {
  try {
    const raw = localStorage.getItem(MACRO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.quotes) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

async function fetchMacroSnapshot(force = false) {
  const now = Date.now();
  if (!force && latestMacroSnapshot && (now - (latestMacroSnapshot._fetchedAt || 0)) < MACRO_MEMORY_TTL_MS) {
    return latestMacroSnapshot;
  }
  if (macroFetchInFlight) {
    return macroFetchInFlight;
  }

  const runFetch = (async () => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 5200) : null;
    try {
      const url = `${API_BASE}/macro-snapshot${force ? '?force=1' : ''}`;
      const res = await fetch(url, {
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.quotes) {
        const availableCount = Number(data.availableCount ?? data.liveCount ?? 0);
        if (!availableCount) throw new Error('Feed Offline');
        const snap = {
          ...data,
          availableCount,
          _fetchedAt: Date.now(),
          _sourceMode: availableCount > 0 ? 'live' : 'offline'
        };
        latestMacroSnapshot = snap;
        try { localStorage.setItem(MACRO_CACHE_KEY, JSON.stringify(snap)); } catch (_) {}
        return snap;
      }
    } catch (_) {
      // Fall back honestly to localStorage cache if still within 15m freshness window
      const cached = latestMacroSnapshot || readCachedMacroSnapshot();
      if (cached && cached.quotes) {
        const ageMs = Date.now() - (cached._fetchedAt || Date.parse(cached.updatedAt || cached.fetchedAt) || 0);
        return {
          ...cached,
          _sourceMode: ageMs > MACRO_CACHE_MAX_AGE_MS ? 'stale' : 'cache'
        };
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
    return {
      ok: false,
      liveCount: 0,
      quotes: { dxy: null, us10y: null, vix: null, gold: null, silver: null },
      _fetchedAt: Date.now(),
      _sourceMode: 'offline'
    };
  })();

  {
    macroFetchInFlight = runFetch;
    runFetch.finally(() => {
      if (macroFetchInFlight === runFetch) macroFetchInFlight = null;
    });
  }
  return runFetch;
}
function getCachedCalendar() {
  try {
    const raw = localStorage.getItem(CALENDAR_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function saveCalendarToCache(events, fetchedAt = Date.now()) {
  try {
    if (Array.isArray(events) && events.length > 0) {
      const savedAt=Date.now();
      localStorage.setItem(RELEASE_CACHE_KEY,JSON.stringify({savedAt,events}));
      localStorage.setItem(CALENDAR_CACHE_KEY, JSON.stringify({ savedAt:fetchedAt, _fetchedAt:fetchedAt, events }));
    }
  } catch (_) {}
}


const byId = id => document.getElementById(id);
const sheet = document.querySelector('.mi-sheet');
const minute = 60000;
const savedKey = 'amyfx.intel.saved.v1';
const readKey = 'amyfx.intel.read.v1';
const panels = ['news', 'calendar', 'sentiment'];
const scrollOffsets = {};
const inflight = new Map();
const lastAttempt = {};
let model, macro, kompas, selectedDay, today, queued, openSheet, timer;
let saved = [], read = [], lastSync = 0, calendarAt = 0, newsOnline = false, calendarPending = true;
let showHistory = false, lastLockRow = '';
const sheetTrail = [];
const icons = {
  back: 'M20 12H4m7-7-7 7 7 7', arrow: 'M4 12h16m-7-7 7 7-7 7',
  next: 'm9 5 7 7-7 7', down: 'm5 9 7 7 7-7',
  refresh: 'M20 5v6h-6M4 19v-6h6M4.6 8A8 8 0 0 1 20 11M4 13a8 8 0 0 0 15.4 3',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 0 1 10 0v3m-5 4v3',
  saved: 'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z', close: 'M5 5l14 14M5 19 19 5',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  sliders: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0Zm6 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0ZM7 18a2 2 0 1 1 4 0 2 2 0 1 1-4 0Z',
  chart: 'M3 11h3v7H3zM4.5 8v3m0 7v3M10 6h3v8h-3zM11.5 3v3m0 8v3M17 9h3v8h-3zM18.5 6v3m0 8v3',
  external: 'M14 4h6v6M20 4l-9 9m-1-8H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
  diamond: 'm12 3 9 9-9 9-9-9Z'
};
const icon = (name, filled = false) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const attr = (action, value = '') => `data-action="${action}" data-value="${escapeHtml(value)}"`;
const empty = text => `<p class="mi-empty">${escapeHtml(text)}</p>`;
const cta = text => `<span class="mi-cta">${text} ${icon('arrow')}</span>`;
const dateLine = date => `${model.dayLabel(Date.parse(date))} · ${model.wita(Date.parse(date))} WITA`;
const artwork = art => `<span aria-hidden="true" class="mi-art ${art}"></span>`;
const labelImpact = ev => ({ high: 'Tinggi', medium: 'Sedang', low: 'Rendah', holiday: 'Libur' }[ev.impact] || 'Lainnya');
const eventById = id => calendarEvents.find(ev => ev.id === id);
const article = id => [...latestNewsItems, ...saved].find(item => newsId(item) === id);
const isSaved = id => saved.some(n => newsId(n) === id);

function stored(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; }
}

function persist(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); return true; }
  catch (_) { return false; }
}

function syncBadge(ts, live) {
  let syncTone = 'offline';
  let text = 'Offline';
  if (ts && Date.now() - ts > 86400000) {
    text = 'Cache usang';
  } else if (live && ts) {
    syncTone = 'live';
    text = 'Sinkron ' + model.wita(ts);
  } else if (ts) {
    syncTone = 'cache';
    text = 'Cache ' + model.wita(ts);
  } else if (inflight.size) text = 'Memuat…';
  return `<small class="km-sync tone-${escapeHtml(syncTone)}" title="WITA">${text}</small>`;
}

function lockRange(ev) {
  const ts = Date.parse(ev.date);
  return `${model.wita(ts - 30 * minute)} – ${model.wita(ts + 30 * minute)} WITA`;
}

function renderLock() {
  const lock = model.newsLock(calendarEvents, Date.now());
  const ev = lock.event;
  let row = '';
  if (ev) {
    const title = lock.locked ? 'News Lock' : 'Menjelang rilis';
    const caption = currentTab !== 'calendar' && lock.minsUntil > 0
      ? `${escapeHtml(ev.title)} dalam ${lock.minsUntil} menit` : lockRange(ev);
    row = `<button class="mi-lock" ${attr('event', ev.id)}>${icon(lock.locked ? 'lock' : 'clock')}<span><b>${title}</b> · ${caption}${isCalendarLive ? '' : ' · Tentatif'}</span>${icon('next')}</button>`;
  } else if (!isCalendarLive && !calendarPending) {
    row = `<button class="mi-lock" ${attr('agenda')}>${icon('clock')}<span>News Lock · Jadwal belum terverifikasi</span>${icon('next')}</button>`;
  }
  if (row !== lastLockRow) {
    lastLockRow = row;
    byId('mi-lock').innerHTML = row;
  }
}

function filters(kind, value, options, extra, title) {
  return `<div class="mi-filters">${options.map(([key, name]) =>
    `<button ${attr(kind, key)} aria-pressed="${value === key}">${name}</button>`).join('')}
    <button class="mi-icon" ${attr(extra)} aria-label="${title}" aria-pressed="${value === extra}">${icon(extra, value === extra)}</button></div>`;
}

function resolveCalendarActual(ev, now = Date.now()) {
  return model.calendarActual(ev, latestNewsItems, now);
}

function retainCalendarPreliminary(news = latestNewsItems, now = Date.now()) {
  const retained = model.retainPreliminary(calendarEvents, news, now);
  if (retained === calendarEvents) return;
  calendarEvents = retained;
  saveCalendarToCache(calendarEvents, calendarAt);
}

function calendarGrid(ev, now = Date.now()) {
  const actual = resolveCalendarActual(ev, now);
  const label = actual.preliminary ? 'Actual <small>(SM News)</small>' : 'Actual';
  const rendered = actual.value ? (actual.preliminary ? escapeHtml(actual.value) : escapeHtml(ev.actual)) : '—';
  return `<span class="mi-grid">
    <span>${label}<strong>${rendered}</strong></span>
    <span>Forecast<strong>${escapeHtml(ev.forecast || '—')}</strong></span>
    <span>Previous<strong>${escapeHtml(ev.previous || '—')}</strong></span>
  </span>`;
}

function agendaRow(ev) {
  const now = Date.now();
  const due = Date.parse(ev.date) <= now;
  const actual = due ? resolveCalendarActual(ev, now) : { value: '', preliminary: false };
  const result = due
    ? actual.value
      ? ' · ' + escapeHtml(actual.value) + (actual.preliminary ? ' (SM News)' : '')
      : ' · Hasil belum tersedia'
    : '';
  return `<button class="mi-row" ${attr('event', ev.id)}><span class="mi-tile">${icon('calendar')}</span>
    <span class="mi-grow"><b>${escapeHtml(ev.title)}</b><small><i class="mi-dot ${escapeHtml(ev.impact)}"></i>${escapeHtml(ev.country)} · ${labelImpact(ev)}${result}</small></span>
    <b>${model.wita(Date.parse(ev.date))}</b>${icon('next')}</button>`;
}

function calendarHero(ev, now) {
  if (!ev) return '';
  const ts = Date.parse(ev.date);
  const scheduled = ts > now;
  const actual = resolveCalendarActual(ev, now);
  const wait = !scheduled && !actual.value;
  return `<button class="mi-hero mi-agenda" ${attr('event', ev.id)}>${artwork('watch')}
    <span class="mi-kicker">${escapeHtml(ev.country)} &nbsp;/&nbsp; Dampak ${labelImpact(ev)}${ev.source === 'telegram_news_feed' ? ' · Tentatif' : ''}</span>
    <strong class="mi-title">${escapeHtml(ev.title)}</strong>
    <span class="mi-count"><strong ${scheduled ? `data-count="${ts}"` : ''}>${scheduled ? model.countdown(ev.date, now) : wait ? (now - ts > 60 * minute ? 'Belum tersedia' : 'Menunggu hasil') : actual.preliminary ? 'Laporan awal · SM News' : 'Dirilis'}</strong>
    <span>${icon('clock')} ${model.wita(ts)} WITA</span></span>
    ${calendarGrid(ev, now)}</button>`;
}

function dayTitle(key) {
  return (key === today ? 'Hari ini, ' : key === today + 1 ? 'Besok, ' : key === today - 1 ? 'Kemarin, ' : '') + model.dayLabel(model.startOfDay(key));
}

function renderCalendar() {
  const now = Date.now();
  const type = currentCalendarFilter;
  const filtered = calendarEvents.filter(ev => model.dayKey(Date.parse(ev.date)) === selectedDay &&
    (type === 'all' || (type === 'gold' ? ev.country === 'USD' && ['high','medium'].includes(ev.impact) : ev.impact === type)));
  filtered.sort((a,b) => (new Date(a.date).getTime() || 0) - (new Date(b.date).getTime() || 0));
  const upcoming = filtered.filter(ev => Date.parse(ev.date) > now);
  const past = filtered.filter(ev => Date.parse(ev.date) <= now);
  const pending = past.slice().reverse().find(ev => !ev.actual && now - Date.parse(ev.date) <= 30 * minute && ev.impact === 'high');
  const hero = pending || upcoming.find(ev => ev.country === 'USD' && ev.impact === 'high') || upcoming[0] || past.at(-1);
  const next = calendarEvents.find(ev => model.dayKey(Date.parse(ev.date)) > selectedDay &&
    (type === 'gold' ? ev.country === 'USD' && ['medium','high'].includes(ev.impact) : type === 'all' || type === ev.impact));
  const retry = !isCalendarLive && !calendarPending ? `<div class="mi-warn">${calendarEvents.length ? 'Jadwal tentatif atau tersimpan.' : 'Kalender belum tersedia.'}
    <button type="button" class="cal-retry-btn" onclick="loadCalendar()">Coba Lagi</button></div>` : '';
  byId('panel-calendar').innerHTML = `${calendarHero(hero, now)}
    <div class="mi-day"><button ${attr('day', selectedDay - 1)} aria-label="Hari sebelumnya">${icon('back')}</button>
    <button ${attr('dates')}>${dayTitle(selectedDay)} ${icon('down')}</button>
    <button ${attr('day', selectedDay + 1)} aria-label="Hari berikutnya">${icon('arrow')}</button></div>
    ${filters('cal-filter', type, [['gold','Fokus Gold'], ['high','Tinggi'], ['all','Semua']], 'sliders', 'Filter dampak')}
    ${retry}<div class="mi-sub"><h2>Agenda ${type === 'gold' ? 'USD' : type === 'medium' ? 'sedang' : 'ekonomi'}</h2>${syncBadge(calendarAt, isCalendarLive)}</div>
    ${upcoming.map(agendaRow).join('') || (!past.length ? empty(calendarPending ? 'Memuat agenda…' : !calendarEvents.length ? 'Coba lagi saat koneksi tersedia.' : 'Tidak ada agenda di filter ini.') : '')}
    ${past.length ? `<details id="mi-past" ${showHistory || !upcoming.length || past.some(ev=>now-Date.parse(ev.date)<86400000) ? 'open' : ''}><summary>Sudah lewat · ${past.length}</summary>${past.slice().reverse().map(agendaRow).join('')}</details>` : ''}
    ${!upcoming.length && next ? `<button class="mi-link" ${attr('day',model.dayKey(Date.parse(next.date)))}>Agenda berikutnya · ${model.dayLabel(Date.parse(next.date))} ${icon('arrow')}</button>` : ''}`;
  byId('mi-past')?.addEventListener('toggle', e => { if (e.target.isConnected) showHistory = e.target.open; });
}
function publishMacro(k, updatedAt) {

  // Publish compact Kompas Makro Bridge for Mapping Cockpit Quant Risk Sizing
  try {
    const fDxy = k.factors?.find(f => f.key === 'dxy');
    const fYield = k.factors?.find(f => f.key === 'us10y');
    const fVix = k.factors?.find(f => f.key === 'vix');
    localStorage.setItem('amy_kompas_macro_bridge_v1', JSON.stringify({
      score: k.score,
      tone: k.tone,
      verdictTitle: k.verdictTitle,
      isNewsLockWindow: Boolean(k.isNewsLockWindow),
      activeFactorCount: Number(k.activeFactorCount) || 0,
      dxyPrice: fDxy?.available ? fDxy.price : null,
      dxyChangePct: fDxy?.available ? fDxy.changePct : null,
      us10yPrice: fYield?.available ? fYield.price : null,
      us10yChangeBps: fYield?.available ? fYield.changeBps : null,
      vixPrice: fVix?.available ? fVix.price : null,
      vixChangePct: fVix?.available ? fVix.changePct : null,
      updatedAt
    }));
  } catch (_) {}

}

const factorInfo = {
  dxy: ['DXY', 'Indeks dolar', 'DXY dibandingkan dengan penutupan sebelumnya. Pelemahan setidaknya 0,15% mendukung emas dalam model ini. Penguatan sebesar itu menekan emas.'],
  us10y: ['US 10Y', 'Treasury Yield', 'Kenaikan yield minimal 3 bp menekan emas dalam model ini. Penurunan minimal 3 bp mendukung emas. Satu bp setara 0,01 poin persentase.'],
  vix: ['VIX', 'Volatilitas', 'VIX ≥ 20 atau perubahan ≥ +6% diberi bobot positif untuk permintaan safe haven. VIX ≤ 13,5 dengan perubahan ≤ −3% memberi tekanan ringan.'],
  metals: ['XAU / XAG', 'Gold / Silver', 'Kompas membandingkan perubahan Gold dan Silver. Pergerakan searah minimal 0,25% pada keduanya memberi setengah kontribusi arah.']
};
const nyDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' });
function mappingSnapshot() {
  const ctx = window.AmyMarketContext || stored('amyfx.market-context.v1');
  const age = Date.now() - Number(ctx?.source?.M15) * 1000;
  return ctx?.m15 && ctx.fresh !== false && !ctx.degraded && age >= 0 && age <= 30 * minute ? ctx : null;
}

function computeCompass() {
  const nowMs = Date.now();
  const usd = calendarEvents.filter(ev => ev.country === 'USD' && ev.source !== 'telegram_news_feed' && (isCalendarLive || Date.now() - calendarAt <= 86400000));
  const liveCtx = mappingSnapshot();
  const engine = window.AmyKompasEngine;
  const newsLock = model.newsLock(calendarEvents, nowMs);
  const state = engine.computeKompasState({
    nowMs, macroQuotes: model.recentQuotes(macro, nowMs), liveCtx,
    usdTodayEvents: usd.filter(ev => nyDay.format(Date.parse(ev.date)) === nyDay.format(nowMs)),
    usdUpcomingEvents: usd.filter(ev => Date.parse(ev.date) > nowMs),
    goldNews: latestNewsItems.filter(isNewsRelevantForGold), newsLock
  });
  return { ...state, newsLock, hasM15: Boolean(liveCtx) };
}

function macroLabel(k) {
  if (k.isNewsLockWindow && k.nextHighDiffMin > 0) return 'Menunggu rilis';
  if (k.activeFactorCount < 2) return 'Data terbatas';
  return k.score >= 24 ? 'Mendukung emas' : k.score <= -24 ? 'Menekan emas' : 'Campuran';
}

function reasoning(k) {
  const facts = [];
  const [dxy, yield10] = k.factors;
  if (dxy.available) facts.push('DXY ' + (dxy.changePct < 0 ? 'melemah' : dxy.changePct > 0 ? 'menguat' : 'datar'));
  if (yield10.available) facts.push('US 10Y ' + (yield10.changeBps > 0 ? 'naik' : yield10.changeBps < 0 ? 'turun' : 'datar'));
  if (!facts.length && !k.activeFactorCount) return 'Belum ada data makro yang cukup baru.';
  if (!facts.length) return `${k.activeFactorCount} faktor tersedia.`;
  return facts.join(dxy.direction * yield10.direction < 0 ? ', tetapi ' : ', ') + '.';
}

function effect(direction, available) {
  const tone = direction > 0 ? 'bull' : direction < 0 ? 'bear' : 'flat';
  return `<span class="mi-pill ${available ? tone : 'missing'}">${!available ? 'Belum ada' : direction > 0 ? 'Mendukung' : direction < 0 ? 'Menekan' : 'Netral'}</span>`;
}

function factorValue(f) {
  if (!f.available || !f.weight) return '—';
  if (f.key === 'vix') return f.priceText;
  if (f.key === 'us10y') return (f.changeBps > 0 ? '+' : '') + f.changeBps + ' bp';
  if (f.key === 'metals') return (f.goldPrice / f.silverPrice).toFixed(2);
  return f.deltaText;
}

function renderCompass() {
  const k = kompas = computeCompass();
  const active = k.factors.filter(f => f.available && f.weight).length;
  const ts = Date.parse(macro?.updatedAt) || macro?._fetchedAt;
  const release = k.primaryReleased;
  const alignment = !k.hasM15 ? 'Belum ada data M15 terbaru' : `Struktur ${k.tech.m15Label}` +
    (k.activeFactorCount >= 2 && Math.abs(k.score) >= 24 && k.tech.m15Dir ? (k.score * k.tech.m15Dir > 0 ? ' · Selaras' : ' · Berlawanan') : '');
  byId('panel-sentiment').innerHTML = `<div class="km-shell" aria-label="KOMPAS MAKRO XAU/USD">
    <button class="mi-hero km-hero" ${attr('basis')}>${artwork('compass')}
      <span class="mi-kicker">Makro emas</span>
      <strong class="mi-title">${macroLabel(k)}</strong>
      <span class="mi-summary">${reasoning(k)}</span>${cta('Lihat dasar penilaian')}</button>
    <div class="mi-sub"><h2>Penggerak emas</h2>${syncBadge(active ? ts : 0, macro?._sourceMode === 'live')}</div>
    ${k.factors.map(f => `<button class="mi-row mi-factor" ${attr('factor', f.key)}>
      <span class="mi-grow"><b>${factorInfo[f.key][0]}</b><small>${factorInfo[f.key][1]}</small></span>
      <b>${escapeHtml(factorValue(f))}</b>${effect(f.direction, f.available && f.weight)}${icon('next')}</button>`).join('')}
    ${release ? `<button class="mi-row" ${attr('event', release.ev.id)}><span class="mi-grow"><b>${escapeHtml(release.ev.title)}</b><small>Rilis USD · ${escapeHtml(release.ev.actual)}</small></span>${effect(release.evalRes.direction, true)}${icon('next')}</button>` : ''}
    <a class="mi-map" aria-label="Mapping XAU/USD" href="../mapping/index.html">${icon('chart')}<span class="mi-grow"><b>Mapping M15</b><small>${alignment}</small></span>${cta('Buka chart')}</a>
    </div>`;
}

function sparkline(values) {
  const points = values.filter(Number.isFinite).slice(-10);
  if (points.length < 2) return '';
  const lo = Math.min(...points), hi = Math.max(...points);
  const xy = points.map((v,i) => [5 + i * 290 / (points.length - 1), hi === lo ? 34 : 60 - 52 * (v - lo) / (hi - lo)]);
  return `<svg class="mi-spark" aria-hidden="true" viewBox="0 0 300 68">
    <polyline points="${xy.map(pair => pair.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6"/>
    ${xy.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="currentColor"/>`).join('')}</svg>
    <small>${points.length} titik harga terakhir</small>`;
}

function detailLine(name, value) {
  return `<div class="mi-pair"><span>${escapeHtml(name)}</span><b>${escapeHtml(value)}</b></div>`;
}
const primary = (action, label, id = '', glyph = 'arrow') =>
  `<button class="mi-primary" ${attr(action, id)}>${icon(glyph)} ${escapeHtml(label)}</button>`;

function factorSheet(key) {
  const f = kompas.factors.find(row => row.key === key);
  const q = macro?.quotes?.[key === 'metals' ? 'gold' : key];
  const [name, title, copy] = factorInfo[key];
  return `<h3>${title}</h3><p>${name} · ${q?.marketTime ? dateLine(new Date(q.marketTime).toISOString()) : 'Waktu belum tersedia'}</p>
    <div class="mi-quote"><strong>${escapeHtml(factorValue(f))}</strong>${effect(f.direction, f.available && f.weight)}</div>
    ${f.weight ? (key === 'metals' ? detailLine('Gold / Silver', f.deltaText) : sparkline(f.sparkline)) : empty('Data belum lengkap atau sudah lama. Faktor ini tidak dihitung.')}
    <h4>Cara membaca</h4><p>${copy}</p>
    ${f.weight && key !== 'metals' ? detailLine('Harga terakhir', f.priceText) : ''}
    ${detailLine('Bobot aktif', f.weight)}${detailLine('Sumber', 'Yahoo Finance')}
    ${primary('compass','Kembali ke Kompas')}`;
}

function basisSheet() {
  const k = kompas;
  return `<h3>${macroLabel(k)}</h3><p>${reasoning(k)}</p>
    ${detailLine('Skor makro', k.activeFactorCount ? k.score + ' / 100' : '—')}
    ${detailLine('Faktor aktif', k.activeFactorCount)}
    <h4>Bobot dan pengaruh</h4>
    ${k.factors.map(f => detailLine(factorInfo[f.key][0], f.weight ? `${f.weight} × ${f.direction}` : 'Tidak dihitung')).join('')}
    ${k.primaryReleased ? detailLine(k.primaryReleased.ev.title, `${k.primaryReleased.ev.impact === 'high' ? 30 : 18} × ${k.primaryReleased.evalRes.direction}`) : ''}
    <p>Skor adalah rata-rata arah berbobot dari −100 sampai +100. Skor ini tidak menunjukkan peluang profit. Mulai +24 mendukung emas, −24 ke bawah menekan emas. Kurang dari dua faktor ditandai sebagai data terbatas.</p>
    <p>Satu rilis USD prioritas dari hari perdagangan New York dapat ikut dihitung. Berita dan laporan awal tidak masuk skor.</p>
    ${primary('compass','Kembali ke Kompas')}`;
}

function eventSheet(ev) {
  const now = Date.now(), ts = Date.parse(ev.date);
  const due = ts <= now;
  const actual = due ? resolveCalendarActual(ev, now) : { value: '', preliminary: false, item: null };
  const released = due && Boolean(actual.value);
  const link = actual.item || model.related(ev, latestNewsItems)[0];
  const lock = ev.country === 'USD' && ev.impact === 'high';
  const diff = released ? model.difference({ ...ev, actual: actual.value }) : '';
  const analysis = due && ev.actual && ev.country === 'USD' && ev.forecast ? analyzeMacroEvent(ev) : null;
  const status = released
    ? (actual.preliminary ? `${diff ? diff + ' · ' : ''}Laporan awal SM News` : diff || 'Actual tersedia')
    : due
      ? (now - ts > 60 * minute ? 'Hasil belum tersedia' : 'Menunggu data kalender')
      : model.countdown(ev.date, now);
  return `<h3>${escapeHtml(ev.title)}</h3>
    <p>${icon('clock')} ${dateLine(ev.date)} · Dampak ${labelImpact(ev)}</p>
    <div class="mi-box">${calendarGrid(ev, now)}<div class="mi-result" ${due ? '' : `data-count="${ts}"`}>${escapeHtml(status)}</div></div>
    ${ev.revisions?.length ? '<p>Actual pertama '+escapeHtml(ev.firstActual)+' · Revisi '+ev.revisions.map(r=>escapeHtml(r.value)+' ('+dateLine(r.at)+')').join(' · ')+'</p>':''}
    ${ev.initialForecast && ev.initialForecast!==ev.forecast?'<p>Forecast awal '+escapeHtml(ev.initialForecast)+'</p>':''}
    ${link ? `<button class="mi-link" ${attr('story', newsId(link))}>Baca berita terkait ${icon('arrow')}</button>` : ''}
    ${analysis?.isReleased && analysis.scenarioDesc && diff && diff !== 'Sesuai Forecast' ? `<h4>Konteks XAU/USD</h4><p>${escapeHtml(model.terms(analysis.scenarioDesc))}</p>` : ''}
    ${lock ? `<div class="mi-lock">${icon('lock')} News Lock · ${lockRange(ev)}</div>` : ''}
    <small>${ev.source === 'telegram_news_feed' ? 'Jadwal tentatif dari feed berita' : 'Kalender ekonomi · Forex Factory'}${isCalendarLive ? '' : ' · Belum terverifikasi'}</small>
    ${primary('compass','Buka Kompas','', 'chart')}`;
}

function storySheet(item) {
  const links = calendarEvents.filter(ev => model.related(ev, [item]).length)
    .sort((a,b) => Math.abs(Date.parse(a.date) - Date.parse(item.time)) - Math.abs(Date.parse(b.date) - Date.parse(item.time)));
  const ev = links[0];
  const lines = item.text.split(/\n+/);
  const headline = lines.shift();
  if (headline.length > 115) {
    lines.unshift(headline);
  }
  const context = computeCompass();
  return `<h3>${escapeHtml(headline.length > 115 ? truncate(headline,95) : headline)}</h3><p>${icon('clock')} ${dateLine(item.time)}</p>
    ${lines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}
    <h4>Konteks XAU/USD sekarang</h4><p>${reasoning(context)}</p>
    ${item.textOriginal && item.textOriginal !== item.text ? `<details><summary>Lihat teks asli</summary><p>${escapeHtml(item.textOriginal)}</p></details>` : ''}
    ${item.link ? `<a class="mi-row" href="${escapeHtml(item.link)}" rel="noopener noreferrer" aria-label="Buka artikel">${icon('external')}</a>` : ''}
    ${ev ? primary('event', `${ev.title} · ${dateLine(ev.date)}`, ev.id,'calendar') : primary('compass', 'Buka Kompas')}`;
}

function renderSheet(reset = false) {
  if (!openSheet) return;
  const { type, id } = openSheet;
  const content = byId('mi-content');
  const oldScroll = content.scrollTop;
  const opened = content.querySelector('details[open]');
  let title = '', body = '', extra = '';
  if (type === 'story') {
    const item = openSheet.item;
    title = classifyNewsCategory(item).label;
    body = storySheet(item);
    extra = `<button ${attr('bookmark', id)} aria-pressed="${isSaved(id)}" aria-label="Simpan berita">${icon('saved',isSaved(id))}</button>`;
  } else if (type === 'event') {
    const ev = eventById(id);
    title = ev ? 'Rilis ' + ev.country : 'Agenda';
    body = ev ? eventSheet(ev) : empty('Agenda sudah berubah. Periksa kalender terbaru.');
  } else if (type === 'basis' || type === 'factor') {
    title = 'Dasar penilaian';
    body = type === 'basis' ? basisSheet() : factorSheet(id);
  } else if (type === 'search') {
    title = 'Cari di Market Intel';
    body = `<input id="mi-search" type="search" placeholder="Core CPI, DXY, The Fed…" aria-label="Kata kunci" maxlength="100" autocomplete="off" value="${escapeHtml(openSheet.query || '')}"><div id="mi-results"></div>`;
  } else if (type === 'dates') {
    title = 'Pilih hari · WITA';
    body = Array.from({ length: 7 }, (_, index) => {
      const day = selectedDay - 3 + index;
      const count = calendarEvents.filter(e => model.dayKey(Date.parse(e.date)) === day).length;
      return `<button class="mi-row" ${attr('day', day)} aria-pressed="${day === selectedDay}">${dayTitle(day)} <small>${count} agenda</small></button>`;
    }).join('') + primary('day','Kembali ke hari ini',today,'calendar');
  } else if (type === 'sliders') {
    title = 'Filter kalender';
    body = [['gold','Fokus Gold · USD tinggi dan sedang'],['high','Dampak tinggi'],['medium','Dampak sedang'],['all','Semua agenda']].map(([value, text]) =>
      `<button class="mi-row" ${attr('cal-filter', value)} aria-pressed="${value === currentCalendarFilter}">${text}${icon('next')}</button>`).join('');
  }
  byId('mi-heading').textContent = title;
  byId('mi-extra').innerHTML = extra;
  content.innerHTML = body;
  if (type === 'search') searchItems(openSheet.query || '');
  if (!sheet.open) sheet.showModal();
  if (reset && type === 'search') byId('mi-search').focus();
  if (!reset && opened && content.querySelector('details')) content.querySelector('details').open = true;
  content.scrollTop = reset ? openSheet.scroll || 0 : oldScroll;
}

function searchItems(value) {
  openSheet.query = value;
  const q = model.terms(value).toLowerCase();
  const found = q ? calendarEvents.filter(ev => (ev.title + ' ' + ev.country + ' ' + model.topic(ev.title)).toLowerCase().includes(q)) : [];
  const feed = q ? [...new Map([...saved,...latestNewsItems].map(n => [newsId(n),n])).values()]
    .filter(n => (n.text + ' ' + n.textOriginal).toLowerCase().includes(q)) : [];
  const factors = Object.entries(factorInfo).filter(([, names]) => q && names.slice(0,2).join(' ').toLowerCase().includes(q));
  byId('mi-results').innerHTML = !q ? empty('Cari berita, agenda ekonomi atau penggerak emas.') :
    factors.map(([key,[name,title]]) => `<button class="mi-row" ${attr('factor',key)}>${name} · ${title}${icon('next')}</button>`).join('') +
    found.map(ev => `<button class="mi-row" ${attr('event',ev.id)}><span>${escapeHtml(ev.title)}<small>${escapeHtml(ev.country)} · ${dateLine(ev.date)}</small></span>${icon('next')}</button>`).join('') +
    feed.map(n => `<button class="mi-row" ${attr('story',newsId(n))}><span>${escapeHtml(truncate(n.text,105))}<small>${dateLine(n.time)}</small></span>${icon('next')}</button>`).join('') || empty('Tidak ada hasil.');
}

function showSheet(type, id) {
  const item = type === 'story' ? article(id) : null;
  if (type === 'story' && !item) return;
  if (openSheet) {
    openSheet.scroll = byId('mi-content').scrollTop;
    sheetTrail.push(openSheet);
    if (sheetTrail.length > 8) sheetTrail.shift();
  }
  openSheet = { type, id, item };
  if (item) {
    read = [id, ...read.filter(key => key !== id)].slice(0, 150);
    persist(readKey, read);
    document.querySelectorAll('[data-news-id]').forEach(row => {
      if (row.dataset.newsId === id) row.classList.add('seen');
    });
  }
  if (type === 'factor' || type === 'basis') kompas = computeCompass();
  renderSheet(true);
  if (['story','factor','basis'].includes(type)) refresh();
}

function closeSheet() {
  sheetTrail.length = 0;
  openSheet = null;
  sheet.close();
}

function backSheet() {
  if (!openSheet) return false;
  if (sheetTrail.length) {
    openSheet = sheetTrail.pop();
    renderSheet(true);
  } else closeSheet();
  return true;
}

function focusNewsItem(id) {
  if (!id || !article(id)) return false;
  pendingNewsId = '';
  showSheet('story',id);
  return true;
}

function routeNews() {
  pendingNewsId = readNewsRoute();
  if (pendingNewsId) {
    activateTab('news');
    if (focusNewsItem(pendingNewsId)) return;
    if (inflight.has('news')) inflight.get('news').then(() => { if (pendingNewsId) loadNews(); });
    else loadNews();
  }
}

function setNewsFilter(filter) {
  currentNewsFilter = filter;
  renderNews();
  window.scrollTo(0, 0);
}

function activateTab(tab) {
  if (!panels.includes(tab)) return;
  closeSheet();
  scrollOffsets[currentTab] = window.scrollY;
  currentTab = tab;
  document.querySelectorAll('.mi-tabs button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.tab === tab)));
  panels.forEach(key => { byId('panel-' + key).hidden = key !== tab; });
  paint();
  window.scrollTo(0, scrollOffsets[tab] || 0);
  refresh();
}

function bind() {
  document.querySelectorAll('[data-icon]').forEach(btn => { btn.innerHTML = icon(btn.dataset.icon); });
  window.__amyfxPageBackHandler = backSheet;
  sheet.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      backSheet();
    }
  });
  sheet.addEventListener('cancel', e => { e.preventDefault(); backSheet(); });
  sheet.addEventListener('click', e => { if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) closeSheet(); });
  sheet.addEventListener('input', e => { if (e.target.id === 'mi-search') searchItems(e.target.value); });
  window.addEventListener('hashchange', routeNews);
  byId('market-intel').addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.tab) return activateTab(btn.dataset.tab);
    const { action, value } = btn.dataset;
    switch (action) {
      case 'refresh': refresh(true); break;
      case 'news-filter': setNewsFilter(value); break;
      case 'saved': setNewsFilter(currentNewsFilter === 'saved' ? 'gold' : 'saved'); break;
      case 'new': latestNewsItems = queued || latestNewsItems; queued = null; setNewsFilter(currentNewsFilter); break;
      case 'bookmark': {
        const item = article(value) || openSheet?.item;
        if (!item) break;
        const next = isSaved(value) ? saved.filter(n => newsId(n) !== value) : [item, ...saved];
        if (persist(savedKey, next)) {
          saved = next;
          renderSheet();
          if (currentTab === 'news') renderNews();
        } else byId(openSheet ? 'mi-heading' : 'news-status').textContent = 'Penyimpanan penuh';
        break;
      }
      case 'close': closeSheet(); break;
      case 'agenda': activateTab('calendar'); break;
      case 'compass': activateTab('sentiment'); break;
      case 'cal-filter': case 'day':
        closeSheet();
        if (action === 'day') selectedDay = Number(value);
        else currentCalendarFilter = value;
        showHistory = false;
        renderCalendar();
        window.scrollTo(0, 0);
        break;
      case 'search': case 'story': case 'event': case 'dates': case 'factor': case 'basis': case 'sliders':
        showSheet(action, value);
    }
  });
}

function paint() {
  byId('mi-notice').hidden = currentTab !== 'news';
  renderLock();
  if (currentTab === 'news') renderNews();
  if (currentTab === 'calendar') renderCalendar();
  if (currentTab === 'sentiment') renderCompass();
  if (openSheet && openSheet.type !== 'search') {
    if (['factor','basis'].includes(openSheet.type)) kompas = computeCompass();
    renderSheet();
  } else if (openSheet) searchItems(openSheet.query || '');
}

function request(key, job) {
  if (inflight.has(key)) return inflight.get(key);
  lastAttempt[key] = Date.now();
  const btn = document.querySelector('[data-action="refresh"]');
  btn.setAttribute('aria-busy', 'true');
  const run = Promise.resolve().then(job).finally(() => {
    inflight.delete(key);
    btn.setAttribute('aria-busy', String(Boolean(inflight.size)));
    paint();
  });
  inflight.set(key, run);
  return run;
}

function loadNews() {
  return request('news', async () => {
    const currentSequence = ++newsFetchSequence;
    const fetchLimit = pendingNewsId ? 50 : 30;
    const status = byId('news-status');
    const list = byId('news-list');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(`${API_BASE}/news?limit=${fetchLimit}`, { cache: 'no-store', signal: controller.signal });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.news)) throw new Error('Feed Offline');
      const sortedNews = [...new Map(data.news.filter(n => n?.text || n?.textOriginal).map(prepareNewsItem)
        .filter(n => n.text.length >= 12).map(n => [newsId(n), n])).values()]
        .sort((a,b) => Number(b.id || 0) - Number(a.id || 0) || Date.parse(b.time) - Date.parse(a.time));
      if (!sortedNews.length) throw new Error('Feed kosong');
      if (currentSequence !== newsFetchSequence) return;
      status.textContent = '';
      newsOnline = true;
      lastSync = Date.parse(data.updated) || Date.now();
      const relevantNews = sortedNews.filter(isNewsRelevantForGold);
      try {
        const latestRelevant = relevantNews[0];
        const latestNews = sortedNews[0];

        if (latestNews) {
          const currentNewsId = newsId(latestNews);
          const lastNewsId = localStorage.getItem('amy_last_news_id');
          const lastNotifiedId = localStorage.getItem('amy_last_notified_news_id') || lastNewsId;

          const notifyNews = item => {
            const targetId = newsId(item);
            const impact = getNewsImpactLevel(item);
            const title = impact === 'high' ? 'Breaking News Penting XAU/USD' : 'Breaking News XAU/USD';
            const msg = item.text || item.textOriginal || 'Berita baru telah tiba.';
            if (window.Android?.showNotificationWithUrl) {
              window.Android.showNotificationWithUrl(title, msg, newsTargetUrl(targetId));
            } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
              const notification = new Notification(title, { body: msg, tag: `amy-news-${targetId}` });
              notification.onclick = () => {
                window.focus();
                location.hash = `news=${encodeURIComponent(targetId)}`;
              };
            }
            localStorage.setItem('amy_last_notified_news_id', targetId);
          };

          if (lastNewsId && lastNewsId !== currentNewsId && isNewsRelevantForGold(latestNews)) {
            notifyNews(latestNews);
          } else if (lastNewsId && latestRelevant && newsId(latestRelevant) !== lastNotifiedId && Number(latestRelevant.id || 0) > Number(lastNotifiedId || 0)) {
            notifyNews(latestRelevant);
          }
          localStorage.setItem('amy_last_news_id', currentNewsId);
        }

        window.AmyFXIntel?.write('news', {
          updated: data.updated,
          capturedAt: data.updated,
          source: 'VERCEL_NEWS',
          items: relevantNews.slice(0, 10)
        });
      } catch (_) {
        // A blocked notification or storage write must not hide a successful feed.
      }

      if (currentSequence === newsFetchSequence) {
        try {
          localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({
            updated: data.updated,
            items: sortedNews.slice(0, 30)
          }));
        } catch (_) {}

        retainCalendarPreliminary(sortedNews);
        const hasNew = latestNewsItems.length && sortedNews.some(n => !latestNewsItems.some(old => newsId(old) === newsId(n)));
        if (hasNew && !pendingNewsId && (queued || openSheet || currentTab === 'news' && window.scrollY > 64)) queued = sortedNews;
        else { latestNewsItems = sortedNews; queued = null; }
        if (pendingNewsId && fetchLimit === 50 && !focusNewsItem(pendingNewsId)) {
          status.textContent = 'Berita yang dicari tidak ada dalam 50 berita terakhir.';
          pendingNewsId = '';
        }
      }
    } catch (_) {
      newsOnline = false;
      if (list && list.children.length > 0) {
        if (status) status.textContent = 'Berita belum diperbarui • Menampilkan berita tersimpan';
      }
      if (!latestNewsItems.length) status.textContent = 'Berita belum tersedia. Ketuk sinkronkan untuk mencoba lagi.';
    } finally {
      clearTimeout(timeout);
    }
  });
}

function loadCalendar() {
  return request('calendar', async () => {
    let tentative = [];
    calendarPending = true;
    for (const url of new Set(CALENDAR_ENDPOINTS)) {
      const controller = new AbortController();
      const timeoutTimer = setTimeout(() => controller.abort(), 6600);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) continue;
        const data = await res.json();
        const items = Array.isArray(data) ? data : Array.isArray(data?.events) ? data.events : [];
        const fallback = model.calendarRows(items.filter(ev => ev?.source === 'telegram_news_feed'));
        if (fallback.length) tentative = fallback;
        const verified = items.filter(ev => ev?.source !== 'telegram_news_feed' && ev?.actualSource !== 'news_feed');
        const rows = model.calendarRows(verified);
        if (!rows.length) continue;
        calendarAt = Date.now();
        isCalendarLive = true;
        calendarPending = false;
        calendarEvents = model.mergeReleases(calendarEvents, rows, calendarAt, latestNewsItems);
        retainCalendarPreliminary(latestNewsItems, calendarAt);
        saveCalendarToCache(calendarEvents);
        return;
      } catch (_) {
        // Keep the previous schedule until all fallback sources have been checked.
      } finally {
        clearTimeout(timeoutTimer);
      }
    }
    isCalendarLive = false;
    calendarPending = false;
    if (tentative.length && (!calendarEvents.length || Date.now() - calendarAt > 86400000)) {
      calendarEvents = model.mergeReleases(calendarEvents,tentative,Date.now());
      calendarAt = 0;
    }
  });
}

function refresh(force = false) {
  if (document.hidden) return;
  const due = (key, age) => force || Date.now() - (lastAttempt[key] || 0) >= age;
  const near = calendarEvents.some(ev => ev.country === 'USD' && ev.impact === 'high' && Math.abs(Date.parse(ev.date) - Date.now()) <= 30 * minute);
  if (due('news', REFRESH_INTERVAL)) loadNews();
  if (due('calendar', near || !isCalendarLive ? minute : 15 * minute)) loadCalendar();
  if ((currentTab === 'sentiment' || ['factor','story','basis'].includes(openSheet?.type)) && due('macro', minute)) {
    request('macro', async () => {
      macro = await fetchMacroSnapshot(force);
      await inflight.get('calendar');
      const k = computeCompass();
      if (macro._sourceMode === 'live' && k.factors.some(f => f.weight) && isCalendarLive) {
        publishMacro(k, Date.parse(macro.updatedAt) || macro._fetchedAt);
      }
    });
  }
}

function tick() {
  const now = Date.now();
  const day = model.dayKey(now);
  let expired = false;
  if (day !== today) {
    if (selectedDay === today) selectedDay = day;
    today = day;
    expired = true;
  }
  document.querySelectorAll('[data-count]').forEach(el => {
    const ts = Number(el.dataset.count);
    if (ts <= now) {
      el.removeAttribute('data-count');
      expired = true;
    } else el.textContent = model.countdown(new Date(ts),now);
  });
  if (expired) paint();
  else renderLock();
  refresh();
}

function visibility() {
  clearInterval(timer);
  if (document.hidden) return;
  if (timer) paint();
  tick();
  timer = setInterval(tick,1000);
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    model = await import('./intel-model.js');
    const cache = getCachedCalendar();
    const history=stored(RELEASE_CACHE_KEY);
    const past=model.calendarRows(Array.isArray(history?.events)?history.events:[]);
    const current=model.calendarRows(Array.isArray(cache?.events)?cache.events:[]);
    calendarEvents=model.mergeReleases(past,current.length?current:past,Date.now());
    calendarAt=Number(cache?.savedAt||cache?._fetchedAt||history?.savedAt)||0;
    const news = stored(NEWS_CACHE_KEY);
    latestNewsItems = Array.isArray(news?.items) ? news.items.filter(Boolean).map(prepareNewsItem) : [];
    retainCalendarPreliminary();
    lastSync = Date.parse(news?.updated) || 0;
    const bookmarks = stored(savedKey), seen = stored(readKey);
    saved = Array.isArray(bookmarks) ? bookmarks.filter(Boolean).map(prepareNewsItem) : [];
    read = Array.isArray(seen) ? seen : [];
    macro = readCachedMacroSnapshot();
    if (macro) macro._sourceMode = 'cache';
    selectedDay = today = model.dayKey(Date.now());
    bind();
    routeNews();
    document.addEventListener('visibilitychange', visibility);
    visibility();
    paint();
  } catch (err) {
    byId('mi-notice').textContent = 'Market Intel gagal dimuat. Buka ulang halaman.';
    console.error(err);
  }
});

function spotlight(news) {
  const now = Date.now();
  const recent = news.filter(n => now - Date.parse(n.time) <= 90 * minute && Date.parse(n.time) <= now);
  const breaking = recent.find(n => n.impact === 'high' && n.relevant && classifyNewsCategory(n).cls !== 'cat-geo');
  const important = calendarEvents.filter(ev => ev.country === 'USD' && ev.impact === 'high');
  const released = important.filter(ev => ev.actual && Date.parse(ev.date) <= now && now - Date.parse(ev.date) <= 90 * minute).at(-1);
  const geo = recent.find(n => classifyNewsCategory(n).cls === 'cat-geo');
  const agenda = important.find(ev => Date.parse(ev.date) > now && Date.parse(ev.date) - now <= 86400000);
  const event = currentNewsFilter === 'gold' && !breaking && (released || (!geo && agenda));
  const item = breaking || geo || news[0];
  if (!event && !item) return '';
  const category = event ? 'event' : classifyNewsCategory(item).cls;
  const art = ({ 'cat-gold':'gold','cat-geo':'globe','cat-energy':'globe','cat-global':'globe','cat-macro':'coins' })[category] || 'capitol';
  const title = event ? event.title + (event.actual && Date.parse(event.date) <= now ? ' · ' + event.actual : '') : item.text;
  const caption = event ? 'Rilis ' + dateLine(event.date) : dateLine(item.time);
  const bookmark = event ? '' : `<button class="mi-bookmark" ${attr('bookmark',newsId(item))} aria-label="Simpan sorotan" aria-pressed="${isSaved(newsId(item))}">${icon('saved', isSaved(newsId(item)))}</button>`;
  return `<div class="mi-feature"><button class="mi-hero mi-news" ${event ? attr('event',event.id) : attr('story',newsId(item))}>
    ${artwork(art)}<span class="mi-kicker">${icon('diamond',true)} Sorotan</span>
    <strong class="mi-title">${escapeHtml(title)}</strong>
    <span class="mi-summary">${caption}</span>${cta(event ? 'Lihat agenda' : 'Baca berita')}</button>${bookmark}</div>`;
}

function renderNews() {
  const mode = currentNewsFilter;
  const items = mode === 'saved' ? saved : latestNewsItems.filter(n => mode === 'all' || (mode === 'gold' ? n.relevant : n.impact === 'high'));
  const groups = new Map();
  for (const item of model.distinctStories(items)) {
    const key = model.dayKey(Date.parse(item.time));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  const count = queued?.filter(n => !latestNewsItems.some(old => newsId(n) === newsId(old))).length || 0;
  byId('mi-notice').innerHTML = count ? `<button ${attr('new')}>${count} berita baru ↑</button>` : '';
  const html = [...groups.entries()].sort(([a],[b]) => b-a).map(([day, group], index) =>
    `<div class="mi-sub"><h2>${dayTitle(day)}</h2>${!index && mode !== 'saved' ? syncBadge(lastSync, newsOnline) : ''}</div>
    <div class="mi-timeline">${group.map(item => {
      const id = newsId(item);
      return `<button class="mi-row mi-article ${read.includes(id) ? 'seen' : ''}" data-news-id="${escapeHtml(id)}" ${attr('story',id)}>
        <span class="mi-grow"><small>${model.wita(Date.parse(item.time))} &nbsp;·&nbsp; ${classifyNewsCategory(item).label} ${isSaved(id) ? icon('saved',true) : ''}</small>
        <b>${escapeHtml(item.text)}</b></span>${icon('next')}</button>`;
    }).join('')}</div>`).join('');
  byId('news-list').innerHTML = (mode === 'saved' ? '' : spotlight(items)) +
    filters('news-filter', mode, [['gold','Fokus Gold'],['high','Penting'],['all','Semua']], 'saved','Berita tersimpan') +
    (html || empty(mode === 'saved' ? 'Belum ada berita tersimpan.' : !latestNewsItems.length && inflight.has('news') ? 'Memuat berita…' : 'Tidak ada berita di filter ini.'));
}
