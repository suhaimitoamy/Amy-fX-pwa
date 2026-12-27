"use strict";

const JournalUI = (() => {
  const $ = id => document.getElementById(id);
  const host = () => $('jdSheet');
  const analytics = () => window.AmyJournalAnalyticsPro;
  const today = () => window.AmyTraderInsights.toWitaDateKey(Date.now());
  const pages = { journal: 'Jurnal', statistics: 'Performa', habits: 'Disiplin', notes: 'Catatan', library: 'Library', media: 'Media' };
  const titles = {
    add: 'Tambah ke Jurnal', more: 'Menu Jurnal', pin: 'Keamanan PIN', settings: 'Pengaturan Jurnal',
    account: 'Pilih akun', backup: 'Backup dan Restore', filter: 'Filter hasil', detail: 'Detail trade', list: 'Trade terkait'
  };
  const glyphs = {
    next: 'm9 5 7 7-7 7', back: 'M20 12H4m7-7-7 7 7 7', down: 'm6 9 6 6 6-6',
    more: 'M4 12h.1M12 12h.1M20 12h.1', plus: 'M12 4v16M4 12h16', close: 'M5 5l14 14M5 19 19 5',
    book: 'M12 6C8 3 5 3 2 4v15q5-2 10 1 5-3 10-1V4c-3-1-6-1-10 2v14',
    bars: 'M5 12v7m7-15v15m7-11v11',
    shield: 'M12 2q4 3 9 3v6q-1 8-9 11-8-3-9-11V5q5 0 9-3Zm-4 10 3 3 5-6',
    write: 'M12 4H6q-3 0-3 3v11q0 3 3 3h11q3 0 3-3v-6m-12 4 1-4L19 2l3 3-10 10Z',
    pen: 'm4 16 13-13q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4M4 16l4 4',
    paper: 'M14 3H5v18h14V8l-5-5v5h5m-7 3v6m-3-3h6',
    plan: 'M8 4H5q-2 0-2 2v14q0 1 2 1h14q2 0 2-2V6q0-2-2-2h-3M8 2h8v5H8ZM7 11h10M7 16h6',
    scan: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m3-4h12M8 9h8M8 15h8',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 1 4 0 2 2 0 1 1-4 0Zm6 10a2 2 0 1 1 4 0 2 2 0 1 1-4 0Z',
    buy: 'M5 19 19 5M7 5h12v12', sell: 'M5 5l14 14M7 19h12V7',
    image: 'M3 3h18v18H3ZM3 18l6-6 5 5 3-3 4 4M15 8a1.5 1.5 0 1 0 .1 0',
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
    box: 'M3 5h18v5H3ZM5 10v10h14V10m-9 4h4',
    sync: 'M20 5v6h-6M4 19v-6h6M4.6 8A8 8 0 0 1 20 11M4 13a8 8 0 0 0 15.4 3',
    spark: 'M12 2Q11 11 2 12q9 1 10 10 1-9 10-10Q13 11 12 2Z',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', upload: 'M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5'
  };
  const icon = name => `<svg class="jd-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${name === 'more' ? 3.5 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;
  const offsets = new Map();
  const trail = [];
  let selectedCategory = 'all';
  let dayShown = '';
  let activePage;
  let viewFrame;

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function hasView(view) { return Object.hasOwn(pages, view); }

  function switchPage(from, view) {
    if (from !== view) {
      offsets.set(from, window.scrollY);
      cancelAnimationFrame(viewFrame);
      viewFrame = requestAnimationFrame(() => window.scrollTo({ top: offsets.get(view) || 0, behavior: 'instant' }));
    }
    $('jdTitle').textContent = pages[view];
    $('jdAccount').hidden = !['journal','statistics','habits'].includes(view);
    document.body.dataset.journalPage = view;
    document.querySelectorAll('.bottom-nav [data-view]').forEach(button => {
      if (button.dataset.view === view) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    });
  }

  function account(mode) {
    $('jdAccount').querySelector('span').textContent = mode === 'SIM' ? 'Simulasi' : mode === 'REAL' ? 'Real' : 'Semua';
  }

  function topDialog() {
    const dialogs = [...document.querySelectorAll('dialog[open]')];
    return document.activeElement?.closest('dialog[open]') || dialogs.at(-1);
  }

  function panel(key, title = titles[key]) {
    if (host().open && activePage) trail.push({ ...activePage, scroll: $('jdScroll').scrollTop });
    show({ key, title, scroll: 0 });
  }

  function show(page) {
    activePage = page;
    host().querySelectorAll('[data-page]').forEach(el => { el.hidden = el.dataset.page !== page.key; });
    $('jdHeading').textContent = page.title;
    $('jdPrevious').hidden = !trail.length;
    if (!host().open) host().showModal();
    $('jdClose').focus({ preventScroll: true });
    $('jdScroll').scrollTop = page.scroll;
  }

  function clearSelected() {
    if (state.journalOpenId) {
      state.journalOpenId = '';
      publishAmyFxJournalState();
    }
    host().querySelector('[data-page=detail]').replaceChildren();
  }

  function close() {
    if (host().open) host().close();
    trail.length = 0;
    activePage = null;
    clearSelected();
  }

  function back() {
    if (trail.length) {
      clearSelected();
      show(trail.pop());
    } else close();
    return true;
  }

  function closeInline() {
    if (state.view === 'notes' && !dom.noteForm.hidden) { closeNoteForm(); return true; }
    if (state.view === 'notes' && !$('sessionPlanForm').hidden) { closeSessionPlanForm(); return true; }
    if (state.view === 'journal') {
      if (!$('jdSearch').hidden) { search(false); return true; }
      if ($('journalDailyGuardSlot').dataset.editorOpen === '1') {
        document.querySelector('[data-jl-guard-toggle]').click();
        return true;
      }
    }
    return false;
  }

  function summary(entries) {
    return analytics().analyzePro(entries, { unit: 'money' }).summary;
  }

  function amount(entry) {
    if (!analytics().normalizeResult(entry.result)) return 0;
    if (entry.pnlMoney != null && entry.pnlMoney !== '' && Number.isFinite(Number(entry.pnlMoney))) return Number(entry.pnlMoney);
    return parseTradeAmount(entry.profit) - parseTradeAmount(entry.loss);
  }

  function dateLabel(date) {
    if (!Number.isFinite(Date.parse(date))) return 'Tanpa tanggal';
    return (date === today() ? 'Hari ini, ' : '') + formatDate(date);
  }

  function daily(entries, filtered) {
    dayShown = today();
    const rows = entries.filter(row => row.date === dayShown);
    const stats = summary(rows);
    const amount = $('jdNet');
    const unavailable = stats.closedCount && stats.missing === stats.closedCount;
    amount.textContent = unavailable ? '—' : formatScopedAmount(stats.netMoney, { signed: true });
    amount.className = stats.netMoney > 0 ? 'positive' : stats.netMoney < 0 ? 'negative' : '';
    const open = rows.filter(row => row.result === 'Belum selesai').length;
    $('jdClosed').textContent = `${stats.closedCount} closed  ·  ${open} open` + (stats.missing ? ` · ${stats.missing} tanpa P/L` : '');
    const plan = activePlan();
    const session = plan?.content?.match(/Sesi Fokus:\s*([^\n(]+)/i)?.[1]?.trim() || plan?.title?.split('·')[0].replace(/^Rencana Sesi\s*/i,'').trim();
    $('jdPlan').querySelector('span').textContent = plan ? 'Rencana sesi · ' + (session || 'Hari ini') : 'Buat rencana sesi';
    document.querySelector('.jd-filter-info').hidden = !filtered;
    $('jdFilter').classList.toggle('has-filter', state.journalResultFilter !== 'all');
    dom.journalFilterButtons.forEach(button => button.setAttribute('aria-pressed', String(state.journalResultFilter === button.dataset.journalResultFilter)));
  }

  function search(open) {
    $('jdSearch').hidden = !open;
    $('jdSearchBtn').setAttribute('aria-expanded', String(open));
    if (open) dom.journalSearchInput.focus();
  }

  function resetFilter() {
    state.journalResultFilter = 'all';
    state.journalSearchQuery = '';
    dom.journalSearchInput.value = '';
    dom.journalFilterButtons.forEach(b => b.classList.toggle('is-active', b.dataset.journalResultFilter === 'all'));
    search(false);
  }

  function direction(entry) {
    const glyph = /^buy/i.test(entry.direction) ? 'buy' : /^sell/i.test(entry.direction) ? 'sell' : 'book';
    const span = node('span', 'jd-direction ' + glyph);
    span.innerHTML = icon(glyph);
    return span;
  }

  function tradeLabel(entry, expanded) {
    const copy = node('span', 'jl-trade-copy');
    const pair = entry.market || entry.pair || 'XAU/USD';
    const name = [pair, String(entry.direction || '').toUpperCase()].filter(Boolean).join('  ');
    const sim = resolveEntryAccountMode(entry) === 'SIM';
    const replay = window.AmyAccountSimEngine?.isBacktestJournal(entry);
    const mode = replay ? 'Backtest' : sim ? 'Simulasi' : 'Real';
    const showMode = expanded || replay || state.journalAccountFilter === 'all';
    const meta = [showMode ? mode : '',entry.session,entry.setup].filter(Boolean);
    copy.append(node('strong','jl-trade-title',name),node('span','jl-trade-meta',meta.join(' · ') || entry.title));
    return copy;
  }

  function detail(entry) {
    state.journalOpenId = entry.id;
    publishAmyFxJournalState();
    const target = host().querySelector('[data-page=detail]');
    target.replaceChildren(createJournalCard(entry, true));
    panel('detail', dateLabel(entry.date));
  }

  function list(title, entries, reason) {
    const target = host().querySelector('[data-page=list]');
    target.replaceChildren();
    target.append(node('p','jd-context',`${entries.length} trade · ${$('jdAccount').textContent.trim()}`));
    let shown = 0;
    function more() {
      const batch = entries.slice(shown, shown + 40);
      for (const entry of batch) {
        const row = createJournalCard(entry);
        const label = row.querySelector('.jl-trade-meta');
        label.textContent = [entry.date, reason?.(entry), label.textContent].filter(Boolean).join(' · ');
        target.append(row);
      }
      shown += batch.length;
      if (shown < entries.length) {
        const next = node('button','jd-link','Muat lagi');
        next.type = 'button';
        next.onclick = () => { next.remove(); more(); };
        target.append(next);
      }
    }
    more();
    if (!entries.length) target.append(node('p','jd-context','Belum ada data untuk ditampilkan.'));
    panel('list', title);
  }

  const categoryNames = { plan:'Rencana sesi', review:'Refleksi', free:'Catatan bebas' };
  function category(note) {
    if (Object.hasOwn(categoryNames, note.journalCategory)) return note.journalCategory;
    if (/^Rencana Sesi\b/i.test(note.title || '')) return 'plan';
    if (/^Refleksi\b/i.test(note.title || '')) return 'review';
    return 'free';
  }

  function showCategory(key, reset = false) {
    selectedCategory = key;
    document.querySelectorAll('[data-category]').forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.category === key)));
    if (reset) {
      state.notesQuery = '';
      $('notesSearchInput').value = '';
    }
  }

  function activePlan() {
    return state.personalNotes.find(n => category(n) === 'plan' && n.date === today());
  }

  function openPlan() {
    const plan = activePlan();
    setView('notes');
    if (!plan) return openSessionPlanForm();
    showCategory('plan', true);
    state.expandedNoteId = String(plan.id);
    renderNotes();
    requestAnimationFrame(() => dom.notesList.querySelector('.is-open')?.scrollIntoView({ block:'center' }));
  }

  function verdict(entry) {
    const mistakes = String(entry.mistakes || '').trim();
    if (mistakes && !/^(?:sesuai plan|tidak ada|none|-|ok|aman|disiplin)$/i.test(mistakes)) return 'violation';
    if (/sesuai plan/i.test([entry.emotion, mistakes].join(' '))) return 'followed';
    return 'unknown';
  }

  function compliance(day) {
    const entries = getModeScopedJournals().filter(t => t.date === day && analytics().normalizeResult(t.result));
    const buckets = { followed:[], violation:[], unknown:[] };
    entries.forEach(t => buckets[verdict(t)].push(t));
    const target = $('jdCompliance');
    target.replaceChildren();
    for (const [key, label] of [['followed','Sesuai plan'], ['violation','Pelanggaran'], ['unknown','Belum dinilai']]) {
      const button = node('button', 'jd-score ' + key);
      button.type = 'button';
      button.append(node('strong','',buckets[key].length), node('span','',label));
      button.onclick = () => list(label, buckets[key], t => t.mistakes);
      target.append(button);
    }
  }


  function drilldown(type, value, title) {
    const mount = $('statisticsViewContent').querySelector('[data-jp-pro-mount]');
    const entries = getModeScopedJournals();
    const index = new Map(entries.map(t => [t.id,t]));
    const stats = analytics().analyzePro(entries, {
      ...mount.__jpState,
      defaultBalance: Number(localStorage.getItem('amy_default_balance')),
      defaultRisk: Number(localStorage.getItem('amy_default_risk'))
    });
    const rows = stats.equitySeries.filter(point => {
      const entry = index.get(point.id);
      if (!entry) return false;
      if (type === 'session') return point.session === value;
      if (type === 'setup') return point.setup === value;
      if (type === 'leak') return analytics().extractLeaks(entry).includes(value);
      if (type === 'byPlaybook' || type === 'byWeekday') {
        return analytics().computePlaybookScorecard([entry])[type].some(r => r.key === value);
      }
      return true;
    });
    const delta = new Map(rows.map(p => [p.id,p]));
    list(title, rows.reverse().map(p => index.get(p.id)), entry => {
      const point = delta.get(entry.id);
      if (value === 'Max Drawdown') return 'DD ' + analytics().formatAbsValue(point.drawdownAbs, stats.unit, getActiveJournalCurrencyContext());
      if (type === 'leak') return value;
      return stats.unit === 'r' ? analytics().formatSignedR(point.deltaR) : '';
    });
  }

  function bindAnalytics() {
    const stats = $('statisticsViewContent');
    function link(row, type, value, label) {
      if (!value || row.hasAttribute('data-jd-stat')) return;
      row.dataset.jdStat = type;
      row.setAttribute('role','button');
      row.tabIndex = 0;
      row.setAttribute('aria-label', label + ' · ' + row.textContent.trim().replace(/\s+/g,' ') + ' · Lihat trade');
      row.addEventListener('click', () => drilldown(type, value, label));
      row.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); row.click(); }
      });
    }
    const decorate = () => {
      for (const row of stats.querySelectorAll('.jp-kpi-cell')) {
        const label = row.querySelector('.jp-kpi-label')?.textContent;
        link(row, 'all', label, label);
      }
      for (const row of stats.querySelectorAll('.jp-row')) {
        const value = row.querySelector('.jp-row-title')?.firstChild?.textContent;
        const pane = row.closest('[data-jp-pane]')?.dataset.jpPane;
        const type = pane === 'leaks' ? 'leak' : row.closest('.jp-ledger-section')?.querySelector('h4')?.textContent.includes('Sesi') ? 'session' : 'setup';
        link(row, type, value, value);
      }
      for (const row of stats.querySelectorAll('.jp-pb-row:not(.jp-pb-head)')) {
        const key = row.querySelector('strong')?.textContent;
        const day = row.closest('.jp-ledger-section')?.querySelector('h4')?.textContent.includes('Hari');
        link(row, day ? 'byWeekday' : 'byPlaybook', key, key);
      }
    };
    new MutationObserver(records => {
      if (records.some(rec => rec.target === stats || rec.target.hasAttribute?.('data-jp-pro-mount'))) decorate();
    }).observe(stats, { childList: true, subtree: true });
    decorate();
  }

  function launch(key) {
    if (key === 'violations') {
      const rows = getModeScopedJournals().filter(t => analytics().normalizeResult(t.result) && verdict(t) === 'violation');
      rows.sort((a,b) => String(b.date).localeCompare(String(a.date)));
      list('Riwayat pelanggaran',rows,t => t.mistakes);
    } else panel(key);
  }

  function bind() {
    document.querySelectorAll('[data-glyph]').forEach(el => { el.innerHTML = icon(el.dataset.glyph); });
    host().querySelectorAll('.jd-item').forEach(el => el.insertAdjacentHTML('beforeend',icon('next')));
    document.querySelectorAll('[data-panel]').forEach(btn => btn.addEventListener('click', () => launch(btn.dataset.panel)));
    $('jdClose').onclick = close;
    $('jdPrevious').onclick = back;
    host().addEventListener('cancel', e => { e.preventDefault(); back(); });
    host().addEventListener('click', e => {
      if (e.target === host() && e.clientY < host().getBoundingClientRect().top) close();
      const btn = e.target.closest('button, label');
      if (!btn || !btn.classList.contains('jd-item') || btn.dataset.panel || btn.tagName === 'LABEL') return;
      close();
      if (hasView(btn.dataset.view)) setView(btn.dataset.view);
      if (['newJournalBtn','scanMt5Btn'].includes(btn.id)) setView('journal');
      if (['newNoteBtn','newSessionPlanBtn'].includes(btn.id)) setView('notes');
    }, true);
    host().querySelector('label[for=drawerRestoreInput]').addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('drawerRestoreInput').click(); }
    });
    $('jdAmy').onclick = () => window.AmyLocalAssistant?.openWithPrompt('');
    $('jdLimits').onclick = () => {
      $('journalDailyGuardSlot').dataset.editorOpen = '1';
      setView('journal');
      requestAnimationFrame(() => document.querySelector('[data-jl-guard-form]')?.scrollIntoView({block:'center'}));
    };
    $('jdPlan').onclick = openPlan;
    $('jdSearchBtn').onclick = () => search($('jdSearch').hidden);
    $('jdReset').onclick = () => { resetFilter(); renderJournals(); };
    $('jdAddItem').onclick = () => openForm();
    document.querySelectorAll('.jd-tabs [data-category]').forEach(btn => {
      btn.onclick = () => { showCategory(btn.dataset.category); renderNotes(); };
    });
    bindAnalytics();
    const checkDay = () => {
      if (!document.hidden && state.view === 'journal' && today() !== dayShown) renderJournals();
    };
    document.addEventListener('visibilitychange', checkDay);
    window.addEventListener('pageshow', checkDay);
    setInterval(checkDay, 60000);
  }

  return {
    bind, hasView, switchPage, account, icon, topDialog, back, close, closeInline,
    direction, tradeLabel, detail, amount, daily, dateLabel, resetFilter, compliance,
    showCategory, category, categoryTitle: note => categoryNames[category(note)],
    newKind: () => selectedCategory === 'review' ? 'review' : 'free',
    matchesCategory: note => selectedCategory === 'all' || category(note) === selectedCategory
  };
})();
