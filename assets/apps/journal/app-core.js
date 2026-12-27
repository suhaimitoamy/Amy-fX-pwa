"use strict";

const STORAGE_KEY = "tradingLibraryManager.items.v1";
const SETTINGS_KEY = "tradingLibraryManager.settings.v1";
const DB_NAME = "tradingLibraryManager.files";
const DB_VERSION = 2;
const FILE_STORE = "files";
const META_STORE = "metadata";
const ITEMS_META_RECORD = "items.v2";
const JOURNALS_META_RECORD = "journals.v2";
const APP_VERSION = "20260519MaterialContentCache1";
const JOURNAL_STORAGE_KEY = "tradingLibraryManager.journals.v1";
const NOTES_STORAGE_KEY = "tradingLibraryManager.notes.v1";
const ASSISTANT_SETTINGS_KEY = "tradingLibraryManager.assistantSettings.v1";
const INSIGHT_CACHE_KEY = "tradingLibraryManager.insightCache.v1";
const ASSISTANT_CHAT_KEY = "tradingLibraryManager.assistantChat.v2";
const ASSISTANT_MAX_HISTORY = 80;
const PIN_KEY = "tradingLibraryManager.pinHash.v1";
const BACKUP_VERSION = "1.0";
const SUPPORTED_SCAN_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "gif", "svg", "mp4", "mkv", "webm", "ogg", "mov", "m4v", "3gp", "avi", "pdf", "doc", "docx", "md", "txt", "xls", "xlsx", "csv", "ppt", "pptx"]);

const categories = [
  "SMC",
  "ICT",
  "POI",
  "Order Block",
  "FVG",
  "BOS",
  "CHoCH",
  "Entry",
  "Risk Management",
  "Indikator",
  "Video",
  "Gambar Chart",
  "Dokumen",
  "PDF",
  "Markdown",
  "Word",
  "Excel",
  "PowerPoint",
  "Jurnal Trading",
  "Psikologi",
  "Backtest"
];

const statuses = [
  "Belum dibaca",
  "Dipelajari",
  "Dipakai",
  "Perlu revisi",
  "Selesai"
];

const fileTypes = ["Semua", "Gambar", "Video", "PDF", "Word", "Markdown", "Excel", "PowerPoint", "Kode", "Dokumen"];

const dom = {
  categoryPills: document.querySelector("#categoryPills"),
  statusPills: document.querySelector("#statusPills"),
  typePills: document.querySelector("#typePills"),
  mediaTypePills: document.querySelector("#mediaTypePills"),
  sortSelect: document.querySelector("#sortSelect"),
  collectionFilterInput: document.querySelector("#collectionFilterInput"),
  showArchivedInput: document.querySelector("#showArchivedInput"),
  filterToggleBtn: document.querySelector("#filterToggleBtn"),
  filterContent: document.querySelector("#filterContent"),
  searchInput: document.querySelector("#searchInput"),
  focusSearchBtn: document.querySelector("#focusSearchBtn"),
  emptyAddBtn: document.querySelector("#emptyAddBtn"),
  clearFiltersBtn: document.querySelector("#clearFiltersBtn"),
  selectModeBtn: document.querySelector("#selectModeBtn"),
  bulkDeleteBtn: document.querySelector("#bulkDeleteBtn"),
  cancelSelectBtn: document.querySelector("#cancelSelectBtn"),
  libraryGrid: document.querySelector("#libraryGrid"),
  codeGrid: document.querySelector("#codeGrid"),
  mediaGrid: document.querySelector("#mediaGrid"),
  libraryEmpty: document.querySelector("#libraryEmpty"),
  codeEmpty: document.querySelector("#codeEmpty"),
  mediaEmpty: document.querySelector("#mediaEmpty"),
  uploadMediaBtn: document.querySelector("#uploadMediaBtn"),
  emptyMediaUploadBtn: document.querySelector("#emptyMediaUploadBtn"),
  mediaDirectFileInput: document.querySelector("#mediaDirectFileInput"),
  fileDropLabel: document.querySelector("#fileDropLabel"),
  journalFileDropLabel: document.querySelector("#journalFileDropLabel"),
  libraryCount: document.querySelector("#libraryCount"),
  codeCount: document.querySelector("#codeCount"),
  mediaCount: document.querySelector("#mediaCount"),
  dashboardGrid: document.querySelector("#dashboardGrid"),
  statisticsViewContent: document.querySelector("#statisticsViewContent"),
  notesView: document.querySelector("#notesView"),
  notesHeading: document.querySelector("#notesHeading"),
  notesCount: document.querySelector("#notesCount"),
  newNoteBtn: document.querySelector("#newNoteBtn"),
  noteForm: document.querySelector("#noteForm"),
  noteId: document.querySelector("#noteId"),
  noteDateInput: document.querySelector("#noteDateInput"),
  noteTitleInput: document.querySelector("#noteTitleInput"),
  noteContentInput: document.querySelector("#noteContentInput"),
  cancelNoteBtn: document.querySelector("#cancelNoteBtn"),
  notesList: document.querySelector("#notesList"),
  installBtn: document.querySelector("#installBtn"),
  exportAllBtn: document.querySelector("#exportAllBtn"),
  importBackupInput: document.querySelector("#importBackupInput"),
  scanStorageBtn: document.querySelector("#scanStorageBtn"),
  storageScanInput: document.querySelector("#storageScanInput"),
  scanStorageMessage: document.querySelector("#scanStorageMessage"),
  setPinBtn: document.querySelector("#setPinBtn"),
  clearPinBtn: document.querySelector("#clearPinBtn"),
  journalCount: document.querySelector("#journalCount"),
  newJournalBtn: document.querySelector("#newJournalBtn"),
  emptyNewJournalBtn: document.querySelector("#emptyNewJournalBtn"),
  journalSheetDialog: document.querySelector("#journalSheetDialog"),
  closeJournalSheetBtn: document.querySelector("#closeJournalSheetBtn"),
  journalSheetTitle: document.querySelector("#journalSheetTitle"),
  journalSheetEyebrow: document.querySelector("#journalSheetEyebrow"),
  quickAccountModeBtns: document.querySelectorAll("[data-quick-account-mode]"),
  quickDirectionBtns: document.querySelectorAll("[data-quick-direction]"),
  quickResultBtns: document.querySelectorAll("[data-quick-result]"),
  journalForm: document.querySelector("#journalForm"),
  journalId: document.querySelector("#journalId"),
  journalAccountModeInput: document.querySelector("#journalAccountModeInput"),
  journalDateInput: document.querySelector("#journalDateInput"),
  journalMarketInput: document.querySelector("#journalMarketInput"),
  journalDirectionInput: document.querySelector("#journalDirectionInput"),
  journalSessionInput: document.querySelector("#journalSessionInput"),
  journalTitleInput: document.querySelector("#journalTitleInput"),
  journalSetupInput: document.querySelector("#journalSetupInput"),
  journalResultInput: document.querySelector("#journalResultInput"),
  journalPnlInput: document.querySelector("#journalPnlInput"),
  journalRrInput: document.querySelector("#journalRrInput"),
  journalProfitInput: document.querySelector("#journalProfitInput"),
  journalLossInput: document.querySelector("#journalLossInput"),
  journalEvaluationInput: document.querySelector("#journalEvaluationInput"),
  journalMistakesInput: document.querySelector("#journalMistakesInput"),
  journalLessonsInput: document.querySelector("#journalLessonsInput"),
  journalEmotionInput: document.querySelector("#journalEmotionInput"),
  journalFileInput: document.querySelector("#journalFileInput"),
  journalFileMeta: document.querySelector("#journalFileMeta"),
  journalMessage: document.querySelector("#journalMessage"),
  resetJournalBtn: document.querySelector("#resetJournalBtn"),
  journalSearchInput: document.querySelector("#journalSearchInput"),
  journalFilterButtons: document.querySelectorAll("[data-journal-result-filter]"),
  journalAccountFilterButtons: document.querySelectorAll("[data-journal-account-filter]"),
  journalAccountModeHint: document.querySelector("#journalAccountModeHint"),
  journalList: document.querySelector("#journalList"),
  journalEmpty: document.querySelector("#journalEmpty"),
  aiProviderInput: document.querySelector("#aiProviderInput"),
  aiBaseUrlInput: document.querySelector("#aiBaseUrlInput"),
  geminiApiKeyInput: document.querySelector("#geminiApiKeyInput"),
  geminiModelInput: document.querySelector("#geminiModelInput"),
  saveGeminiKeyBtn: document.querySelector("#saveGeminiKeyBtn"),
  testGeminiBtn: document.querySelector("#testGeminiBtn"),
  clearGeminiKeyBtn: document.querySelector("#clearGeminiKeyBtn"),
  updateInsightBtn: document.querySelector("#updateInsightBtn"),
  clearInsightBtn: document.querySelector("#clearInsightBtn"),
  askAssistantBtn: document.querySelector("#askAssistantBtn"),
  assistantQuickPrompts: document.querySelector("#assistantQuickPrompts"),
  assistantQuestionInput: document.querySelector("#assistantQuestionInput"),
  assistantAnswer: document.querySelector("#assistantAnswer"),
  assistantChatLog: document.querySelector("#assistantChatLog"),
  modeToggleBtn: document.querySelector("#modeToggleBtn"),
  assistantModeTabs: document.querySelector("#assistantModeTabs, #modeDropdownMenu"),
  assistantShortcutMenu: document.querySelector("#assistantShortcutMenu"),
  assistantModeButtons: document.querySelectorAll(".assistant-mode-tab"),
  assistantModeLabel: document.querySelector("#assistantModeLabel"),
  clearAssistantHistoryBtn: document.querySelector("#clearAssistantHistoryBtn"),
  assistantApiSummary: document.querySelector("#assistantApiSummary"),
  assistantMessage: document.querySelector("#assistantMessage"),
  aiChatToggleBtn: document.querySelector("#aiChatToggleBtn"),
  aiChatPopup: document.querySelector("#aiChatPopup"),
  closeAiChatBtn: document.querySelector("#closeAiChatBtn"),
  aiPopupQuestionInput: document.querySelector("#aiPopupQuestionInput"),
  askAiPopupBtn: document.querySelector("#askAiPopupBtn"),
  aiPopupAnswer: document.querySelector("#aiPopupAnswer"),
  saveAiPopupMaterialBtn: document.querySelector("#saveAiPopupMaterialBtn"),
  clearAiPopupBtn: document.querySelector("#clearAiPopupBtn"),
  insightBox: document.querySelector("#insightBox"),
  fullscreenAnalyzeBtn: document.querySelector("#fullscreenAnalyzeBtn"),
  fullscreenDeleteBtn: document.querySelector("#fullscreenDeleteBtn"),
  fullscreenAnalysis: document.querySelector("#fullscreenAnalysis"),
  navButtons: document.querySelectorAll(".bottom-nav .nav-button"),
  views: {
    library: document.querySelector("#libraryView"),
    code: document.querySelector("#codeView"),
    media: document.querySelector("#mediaView"),
    journal: document.querySelector("#journalView"),
    assistant: document.querySelector("#assistantView"),
    statistics: document.querySelector("#statisticsView"),
    notes: document.querySelector("#notesView"),
    habits: document.querySelector("#habitsView")
  },
  dialog: document.querySelector("#itemDialog"),
  form: document.querySelector("#itemForm"),
  formMode: document.querySelector("#formMode"),
  closeFormBtn: document.querySelector("#closeFormBtn"),
  deleteCurrentBtn: document.querySelector("#deleteCurrentBtn"),
  itemId: document.querySelector("#itemId"),
  titleInput: document.querySelector("#titleInput"),
  typeInput: document.querySelector("#typeInput"),
  categoryInput: document.querySelector("#categoryInput"),
  statusInput: document.querySelector("#statusInput"),
  collectionInput: document.querySelector("#collectionInput"),
  tagsInput: document.querySelector("#tagsInput"),
  mediaUrlInput: document.querySelector("#mediaUrlInput"),
  fileInput: document.querySelector("#fileInput"),
  fileMeta: document.querySelector("#fileMeta"),
  formPreview: document.querySelector("#formPreview"),
  compressImageInput: document.querySelector("#compressImageInput"),
  notesInput: document.querySelector("#notesInput"),
  checklistInput: document.querySelector("#checklistInput"),
  codeInput: document.querySelector("#codeInput"),
  codeField: document.querySelector("#codeField"),
  formMessage: document.querySelector("#formMessage"),
  cardTemplate: document.querySelector("#cardTemplate"),
  documentDialog: document.querySelector("#documentDialog"),
  closeDocumentBtn: document.querySelector("#closeDocumentBtn"),
  documentTitle: document.querySelector("#documentTitle"),
  documentTypeLabel: document.querySelector("#documentTypeLabel"),
  documentFrame: document.querySelector("#documentFrame"),
  downloadDocumentBtn: document.querySelector("#downloadDocumentBtn"),
  openDocumentBtn: document.querySelector("#openDocumentBtn"),
  fullscreenDialog: document.querySelector("#fullscreenDialog"),
  fullscreenBackBtn: document.querySelector("#fullscreenBackBtn"),
  fullscreenCloseBtn: document.querySelector("#fullscreenCloseBtn"),
  fullscreenExitBtn: document.querySelector("#fullscreenExitBtn"),
  fullscreenPrevBtn: document.querySelector("#fullscreenPrevBtn"),
  fullscreenNextBtn: document.querySelector("#fullscreenNextBtn"),
  fullscreenTitle: document.querySelector("#fullscreenTitle"),
  fullscreenMeta: document.querySelector("#fullscreenMeta"),
  fullscreenStage: document.querySelector("#fullscreenStage")
};

const state = {
  items: [],
  journals: [],
  personalNotes: [],
  category: "Semua",
  status: "Semua",
  fileType: "Semua",
  mediaType: "Semua",
  query: "",
  collectionFilter: "",
  sort: "pinned-newest",
  showArchived: false,
  view: "journal",
  journalAccountFilter: "REAL",
  journalResultFilter: "all",
  journalSearchQuery: "",
  pendingMedia: null,
  activeDocument: null,
  renderedObjectUrls: new Set(),
  previewObjectUrl: "",
  documentObjectUrl: "",
  documentObjectUrlFileId: "",
  fullscreenObjectUrl: "",
  fullscreenObjectUrlFileId: "",
  fullscreenFeedObjectUrls: new Set(),
  activeFullscreenItem: null,
  autoTitleFromFile: false,
  pendingJournalFiles: [],
  aiProvider: "gemini",
  aiBaseUrl: "",
  geminiApiKey: "",
  geminiModel: "gemini-2.0-flash",
  insightCache: null,
  selectMode: false,
  selectedIds: new Set(),
  touchStartX: 0,
  dbPromise: null,
  deferredInstallPrompt: null,
  viewerStatusChanged: false,
  journalOpenDate: "",
  journalOpenId: "",
  statsCalendarYear: null,
  statsCalendarMonth: null,
  lastBackAt: 0,
  gridLimits: {},
  itemsVersion: 0,
  filterCache: { key: "", items: null },
  aiPopupLastQuestion: "",
  aiPopupLastAnswer: "",
  videoThumbnailObserver: null,
  videoThumbnailQueue: new Set(),
  videoThumbnailBusy: false,
  nativeThumbnailObserver: null,
  nativeThumbnailRequested: new Set(),
  pendingAiAction: null,
  assistantChatHistory: [],
  assistantMode: "coach",
  aiLastMaterialResults: [],
  materialContentCache: new Map(),
  materialContentHydrated: false,
  scanProgress: null
};

function publishAmyFxJournalState() {
  const journals = Array.isArray(state.journals) ? state.journals : [];
  const selectedJournalId = state.journalOpenId || "";
  const selectedJournal = journals.find(row => String(row?.id || "") === String(selectedJournalId)) || null;
  window.AmyFXJournalState = {
    getJournals: () => state.journals,
    journals,
    selectedJournalId: selectedJournalId || null,
    selectedJournal,
    view: state.view,
    updatedAt: new Date().toISOString()
  };
  window.dispatchEvent(new CustomEvent("amyfx:journal-state-change", { detail: window.AmyFXJournalState }));
  return window.AmyFXJournalState;
}

async function boot() {
  document.documentElement.classList.remove("is-video-feed-open");
  document.body.classList.remove("is-video-feed-open");
  dom.fullscreenDialog?.classList.remove("is-video-feed");
  await requestPersistentStorage();
  await enforcePinLock();
  state.items = normalizeItems(await loadItems());
  state.journals = normalizeJournals(await loadJournals());
  state.personalNotes = loadNotes();
  loadAssistantSettings();
  state.assistantChatHistory = loadAssistantChatHistory();
  loadSettings();
  if (dom.categoryInput) fillSelect(dom.categoryInput, categories);
  if (dom.statusInput) fillSelect(dom.statusInput, statuses);
  renderPills();
  bindEvents();
  if (dom.journalDateInput && !dom.journalDateInput.value) dom.journalDateInput.value = new Date().toISOString().slice(0, 10);
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const modeParam = String(urlParams.get("mode") || "").trim().toUpperCase();
    if (modeParam === "SIM" || modeParam === "REAL") {
      state.journalAccountFilter = modeParam;
    } else if (modeParam === "ALL") {
      state.journalAccountFilter = "all";
    } else {
      const hasReal = state.journals.some((e) => resolveEntryAccountMode(e) === "REAL");
      const hasSim = state.journals.some((e) => resolveEntryAccountMode(e) === "SIM");
      state.journalAccountFilter = !hasReal && hasSim ? "SIM" : "REAL";
    }
  } catch (_) {}
  syncJournalAccountFilterUi();
  render();
  initJournalHabitsListeners();
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const hash = String(window.location.hash || "").toLowerCase();
    const initialView = urlParams.get("view") || (hash === "#analytics" ? "statistics" : hash === "#new-trade" ? "journal" : "");
    if (initialView === "assistant") {
      setTimeout(() => window.AmyLocalAssistant?.openWithPrompt(''), 80);
    } else if (initialView) {
      setView(initialView);
    }
    if (urlParams.get("action") === "new" || hash === "#new-trade") {
      setView("journal");
      setTimeout(() => dom.newJournalBtn?.click(), 60);
    }
    const prefillMode = String(urlParams.get("prefill") || "").trim().toLowerCase();
    if (prefillMode === "mapping" || prefillMode === "1") {
      let prefillEntry = null;
      try {
        const rawMap = localStorage.getItem("amy_mapping_journal_prefill_v1");
        if (rawMap) {
          prefillEntry = JSON.parse(rawMap);
          localStorage.removeItem("amy_mapping_journal_prefill_v1");
        } else {
          const rawLegacy = localStorage.getItem("amy_pretrade_selected_setup");
          if (rawLegacy) {
            const parsed = JSON.parse(rawLegacy);
            localStorage.removeItem("amy_pretrade_selected_setup");
            if (parsed?.plan) {
              const p = parsed.plan;
              const isSell = String(p.direction || p.side || "").toUpperCase().includes("SELL");
              prefillEntry = {
                source: "mapping-poi",
                accountMode: "REAL",
                date: new Date().toISOString().slice(0, 10),
                market: "XAU/USD",
                direction: isSell ? "Sell" : "Buy",
                result: "Belum selesai",
                setup: p.signalName || "ICT Mapping Setup",
                title: `${isSell ? "SELL" : "BUY"} XAU/USD · ${p.signalName || "Mapping Setup"}`,
                evaluation: `Entry $${p.entry ?? "—"} | SL $${p.sl ?? "—"} | TP1 $${p.tp1 ?? "—"}`
              };
            }
          }
        }
      } catch (_) {}

      if (prefillEntry && window.AmyJournalBridge?.prefillJournalForm) {
        setView("journal");
        setTimeout(() => {
          window.AmyJournalBridge.prefillJournalForm(
            prefillEntry,
            null,
            "Terisi otomatis dari Rencana POI Mapping — cek singkat lalu simpan."
          );
        }, 80);
      }

      try {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("prefill");
        window.history.replaceState({}, "", cleanUrl.toString());
      } catch (_) {}
    }
  } catch (_) {}
  initBackGuard();
  await migrateLegacyFiles();
  disableServiceWorkerForWebPage();
}

function debounce(callback, wait = 120) {
  let timeoutId = 0;
  return (...args) => {
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => callback(...args), wait);
  };
}

function bindEvents() {
  // Bind primary bottom navigation immediately with full resilience
  const navBtns = dom.navButtons?.length ? dom.navButtons : document.querySelectorAll(".bottom-nav .nav-button");
  navBtns.forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  const debouncedSearchRender = debounce(() => {
    state.query = dom.searchInput?.value.trim() || "";
    resetGridLimits();
    saveSettings();
    render();
  }, 220);

  const debouncedCollectionRender = debounce(() => {
    state.collectionFilter = dom.collectionFilterInput?.value.trim() || "";
    resetGridLimits();
    saveSettings();
    render();
  }, 220);

  dom.searchInput?.addEventListener("input", () => {
    debouncedSearchRender();
  });

  dom.focusSearchBtn?.addEventListener("click", () => {
    dom.searchInput?.focus();
  });

  dom.filterToggleBtn?.addEventListener("click", () => {
    if (dom.filterContent) {
      const isHidden = dom.filterContent.hidden;
      dom.filterContent.hidden = !isHidden;
      dom.filterToggleBtn.classList.toggle("is-active", isHidden);
    }
  });

  JournalUI.bind();
  dom.emptyAddBtn?.addEventListener("click", () => openForm());
  dom.uploadMediaBtn?.addEventListener("click", () => dom.mediaDirectFileInput?.click());
  dom.emptyMediaUploadBtn?.addEventListener("click", () => dom.mediaDirectFileInput?.click());
  dom.mediaDirectFileInput?.addEventListener("change", handleMediaDirectUpload);
  dom.fileDropLabel?.addEventListener("click", (e) => {
    if (e.target !== dom.fileInput) dom.fileInput?.click();
  });
  dom.journalFileDropLabel?.addEventListener("click", (e) => {
    if (e.target !== dom.journalFileInput) dom.journalFileInput?.click();
  });

  dom.clearFiltersBtn?.addEventListener("click", () => {
    state.category = "Semua";
    state.status = "Semua";
    state.fileType = "Semua";
    state.mediaType = "Semua";
    state.collectionFilter = "";
    state.query = "";
    state.showArchived = false;
    resetGridLimits();
    dom.searchInput.value = "";
    if (dom.collectionFilterInput) dom.collectionFilterInput.value = "";
    if (dom.showArchivedInput) dom.showArchivedInput.checked = false;
    saveSettings();
    renderPills();
    render();
  });

  dom.sortSelect?.addEventListener("change", () => {
    state.sort = dom.sortSelect.value;
    resetGridLimits();
    saveSettings();
    render();
  });

  dom.collectionFilterInput?.addEventListener("input", () => {
    debouncedCollectionRender();
  });

  dom.showArchivedInput?.addEventListener("change", () => {
    state.showArchived = dom.showArchivedInput.checked;
    resetGridLimits();
    saveSettings();
    render();
  });

  dom.exportAllBtn?.addEventListener("click", exportBackup);
  dom.importBackupInput?.addEventListener("change", importBackup);

  const handleObsidianSync = () => {
    if (!window.AmyJournalExport) return window.showToast?.("Modul ekspor belum siap.");
    const res = window.AmyJournalExport.syncToObsidian(state.journals, state.personalNotes);
    if (res.ok) {
      const msg = res.target === 'native'
        ? `Berhasil disinkronkan ke Obsidian (${res.count} item)!`
        : `Markdown tersimpan (${res.count} item)!`;
      window.showToast?.(msg);
    } else {
      window.showToast?.(res.message || "Gagal sinkronisasi.");
    }
  };

  document.getElementById("syncObsidianBtn")?.addEventListener("click", handleObsidianSync);
  document.getElementById("syncNotesObsidianBtn")?.addEventListener("click", handleObsidianSync);

  // Data and security actions
  document.getElementById("headBackupBtn")?.addEventListener("click", exportBackup);
  document.getElementById("headRestoreInput")?.addEventListener("change", importBackup);
  document.getElementById("drawerBackupBtn")?.addEventListener("click", () => {
    JournalUI.close();
    exportBackup();
  });
  document.getElementById("drawerRestoreInput")?.addEventListener("change", (e) => {
    JournalUI.close();
    importBackup(e);
  });
  document.getElementById("drawerPinBtn")?.addEventListener("click", () => {
    JournalUI.close();
    setLocalPin();
  });
  document.getElementById("drawerClearPinBtn")?.addEventListener("click", () => {
    JournalUI.close();
    clearLocalPin();
  });

  dom.scanStorageBtn?.addEventListener("click", scanStorageFiles);
  dom.storageScanInput?.addEventListener("change", handleStorageScanInput);
  window.addEventListener("amyNativeStorageScanResult", handleNativeStorageScanResult);
  window.handleNativeStorageScanResult = (detail) => handleNativeStorageScanResult({ detail });
  dom.setPinBtn?.addEventListener("click", setLocalPin);
  dom.clearPinBtn?.addEventListener("click", clearLocalPin);
  dom.newJournalBtn?.addEventListener("click", () => { resetJournalForm(); openJournalEditor("new"); });
  dom.closeJournalSheetBtn?.addEventListener("click", closeJournalEditor);
  dom.journalSheetDialog?.addEventListener("click", (event) => {
    if (event.target === dom.journalSheetDialog) closeJournalEditor();
  });
  dom.journalSheetDialog?.addEventListener("cancel", () => {
    state.journalEditorOpen = false;
  });
  dom.quickDirectionBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (dom.journalDirectionInput) dom.journalDirectionInput.value = btn.dataset.quickDirection || "";
      syncJournalQuickPickers();
    });
  });
  dom.quickAccountModeBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (dom.journalAccountModeInput) {
        dom.journalAccountModeInput.value = btn.dataset.quickAccountMode === "SIM" ? "SIM" : "REAL";
      }
      syncJournalQuickPickers();
    });
  });
  dom.quickResultBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (dom.journalResultInput) dom.journalResultInput.value = btn.dataset.quickResult || "Belum selesai";
      syncJournalQuickPickers();
    });
  });
  dom.journalAccountFilterButtons?.forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.journalAccountFilter || "REAL";
      state.journalAccountFilter = next === "SIM" || next === "all" ? next : "REAL";
      syncJournalAccountFilterUi();
      renderJournals();
      renderStatistics();
      if (state.view === "habits") renderJournalHabits();
    });
  });
  dom.journalFilterButtons?.forEach((button) => {
    button.addEventListener("click", () => {
      state.journalResultFilter = button.dataset.journalResultFilter || "all";
      dom.journalFilterButtons.forEach((b) => b.classList.toggle("is-active", b === button));
      renderJournals();
    });
  });
  const debouncedJournalSearch = debounce(() => {
    state.journalSearchQuery = (dom.journalSearchInput?.value || "").trim().toLowerCase();
    renderJournals();
  }, 140);
  dom.journalSearchInput?.addEventListener("input", debouncedJournalSearch);
  dom.newNoteBtn?.addEventListener("click", () => {
    closeSessionPlanForm();
    openNoteForm(null);
  });
  document.getElementById("newSessionPlanBtn")?.addEventListener("click", openSessionPlanForm);
  document.getElementById("closeSessionPlanBtn")?.addEventListener("click", closeSessionPlanForm);
  document.getElementById("cancelSessionPlanBtn")?.addEventListener("click", closeSessionPlanForm);
  document.getElementById("sessionPlanForm")?.addEventListener("submit", saveSessionPlanForm);
  dom.cancelNoteBtn?.addEventListener("click", closeNoteForm);
  document.getElementById("closeNoteFormBtn")?.addEventListener("click", closeNoteForm);
  document.getElementById("notesSearchInput")?.addEventListener("input", (e) => {
    state.notesQuery = String(e.target.value || "").trim().toLowerCase();
    renderNotes();
  });
  dom.noteForm?.addEventListener("submit", saveNote);
  dom.notesList?.addEventListener("click", handleNoteActions);
  document.getElementById("journalMistakeChips")?.addEventListener("click", handleMistakeChipClick);
  dom.journalMistakesInput?.addEventListener("input", syncMistakeChipsUi);
  dom.journalEmotionInput?.addEventListener("input", syncMistakeChipsUi);
  dom.resetJournalBtn?.addEventListener("click", closeJournalEditor);
  dom.journalForm?.addEventListener("submit", saveJournalForm);
  dom.journalFileInput?.addEventListener("change", handleJournalFilePick);
  dom.aiProviderInput?.addEventListener("change", () => {
    handleProviderChange();
    saveGeminiSettings(false);
  });
  dom.saveGeminiKeyBtn?.addEventListener("click", () => saveGeminiSettings(true));
  dom.clearGeminiKeyBtn?.addEventListener("click", clearGeminiSettings);
  dom.testGeminiBtn?.addEventListener("click", testGeminiConnection);
  dom.updateInsightBtn?.addEventListener("click", updateInsightCache);
  dom.clearInsightBtn?.addEventListener("click", clearInsightCache);
  dom.askAssistantBtn?.addEventListener("click", askAssistant);
  dom.assistantQuickPrompts?.addEventListener("click", (e) => {
    if (e.target.classList.contains("quick-prompt-btn")) {
      dom.assistantQuestionInput.value = e.target.textContent;
      askAssistant();
    }
  });
  dom.clearAssistantHistoryBtn?.addEventListener("click", clearAssistantHistory);
  dom.modeToggleBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    dom.assistantModeTabs?.classList.toggle("hidden");
  });
  dom.assistantModeTabs?.addEventListener("click", (event) => {
    const button = event.target.closest(".assistant-mode-tab");
    if (!button) return;
    setAssistantMode(button.dataset.assistantMode || "coach");
    dom.assistantModeTabs?.classList.add("hidden");
  });
  dom.assistantShortcutMenu?.addEventListener("click", handleAssistantShortcutClick);
  dom.assistantQuestionInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      askAssistant();
    }
  });
  dom.aiChatToggleBtn?.addEventListener("click", toggleAiChatPopup);
  dom.closeAiChatBtn?.addEventListener("click", closeAiChatPopup);
  dom.askAiPopupBtn?.addEventListener("click", askAiPopup);
  dom.saveAiPopupMaterialBtn?.addEventListener("click", saveAiPopupAsMaterial);
  dom.clearAiPopupBtn?.addEventListener("click", clearAiPopupChat);
  dom.aiPopupQuestionInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      askAiPopup();
    }
  });
  dom.fullscreenAnalyzeBtn?.addEventListener("click", analyzeActiveChart);
  dom.fullscreenDeleteBtn?.addEventListener("click", deleteActiveFullscreenItem);
  document.addEventListener("click", closeOpenCardMenus);
  dom.selectModeBtn?.addEventListener("click", enterSelectMode);
  dom.cancelSelectBtn?.addEventListener("click", exitSelectMode);
  dom.bulkDeleteBtn?.addEventListener("click", deleteSelectedItems);

  dom.closeFormBtn?.addEventListener("click", () => closeForm());

  dom.dialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeForm();
  });

  dom.form?.addEventListener("submit", saveForm);
  dom.titleInput?.addEventListener("input", () => {
    state.autoTitleFromFile = false;
  });
  dom.deleteCurrentBtn?.addEventListener("click", deleteCurrentItem);
  dom.typeInput?.addEventListener("change", syncTypeFields);
  dom.mediaUrlInput?.addEventListener("input", () => updatePreviewFromUrl());
  dom.fileInput?.addEventListener("change", handleFilePick);
  dom.closeDocumentBtn?.addEventListener("click", closeDocumentDialog);
  dom.downloadDocumentBtn?.addEventListener("click", downloadActiveDocument);
  dom.openDocumentBtn?.addEventListener("click", openActiveDocumentInNewTab);
  dom.fullscreenBackBtn?.addEventListener("click", closeFullscreenViewer);
  dom.fullscreenCloseBtn?.addEventListener("click", closeFullscreenViewer);
  dom.fullscreenExitBtn?.addEventListener("click", closeFullscreenViewer);
  document.addEventListener("click", handleGlobalFullscreenControlClick, true);
  dom.fullscreenPrevBtn?.addEventListener("click", () => showAdjacentImage(-1));
  dom.fullscreenNextBtn?.addEventListener("click", () => showAdjacentImage(1));
  dom.fullscreenStage?.addEventListener("touchstart", handleFullscreenTouchStart, { passive: true });
  dom.fullscreenStage?.addEventListener("touchend", handleFullscreenTouchEnd, { passive: true });

  dom.documentDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDocumentDialog();
  });

  dom.fullscreenDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeFullscreenViewer();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeOpenFilterMenus();
    }
  });
}


function openJournalConfirmDialog({ title = "Konfirmasi", message = "", confirmLabel = "Hapus", danger = true } = {}) {
  return new Promise((resolve) => {
    let dialog = document.getElementById("journalInlineConfirmDialog");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "journalInlineConfirmDialog";
      Object.assign(dialog.style, {
        width: "min(92vw, 360px)",
        padding: "0",
        borderRadius: "18px",
        border: "1px solid var(--amy-border-strong, rgba(168,198,232,0.24))",
        background: "var(--amy-surface-strong, #111b2a)",
        color: "var(--amy-text, #f3f7fc)",
        boxShadow: "0 20px 56px rgba(0,0,0,0.45)"
      });
      document.body.appendChild(dialog);
    }
    dialog.innerHTML = `
      <div style="padding:18px 18px 16px; display:flex; flex-direction:column; gap:12px;">
        <strong style="font-size:16px; color:var(--amy-text, #f3f7fc);">${escapeHtml(title)}</strong>
        <p style="margin:0; font-size:13.5px; line-height:1.5; color:var(--amy-text-muted, #9eb0c7);">${escapeHtml(message)}</p>
        <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:4px;">
          <button type="button" data-confirm-cancel style="padding:9px 14px; border-radius:12px; border:1px solid var(--amy-border, rgba(148,163,184,0.25)); background:var(--amy-surface-soft, rgba(255,255,255,0.06)); color:var(--amy-text, #f3f7fc); font-weight:700; cursor:pointer;">Batal</button>
          <button type="button" data-confirm-ok style="padding:9px 14px; border-radius:12px; border:0; background:${danger ? "#e05252" : "var(--amy-accent, #69b7ff)"}; color:${danger ? "#ffffff" : "#07111d"}; font-weight:800; cursor:pointer;">${escapeHtml(confirmLabel)}</button>
        </div>
      </div>
    `;
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      try { if (dialog.open) dialog.close(); } catch (_) { dialog.removeAttribute("open"); }
      resolve(val);
    };
    dialog.querySelector("[data-confirm-cancel]")?.addEventListener("click", () => finish(false));
    dialog.querySelector("[data-confirm-ok]")?.addEventListener("click", () => finish(true));
    dialog.oncancel = (e) => { e.preventDefault(); finish(false); };
    dialog.onclick = (e) => { if (e.target === dialog) finish(false); };
    if (typeof dialog.showModal === "function") {
      try { dialog.showModal(); } catch (_) { dialog.setAttribute("open", ""); }
    } else {
      dialog.setAttribute("open", "");
    }
  });
}

function openJournalPinDialog({ title = "PIN Jurnal", placeholder = "Minimal 4 angka", submitLabel = "Simpan" } = {}) {
  return new Promise((resolve) => {
    let dialog = document.getElementById("journalInlinePinDialog");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "journalInlinePinDialog";
      Object.assign(dialog.style, {
        width: "min(92vw, 350px)",
        padding: "0",
        borderRadius: "18px",
        border: "1px solid var(--amy-border-strong, rgba(168,198,232,0.24))",
        background: "var(--amy-surface-strong, #111b2a)",
        color: "var(--amy-text, #f3f7fc)",
        boxShadow: "0 20px 56px rgba(0,0,0,0.45)"
      });
      document.body.appendChild(dialog);
    }
    dialog.innerHTML = `
      <form method="dialog" style="padding:18px 18px 16px; display:flex; flex-direction:column; gap:12px;">
        <strong style="font-size:16px; color:var(--amy-text, #f3f7fc);">${escapeHtml(title)}</strong>
        <input type="password" inputmode="numeric" autocomplete="one-time-code" data-pin-input placeholder="${escapeHtml(placeholder)}" style="width:100%; box-sizing:border-box; padding:11px 12px; border-radius:12px; border:1px solid var(--amy-border, rgba(148,163,184,0.28)); background:var(--amy-surface-soft, rgba(255,255,255,0.06)); color:var(--amy-text, #f3f7fc); font-size:15px;">
        <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:4px;">
          <button type="button" data-pin-cancel style="padding:9px 14px; border-radius:12px; border:1px solid var(--amy-border, rgba(148,163,184,0.25)); background:var(--amy-surface-soft, rgba(255,255,255,0.06)); color:var(--amy-text, #f3f7fc); font-weight:700; cursor:pointer;">Batal</button>
          <button type="submit" style="padding:9px 14px; border-radius:12px; border:0; background:var(--amy-accent, #69b7ff); color:#07111d; font-weight:800; cursor:pointer;">${escapeHtml(submitLabel)}</button>
        </div>
      </form>
    `;
    const form = dialog.querySelector("form");
    const input = dialog.querySelector("[data-pin-input]");
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      try { if (dialog.open) dialog.close(); } catch (_) { dialog.removeAttribute("open"); }
      resolve(val);
    };
    dialog.querySelector("[data-pin-cancel]")?.addEventListener("click", () => finish(null));
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      finish(String(input?.value || "").trim());
    });
    dialog.oncancel = (e) => { e.preventDefault(); finish(null); };
    dialog.onclick = (e) => { if (e.target === dialog) finish(null); };
    if (typeof dialog.showModal === "function") {
      try { dialog.showModal(); } catch (_) { dialog.setAttribute("open", ""); }
    } else {
      dialog.setAttribute("open", "");
    }
    setTimeout(() => input?.focus(), 30);
  });
}

function initBackGuard() {
  try {
    if (!history.state?.tlm) history.replaceState({ tlm: true, view: state.view }, "", location.href);
    history.pushState({ tlm: true, guard: true, view: state.view }, "", location.href);
    window.addEventListener("popstate", handleAppBack);
  } catch {}
}

function handleAppBack() {
  if (closeTopLayerForBack()) {
    pushBackGuard();
    return;
  }
  if (window.__amyfxPageBackHandler?.()) {
    pushBackGuard();
    return;
  }
  window.location.assign('/index.html');
}

function pushBackGuard() {
  try {
    history.pushState({ tlm: true, guard: true, view: state.view }, "", location.href);
  } catch {}
}

function closeTopLayerForBack() {
  if (dom.fullscreenDialog?.open) { closeFullscreenViewer(); return true; }
  if (dom.dialog?.open) { closeForm(); return true; }
  if (dom.documentDialog?.open) { closeDocumentDialog(); return true; }
  if (dom.aiChatPopup && !dom.aiChatPopup.hidden) { closeAiChatPopup(); return true; }
  if (document.querySelector(".filter-menu:not([hidden])")) { closeOpenFilterMenus(); return true; }
  if (document.querySelector(".card-menu:not([hidden])")) { closeOpenCardMenus(); return true; }
  return false;
}

function parseLegacyArrayStorage(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function loadMetadataArray(recordId, legacyKey) {
  try {
    const record = await getMetadataRecord(recordId);
    if (Array.isArray(record?.value)) return record.value;
  } catch (error) {
    console.warn(`Metadata ${recordId} belum bisa dibaca dari IndexedDB.`, error);
  }

  const legacy = parseLegacyArrayStorage(legacyKey);
  if (!legacy.length) return legacy;

  try {
    await putMetadataRecord({ id: recordId, value: legacy, updatedAt: new Date().toISOString() });
    localStorage.removeItem(legacyKey);
  } catch (error) {
    console.warn(`Migrasi metadata ${recordId} ke IndexedDB belum berhasil.`, error);
  }
  return legacy;
}

async function saveMetadataArray(recordId, legacyKey, value, options = {}) {
  try {
    await putMetadataRecord({ id: recordId, value, updatedAt: new Date().toISOString() });
    try { localStorage.removeItem(legacyKey); } catch {}
    return true;
  } catch (error) {
    console.error(`Penyimpanan metadata ${recordId} gagal.`, error);
    if (options.throwOnError) throw error;
    window.showToast?.("Penyimpanan lokal penuh atau tidak tersedia.");
    return false;
  }
}

function loadItems() {
  return loadMetadataArray(ITEMS_META_RECORD, STORAGE_KEY);
}

async function saveItems(items = state.items, options = {}) {
  const cleaned = items.map(cleanItemForStorage);
  const saved = await saveMetadataArray(ITEMS_META_RECORD, STORAGE_KEY, cleaned, options);
  invalidateRenderCache();
  refreshInsightCache();
  return saved;
}

function cleanItemForStorage(item) {
  const {
    data,
    file,
    blob,
    objectUrl,
    textPreview,
    mediaData,
    documentText,
    ...metadata
  } = item;
  return metadata;
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    state.category = saved.category || "Semua";
    state.status = saved.status || "Semua";
    state.fileType = saved.fileType || "Semua";
    state.mediaType = saved.mediaType || "Semua";
    state.query = saved.query || "";
    state.collectionFilter = saved.collectionFilter || "";
    state.sort = saved.sort || "pinned-newest";
    state.showArchived = Boolean(saved.showArchived);
    state.view = "journal";
    if (dom.searchInput) dom.searchInput.value = state.query;
    if (dom.collectionFilterInput) dom.collectionFilterInput.value = state.collectionFilter;
    if (dom.sortSelect) dom.sortSelect.value = state.sort;
    if (dom.showArchivedInput) dom.showArchivedInput.checked = state.showArchived;
    setView(state.view, false);
  } catch {
    setView("journal", false);
  }
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({
    category: state.category,
    status: state.status,
    fileType: state.fileType,
    mediaType: state.mediaType,
    query: state.query,
    collectionFilter: state.collectionFilter,
    sort: state.sort,
    showArchived: state.showArchived,
    view: state.view
  }));
}

function fillSelect(select, options) {
  select.innerHTML = "";
  options.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}

function renderPills() {
  renderPillSet(dom.categoryPills, ["Semua", ...categories], state.category, (value) => {
    state.category = value;
    resetGridLimits();
    saveSettings();
    renderPills();
    render();
  });

  renderPillSet(dom.statusPills, ["Semua", ...statuses], state.status, (value) => {
    state.status = value;
    resetGridLimits();
    saveSettings();
    renderPills();
    render();
  });

  renderPillSet(dom.typePills, fileTypes, state.fileType, (value) => {
    state.fileType = value;
    resetGridLimits();
    saveSettings();
    renderPills();
    render();
  });

  renderPillSet(dom.mediaTypePills, fileTypes.filter((value) => value !== "Kode"), state.mediaType, (value) => {
    state.mediaType = value;
    resetGridLimits();
    saveSettings();
    renderPills();
    render();
  });
}

function renderPillSet(container, values, activeValue, onPick) {
  if (!container) return;
  container.replaceChildren();
  container.classList.add("filter-dropdown-row");

  const wrap = document.createElement("div");
  wrap.className = "filter-dropdown";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "filter-toggle-button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML = `<span>${escapeHtml(activeValue || "Semua")}</span><i aria-hidden="true"></i>`;

  const menu = document.createElement("div");
  menu.className = "filter-menu";
  menu.hidden = true;

  values.forEach((value) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `pill-button${value === activeValue ? " is-active" : ""}`;
    button.textContent = value;
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", String(value === activeValue));
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      onPick(value);
      closeOpenFilterMenus();
    });
    menu.append(button);
  });

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const willOpen = menu.hidden;
    closeOpenFilterMenus(menu);
    menu.hidden = !willOpen;
    toggle.setAttribute("aria-expanded", String(willOpen));
  });

  wrap.append(toggle, menu);
  container.append(wrap);
}

function closeOpenFilterMenus(except = null) {
  document.querySelectorAll(".filter-menu:not([hidden])").forEach((menu) => {
    if (menu === except) return;
    menu.hidden = true;
    menu.parentElement?.querySelector(".filter-toggle-button")?.setAttribute("aria-expanded", "false");
  });
}

const GRID_BATCH_SIZE = 12;

function invalidateRenderCache(resetLimits = false) {
  state.itemsVersion += 1;
  state.filterCache = { key: "", items: null };
  if (resetLimits) resetGridLimits();
}

function resetGridLimits() {
  state.gridLimits = {};
}

function getGridKey(container) {
  return container?.id || "grid";
}

function switchPerformaSubtab(tab) {
  const isHabits = tab === 'habits';
  const habitsBtn = document.getElementById('subtabHabitsBtn');
  const statsBtn = document.getElementById('subtabStatsBtn');
  const subpaneHabits = document.getElementById('subpaneHabits');
  const subpaneStats = document.getElementById('subpaneStats');

  if (habitsBtn) {
    habitsBtn.classList.toggle('is-active', isHabits);
    habitsBtn.setAttribute('aria-selected', isHabits ? 'true' : 'false');
  }
  if (statsBtn) {
    statsBtn.classList.toggle('is-active', !isHabits);
    statsBtn.setAttribute('aria-selected', !isHabits ? 'true' : 'false');
  }
  if (subpaneHabits) subpaneHabits.hidden = !isHabits;
  if (subpaneStats) subpaneStats.hidden = isHabits;

  if (!isHabits) {
    renderStatistics(getFilteredItems(state.items));
    renderDashboard(state.items);
  } else {
    renderJournalHabits();
  }
}

const journalViewHistory = [];

function setView(view, shouldRender = true, skipHistory = false) {
  const nextView = JournalUI.hasView(view) ? view : "journal";
  JournalUI.switchPage(state.view, nextView);
  if (!skipHistory && state.view && state.view !== nextView) {
    journalViewHistory.push(state.view);
    if (journalViewHistory.length > 20) journalViewHistory.shift();
  }
  state.view = nextView;
  Object.entries(dom.views).forEach(([key, section]) => {
    if (!section) return;
    const isActive = key === state.view;
    section.hidden = !isActive;
    section.classList.toggle("is-active", isActive);
  });
  dom.navButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === state.view);
  });
  saveSettings();
  if (shouldRender) scheduleRender();
  if (state.view === "habits") {
    renderJournalHabits();
  } else if (state.view === "statistics") {
    renderStatistics(getFilteredItems(state.items));
  }
}

if (typeof window !== "undefined") {
  window.__amyfxPageBackHandler = function () {
    const openDialog = JournalUI.topDialog();
    if (openDialog?.id === "jdSheet") return JournalUI.back();
    if (openDialog === dom.journalSheetDialog && openDialog?.open) { closeJournalEditor(); return true; }
    if (openDialog?.id === "mt5ScanDialog") { document.getElementById("closeMt5ScanBtn")?.click(); if (openDialog.open) openDialog.close(); return true; }
    if (openDialog?.id === "fullscreenDialog") { closeFullscreenViewer(); return true; }
    if (openDialog) {
      try {
        if (typeof openDialog.close === "function") openDialog.close();
        else openDialog.removeAttribute("open");
        return true;
      } catch (_) {}
    }
    const fsModal = document.getElementById("fullscreenModal");
    if (fsModal && !fsModal.hidden) {
      const backBtn = document.getElementById("fullscreenBackBtn");
      if (backBtn) backBtn.click();
      else fsModal.hidden = true;
      return true;
    }
    if (JournalUI.closeInline()) return true;
    if (journalViewHistory.length > 0) {
      const prev = journalViewHistory.pop();
      if (prev && prev !== state.view) {
        setView(prev, true, true);
        return true;
      }
    }
    if (state.view && state.view !== "journal") {
      setView("journal", true, true);
      return true;
    }
    return false;
  };
}

/* ========================================================
   RUTINITAS TRADING HARIAN — ALUR DISIPLIN PERSONAL
   ======================================================== */
const DEFAULT_JOURNAL_HABITS = [
  {
    id: 'h1',
    title: 'Aktivitas Pagi & Kesiapan Diri',
    desc: 'Mandi, sarapan, beberes, memasak, dan aktivitas kerja pagi agar fokus dan tenang.',
    target: 'Pagi Hari',
    streak: 0
  },
  {
    id: 'h2',
    title: 'Cek Harga MT5 & Mapping TradingView',
    desc: 'Buka MT5 cek pergerakan harga, buka TradingView: tandai PDH, PDL, dan gambar area POI.',
    target: 'Pra-Market',
    streak: 0
  },
  {
    id: 'h3',
    title: 'Jendela Entry Pagi (Disiplin Waktu)',
    desc: 'Dilarang keras entry 06:00–07:00 WIB. Entry HANYA jam 07:00–11:00 WIB jika setup valid.',
    target: '07:00 - 11:00 WIB',
    streak: 0
  },
  {
    id: 'h4',
    title: 'Istirahat & Tidur Siang',
    desc: 'Jeda market, tidur/istirahat sejenak untuk reset fokus emosi dan cegah overtrading.',
    target: 'Siang Hari',
    streak: 0
  },
  {
    id: 'h5',
    title: 'Analisa Sesi London & Eksekusi',
    desc: 'Jam 12:00/13:00 buka MT5 & TV: tandai Asia High/Low & POI. Entry hanya jika break/sweep terkonfirmasi PDH/PDL.',
    target: '12:00 - 13:00 WIB',
    streak: 0
  },
  {
    id: 'h6',
    title: 'Disiplin Cut-Off Sore (Off Trade)',
    desc: 'Tepat jam 16:00 WIB stop trading/off trade. Ambil jeda santai menunggu sesi New York.',
    target: '16:00 WIB Stop',
    streak: 0
  },
  {
    id: 'h7',
    title: 'Fokus Sesi New York & Istirahat Malam',
    desc: 'Fokus setup A+ jam 20:30–22:00 WIB. Setelah selesai, rekap singkat lalu istirahat tidur.',
    target: '20:30 - 22:00 WIB',
    streak: 0
  }
];

let jHabitsCurrentDate = new Date();

function getStoredJournalHabits() {
  try {
    const stored = JSON.parse(localStorage.getItem('amy_habits_v2') || 'null');
    if (stored && (!stored[0] || !stored[0].desc || stored.length !== DEFAULT_JOURNAL_HABITS.length || stored[0].title.includes('Morning Meditation') || stored[0].title.includes('Minum 2L'))) {
      localStorage.setItem('amy_habits_v2', JSON.stringify(DEFAULT_JOURNAL_HABITS));
      return DEFAULT_JOURNAL_HABITS;
    }
    return stored || DEFAULT_JOURNAL_HABITS;
  } catch (_) {
    return DEFAULT_JOURNAL_HABITS;
  }
}

function getStoredCompletedHabits() {
  try {
    return JSON.parse(localStorage.getItem('amy_completed_dates_v2') || '{}');
  } catch (_) {
    return {};
  }
}

function formatJDate(d) {
  return d.toISOString().split('T')[0];
}

function getDisciplineStartDate() {
  let saved = localStorage.getItem('amy_discipline_start_date');
  if (!saved) {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    saved = formatJDate(monday);
    localStorage.setItem('amy_discipline_start_date', saved);
  }
  return saved;
}

function getEffectiveDisciplineStartDate() {
  let startDate = getDisciplineStartDate();
  const completedMap = getStoredCompletedHabits();
  const completedDates = Object.keys(completedMap).filter(k => (completedMap[k] || []).length > 0);
  const journalDates = (state?.journals || []).map(j => j.date).filter(Boolean);
  const allRecordedDates = [...completedDates, ...journalDates].sort();
  if (allRecordedDates.length > 0 && allRecordedDates[0] < startDate) {
    startDate = allRecordedDates[0];
    localStorage.setItem('amy_discipline_start_date', startDate);
  }
  return startDate;
}

function renderJournalHabits() {
  const monthLabel = document.getElementById('jHabitMonthLabel');
  const dayLabel = document.getElementById('jHabitDayLabel');
  const heatmapGrid = document.getElementById('jHabitHeatmapGrid');
  const weekStrip = document.getElementById('jHabitWeekStrip');
  const cardsList = document.getElementById('jHabitsCardsList');
  const progressBadge = document.getElementById('jHabitProgressText');
  const streakText = document.getElementById('jHabitStreakText');
  const penaltyPill = document.getElementById('jHabitPenalty');
  const penaltyText = document.getElementById('jHabitPenaltyText');
  const penaltyBanner = document.getElementById('jHabitPenaltyBanner');
  const ringEl = document.getElementById('jHabitProgressRing');
  const ringPctEl = document.getElementById('jHabitProgressPct');
  const ringFracEl = document.getElementById('jHabitProgressFraction');

  if (!monthLabel || !cardsList) return;

  const monthYear = jHabitsCurrentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }).toUpperCase();
  const dayDate = jHabitsCurrentDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
  monthLabel.textContent = monthYear;
  if (dayLabel) dayLabel.textContent = dayDate;

  const habits = getStoredJournalHabits();
  const completedMap = getStoredCompletedHabits();
  const curDateStr = formatJDate(jHabitsCurrentDate);
  JournalUI.compliance(curDateStr);
  const curCompleted = completedMap[curDateStr] || [];

  const today = new Date();
  const todayStr = formatJDate(today);
  const effectiveStartDate = getEffectiveDisciplineStartDate();
  let penaltyCount = 0;

  // Evaluate day discipline status helper (shared by 7-day strip and 35-day audit matrix)
  const evaluateDayStatus = (d) => {
    const dStr = formatJDate(d);
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isPast = dStr < todayStr;
    const isToday = dStr === todayStr;

    const dayCompleted = completedMap[dStr] || [];
    const hasJournal = Array.isArray(state?.journals) && state.journals.some(j => j.date === dStr);
    const isFilled = dayCompleted.length > 0 || hasJournal;
    const ratio = (dayCompleted.length > 0 && habits.length > 0) ? (dayCompleted.length / habits.length) : 0;

    let lvl = 'lvl-0';
    let stateKey = 'neutral';
    let tileTitle = `${dStr}: Belum diisi`;

    if (isWeekend) {
      lvl = 'lvl-0 is-weekend';
      stateKey = 'weekend';
      tileTitle = `${dStr}: Akhir Pekan (Market Tutup)`;
    } else if (isFilled) {
      if (ratio >= 0.85) lvl = 'lvl-4';
      else if (ratio >= 0.6) lvl = 'lvl-3';
      else if (ratio >= 0.4) lvl = 'lvl-2';
      else lvl = 'lvl-1';
      stateKey = ratio >= 0.85 ? 'done' : 'partial';
      tileTitle = `${dStr}: Disiplin (${Math.round(ratio * 100)}% checklist${hasJournal ? ', Jurnal ada' : ''})`;
    } else if (isPast && dStr >= effectiveStartDate) {
      lvl = 'lvl-penalty';
      stateKey = 'penalty';
      tileTitle = `${dStr}: PENALTI (Hari trading terlewat)`;
    } else if (isToday) {
      lvl = 'lvl-0';
      stateKey = 'today';
      tileTitle = `${dStr}: Hari Ini`;
    }

    return { dStr, isWeekend, isPast, isToday, ratio, lvl, stateKey, tileTitle };
  };

  // Render 35-day Heatmap Matrix inside collapsible audit disclosure
  if (heatmapGrid) {
    heatmapGrid.innerHTML = '';
    for (let i = 34; i >= 0; i--) {
      const d = new Date(jHabitsCurrentDate);
      d.setDate(d.getDate() - i);
      const info = evaluateDayStatus(d);
      if (info.stateKey === 'penalty') penaltyCount++;

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `j-heatmap-tile ${info.lvl} ${info.dStr === curDateStr ? 'is-active-day' : ''}`;
      tile.title = info.tileTitle;
      tile.onclick = () => {
        jHabitsCurrentDate = new Date(d);
        renderJournalHabits();
      };
      heatmapGrid.appendChild(tile);
    }
  }

  // Render 7-Day Compliance Strip (ending on today if active date is within last 7 days, else anchored on active date)
  if (weekStrip) {
    weekStrip.innerHTML = '';
    const dayAbbr = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
    const diffFromToday = Math.round((new Date(todayStr) - new Date(curDateStr)) / 86400000);
    const anchorDate = (diffFromToday >= 0 && diffFromToday <= 6) ? new Date(today) : new Date(jHabitsCurrentDate);

    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(anchorDate);
      d.setDate(anchorDate.getDate() - offset);
      const info = evaluateDayStatus(d);
      const isActive = info.dStr === curDateStr;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jl-week-day is-${info.stateKey} ${isActive ? 'is-active' : ''}`.trim();
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.title = info.tileTitle;
      btn.innerHTML = `
        <span class="jl-week-abbr">${dayAbbr[d.getDay()]}</span>
        <strong class="jl-week-num jp-tabular">${d.getDate()}</strong>
        <span class="jl-week-dot" aria-hidden="true"></span>
      `;
      btn.onclick = () => {
        jHabitsCurrentDate = new Date(d);
        renderJournalHabits();
      };
      weekStrip.appendChild(btn);
    }
  }

  // Update Penalty Indicator
  if (penaltyText) {
    penaltyText.textContent = `${penaltyCount} Penalti`;
  }
  if (penaltyPill) {
    penaltyPill.classList.toggle('has-penalty', penaltyCount > 0);
    penaltyPill.classList.toggle('zero', penaltyCount === 0);
  }

  const matrixMeta = document.getElementById('jHabitMatrixSummaryMeta');
  if (matrixMeta) {
    matrixMeta.textContent = penaltyCount > 0 ? `${penaltyCount} hari terlewat` : 'Bebas penalti';
  }

  // Banner Peringatan Penalti jika melihat tanggal hari trading yang terlewat
  if (penaltyBanner) {
    const curDayOfWeek = jHabitsCurrentDate.getDay();
    const isCurTradingDay = curDayOfWeek >= 1 && curDayOfWeek <= 5;
    const isCurPast = curDateStr < todayStr;
    const curHasJournal = Array.isArray(state?.journals) && state.journals.some(j => j.date === curDateStr);
    const isCurMissed = isCurTradingDay && isCurPast && curDateStr >= effectiveStartDate && curCompleted.length === 0 && !curHasJournal;

    if (isCurMissed) {
      penaltyBanner.style.display = 'flex';
      penaltyBanner.innerHTML = `
        <div>
          <strong>Hari trading terlewat (${dayDate})</strong> — Belum ada jurnal atau checklist tercatat. Centang rutinitas di bawah untuk memulihkan catatan hari ini.
        </div>
      `;
    } else {
      penaltyBanner.style.display = 'none';
      penaltyBanner.innerHTML = '';
    }
  }

  // Subtitle matriks disiplin dengan tautan reset
  const matrixSubtitle = document.getElementById('jHabitMatrixSubtitle');
  if (matrixSubtitle) {
    matrixSubtitle.innerHTML = `Pelacakan aktif sejak <strong>${effectiveStartDate}</strong> · <button type="button" id="jHabitStartTodayBtn" class="jl-inline-link">Mulai dari Hari Ini</button>`;
    const startTodayBtn = document.getElementById('jHabitStartTodayBtn');
    if (startTodayBtn) {
      startTodayBtn.onclick = (e) => {
        e.preventDefault();
        localStorage.setItem('amy_discipline_start_date', todayStr);
        renderJournalHabits();
      };
    }
  }

  // Render Hairline Checklist Rows (Zero Stacked Boxes)
  cardsList.innerHTML = '';
  let doneCount = 0;

  habits.forEach(h => {
    const isDone = curCompleted.includes(h.id);
    if (isDone) doneCount++;

    // Hitung streak individual per habit (Senin–Jumat, abaikan weekend)
    let habitStreak = 0;
    for (let s = 0; s < 60; s++) {
      const cd = new Date(today);
      cd.setDate(cd.getDate() - s);
      const dow = cd.getDay();
      if (dow === 0 || dow === 6) continue;
      const ds = formatJDate(cd);
      const listDone = completedMap[ds] || [];
      if (listDone.includes(h.id)) {
        habitStreak++;
      } else {
        if (s === 0) continue;
        break;
      }
    }

    const row = document.createElement('button');
    row.type = 'button';
    row.className = `jl-habit-row ${isDone ? 'is-done' : ''}`;
    row.setAttribute('aria-pressed', isDone ? 'true' : 'false');
    row.innerHTML = `
      <span class="jl-habit-check" aria-hidden="true">
        ${isDone ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
      </span>
      <span class="jl-habit-copy">
        <strong class="jl-habit-title">${escapeHtml(h.title)}</strong>
        <span class="jl-habit-sub">${escapeHtml([h.target, h.desc].filter(Boolean).join(' · '))}</span>
      </span>
      <span class="jl-habit-streak jp-tabular">${habitStreak > 0 ? `${habitStreak}H` : '—'}</span>
    `;

    row.onclick = () => toggleJournalHabit(h.id);
    cardsList.appendChild(row);
  });

  // Update Daily Progress Ring & Counters
  const totalHabits = habits.length;
  const pct = totalHabits > 0 ? Math.round((doneCount / totalHabits) * 100) : 0;
  if (ringEl) {
    const circumference = 2 * Math.PI * 36;
    const offset = circumference - (pct / 100) * circumference;
    ringEl.style.strokeDasharray = circumference.toFixed(2);
    ringEl.style.strokeDashoffset = offset.toFixed(2);
    ringEl.classList.toggle('is-complete', pct === 100 && totalHabits > 0);
  }
  if (ringPctEl) ringPctEl.textContent = `${pct}%`;
  if (ringFracEl) ringFracEl.textContent = `${doneCount}/${totalHabits}`;

  if (progressBadge) {
    progressBadge.textContent = `${doneCount} / ${totalHabits} Selesai`;
    progressBadge.classList.toggle('is-complete', doneCount === totalHabits && totalHabits > 0);
  }

  // Hitung streak riil keseluruhan dari completedMap (Senin–Jumat)
  let realStreak = 0;
  for (let i = 0; i < 90; i++) {
    const checkD = new Date(today);
    checkD.setDate(checkD.getDate() - i);
    const dayOfWeek = checkD.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    const ds = formatJDate(checkD);
    const dayDone = completedMap[ds] || [];
    if (dayDone.length > 0) {
      realStreak++;
    } else {
      if (i === 0) continue;
      break;
    }
  }

  if (streakText) streakText.textContent = `Streak: ${realStreak} Hari`;

  const kpiStreak = document.getElementById('kpiHabitStreak');
  const kpiDone = document.getElementById('kpiHabitDone');
  const kpiConsistency = document.getElementById('kpiHabitConsistency');
  const kpiRisk = document.getElementById('kpiHabitRisk');

  if (kpiStreak) kpiStreak.textContent = `${realStreak} Hari`;
  if (kpiDone) kpiDone.textContent = `${doneCount} / ${totalHabits} Selesai`;

  if (kpiConsistency) {
    let tradingDaysCount = 0;
    let habitsDoneCount35D = 0;
    for (let i = 0; i < 60; i++) {
      const checkD = new Date(today);
      checkD.setDate(checkD.getDate() - i);
      const dayOfWeek = checkD.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;
      tradingDaysCount++;
      const ds = formatJDate(checkD);
      const dayDone = completedMap[ds] || [];
      habitsDoneCount35D += dayDone.length;
      if (tradingDaysCount >= 35) break;
    }
    const maxPossible = tradingDaysCount * totalHabits;
    const consistencyPct = maxPossible > 0 ? Math.round((habitsDoneCount35D / maxPossible) * 100) : 0;
    kpiConsistency.textContent = `${consistencyPct}%`;
  }

  if (kpiRisk) {
    const savedRisk = localStorage.getItem('amy_default_risk') || '1.5';
    kpiRisk.textContent = `${savedRisk}%`;
  }
}

function toggleJournalHabit(id) {
  const curDateStr = formatJDate(jHabitsCurrentDate);
  const completedMap = getStoredCompletedHabits();
  let list = completedMap[curDateStr] ? [...completedMap[curDateStr]] : [];

  if (list.includes(id)) {
    list = list.filter(x => x !== id);
  } else {
    list.push(id);
  }

  completedMap[curDateStr] = list;
  localStorage.setItem('amy_completed_dates_v2', JSON.stringify(completedMap));
  renderJournalHabits();
}

function initJournalHabitsListeners() {
  const prevBtn = document.getElementById('jHabitPrevDay');
  const nextBtn = document.getElementById('jHabitNextDay');
  const todayBtn = document.getElementById('jHabitTodayBtn');
  const addBtn = document.getElementById('journalNewHabitBtn');
  const dialog = document.getElementById('jHabitDialog');
  const closeBtn = document.getElementById('closeJHabitDialogBtn');
  const cancelBtn = document.getElementById('cancelJHabitBtn');
  const form = document.getElementById('jHabitForm');

  prevBtn?.addEventListener('click', () => {
    jHabitsCurrentDate.setDate(jHabitsCurrentDate.getDate() - 1);
    renderJournalHabits();
  });
  nextBtn?.addEventListener('click', () => {
    jHabitsCurrentDate.setDate(jHabitsCurrentDate.getDate() + 1);
    renderJournalHabits();
  });
  todayBtn?.addEventListener('click', () => {
    jHabitsCurrentDate = new Date();
    renderJournalHabits();
  });

  addBtn?.addEventListener('click', () => {
    dialog?.showModal ? dialog.showModal() : dialog?.setAttribute('open', '');
  });
  closeBtn?.addEventListener('click', () => {
    dialog?.close ? dialog.close() : dialog?.removeAttribute('open');
  });
  cancelBtn?.addEventListener('click', () => {
    dialog?.close ? dialog.close() : dialog?.removeAttribute('open');
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const titleInput = document.getElementById('jNewHabitTitle');
    const targetInput = document.getElementById('jNewHabitTarget');
    const title = titleInput?.value.trim();
    const target = targetInput?.value.trim() || '15 Mins';
    if (!title) return;

    const habits = getStoredJournalHabits();
    habits.push({ id: 'h_' + Date.now(), title, target, streak: 1 });
    localStorage.setItem('amy_habits_v2', JSON.stringify(habits));

    if (titleInput) titleInput.value = '';
    dialog?.close ? dialog.close() : dialog?.removeAttribute('open');
    renderJournalHabits();
  });

  // Lot Calculator listeners (persists default balance & risk + updates collapsible summary)
  function updateJCalc(persist = false) {
    const balEl = document.getElementById('jCalcBal');
    const riskEl = document.getElementById('jCalcRisk');
    const slEl = document.getElementById('jCalcSL');
    const bal = parseFloat(balEl?.value) || 5000;
    const risk = parseFloat(riskEl?.value) || 1.5;
    const sl = parseFloat(slEl?.value) || 8;
    const res = document.getElementById('jCalcLotResult');
    const summaryMeta = document.getElementById('jCalcSummaryMeta');
    const riskAmt = (bal * risk) / 100;
    const lot = sl > 0 ? Math.max(0.01, Number((riskAmt / (sl * 100)).toFixed(2))) : 0.01;
    const lotLabel = `${lot.toFixed(2)} Lot`;
    if (res) res.textContent = lotLabel;
    if (summaryMeta) summaryMeta.textContent = `Risiko ${risk}% · ${lotLabel}`;
    if (persist) {
      if (bal > 0) localStorage.setItem('amy_default_balance', String(bal));
      if (risk > 0) localStorage.setItem('amy_default_risk', String(risk));
    }
  }

  const savedBal = localStorage.getItem('amy_default_balance');
  const savedRisk = localStorage.getItem('amy_default_risk');
  const balInput = document.getElementById('jCalcBal');
  const riskInput = document.getElementById('jCalcRisk');
  if (balInput && savedBal) balInput.value = savedBal;
  if (riskInput && savedRisk) riskInput.value = savedRisk;

  balInput?.addEventListener('input', () => updateJCalc(true));
  riskInput?.addEventListener('input', () => updateJCalc(true));
  document.getElementById('jCalcSL')?.addEventListener('input', () => updateJCalc(false));
  updateJCalc(false);

  const subtabHabitsBtn = document.getElementById('subtabHabitsBtn');
  const subtabStatsBtn = document.getElementById('subtabStatsBtn');
  subtabHabitsBtn?.addEventListener('click', () => switchPerformaSubtab('habits'));
  subtabStatsBtn?.addEventListener('click', () => switchPerformaSubtab('stats'));

  document.getElementById('exportAllBtnHabits')?.addEventListener('click', () => {
    dom.exportAllBtn?.click();
  });
  document.getElementById('importBackupInputHabits')?.addEventListener('change', (e) => {
    if (dom.importBackupInput && e.target.files?.length) {
      dom.importBackupInput.files = e.target.files;
      dom.importBackupInput.dispatchEvent(new Event('change'));
    }
  });
  document.getElementById('setPinBtnHabits')?.addEventListener('click', () => {
    dom.setPinBtn?.click();
  });
  document.getElementById('clearPinBtnHabits')?.addEventListener('click', () => {
    dom.clearPinBtn?.click();
  });
}

let renderFrameId = 0;
function scheduleRender() {
  if (renderFrameId) cancelAnimationFrame(renderFrameId);
  renderFrameId = requestAnimationFrame(() => {
    renderFrameId = 0;
    render();
  });
}

function render() {
  revokeRenderedObjectUrls();
  const data = getRenderData();
  updateRenderCounters(data);
  renderActiveView(data);
  syncSelectControls();
  publishAmyFxJournalState();
}

function getRenderData() {
  const allMatches = getFilteredItems(state.items);
  const codeItems = allMatches.filter((item) => item.type === "Kode Indikator" || item.category === "Indikator");
  const mediaItems = allMatches
    .filter((item) => isMediaItem(item) || isDocumentItem(item))
    .filter((item) => state.mediaType === "Semua" || getItemFileType(item) === state.mediaType || (state.mediaType === "Dokumen" && isDocumentItem(item)));
  return { allMatches, codeItems, mediaItems };
}

function updateRenderCounters({ allMatches, codeItems, mediaItems }) {
  if (dom.libraryCount) dom.libraryCount.textContent = makeCount(allMatches.length);
  if (dom.codeCount) dom.codeCount.textContent = makeCount(codeItems.length);
  if (dom.mediaCount) dom.mediaCount.textContent = makeCount(mediaItems.length);
  if (dom.journalCount) dom.journalCount.textContent = `${state.journals.length} trade`;
}

function renderActiveView({ allMatches, mediaItems }) {
  switch (state.view) {
    case "library":
      renderGrid(dom.libraryGrid, allMatches);
      dom.libraryEmpty.hidden = allMatches.length > 0;
      break;
    case "media":
      renderGrid(dom.mediaGrid, mediaItems);
      dom.mediaEmpty.hidden = mediaItems.length > 0;
      break;
    case "statistics":
      renderStatistics(allMatches);
      break;
    case "habits":
      renderJournalHabits();
      break;
    case "notes":
      renderNotes();
      break;
    case "journal":
    default:
      renderJournals();
      break;
  }
}

function getFilteredItems(items) {
  const canCache = items === state.items;
  const cacheKey = canCache ? [
    state.itemsVersion,
    state.category,
    state.status,
    state.fileType,
    state.collectionFilter,
    state.query,
    state.sort,
    state.showArchived
  ].join("|") : "";

  if (canCache && state.filterCache.key === cacheKey && Array.isArray(state.filterCache.items)) {
    return state.filterCache.items;
  }

  const query = state.query.toLowerCase();
  const collectionQuery = state.collectionFilter.toLowerCase();
  const result = [...items]
    .filter((item) => state.showArchived || !item.archived)
    .filter((item) => state.category === "Semua" || item.category === state.category)
    .filter((item) => state.status === "Semua" || item.status === state.status)
    .filter((item) => state.fileType === "Semua" || getItemFileType(item) === state.fileType || (state.fileType === "Dokumen" && isDocumentItem(item)))
    .filter((item) => !collectionQuery || String(item.collection || "").toLowerCase().includes(collectionQuery))
    .filter((item) => {
      if (!query) return true;
      return [
        item.title,
        item.type,
        item.category,
        item.status,
        item.collection,
        item.notes,
        item.code,
        item.mediaName,
        item.mediaUrl,
        item.mediaType,
        item.documentType,
        item.mediaSize,
        item.uploadedAt,
        item.documentText,
        ...(item.tags || []),
        ...(item.checklist || []).map((entry) => entry.text)
      ].some((part) => String(part || "").toLowerCase().includes(query));
    })
    .sort(compareItems);

  if (canCache) state.filterCache = { key: cacheKey, items: result };
  return result;
}

function compareItems(a, b) {
  if (state.sort === "pinned-newest") {
    if (Boolean(a.favorite) !== Boolean(b.favorite)) return a.favorite ? -1 : 1;
    return dateValue(b.updatedAt || b.createdAt) - dateValue(a.updatedAt || a.createdAt);
  }
  if (state.sort === "newest") return dateValue(b.updatedAt || b.createdAt) - dateValue(a.updatedAt || a.createdAt);
  if (state.sort === "oldest") return dateValue(a.updatedAt || a.createdAt) - dateValue(b.updatedAt || b.createdAt);
  if (state.sort === "title-asc") return String(a.title || "").localeCompare(String(b.title || ""), "id");
  if (state.sort === "title-desc") return String(b.title || "").localeCompare(String(a.title || ""), "id");
  if (state.sort === "status") return String(a.status || "").localeCompare(String(b.status || ""), "id");
  return 0;
}

function dateValue(value) {
  const time = new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
}

function renderGrid(container, items) {
  if (!container) return;
  container.replaceChildren();
  const gridKey = getGridKey(container);
  const currentLimit = state.gridLimits[gridKey] || GRID_BATCH_SIZE;
  const limit = Math.min(items.length, currentLimit);
  const fragment = document.createDocumentFragment();
  items.slice(0, limit).forEach((item) => fragment.append(createCard(item)));
  container.append(fragment);

  if (limit < items.length) {
    const loadMoreWrap = document.createElement("div");
    loadMoreWrap.className = "load-more-card";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ghost-button load-more-button";
    button.textContent = `Muat lagi ${Math.min(GRID_BATCH_SIZE, items.length - limit)} dari ${items.length - limit} item`;
    button.addEventListener("click", () => {
      state.gridLimits[gridKey] = limit + GRID_BATCH_SIZE;
      render();
    });
    loadMoreWrap.append(button);
    container.append(loadMoreWrap);
  }
}

function enterSelectMode() {
  state.selectMode = true;
  state.selectedIds.clear();
  render();
}

function exitSelectMode() {
  state.selectMode = false;
  state.selectedIds.clear();
  render();
}

function toggleSelectedItem(id, checked) {
  if (checked) {
    state.selectedIds.add(id);
  } else {
    state.selectedIds.delete(id);
  }
  syncSelectControls();
  const card = document.querySelector(`.library-card[data-id="${CSS.escape(id)}"]`);
  if (card) card.classList.toggle("is-selected", checked);
}

function syncSelectControls() {
  dom.selectModeBtn.hidden = state.selectMode;
  dom.bulkDeleteBtn.hidden = !state.selectMode;
  dom.cancelSelectBtn.hidden = !state.selectMode;
  dom.bulkDeleteBtn.disabled = state.selectedIds.size === 0;
  dom.bulkDeleteBtn.textContent = state.selectedIds.size
    ? `Hapus Terpilih (${state.selectedIds.size})`
    : "Hapus Terpilih";
}

async function deleteSelectedItems() {
  const ids = [...state.selectedIds];
  if (!ids.length) return;
  const confirmed = await openJournalConfirmDialog({
    title: "Hapus Item Terpilih",
    message: `Hapus ${ids.length} item terpilih dari aplikasi?`,
    confirmLabel: "Hapus"
  });
  if (!confirmed) return;

  const deleted = await deleteItemsByIds(ids);
  if (deleted) exitSelectMode();
}

function createCard(item) {
  const card = dom.cardTemplate.content.firstElementChild.cloneNode(true);
  const mediaSlot = card.querySelector(".media-slot");
  const actionButton = card.querySelector(".copy-action");
  const fileLine = card.querySelector(".file-line");
  const selectAction = card.querySelector(".select-action");
  const isDocument = isDocumentItem(item);
  const isViewable = canOpenFullscreen(item);
  const isMarkdown = isDocument && getDocumentType(item) === "Markdown";
  const fileMetaLine = getFileMetaLine(item);

  card.dataset.id = item.id;
  card.classList.toggle("has-code", Boolean(item.code));
  card.classList.toggle("has-file", Boolean(fileMetaLine));
  card.classList.toggle("has-document", isDocument);
  card.classList.toggle("has-viewer", isViewable);
  card.classList.toggle("has-markdown", isMarkdown);
  card.classList.toggle("is-selectable", state.selectMode);
  card.classList.toggle("is-selected", state.selectedIds.has(item.id));
  card.querySelector(".category-tag").textContent = item.category;
  card.querySelector(".status-tag").textContent = item.status;
  card.querySelector(".status-tag").dataset.status = item.status;
  card.querySelector(".card-title").textContent = item.title;
  card.querySelector(".card-meta").textContent = `${item.type} • ${formatDate(item.updatedAt || item.createdAt)}`;
  fileLine.textContent = fileMetaLine;
  renderCardTags(card.querySelector(".card-tags"), item);
  card.querySelector(".card-notes").textContent = item.notes || "Tidak ada catatan.";
  renderChecklistPreview(card.querySelector(".checklist-preview"), item);
  renderRevisionLine(card.querySelector(".revision-line"), item);
  const codePreview = card.querySelector(".code-preview");
  codePreview.textContent = isMarkdown ? "Markdown tersimpan di IndexedDB." : item.code || "";
  if (isMarkdown) populateMarkdownPreview(item, codePreview);

  renderMediaSlot(mediaSlot, item);

  const menuWrap = card.querySelector(".card-menu-wrap");
  const menuToggle = card.querySelector(".menu-toggle-action");
  const cardMenu = card.querySelector(".card-menu");
  const editAction = card.querySelector(".edit-action");
  const copyAction = card.querySelector(".copy-action");
  const pinAction = card.querySelector(".pin-action");
  const archiveAction = card.querySelector(".archive-action");
  const exportAction = card.querySelector(".export-action");
  const deleteAction = card.querySelector(".delete-action");

  selectAction.checked = state.selectedIds.has(item.id);
  selectAction.addEventListener("change", () => toggleSelectedItem(item.id, selectAction.checked));
  menuToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleCardMenu(cardMenu);
  });
  menuWrap?.addEventListener("click", (event) => event.stopPropagation());
  editAction?.addEventListener("click", () => openForm(item.id));
  pinAction.textContent = item.favorite ? "Unpin" : "Pin";
  pinAction?.addEventListener("click", () => toggleFavorite(item.id));
  archiveAction.textContent = item.archived ? "Pulihkan" : "Arsip";
  archiveAction?.addEventListener("click", () => toggleArchive(item.id));
  exportAction?.addEventListener("click", () => exportSingleItem(item.id));
  deleteAction?.addEventListener("click", () => deleteItem(item.id));
  if (isViewable) {
    copyAction.textContent = "Lihat";
    copyAction?.addEventListener("click", () => showFullscreenViewer(item));
  } else if (item.code) {
    copyAction.textContent = "Salin";
    copyAction?.addEventListener("click", () => copyCode(item, copyAction));
  } else {
    copyAction.hidden = true;
  }

  return card;
}

function renderMediaSlot(slot, item) {
  slot.replaceChildren();
  const source = getMediaSource(item);
  const mediaKind = item.mediaKind || inferMediaKind(item);
  slot.dataset.itemId = item.id;

  if (isDocumentItem(item)) {
    const fallback = document.createElement("div");
    fallback.className = "media-fallback document-fallback";
    fallback.textContent = getDocumentMark(item);
    fallback.addEventListener("click", () => showFullscreenViewer(item));
    slot.append(fallback, makeMediaLabel(getDocumentType(item)));
    return;
  }

  if (mediaKind === "image") {
    const thumbSource = getThumbnailSource(item);
    if (source) {
      renderImageSlot(slot, item, source);
    } else if (thumbSource || getNativeUri(item)) {
      renderNativeThumbnailSlot(slot, item, thumbSource, "Gambar");
    } else if (item.fileId) {
      renderLoadingSlot(slot, item);
      loadItemObjectUrl(item).then((url) => {
        if (slot.dataset.itemId === item.id && url) renderImageSlot(slot, item, url);
      }).catch(() => renderLoadingSlot(slot, item));
    } else {
      renderLoadingSlot(slot, item);
    }
    return;
  }

  if (mediaKind === "video") {
    renderVideoSlot(slot, item, source);
    return;
  }

  const fallback = document.createElement("div");
  fallback.className = "media-fallback";
  fallback.textContent = getFallbackMark(item);
  slot.append(fallback, makeMediaLabel(item.type.replace(" Pembelajaran", "")));
}

function renderImageSlot(slot, item, source) {
  slot.replaceChildren();
  const img = document.createElement("img");
  img.loading = "lazy";
  img.alt = item.title;
  img.src = source;
  img.addEventListener("click", () => showFullscreenViewer(item));
  img.addEventListener("error", () => {
    const thumbSource = getThumbnailSource(item);
    if (thumbSource && img.src !== thumbSource) img.src = thumbSource;
    else renderNativeThumbnailSlot(slot, item, thumbSource, "Gambar");
  }, { once: true });
  slot.append(img, makeMediaLabel("Gambar"));
}

function renderNativeThumbnailSlot(slot, item, thumbSource = "", labelText = "Gambar") {
  slot.replaceChildren();
  const button = document.createElement("button");
  button.type = "button";
  button.className = `media-fallback native-thumb-slot ${labelText === "Video" ? "video-fallback" : ""}`.trim();
  button.dataset.nativeThumbItemId = item.id;
  button.textContent = labelText === "Video" ? "▶" : getFallbackMark(item);
  if (thumbSource) {
    button.classList.add("has-native-thumb");
    button.style.backgroundImage = `linear-gradient(rgba(0,0,0,.10), rgba(0,0,0,.38)), url("${thumbSource}")`;
  } else {
    queueNativeThumbnail(item, button);
  }
  button.addEventListener("click", () => showFullscreenViewer(item));
  slot.append(button, makeMediaLabel(labelText));
}

function renderVideoSlot(slot, item, source) {
  slot.replaceChildren();
  const button = document.createElement("button");
  button.type = "button";
  button.className = "media-fallback video-fallback";
  button.innerHTML = `<span class="video-play-mark" aria-hidden="true">▶</span>`;
  button.setAttribute("aria-label", `Buka video ${item.title || ""}`.trim());
  button.dataset.nativeThumbItemId = item.id;
  const thumbSource = getThumbnailSource(item);
  if (thumbSource) {
    button.classList.add("has-video-thumb", "has-native-thumb");
    button.style.backgroundImage = `linear-gradient(rgba(0,0,0,.12), rgba(0,0,0,.42)), url("${thumbSource}")`;
  } else if (getNativeUri(item)) {
    queueNativeThumbnail(item, button);
  } else {
    queueVideoThumbnail(item, button, source);
  }
  button.addEventListener("click", () => showFullscreenViewer(item));
  slot.append(button, makeMediaLabel("Video"));
}

function renderLoadingSlot(slot, item) {
  slot.replaceChildren();
  const fallback = document.createElement("div");
  fallback.className = "media-fallback";
  fallback.textContent = getFallbackMark(item);
  slot.append(fallback, makeMediaLabel("Memuat"));
}

function makeMediaLabel(text) {
  const label = document.createElement("span");
  label.className = "media-label";
  label.textContent = text;
  return label;
}

function getFallbackMark(item) {
  if (item.type === "Kode Indikator" || item.category === "Indikator") return "{ }";
  if (item.type === "Video Pembelajaran") return "▶";
  if (item.type === "Gambar Chart") return "▣";
  if (isDocumentItem(item)) return getDocumentMark(item);
  return "TL";
}

function getMediaSource(item) {
  return toWebViewSource(item.objectUrl || item.mediaUrl || "");
}

function getNativeUri(item) {
  const direct = item.nativeUri || item.externalUri || "";
  if (direct) return direct;
  const mediaUrl = String(item.mediaUrl || "");
  return isContentUri(mediaUrl) ? mediaUrl : "";
}

function getThumbnailSource(item) {
  return toWebViewSource(item.thumbnailUrl || item.thumbnailUri || item.videoThumb || item.imageThumb || "");
}

function getNativeWebViewSource(item) {
  const nativeUri = getNativeUri(item);
  if (!nativeUri) return "";
  return isContentUri(nativeUri) ? nativeUri : toWebViewSource(nativeUri);
}

function isContentUri(value) {
  return String(value || "").startsWith("content://");
}

function toWebViewSource(source) {
  const value = String(source || "");
  if (!value || isContentUri(value)) return "";
  if (value.startsWith("file://") && window.Capacitor?.convertFileSrc) {
    try { return window.Capacitor.convertFileSrc(value); } catch {}
  }
  return value;
}

function inferMediaKind(item) {
  const source = getMediaSource(item).toLowerCase();
  if (item.type === "Gambar Chart" || item.category === "Gambar Chart") return "image";
  if (item.type === "Video Pembelajaran" || item.category === "Video") return "video";
  if (item.type === "Dokumen" || ["Dokumen", "PDF", "Markdown", "Word", "Excel", "PowerPoint"].includes(item.category)) return "document";
  if (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/.test(source) || source.startsWith("data:image/")) return "image";
  if (/\.(mp4|mkv|webm|ogg|mov|m4v|3gp|avi)(\?.*)?$/.test(source) || source.startsWith("data:video/")) return "video";
  if (/\.(md|txt|pdf|docx?|xlsx?|csv|pptx?)(\?.*)?$/.test(source) || source.startsWith("data:application/pdf") || source.startsWith("data:text/markdown") || source.startsWith("data:text/plain") || source.startsWith("data:text/csv") || source.startsWith("data:application/msword") || source.startsWith("data:application/vnd.openxmlformats-officedocument.wordprocessingml.document") || source.startsWith("data:application/vnd.ms-excel") || source.startsWith("data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") || source.startsWith("data:application/vnd.ms-powerpoint") || source.startsWith("data:application/vnd.openxmlformats-officedocument.presentationml.presentation")) return "document";
  return "";
}

function calculateStreak() {
  const dates = new Set();
  state.journals.forEach(j => { if(j && j.date) dates.add(j.date); });
  state.personalNotes.forEach(n => { if(n && n.date) dates.add(n.date); });
  
  const sortedDates = Array.from(dates).sort().reverse();
  if (sortedDates.length === 0) return 0;
  
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  let streak = 0;
  let currentDate = new Date(sortedDates[0]);
  
  if (sortedDates[0] !== todayStr && sortedDates[0] !== yesterdayStr) {
    return 0;
  }
  
  for (let i = 0; i < sortedDates.length; i++) {
    const dStr = sortedDates[i];
    const expectedStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;
    if (dStr === expectedStr) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function renderDashboard() {
  const containers = [dom.dashboardGrid, document.getElementById('dashboardGridHabits')].filter(Boolean);
  containers.forEach((container) => container.replaceChildren());
}

function makeStatCard(label, value) {
  const card = document.createElement("div");
  card.className = "stat-card";

  const title = document.createElement("span");
  title.textContent = label;

  const number = document.createElement("strong");
  number.textContent = value;

  card.append(title, number);
  return card;
}


function resolveEntryAccountMode(entry) {
  if (typeof window.AmyAccountSimEngine?.getEntryAccountMode === "function") {
    return window.AmyAccountSimEngine.getEntryAccountMode(entry);
  }
  const raw = String(entry?.accountMode || "").trim().toUpperCase();
  if (raw === "SIM" || entry?.source === "sim-cockpit") return "SIM";
  return "REAL";
}

function getModeScopedJournals() {
  const mode = state.journalAccountFilter || "REAL";
  if (typeof window.AmyAccountSimEngine?.filterJournalsByMode === "function") {
    return window.AmyAccountSimEngine.filterJournalsByMode(state.journals, mode);
  }
  if (mode === "all") return [...state.journals];
  return state.journals.filter((entry) => resolveEntryAccountMode(entry) === mode);
}

function getActiveJournalCurrencyContext() {
  if (state.journalAccountFilter === "SIM" && typeof window.AmyAccountSimEngine?.readParams === "function") {
    const p = window.AmyAccountSimEngine.readParams();
    return { currency: p.currency === "IDR" ? "IDR" : "USD", usdIdrRate: p.usdIdrRate || 16500 };
  }
  return { currency: "USD", usdIdrRate: 16500 };
}

function formatScopedAmount(value, { signed = false, compact = false } = {}) {
  const ctx = getActiveJournalCurrencyContext();
  const n = Number(value) || 0;
  if (ctx.currency === "IDR") {
    const idr = Math.round(n * ctx.usdIdrRate);
    const sign = idr < 0 ? "-" : (signed && idr > 0 ? "+" : "");
    const abs = Math.abs(idr);
    if (compact) {
      if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(1)}jt`;
      if (abs >= 1e3) return `${sign}${Math.round(abs / 1e3)}rb`;
      return `${sign}Rp${abs}`;
    }
    return `${sign}Rp${abs.toLocaleString("id-ID")}`;
  }
  const sign = n < 0 ? "-" : (signed && n > 0 ? "+" : "");
  const abs = Math.abs(n);
  if (compact) {
    if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}k`;
    return `${sign}$${Math.round(abs)}`;
  }
  return `${sign}$${abs.toLocaleString("id-ID", { maximumFractionDigits: 2 })}`;
}

function syncJournalAccountFilterUi() {
  const active = state.journalAccountFilter || "REAL";
  JournalUI.account(active);
  document.querySelectorAll("[data-journal-account-filter]").forEach((btn) => {
    const isAct = btn.dataset.journalAccountFilter === active;
    btn.classList.toggle("is-active", isAct);
    btn.setAttribute("aria-pressed", isAct ? "true" : "false");
  });
  if (dom.journalAccountModeHint) {
    dom.journalAccountModeHint.textContent = active === "SIM"
      ? "Sekat Simulasi · Sinkron Cockpit Beranda"
      : active === "all"
      ? "Gabungan Real + Simulasi"
      : "Sekat Real · Terpisah dari Simulasi";
  }
}

function buildPerformaCalendarPane() {
  const journalStats = getJournalStatistics();
  const monthInfo = getCurrentMonthInfo();
  const calendarHtml = buildStatisticsCalendar(monthInfo.year, monthInfo.month);
  const netTone = journalStats.netProfit > 0 ? "is-pos" : journalStats.netProfit < 0 ? "is-neg" : "";
  const netText = journalStats.monthJournalCount
    ? formatScopedAmount(journalStats.netProfit, { signed: true })
    : formatScopedAmount(0);

  return `
    <section class="jl-calendar-pane" aria-label="Kalender P/L Bulanan">
      <div class="jl-cal-toolbar">
        <button type="button" class="jl-cal-nav-btn" data-stats-month-nav="-1" aria-label="Bulan sebelumnya">‹</button>
        <div class="jl-cal-heading">
          <h3>${monthInfo.label}</h3>
          <p class="jp-tabular">
            <span>${journalStats.monthJournalCount} trade</span>
            <span aria-hidden="true">·</span>
            <strong class="${netTone}">${netText}</strong>
          </p>
        </div>
        <button type="button" class="jl-cal-nav-btn" data-stats-month-nav="1" aria-label="Bulan berikutnya">›</button>
      </div>
      ${calendarHtml}
    </section>
  `;
}

function renderStatistics() {
  const targetContainers = [dom.statisticsViewContent, document.getElementById('statisticsViewContentHabits')].filter(Boolean);
  if (!targetContainers.length) return;
  const scopedJournals = getModeScopedJournals();
  const currencyCtx = getActiveJournalCurrencyContext();

  targetContainers.forEach(container => {
    let proMount = container.querySelector('[data-jp-pro-mount]');
    if (!proMount) {
      container.innerHTML = `<div class="jp-pro-mount" data-jp-pro-mount></div>`;
      proMount = container.querySelector('[data-jp-pro-mount]');
    }

    if (proMount && window.AmyJournalAnalyticsPro?.mountProAnalytics) {
      window.AmyJournalAnalyticsPro.mountProAnalytics(proMount, scopedJournals, {
        currency: currencyCtx.currency,
        usdIdrRate: currencyCtx.usdIdrRate,
        renderCalendar: () => buildPerformaCalendarPane(),
        onBindCalendar: () => bindStatisticsCalendarEvents(),
        onLogFirst: () => {
          setView("journal");
          setTimeout(() => {
            resetJournalForm();
            openJournalEditor("new");
          }, 60);
        }
      });
    } else if (proMount && window.AmyJournalAnalytics?.renderEquitySVG) {
      proMount.innerHTML = window.AmyJournalAnalytics.renderEquitySVG(scopedJournals);
    }
  });
}

function makeStatisticsCard(label, value, type) {
  return `<article class="stats-card" data-dashboard-filter="${label}"><span class="stats-icon stats-icon-${type}"></span><p>${label}</p><strong class="animate-count-up" data-target="${value}">0</strong></article>`;
}

function makeProgressStat(label, value, percent) {
  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
  return `<article class="progress-stat" data-dashboard-filter="${label}"><div class="mini-ring" style="--value:${safePercent}"><span>${safePercent}%</span></div><div><p>${label}</p><strong class="animate-count-up" data-target="${value}">0</strong></div></article>`;
}

function makeJournalStat(label, value, type) {
  return `<article class="journal-stat" data-dashboard-filter="${label}"><span class="journal-stat-icon journal-stat-${type}"></span><p>${label}</p><strong>${value}</strong></article>`;
}

function animateDashboard() {
  const duration = 1200;
  document.querySelectorAll(".statistics-page .animate-count-up").forEach(el => {
    const target = parseFloat(el.dataset.target);
    if (isNaN(target)) {
      el.textContent = el.dataset.target;
      return;
    }
    const start = performance.now();
    requestAnimationFrame(function update(time) {
      let progress = (time - start) / duration;
      if (progress > 1) progress = 1;
      const ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      el.textContent = Math.floor(target * ease);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = el.dataset.target;
    });
  });

  document.querySelectorAll(".statistics-page .mini-ring, .statistics-page .donut-ring").forEach(el => {
    const targetVal = parseFloat(el.style.getPropertyValue('--value')) || 0;
    el.style.setProperty('--value', 0);
    const start = performance.now();
    requestAnimationFrame(function update(time) {
      let progress = (time - start) / duration;
      if (progress > 1) progress = 1;
      const ease = 1 - Math.pow(1 - progress, 3);
      el.style.setProperty('--value', targetVal * ease);
      if (progress < 1) requestAnimationFrame(update);
      else el.style.setProperty('--value', targetVal);
    });
  });
  
  document.querySelectorAll(".statistics-page .learning-progress i").forEach(el => {
    const targetWidth = parseFloat(el.style.width) || 0;
    el.style.width = '0%';
    const start = performance.now();
    requestAnimationFrame(function update(time) {
      let progress = (time - start) / duration;
      if (progress > 1) progress = 1;
      const ease = 1 - Math.pow(1 - progress, 3);
      el.style.width = (targetWidth * ease) + '%';
      if (progress < 1) requestAnimationFrame(update);
      else el.style.width = targetWidth + '%';
    });
  });
}

function bindDashboardInteractions() {
  document.querySelectorAll(".statistics-page [data-dashboard-filter]").forEach(card => {
    card.addEventListener("click", () => {
      const filter = card.dataset.dashboardFilter;
      if (filter === "Jurnal") {
        setView("journal");
        return;
      }
      if (filter === "Video" || filter === "PDF" || filter === "Gambar") {
        state.fileType = filter;
        state.status = "Semua";
        state.sort = "pinned-newest";
        resetGridLimits();
        saveSettings();
        renderPills();
        setView("library");
        return;
      }
      if (filter === "Belum dibaca") {
        state.status = "Belum dibaca";
        state.fileType = "Semua";
        resetGridLimits();
        saveSettings();
        renderPills();
        setView("library");
        return;
      }
      if (filter === "Sudah dibaca") {
        state.status = "Selesai";
        state.fileType = "Semua";
        resetGridLimits();
        saveSettings();
        renderPills();
        setView("library");
      }
    });
  });
}

function getJournalStatistics() {
  const monthInfo = getCurrentMonthInfo();
  const monthPrefix = `${monthInfo.year}-${String(monthInfo.month + 1).padStart(2, "0")}`;
  const monthJournals = getModeScopedJournals().filter((journal) => String(journal.date || "").startsWith(monthPrefix));
  return {
    ...calculateJournalStats(monthJournals),
    monthJournalCount: monthJournals.length
  };
}

function calculateJournalStats(source = []) {
  const win = source.filter((journal) => journal.result === "Win").length;
  const loss = source.filter((journal) => journal.result === "Loss").length;
  const be = source.filter((journal) => journal.result === "BE").length;
  const noEntry = source.filter((journal) => journal.result === "Tidak entry").length;
  const entryCount = source.filter((journal) => journal.result !== "Tidak entry").length;
  const decided = win + loss;
  const totalProfit = source.reduce((sum, journal) => sum + parseTradeAmount(journal.profit), 0);
  const totalLoss = source.reduce((sum, journal) => sum + parseTradeAmount(journal.loss), 0);
  const netProfit = totalProfit - totalLoss;
  return {
    win,
    loss,
    be,
    noEntry,
    entryCount,
    winRate: decided ? Math.round((win / decided) * 100) : 0,
    totalProfit,
    totalLoss,
    netProfit,
    averageProfit: win ? totalProfit / win : 0,
    averageLoss: loss ? totalLoss / loss : 0
  };
}

function getCurrentMonthInfo() {
  const now = new Date();
  if (!Number.isInteger(state.statsCalendarYear)) state.statsCalendarYear = now.getFullYear();
  if (!Number.isInteger(state.statsCalendarMonth)) state.statsCalendarMonth = now.getMonth();
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return {
    year: state.statsCalendarYear,
    month: state.statsCalendarMonth,
    label: `${monthNames[state.statsCalendarMonth]} ${state.statsCalendarYear}`
  };
}

function shiftStatisticsMonth(offset) {
  const current = getCurrentMonthInfo();
  const next = new Date(current.year, current.month + offset, 1);
  state.statsCalendarYear = next.getFullYear();
  state.statsCalendarMonth = next.getMonth();
  renderStatistics(getFilteredItems(state.items));
}

function buildStatisticsCalendar(year, month) {
  const dayLabels = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MGG"];
  const scoped = getModeScopedJournals();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = first.getDay();
  const totalDays = last.getDate();
  const cells = [];
  for (let i = 0; i < startDay; i += 1) cells.push({ empty: true });
  for (let day = 1; day <= totalDays; day += 1) {
    const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const journals = scoped.filter((journal) => journal.date === date);
    cells.push({ day, date, journals });
  }
  while (cells.length % 7 !== 0) cells.push({ empty: true });
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const header = dayLabels.map((label) => `<div class="cal-head">${label}</div>`).join("");
  const rows = weeks.map((week) => {
    const win = week.flatMap((cell) => cell.journals || []).filter((journal) => journal.result === "Win").length;
    const loss = week.flatMap((cell) => cell.journals || []).filter((journal) => journal.result === "Loss").length;
    const weekClass = win > loss ? "is-win" : loss > win ? "is-loss" : "";
    const weekText = win || loss ? `${win}W/${loss}L` : "—";
    return week.map((cell) => makeCalendarCell(cell)).join("") + `<div class="cal-cell cal-week ${weekClass}">${weekText}</div>`;
  }).join("");
  return `<div class="statistics-calendar">${header}${rows}</div>`;
}

function makeCalendarCell(cell) {
  if (cell.empty) return `<div class="cal-cell is-empty"></div>`;
  const journals = cell.journals || [];
  const net = journals.reduce((sum, j) => sum + parseTradeAmount(j.profit) - parseTradeAmount(j.loss), 0);
  const hasWin = journals.some((journal) => journal.result === "Win");
  const hasLoss = journals.some((journal) => journal.result === "Loss");
  const hasBe = journals.some((journal) => journal.result === "BE");
  const cls = net > 0 ? "is-win" : net < 0 ? "is-loss" : hasWin ? "is-win" : hasLoss ? "is-loss" : hasBe ? "is-be" : "";
  const label = !journals.length
    ? ""
    : net !== 0
      ? formatScopedAmount(net, { signed: true, compact: true })
      : (journals.length > 1 ? `${journals.length}t` : (journals[0].result === "Belum selesai" ? "Open" : journals[0].result || "1t"));
  if (!journals.length) return `<div class="cal-cell ${cls}"><strong class="jp-tabular">${cell.day}</strong><span class="jp-tabular"></span></div>`;
  return `<button type="button" class="cal-cell ${cls} is-clickable" data-journal-date="${cell.date}" title="${cell.date}: ${journals.length} trade (${formatScopedAmount(net, { signed: true })})"><strong class="jp-tabular">${cell.day}</strong><span class="jp-tabular">${label}</span></button>`;
}

function bindStatisticsCalendarEvents() {
  document.querySelectorAll(".statistics-page [data-journal-date]").forEach((button) => {
    button.addEventListener("click", () => openJournalDate(button.dataset.journalDate));
  });
  document.querySelectorAll(".statistics-page [data-stats-month-nav]").forEach((button) => {
    button.addEventListener("click", () => shiftStatisticsMonth(Number(button.dataset.statsMonthNav) || 0));
  });
}

function openJournalDate(date) {
  const journals = getModeScopedJournals().filter((journal) => journal.date === date);
  if (!journals.length) return;
  state.journalOpenDate = date;
  JournalUI.resetFilter();
  state.journalOpenId = "";
  setView("journal");
  render();
  requestAnimationFrame(() => {
    document.querySelector(`[data-journal-date-group="${CSS.escape(date)}"]`)?.scrollIntoView({ block: "start", behavior: "smooth" });
  });
}

function openForm(id = null) {
  const item = id ? state.items.find((entry) => entry.id === id) : null;
  resetForm();

  if (item) {
    dom.formMode.textContent = "Edit";
    dom.itemId.value = item.id;
    dom.titleInput.value = item.title;
    dom.typeInput.value = item.type;
    dom.categoryInput.value = item.category;
    dom.statusInput.value = item.status;
    dom.collectionInput.value = item.collection || "";
    dom.tagsInput.value = (item.tags || []).join(", ");
    dom.mediaUrlInput.value = item.mediaUrl || "";
    dom.notesInput.value = item.notes || "";
    dom.checklistInput.value = checklistToText(item.checklist || []);
    dom.codeInput.value = item.code || "";
    dom.deleteCurrentBtn.hidden = false;
    state.pendingMedia = null;
    updatePreviewForItem(item);
  } else {
    dom.formMode.textContent = "Tambah";
    if (state.view === "media") {
      dom.formMode.textContent = "Tambah Media";
      dom.typeInput.value = state.mediaType === "Gambar" ? "Gambar Chart" : "Video Pembelajaran";
      dom.categoryInput.value = state.mediaType === "Gambar" ? "Chart Setup" : "Video";
    }
  }

  syncTypeFields();
  showDialog();
  requestAnimationFrame(() => dom.titleInput.focus());
}

function resetForm() {
  dom.form.reset();
  dom.itemId.value = "";
  dom.typeInput.value = "Materi Trading";
  dom.categoryInput.value = "SMC";
  dom.statusInput.value = "Belum dibaca";
  dom.fileMeta.textContent = "PNG, JPG, WEBP, MP4, MKV, WEBM, MD, TXT, DOC, DOCX, PDF, XLS, XLSX, CSV, PPT, PPTX";
  dom.compressImageInput.checked = false;
  dom.formMessage.textContent = "";
  dom.deleteCurrentBtn.hidden = true;
  state.pendingMedia = null;
  state.autoTitleFromFile = false;
  revokePreviewObjectUrl();
  clearPreview();
}

function showDialog() {
  if (typeof dom.dialog.showModal === "function") {
    dom.dialog.showModal();
  } else {
    dom.dialog.setAttribute("open", "");
  }
}

function closeForm() {
  if (dom.dialog.open && typeof dom.dialog.close === "function") {
    dom.dialog.close();
  } else {
    dom.dialog.removeAttribute("open");
  }
  resetForm();
}

function setScanStorageMessage(message) {
  if (dom.scanStorageMessage) dom.scanStorageMessage.textContent = message || "";
}

function setScanProgress(update = {}) {
  const previous = state.scanProgress || {
    found: 0,
    imported: 0,
    skipped: 0,
    duplicates: 0,
    failed: 0,
    errors: 0,
    message: ""
  };
  state.scanProgress = { ...previous, ...update };
  const progress = state.scanProgress;
  const parts = [
    progress.message || "Memindai file...",
    `ditemukan ${progress.found || 0}`,
    `masuk ${progress.imported || 0}`,
    `duplikat ${progress.duplicates || 0}`,
    `dilewati ${progress.skipped || 0}`,
    `error ${progress.failed || progress.errors || 0}`
  ];
  setScanStorageMessage(parts.join(" • "));
}

function finishScanProgress(summary) {
  const found = summary.found || 0;
  const imported = summary.imported || 0;
  const duplicates = summary.duplicates || 0;
  const failed = summary.failed || summary.errors || 0;
  const skipped = summary.skipped || 0;
  setScanStorageMessage(`Scan selesai: total ditemukan ${found} • berhasil masuk ${imported} • duplikat dilewati ${duplicates} • gagal masuk ${failed}${skipped ? ` • dilewati ${skipped}` : ""}.`);
}

async function scanStorageFiles() {
  setScanStorageMessage("");
  state.scanProgress = null;

  if (window.TradingStorageScanner && typeof window.TradingStorageScanner.scanFiles === "function") {
    try {
      setScanProgress({ message: "Meminta izin Android...", found: 0, imported: 0, skipped: 0, duplicates: 0, failed: 0, errors: 0 });
      window.TradingStorageScanner.scanFiles();
      return;
    } catch (error) {
      setScanStorageMessage("Scan native gagal dibuka. Memakai pemilih file manual.");
    }
  }

  if (window.showDirectoryPicker) {
    try {
      const directory = await window.showDirectoryPicker({ mode: "read" });
      setScanProgress({ message: "Memindai file...", found: 0, imported: 0, skipped: 0, duplicates: 0, failed: 0, errors: 0 });
      const files = await collectSupportedFilesFromDirectory(directory);
      await importScannedFiles(files);
      return;
    } catch (error) {
      if (error?.name === "AbortError") {
        setScanStorageMessage("Scan dibatalkan.");
        return;
      }
    }
  }
  dom.storageScanInput?.click();
}

async function handleNativeStorageScanResult(event) {
  const detail = event?.detail || {};
  const status = detail.status || "";
  const message = detail.message || "";

  if (status === "permission_required") {
    setScanProgress({ message: message || "Meminta izin Android...", found: Number(detail.found || 0) });
    return;
  }

  if (status === "progress") {
    setScanProgress({ message: message || "Memindai file...", found: Number(detail.found || 0), errors: Number(detail.errors || 0) });
    return;
  }

  if (status === "denied") {
    setScanStorageMessage(message || "Izin storage ditolak.");
    return;
  }

  if (status === "error") {
    setScanStorageMessage(message || "Scan storage gagal.");
    return;
  }

  if (status === "success") {
    const files = Array.isArray(detail.files) ? detail.files : [];
    setScanProgress({ message: "Memasukkan file ke Library...", found: Number(detail.found || files.length || 0), errors: Number(detail.errors || 0) });
    await importNativeScannedFiles(files, { found: Number(detail.found || files.length || 0), errors: Number(detail.errors || 0) });
    return;
  }

  if (message) setScanStorageMessage(message);
}


window.scanStorageFiles = scanStorageFiles;

async function handleStorageScanInput() {
  const files = [...(dom.storageScanInput?.files || [])];
  await importScannedFiles(files);
  if (dom.storageScanInput) dom.storageScanInput.value = "";
}

async function collectSupportedFilesFromDirectory(directoryHandle, limit = 800) {
  const files = [];
  async function walk(handle) {
    for await (const entry of handle.values()) {
      if (files.length >= limit) return;
      if (entry.kind === "file") {
        const file = await entry.getFile();
        if (isSupportedScanFile(file)) files.push(file);
      } else if (entry.kind === "directory") {
        await walk(entry);
      }
    }
  }
  await walk(directoryHandle);
  return files;
}

function isSupportedScanFile(file) {
  return SUPPORTED_SCAN_EXTENSIONS.has(getFileExtension(file.name)) || isImageFile(file) || isVideoFile(file) || isDocumentFile(file);
}

async function importScannedFiles(files) {
  const supported = [...files].filter(isSupportedScanFile);
  const totalFound = supported.length;
  if (!supported.length) {
    setScanStorageMessage("Tidak ada file yang cocok.");
    return;
  }
  setScanProgress({ message: "Memasukkan file ke Library...", found: totalFound, imported: 0, skipped: 0, duplicates: 0, failed: 0 });
  const now = new Date().toISOString();
  const createdItems = [];
  const createdFileIds = [];
  const batchHashes = new Set();
  let skipped = 0;
  let duplicates = 0;
  let failed = 0;

  try {
    for (const file of supported) {
      const pending = await makePendingMedia(file, { compressImage: false });
      if (!pending) { skipped += 1; continue; }
      if (pending.fileHash && (findDuplicateByHash(pending.fileHash) || batchHashes.has(pending.fileHash))) {
        skipped += 1;
        duplicates += 1;
        setScanProgress({ found: totalFound, imported: createdItems.length, skipped, duplicates, failed });
        continue;
      }
      if (pending.fileHash) batchHashes.add(pending.fileHash);

      const id = createId();
      const fileId = createId();
      const documentType = pending.documentType || "";
      const item = {
        id,
        title: fileTitleFromName(pending.name),
        type: getTypeForPendingMedia(pending),
        category: getCategoryForPendingMedia(pending),
        status: "Belum dibaca",
        collection: "Scan HP",
        tags: ["Scan HP"],
        notes: "File masuk dari scan storage HP dengan izin pengguna.",
        checklist: [],
        code: "",
        mediaUrl: "",
        fileId,
        mediaKind: pending.kind,
        mediaName: pending.name,
        mediaType: pending.type,
        mediaSize: pending.size,
        documentType,
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        source: "storage-scan",
        scannedAt: now,
        favorite: false,
        archived: false,
        revisionHistory: [],
        uploadedAt: now,
        createdAt: now,
        updatedAt: now
      };

      await putFileRecord({
        id: fileId,
        itemId: id,
        blob: pending.file,
        name: pending.name,
        type: pending.type,
        size: pending.size,
        kind: pending.kind,
        documentType,
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        source: "storage-scan",
        uploadedAt: now
      });

      createdFileIds.push(fileId);
      createdItems.push(item);
      if (createdItems.length % 25 === 0) setScanProgress({ found: totalFound, imported: createdItems.length, skipped, duplicates, failed });
    }

    if (!createdItems.length) {
      finishScanProgress({ found: totalFound, imported: 0, duplicates, skipped, failed });
      return;
    }

    state.items = [...createdItems, ...state.items];
    saveItems();
    resetGridLimits();
    setView("library", false);
    render();
    finishScanProgress({ found: totalFound, imported: createdItems.length, duplicates, skipped, failed });
  } catch {
    await Promise.all(createdFileIds.map((fileId) => deleteFileRecord(fileId).catch(() => {})));
    failed += 1;
    finishScanProgress({ found: totalFound, imported: createdItems.length, duplicates, skipped, failed });
  }
}

async function importNativeScannedFiles(files, scanStats = {}) {
  const supported = [...files].filter(isSupportedNativeScanFile);
  const totalFound = Number(scanStats.found || files.length || supported.length || 0);
  if (!supported.length) {
    finishScanProgress({ found: totalFound, imported: 0, duplicates: 0, skipped: files.length, failed: Number(scanStats.errors || 0) });
    return;
  }

  const now = new Date().toISOString();
  const createdItems = [];
  const batchHashes = new Set();
  let skipped = 0;
  let duplicates = 0;
  let failed = Number(scanStats.errors || 0);

  for (const nativeFile of supported) {
    const name = nativeFile.name || nativeFile.displayName || "File Storage";
    const uri = nativeFile.uri || nativeFile.contentUri || "";
    if (!uri) { skipped += 1; failed += 1; continue; }

    const kind = getNativeScanKind(nativeFile);
    const documentType = kind === "document" ? getDocumentTypeFromFile({ name, type: nativeFile.mimeType || nativeFile.type || "" }) : "";
    const fileHash = nativeFile.fileHash || nativeFile.dedupKey || buildNativeScanDedupKey(nativeFile);
    const dedupKey = nativeFile.dedupKey || fileHash;

    if (findDuplicateByHash(fileHash) || findDuplicateNativeFile(nativeFile, dedupKey) || batchHashes.has(fileHash) || state.items.some((item) => item.nativeUri === uri || item.externalUri === uri || item.mediaUrl === uri)) {
      skipped += 1;
      duplicates += 1;
      continue;
    }
    batchHashes.add(fileHash);

    const item = {
      id: createId(),
      title: fileTitleFromName(name),
      type: getTypeForNativeScanKind(kind),
      category: getCategoryForNativeScanKind(kind, documentType),
      status: "Belum dibaca",
      collection: "Scan HP",
      tags: ["Scan HP"],
      notes: "File masuk dari scan storage HP dengan izin pengguna.",
      checklist: [],
      code: "",
      mediaUrl: "",
      nativeUri: uri,
      externalUri: uri,
      thumbnailUrl: nativeFile.thumbnailUri || nativeFile.thumbnailUrl || "",
      fileId: "",
      mediaKind: kind,
      mediaName: name,
      mediaType: nativeFile.mimeType || nativeFile.type || getMimeForFileExtension(name) || "",
      mediaSize: Number(nativeFile.size || 0),
      documentType,
      documentText: "",
      fileHash,
      dedupKey,
      nativePath: nativeFile.path || "",
      nativeModifiedAt: Number(nativeFile.modifiedAt || nativeFile.dateModified || 0),
      source: "storage-scan",
      scannedAt: now,
      favorite: false,
      archived: false,
      revisionHistory: [],
      uploadedAt: now,
      createdAt: now,
      updatedAt: now
    };

    createdItems.push(item);
    if (createdItems.length % 50 === 0) setScanProgress({ message: "Memasukkan file ke Library...", found: totalFound, imported: createdItems.length, skipped, duplicates, failed });
  }

  if (!createdItems.length) {
    finishScanProgress({ found: totalFound, imported: 0, duplicates, skipped, failed });
    return;
  }

  state.items = [...createdItems, ...state.items];
  saveItems();
  resetGridLimits();
  setView("library", false);
  render();
  finishScanProgress({ found: totalFound, imported: createdItems.length, duplicates, skipped, failed });
}

function isSupportedNativeScanFile(file) {
  const name = file?.name || file?.displayName || "";
  const mime = file?.mimeType || file?.type || "";
  const ext = getFileExtension(name);
  return SUPPORTED_SCAN_EXTENSIONS.has(ext) || mime.startsWith("image/") || mime.startsWith("video/") || isDocumentExtension(ext);
}

function buildNativeScanDedupKey(file) {
  const name = String(file?.name || file?.displayName || "").trim().toLowerCase();
  const size = Number(file?.size || 0);
  const mime = String(file?.mimeType || file?.type || "").trim().toLowerCase();
  const modified = Number(file?.modifiedAt || file?.dateModified || file?.lastModified || 0);
  const path = String(file?.path || file?.relativePath || file?.uri || file?.contentUri || "").trim().toLowerCase();
  return `native:${name}:${size}:${mime}:${modified}:${path}`;
}

function findDuplicateNativeFile(nativeFile, dedupKey = "") {
  const name = String(nativeFile?.name || nativeFile?.displayName || "").trim().toLowerCase();
  const size = Number(nativeFile?.size || 0);
  const mime = String(nativeFile?.mimeType || nativeFile?.type || "").trim().toLowerCase();
  const modified = Number(nativeFile?.modifiedAt || nativeFile?.dateModified || nativeFile?.lastModified || 0);
  const path = String(nativeFile?.path || nativeFile?.relativePath || "").trim().toLowerCase();
  return state.items.find((item) => {
    if (dedupKey && item.dedupKey === dedupKey) return true;
    const itemName = String(item.mediaName || item.title || "").trim().toLowerCase();
    const itemMime = String(item.mediaType || "").trim().toLowerCase();
    const itemPath = String(item.nativePath || "").trim().toLowerCase();
    const itemModified = Number(item.nativeModifiedAt || item.modifiedAt || 0);
    const sameBase = itemName === name && Number(item.mediaSize || 0) === size && itemMime === mime;
    if (!sameBase) return false;
    if (path && itemPath) return path === itemPath;
    return modified ? itemModified === modified : true;
  });
}

function getNativeScanKind(file) {
  const name = file?.name || file?.displayName || "";
  const mime = file?.mimeType || file?.type || "";
  const ext = getFileExtension(name);
  if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) return "image";
  if (mime.startsWith("video/") || ["mp4", "mkv", "webm", "ogg", "mov", "m4v", "3gp", "avi"].includes(ext)) return "video";
  return "document";
}

function isDocumentExtension(ext) {
  return ["pdf", "doc", "docx", "md", "txt", "xls", "xlsx", "csv", "ppt", "pptx"].includes(ext);
}

function getTypeForNativeScanKind(kind) {
  if (kind === "image") return "Gambar Chart";
  if (kind === "video") return "Video Pembelajaran";
  return "Dokumen";
}

function getCategoryForNativeScanKind(kind, documentType = "") {
  if (kind === "image") return "Gambar Chart";
  if (kind === "video") return "Video";
  if (kind === "document") return getCategoryForDocumentType(documentType);
  return "Dokumen";
}


function syncTypeFields() {
  const type = dom.typeInput.value;
  dom.codeField.hidden = type !== "Kode Indikator";

  if (type === "Kode Indikator") {
    dom.categoryInput.value = "Indikator";
  } else if (type === "Gambar Chart") {
    dom.categoryInput.value = "Gambar Chart";
  } else if (type === "Video Pembelajaran") {
    dom.categoryInput.value = "Video";
  } else if (type === "Dokumen" && !["Dokumen", "PDF", "Markdown", "Word", "Excel", "PowerPoint"].includes(dom.categoryInput.value)) {
    dom.categoryInput.value = "Dokumen";
  }
}

async function handleFilePick() {
  const files = [...(dom.fileInput.files || [])];
  dom.formMessage.textContent = "";

  if (!files.length) {
    state.pendingMedia = null;
    state.autoTitleFromFile = false;
    revokePreviewObjectUrl();
    dom.fileMeta.textContent = "PNG, JPG, WEBP, MP4, MKV, WEBM, MD, TXT, DOC, DOCX, PDF, XLS, XLSX, CSV, PPT, PPTX";
    updatePreviewFromUrl();
    return;
  }

  try {
    const pendingFiles = [];
    const batchHashes = new Set();
    for (const file of files) {
      const pending = await makePendingMedia(file, { compressImage: dom.compressImageInput?.checked });
      if (!pending) continue;
      const duplicate = findDuplicateByHash(pending.fileHash);
      if (pending.fileHash && ((duplicate && duplicate.id !== dom.itemId.value) || batchHashes.has(pending.fileHash))) {
        dom.formMessage.textContent = `File "${file.name}" sudah ada di Library.`;
        window.showToast?.(`File "${file.name}" sudah ada di library.`);
        dom.fileInput.value = "";
        return;
      }
      if (pending.fileHash) batchHashes.add(pending.fileHash);
      pendingFiles.push(pending);
    }

    if (!pendingFiles.length) {
      state.pendingMedia = null;
      clearPreview();
      dom.formMessage.textContent = "Format file belum didukung.";
      window.showToast?.("Format file belum didukung.");
      return;
    }

    state.pendingMedia = pendingFiles[0];
    state.pendingMedia.files = pendingFiles;
    revokePreviewObjectUrl();
    state.previewObjectUrl = URL.createObjectURL(pendingFiles[0].file);
    pendingFiles[0].objectUrl = state.previewObjectUrl;
    dom.fileMeta.textContent = pendingFiles.length === 1
      ? `${pendingFiles[0].name} • ${formatBytes(pendingFiles[0].size)}`
      : `${pendingFiles.length} file dipilih`;
    if (!dom.itemId.value && !dom.titleInput.value.trim()) {
      dom.titleInput.value = pendingFiles.length === 1
        ? fileTitleFromName(pendingFiles[0].name)
        : `${pendingFiles.length} file dipilih`;
      state.autoTitleFromFile = true;
    }
    updatePreview(pendingFiles[0].objectUrl, pendingFiles[0].kind, pendingFiles[0]);
    applyPendingMediaType(pendingFiles[0]);
    window.showToast?.(`File "${pendingFiles[0].name}" siap disimpan.`);
  } catch (err) {
    console.error("handleFilePick error:", err);
    state.pendingMedia = null;
    clearPreview();
    dom.formMessage.textContent = "File tidak bisa dibaca.";
    window.showToast?.("File tidak bisa dibaca.");
  }
}

async function handleMediaDirectUpload(event) {
  const files = [...(event.target.files || [])];
  if (!files.length) return;

  window.showToast?.("Memproses upload media...");
  let uploadedCount = 0;
  let skippedDuplicates = 0;
  const now = new Date().toISOString();
  const createdItems = [];
  const createdFileIds = [];

  try {
    for (const file of files) {
      if (file.size > 200 * 1024 * 1024) {
        window.showToast?.(`⚠️ File "${file.name}" terlalu besar (>200MB) untuk penyimpanan web browser.`);
        continue;
      }
      const pending = await makePendingMedia(file, { compressImage: dom.compressImageInput?.checked });
      if (!pending) continue;

      if (pending.fileHash && findDuplicateByHash(pending.fileHash)) {
        skippedDuplicates++;
        continue;
      }

      const id = createId();
      const fileId = createId();
      const itemType = getTypeForPendingMedia(pending);
      const category = getCategoryForPendingMedia(pending);
      const title = fileTitleFromName(pending.name);

      const item = {
        id,
        title,
        type: itemType,
        category,
        status: "Selesai dibaca",
        collection: "Media",
        tags: [itemType.toLowerCase(), "media"],
        notes: `File ${pending.name} diupload ke Media.`,
        checklist: [],
        code: "",
        mediaUrl: "",
        fileId,
        mediaKind: pending.kind,
        mediaName: pending.name,
        mediaType: pending.type,
        mediaSize: pending.size,
        documentType: pending.documentType || "",
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        favorite: false,
        archived: false,
        revisionHistory: [],
        uploadedAt: now,
        createdAt: now,
        updatedAt: now
      };

      await putFileRecord({
        id: fileId,
        itemId: id,
        blob: pending.file,
        name: pending.name,
        type: pending.type,
        size: pending.size,
        kind: pending.kind,
        documentType: pending.documentType || "",
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        uploadedAt: now
      });

      createdFileIds.push(fileId);
      createdItems.push(item);
      uploadedCount++;
    }

    if (createdItems.length > 0) {
      state.items = [...createdItems, ...state.items];
      if (state.mediaType !== "Semua") {
        const firstType = getItemFileType(createdItems[0]);
        if (firstType !== state.mediaType) {
          state.mediaType = "Semua";
          renderPills();
        }
      }
      await saveItems();
      render();
      window.showToast?.(`✅ ${uploadedCount} media berhasil ditambahkan!`);
    } else if (skippedDuplicates > 0) {
      window.showToast?.("⚠️ File sudah pernah ada di media/library.");
    } else {
      window.showToast?.("Format file belum didukung.");
    }
  } catch (error) {
    console.error("Direct media upload error:", error);
    await Promise.all(createdFileIds.map((fileId) => deleteFileRecord(fileId).catch(() => {})));
    const isQuota = error?.name === "QuotaExceededError" || /quota|storage/i.test(error?.message || "");
    const msg = isQuota
      ? "❌ Gagal: Memori browser web lokal penuh. Coba gunakan video lebih kecil (<50MB)."
      : "❌ Gagal menyimpan media. Pastikan format video MP4 (H.264).";
    window.showToast?.(msg);
  } finally {
    if (dom.mediaDirectFileInput) dom.mediaDirectFileInput.value = "";
  }
}

async function makePendingMedia(file, options = {}) {
  let workingFile = file;
  let compressed = false;
  if (options.compressImage && isImageFile(file) && file.size > 450 * 1024) {
    const compressedBlob = await compressImageFile(file).catch(() => null);
    if (compressedBlob && compressedBlob.size < file.size) {
      workingFile = new File([compressedBlob], file.name.replace(/\.[^.]+$/, ".webp"), { type: compressedBlob.type || "image/webp" });
      compressed = true;
    }
  }
  const fileHash = await hashBlob(workingFile).catch(() => `${workingFile.name}:${workingFile.size}:${workingFile.lastModified || 0}`);

  if (isImageFile(workingFile)) {
    return {
      file: workingFile,
      kind: "image",
      name: workingFile.name,
      type: workingFile.type || getMimeForFileExtension(workingFile.name) || "image/*",
      size: workingFile.size,
      objectUrl: "",
      fileHash,
      compressed,
      documentText: ""
    };
  }

  if (isVideoFile(workingFile)) {
    return {
      file: workingFile,
      kind: "video",
      name: workingFile.name,
      type: workingFile.type || getMimeForFileExtension(workingFile.name) || "video/*",
      size: workingFile.size,
      objectUrl: "",
      fileHash,
      compressed,
      documentText: ""
    };
  }

  if (isDocumentFile(workingFile)) {
    const documentType = getDocumentTypeFromFile(workingFile);
    const textPreview = documentType === "Markdown" ? await readAsText(workingFile) : "";
    const documentText = await extractDocumentTextFromBlob(workingFile, documentType).catch(() => textPreview || "");
    return {
      file: workingFile,
      kind: "document",
      name: workingFile.name,
      type: workingFile.type || getMimeForDocumentType(documentType),
      size: workingFile.size,
      objectUrl: "",
      documentType,
      textPreview,
      documentText,
      fileHash,
      compressed
    };
  }

  return null;
}

function applyPendingMediaType(pending) {
  if (pending.kind === "image") {
    if (dom.typeInput.value === "Materi Trading") dom.typeInput.value = "Gambar Chart";
  } else if (pending.kind === "video") {
    dom.typeInput.value = "Video Pembelajaran";
  } else if (pending.kind === "document") {
    dom.typeInput.value = "Dokumen";
    dom.categoryInput.value = getCategoryForDocumentType(pending.documentType);
  }
  syncTypeFields();
}

function updatePreviewFromUrl() {
  if (state.pendingMedia?.file) return;
  const url = dom.mediaUrlInput.value.trim();
  updatePreview(url, inferMediaKind({ mediaUrl: url, type: dom.typeInput.value, category: dom.categoryInput.value }), {
    mediaUrl: url,
    type: dom.typeInput.value,
    category: dom.categoryInput.value
  });
}

function updatePreview(source, kind, item = {}) {
  clearPreview();
  if (!source) return;

  const mediaKind = kind || inferMediaKind({ mediaUrl: source, type: dom.typeInput.value, category: dom.categoryInput.value });
  let media;

  if (mediaKind === "image") {
    media = document.createElement("img");
    media.alt = dom.titleInput.value || "Gambar";
  } else if (mediaKind === "video") {
    media = document.createElement("video");
    media.controls = true;
    media.playsInline = true;
    media.preload = "metadata";
  } else if (mediaKind === "document") {
    renderDocumentPreview(dom.formPreview, {
      ...item,
      objectUrl: source
    });
    dom.formPreview.hidden = false;
    return;
  } else {
    return;
  }

  media.src = source;
  dom.formPreview.append(media);
  dom.formPreview.hidden = false;
}

function clearPreview() {
  dom.formPreview.replaceChildren();
  dom.formPreview.hidden = true;
}

async function saveForm(event) {
  event.preventDefault();
  if (!dom.itemId.value && state.pendingMedia?.files?.length > 1) {
    await saveMultipleFileItems();
    return;
  }

  const id = dom.itemId.value || createId();
  const existing = state.items.find((item) => item.id === id);
  const now = new Date().toISOString();
  const mediaUrl = dom.mediaUrlInput.value.trim();
  const pending = state.pendingMedia;
  if (!existing && pending?.fileHash && findDuplicateByHash(pending.fileHash)) {
    dom.formMessage.textContent = "File duplikat terdeteksi. File ini sudah ada di library.";
    return;
  }
  const mediaUrlChanged = Boolean(existing) && mediaUrl !== (existing.mediaUrl || "");
  const keepExistingFile = Boolean(existing?.fileId) && !pending?.file && !(mediaUrlChanged && mediaUrl);
  const fileId = pending?.file ? createId() : keepExistingFile ? existing.fileId : "";
  const mediaKind = pending?.kind
    || (keepExistingFile ? existing?.mediaKind : "")
    || inferMediaKind({ mediaUrl, type: dom.typeInput.value, category: dom.categoryInput.value })
    || (!mediaUrlChanged ? existing?.mediaKind : "")
    || "";
  const mediaName = pending?.name
    || (keepExistingFile ? existing?.mediaName : "")
    || fileNameFromUrl(mediaUrl);
  const mediaType = pending?.type || (keepExistingFile ? existing?.mediaType : "");
  const mediaSize = pending?.size || (keepExistingFile ? existing?.mediaSize : 0) || 0;
  const documentType = pending?.documentType
    || (mediaKind === "document" ? getDocumentType({ mediaUrl, mediaName, mediaType, category: dom.categoryInput.value }) : "");
  const uploadedAt = pending?.file ? now : existing?.uploadedAt || now;

  const item = {
    id,
    title: dom.titleInput.value.trim(),
    type: dom.typeInput.value,
    category: dom.categoryInput.value,
    status: dom.statusInput.value,
    collection: dom.collectionInput.value.trim(),
    tags: parseTags(dom.tagsInput.value),
    notes: dom.notesInput.value.trim(),
    checklist: parseChecklistText(dom.checklistInput.value),
    code: dom.codeField.hidden ? "" : dom.codeInput.value.trim(),
    mediaUrl,
    fileId,
    mediaKind,
    mediaName,
    mediaType,
    mediaSize,
    documentType,
    documentText: pending?.documentText || existing?.documentText || "",
    fileHash: pending?.fileHash || existing?.fileHash || "",
    favorite: Boolean(existing?.favorite),
    archived: Boolean(existing?.archived),
    revisionHistory: buildRevisionHistory(existing, now),
    uploadedAt,
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };

  try {
    if (pending?.file) {
      await putFileRecord({
        id: fileId,
        itemId: id,
        blob: pending.file,
        name: mediaName,
        type: mediaType,
        size: mediaSize,
        kind: mediaKind,
        documentType,
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        uploadedAt
      });
    }

    const nextItems = existing
      ? state.items.map((entry) => entry.id === id ? item : entry)
      : [item, ...state.items];

    saveItems(nextItems);
    state.items = nextItems;
    closeForm();
    render();

    if (existing?.fileId && existing.fileId !== fileId && (pending?.file || mediaUrlChanged)) {
      deleteFileRecord(existing.fileId).catch(() => {});
    }
  } catch {
    if (pending?.file && fileId) {
      deleteFileRecord(fileId).catch(() => {});
    }
    dom.formMessage.textContent = "File belum tersimpan. Ruang penyimpanan browser mungkin penuh.";
  }
}

async function saveMultipleFileItems() {
  const pendingFiles = state.pendingMedia?.files || [];
  const now = new Date().toISOString();
  const baseTitle = dom.titleInput.value.trim();
  const useFileNamesOnly = state.autoTitleFromFile;
  const notes = dom.notesInput.value.trim();
  const status = dom.statusInput.value;
  const mediaUrl = dom.mediaUrlInput.value.trim();
  const createdItems = [];
  const createdFileIds = [];

  try {
    for (const pending of pendingFiles) {
      if (pending.fileHash && findDuplicateByHash(pending.fileHash)) continue;
      const id = createId();
      const fileId = createId();
      const itemType = getTypeForPendingMedia(pending);
      const category = getCategoryForPendingMedia(pending);
      const documentType = pending.documentType || "";
      const item = {
        id,
        title: useFileNamesOnly ? fileTitleFromName(pending.name) : (baseTitle ? `${baseTitle} - ${pending.name}` : fileTitleFromName(pending.name)),
        type: itemType,
        category,
        status,
        collection: dom.collectionInput.value.trim(),
        tags: parseTags(dom.tagsInput.value),
        notes,
        checklist: parseChecklistText(dom.checklistInput.value),
        code: "",
        mediaUrl,
        fileId,
        mediaKind: pending.kind,
        mediaName: pending.name,
        mediaType: pending.type,
        mediaSize: pending.size,
        documentType,
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        favorite: false,
        archived: false,
        revisionHistory: [],
        uploadedAt: now,
        createdAt: now,
        updatedAt: now
      };

      await putFileRecord({
        id: fileId,
        itemId: id,
        blob: pending.file,
        name: pending.name,
        type: pending.type,
        size: pending.size,
        kind: pending.kind,
        documentType,
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        uploadedAt: now
      });

      createdFileIds.push(fileId);
      createdItems.push(item);
    }

    state.items = [...createdItems, ...state.items];
    saveItems();
    closeForm();
    render();
  } catch {
    await Promise.all(createdFileIds.map((fileId) => deleteFileRecord(fileId).catch(() => {})));
    dom.formMessage.textContent = "Sebagian file belum tersimpan. Ruang penyimpanan browser mungkin penuh.";
  }
}

function getTypeForPendingMedia(pending) {
  if (pending.kind === "image") return "Gambar Chart";
  if (pending.kind === "video") return "Video Pembelajaran";
  if (pending.kind === "document") return "Dokumen";
  return dom.typeInput.value;
}

function getCategoryForPendingMedia(pending) {
  if (pending.kind === "image") return "Gambar Chart";
  if (pending.kind === "video") return "Video";
  if (pending.kind === "document") return getCategoryForDocumentType(pending.documentType);
  return dom.categoryInput.value;
}

async function updatePreviewForItem(item) {
  const source = getMediaSource(item);
  if (source) {
    updatePreview(source, item.mediaKind || inferMediaKind(item), item);
    return;
  }

  if (!item.fileId) {
    clearPreview();
    return;
  }

  const url = await loadItemObjectUrl(item, "preview");
  if (url && dom.itemId.value === item.id) updatePreview(url, item.mediaKind || inferMediaKind(item), item);
}

async function deleteCurrentItem() {
  const id = dom.itemId.value;
  if (!id) return;
  const deleted = await deleteItem(id);
  if (deleted) closeForm();
}

async function deleteItem(id, options = {}) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return false;
  if (!options.skipConfirm) {
    const confirmed = await openJournalConfirmDialog({
      title: "Hapus Item",
      message: `Hapus "${item.title}" dari aplikasi?`,
      confirmLabel: "Hapus"
    });
    if (!confirmed) return false;
  }
  return deleteItemsByIds([id]);
}

async function deleteItemsByIds(ids) {
  const uniqueIds = [...new Set(ids)].filter(Boolean);
  if (!uniqueIds.length) return false;
  const selectedItems = state.items.filter((item) => uniqueIds.includes(item.id));
  try {
    await Promise.all(selectedItems.map((item) => item.fileId ? deleteFileRecord(item.fileId) : Promise.resolve()));
  } catch {
    window.showToast("Sebagian file belum bisa dihapus dari IndexedDB.");
    return false;
  }
  state.items = state.items.filter((entry) => !uniqueIds.includes(entry.id));
  saveItems();
  resetGridLimits();
  render();
  return true;
}

async function copyTextSafe(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

async function copyCode(item, button) {
  if (!item.code) return;
  const ok = await copyTextSafe(item.code);
  pulseButton(button, ok ? "Tersalin" : "Gagal");
  if (!ok) window.showToast("Gagal menyalin kode. Pilih teks lalu salin manual.");
}

async function showDocument(item) {
  await showFullscreenViewer(item);
}

async function showFullscreenViewer(item) {
  if (!canOpenFullscreen(item)) return;

  state.activeFullscreenItem = item;
  state.viewerStatusChanged = false;
  dom.fullscreenStage.classList.remove("is-reader-stage");
  dom.fullscreenTitle.textContent = item.title || getDocumentName(item) || "Media";
  dom.fullscreenMeta.textContent = getFullscreenMeta(item);
  dom.fullscreenStage.replaceChildren(makeFullscreenLoading());

  if (typeof dom.fullscreenDialog.showModal === "function") {
    dom.fullscreenDialog.showModal();
  } else {
    dom.fullscreenDialog.setAttribute("open", "");
  }

  await renderFullscreenContent(item);
  updateFullscreenImageNav();
  updateFullscreenAnalyzeButton();
}

function handleGlobalFullscreenControlClick(event) {
  const target = event.target;
  if (!target || !dom.fullscreenDialog?.open) return;
  const closeBtn = target.closest?.("#fullscreenCloseBtn, #fullscreenBackBtn, #fullscreenExitBtn");
  if (closeBtn) {
    event.preventDefault();
    event.stopPropagation();
    closeFullscreenViewer();
    return;
  }
  const analyzeBtn = target.closest?.("#fullscreenAnalyzeBtn");
  if (analyzeBtn) {
    event.preventDefault();
    event.stopPropagation();
    analyzeActiveChart();
    return;
  }
  const deleteBtn = target.closest?.("#fullscreenDeleteBtn");
  if (deleteBtn) {
    event.preventDefault();
    event.stopPropagation();
    deleteActiveFullscreenItem();
  }
}

function closeFullscreenViewer() {
  const media = dom.fullscreenStage.querySelector("video, audio");
  if (media) media.pause();
  dom.fullscreenStage.replaceChildren();
  dom.fullscreenStage.classList.remove("is-reader-stage");
  dom.fullscreenDialog.classList.remove("is-video-feed");
  document.documentElement.classList.remove("is-video-feed-open");
  document.body.classList.remove("is-video-feed-open");
  if (window.__videoFeedObserver) {
    window.__videoFeedObserver.disconnect();
    window.__videoFeedObserver = null;
  }
  if (dom.fullscreenAnalysis) { dom.fullscreenAnalysis.hidden = true; dom.fullscreenAnalysis.textContent = ""; }
  state.activeFullscreenItem = null;
  state.touchStartX = 0;
  revokeFullscreenObjectUrl();
  revokeFullscreenFeedObjectUrls();

  if (dom.fullscreenDialog.open && typeof dom.fullscreenDialog.close === "function") {
    dom.fullscreenDialog.close();
  } else {
    dom.fullscreenDialog.removeAttribute("open");
  }
  if (state.viewerStatusChanged) {
    state.viewerStatusChanged = false;
    render();
  }
}

async function deleteActiveFullscreenItem() {
  const item = state.activeFullscreenItem;
  if (!item?.id) return;
  const confirmed = await openJournalConfirmDialog({
    title: "Hapus File",
    message: `Hapus "${item.title || item.mediaName || "file ini"}" dari aplikasi?`,
    confirmLabel: "Hapus"
  });
  if (!confirmed) return;

  if (item.isJournalAttachment || item.journalId || String(item.id).includes(":")) {
    const parsed = getJournalAttachmentTarget(item);
    if (parsed?.journalId && parsed?.fileId) {
      closeFullscreenViewer();
      await removeJournalAttachment(parsed.journalId, parsed.fileId, { skipConfirm: true });
      return;
    }
  }

  const id = item.id;
  closeFullscreenViewer();
  await deleteItem(id, { skipConfirm: true });
}

async function renderFullscreenContent(item) {
  const mediaKind = item.mediaKind || inferMediaKind(item);
  const documentType = getDocumentType(item);

  if (mediaKind === "image") {
    const source = await getFullscreenSource(item);
    if (!source) return renderFullscreenError("Gambar belum bisa dimuat.");

    const image = document.createElement("img");
    image.className = "fullscreen-image";
    image.alt = item.title || "Gambar";
    image.src = source;
    dom.fullscreenStage.replaceChildren(image);
    setupImageCompletionTracking(item);
    return;
  }

  if (mediaKind === "video") {
    await renderVideoFeed(item);
    return;
  }

  if (documentType === "Markdown") {
    try {
      const raw = await readItemText(item) || "Markdown kosong.";
      const reader = createProfessionalReader(item, raw, { sourceType: "Markdown" });
      dom.fullscreenStage.classList.add("is-reader-stage");
      dom.fullscreenStage.replaceChildren(reader);
      setupReadableCompletionTracking(reader, item);
    } catch {
      renderFullscreenError("Markdown belum bisa dimuat.");
    }
    return;
  }

  if (documentType === "PDF") {
    renderFullscreenDocumentSummary(item);
    return;
  }

  if (documentType === "Word") {
    await renderDocxReader(item);
    return;
  }

  renderFullscreenDocumentSummary(item);
}



function markItemCompleted(item) {
  if (!item?.id || String(item.id).includes(":")) return;
  const index = state.items.findIndex((entry) => entry.id === item.id);
  if (index < 0 || state.items[index].status === "Selesai") return;
  state.items[index] = { ...state.items[index], status: "Selesai", updatedAt: new Date().toISOString() };
  if (state.activeFullscreenItem?.id === item.id) state.activeFullscreenItem = state.items[index];
  state.viewerStatusChanged = true;
  saveItems();
}

function setupVideoCompletionTracking(video, item) {
  const complete = () => markItemCompleted(item);
  video.addEventListener("ended", complete);
  video.addEventListener("timeupdate", () => {
    if (video.duration && Number.isFinite(video.duration) && video.currentTime / video.duration >= 0.98) complete();
  });
}

function setupImageCompletionTracking(item) {
  const itemId = item?.id;
  window.setTimeout(() => {
    if (state.activeFullscreenItem?.id === itemId) markItemCompleted(item);
  }, 3500);
}

function setupReadableCompletionTracking(element, item) {
  if (!element) return;
  const completeIfRead = () => {
    if (element.scrollTop + element.clientHeight >= element.scrollHeight - 32) markItemCompleted(item);
  };
  element.addEventListener("scroll", completeIfRead, { passive: true });
  window.setTimeout(() => {
    if (element.scrollHeight <= element.clientHeight + 32) markItemCompleted(item);
  }, 3500);
  window.setTimeout(completeIfRead, 600);
}

function queueNativeThumbnail(item, element) {
  const nativeUri = getNativeUri(item);
  if (!nativeUri || !element) return;
  const existing = getThumbnailSource(item);
  element.dataset.nativeThumbItemId = item.id;
  if (existing) {
    applyNativeThumbnailToDom(item.id, existing);
    return;
  }
  const observer = getNativeThumbnailObserver();
  observer.observe(element);
}

function getNativeThumbnailObserver() {
  if (state.nativeThumbnailObserver) return state.nativeThumbnailObserver;
  state.nativeThumbnailObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      state.nativeThumbnailObserver.unobserve(element);
      const item = state.items.find((entryItem) => entryItem.id === element.dataset.nativeThumbItemId);
      requestNativeThumbnail(item);
    });
  }, { rootMargin: "180px" });
  return state.nativeThumbnailObserver;
}

function requestNativeThumbnail(item) {
  const nativeUri = getNativeUri(item);
  if (!item?.id || !nativeUri || state.nativeThumbnailRequested.has(item.id)) return;
  if (!window.TradingStorageScanner || typeof window.TradingStorageScanner.requestThumbnail !== "function") return;
  state.nativeThumbnailRequested.add(item.id);
  try {
    window.TradingStorageScanner.requestThumbnail(item.id, nativeUri, item.mediaKind || inferMediaKind(item) || "");
  } catch {
    state.nativeThumbnailRequested.delete(item.id);
  }
}

function handleNativeThumbnailResult(event) {
  const detail = event?.detail || {};
  const itemId = detail.itemId || detail.id || "";
  if (!itemId) return;
  state.nativeThumbnailRequested.delete(itemId);
  const thumb = detail.thumbnailUri || detail.thumbnailUrl || "";
  if (!thumb) return;
  const index = state.items.findIndex((item) => item.id === itemId);
  if (index >= 0) {
    state.items[index] = { ...state.items[index], thumbnailUrl: thumb, updatedAt: state.items[index].updatedAt || new Date().toISOString() };
    saveItems();
  }
  applyNativeThumbnailToDom(itemId, toWebViewSource(thumb));
}

function applyNativeThumbnailToDom(itemId, thumb) {
  if (!itemId || !thumb) return;
  document.querySelectorAll(`[data-native-thumb-item-id="${CSS.escape(itemId)}"]`).forEach((element) => {
    element.classList.add("has-native-thumb", "has-video-thumb");
    element.style.backgroundImage = `linear-gradient(rgba(0,0,0,.10), rgba(0,0,0,.38)), url("${thumb}")`;
  });
}

function queueVideoThumbnail(item, button, source = "") {
  if (!item?.id || !button) return;
  const observer = getVideoThumbnailObserver();
  button.dataset.thumbnailItemId = item.id;
  if (source) button.dataset.thumbnailSource = source;
  observer.observe(button);
}

function getVideoThumbnailObserver() {
  if (state.videoThumbnailObserver) return state.videoThumbnailObserver;
  state.videoThumbnailObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const button = entry.target;
      state.videoThumbnailObserver.unobserve(button);
      const item = state.items.find((entryItem) => entryItem.id === button.dataset.thumbnailItemId);
      if (!item || item.videoThumb) return;
      state.videoThumbnailQueue.add(item.id);
      processVideoThumbnailQueue();
    });
  }, { rootMargin: "160px" });
  return state.videoThumbnailObserver;
}

async function processVideoThumbnailQueue() {
  if (state.videoThumbnailBusy) return;
  if (dom.fullscreenDialog?.open) {
    window.setTimeout(processVideoThumbnailQueue, 2000);
    return;
  }
  const nextId = state.videoThumbnailQueue.values().next().value;
  if (!nextId) return;
  state.videoThumbnailQueue.delete(nextId);
  const item = state.items.find((entry) => entry.id === nextId);
  if (!item || item.videoThumb) {
    processVideoThumbnailQueue();
    return;
  }
  state.videoThumbnailBusy = true;
  try {
    const thumb = await createVideoThumbnailForItem(item);
    if (thumb) {
      state.items = state.items.map((entry) => entry.id === item.id ? { ...entry, videoThumb: thumb } : entry);
      await saveItemsWithoutInsightRefresh();
      applyCachedVideoThumbnailToDom(item.id, thumb);
    }
  } catch {}
  state.videoThumbnailBusy = false;
  window.setTimeout(processVideoThumbnailQueue, 250);
}

async function saveItemsWithoutInsightRefresh(items = state.items) {
  const cleaned = items.map(cleanItemForStorage);
  const saved = await saveMetadataArray(ITEMS_META_RECORD, STORAGE_KEY, cleaned);
  invalidateRenderCache();
  return saved;
}

function applyCachedVideoThumbnailToDom(itemId, thumb) {
  document.querySelectorAll(`[data-thumbnail-item-id="${CSS.escape(itemId)}"]`).forEach((button) => {
    button.classList.add("has-video-thumb");
    button.style.backgroundImage = `linear-gradient(rgba(0,0,0,.12), rgba(0,0,0,.42)), url("${thumb}")`;
  });
}

async function createVideoThumbnailForItem(item) {
  let source = getMediaSource(item);
  let temporaryUrl = "";
  if (!source && item.fileId) {
    const record = await getFileRecord(item.fileId);
    if (!record?.blob) return "";
    temporaryUrl = URL.createObjectURL(record.blob);
    source = temporaryUrl;
  }
  if (!source) return "";
  try {
    return await captureVideoFrame(source);
  } finally {
    if (temporaryUrl) URL.revokeObjectURL(temporaryUrl);
  }
}

function captureVideoFrame(source) {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.crossOrigin = "anonymous";
    let done = false;
    const finish = (value = "") => {
      if (done) return;
      done = true;
      video.removeAttribute("src");
      video.load?.();
      resolve(value);
    };
    const capture = () => {
      if (!video.videoWidth || !video.videoHeight) return finish("");
      try {
        const canvas = document.createElement("canvas");
        const maxWidth = 260;
        const ratio = Math.min(1, maxWidth / video.videoWidth);
        canvas.width = Math.max(1, Math.round(video.videoWidth * ratio));
        canvas.height = Math.max(1, Math.round(video.videoHeight * ratio));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL("image/jpeg", 0.62));
      } catch {
        finish("");
      }
    };
    video.addEventListener("error", () => finish(""), { once: true });
    video.addEventListener("loadedmetadata", () => {
      try {
        const seekTime = Number.isFinite(video.duration) && video.duration > 1 ? Math.min(1, video.duration * 0.08) : 0;
        video.currentTime = seekTime;
      } catch {
        capture();
      }
    }, { once: true });
    video.addEventListener("seeked", capture, { once: true });
    video.addEventListener("loadeddata", () => window.setTimeout(capture, 120), { once: true });
    window.setTimeout(() => finish(""), 2600);
    video.src = source;
  });
}

function applyVideoThumbnail(video, source) {
  if (!video || !source) return;
  video.muted = true;
  video.preload = "metadata";
  let captured = false;
  const capture = () => {
    if (captured || !video.videoWidth || !video.videoHeight) return;
    try {
      captured = true;
      const canvas = document.createElement("canvas");
      const maxWidth = 480;
      const ratio = Math.min(1, maxWidth / video.videoWidth);
      canvas.width = Math.max(1, Math.round(video.videoWidth * ratio));
      canvas.height = Math.max(1, Math.round(video.videoHeight * ratio));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      video.poster = canvas.toDataURL("image/jpeg", 0.72);
      video.currentTime = 0;
    } catch {
      captured = true;
    }
  };
  video.addEventListener("loadeddata", capture, { once: true });
  video.addEventListener("seeked", capture, { once: true });
  video.addEventListener("loadedmetadata", () => {
    try {
      if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = Math.min(0.6, video.duration * 0.05);
    } catch {}
  }, { once: true });
  window.setTimeout(capture, 1800);
}

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getVisibleVideoItems() {
  return getFilteredItems(state.items).filter((item) => (item.mediaKind || inferMediaKind(item)) === "video");
}

async function renderVideoFeed(activeItem) {
  dom.fullscreenDialog.classList.add("is-video-feed");
  document.documentElement.classList.add("is-video-feed-open");
  document.body.classList.add("is-video-feed-open");

  const allVideos = getVisibleVideoItems();
  const otherVideos = allVideos.filter((v) => v.id !== activeItem.id);
  // Acak video selanjutnya secara random ala algoritma TikTok (maksimal 20 agar memori GPU tetap ringan)
  const shuffledOthers = shuffleArray(otherVideos).slice(0, 20);
  const feedItems = [activeItem, ...shuffledOthers];

  const feed = document.createElement("div");
  feed.className = "fullscreen-video-feed";

  // Mencegah bug reload / refresh halaman saat swipe ke bawah di mobile
  let touchStartY = 0;
  let touchStartX = 0;

  feed.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    }
  }, { passive: true });

  feed.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length === 1) {
      const deltaY = e.touches[0].clientY - touchStartY;
      const deltaX = Math.abs(e.touches[0].clientX - touchStartX);
      if (Math.abs(deltaY) > deltaX) {
        if (feed.scrollTop <= 0 && deltaY > 0) {
          e.preventDefault();
        }
      }
    }
  }, { passive: false });

  const panelMap = new Map();

  async function loadAndPlayPanelVideo(panel, videoItem, shouldPlay = true) {
    const video = panel.querySelector("video");
    if (!video) return;

    if (panel.dataset.sourceLoaded === "1") {
      if (shouldPlay && panel.dataset.userPaused !== "1") {
        const p = video.play();
        if (p !== undefined) {
          p.catch(() => {
            video.muted = true;
            const st = panel.querySelector(".video-sound-toggle");
            if (st) st.innerHTML = "🔇";
            video.play().catch(() => {});
          });
        }
      }
      return;
    }

    panel.dataset.sourceLoaded = "1";
    panel.classList.add("is-buffering");

    try {
      const source = await getFullscreenFeedSource(videoItem);
      if (!source) {
        panel.classList.remove("is-buffering");
        const error = panel.querySelector(".fullscreen-error") || document.createElement("div");
        error.className = "fullscreen-error";
        error.textContent = "Video belum bisa dimuat.";
        panel.append(error);
        return;
      }

      video.src = source;
      video.load();
      setupVideoCompletionTracking(video, videoItem);

      const playAttempt = () => {
        panel.classList.remove("is-buffering");
        if (panel.dataset.isActive === "1" && panel.dataset.userPaused !== "1" && shouldPlay) {
          const p = video.play();
          if (p !== undefined) {
            p.catch(() => {
              video.muted = true;
              const st = panel.querySelector(".video-sound-toggle");
              if (st) st.innerHTML = "🔇";
              video.play().catch(() => {});
            });
          }
        }
      };

      if (video.readyState >= 2) {
        playAttempt();
      } else {
        video.addEventListener("canplay", playAttempt, { once: true });
        video.addEventListener("loadeddata", playAttempt, { once: true });
      }
    } catch (err) {
      panel.classList.remove("is-buffering");
      console.warn("loadAndPlayPanelVideo error:", err);
    }
  }

  function unloadPanelVideo(panel) {
    const video = panel.querySelector("video");
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
      panel.dataset.sourceLoaded = "0";
      panel.classList.remove("is-buffering");
    }
  }

  function createVideoPanel(videoItem) {
    const panel = document.createElement("section");
    panel.className = "fullscreen-video-panel";
    panel.dataset.id = videoItem.id;
    panel.dataset.userPaused = "0";

    const video = document.createElement("video");
    video.className = "fullscreen-video feed-video";
    video.playsInline = true;
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x5-playsinline", "true");
    video.setAttribute("playsinline", "true");
    video.loop = true;
    video.preload = "none";
    video.controls = false;
    video.removeAttribute("controls");

    const thumbSource = getThumbnailSource(videoItem);
    if (thumbSource) {
      video.poster = thumbSource;
    }

    // Buffering spinner
    const spinner = document.createElement("div");
    spinner.className = "video-buffering-spinner";

    // Center play indicator icon
    const playIndicator = document.createElement("div");
    playIndicator.className = "video-play-indicator";
    playIndicator.innerHTML = `▶`;

    // Overlay Caption & Meta
    const overlay = document.createElement("div");
    overlay.className = "fullscreen-video-overlay";

    const title = videoItem.title || videoItem.mediaName || "Video Edukasi";
    const category = videoItem.category || "Media";
    const tags = Array.isArray(videoItem.tags) && videoItem.tags.length ? `#${videoItem.tags.slice(0, 3).join(" #")}` : "";

    overlay.innerHTML = `
      <div class="video-overlay-info">
        <h3 class="video-overlay-title">${escapeHtml(title)}</h3>
        <div class="video-overlay-meta">
          <span class="video-overlay-tag">${escapeHtml(category)}</span>
          ${tags ? `<span>${escapeHtml(tags)}</span>` : ""}
        </div>
      </div>
    `;

    // Slim bottom progress bar
    const progressBar = document.createElement("div");
    progressBar.className = "video-progress-bar";
    const progressFill = document.createElement("div");
    progressFill.className = "video-progress-fill";
    progressBar.append(progressFill);

    progressBar.addEventListener("click", (e) => {
      e.stopPropagation();
      const rect = progressBar.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, clickX / rect.width));
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = ratio * video.duration;
      }
    });

    // Floating Sound Toggle
    const soundToggle = document.createElement("button");
    soundToggle.type = "button";
    soundToggle.className = "video-sound-toggle";
    soundToggle.setAttribute("aria-label", "Toggle Suara");
    soundToggle.innerHTML = "🔊";

    soundToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      video.muted = !video.muted;
      soundToggle.innerHTML = video.muted ? "🔇" : "🔊";
    });

    video.addEventListener("volumechange", () => {
      soundToggle.innerHTML = video.muted ? "🔇" : "🔊";
    });

    video.addEventListener("waiting", () => {
      panel.classList.add("is-buffering");
    });

    video.addEventListener("playing", () => {
      panel.classList.remove("is-buffering");
      playIndicator.classList.remove("is-visible");
    });

    video.addEventListener("play", () => {
      playIndicator.classList.remove("is-visible");
    });

    video.addEventListener("pause", () => {
      if (panel.dataset.isActive === "1" && panel.dataset.userPaused === "1") {
        playIndicator.classList.add("is-visible");
      }
    });

    // Tap to Play/Pause with swipe detection
    let touchMoved = false;
    let startY = 0;
    let startX = 0;

    panel.addEventListener("touchstart", (e) => {
      if (e.touches && e.touches.length === 1) {
        touchMoved = false;
        startY = e.touches[0].clientY;
        startX = e.touches[0].clientX;
      }
    }, { passive: true });

    panel.addEventListener("touchmove", (e) => {
      if (e.touches && e.touches.length === 1) {
        const dy = Math.abs(e.touches[0].clientY - startY);
        const dx = Math.abs(e.touches[0].clientX - startX);
        if (dy > 10 || dx > 10) {
          touchMoved = true;
        }
      }
    }, { passive: true });

    // ONLY one click listener on panel (never on both video and panel to avoid double-activation)
    panel.addEventListener("click", (e) => {
      if (touchMoved) return;
      if (e.target.closest(".video-sound-toggle, .fullscreen-bar, .video-progress-bar, button")) return;
      e.stopPropagation();

      if (video.paused) {
        panel.dataset.userPaused = "0";
        const p = video.play();
        if (p !== undefined) p.catch(() => {});
        playIndicator.classList.remove("is-visible");
      } else {
        panel.dataset.userPaused = "1";
        video.pause();
        playIndicator.classList.add("is-visible");
      }
    });

    video.addEventListener("timeupdate", () => {
      if (video.duration && Number.isFinite(video.duration)) {
        const pct = (video.currentTime / video.duration) * 100;
        progressFill.style.width = `${pct}%`;
      }
    });

    panel.append(video, spinner, playIndicator, overlay, progressBar, soundToggle);
    panelMap.set(panel, videoItem);
    return panel;
  }

  // Buat panel-panel video
  feedItems.forEach((item, index) => {
    const p = createVideoPanel(item);
    if (index === 0) p.dataset.isActive = "1";
    feed.append(p);
  });

  dom.fullscreenStage.replaceChildren(feed);

  // Load and play video pertama secara halus
  const initialPanel = feed.children[0];
  if (initialPanel) {
    loadAndPlayPanelVideo(initialPanel, activeItem, true);
  }

  // IntersectionObserver untuk auto play/pause saat swipe
  if (window.__videoFeedObserver) {
    window.__videoFeedObserver.disconnect();
  }

  let activeIndex = 0;

  window.__videoFeedObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const panel = entry.target;
      const video = panel.querySelector("video");
      const vItem = panelMap.get(panel);
      const panelIndex = Array.prototype.indexOf.call(feed.children, panel);

      if (entry.isIntersecting) {
        panel.dataset.isActive = "1";
        activeIndex = panelIndex;

        if (vItem) {
          state.activeFullscreenItem = vItem;
          dom.fullscreenTitle.textContent = vItem.title || "Video";
          dom.fullscreenMeta.textContent = getFullscreenMeta(vItem);
        }

        loadAndPlayPanelVideo(panel, vItem, true);
      } else {
        panel.dataset.isActive = "0";
        panel.dataset.userPaused = "0";
        if (video) {
          video.pause();
        }
        const indicator = panel.querySelector(".video-play-indicator");
        if (indicator) indicator.classList.remove("is-visible");

        // Jika jarak panel > 2 dari video yang sedang aktif, lepaskan source untuk menghemat decoder GPU hardware!
        if (Math.abs(panelIndex - activeIndex) > 2) {
          unloadPanelVideo(panel);
        }
      }
    });
  }, {
    root: feed,
    threshold: 0.65
  });

  Array.from(feed.children).forEach((panel) => {
    window.__videoFeedObserver.observe(panel);
  });
}

async function getFullscreenFeedSource(item) {
  const source = getMediaSource(item);
  if (source) return source;
  const nativeSource = getNativeWebViewSource(item);
  if (nativeSource) return nativeSource;
  if (!item.fileId) return "";
  const record = await getFileRecord(item.fileId);
  if (!record?.blob) return "";
  let blob = record.blob;
  const mime = record.type || item.mediaType || "video/mp4";
  if (!blob.type || blob.type === "application/octet-stream") {
    blob = new Blob([blob], { type: mime });
  }
  const url = URL.createObjectURL(blob);
  state.fullscreenFeedObjectUrls.add(url);
  return url;
}

function revokeFullscreenFeedObjectUrls() {
  state.fullscreenFeedObjectUrls.forEach((url) => URL.revokeObjectURL(url));
  state.fullscreenFeedObjectUrls.clear();
}

function getVisibleImageItems() {
  return getFilteredItems(state.items).filter((item) => (item.mediaKind || inferMediaKind(item)) === "image");
}

function updateFullscreenImageNav() {
  const item = state.activeFullscreenItem;
  const isImage = item && (item.mediaKind || inferMediaKind(item)) === "image";
  const imageItems = isImage ? getVisibleImageItems() : [];
  const canNavigate = imageItems.length > 1;
  dom.fullscreenPrevBtn.hidden = !canNavigate;
  dom.fullscreenNextBtn.hidden = !canNavigate;
  if (dom.fullscreenDeleteBtn) dom.fullscreenDeleteBtn.hidden = !Boolean(state.activeFullscreenItem?.id);
}

async function showAdjacentImage(direction) {
  const current = state.activeFullscreenItem;
  if (!current || (current.mediaKind || inferMediaKind(current)) !== "image") return;
  const imageItems = getVisibleImageItems();
  if (imageItems.length < 2) return;
  const currentIndex = imageItems.findIndex((item) => item.id === current.id);
  const nextIndex = (currentIndex + direction + imageItems.length) % imageItems.length;
  const nextItem = imageItems[nextIndex];
  state.activeFullscreenItem = nextItem;
  dom.fullscreenTitle.textContent = nextItem.title || "Gambar";
  dom.fullscreenMeta.textContent = getFullscreenMeta(nextItem);
  dom.fullscreenStage.replaceChildren(makeFullscreenLoading());
  await renderFullscreenContent(nextItem);
  updateFullscreenImageNav();
  updateFullscreenAnalyzeButton();
}

function handleFullscreenTouchStart(event) {
  if (!event.changedTouches.length) return;
  state.touchStartX = event.changedTouches[0].clientX;
}

function handleFullscreenTouchEnd(event) {
  if (!event.changedTouches.length || !state.touchStartX) return;
  const deltaX = event.changedTouches[0].clientX - state.touchStartX;
  state.touchStartX = 0;
  if (Math.abs(deltaX) < 48) return;
  showAdjacentImage(deltaX < 0 ? 1 : -1);
}

async function getFullscreenSource(item) {
  const source = getMediaSource(item);
  if (source) return source;
  const nativeSource = getNativeWebViewSource(item);
  if (nativeSource) return nativeSource;
  const thumbSource = getThumbnailSource(item);
  if (thumbSource && (item.mediaKind || inferMediaKind(item)) === "image") return thumbSource;
  try {
    return await loadItemObjectUrl(item, "fullscreen");
  } catch {
    return "";
  }
}

function renderFullscreenDocumentSummary(item) {
  const summary = document.createElement("div");
  summary.className = "fullscreen-doc-summary";

  const mark = document.createElement("div");
  mark.className = "media-fallback document-fallback";
  mark.textContent = getDocumentMark(item);

  const title = document.createElement("h3");
  title.textContent = getDocumentName(item);

  const meta = document.createElement("p");
  meta.textContent = getFileMetaLine(item) || getDocumentType(item);

  const actions = document.createElement("div");
  actions.className = "fullscreen-doc-actions";

  const openButton = document.createElement("button");
  openButton.className = "primary-button";
  openButton.type = "button";
  openButton.textContent = "Buka";
  openButton.addEventListener("click", () => openFullscreenItemInNewTab(item));

  const downloadButton = document.createElement("button");
  downloadButton.className = "ghost-button";
  downloadButton.type = "button";
  downloadButton.textContent = "Download";
  downloadButton.addEventListener("click", () => downloadFullscreenItem(item));

  actions.append(downloadButton, openButton);
  summary.append(mark, title, meta, actions);
  dom.fullscreenStage.replaceChildren(summary);
}

function createProfessionalReader(item, rawText, options = {}) {
  const sourceType = options.sourceType || getDocumentType(item) || "Dokumen";
  const shell = document.createElement("article");
  shell.className = "professional-reader fullscreen-markdown";

  const tabs = document.createElement("div");
  tabs.className = "reader-tabs";
  const originalTab = document.createElement("button");
  originalTab.type = "button";
  originalTab.className = "reader-tab";
  originalTab.textContent = "Baca Asli";
  const cleanTab = document.createElement("button");
  cleanTab.type = "button";
  cleanTab.className = "reader-tab is-active";
  cleanTab.textContent = "Versi AI Rapi";
  tabs.append(originalTab, cleanTab);

  const head = document.createElement("header");
  head.className = "reader-head";
  const kicker = document.createElement("span");
  kicker.textContent = sourceType;
  const title = document.createElement("h1");
  title.textContent = cleanReaderTitle(item, rawText);
  const meta = document.createElement("p");
  meta.textContent = `${sourceType} • ${formatDate(item.updatedAt || item.createdAt)} • ${estimateReadTime(rawText)} menit baca`;
  head.append(kicker, title, meta);

  const body = document.createElement("div");
  body.className = "reader-body";
  const original = document.createElement("pre");
  original.className = "reader-original";
  original.textContent = rawText || "Dokumen kosong.";
  original.hidden = true;
  const clean = renderReadableMarkdown(rawText || "Dokumen kosong.");
  clean.className = "reader-clean";
  body.append(clean, original);

  originalTab.addEventListener("click", () => {
    original.hidden = false;
    clean.hidden = true;
    originalTab.classList.add("is-active");
    cleanTab.classList.remove("is-active");
  });
  cleanTab.addEventListener("click", () => {
    original.hidden = true;
    clean.hidden = false;
    cleanTab.classList.add("is-active");
    originalTab.classList.remove("is-active");
  });

  shell.append(tabs, head, body);
  return shell;
}

function cleanReaderTitle(item, rawText) {
  const firstHeading = String(rawText || "").split(/\n/).map((line) => line.trim()).find((line) => /^#{1,2}\s+/.test(line));
  return (firstHeading ? firstHeading.replace(/^#{1,6}\s+/, "") : item.title || getDocumentName(item) || "Materi").trim();
}

function estimateReadTime(text) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

function renderReadableMarkdown(rawText) {
  const container = document.createElement("div");
  const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
  let paragraph = [];
  let list = null;
  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    paragraph = [];
    if (!text) return;
    const p = document.createElement("p");
    p.textContent = stripInlineMarkdown(text);
    container.append(p);
  };
  const flushList = () => {
    if (list) {
      container.append(list);
      list = null;
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      return;
    }
    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = Math.min(3, heading[1].length + 1);
      const h = document.createElement(`h${level}`);
      h.textContent = stripInlineMarkdown(heading[2]);
      container.append(h);
      return;
    }
    if (/^>\s+/.test(trimmed)) {
      flushParagraph();
      flushList();
      const quote = document.createElement("blockquote");
      quote.textContent = stripInlineMarkdown(trimmed.replace(/^>\s+/, ""));
      container.append(quote);
      return;
    }
    const bullet = trimmed.match(/^[-*•]\s+(.+)$/) || trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (bullet) {
      flushParagraph();
      if (!list) list = document.createElement("ul");
      const li = document.createElement("li");
      li.textContent = stripInlineMarkdown(bullet[1]);
      list.append(li);
      return;
    }
    paragraph.push(trimmed);
  });
  flushParagraph();
  flushList();
  return container;
}

function stripInlineMarkdown(text) {
  return String(text || "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .trim();
}

function renderFullscreenError(message) {
  const box = document.createElement("div");
  box.className = "fullscreen-error";
  box.textContent = message;
  dom.fullscreenStage.replaceChildren(box);
}

function makeFullscreenLoading() {
  const loading = document.createElement("div");
  loading.className = "fullscreen-error";
  loading.textContent = "Memuat media...";
  return loading;
}

async function openFullscreenItemInNewTab(item) {
  const source = await getFullscreenSource(item);
  if (!source) return;
  const link = document.createElement("a");
  link.href = source;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
}

async function downloadFullscreenItem(item) {
  const source = await getFullscreenSource(item);
  if (!source) return;

  const link = document.createElement("a");
  link.href = source;
  link.download = item.mediaName || getFallbackDocumentName(item);
  document.body.append(link);
  link.click();
  link.remove();
}

function closeDocumentDialog() {
  state.activeDocument = null;
  dom.documentFrame.replaceChildren();
  revokeDocumentObjectUrl();
  if (dom.documentDialog.open && typeof dom.documentDialog.close === "function") {
    dom.documentDialog.close();
  } else {
    dom.documentDialog.removeAttribute("open");
  }
}

async function openActiveDocumentInNewTab() {
  const item = state.activeDocument;
  if (!item) return;
  const source = await getDocumentOpenSource(item);
  if (!source) return;
  const link = document.createElement("a");
  link.href = source;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
}

async function downloadActiveDocument() {
  const item = state.activeDocument;
  if (!item) return;
  const source = await getDocumentOpenSource(item);
  if (!source) return;

  const link = document.createElement("a");
  link.href = source;
  link.download = item.mediaName || getFallbackDocumentName(item);
  document.body.append(link);
  link.click();
  link.remove();
}

async function getDocumentOpenSource(item) {
  const source = getMediaSource(item);
  if (source) return source;
  const nativeSource = getNativeWebViewSource(item);
  if (nativeSource) return nativeSource;
  try {
    return await loadItemObjectUrl(item, "document");
  } catch {
    return "";
  }
}

async function renderDocumentPreview(container, item, expanded = false) {
  container.replaceChildren();
  const documentType = getDocumentType(item);
  const name = getDocumentName(item);

  if (documentType === "PDF") {
    const summary = document.createElement("div");
    summary.className = "document-summary";

    const mark = document.createElement("div");
    mark.className = "media-fallback document-fallback";
    mark.textContent = "PDF";

    const copy = document.createElement("div");
    copy.className = "document-summary-copy";

    const title = document.createElement("strong");
    title.textContent = name;

    const meta = document.createElement("span");
    meta.textContent = "PDF tersimpan • Reader dinonaktifkan";

    copy.append(title, meta);
    summary.append(mark, copy);
    container.append(summary);
    return;
  }

  if (documentType === "Markdown") {
    const preview = document.createElement("pre");
    preview.className = "document-text-preview";
    try {
      preview.textContent = item.textPreview || await readItemText(item) || "Markdown akan dibuka sebagai teks.";
    } catch {
      preview.textContent = "Markdown belum bisa dimuat.";
    }
    if (!expanded) preview.dataset.compact = "true";
    container.append(preview);
    return;
  }

  const summary = document.createElement("div");
  summary.className = "document-summary";

  const mark = document.createElement("div");
  mark.className = "media-fallback document-fallback";
  mark.textContent = getDocumentMark(item);

  const copy = document.createElement("div");
  copy.className = "document-summary-copy";

  const title = document.createElement("strong");
  title.textContent = name;

  const meta = document.createElement("span");
  meta.textContent = `${documentType} • ${item.mediaSize ? formatBytes(item.mediaSize) : "File dokumen"}`;

  copy.append(title, meta);
  summary.append(mark, copy);
  container.append(summary);
}

async function populateMarkdownPreview(item, preview) {
  try {
    const text = await readItemText(item);
    if (text) preview.textContent = text;
  } catch {
    preview.textContent = "Markdown belum bisa dimuat.";
  }
}

function isMediaItem(item) {
  return item.mediaKind === "image"
    || item.mediaKind === "video"
    || item.type === "Gambar Chart"
    || item.type === "Video Pembelajaran";
}

function canOpenFullscreen(item) {
  return isMediaItem(item) || isDocumentItem(item);
}

function getFullscreenMeta(item) {
  const mediaKind = item.mediaKind || inferMediaKind(item);
  if (mediaKind === "image") return "Gambar • Fullscreen";
  if (mediaKind === "video") return "Video • Fullscreen";
  if (isDocumentItem(item)) return `${getDocumentType(item)} • Fullscreen`;
  return "Media";
}

function isImageFile(file) {
  return file.type.startsWith("image/")
    || ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(getFileExtension(file.name));
}

function isVideoFile(file) {
  return file.type.startsWith("video/")
    || ["mp4", "mkv", "webm", "ogg", "mov", "m4v", "3gp", "avi"].includes(getFileExtension(file.name));
}

function isDocumentItem(item) {
  return item.mediaKind === "document"
    || item.type === "Dokumen"
    || ["Dokumen", "PDF", "Markdown", "Word", "Excel", "PowerPoint"].includes(item.category);
}

function isDocumentFile(file) {
  const extension = getFileExtension(file.name);
  return ["md", "txt", "pdf", "doc", "docx", "xls", "xlsx", "csv", "ppt", "pptx"].includes(extension)
    || [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/markdown",
      "text/plain"
    ].includes(file.type);
}

function getDocumentType(item) {
  if (item.documentType) return item.documentType;
  if (item.category === "PDF") return "PDF";
  if (item.category === "Markdown") return "Markdown";
  if (item.category === "Word") return "Word";
  if (item.category === "Excel") return "Excel";
  if (item.category === "PowerPoint") return "PowerPoint";

  const source = `${item.mediaName || ""} ${item.mediaUrl || ""} ${item.mediaType || ""}`.toLowerCase();
  if (source.includes("application/pdf") || /\.pdf(?:$|[?#\s])/.test(source)) return "PDF";
  if (source.includes("text/markdown") || source.includes("text/plain") || /\.(md|txt)(?:$|[?#\s])/.test(source)) return "Markdown";
  if (source.includes("application/msword") || source.includes("officedocument.wordprocessingml") || /\.docx?(?:$|[?#\s])/.test(source)) return "Word";
  if (source.includes("ms-excel") || source.includes("spreadsheetml") || source.includes("text/csv") || /\.(xls|xlsx|csv)(?:$|[?#\s])/.test(source)) return "Excel";
  if (source.includes("ms-powerpoint") || source.includes("presentationml") || /\.(ppt|pptx)(?:$|[?#\s])/.test(source)) return "PowerPoint";
  return "Dokumen";
}

function getDocumentTypeFromFile(file) {
  return getDocumentType({
    mediaName: file.name,
    mediaType: file.type
  });
}

function getDocumentMark(item) {
  const documentType = getDocumentType(item);
  if (documentType === "PDF") return "PDF";
  if (documentType === "Markdown") return "MD";
  if (documentType === "Word") return "DOC";
  if (documentType === "Excel") return "XLS";
  if (documentType === "PowerPoint") return "PPT";
  return "DOC";
}

function getCategoryForDocumentType(documentType) {
  if (["PDF", "Markdown", "Word", "Excel", "PowerPoint"].includes(documentType)) return documentType;
  return "Dokumen";
}

function getMimeForDocumentType(documentType) {
  if (documentType === "PDF") return "application/pdf";
  if (documentType === "Markdown") return "text/markdown";
  if (documentType === "Word") return "application/msword";
  if (documentType === "Excel") return "application/vnd.ms-excel";
  if (documentType === "PowerPoint") return "application/vnd.ms-powerpoint";
  return "application/octet-stream";
}

function getMimeForFileExtension(name = "") {
  const mimeByExtension = {
    gif: "image/gif",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    avi: "video/x-msvideo",
    m4v: "video/mp4",
    md: "text/markdown",
    mkv: "video/x-matroska",
    mov: "video/quicktime",
    mp4: "video/mp4",
    ogg: "video/ogg",
    pdf: "application/pdf",
    png: "image/png",
    svg: "image/svg+xml",
    webm: "video/webm",
    txt: "text/plain",
    webp: "image/webp",
    "3gp": "video/3gpp",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    csv: "text/csv",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  };
  return mimeByExtension[getFileExtension(name)] || "";
}

function getFallbackDocumentName(item) {
  const type = getDocumentType(item);
  const extension = type === "Markdown" ? "md" : type === "PowerPoint" ? "ppt" : type === "Excel" ? "xls" : type.toLowerCase();
  return `${(item.title || "dokumen").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "dokumen"}.${extension}`;
}

function getDocumentName(item) {
  return item.mediaName || fileNameFromUrl(item.mediaUrl) || "Dokumen";
}

function getFileMetaLine(item) {
  const name = item.mediaName || fileNameFromUrl(item.mediaUrl);
  if (!name) return "";
  const type = isDocumentItem(item) ? getDocumentType(item) : item.mediaType || item.mediaKind || item.type;
  const size = item.mediaSize ? ` • ${formatBytes(item.mediaSize)}` : "";
  return `${name} • ${type}${size}`;
}

function getFileExtension(name = "") {
  return String(name).split(".").pop().toLowerCase();
}

function fileNameFromUrl(url = "") {
  try {
    const pathname = new URL(url).pathname;
    return decodeURIComponent(pathname.split("/").pop() || "");
  } catch {
    return String(url).split("/").pop() || "";
  }
}

function fileTitleFromName(name = "") {
  const withoutExtension = String(name).replace(/\.[^.]+$/, "");
  return withoutExtension.replace(/[-_]+/g, " ").trim() || "File baru";
}

function decodeTextDataUrl(source = "") {
  if (!source.startsWith("data:")) return "";
  const commaIndex = source.indexOf(",");
  if (commaIndex < 0) return "";
  const meta = source.slice(0, commaIndex);
  const payload = source.slice(commaIndex + 1);
  try {
    if (!meta.includes(";base64")) return decodeURIComponent(payload);
    const binary = atob(payload);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

function pulseButton(button, label) {
  const original = button.textContent;
  button.textContent = label;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1200);
}

function readAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

function openFileDb() {
  if (!("indexedDB" in window)) {
    return Promise.reject(new Error("IndexedDB tidak tersedia."));
  }

  if (state.dbPromise) return state.dbPromise;

  state.dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(FILE_STORE)) {
        db.createObjectStore(FILE_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return state.dbPromise;
}

async function withFileStore(mode, action) {
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(FILE_STORE, mode);
    const store = transaction.objectStore(FILE_STORE);
    const request = action(store);
    let result;

    request.onsuccess = () => {
      result = request.result;
    };
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

function withMetadataStore(mode, action) {
  return openFileDb().then((db) => new Promise((resolve, reject) => {
    const transaction = db.transaction(META_STORE, mode);
    const store = transaction.objectStore(META_STORE);
    const request = action(store);
    let result;
    request.onsuccess = () => { result = request.result; };
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  }));
}

function putMetadataRecord(record) {
  return withMetadataStore("readwrite", (store) => store.put(record));
}

function getMetadataRecord(recordId) {
  return withMetadataStore("readonly", (store) => store.get(recordId));
}

function putFileRecord(record) {
  return withFileStore("readwrite", (store) => store.put(record));
}

function getFileRecord(fileId) {
  if (!fileId) return Promise.resolve(null);
  return withFileStore("readonly", (store) => store.get(fileId));
}

function deleteFileRecord(fileId) {
  if (!fileId) return Promise.resolve();
  return withFileStore("readwrite", (store) => store.delete(fileId));
}

async function loadItemObjectUrl(item, scope = "rendered") {
  const source = getMediaSource(item);
  if (source) return source;
  if (!item.fileId) return "";
  if (scope === "document" && state.documentObjectUrl && state.documentObjectUrlFileId === item.fileId) {
    return state.documentObjectUrl;
  }
  if (scope === "fullscreen" && state.fullscreenObjectUrl && state.fullscreenObjectUrlFileId === item.fileId) {
    return state.fullscreenObjectUrl;
  }

  const record = await getFileRecord(item.fileId);
  if (!record?.blob) return "";

  let blob = record.blob;
  if (record.type && blob.type !== record.type) {
    blob = new Blob([blob], { type: record.type });
  }

  const url = URL.createObjectURL(blob);
  if (scope === "preview") {
    revokePreviewObjectUrl();
    state.previewObjectUrl = url;
  } else if (scope === "document") {
    revokeDocumentObjectUrl();
    state.documentObjectUrl = url;
    state.documentObjectUrlFileId = item.fileId;
  } else if (scope === "fullscreen") {
    revokeFullscreenObjectUrl();
    state.fullscreenObjectUrl = url;
    state.fullscreenObjectUrlFileId = item.fileId;
  } else {
    state.renderedObjectUrls.add(url);
  }
  return url;
}

function createPreviewObjectUrl(file) {
  revokePreviewObjectUrl();
  const url = URL.createObjectURL(file);
  state.previewObjectUrl = url;
  return url;
}

function revokePreviewObjectUrl() {
  if (!state.previewObjectUrl) return;
  URL.revokeObjectURL(state.previewObjectUrl);
  state.previewObjectUrl = "";
}

function revokeDocumentObjectUrl() {
  if (!state.documentObjectUrl) return;
  URL.revokeObjectURL(state.documentObjectUrl);
  state.documentObjectUrl = "";
  state.documentObjectUrlFileId = "";
}

function revokeFullscreenObjectUrl() {
  if (!state.fullscreenObjectUrl) return;
  URL.revokeObjectURL(state.fullscreenObjectUrl);
  state.fullscreenObjectUrl = "";
  state.fullscreenObjectUrlFileId = "";
}

function revokeRenderedObjectUrls() {
  state.renderedObjectUrls.forEach((url) => URL.revokeObjectURL(url));
  state.renderedObjectUrls.clear();
}

async function readItemText(item) {
  if (item.documentText) return item.documentText;
  if (item.textPreview) return item.textPreview;
  if (item.file instanceof Blob) {
    const docType = item.documentType || getDocumentType(item);
    if (docType === "Word") return extractDocumentTextFromBlob(item.file, docType).catch(() => "");
    return item.file.text();
  }
  if (item.fileId) {
    const record = await getFileRecord(item.fileId);
    if (record?.documentText) return record.documentText;
    if (record?.blob) {
      const docType = record.documentType || item.documentType || getDocumentType(item);
      const extracted = await extractDocumentTextFromBlob(record.blob, docType).catch(() => docType === "Word" ? "" : record.blob.text());
      if (extracted && !record.documentText) {
        await putFileRecord({ ...record, documentText: extracted }).catch(() => {});
      }
      return extracted || "";
    }
    return "";
  }
  return decodeTextDataUrl(getMediaSource(item));
}

async function migrateLegacyFiles() {
  const needsMigration = state.items.some((item) => item.mediaData || item.documentText);
  if (!needsMigration) return;

  const migrated = [];
  try {
    for (const item of state.items) {
      if (!item.mediaData && !item.documentText) {
        migrated.push(cleanItemForStorage(item));
        continue;
      }

      const blob = item.mediaData
        ? dataUrlToBlob(item.mediaData)
        : new Blob([item.documentText], { type: "text/markdown;charset=utf-8" });
      const fileId = item.fileId || createId();
      const mediaKind = item.mediaKind
        || inferMediaKind({ ...item, mediaUrl: item.mediaData || item.mediaUrl })
        || (isDocumentItem(item) ? "document" : "");
      const mediaName = item.mediaName || getDocumentName(item);
      const mediaType = item.mediaType || blob.type || getMimeForDocumentType(item.documentType || getDocumentType(item));
      const mediaSize = item.mediaSize || blob.size;
      const uploadedAt = item.uploadedAt || item.updatedAt || item.createdAt || new Date().toISOString();

      await putFileRecord({
        id: fileId,
        itemId: item.id,
        blob,
        name: mediaName,
        type: mediaType,
        size: mediaSize,
        kind: mediaKind,
        documentType: item.documentType || (mediaKind === "document" ? getDocumentType({ ...item, mediaType }) : ""),
        documentText: item.documentText || "",
        fileHash: item.fileHash || "",
        uploadedAt
      });

      migrated.push(cleanItemForStorage({
        ...item,
        fileId,
        mediaKind,
        mediaName,
        mediaType,
        mediaSize,
        uploadedAt
      }));
    }

    state.items = migrated;
    saveItems();
    render();
  } catch {
    dom.formMessage.textContent = "Migrasi file lama ke IndexedDB belum berhasil.";
  }
}

function dataUrlToBlob(dataUrl) {
  const commaIndex = dataUrl.indexOf(",");
  if (commaIndex < 0) return new Blob([]);

  const meta = dataUrl.slice(0, commaIndex);
  const payload = dataUrl.slice(commaIndex + 1);
  const mime = meta.match(/^data:([^;,]+)/)?.[1] || "application/octet-stream";

  if (meta.includes(";base64")) {
    const binary = atob(payload);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new Blob([bytes], { type: mime });
  }

  return new Blob([decodeURIComponent(payload)], { type: mime });
}

function makeCount(count) {
  return `${count} item`;
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function installApp() {
  return;
}

function disableServiceWorkerForWebPage() {
  if(window.AmyPlatform?.isPWA)return;
  clearOldAppCaches().catch(() => {});
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.getRegistrations?.().then((registrations) => {
      registrations.forEach((registration) => {
        const scope = registration.scope || "";
        if (scope.startsWith(location.origin)) registration.unregister().catch(() => {});
      });
    }).catch(() => {});
  });
}


function normalizeItems(items) {
  return items.map((item) => ({
    collection: "",
    tags: [],
    checklist: [],
    documentText: "",
    fileHash: "",
    favorite: false,
    archived: false,
    revisionHistory: [],
    ...item,
    tags: Array.isArray(item.tags) ? item.tags : parseTags(item.tags || ""),
    checklist: Array.isArray(item.checklist) ? item.checklist : parseChecklistText(item.checklist || ""),
    revisionHistory: Array.isArray(item.revisionHistory) ? item.revisionHistory : []
  }));
}

function getItemFileType(item) {
  if (item.type === "Kode Indikator" || item.category === "Indikator") return "Kode";
  const mediaKind = item.mediaKind || inferMediaKind(item);
  if (mediaKind === "image") return "Gambar";
  if (mediaKind === "video") return "Video";
  if (isDocumentItem(item)) {
    const type = getDocumentType(item);
    if (["PDF", "Word", "Markdown", "Excel", "PowerPoint"].includes(type)) return type;
    return "Dokumen";
  }
  return "Dokumen";
}

function parseTags(value) {
  if (Array.isArray(value)) return value.map(String).map((tag) => tag.trim()).filter(Boolean);
  return String(value || "").split(/[#,]/).map((tag) => tag.trim()).filter(Boolean).slice(0, 12);
}

function parseChecklistText(value) {
  if (Array.isArray(value)) return value.map((entry) => ({ text: String(entry.text || entry).trim(), done: Boolean(entry.done) })).filter((entry) => entry.text);
  return String(value || "").split(/\n+/).map((line) => {
    const text = line.replace(/^\s*\[(x|X|✓)\]\s*/, "").replace(/^\s*\[\s\]\s*/, "").trim();
    return { text, done: /^\s*\[(x|X|✓)\]/.test(line) };
  }).filter((entry) => entry.text).slice(0, 40);
}

function checklistToText(checklist) {
  return (checklist || []).map((entry) => `${entry.done ? "[x]" : "[ ]"} ${entry.text}`).join("\n");
}

function renderCardTags(container, item) {
  if (!container) return;
  const parts = [];
  if (item.favorite) parts.push("📌 Pin");
  if (item.archived) parts.push("Arsip");
  if (item.collection) parts.push(`Folder: ${item.collection}`);
  parts.push(...(item.tags || []).map((tag) => `#${tag}`));
  container.textContent = parts.join("  ");
  container.hidden = !parts.length;
}

function renderChecklistPreview(container, item) {
  if (!container) return;
  const checklist = item.checklist || [];
  container.replaceChildren();
  if (!checklist.length) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  checklist.slice(0, 4).forEach((entry, index) => {
    const label = document.createElement("label");
    label.className = "mini-check";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(entry.done);
    checkbox.addEventListener("change", () => updateChecklistState(item.id, index, checkbox.checked));
    const span = document.createElement("span");
    span.textContent = entry.text;
    label.append(checkbox, span);
    container.append(label);
  });
  if (checklist.length > 4) {
    const more = document.createElement("span");
    more.className = "check-more";
    more.textContent = `+${checklist.length - 4} checklist lain`;
    container.append(more);
  }
}

function renderRevisionLine(container, item) {
  if (!container) return;
  const count = item.revisionHistory?.length || 0;
  container.textContent = count ? `${count} catatan revisi` : "";
  container.hidden = !count;
}

function updateChecklistState(itemId, index, done) {
  state.items = state.items.map((item) => {
    if (item.id !== itemId) return item;
    const checklist = [...(item.checklist || [])];
    if (!checklist[index]) return item;
    checklist[index] = { ...checklist[index], done };
    return { ...item, checklist, updatedAt: new Date().toISOString() };
  });
  saveItems();
  render();
}

function buildRevisionHistory(existing, now) {
  const history = Array.isArray(existing?.revisionHistory) ? [...existing.revisionHistory] : [];
  if (!existing) return history;
  const changes = [];
  const watched = ["title", "status", "notes", "code", "collection"];
  const current = {
    title: dom.titleInput.value.trim(),
    status: dom.statusInput.value,
    notes: dom.notesInput.value.trim(),
    code: dom.codeField.hidden ? "" : dom.codeInput.value.trim(),
    collection: dom.collectionInput.value.trim()
  };
  watched.forEach((key) => {
    if (String(existing[key] || "") !== String(current[key] || "")) changes.push(key);
  });
  if (changes.length) history.unshift({ at: now, changes });
  return history.slice(0, 30);
}

function toggleFavorite(id) {
  state.items = state.items.map((item) => item.id === id ? { ...item, favorite: !item.favorite, updatedAt: new Date().toISOString() } : item);
  saveItems();
  render();
}

function toggleArchive(id) {
  state.items = state.items.map((item) => item.id === id ? { ...item, archived: !item.archived, updatedAt: new Date().toISOString() } : item);
  saveItems();
  render();
}

function findDuplicateByHash(fileHash) {
  if (!fileHash) return null;
  return state.items.find((item) => item.fileHash && item.fileHash === fileHash);
}

async function hashBlob(blob) {
  if (!globalThis.crypto?.subtle) return `${blob.name || "blob"}:${blob.size || 0}:${blob.lastModified || 0}:${blob.type || ""}`;
  if (blob.size > 24 * 1024 * 1024) return `${blob.name || "blob"}:${blob.size || 0}:${blob.lastModified || 0}:${blob.type || ""}`;
  const buffer = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function compressImageFile(file) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1800;
  const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/webp", 0.82));
}

async function extractDocumentTextFromBlob(blob, documentType) {
  if (documentType === "Markdown") return blob.text();
  if (documentType === "Word") return extractDocxText(blob);
  if (documentType === "PDF") return extractPdfText(blob);
  return "";
}

async function extractDocxText(blob) {
  if (!window.JSZip) return "";
  const zip = await window.JSZip.loadAsync(await blob.arrayBuffer());
  const xml = await zip.file("word/document.xml")?.async("string");
  if (!xml) return "";
  return xml
    .replace(/<w:tab\/>/g, "\t")
    .replace(/<w:br\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function extractDocxHtml(blob) {
  if (!window.JSZip) return "";
  const zip = await window.JSZip.loadAsync(await blob.arrayBuffer());
  const xml = await zip.file("word/document.xml")?.async("string");
  if (!xml) return "";
  const paragraphs = xml.split(/<w:p[\s>]/).slice(1).map((chunk) => {
    const text = chunk
      .replace(/<w:tab\/>/g, "\t")
      .replace(/<w:br\/>/g, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
      .trim();
    return text ? `<p>${escapeHtml(text)}</p>` : "";
  }).filter(Boolean);
  return paragraphs.join("") || `<pre>${escapeHtml(await extractDocxText(blob))}</pre>`;
}

async function extractPdfText(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let latin = "";
  const max = Math.min(bytes.length, 3_000_000);
  for (let i = 0; i < max; i += 1) latin += String.fromCharCode(bytes[i]);
  const parts = [];
  const literalRe = /\((?:\\.|[^\\()])*\)\s*T[Jj]/g;
  let match;
  while ((match = literalRe.exec(latin)) && parts.length < 2000) {
    parts.push(decodePdfLiteral(match[0].replace(/\)\s*T[Jj]$/, "").slice(1)));
  }
  const arrayRe = /\[((?:\s*\((?:\\.|[^\\()])*\)\s*)+)\]\s*TJ/g;
  while ((match = arrayRe.exec(latin)) && parts.length < 3000) {
    const inside = match[1];
    const strings = inside.match(/\((?:\\.|[^\\()])*\)/g) || [];
    parts.push(strings.map((str) => decodePdfLiteral(str.slice(1, -1))).join(""));
  }
  return parts.join(" ").replace(/\s{2,}/g, " ").trim();
}

function decodePdfLiteral(value) {
  return value
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\b/g, "\b")
    .replace(/\\f/g, "\f")
    .replace(/\\([()\\])/g, "$1")
    .replace(/\\([0-7]{1,3})/g, (_, octal) => String.fromCharCode(parseInt(octal, 8)));
}

async function getFileBlob(item) {
  if (item.file instanceof Blob) return item.file;
  if (item.fileId) {
    const record = await getFileRecord(item.fileId);
    return record?.blob || null;
  }
  const source = getMediaSource(item);
  if (source?.startsWith("data:")) return dataUrlToBlob(source);
  return null;
}

async function renderDocxReader(item) {
  const blob = await getFileBlob(item);
  if (!blob) return renderFullscreenError("Word belum bisa dimuat.");
  const shell = document.createElement("article");
  shell.className = "professional-reader docx-reader";

  const tabs = document.createElement("div");
  tabs.className = "reader-tabs";
  const originalTab = document.createElement("button");
  originalTab.type = "button";
  originalTab.className = "reader-tab";
  originalTab.textContent = "Baca Asli";
  const cleanTab = document.createElement("button");
  cleanTab.type = "button";
  cleanTab.className = "reader-tab is-active";
  cleanTab.textContent = "Versi AI Rapi";
  tabs.append(originalTab, cleanTab);

  const head = document.createElement("header");
  head.className = "reader-head";
  const kicker = document.createElement("span");
  kicker.textContent = "Word";
  const title = document.createElement("h1");
  title.textContent = item.title || getDocumentName(item);
  const meta = document.createElement("p");
  meta.textContent = `Word • ${formatDate(item.updatedAt || item.createdAt)}`;
  head.append(kicker, title, meta);

  const body = document.createElement("div");
  body.className = "reader-body";
  const original = document.createElement("pre");
  original.className = "reader-original";
  original.textContent = item.documentText || "Word belum bisa dibaca sebagai teks mentah.";
  original.hidden = true;
  const clean = document.createElement("div");
  clean.className = "reader-clean docx-body";
  try {
    clean.innerHTML = await extractDocxHtml(blob) || `<p>${escapeHtml(item.documentText || "Word kosong.")}</p>`;
  } catch {
    clean.append(renderReadableMarkdown(item.documentText || "Word belum bisa dibaca di perangkat ini."));
  }
  body.append(clean, original);

  originalTab.addEventListener("click", () => {
    original.hidden = false;
    clean.hidden = true;
    originalTab.classList.add("is-active");
    cleanTab.classList.remove("is-active");
  });
  cleanTab.addEventListener("click", () => {
    original.hidden = true;
    clean.hidden = false;
    cleanTab.classList.add("is-active");
    originalTab.classList.remove("is-active");
  });

  shell.append(tabs, head, body);
  dom.fullscreenStage.classList.add("is-reader-stage");
  dom.fullscreenStage.replaceChildren(shell);
  setupReadableCompletionTracking(shell, item);
}


function escapeHtml(value) {
  return String(value || "").replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
}

async function exportBackup() {
  if (!window.JSZip) return window.showToast("JSZip belum termuat.");
  try {
    const zip = new window.JSZip();
    let mappingReactionHistory = null;
    try {
      const rawMapHist = localStorage.getItem("amyfx.mapping.reaction_history.v1");
      if (rawMapHist) mappingReactionHistory = JSON.parse(rawMapHist);
    } catch (_) {}
    zip.file("data.json", JSON.stringify({ version: BACKUP_VERSION, exportedAt: new Date().toISOString(), items: state.items, journals: state.journals, notes: state.personalNotes, insightCache: state.insightCache, mappingReactionHistory }, null, 2));
    const folder = zip.folder("files");
    for (const item of state.items) {
      if (!item.fileId) continue;
      const record = await getFileRecord(item.fileId).catch(() => null);
      if (record?.blob) folder.file(`${item.fileId}-${sanitizeFileName(record.name || item.mediaName || "file")}`, record.blob);
    }
    for (const journal of state.journals) {
      for (const attachment of journal.attachments || []) {
        if (!attachment.fileId) continue;
        const record = await getFileRecord(attachment.fileId).catch(() => null);
        if (record?.blob) folder.file(`${attachment.fileId}-${sanitizeFileName(record.name || attachment.name || "file")}`, record.blob);
      }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    await downloadBlob(blob, `trading-library-backup-${new Date().toISOString().slice(0, 10)}.zip`);
  } catch {
    window.showToast("Backup gagal dibuat. Cek izin penyimpanan atau ruang perangkat.");
  }
}

async function exportSingleItem(id) {
  if (!window.JSZip) return window.showToast("JSZip belum termuat.");
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;
  const zip = new window.JSZip();
  zip.file("data.json", JSON.stringify({ version: BACKUP_VERSION, exportedAt: new Date().toISOString(), items: [item] }, null, 2));
  if (item.fileId) {
    const record = await getFileRecord(item.fileId).catch(() => null);
    if (record?.blob) zip.folder("files").file(`${item.fileId}-${sanitizeFileName(record.name || item.mediaName || "file")}`, record.blob);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  await downloadBlob(blob, `${sanitizeFileName(item.title || "item")}.zip`);
}

function waitForRestoreFrame() {
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

function decodeZipEntryName(bytes) {
  try {
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  }
}

async function readStreamingZipDirectory(file) {
  const tailSize = Math.min(file.size, 65557);
  const tailOffset = file.size - tailSize;
  const tailBytes = new Uint8Array(await file.slice(tailOffset).arrayBuffer());
  const tailView = new DataView(tailBytes.buffer, tailBytes.byteOffset, tailBytes.byteLength);
  let endOffset = -1;

  for (let index = tailBytes.length - 22; index >= 0; index -= 1) {
    if (tailView.getUint32(index, true) === 0x06054b50) {
      endOffset = index;
      break;
    }
  }

  if (endOffset < 0) throw new Error('Struktur akhir ZIP tidak ditemukan.');

  const totalEntries = tailView.getUint16(endOffset + 10, true);
  const centralSize = tailView.getUint32(endOffset + 12, true);
  const centralOffset = tailView.getUint32(endOffset + 16, true);
  if (totalEntries === 0xffff || centralSize === 0xffffffff || centralOffset === 0xffffffff) {
    throw new Error('Backup ZIP64 belum didukung oleh mode hemat memori.');
  }

  const centralBytes = new Uint8Array(await file.slice(centralOffset, centralOffset + centralSize).arrayBuffer());
  const centralView = new DataView(centralBytes.buffer, centralBytes.byteOffset, centralBytes.byteLength);
  const entries = [];
  let cursor = 0;

  while (cursor + 46 <= centralBytes.length && entries.length < totalEntries) {
    if (centralView.getUint32(cursor, true) !== 0x02014b50) {
      throw new Error('Central directory ZIP tidak valid.');
    }

    const flags = centralView.getUint16(cursor + 8, true);
    const method = centralView.getUint16(cursor + 10, true);
    const compressedSize = centralView.getUint32(cursor + 20, true);
    const uncompressedSize = centralView.getUint32(cursor + 24, true);
    const nameLength = centralView.getUint16(cursor + 28, true);
    const extraLength = centralView.getUint16(cursor + 30, true);
    const commentLength = centralView.getUint16(cursor + 32, true);
    const localOffset = centralView.getUint32(cursor + 42, true);
    const nameStart = cursor + 46;
    const nameEnd = nameStart + nameLength;
    const name = decodeZipEntryName(centralBytes.subarray(nameStart, nameEnd));

    entries.push({
      name,
      flags,
      method,
      compressedSize,
      uncompressedSize,
      localOffset,
      dir: name.endsWith('/')
    });

    cursor = nameEnd + extraLength + commentLength;
  }

  return entries;
}

async function readStreamingZipEntry(file, entry, outputType) {
  if (!entry || entry.dir) throw new Error('File ZIP tidak ditemukan.');
  if ((entry.flags & 0x1) !== 0) throw new Error(`File terenkripsi tidak didukung: ${entry.name}`);

  const headerBytes = new Uint8Array(await file.slice(entry.localOffset, entry.localOffset + 30).arrayBuffer());
  const headerView = new DataView(headerBytes.buffer, headerBytes.byteOffset, headerBytes.byteLength);
  if (headerView.getUint32(0, true) !== 0x04034b50) throw new Error(`Header ZIP rusak: ${entry.name}`);

  const nameLength = headerView.getUint16(26, true);
  const extraLength = headerView.getUint16(28, true);
  const dataOffset = entry.localOffset + 30 + nameLength + extraLength;
  const compressedBlob = file.slice(dataOffset, dataOffset + entry.compressedSize);
  let outputBlob;

  if (entry.method === 0) {
    outputBlob = compressedBlob;
  } else if (entry.method === 8) {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('WebView belum mendukung restore ZIP hemat memori.');
    }
    const stream = compressedBlob.stream().pipeThrough(new DecompressionStream('deflate-raw'));
    outputBlob = await new Response(stream).blob();
  } else {
    throw new Error(`Metode kompresi ZIP ${entry.method} belum didukung.`);
  }

  if (outputType === 'string') return outputBlob.text();
  if (outputType === 'uint8array') return new Uint8Array(await outputBlob.arrayBuffer());
  return outputBlob;
}

async function openBackupArchive(file) {
  if (typeof DecompressionStream === 'function') {
    try {
      const entries = await readStreamingZipDirectory(file);
      return {
        mode: 'stream',
        entries,
        read: (entry, outputType) => readStreamingZipEntry(file, entry, outputType),
        release: () => {}
      };
    } catch (error) {
      console.warn('Restore hemat memori tidak tersedia, memakai JSZip.', error);
    }
  }

  if (!window.JSZip) throw new Error('JSZip belum termuat.');
  const zip = await window.JSZip.loadAsync(file, { createFolders: false });
  const entries = Object.values(zip.files)
    .filter((entry) => !entry.dir)
    .map((entry) => ({ name: entry.name, dir: false, source: entry }));
  return {
    mode: 'memory',
    entries,
    read: (entry, outputType) => entry.source.async(outputType),
    release: (entry) => { delete zip.files[entry.name]; }
  };
}

function findBackupFileEntry(entries, fileId) {
  if (!fileId) return null;
  const prefix = `files/${fileId}-`;
  return entries.find((entry) => !entry.dir && entry.name.startsWith(prefix)) || null;
}

function setRestoreProgress(label, originalText, current, total) {
  if (!label) return;
  label.textContent = total > 0 ? `Restore ${current}/${total}` : originalText;
}

async function importBackup(event) {
  const input = event.target;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const restoreLabel = document.querySelector('label[for="drawerRestoreInput"], label[for="importBackupInput"]');
  const originalLabel = restoreLabel?.textContent || 'Restore';
  input.disabled = true;
  if (restoreLabel) restoreLabel.textContent = 'Membaca backup...';

  try {
    // Item 2.32: Direct CSV / JSON instant restore & reconciliation
    if (file.name.toLowerCase().endsWith('.csv') || file.type.includes('csv')) {
      const text = await file.text();
      const entries = (typeof AmyJournalExport !== 'undefined' && AmyJournalExport.parseCsv)
        ? AmyJournalExport.parseCsv(text)
        : [];
      if (!entries.length) throw new Error('File CSV kosong atau tidak memiliki format baris data jurnal valid.');
      const reconciled = (typeof AmyJournalExport !== 'undefined' && AmyJournalExport.reconcileJournals)
        ? AmyJournalExport.reconcileJournals(state.journals || [], entries)
        : { added: entries, skippedCount: 0, merged: [...(state.journals || []), ...entries] };
      state.journals = reconciled.merged;
      await saveJournals(state.journals, { throwOnError: true });
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') {
        showToast(`Berhasil memulihkan ${reconciled.added.length} jurnal (${reconciled.skippedCount} duplikat dilewati).`);
      }
      return;
    }

    if (file.name.toLowerCase().endsWith('.json') || file.type.includes('json')) {
      const text = await file.text();
      const parsed = (typeof AmyJournalExport !== 'undefined' && AmyJournalExport.parseAndValidateBackup)
        ? AmyJournalExport.parseAndValidateBackup(text)
        : { ok: true, entries: JSON.parse(text) };
      if (!parsed.ok) throw new Error(parsed.error);
      const entries = parsed.entries || [];
      const reconciled = (typeof AmyJournalExport !== 'undefined' && AmyJournalExport.reconcileJournals)
        ? AmyJournalExport.reconcileJournals(state.journals || [], entries)
        : { added: entries, skippedCount: 0, merged: [...(state.journals || []), ...entries] };
      state.journals = reconciled.merged;
      await saveJournals(state.journals, { throwOnError: true });
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') {
        showToast(`Berhasil memulihkan ${reconciled.added.length} jurnal (${reconciled.skippedCount} duplikat dilewati).`);
      }
      return;
    }

    const archive = await openBackupArchive(file);
    const dataEntry = archive.entries.find((entry) => entry.name === 'data.json');
    if (!dataEntry) throw new Error('data.json tidak ditemukan di dalam backup.');

    const payload = JSON.parse(await archive.read(dataEntry, 'string'));
    archive.release(dataEntry);
    if (!payload || typeof payload !== 'object') throw new Error('Isi data.json tidak valid.');
    if (!Array.isArray(payload.items) && !Array.isArray(payload.journals)) {
      throw new Error('Backup tidak memiliki data library atau jurnal.');
    }

    const incomingItems = normalizeItems(Array.isArray(payload.items) ? payload.items : []);
    const incomingJournals = normalizeJournals(Array.isArray(payload.journals) ? payload.journals : []);
    const existingById = new Map(state.items.map((item) => [item.id, item]));
    const existingJournalsById = new Map(state.journals.map((journal) => [journal.id, journal]));
    incomingItems.forEach((item) => existingById.set(item.id, item));
    incomingJournals.forEach((journal) => existingJournalsById.set(journal.id, journal));

    const restoreTasks = [];
    const queuedFileIds = new Set();

    incomingItems.forEach((item) => {
      if (!item.fileId || queuedFileIds.has(item.fileId)) return;
      queuedFileIds.add(item.fileId);
      restoreTasks.push({
        fileId: item.fileId,
        ownerId: item.id,
        name: item.mediaName || '',
        type: item.mediaType || '',
        size: item.mediaSize || 0,
        kind: item.mediaKind || inferMediaKind(item),
        documentType: item.documentType || (isDocumentItem(item) ? getDocumentType(item) : ''),
        documentText: item.documentText || '',
        fileHash: item.fileHash || '',
        uploadedAt: item.uploadedAt || new Date().toISOString()
      });
    });

    incomingJournals.forEach((journal) => {
      (journal.attachments || []).forEach((attachment) => {
        if (!attachment.fileId || queuedFileIds.has(attachment.fileId)) return;
        queuedFileIds.add(attachment.fileId);
        restoreTasks.push({
          fileId: attachment.fileId,
          ownerId: journal.id,
          name: attachment.name || '',
          type: attachment.type || '',
          size: attachment.size || 0,
          kind: attachment.kind || inferMediaKind({ mediaName: attachment.name, mediaType: attachment.type }),
          documentType: attachment.documentType || '',
          documentText: attachment.documentText || '',
          fileHash: attachment.fileHash || '',
          uploadedAt: attachment.uploadedAt || new Date().toISOString()
        });
      });
    });

    let importedFiles = 0;
    let missingFiles = 0;
    let failedFiles = 0;

    for (let index = 0; index < restoreTasks.length; index += 1) {
      const task = restoreTasks[index];
      setRestoreProgress(restoreLabel, originalLabel, index + 1, restoreTasks.length);
      const fileEntry = findBackupFileEntry(archive.entries, task.fileId);
      if (!fileEntry) {
        missingFiles += 1;
        continue;
      }

      try {
        const rawBlob = await archive.read(fileEntry, 'blob');
        const mime = task.type || rawBlob.type || getMimeForFileExtension(task.name) || 'application/octet-stream';
        const blob = rawBlob.type ? rawBlob : rawBlob.slice(0, rawBlob.size, mime);
        const restoredName = task.name || fileEntry.name.slice(`files/${task.fileId}-`.length) || 'file';
        await putFileRecord({
          id: task.fileId,
          itemId: task.ownerId,
          blob,
          name: restoredName,
          type: mime,
          size: task.size || blob.size,
          kind: task.kind,
          documentType: task.documentType,
          documentText: task.documentText,
          fileHash: task.fileHash,
          uploadedAt: task.uploadedAt
        });
        importedFiles += 1;
      } catch (error) {
        failedFiles += 1;
        console.error(`Gagal memulihkan ${fileEntry.name}`, error);
      } finally {
        archive.release(fileEntry);
      }

      await waitForRestoreFrame();
    }

    state.items = [...existingById.values()];
    state.journals = [...existingJournalsById.values()];
    state.insightCache = payload.insightCache || state.insightCache;
    await saveItems(state.items, { throwOnError: true });
    await saveJournals(state.journals, { throwOnError: true });
    saveInsightCache();

    let restoredNotesCount = 0;
    if (Array.isArray(payload.notes || payload.personalNotes)) {
      const incomingNotes = payload.notes || payload.personalNotes;
      const existingNotesById = new Map((state.personalNotes || []).map((n) => [n.id, n]));
      incomingNotes.forEach((n) => existingNotesById.set(n.id, n));
      state.personalNotes = sortNotes([...existingNotesById.values()]);
      saveNotes();
      renderNotes();
      restoredNotesCount = incomingNotes.length;
    }

    if (payload.mappingReactionHistory && typeof payload.mappingReactionHistory === 'object') {
      try {
        const key = 'amyfx.mapping.reaction_history.v1';
        const localRaw = localStorage.getItem(key);
        const localHist = localRaw ? JSON.parse(localRaw) : null;
        const mergedHist = (window.AmyGitHubSync && typeof window.AmyGitHubSync.mergeMappingHistorySnapshots === 'function')
          ? window.AmyGitHubSync.mergeMappingHistorySnapshots(localHist, payload.mappingReactionHistory)
          : payload.mappingReactionHistory;
        localStorage.setItem(key, JSON.stringify(mergedHist));
      } catch (_) {}
    }

    render();

    if (failedFiles || missingFiles) {
      window.showToast(`Restore selesai: ${importedFiles} file pulih, ${failedFiles} gagal, ${missingFiles} tidak ditemukan.`);
    } else {
      const notesMsg = restoredNotesCount > 0 ? `, dan ${restoredNotesCount} catatan` : '';
      window.showToast(`Restore selesai. ${incomingItems.length} item, ${incomingJournals.length} jurnal${notesMsg} dipulihkan.`);
    }
  } catch (error) {
    console.error('Restore backup gagal.', error);
    const detail = String(error?.message || error || 'Kesalahan tidak diketahui').slice(0, 160);
    window.showToast(`Restore gagal: ${detail}`);
  } finally {
    input.disabled = false;
    if (restoreLabel) restoreLabel.textContent = originalLabel;
  }
}

function bytesToBase64(bytes) {
  let binary = '';
  const step = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += step) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + step, bytes.length)));
  }
  return window.btoa(binary);
}

async function downloadBlob(blob, filename) {
  const nativeBridge = window.Android;
  if (
    nativeBridge &&
    typeof nativeBridge.startFile === 'function' &&
    typeof nativeBridge.appendFileChunk === 'function' &&
    typeof nativeBridge.finishFile === 'function'
  ) {
    try {
      nativeBridge.startFile(filename);
      const chunkSize = 256 * 1024;
      for (let offset = 0; offset < blob.size; offset += chunkSize) {
        const bytes = new Uint8Array(await blob.slice(offset, Math.min(offset + chunkSize, blob.size)).arrayBuffer());
        nativeBridge.appendFileChunk(bytesToBase64(bytes));
        await waitForRestoreFrame();
      }
      nativeBridge.finishFile();
      return;
    } catch (error) {
      console.error('Penyimpanan native bertahap gagal.', error);
      try { nativeBridge.abortFile?.(); } catch {}
    }
  }

  const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function sanitizeFileName(value) {
  return String(value || "file").replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 90) || "file";
}

async function setLocalPin() {
  const pin = await openJournalPinDialog({
    title: "Pasang PIN Jurnal",
    placeholder: "Masukkan PIN baru (min. 4 angka)",
    submitLabel: "Aktifkan"
  });
  if (!pin) return;
  if (!/^\d{4,}$/.test(pin)) return window.showToast("PIN minimal 4 angka.");
  localStorage.setItem(PIN_KEY, await hashText(pin));
  window.showToast("PIN aktif.");
}

async function clearLocalPin() {
  if (!localStorage.getItem(PIN_KEY)) return window.showToast("Belum ada PIN aktif.");
  const pin = await openJournalPinDialog({
    title: "Hapus PIN Jurnal",
    placeholder: "Masukkan PIN lama untuk konfirmasi",
    submitLabel: "Hapus PIN"
  });
  if (!pin) return;
  if (await hashText(pin) !== localStorage.getItem(PIN_KEY)) return window.showToast("PIN salah.");
  localStorage.removeItem(PIN_KEY);
  window.showToast("PIN dihapus.");
}

async function enforcePinLock() {
  const savedHash = localStorage.getItem(PIN_KEY);
  if (!savedHash) return;
  document.body.classList.add("is-locked");
  const overlay = makeLockOverlay();
  document.body.append(overlay);
  return new Promise((resolve) => {
    const input = overlay.querySelector("#pinUnlockInput");
    const message = overlay.querySelector("#pinUnlockMessage");
    const button = overlay.querySelector("#pinUnlockBtn");
    const bioBtn = overlay.querySelector("#biometricUnlockBtn");

    const unlock = async () => {
      if (await hashText(input.value) === savedHash) {
        document.body.classList.remove("is-locked");
        overlay.remove();
        resolve();
      } else {
        message.textContent = "PIN salah.";
        input.value = "";
        input.focus();
      }
    };
    button.addEventListener("click", unlock);
    input.addEventListener("keydown", (event) => { if (event.key === "Enter") unlock(); });

    // Item 2.31: Biometric Fingerprint & Face Unlock Bridge
    const hasBiometric = Boolean(window.Android && typeof window.Android.isBiometricAvailable === 'function' && window.Android.isBiometricAvailable());
    const triggerBiometric = () => {
      if (!window.Android?.authenticateBiometric) return;
      window.onBiometricAuthResult = (success, error) => {
        if (success) {
          document.body.classList.remove("is-locked");
          overlay.remove();
          resolve();
        } else if (error && error !== 'USE_PIN' && error !== 'CANCELLED') {
          message.textContent = error;
        }
      };
      window.Android.authenticateBiometric(
        "Buka Kunci Jurnal Amy FX",
        "Sentuh sensor sidik jari atau gunakan pengenalan wajah",
        "window.onBiometricAuthResult"
      );
    };

    if (hasBiometric && bioBtn) {
      bioBtn.style.display = "block";
      bioBtn.addEventListener("click", triggerBiometric);
      setTimeout(triggerBiometric, 300);
    }

    setTimeout(() => input.focus(), 50);
  });
}

function makeLockOverlay() {
  const overlay = document.createElement("div");
  overlay.className = "pin-lock";
  overlay.innerHTML = `
    <div class="pin-card">
      <div class="brand-mark" style="width:52px;height:52px;font-size:12px;font-weight:900;letter-spacing:0.5px;margin:0 auto 4px auto;" aria-label="Amy FX">AMY FX</div>
      <div style="font-size: 28px; line-height: 1; margin: 4px 0 2px 0;" aria-hidden="true">🔒</div>
      <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text, #fff); margin: 0;">Masukkan PIN</h2>
      <p style="font-size: 12px; color: var(--muted-strong, rgba(255,255,255,0.6)); margin: 0 0 4px 0;">Jurnal Trading Terproteksi</p>
      <input id="pinUnlockInput" type="password" inputmode="numeric" autocomplete="current-password" placeholder="PIN Keamanan">
      <button id="pinUnlockBtn" class="primary-button" type="button">Buka Kunci</button>
      <button id="biometricUnlockBtn" class="ghost-button" type="button" style="display:none; width:100%; margin-top:8px; font-size:12px; font-weight:700; color:var(--amy-accent,#F5C451); border:1px solid rgba(245,196,81,0.3); background:rgba(245,196,81,0.08); border-radius:8px; padding:10px; cursor:pointer;">
        👆 Buka dengan Sidik Jari / Wajah
      </button>
      <p id="pinUnlockMessage"></p>
    </div>`;
  return overlay;
}

async function hashText(value) {
  if (!globalThis.crypto?.subtle) return btoa(value);
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function requestPersistentStorage() {
  try {
    if (navigator.storage?.persist) await navigator.storage.persist();
  } catch {}
}

async function clearOldAppCaches() {
  if (!("caches" in window)) return;
  const keys = await caches.keys();
  await Promise.all(keys.filter((key) => key.startsWith("trading-library-manager-") && !key.endsWith(APP_VERSION)).map((key) => caches.delete(key)));
}


function toggleCardMenu(menu) {
  if (!menu) return;
  const willOpen = menu.hidden;
  closeOpenCardMenus();
  menu.hidden = !willOpen;
}

function closeOpenCardMenus() {
  document.querySelectorAll(".card-menu:not([hidden])").forEach((menu) => {
    menu.hidden = true;
  });
}

async function refreshReplayRows(){
  if(!Array.isArray(state.journals)) return;
  const incoming=await loadJournals();
  const ids=new Set(state.journals.map(x=>x.id));
  const fresh=incoming.filter(x=>x?.source==='backtest-lab' && x.accountMode==='SIM' && !ids.has(x.id));
  if(fresh.length){state.journals.unshift(...normalizeJournals(fresh)); renderJournals()}
}
window.addEventListener('pageshow',()=>refreshReplayRows().catch(()=>{}));
window.addEventListener('storage',e=>{if(e.key==='amy.sim.changed')refreshReplayRows().catch(()=>{})});
function loadJournals() {
  return loadMetadataArray(JOURNALS_META_RECORD, JOURNAL_STORAGE_KEY);
}

async function saveJournals(journals = state.journals, options = {}) {
  const saved = await saveMetadataArray(JOURNALS_META_RECORD, JOURNAL_STORAGE_KEY, journals, options);
  refreshInsightCache();
  try {
    window.dispatchEvent(new CustomEvent("amyfx:journal-state-change", { detail: { count: Array.isArray(journals) ? journals.length : 0 } }));
  } catch (_) {}
  try {
    window.AmyGitHubSync?.scheduleAutoSync?.("journal");
  } catch (_) {}
  if (state.view === "statistics") {
    renderStatistics();
  } else if (state.view === "habits") {
    renderJournalHabits();
  }
  return saved;
}

function normalizeJournals(journals) {
  return (journals || []).map((journal) => ({
    id: createId(),
    date: new Date().toISOString().slice(0, 10),
    title: "Trade XAU/USD",
    market: "XAU/USD",
    direction: "",
    session: "",
    setup: "",
    result: "Belum selesai",
    profit: 0,
    loss: 0,
    pnlMoney: null,
    riskReward: null,
    evaluation: "",
    mistakes: "",
    lessons: "",
    emotion: "",
    attachments: [],
    revisionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...journal,
    accountMode: resolveEntryAccountMode(journal),
    attachments: Array.isArray(journal.attachments) ? journal.attachments : [],
    revisionHistory: Array.isArray(journal.revisionHistory) ? journal.revisionHistory : []
  }));
}

function syncJournalQuickPickers() {
  const accMode = dom.journalAccountModeInput?.value === "SIM" ? "SIM" : "REAL";
  const dir = dom.journalDirectionInput?.value || "";
  const res = dom.journalResultInput?.value || "Belum selesai";
  dom.quickAccountModeBtns?.forEach((btn) => {
    const active = btn.dataset.quickAccountMode === accMode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  dom.quickDirectionBtns?.forEach((btn) => {
    const active = btn.dataset.quickDirection === dir;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  dom.quickResultBtns?.forEach((btn) => {
    const active = btn.dataset.quickResult === res;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function resetJournalForm() {
  if (!dom.journalForm) return;
  dom.journalForm.reset();
  dom.journalId.value = "";
  if (dom.journalAccountModeInput) {
    dom.journalAccountModeInput.value = state.journalAccountFilter === "SIM" ? "SIM" : "REAL";
  }
  dom.journalDateInput.value = window.AmyTraderInsights.toWitaDateKey(Date.now());
  if (dom.journalMarketInput) dom.journalMarketInput.value = "XAU/USD";
  if (dom.journalDirectionInput) dom.journalDirectionInput.value = "Buy";
  if (dom.journalSessionInput) dom.journalSessionInput.value = "";
  dom.journalResultInput.value = "Belum selesai";
  if (dom.journalPnlInput) dom.journalPnlInput.value = "";
  if (dom.journalRrInput) dom.journalRrInput.value = "";
  if (dom.journalProfitInput) dom.journalProfitInput.value = "";
  if (dom.journalLossInput) dom.journalLossInput.value = "";
  dom.journalFileMeta.textContent = "PNG, JPG, WEBP atau PDF";
  dom.journalMessage.textContent = "";
  if (dom.resetJournalBtn) dom.resetJournalBtn.textContent = "Batal";
  state.pendingJournalFiles = [];
  syncJournalQuickPickers();
}

function openJournalEditor(mode = "new") {
  if (!dom.journalForm) return;
  state.journalEditorOpen = true;
  if (dom.journalSheetEyebrow) {
    dom.journalSheetEyebrow.textContent = mode === "edit" ? "Perbarui Eksekusi" : "Catat Eksekusi";
  }
  if (dom.journalSheetTitle) {
    dom.journalSheetTitle.textContent = mode === "edit" ? "Edit Trade" : "Trade Baru";
  }
  syncJournalQuickPickers();

  if (dom.journalSheetDialog) {
    if (!dom.journalSheetDialog.open) {
      if (typeof dom.journalSheetDialog.showModal === "function") {
        dom.journalSheetDialog.showModal();
      } else {
        dom.journalSheetDialog.setAttribute("open", "");
      }
    }
    const body = dom.journalSheetDialog.querySelector(".jl-sheet-body");
    if (body) body.scrollTop = 0;
    requestAnimationFrame(() => {
      (dom.journalPnlInput || dom.journalSetupInput)?.focus();
    });
  } else {
    dom.journalForm.hidden = false;
    dom.journalForm.classList.add("is-open");
  }
}

function closeJournalEditor() {
  if (!dom.journalForm) return;
  state.journalEditorOpen = false;
  if (dom.journalSheetDialog) {
    if (dom.journalSheetDialog.open) {
      if (typeof dom.journalSheetDialog.close === "function") {
        dom.journalSheetDialog.close();
      } else {
        dom.journalSheetDialog.removeAttribute("open");
      }
    }
  } else {
    dom.journalForm.hidden = true;
    dom.journalForm.classList.remove("is-open");
  }
  state.pendingJournalFiles = [];
  if (dom.journalFileInput) dom.journalFileInput.value = "";
  if (dom.journalMessage) dom.journalMessage.textContent = "";
}

async function handleJournalFilePick() {
  const files = [...(dom.journalFileInput?.files || [])];
  state.pendingJournalFiles = [];
  if (!files.length) {
    dom.journalFileMeta.textContent = "PNG, JPG, WEBP atau PDF";
    return;
  }
  try {
    const pending = [];
    for (const file of files) {
      const media = await makePendingMedia(file, { compressImage: true });
      if (media) pending.push(media);
    }
    state.pendingJournalFiles = pending;
    dom.journalFileMeta.textContent = pending.length === 1
      ? `${pending[0].name} • ${formatBytes(pending[0].size)}`
      : `${pending.length} lampiran dipilih`;
    if (!dom.journalTitleInput.value.trim() && pending[0]) {
      dom.journalTitleInput.value = fileTitleFromName(pending[0].name);
    }
  } catch {
    dom.journalMessage.textContent = "Lampiran jurnal belum bisa dibaca.";
  }
}

function parseSignedTradeAmount(value) {
  const normalized = String(value ?? "").replace(/,/g, ".").replace(/[^0-9.-]/g, "");
  const number = Number.parseFloat(normalized);
  return Number.isFinite(number) ? number : 0;
}

function buildAutoTradeTitle({ direction, market, setup, session }) {
  const dir = direction ? direction.toUpperCase() : "";
  const pair = market || "XAU/USD";
  const head = [dir, pair].filter(Boolean).join(" ");
  const detail = [setup, session].filter(Boolean).join(" · ");
  return detail ? `${head} — ${detail}` : (head || "Trade XAU/USD");
}

function getJournalFormData() {
  const now = new Date().toISOString();
  const existing = state.journals.find((journal) => journal.id === dom.journalId.value);
  const market = dom.journalMarketInput.value.trim() || "XAU/USD";
  const direction = dom.journalDirectionInput?.value || "";
  const session = dom.journalSessionInput?.value || "";
  const setup = dom.journalSetupInput.value.trim();
  const result = dom.journalResultInput.value;

  const rawPnl = dom.journalPnlInput
    ? parseSignedTradeAmount(dom.journalPnlInput.value)
    : (parseTradeAmount(dom.journalProfitInput?.value) - parseTradeAmount(dom.journalLossInput?.value));

  let profit = 0;
  let loss = 0;
  let pnlMoney = 0;

  if (result === "Win") {
    profit = Math.abs(rawPnl);
    pnlMoney = profit;
  } else if (result === "Loss") {
    loss = Math.abs(rawPnl);
    pnlMoney = -loss;
  } else if (result === "BE" || result === "Tidak entry") {
    profit = 0;
    loss = 0;
    pnlMoney = 0;
  } else {
    if (rawPnl > 0) profit = rawPnl;
    if (rawPnl < 0) loss = Math.abs(rawPnl);
    pnlMoney = rawPnl;
  }

  const rawRr = dom.journalRrInput ? Number.parseFloat(String(dom.journalRrInput.value || "").replace(/,/g, ".")) : NaN;
  const riskReward = Number.isFinite(rawRr) && rawRr > 0 ? Math.round(rawRr * 100) / 100 : null;
  const manualTitle = dom.journalTitleInput.value.trim();
  const title = manualTitle || buildAutoTradeTitle({ direction, market, setup, session });

  const accountMode = dom.journalAccountModeInput?.value === "SIM" ? "SIM" : "REAL";
  const draft = {
    ...(existing ? {
      source: existing.source,
      positionId: existing.positionId,
      pair: existing.pair,
      lot: existing.lot,
      entryPrice: existing.entryPrice,
      exitPrice: existing.exitPrice,
      sl: existing.sl,
      tp: existing.tp,
      pnlPips: existing.pnlPips,
      riskMoney: existing.riskMoney,
      closeReason: existing.closeReason,
      entryTime: existing.entryTime,
      exitTime: existing.exitTime,
      openedAt: existing.openedAt,
      closedAt: existing.closedAt
    } : {}),
    id: existing?.id || createId(),
    accountMode,
    date: dom.journalDateInput.value || new Date().toISOString().slice(0, 10),
    title,
    market,
    direction,
    session,
    setup,
    result,
    profit,
    loss,
    pnlMoney,
    riskReward,
    evaluation: dom.journalEvaluationInput.value.trim(),
    mistakes: dom.journalMistakesInput.value.trim(),
    lessons: dom.journalLessonsInput.value.trim(),
    emotion: dom.journalEmotionInput.value.trim(),
    attachments: [...(existing?.attachments || [])],
    revisionHistory: [...(existing?.revisionHistory || [])],
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };
  if (existing) {
    draft.revisionHistory = buildJournalRevisionHistory(existing, draft, now);
  }
  return draft;
}

function buildJournalRevisionHistory(existing, next, now) {
  const changed = ["title", "market", "direction", "session", "setup", "result", "profit", "loss", "riskReward", "evaluation", "mistakes", "lessons", "emotion"]
    .some((key) => String(existing?.[key] || "") !== String(next?.[key] || ""));
  if (!changed) return existing.revisionHistory || [];
  return [
    ...(existing.revisionHistory || []),
    {
      at: now,
      title: existing.title,
      result: existing.result,
      evaluation: existing.evaluation,
      mistakes: existing.mistakes,
      lessons: existing.lessons
    }
  ].slice(-30);
}

async function saveJournalForm(event) {
  event.preventDefault();
  const journal = getJournalFormData();
  const createdFileIds = [];
  try {
    for (const pending of state.pendingJournalFiles || []) {
      const fileId = createId();
      await putFileRecord({
        id: fileId,
        itemId: journal.id,
        blob: pending.file,
        name: pending.name,
        type: pending.type,
        size: pending.size,
        kind: pending.kind,
        documentType: pending.documentType || "",
        documentText: pending.documentText || "",
        fileHash: pending.fileHash || "",
        uploadedAt: new Date().toISOString()
      });
      createdFileIds.push(fileId);
      journal.attachments.push({
        fileId,
        name: pending.name,
        type: pending.type,
        size: pending.size,
        kind: pending.kind,
        documentType: pending.documentType || "",
        documentText: pending.documentText || "",
        uploadedAt: new Date().toISOString()
      });
    }
    const exists = state.journals.some((entry) => entry.id === journal.id);
    state.journals = exists
      ? state.journals.map((entry) => entry.id === journal.id ? journal : entry)
      : [journal, ...state.journals];
    state.journalOpenDate = journal.date || state.journalOpenDate;
    await saveJournals();
    state.pendingJournalFiles = [];
    if (dom.journalFileInput) dom.journalFileInput.value = "";
    resetJournalForm();
    closeJournalEditor();
    render();
  } catch {
    await Promise.all(createdFileIds.map((fileId) => deleteFileRecord(fileId).catch(() => {})));
    dom.journalMessage.textContent = "Jurnal belum tersimpan.";
  }
}

window.AmyJournalBridge = {
  getActiveAccountMode() {
    return state.journalAccountFilter === "SIM" ? "SIM" : "REAL";
  },
  getExistingJournals() {
    return Array.isArray(state.journals) ? state.journals : [];
  },
  closeJournalEditor() {
    closeJournalEditor();
  },
  async prefillJournalForm(entry, optionalFile, customMessage) {
    if (!entry) return;
    resetJournalForm();
    if (dom.journalAccountModeInput) dom.journalAccountModeInput.value = entry.accountMode === "SIM" ? "SIM" : "REAL";
    if (dom.journalDateInput) dom.journalDateInput.value = entry.date || new Date().toISOString().slice(0, 10);
    if (dom.journalMarketInput) dom.journalMarketInput.value = entry.market || "XAU/USD";
    if (dom.journalDirectionInput) dom.journalDirectionInput.value = entry.direction || "Buy";
    if (dom.journalResultInput) dom.journalResultInput.value = entry.result || "Belum selesai";
    if (dom.journalPnlInput) dom.journalPnlInput.value = entry.pnlMoney != null ? String(entry.pnlMoney) : "";
    if (dom.journalRrInput) dom.journalRrInput.value = entry.riskReward != null ? String(entry.riskReward) : "";
    if (dom.journalSetupInput) dom.journalSetupInput.value = entry.setup || "";
    if (dom.journalSessionInput) dom.journalSessionInput.value = entry.session || "";
    if (dom.journalEvaluationInput) dom.journalEvaluationInput.value = entry.evaluation || "";
    if (dom.journalMistakesInput) dom.journalMistakesInput.value = entry.mistakes || "";
    if (dom.journalEmotionInput) dom.journalEmotionInput.value = entry.emotion || "";
    if (dom.journalTitleInput) dom.journalTitleInput.value = entry.title || "";
    syncJournalQuickPickers();
    if (typeof syncMistakeChipsUi === "function") syncMistakeChipsUi();
    else if (typeof syncMistakeChipStates === "function") syncMistakeChipStates();

    if (optionalFile) {
      try {
        const media = await makePendingMedia(optionalFile, { compressImage: true });
        if (media) {
          state.pendingJournalFiles = [media];
          if (dom.journalFileMeta) dom.journalFileMeta.textContent = `${media.name} • ${formatBytes(media.size)}`;
        }
      } catch (_) {}
    }

    openJournalEditor("new");
    if (dom.journalMessage) {
      dom.journalMessage.textContent = customMessage || "Terisi otomatis dari Scan MT5 — cek singkat lalu simpan.";
    }
  },
  async saveBatchTrades(entries, optionalFiles = []) {
    if (!Array.isArray(entries) || !entries.length) return [];
    const createdFileIds = [];
    const normalizedBatch = [];
    try {
      for (let i = 0; i < entries.length; i += 1) {
        const raw = entries[i];
        const journal = normalizeJournals([{ ...raw, id: raw.id || createId() }])[0];
        const file = Array.isArray(optionalFiles) ? optionalFiles[i] : null;
        if (file) {
          const media = await makePendingMedia(file, { compressImage: true });
          if (media) {
            const fileId = createId();
            await putFileRecord({
              id: fileId,
              itemId: journal.id,
              blob: media.file,
              name: media.name,
              type: media.type,
              size: media.size,
              kind: media.kind,
              documentType: media.documentType || "",
              documentText: media.documentText || "",
              fileHash: media.fileHash || "",
              uploadedAt: new Date().toISOString()
            });
            createdFileIds.push(fileId);
            journal.attachments.push({
              fileId,
              name: media.name,
              type: media.type,
              size: media.size,
              kind: media.kind,
              documentType: media.documentType || "",
              documentText: media.documentText || "",
              uploadedAt: new Date().toISOString()
            });
          }
        }
        normalizedBatch.push(journal);
      }

      state.journals = [...normalizedBatch, ...state.journals];
      const newestDate = normalizedBatch.map((j) => j.date).filter(Boolean).sort().reverse()[0];
      if (newestDate) state.journalOpenDate = newestDate;
      const targetMode = normalizedBatch[0]?.accountMode;
      if (targetMode && state.journalAccountFilter !== "all" && state.journalAccountFilter !== targetMode) {
        state.journalAccountFilter = targetMode;
      }
      await saveJournals(state.journals, { throwOnError: true });
      render();
      return normalizedBatch;
    } catch (err) {
      await Promise.all(createdFileIds.map((fileId) => deleteFileRecord(fileId).catch(() => {})));
      throw err;
    }
  }
};

function getFilteredJournals() {
  const resultFilter = state.journalResultFilter || "all";
  const q = (state.journalSearchQuery || "").trim().toLowerCase();
  return getModeScopedJournals()
    .filter((entry) => {
      if (resultFilter !== "all" && String(entry.result || "") !== resultFilter) return false;
      if (!q) return true;
      const haystack = [
        entry.title,
        entry.market,
        entry.direction,
        entry.session,
        entry.setup,
        entry.result,
        entry.mistakes,
        entry.emotion,
        entry.evaluation,
        entry.lessons,
        resolveEntryAccountMode(entry)
      ].join(" ").toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => dateValue(b.date || b.updatedAt || b.createdAt) - dateValue(a.date || a.updatedAt || a.createdAt));
}

function renderJournals() {
  if (!dom.journalList) return;
  dom.journalList.replaceChildren();
  const modeScoped = getModeScopedJournals();
  const totalCount = modeScoped.length;
  const journals = getFilteredJournals();
  const isFiltered = (state.journalResultFilter && state.journalResultFilter !== "all") || Boolean(state.journalSearchQuery);
  dom.journalEmpty.hidden = journals.length > 0;
  if (dom.journalEmpty && journals.length === 0) {
    const emptyTitle = dom.journalEmpty.querySelector("h3");
    const emptyText = dom.journalEmpty.querySelector("p");
    if (isFiltered && totalCount > 0) {
      if (emptyTitle) emptyTitle.textContent = "Tidak ada trade yang cocok";
      if (emptyText) emptyText.textContent = "Coba ubah filter hasil atau kata kunci pencarian.";
    } else if (state.journalAccountFilter === "SIM") {
      if (emptyTitle) emptyTitle.textContent = "Belum ada riwayat Simulasi";
      if (emptyText) emptyText.textContent = "Ketuk + untuk mencatat trade simulasi. Hasil dari Profil dan ekspor Backtest juga muncul di sini.";
    } else {
      if (emptyTitle) emptyTitle.textContent = "Belum ada trade Real tercatat";
      if (emptyText) emptyText.textContent = "Ketuk + untuk mencatat trade atau scan screenshot MT5. Riwayat simulasi tersedia di pilihan akun.";
    }
  }
  const modeSuffix = state.journalAccountFilter === "SIM" ? " (Simulasi)" : state.journalAccountFilter === "REAL" ? " (Real)" : "";
  dom.journalCount.textContent = isFiltered
    ? `${journals.length} dari ${totalCount} trade${modeSuffix}`
    : `${totalCount} trade${modeSuffix}`;
  const grouped = groupJournalsByDate(journals);
  if (grouped.length > 0 && state.journalOpenDate !== "__closed__" && !grouped.some(([d]) => d === state.journalOpenDate)) {
    state.journalOpenDate = grouped[0][0];
  }
  const fragment = document.createDocumentFragment();
  grouped.forEach(([date, rows]) => fragment.append(createJournalDateGroup(date, rows)));
  dom.journalList.append(fragment);
  JournalUI.daily(modeScoped, isFiltered);
  renderJournalDailyGuard(modeScoped);
}

function renderJournalDailyGuard(entries) {
  const slot = document.getElementById("journalDailyGuardSlot");
  const insights = window.AmyTraderInsights;
  if (!slot || !insights || typeof insights.evaluateDailyLossGuard !== "function") return;

  const cfg = insights.readDailyGuardConfig();
  const simApi = window.AmyAccountSimEngine;
  const simParams = simApi?.readParams ? simApi.readParams() : null;
  const profileBal = Number(localStorage.getItem("amy_default_balance")) || Number(simParams?.baseBalanceUsd) || 5000;
  let balanceUsd = profileBal;
  if (state.journalAccountFilter === "SIM" && simApi?.computeAccountSnapshot) {
    const snap = simApi.computeAccountSnapshot({
      params: simParams || undefined,
      cashflows: simApi.readCashflows ? simApi.readCashflows() : [],
      journals: state.journals
    });
    balanceUsd = Number(snap?.initialCapitalUsd || snap?.balanceUsd || profileBal || 5000);
  }

  const todayKey = typeof insights.toWitaDateKey === "function"
    ? insights.toWitaDateKey(Date.now())
    : new Date().toISOString().slice(0, 10);

  const guardEntries = state.journalAccountFilter === "SIM" && simApi?.isBacktestJournal
    ? entries.filter((e) => !simApi.isBacktestJournal(e))
    : entries;

  const guard = insights.evaluateDailyLossGuard(guardEntries, {
    config: cfg,
    balanceUsd,
    todayKey
  });

  // Sync live Daily Drawdown Circuit Breaker state to Mapping Cockpit & Beranda
  try {
    localStorage.setItem("amy_daily_guard_snapshot_v1", JSON.stringify({
      status: guard.status,
      todayKey: guard.todayKey || todayKey,
      lossCount: guard.lossCount || 0,
      winCount: guard.winCount || 0,
      maxDailySl: cfg.maxDailySl,
      todayLossPct: guard.todayLossPct || 0,
      maxDailyLossPct: cfg.maxDailyLossPct,
      headline: guard.headline || "",
      detail: guard.detail || "",
      accountFilter: state.journalAccountFilter || "REAL",
      updatedAt: Date.now()
    }));
  } catch (_) {}

  const toneClass = guard.status === "LOCKED"
    ? "is-locked"
    : guard.status === "WARNING"
    ? "is-warning"
    : "is-safe";

  const wasOpen = slot.dataset.editorOpen === "1";

  const compactGuardDetail = guard.status === "SAFE"
    ? `Maks ${cfg.maxDailySl} SL · -${cfg.maxDailyLossPct}%/hari`
    : (guard.detail || "");

  slot.innerHTML = `
    <div class="amy-guard-bar ${toneClass}">
      <button type="button" class="amy-guard-cfg-btn" data-jl-guard-toggle aria-expanded="${wasOpen}">
        ${JournalUI.icon("shield")}<span>Daily Loss Guard</span><b>${escapeHtml(guard.lossCount)} / ${escapeHtml(cfg.maxDailySl)} SL</b>${JournalUI.icon("next")}
      </button>
      <div class="amy-guard-copy" ${guard.status === "SAFE" && !wasOpen ? "hidden" : ""}>
        <span class="amy-guard-title">${escapeHtml(guard.headline)}</span>
        ${compactGuardDetail ? `<span class="amy-guard-sub">${escapeHtml(compactGuardDetail)}</span>` : ""}
      </div>
    </div>
    <form class="amy-guard-editor" data-jl-guard-form ${wasOpen ? "" : "hidden"}>
      <label>
        <span>Maks SL / Hari</span>
        <input type="number" name="maxDailySl" min="1" max="10" step="1" value="${cfg.maxDailySl}">
      </label>
      <label>
        <span>Maks Rugi (%)</span>
        <input type="number" name="maxDailyLossPct" min="0.5" max="25" step="0.5" value="${cfg.maxDailyLossPct}">
      </label>
      <button type="submit" class="jl-primary-btn jl-btn-compact">Simpan</button>
    </form>
  `;

  const toggleBtn = slot.querySelector("[data-jl-guard-toggle]");
  const formEl = slot.querySelector("[data-jl-guard-form]");
  toggleBtn?.addEventListener("click", () => {
    const nextOpen = slot.dataset.editorOpen !== "1";
    slot.dataset.editorOpen = nextOpen ? "1" : "0";
    if (formEl) formEl.hidden = !nextOpen;
    slot.querySelector(".amy-guard-copy").hidden = guard.status === "SAFE" && !nextOpen;
    toggleBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
  });

  formEl?.addEventListener("submit", (e) => {
    e.preventDefault();
    const maxDailySl = Number(formEl.elements.maxDailySl?.value);
    const maxDailyLossPct = Number(formEl.elements.maxDailyLossPct?.value);
    insights.saveDailyGuardConfig({ enabled: true, maxDailySl, maxDailyLossPct });
    slot.dataset.editorOpen = "0";
    renderJournalDailyGuard(entries);
    if (typeof showToast === "function") showToast("Batas risiko harian diperbarui");
  });
}

function syncMistakeChipsUi() {
  const wrap = document.getElementById("journalMistakeChips");
  if (!wrap) return;
  const mistakeText = String(dom.journalMistakesInput?.value || "").toLowerCase();
  const emotionText = String(dom.journalEmotionInput?.value || "").toLowerCase();
  wrap.querySelectorAll("[data-mistake-chip]").forEach((btn) => {
    const tag = btn.dataset.mistakeChip || "";
    const low = tag.toLowerCase();
    const active = tag === "Sesuai Plan"
      ? (!mistakeText.trim() && (emotionText.includes("sesuai plan") || emotionText.includes("disiplin")))
      : mistakeText.includes(low);
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function handleMistakeChipClick(event) {
  const btn = event.target.closest("[data-mistake-chip]");
  if (!btn || !dom.journalMistakesInput) return;
  const tag = btn.dataset.mistakeChip || "";
  if (!tag) return;

  if (tag === "Sesuai Plan") {
    const isAlready = btn.classList.contains("is-active");
    dom.journalMistakesInput.value = "";
    if (dom.journalEmotionInput) {
      dom.journalEmotionInput.value = isAlready ? "" : "Disiplin · Sesuai Plan";
    }
    syncMistakeChipsUi();
    return;
  }

  const parts = String(dom.journalMistakesInput.value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const idx = parts.findIndex((p) => p.toLowerCase() === tag.toLowerCase());
  if (idx >= 0) {
    parts.splice(idx, 1);
  } else {
    parts.push(tag);
  }
  dom.journalMistakesInput.value = parts.join(", ");
  if (dom.journalEmotionInput && /sesuai plan/i.test(dom.journalEmotionInput.value)) {
    dom.journalEmotionInput.value = "";
  }
  syncMistakeChipsUi();
}

function groupJournalsByDate(journals) {
  const map = new Map();
  journals.forEach((journal) => {
    const date = journal.date || new Date().toISOString().slice(0, 10);
    if (!map.has(date)) map.set(date, []);
    map.get(date).push(journal);
  });
  return [...map.entries()].sort((a, b) => dateValue(b[0]) - dateValue(a[0]));
}

function createJournalDateGroup(date, journals) {
  const group = document.createElement("section");
  group.className = "jl-date-group";
  group.dataset.journalDateGroup = date;
  const isOpen = state.journalOpenDate === date || state.journalOpenDate === "__all__";
  group.classList.toggle("is-open", isOpen);

  const win = journals.filter((journal) => journal.result === "Win").length;
  const loss = journals.filter((journal) => journal.result === "Loss").length;
  const net = journals.reduce((sum, entry) => sum + JournalUI.amount(entry), 0);
  const netTone = net > 0 ? "is-pos" : net < 0 ? "is-neg" : "";

  const head = document.createElement("button");
  head.type = "button";
  head.className = "jl-date-head";
  head.setAttribute("aria-expanded", isOpen ? "true" : "false");
  head.innerHTML = `
    <span class="jl-date-left">
      <strong>${escapeHtml(JournalUI.dateLabel(date))}</strong>
      <small class="jp-tabular">${journals.length} trade · ${win}W/${loss}L</small>
    </span>
    <span class="jl-date-right">
      <em class="jp-tabular ${netTone}">${formatScopedAmount(net, { signed: true })}</em>
      <span class="jl-chevron" aria-hidden="true">›</span>
    </span>
  `;
  head.addEventListener("click", () => toggleJournalDateGroup(date));
  group.append(head);

  if (isOpen) {
    const body = document.createElement("div");
    body.className = "jl-date-rows";
    journals.forEach((journal) => body.append(createJournalCard(journal)));
    group.append(body);
  }
  return group;
}

function toggleJournalDateGroup(date) {
  state.journalOpenDate = state.journalOpenDate === date ? "__closed__" : date;
  state.journalOpenId = "";
  renderJournals();
}

function createJournalCard(journal, expanded = false) {
  const row = document.createElement("article");
  row.className = "jl-trade-row";
  row.classList.toggle("is-expanded", expanded);
  row.dataset.id = journal.id;

  const resTone = journal.result === "Win"
    ? "is-pos"
    : journal.result === "Loss"
    ? "is-neg"
    : journal.result === "BE"
    ? "is-warn"
    : "is-flat";

  const pnlText = getJournalProfitLossText(journal);
  const rrText = Number.isFinite(Number(journal.riskReward)) && Number(journal.riskReward) > 0 ? `R:R ${journal.riskReward}` : "";
  const lotText = Number.isFinite(Number(journal.lot)) && Number(journal.lot) > 0 ? `${Number(journal.lot).toFixed(2)} lot` : "";
  const pipsNum = Number(journal.pnlPips);
  const pipsText = Number.isFinite(pipsNum) && pipsNum !== 0 ? `${pipsNum > 0 ? "+" : ""}${pipsNum.toFixed(1)}p` : "";
  const rightFigure = journal.result === "Belum selesai" ? "Open" : pnlText || journal.result || "—";

  const head = document.createElement("button");
  head.type = "button";
  head.className = "jl-trade-summary";
  head.setAttribute("aria-expanded", expanded ? "true" : "false");

  const copy = JournalUI.tradeLabel(journal, expanded);
  const dot = JournalUI.direction(journal);
  const figure = document.createElement("span");
  figure.className = "jl-trade-figure";
  const amount = document.createElement("strong");
  amount.className = `jp-tabular ${resTone}`;
  amount.textContent = rightFigure;
  const subResult = document.createElement("small");
  subResult.textContent = pnlText ? (journal.result || "") : ((journal.attachments || []).length ? `${journal.attachments.length} lampiran` : "");
  figure.append(amount);
  if (subResult.textContent) figure.append(subResult);

  head.append(dot, copy, figure);
  if (!expanded) head.addEventListener("click", () => JournalUI.detail(journal));
  else head.disabled = true;

  const detail = document.createElement("div");
  detail.className = "jl-trade-detail";
  detail.hidden = !expanded;

  if (expanded) {
    const notesGrid = document.createElement("div");
    notesGrid.className = "jl-detail-notes";
    const fields = [journal.title, lotText, rrText, pipsText].filter(Boolean);
    if (fields.length) notesGrid.append(makeJournalTextBlock("Detail", fields.join(" · ")));
    if (journal.plan) notesGrid.append(makeJournalTextBlock("Rencana", journal.plan));
    if (journal.evaluation) notesGrid.append(makeJournalTextBlock("Catatan Eksekusi", journal.evaluation));
    if (journal.mistakes) notesGrid.append(makeJournalTextBlock("Kesalahan", journal.mistakes));
    if (journal.lessons) notesGrid.append(makeJournalTextBlock("Pelajaran", journal.lessons));
    if (journal.emotion) notesGrid.append(makeJournalTextBlock("Emosi", journal.emotion));
    if (!notesGrid.childElementCount) {
      notesGrid.append(makeJournalTextBlock("Catatan", "Belum ada catatan refleksi untuk trade ini."));
    }
    detail.append(notesGrid);

    if ((journal.attachments || []).length) {
      const attachments = document.createElement("div");
      attachments.className = "journal-attachments jl-detail-attachments";
      journal.attachments.forEach((attachment) => attachments.append(createJournalAttachment(journal, attachment)));
      detail.append(attachments);
    }

    const foot = document.createElement("div");
    foot.className = "jl-detail-foot";

    const actions = document.createElement("div");
    actions.className = "jl-detail-actions";
    const edit = makeJournalButton("Edit", () => { JournalUI.close(); editJournal(journal.id); });
    const analyze = makeJournalButton("Tanya Amy", () => { JournalUI.close(); askFromJournal(journal.id); });
    const remove = makeJournalButton("Hapus", (ev) => handleInlineDeleteJournal(ev.currentTarget, journal.id), "danger");
    actions.append(edit, analyze, remove);
    foot.append(actions);

    if ((journal.revisionHistory || []).length) {
      const rev = document.createElement("span");
      rev.className = "jl-revision-meta jp-tabular";
      rev.textContent = `${journal.revisionHistory.length} revisi`;
      foot.append(rev);
    }

    detail.append(foot);
  }

  row.append(head, detail);
  return row;
}

function handleInlineDeleteJournal(button, id) {
  if (!button) return;
  if (button.dataset.confirmDelete !== "armed") {
    button.dataset.confirmDelete = "armed";
    button.textContent = "Yakin Hapus?";
    button.classList.add("is-armed");
    setTimeout(() => {
      if (button.isConnected && button.dataset.confirmDelete === "armed") {
        button.dataset.confirmDelete = "";
        button.textContent = "Hapus";
        button.classList.remove("is-armed");
      }
    }, 3200);
    return;
  }
  JournalUI.close();
  deleteJournal(id, { skipConfirm: true });
}

function makeJournalButton(text, onClick, extraClass = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `small-button ${extraClass}`.trim();
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function makeJournalTextBlock(label, value) {
  const block = document.createElement("div");
  block.className = "journal-text-block";
  const title = document.createElement("strong");
  title.textContent = label;
  const text = document.createElement("p");
  text.textContent = value || "-";
  block.append(title, text);
  return block;
}

function createJournalAttachment(journal, attachment) {
  const item = journalAttachmentToItem(journal, attachment);
  const wrap = document.createElement("div");
  wrap.className = "journal-attachment-wrap";

  const open = document.createElement("button");
  open.type = "button";
  open.className = "journal-attachment";
  open.title = attachment.name || "Lampiran";
  const mark = document.createElement("span");
  mark.textContent = attachment.kind === "image" ? "▣" : attachment.kind === "video" ? "▶" : (attachment.documentType || "DOC");
  const name = document.createElement("small");
  name.textContent = attachment.name || "Lampiran";
  open.append(mark, name);
  open.addEventListener("click", (event) => {
    event.stopPropagation();
    showFullscreenViewer(item);
  });
  if (attachment.kind === "image") {
    loadItemObjectUrl(item).then((url) => {
      if (!url) return;
      open.style.backgroundImage = `linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.62)), url(${url})`;
    }).catch(() => {});
  }

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "journal-attachment-remove";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Hapus lampiran ${attachment.name || "jurnal"}`);
  remove.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    deleteJournalAttachment(journal.id, attachment.fileId);
  });

  wrap.append(open, remove);
  return wrap;
}

async function deleteJournalAttachment(journalId, fileId) {
  return removeJournalAttachment(journalId, fileId);
}

function getJournalAttachmentTarget(item) {
  if (!item) return null;
  const id = String(item.id || "");
  const [idJournalId, idFileId] = id.includes(":") ? id.split(":") : ["", ""];
  return {
    journalId: item.journalId || idJournalId,
    fileId: item.attachmentFileId || item.fileId || idFileId
  };
}

async function removeJournalAttachment(journalId, fileId, options = {}) {
  if (!journalId || !fileId) return false;
  const journal = state.journals.find((entry) => entry.id === journalId);
  if (!journal) return false;
  const attachment = (journal.attachments || []).find((entry) => entry.fileId === fileId);
  if (!attachment) return false;
  if (!options.skipConfirm) {
    const confirmed = await openJournalConfirmDialog({
      title: "Hapus Lampiran",
      message: `Hapus lampiran "${attachment.name || "jurnal"}"?`,
      confirmLabel: "Hapus"
    });
    if (!confirmed) return false;
  }
  await deleteFileRecord(fileId).catch(() => {});
  state.journals = state.journals.map((entry) => {
    if (entry.id !== journalId) return entry;
    return {
      ...entry,
      attachments: (entry.attachments || []).filter((item) => item.fileId !== fileId),
      updatedAt: new Date().toISOString()
    };
  });
  saveJournals();
  render();
  return true;
}

function journalAttachmentToItem(journal, attachment) {
  return {
    id: `${journal.id}:${attachment.fileId}`,
    journalId: journal.id,
    attachmentFileId: attachment.fileId,
    isJournalAttachment: true,
    title: `${journal.title} - ${attachment.name || "Lampiran"}`,
    type: attachment.kind === "image" ? "Gambar Chart" : attachment.kind === "video" ? "Video Pembelajaran" : "Dokumen",
    category: attachment.kind === "image" ? "Gambar Chart" : attachment.kind === "video" ? "Video" : getCategoryForDocumentType(attachment.documentType),
    status: journal.result || "Belum dibaca",
    notes: journal.evaluation || "Lampiran jurnal",
    mediaUrl: "",
    fileId: attachment.fileId,
    mediaKind: attachment.kind,
    mediaName: attachment.name,
    mediaType: attachment.type,
    mediaSize: attachment.size,
    documentType: attachment.documentType || "",
    documentText: attachment.documentText || "",
    uploadedAt: attachment.uploadedAt,
    createdAt: journal.createdAt,
    updatedAt: journal.updatedAt
  };
}

function editJournal(id) {
  const journal = state.journals.find((entry) => entry.id === id);
  if (!journal) return;
  dom.journalId.value = journal.id;
  if (dom.journalAccountModeInput) {
    dom.journalAccountModeInput.value = resolveEntryAccountMode(journal);
  }
  dom.journalDateInput.value = journal.date || new Date().toISOString().slice(0, 10);
  dom.journalMarketInput.value = journal.market || "XAU/USD";
  if (dom.journalDirectionInput) dom.journalDirectionInput.value = journal.direction || "Buy";
  if (dom.journalSessionInput) dom.journalSessionInput.value = journal.session || "";
  dom.journalTitleInput.value = journal.title || "";
  dom.journalSetupInput.value = journal.setup || "";
  dom.journalResultInput.value = journal.result || "Belum selesai";
  const net = journal.pnlMoney != null && journal.pnlMoney !== "" && Number.isFinite(Number(journal.pnlMoney))
    ? Number(journal.pnlMoney)
    : (parseTradeAmount(journal.profit) - parseTradeAmount(journal.loss));
  if (dom.journalPnlInput) dom.journalPnlInput.value = net ? String(net) : "";
  if (dom.journalRrInput) dom.journalRrInput.value = journal.riskReward ? String(journal.riskReward) : "";
  if (dom.journalProfitInput) dom.journalProfitInput.value = journal.profit ? String(journal.profit) : "";
  if (dom.journalLossInput) dom.journalLossInput.value = journal.loss ? String(journal.loss) : "";
  let combinedNotes = journal.evaluation || "";
  if (journal.plan && !journal.evaluation) combinedNotes = journal.plan;
  else if (journal.plan && journal.evaluation) combinedNotes = "Rencana:\n" + journal.plan + "\n\nEvaluasi:\n" + journal.evaluation;
  dom.journalEvaluationInput.value = combinedNotes;
  dom.journalMistakesInput.value = journal.mistakes || "";
  dom.journalLessonsInput.value = journal.lessons || "";
  dom.journalEmotionInput.value = journal.emotion || "";
  syncMistakeChipsUi();
  dom.journalFileMeta.textContent = "Tambah screenshot baru bila perlu";
  dom.journalMessage.textContent = "Mode edit trade aktif.";
  if (dom.resetJournalBtn) dom.resetJournalBtn.textContent = "Batal Edit";
  setView("journal");
  openJournalEditor("edit");
}

async function deleteJournal(id, options = {}) {
  const journal = state.journals.find((entry) => entry.id === id);
  if (!journal) return;
  if (!options.skipConfirm) {
    const confirmed = await openJournalConfirmDialog({
      title: "Hapus Trade",
      message: `Hapus trade "${journal.title}" dari jurnal?`,
      confirmLabel: "Hapus"
    });
    if (!confirmed) return;
  }
  await Promise.all((journal.attachments || []).map((attachment) => deleteFileRecord(attachment.fileId).catch(() => {})));
  if(journal.source==='backtest-lab') localStorage.setItem('amy.sim.deleted.'+journal.id,'1');
  state.journals = state.journals.filter((entry) => entry.id !== id);
  await saveJournals();
  render();
}

function parseTradeAmount(value) {
  const normalized = String(value ?? "").replace(/,/g, ".").replace(/[^0-9.-]/g, "");
  const number = Number.parseFloat(normalized);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

function formatTradeAmount(value) {
  const number = Number(value) || 0;
  const sign = number < 0 ? "-" : "";
  const abs = Math.abs(number);
  return `${sign}$${abs.toLocaleString("id-ID", { maximumFractionDigits: 2 })}`;
}

function getJournalProfitLossText(journal) {
  const net = JournalUI.amount(journal);
  if (net === 0) return "";
  return formatScopedAmount(net, { signed: true });
}

function loadAssistantSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(ASSISTANT_SETTINGS_KEY) || "{}");
    state.aiProvider = normalizeProvider(saved.provider || saved.aiProvider || "openrouter");
    state.geminiApiKey = normalizeApiKey(saved.apiKey || "");
    state.geminiModel = saved.model || getDefaultModelForProvider(state.aiProvider);
    state.aiBaseUrl = saved.baseUrl || "";
  } catch {
    state.aiProvider = "openrouter";
    state.geminiApiKey = "";
    state.geminiModel = getDefaultModelForProvider("openrouter");
    state.aiBaseUrl = "";
  }
  try {
    state.insightCache = JSON.parse(localStorage.getItem(INSIGHT_CACHE_KEY) || "null");
  } catch {
    state.insightCache = null;
  }
}

function saveGeminiSettings(showMessage = true) {
  state.aiProvider = normalizeProvider(dom.aiProviderInput?.value || state.aiProvider || "openrouter");
  state.geminiApiKey = normalizeApiKey(dom.geminiApiKeyInput?.value || "");
  state.geminiModel = dom.geminiModelInput?.value.trim() || getDefaultModelForProvider(state.aiProvider);
  state.aiBaseUrl = normalizeBaseUrl(dom.aiBaseUrlInput?.value.trim() || "");
  localStorage.setItem(ASSISTANT_SETTINGS_KEY, JSON.stringify({
    provider: state.aiProvider,
    apiKey: state.geminiApiKey,
    model: state.geminiModel,
    baseUrl: state.aiBaseUrl
  }));
  syncProviderFields();
  if (showMessage && dom.assistantMessage) {
    dom.assistantMessage.textContent = state.geminiApiKey ? `API ${getProviderLabel(state.aiProvider)} tersimpan lokal di webpage.` : "API key kosong.";
  }
}

function clearGeminiSettings() {
  state.aiProvider = normalizeProvider(dom.aiProviderInput?.value || "openrouter");
  state.geminiApiKey = "";
  state.geminiModel = getDefaultModelForProvider(state.aiProvider);
  state.aiBaseUrl = "";
  localStorage.removeItem(ASSISTANT_SETTINGS_KEY);
  if (dom.geminiApiKeyInput) dom.geminiApiKeyInput.value = "";
  if (dom.geminiModelInput) dom.geminiModelInput.value = state.geminiModel;
  if (dom.aiBaseUrlInput) dom.aiBaseUrlInput.value = "";
  syncProviderFields();
  if (dom.assistantMessage) dom.assistantMessage.textContent = "API key dihapus.";
}

function renderAssistantPanel() {
  if (!dom.geminiApiKeyInput) return;
  if (dom.aiProviderInput && document.activeElement !== dom.aiProviderInput) dom.aiProviderInput.value = state.aiProvider || "openrouter";
  if (document.activeElement !== dom.geminiApiKeyInput) dom.geminiApiKeyInput.value = state.geminiApiKey || "";
  if (document.activeElement !== dom.geminiModelInput) dom.geminiModelInput.value = state.geminiModel || getDefaultModelForProvider(state.aiProvider);
  if (dom.aiBaseUrlInput && document.activeElement !== dom.aiBaseUrlInput) dom.aiBaseUrlInput.value = state.aiBaseUrl || "";
  syncProviderFields();
  renderAssistantModeTabs();
  renderAssistantChatLog();
  renderInsightBox();
  updateAssistantApiSummary();
}

function updateAssistantApiSummary() {
  if (!dom.assistantApiSummary) return;
  const provider = getProviderLabel(state.aiProvider || dom.aiProviderInput?.value || "openrouter");
  const model = state.geminiModel || dom.geminiModelInput?.value || getDefaultModelForProvider(state.aiProvider);
  const status = normalizeApiKey(state.geminiApiKey || dom.geminiApiKeyInput?.value || "") ? "Terhubung" : "Belum tersambung";
  dom.assistantApiSummary.textContent = `${provider} • ${model || "default"} • ${status}`;
}

function syncProviderFields() {
  const provider = normalizeProvider(dom.aiProviderInput?.value || state.aiProvider || "openrouter");
  state.aiProvider = provider;
  const defaultModel = getDefaultModelForProvider(provider);
  if (dom.geminiModelInput) {
    dom.geminiModelInput.placeholder = defaultModel;
    if (!dom.geminiModelInput.value.trim()) dom.geminiModelInput.value = defaultModel;
  }
  if (dom.aiBaseUrlInput) {
    const needsBaseUrl = provider === "custom";
    dom.aiBaseUrlInput.closest("label")?.toggleAttribute("hidden", !needsBaseUrl);
    dom.aiBaseUrlInput.required = needsBaseUrl;
    dom.aiBaseUrlInput.placeholder = "https://domain-api-kamu.com/v1/chat/completions";
  }
}

function handleProviderChange() {
  const provider = normalizeProvider(dom.aiProviderInput?.value || "openrouter");
  state.aiProvider = provider;
  const defaultModel = getDefaultModelForProvider(provider);
  if (dom.geminiModelInput) dom.geminiModelInput.value = defaultModel;
  syncProviderFields();
}

function getDefaultModelForProvider(provider) {
  const defaults = {
    deepseek: "deepseek-chat",
    gemini: "gemini-2.0-flash",
    groq: "llama-3.1-8b-instant",
    openrouter: "google/gemini-2.0-flash-001",
    mistral: "mistral-small-latest",
    openai: "gpt-4o-mini",
    custom: ""
  };
  return defaults[provider] || defaults.openrouter;
}

function getProviderLabel(provider) {
  const labels = {
    deepseek: "DeepSeek",
    gemini: "Gemini",
    groq: "Groq",
    openrouter: "OpenRouter",
    mistral: "Mistral/Mimo",
    openai: "OpenAI",
    custom: "Custom API"
  };
  return labels[provider] || provider || "AI";
}

function normalizeBaseUrl(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

function normalizeProvider(value) {
  const provider = String(value || "").trim().toLowerCase();
  const aliases = {
    openrouterai: "openrouter",
    open_router: "openrouter",
    openai: "openai",
    gemini: "gemini",
    google: "gemini",
    groq: "groq",
    mistral: "mistral",
    mimo: "mistral",
    custom: "custom"
  };
  return aliases[provider] || provider || "openrouter";
}

function normalizeApiKey(value) {
  return String(value || "").trim().replace(/^Bearer\s+/i, "");
}

function saveInsightCache() {
  if (state.insightCache) {
    localStorage.setItem(INSIGHT_CACHE_KEY, JSON.stringify(state.insightCache));
  } else {
    localStorage.removeItem(INSIGHT_CACHE_KEY);
  }
}

function clearInsightCache() {
  state.insightCache = null;
  saveInsightCache();
  renderAssistantPanel();
}

function updateInsightCache() {
  refreshInsightCache({ renderPanel: true, showMessage: true });
}

function refreshInsightCache(options = {}) {
  const { renderPanel = state.view === "assistant", showMessage = false } = options;
  try {
    const text = buildLocalInsightText();
    state.insightCache = {
      updatedAt: new Date().toISOString(),
      text,
      cards: buildInsightCards()
    };
    saveInsightCache();
    if (renderPanel) renderInsightBox();
    if (showMessage && dom.assistantMessage) dom.assistantMessage.textContent = "Insight lokal diperbarui otomatis tanpa memakai API.";
  } catch {}
}

function buildLocalInsightText() {
  const keywordRows = getKeywordRows();
  const journalResults = countBy(state.journals, (journal) => journal.result || "Belum selesai");
  const setups = countBy(state.journals, (journal) => journal.setup || "Tanpa setup");
  const categories = countBy(state.items, (item) => item.category || "Tanpa kategori");
  const stats = calculateJournalStats(state.journals);
  const profitSetups = rankSetupsByAmount("profit");
  const lossSetups = rankSetupsByAmount("loss");
  const recentJournals = state.journals.slice(0, 5).map((journal) => `- ${formatDate(journal.date)} ${journal.market || ""} ${journal.result || ""} ${getJournalProfitLossText(journal)}: ${journal.mistakes || journal.lessons || journal.plan || "tanpa catatan"}`.trim()).join("\n");
  return [
    `Update: ${new Date().toLocaleString("id-ID")}`,
    `Total file/materi: ${state.items.length}`,
    `Total jurnal: ${state.journals.length}`,
    `Win rate: ${stats.winRate}%`,
    `Total profit: ${formatTradeAmount(stats.totalProfit)}`,
    `Total loss: ${formatTradeAmount(stats.totalLoss)}`,
    `Net P/L: ${formatTradeAmount(stats.netProfit)}`,
    `Rata-rata profit: ${formatTradeAmount(stats.averageProfit)}`,
    `Rata-rata loss: ${formatTradeAmount(stats.averageLoss)}`,
    `Setup paling profit: ${profitSetups || "belum ada"}`,
    `Setup paling merugikan: ${lossSetups || "belum ada"}`,
    `Pola kata kunci dominan: ${keywordRows.length ? keywordRows.map((row) => `${row.label} (${row.count})`).join(", ") : "belum cukup data"}`,
    `Hasil jurnal: ${formatCountMap(journalResults)}`,
    `Setup jurnal: ${formatCountMap(setups)}`,
    `Kategori file dominan: ${formatCountMap(categories)}`,
    `Jurnal terbaru:\n${recentJournals || "Belum ada jurnal."}`
  ].join("\n");
}

function getKeywordRows() {
  const allTexts = [
    ...state.items.map((item) => [item.title, item.category, item.status, item.collection, item.notes, item.documentText, ...(item.tags || [])].join(" ")),
    ...state.journals.map((journal) => [journal.title, journal.market, journal.setup, journal.result, journal.plan, journal.evaluation, journal.mistakes, journal.lessons, journal.emotion].join(" "))
  ].join("\n").toLowerCase();
  const keywordMap = {
    "FOMO": ["fomo", "takut ketinggalan"],
    "Revenge trade": ["revenge", "balas", "balas dendam"],
    "Entry terlalu cepat": ["entry cepat", "terlalu cepat", "cepat entry"],
    "Overconfidence": ["over confident", "overconfidence", "terlalu confident", "percaya diri"],
    "Overtrading": ["overtrading", "terlalu banyak", "banyak entry"],
    "Risk management": ["risk", "rr", "sl", "stop loss", "lot"],
    "Liquidity / sweep": ["liquidity", "sweep", "liquid", "fakeout"],
    "Order Block / FVG": ["order block", "ob", "fvg", "fair value gap"]
  };
  return Object.entries(keywordMap).map(([label, words]) => ({
    label,
    count: words.reduce((sum, word) => sum + countOccurrences(allTexts, word), 0)
  })).filter((row) => row.count).sort((a, b) => b.count - a.count);
}

function buildInsightCards() {
  const stats = calculateJournalStats(state.journals);
  const keywordRows = getKeywordRows();
  const topKeyword = keywordRows[0]?.label || "Belum cukup data";
  const topSetup = countBy(state.journals, (journal) => journal.setup || "Tanpa setup")[0]?.[0] || "Belum ada";
  return [
    { label: "Jurnal", value: state.journals.length },
    { label: "Win Rate", value: `${stats.winRate}%` },
    { label: "Net P/L", value: formatTradeAmount(stats.netProfit) },
    { label: "Kesalahan", value: topKeyword },
    { label: "Setup", value: topSetup }
  ];
}

function renderInsightBox() {
  if (!dom.insightBox) return;
  if (!state.insightCache) {
    dom.insightBox.textContent = "Belum ada insight. Tekan Update Insight.";
    return;
  }
  const cards = state.insightCache.cards || buildInsightCards();
  dom.insightBox.innerHTML = `
    <div class="insight-cards">
      ${cards.map((card) => `<article class="insight-mini-card"><span>${escapeHtml(card.label)}</span><strong>${escapeHtml(card.value)}</strong></article>`).join("")}
    </div>
    <pre class="insight-text">${escapeHtml(state.insightCache.text || "")}</pre>
  `;
}

function rankSetupsByAmount(key) {
  const map = new Map();
  state.journals.forEach((journal) => {
    const setup = journal.setup || "Tanpa setup";
    const amount = parseTradeAmount(journal[key]);
    if (!amount) return;
    map.set(setup, (map.get(setup) || 0) + amount);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([setup, amount]) => `${setup} (${formatTradeAmount(amount)})`).join(", ");
}

function countOccurrences(text, word) {
  if (!word) return 0;
  return (text.match(new RegExp(escapeRegExp(word), "g")) || []).length;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countBy(items, getter) {
  const map = new Map();
  items.forEach((item) => {
    const key = getter(item) || "-";
    map.set(key, (map.get(key) || 0) + 1);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
}

function formatCountMap(entries) {
  return entries.length ? entries.map(([key, count]) => `${key} (${count})`).join(", ") : "belum ada";
}

async function testGeminiConnection() {
  saveGeminiSettings(false);
  state.geminiApiKey = normalizeApiKey(state.geminiApiKey || dom.geminiApiKeyInput?.value || "");
  if (!state.geminiApiKey) {
    dom.assistantMessage.textContent = "Isi API key dulu.";
    return;
  }
  dom.assistantMessage.textContent = `Mengetes koneksi ${getProviderLabel(state.aiProvider)}...`;
  try {
    await callAI([{ text: "Balas singkat dalam bahasa Indonesia: koneksi berhasil." }]);
    dom.assistantMessage.textContent = `Koneksi ${getProviderLabel(state.aiProvider)} berhasil.`;
  } catch (error) {
    dom.assistantMessage.textContent = `Koneksi gagal: ${error.message || "API error"}`;
  }
}

function loadAssistantChatHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ASSISTANT_CHAT_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((message) => message && ["user", "assistant"].includes(message.role)).slice(-ASSISTANT_MAX_HISTORY);
  } catch {
    return [];
  }
}

function saveAssistantChatHistory() {
  try {
    localStorage.setItem(ASSISTANT_CHAT_KEY, JSON.stringify(state.assistantChatHistory.slice(-ASSISTANT_MAX_HISTORY)));
  } catch {}
}

function setAssistantMode(mode = "coach") {
  const nextMode = ["coach", "material", "action"].includes(mode) ? mode : "coach";
  state.assistantMode = nextMode;
  renderAssistantModeTabs();
}

function getAssistantModeConfig(mode = state.assistantMode || "coach") {
  const configs = {
    coach: {
      label: "Coach Trading",
      placeholder: "Tanya evaluasi trading, jurnal, psikologi, atau konsep...",
      items: [
        { label: "Evaluasi jurnal terakhir", prompt: "evaluasi jurnal terakhir saya" },
        { label: "Kenapa saya sering salah?", prompt: "kenapa saya sering salah dari jurnal terakhir?" },
        { label: "Buat checklist entry", prompt: "buatkan checklist sebelum entry berdasarkan jurnal saya" },
        { label: "Jelaskan konsep", prompt: "jelaskan konsep trading ini secara sederhana: " }
      ]
    },
    material: {
      label: "Cari Materi",
      placeholder: "Cari materi, buka bab, atau tampilkan daftar file...",
      items: [
        { label: "Cari materi", prompt: "cari materi tentang " },
        { label: "Buka bab", prompt: "buka bab " },
        { label: "Daftar video", prompt: "tampilkan daftar materi video" },
        { label: "Daftar markdown", prompt: "tampilkan daftar materi markdown" }
      ]
    },
    action: {
      label: "Aksi Aplikasi",
      placeholder: "Pilih aksi aman: hapus, arsipkan, ubah status, atau buka file...",
      items: [
        { label: "Hapus materi", prompt: "hapus materi " },
        { label: "Arsipkan materi", prompt: "arsipkan materi " },
        { label: "Ubah status selesai", prompt: "ubah status materi menjadi selesai: " },
        { label: "Buka file", prompt: "buka file " }
      ]
    }
  };
  return configs[mode] || configs.coach;
}

function renderAssistantModeTabs() {
  const buttons = dom.assistantModeTabs?.querySelectorAll(".assistant-mode-tab") || dom.assistantModeButtons || [];
  buttons.forEach((button) => {
    const active = button.dataset.assistantMode === state.assistantMode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", active ? "true" : "false");
  });
  const config = getAssistantModeConfig();
  if (dom.assistantModeLabel) dom.assistantModeLabel.textContent = config.label;
  if (dom.assistantQuestionInput) dom.assistantQuestionInput.placeholder = config.placeholder;
  renderAssistantShortcutMenu(config);
}

function renderAssistantShortcutMenu(config = getAssistantModeConfig()) {
  if (!dom.assistantShortcutMenu) return;
  dom.assistantShortcutMenu.replaceChildren();
  config.items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "assistant-shortcut-chip";
    button.textContent = item.label;
    button.dataset.prompt = item.prompt;
    dom.assistantShortcutMenu.append(button);
  });
}


function autoGrowTextarea(textarea) {
  if (!textarea) return;
  textarea.style.height = "auto";
  textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
}

function handleAssistantShortcutClick(event) {
  const button = event.target.closest(".assistant-shortcut-chip");
  if (!button || !dom.assistantQuestionInput) return;
  dom.assistantQuestionInput.value = button.dataset.prompt || "";
  dom.assistantQuestionInput.focus();
  autoGrowTextarea(dom.assistantQuestionInput);
}

function clearAssistantHistory() {
  state.assistantChatHistory = [];
  saveAssistantChatHistory();
  renderAssistantChatLog();
}

function appendAssistantChat(role, text, extra = {}) {
  const message = {
    id: createId(),
    role,
    text: String(text || ""),
    createdAt: new Date().toISOString(),
    ...extra
  };
  state.assistantChatHistory.push(message);
  state.assistantChatHistory = state.assistantChatHistory.slice(-ASSISTANT_MAX_HISTORY);
  saveAssistantChatHistory();
  renderAssistantChatLog();
  return message;
}

function updateAssistantChatMessage(id, text, extra = {}) {
  const index = state.assistantChatHistory.findIndex((message) => message.id === id);
  if (index < 0) {
    appendAssistantChat("assistant", text, extra);
    return;
  }
  state.assistantChatHistory[index] = { ...state.assistantChatHistory[index], text: String(text || ""), ...extra };
  saveAssistantChatHistory();
  renderAssistantChatLog();
}

function renderAssistantChatLog() {
  if (!dom.assistantChatLog) return;
  dom.assistantChatLog.replaceChildren();
  if (!state.assistantChatHistory.length) {
    const empty = document.createElement("div");
    empty.className = "assistant-chat-empty";
    empty.innerHTML = `
      <strong>Tulis bebas.</strong>
      <span>Asisten akan otomatis membaca maksud: coaching, cari materi, buka file, atau aksi aplikasi.</span>
    `;
    if (dom.assistantQuickPrompts) dom.assistantQuickPrompts.style.display = "flex";
  } else {
    if (dom.assistantQuickPrompts) dom.assistantQuickPrompts.style.display = "none";
    const fragment = document.createDocumentFragment();
    state.assistantChatHistory.forEach((message) => fragment.append(createAssistantMessageNode(message)));
    dom.assistantChatLog.append(fragment);
  }
  if (state.pendingAiAction?.surface === "assistant") {
    dom.assistantChatLog.append(createAiActionConfirmNode(state.pendingAiAction));
  }
  dom.assistantChatLog.scrollTop = dom.assistantChatLog.scrollHeight;
}

function createAssistantMessageNode(message) {
  const wrapper = document.createElement("div");
  wrapper.className = `assistant-message-wrapper ${message.role === "user" ? "is-user" : "is-ai"}`;

  const avatar = document.createElement("div");
  avatar.className = "assistant-avatar";
  if (message.role === "user") {
    avatar.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
  } else {
    avatar.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7v1a1 1 0 0 1-1 1h-1v1a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-1H3a1 1 0 0 1-1-1v-1a7 7 0 0 1 7-7h1V5.73A2 2 0 0 1 12 2z"></path><path d="M9 13v2"></path><path d="M15 13v2"></path></svg>`;
  }

  const bubble = document.createElement("article");
  bubble.className = `assistant-message ${message.role === "user" ? "is-user" : "is-ai"}`;

  const text = document.createElement("div");
  text.className = "assistant-message-text";
  
  let formattedText = escapeHtml(message.text || "");
  formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  formattedText = formattedText.replace(/\n\* (.*?)/g, '<br>• $1');
  formattedText = formattedText.replace(/\n- (.*?)/g, '<br>• $1');
  text.innerHTML = formattedText;

  bubble.append(text);
  if (message.kind === "materials" && Array.isArray(message.itemIds)) {
    bubble.append(createMaterialResultList(message.itemIds));
  }
  
  if (message.role !== "user") {
    if (message.isFakeLoading) {
      text.classList.add("ai-loading-text");
    } else {
      const saveBtn = document.createElement("button");
      saveBtn.className = "text-button save-ai-btn";
      saveBtn.type = "button";
      saveBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px; vertical-align: middle;"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
        Simpan Jawaban
      `;
      saveBtn.addEventListener("click", () => saveAiResponseAsMaterial(message));
      bubble.append(saveBtn);
    }
  }
  
  wrapper.append(avatar, bubble);
  return wrapper;
}

function formatMessageTime(value) {
  try {
    return new Date(value || Date.now()).toLocaleTimeString("id-ID", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function createMaterialResultList(itemIds = []) {
  const wrap = document.createElement("div");
  wrap.className = "assistant-material-results";
  const items = itemIds.map((id) => state.items.find((item) => item.id === id)).filter(Boolean).slice(0, 8);
  items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "assistant-material-row";
    const info = document.createElement("span");
    info.textContent = `${index + 1}. ${item.title} • ${getItemFileType(item)} • ${item.status}`;
    const open = document.createElement("button");
    open.type = "button";
    open.className = "small-button";
    open.textContent = "Buka";
    open.addEventListener("click", () => openAiMaterialItem(item));
    row.append(info, open);
    wrap.append(row);
  });
  return wrap;
}

function saveAiResponseAsMaterial(message) {
  const shortText = message.text.replace(/\n/g, " ").slice(0, 30);
  const newItem = {
    id: createId(),
    type: "Materi Baru",
    category: "Markdown",
    status: "Inbox",
    title: `Jawaban AI: ${shortText}...`,
    documentText: message.text,
    notes: "",
    tags: ["AI"],
    createdAt: new Date().toISOString()
  };
  state.items.unshift(newItem);
  saveItems();
  renderGrid(dom.libraryGrid, filterGridItems(state.items));
  showToast("Jawaban berhasil disimpan ke Library sebagai Markdown!");
}

function openAiMaterialItem(item) {
  if (!item) return;
  if (canOpenFullscreen(item)) {
    showFullscreenViewer(item);
    return;
  }
  openForm(item.id);
}

async function askAssistant() {
  const question = dom.assistantQuestionInput?.value.trim() || "";
  if (!question) return;
  if (dom.assistantQuestionInput) dom.assistantQuestionInput.value = "";
  await processAssistantInput(question, "assistant");
}

async function hydrateMaterialContentsForQuery(query = "", options = {}) {
  const maxItems = options.maxItems || 220;
  const docs = state.items
    .filter((item) => !item.archived && shouldHydrateMaterialContent(item))
    .slice(0, maxItems);
  if (!docs.length) return;
  const keywords = extractItemSearchKeywords(query);
  const prioritized = docs.sort((a, b) => {
    const aMeta = [a.title, a.mediaName, a.category, a.collection, a.notes, ...(a.tags || [])].join(" ").toLowerCase();
    const bMeta = [b.title, b.mediaName, b.category, b.collection, b.notes, ...(b.tags || [])].join(" ").toLowerCase();
    const aScore = keywords.reduce((sum, word) => sum + (aMeta.includes(word) ? 1 : 0), 0);
    const bScore = keywords.reduce((sum, word) => sum + (bMeta.includes(word) ? 1 : 0), 0);
    return bScore - aScore;
  });
  const concurrency = 4;
  let cursor = 0;
  async function worker() {
    while (cursor < prioritized.length) {
      const item = prioritized[cursor++];
      const text = await getCachedMaterialContent(item);
      if (text) item.documentText = text;
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, prioritized.length) }, worker));
  state.materialContentHydrated = true;
}

function shouldHydrateMaterialContent(item) {
  if (!item) return false;
  const fileType = getItemFileType(item);
  return item.documentText
    || item.textPreview
    || item.fileId
    || /^data:text\//i.test(getMediaSource(item))
    || ["Markdown", "Word", "PDF"].includes(fileType)
    || item.mediaKind === "document";
}

async function getCachedMaterialContent(item) {
  if (!item) return "";
  const cacheKey = item.fileId || item.id;
  if (cacheKey && state.materialContentCache.has(cacheKey)) return state.materialContentCache.get(cacheKey);
  let text = item.documentText || item.textPreview || "";
  if (!text && item.fileId) {
    const record = await getFileRecord(item.fileId).catch(() => null);
    if (record?.documentText) {
      text = record.documentText;
    } else if (record?.blob) {
      const docType = record.documentType || item.documentType || getDocumentType(item);
      text = await extractDocumentTextFromBlob(record.blob, docType).catch(() => docType === "Word" ? "" : record.blob.text());
      if (text && !record.documentText) await putFileRecord({ ...record, documentText: text }).catch(() => {});
    }
  }
  if (!text) text = decodeTextDataUrl(getMediaSource(item));
  text = normalizeMaterialContentText(text).slice(0, 30000);
  if (cacheKey) state.materialContentCache.set(cacheKey, text);
  return text;
}

function normalizeMaterialContentText(text) {
  return String(text || "")
    .replace(/\u0000/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

async function buildLocalAssistantQuickAnswer(question) {
  const normalized = normalizeCommandText(question);
  const stats = calculateJournalStats(state.journals);
  if (/\b(berapa|jumlah|total)\b.*\b(jurnal|entry|entri)\b/i.test(normalized) || /\b(sudah ada|ada)\b.*\b(jurnal|entry|entri)\b/i.test(normalized)) {
    return `Saat ini ada ${state.journals.length} jurnal. Win rate ${stats.winRate}%, net P/L ${formatTradeAmount(stats.netProfit)}.`;
  }
  if (/\b(berapa|jumlah|total)\b.*\b(file|materi|library|dokumen)\b/i.test(normalized)) {
    const active = state.items.filter((item) => !item.archived).length;
    return `Saat ini ada ${state.items.length} file/materi, dengan ${active} item aktif dan ${state.items.length - active} item arsip.`;
  }
  if (/\b(win rate|wr|rasio menang)\b/i.test(normalized)) {
    return `Win rate jurnal saat ini ${stats.winRate}% dari ${state.journals.length} jurnal.`;
  }
  if (/\b(net p\/l|profit loss|profit|loss)\b/i.test(normalized) && /\b(berapa|total|jumlah|saat ini)\b/i.test(normalized)) {
    return `Total profit ${formatTradeAmount(stats.totalProfit)}, total loss ${formatTradeAmount(stats.totalLoss)}, net P/L ${formatTradeAmount(stats.netProfit)}.`;
  }
  const conceptAnswer = buildTradingConceptAnswer(question);
  if (conceptAnswer) return conceptAnswer;
  return "";
}

function buildTradingConceptAnswer(question) {
  const normalized = normalizeCommandText(question);
  if (!isTradingConceptQuestion(normalized)) return null;

  const concept = detectTradingConcept(normalized);
  const relatedItems = getRelatedMaterialsForConcept(question, concept).slice(0, 5);
  if (!concept && !relatedItems.length) return null;

  const explanation = concept?.explanation || buildFallbackConceptExplanation(question, relatedItems);
  const materialLines = relatedItems.length
    ? ["", "Materi terkait:", ...relatedItems.map((item, index) => `${index + 1}. ${item.title}`)]
    : [];
  const source = relatedItems.length && concept
    ? "Sumber: materi terupload + pengetahuan AI"
    : relatedItems.length
      ? "Sumber: materi terupload"
      : "Sumber: pengetahuan AI, bukan dari materi/jurnal pengguna";

  return {
    text: [explanation, ...materialLines, "", source].join("\n"),
    extra: relatedItems.length ? { kind: "materials", itemIds: relatedItems.map((item) => item.id) } : {}
  };
}

function isTradingConceptQuestion(normalized) {
  return /\b(apa itu|apakah|jelaskan|jelasin|maksud|pengertian|definisi|konsep|artinya|arti|fungsi|kegunaan|bagaimana cara kerja)\b/i.test(normalized);
}

function detectTradingConcept(normalized) {
  const concepts = [
    {
      aliases: ["order block", "orderblock", " ob "],
      title: "Order Block",
      explanation: "Order Block adalah area harga tempat institusi atau pelaku besar kemungkinan meninggalkan jejak order sebelum harga bergerak kuat. Dalam praktik trading, area ini sering dipakai sebagai zona reaksi potensial, bukan sinyal tunggal untuk entry. Order Block yang lebih kuat biasanya muncul setelah displacement jelas, sweep liquidity, atau perubahan struktur market."
    },
    {
      aliases: ["fair value gap", " fvg ", "imbalance"],
      title: "Fair Value Gap",
      explanation: "FVG atau Fair Value Gap adalah area ketidakseimbangan harga yang terbentuk saat harga bergerak cepat dan meninggalkan ruang antar candle. Area ini sering dianggap sebagai zona yang berpotensi dikunjungi kembali oleh harga sebelum melanjutkan arah. FVG lebih aman dibaca bersama struktur market, liquidity, dan konteks premium-discount."
    },
    {
      aliases: ["liquidity sweep", "liquidity", "sweep", "liquiditas", "likuiditas"],
      title: "Liquidity Sweep",
      explanation: "Liquidity Sweep adalah gerakan harga yang mengambil stop loss atau likuiditas di atas high/di bawah low sebelum harga berbalik atau melanjutkan arah yang lebih jelas. Konsep ini membantu trader membedakan breakout asli dengan jebakan likuiditas. Sweep tetap perlu dikonfirmasi dengan reaksi harga, struktur, dan timing session."
    },
    {
      aliases: ["bos", "break of structure"],
      title: "BOS",
      explanation: "BOS atau Break of Structure adalah kondisi ketika harga menembus struktur penting dan menunjukkan kelanjutan arah market. BOS biasanya dipakai untuk mengonfirmasi bahwa momentum masih searah dengan bias utama. Validitas BOS lebih kuat jika terjadi setelah liquidity diambil dan disertai displacement yang jelas."
    },
    {
      aliases: ["choch", "change of character", "change in character"],
      title: "CHoCH",
      explanation: "CHoCH atau Change of Character adalah perubahan karakter pergerakan harga yang memberi tanda awal potensi perubahan arah. CHoCH tidak otomatis berarti reversal pasti, tetapi menjadi peringatan bahwa struktur sebelumnya mulai melemah. Konfirmasi tambahan tetap diperlukan melalui liquidity, displacement, dan area reaksi."
    },
    {
      aliases: ["poi", "point of interest"],
      title: "POI",
      explanation: "POI atau Point of Interest adalah area harga yang dianggap penting untuk menunggu reaksi, seperti Order Block, FVG, supply-demand, atau area liquidity. POI bukan tempat entry otomatis, tetapi lokasi untuk mencari konfirmasi. POI yang baik biasanya selaras dengan bias, struktur, dan target likuiditas."
    },
    {
      aliases: ["judas swing", "judas"],
      title: "Judas Swing",
      explanation: "Judas Swing adalah gerakan awal session yang terlihat meyakinkan ke satu arah, tetapi sering berfungsi menjebak trader sebelum harga bergerak ke arah utama. Konsep ini banyak dipakai untuk membaca manipulasi awal London/New York. Trader biasanya menunggu sweep dan konfirmasi sebelum mengambil keputusan."
    },
    {
      aliases: ["pdh", "previous day high"],
      title: "PDH",
      explanation: "PDH atau Previous Day High adalah harga tertinggi hari sebelumnya. Level ini sering menjadi area likuiditas karena banyak stop loss atau order tertahan di sekitar high tersebut. Reaksi harga di PDH perlu dibaca bersama sweep, displacement, dan bias harian."
    },
    {
      aliases: ["pdl", "previous day low"],
      title: "PDL",
      explanation: "PDL atau Previous Day Low adalah harga terendah hari sebelumnya. Level ini sering menjadi area likuiditas karena stop loss seller/buyer dapat terkumpul di sana. PDL penting untuk membaca potensi sweep, reversal, atau continuation berdasarkan konteks market."
    },
    {
      aliases: ["ce", "consequent encroachment"],
      title: "CE",
      explanation: "CE atau Consequent Encroachment adalah area tengah dari imbalance/FVG yang sering dipakai sebagai level reaksi. Dalam praktik ICT, CE membantu mengukur apakah harga sudah mengisi sebagian gap secara cukup. CE tetap harus dibaca bersama struktur, liquidity, dan bias market."
    },
    {
      aliases: ["premium", "discount", "premium discount"],
      title: "Premium dan Discount",
      explanation: "Premium dan Discount adalah cara membaca posisi harga relatif terhadap range. Area premium berarti harga relatif mahal dalam range, sedangkan discount berarti relatif murah. Konsep ini membantu trader menghindari buy terlalu tinggi atau sell terlalu rendah."
    },
    {
      aliases: ["risk management", "manajemen risiko", "risk", "rr", "risk reward"],
      title: "Risk Management",
      explanation: "Risk Management adalah aturan mengelola risiko agar satu kesalahan tidak merusak akun. Isinya bisa berupa batas risiko per trade, stop loss, ukuran posisi, RR minimal, dan batas kerugian harian. Dalam trading, risk management sering lebih menentukan konsistensi daripada akurasi entry."
    }
  ];
  const padded = ` ${normalized} `;
  return concepts.find((concept) => concept.aliases.some((alias) => padded.includes(alias)));
}

function buildFallbackConceptExplanation(question, relatedItems = []) {
  const title = relatedItems[0]?.title || extractItemSearchKeywords(question).join(" ") || "konsep ini";
  return `Konsep ini berkaitan dengan materi ${title}. Untuk jawaban yang lebih tepat, buka materi terkait di bawah agar isi lengkapnya tampil di viewer aplikasi.`;
}

function getRelatedMaterialsForConcept(question, concept = null) {
  const queryParts = [question, concept?.title || "", ...(concept?.aliases || [])].filter(Boolean);
  const keywords = extractItemSearchKeywords(queryParts.join(" "));
  const questionText = normalizeCommandText(queryParts.join(" "));
  const ranked = rankContextItems(questionText, keywords).slice(0, 8);
  const direct = resolveAiMaterialMatches(question, {}).slice(0, 8);
  return mergeUniqueById([...ranked, ...direct]).filter((item) => !item.archived).slice(0, 5);
}

async function getRelevantLocalContext(question) {
  await hydrateMaterialContentsForQuery(question);
  const keywords = extractItemSearchKeywords(question);
  const questionText = normalizeCommandText(question);
  const stats = calculateJournalStats(state.journals);
  const matchedItems = rankContextItems(questionText, keywords).slice(0, 8);
  const recentJournals = state.journals.slice(0, 8);
  const matchedJournals = rankContextJournals(questionText, keywords).slice(0, 6);
  const journalPool = mergeUniqueById([...matchedJournals, ...recentJournals]).slice(0, 10);

  const materialText = matchedItems.map((item, index) => {
    const body = buildRelevantMaterialSnippet(item, keywords, 1100);
    return `${index + 1}. ${item.title || "Tanpa judul"} | ${getItemFileType(item)} | ${item.category || "-"} | ${item.status || "-"}\nPotongan isi relevan: ${body || "Tidak ada ringkasan."}`;
  }).join("\n\n");

  const journalText = journalPool.map((journal, index) => {
    return `${index + 1}. ${formatDate(journal.date)} ${journal.market || ""} ${journal.setup || ""} ${journal.result || ""} ${getJournalProfitLossText(journal)}\nRencana: ${journal.plan || "-"}\nEvaluasi: ${journal.evaluation || "-"}\nKesalahan: ${journal.mistakes || "-"}\nPelajaran: ${journal.lessons || "-"}`;
  }).join("\n\n");

  const text = [
    "Sumber Lokal Aplikasi:",
    `Total file/materi: ${state.items.length}`,
    `Total jurnal: ${state.journals.length}`,
    `Win rate: ${stats.winRate}%`,
    `Total profit: ${formatTradeAmount(stats.totalProfit)}`,
    `Total loss: ${formatTradeAmount(stats.totalLoss)}`,
    `Net P/L: ${formatTradeAmount(stats.netProfit)}`,
    "",
    `Materi relevan:\n${materialText || "Tidak ada materi relevan yang cocok."}`,
    "",
    `Jurnal relevan/terbaru:\n${journalText || "Belum ada jurnal."}`
  ].join("\n");
  return { text };
}

function buildRelevantMaterialSnippet(item, keywords = [], maxLength = 900) {
  const text = [item.notes, item.documentText, item.code].filter(Boolean).join("\n").trim();
  if (!text) return "";
  const lower = text.toLowerCase();
  const hit = (keywords || []).find((word) => word && lower.includes(word));
  if (!hit) return text.slice(0, maxLength);
  const index = lower.indexOf(hit);
  const start = Math.max(0, index - Math.floor(maxLength * 0.35));
  const end = Math.min(text.length, start + maxLength);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < text.length ? "..." : "";
  return `${prefix}${text.slice(start, end)}${suffix}`;
}

function rankContextItems(questionText, keywords) {
  return [...state.items].map((item) => {
    const title = [item.title, item.mediaName].join(" ").toLowerCase();
    const meta = [item.type, item.category, item.status, item.collection, item.notes, ...(item.tags || [])].join(" ").toLowerCase();
    const content = String(item.documentText || "").toLowerCase();
    const haystack = `${title} ${meta} ${content}`;
    let score = 0;
    keywords.forEach((word) => {
      if (!word) return;
      if (title.includes(word)) score += 12;
      if (meta.includes(word)) score += 6;
      if (content.includes(word)) score += 4;
    });
    if (questionText && item.title && questionText.includes(String(item.title).toLowerCase())) score += 12;
    if (/\b(fvg|fair value gap)\b/i.test(questionText) && /\b(fvg|fair value gap)\b/i.test(haystack)) score += 8;
    if (/\border block\b|\bob\b/i.test(questionText) && /\border block\b|\bob\b/i.test(haystack)) score += 8;
    if (item.favorite) score += 1;
    score += Math.max(0, 3 - Math.floor((Date.now() - dateValue(item.updatedAt || item.createdAt)) / (30 * 24 * 60 * 60 * 1000)));
    return { item, score };
  }).filter((row) => row.score > 0).sort((a, b) => b.score - a.score).map((row) => row.item);
}

function rankContextJournals(questionText, keywords) {
  return [...state.journals].map((journal) => {
    const haystack = [journal.title, journal.market, journal.setup, journal.result, journal.plan, journal.evaluation, journal.mistakes, journal.lessons, journal.emotion].join(" ").toLowerCase();
    let score = 0;
    keywords.forEach((word) => { if (haystack.includes(word)) score += 3; });
    if (/\b(jurnal|loss|profit|win|entry|setup|kesalahan|emosi)\b/i.test(questionText)) score += 2;
    score += Math.max(0, 3 - Math.floor((Date.now() - dateValue(journal.updatedAt || journal.createdAt || journal.date)) / (30 * 24 * 60 * 60 * 1000)));
    return { journal, score };
  }).filter((row) => row.score > 0).sort((a, b) => b.score - a.score).map((row) => row.journal);
}

function mergeUniqueById(items) {
  const seen = new Set();
  return items.filter((item) => {
    const id = item?.id || JSON.stringify(item);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

async function runAssistantQuestion(question, targetElement, options = {}) {
  saveGeminiSettings();
  state.geminiApiKey = normalizeApiKey(state.geminiApiKey || dom.geminiApiKeyInput?.value || "");
  if (!question) return "";
  if (!state.geminiApiKey) {
    const message = "Isi API key dulu di Pengaturan API.";
    if (targetElement) targetElement.textContent = message;
    return message;
  }
  refreshInsightCache({ renderPanel: state.view === "assistant" });
  if (targetElement) targetElement.textContent = "Menganalisis dari materi, jurnal, statistik, lalu pengetahuan AI jika perlu...";
  const context = await getRelevantLocalContext(question);
  const prompt = `Kamu adalah asisten trading pribadi di aplikasi Trading Library Manager. Jawab dalam bahasa Indonesia, ringkas, praktis, dan edukatif. Jangan memberi sinyal pasti buy/sell.

Mode aktif: ${options.mode || state.assistantMode || "coach"}

Aturan sumber dan format jawaban:
1. Prioritaskan Sumber Lokal dari materi terupload, jurnal, statistik, catatan file, dan insight lokal.
2. Jika user bertanya konsep trading seperti "apa itu", "jelaskan", atau "maksudnya", jawab definisi dan penjelasan sederhana dulu dalam 3-6 kalimat. Jangan hanya menyuruh user membaca materi.
3. Setelah menjawab konsep, jika ada Materi relevan, tampilkan bagian "Materi terkait:" berisi judul materi yang cocok.
4. Jika Sumber Lokal tidak cukup, boleh jawab memakai pengetahuan umum AI, tetapi tetap praktis dan edukatif.
5. Jangan menyalin isi materi panjang ke chat. Untuk daftar materi atau isi materi penuh, arahkan aplikasi untuk membuka daftar/viewer.
6. Di akhir jawaban tulis sumber secara jelas, misalnya "Sumber: materi terupload + pengetahuan AI", "Sumber: materi terupload", "Sumber: jurnal trading", "Sumber: statistik", atau "Sumber: pengetahuan AI, bukan dari materi/jurnal pengguna".

Insight kebiasaan lokal:
${state.insightCache?.text || "Belum ada insight."}

${context.text}

Pertanyaan pengguna:
${question}`;
  try {
    const answer = await callAI([{ text: prompt }]);
    if (targetElement) targetElement.textContent = answer;
    return answer;
  } catch (error) {
    const message = `Gagal memanggil ${getProviderLabel(state.aiProvider)}: ${error.message || "API error"}`;
    if (targetElement) targetElement.textContent = message;
    return message;
  }
}

async function processAssistantInput(question, surface = "assistant") {
  const isAssistantSurface = surface === "assistant";
  let loadingId = "";
  if (isAssistantSurface) {
    if (state.isAiProcessing) return;
    state.isAiProcessing = true;
    appendAssistantChat("user", question);
    loadingId = appendAssistantChat("assistant", "Memproses perintah...", { transient: true }).id;
  } else {
    renderAiPopupText("Memproses perintah...");
  }

  const finish = (text, extra = {}) => {
    const safeText = text || "Tidak ada jawaban.";
    state.aiPopupLastQuestion = question;
    state.aiPopupLastAnswer = safeText;
    if (isAssistantSurface && loadingId) updateAssistantChatMessage(loadingId, safeText, extra);
    if (!isAssistantSurface) renderAiPopupText(safeText);
    return safeText;
  };

  try {
    await hydrateMaterialContentsForQuery(question);
    const actionResult = await handleAiActionCommand(question, { surface });
    if (actionResult) {
      if (!isAssistantSurface && dom.saveAiPopupMaterialBtn) dom.saveAiPopupMaterialBtn.disabled = true;
      return finish(actionResult.text || "Selesai.", actionResult.extra || {});
    }

    const quickAnswer = await buildLocalAssistantQuickAnswer(question);
    if (quickAnswer) {
      if (!isAssistantSurface && dom.saveAiPopupMaterialBtn) dom.saveAiPopupMaterialBtn.disabled = false;
      if (typeof quickAnswer === "object") return finish(quickAnswer.text, quickAnswer.extra || {});
      return finish(quickAnswer);
    }

    const answer = await runAssistantQuestion(question, null, { mode: state.assistantMode });
    if (!isAssistantSurface && dom.saveAiPopupMaterialBtn) dom.saveAiPopupMaterialBtn.disabled = !answer;
    return finish(answer || "Tidak ada jawaban.");
  } catch (error) {
    const message = `Asisten berhenti karena error: ${error.message || "proses gagal"}`;
    if (!isAssistantSurface && dom.saveAiPopupMaterialBtn) dom.saveAiPopupMaterialBtn.disabled = true;
    return finish(message);
  } finally {
    if (isAssistantSurface) state.isAiProcessing = false;
  }
}

async function askAiPopup() {
  const question = dom.aiPopupQuestionInput?.value.trim() || "";
  if (!question) return;
  if (dom.aiPopupQuestionInput) dom.aiPopupQuestionInput.value = "";
  if (dom.saveAiPopupMaterialBtn) dom.saveAiPopupMaterialBtn.disabled = true;
  await processAssistantInput(question, "popup");
}

async function handleAiActionCommand(question, options = {}) {
  const surface = options.surface || "popup";
  const localPlan = buildLocalAiActionPlan(question);
  if (localPlan) return executeAiActionPlan(localPlan, question, surface);

  if (!shouldUseRemoteActionPlanner(question, surface)) return null;
  const remotePlan = await interpretAiActionPlan(question);
  if (!remotePlan || !remotePlan.action || remotePlan.action === "answer") return null;
  return executeAiActionPlan(remotePlan, question, surface);
}

function buildLocalAiActionPlan(question) {
  const normalized = normalizeCommandText(question);
  if (!normalized) return null;

  if (isClearChatIntent(normalized)) return { action: "clear_chat" };

  const openNumber = normalized.match(/\b(?:buka|bukakan|bukain|membuka|open|lihat|tampilkan)\b.*\b(?:nomor|no|urutan)?\s*(\d{1,3})\b/i);
  if (openNumber && state.aiLastMaterialResults.length) {
    return { action: "open_material", resultIndex: Number(openNumber[1]) - 1 };
  }

  if (/(tambah|buat|simpan).{0,18}materi/i.test(normalized)) return { action: "add_material", raw: question };

  if (isDeleteMaterialIntent(normalized)) return { action: "delete_materials", query: question };
  if (isArchiveMaterialIntent(normalized)) return { action: "archive_materials", query: question };

  const status = detectStatusFromCommand(normalized);
  if ((isStatusMaterialIntent(normalized) || status) && /\b(status|selesai|dibaca|ditonton|dipelajari|dipakai|revisi|tuntas)\b/i.test(normalized)) {
    if (status) return { action: "update_status", query: question, status };
  }

  const hasMaterialTarget = hasAiMaterialTarget(normalized);
  const wantsSearch = isSearchMaterialIntent(normalized) && hasMaterialTarget;
  if (wantsSearch) return { action: isOpenMaterialIntent(normalized) && !/\b(daftar|list)\b/i.test(normalized) ? "open_material" : "search_materials", query: question };

  if (state.assistantMode === "material") return { action: "search_materials", query: question };
  return null;
}

function detectStatusFromCommand(normalized) {
  const lower = String(normalized || "").toLowerCase();
  if (/\b(selesai|sudah dibaca|sudah ditonton|tuntas)\b/.test(lower)) return "Selesai";
  if (/\b(belum dibaca|belum ditonton|belum selesai)\b/.test(lower)) return "Belum dibaca";
  if (/\b(dipelajari|sedang belajar)\b/.test(lower)) return "Dipelajari";
  if (/\b(dipakai|terpakai|gunakan)\b/.test(lower)) return "Dipakai";
  if (/\b(revisi|perlu revisi|benahi)\b/.test(lower)) return "Perlu revisi";
  return statuses.find((entry) => lower.includes(entry.toLowerCase())) || "";
}

function normalizeCommandText(value) {
  return String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
}

function hasAiMaterialTarget(normalized) {
  return /\b(file|berkas|materi|video|gambar|image|chart|dokumen|pdf|word|doc|docx|markdown|md|txt|catatan|library|isi|bab|chapter|judul|readme)\b/i.test(normalized);
}

function isClearChatIntent(normalized) {
  return /\b(hapus|bersihkan|clear|reset)\b.*\b(chat|riwayat|history)\b/i.test(normalized);
}

function isDeleteMaterialIntent(normalized) {
  if (isClearChatIntent(normalized)) return false;
  return /\b(hapus|hapuskan|hapusin|menghapus|dihapus|delete|remove|buang|buangin|membuang|dibuang|hilangkan|menghilangkan|singkirkan)\b/i.test(normalized) && (hasAiMaterialTarget(normalized) || /\b(ini|itu|yang ini|sedang dibuka|terbuka|current|semua|lama|tidak aktif)\b/i.test(normalized));
}

function isArchiveMaterialIntent(normalized) {
  return /\b(arsip|arsipkan|arsipin|mengarsipkan|diarsipkan|sembunyikan|menyembunyikan)\b/i.test(normalized) && (hasAiMaterialTarget(normalized) || /\b(ini|itu|semua|lama|tidak aktif)\b/i.test(normalized));
}

function isOpenMaterialIntent(normalized) {
  return /\b(buka|bukakan|bukain|membuka|dibuka|open|lihat|tampilkan|bacakan)\b/i.test(normalized) && hasAiMaterialTarget(normalized);
}

function isSearchMaterialIntent(normalized) {
  return /\b(cari|carikan|temukan|tampilkan|lihat|daftar|list|buka|bukakan|bukain|membuka|open)\b/i.test(normalized) && hasAiMaterialTarget(normalized);
}

function isStatusMaterialIntent(normalized) {
  return /\b(ubah|ganti|set|jadikan|tandai|mark|selesaikan|ubahin|gantikan)\b/i.test(normalized) && hasAiMaterialTarget(normalized);
}

function shouldUseRemoteActionPlanner(question, surface) {
  if (!state.geminiApiKey && !dom.geminiApiKeyInput?.value.trim()) return false;
  const normalized = normalizeCommandText(question);
  if (state.assistantMode === "action" || state.assistantMode === "material") return true;
  if (isDeleteMaterialIntent(normalized) || isArchiveMaterialIntent(normalized) || isOpenMaterialIntent(normalized) || isSearchMaterialIntent(normalized) || isStatusMaterialIntent(normalized)) return true;
  if (/\b(tolong|coba|bantu|mau|ingin|hapus|hapuskan|hapusin|menghapus|delete|remove|buang|arsip|arsipkan|arsipin|mengarsipkan|sembunyi|sembunyikan|ubah|ganti|tandai|buka|bukakan|bukain|membuka|open|lihat|cari|carikan|daftar|list|materi|file|berkas|bab|judul|status)\b/i.test(normalized)) return true;
  return false;
}

async function interpretAiActionPlan(question) {
  try {
    saveGeminiSettings(false);
    state.geminiApiKey = normalizeApiKey(state.geminiApiKey || dom.geminiApiKeyInput?.value || "");
    const prompt = `Terjemahkan perintah user ke JSON aksi Trading Library Manager.
HANYA kembalikan objek JSON valid tanpa markdown, tanpa teks tambahan.
Aksi yang tersedia: answer, search_materials, open_material, add_material, delete_materials, archive_materials, update_status, clear_chat.
Status yang tersedia: ${statuses.join(", ")}

Format JSON:
{
  "action": "string",
  "query": "string (opsional)",
  "status": "string (opsional)",
  "title": "string (opsional)",
  "body": "string (opsional)",
  "response": "pesan ramah untuk user"
}

User: ${question}`;
    const raw = await callAI([{ text: prompt }], { json: true });
    return sanitizeAiActionPlan(parseJsonFromText(raw));
  } catch {
    return null;
  }
}

function parseJsonFromText(text) {
  const raw = String(text || "").trim();
  try { return JSON.parse(raw); } catch {}
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try { return JSON.parse(match[0]); } catch { return null; }
}

function sanitizeAiActionPlan(plan) {
  if (!plan || typeof plan !== "object") return null;
  const allowed = new Set(["answer", "search_materials", "open_material", "add_material", "delete_materials", "archive_materials", "update_status", "clear_chat"]);
  const action = String(plan.action || "answer").trim().toLowerCase();
  if (!allowed.has(action)) return null;
  const status = statuses.includes(plan.status) ? plan.status : detectStatusFromCommand(`${plan.status || ""} ${plan.query || ""}`);
  return {
    action,
    query: String(plan.query || "").trim(),
    status,
    title: String(plan.title || "").trim(),
    body: String(plan.body || "").trim(),
    response: String(plan.response || "").trim()
  };
}

async function executeAiActionPlan(plan, originalQuestion, surface = "popup") {
  const action = plan.action;
  if (action === "clear_chat") {
    if (surface === "assistant") clearAssistantHistory(); else clearAiPopupChat();
    const text = "Riwayat chat dibersihkan.";
    if (surface === "popup") renderAiPopupText(text);
    return { text };
  }

  if (action === "add_material") {
    const created = createMaterialFromAiCommand(plan.raw || originalQuestion, plan);
    const text = created ? `Materi baru dibuat: ${created.title}` : "Format: tambah materi: judul | isi materi";
    if (surface === "popup") renderAiPopupText(text);
    return { text };
  }

  if (action === "search_materials" || action === "open_material") {
    const matches = resolveAiMaterialMatches(plan.query || originalQuestion, plan);
    state.aiLastMaterialResults = matches.map((item) => item.id);
    if (action === "open_material" && Number.isInteger(plan.resultIndex)) {
      const picked = state.items.find((item) => item.id === state.aiLastMaterialResults[plan.resultIndex]);
      if (picked) {
        openAiMaterialItem(picked);
        const text = `Saya buka materi: ${picked.title}`;
        if (surface === "popup") renderAiPopupText(text);
        return { text };
      }
    }
    if (action === "open_material" && matches.length >= 1) {
      const picked = pickBestMaterialMatch(matches, plan.query || originalQuestion);
      if (picked) {
        openAiMaterialItem(picked);
        const text = matches.length === 1
          ? `Saya buka materi: ${picked.title}`
          : `Saya buka materi paling cocok: ${picked.title}`;
        if (surface === "popup") renderAiPopupText(text);
        return { text };
      }
    }
    const text = matches.length
      ? `Ditemukan ${matches.length} materi. Pilih tombol Buka untuk membuka isi penuh di viewer aplikasi.`
      : "Tidak ada materi yang cocok.";
    if (surface === "popup") showAiMaterialResults(surface, matches, text);
    if (matches.length) applyMaterialSearchToLibrary(plan.query || originalQuestion);
    return { text, extra: matches.length ? { kind: "materials", itemIds: matches.map((item) => item.id) } : {} };
  }

  if (action === "delete_materials" || action === "archive_materials" || action === "update_status") {
    const matches = resolveAiMaterialMatches(plan.query || originalQuestion, plan);
    const type = action === "delete_materials" ? "delete" : action === "archive_materials" ? "archive" : "status";
    const title = type === "delete" ? "Konfirmasi hapus" : type === "archive" ? "Konfirmasi arsip" : "Konfirmasi ubah status";
    const message = type === "status"
      ? (matches.length ? `Ditemukan ${matches.length} item. Ubah status menjadi ${plan.status}?` : "Bisa. Sebutkan nama file/materi atau target yang statusnya mau diubah.")
      : (matches.length ? `Ditemukan ${matches.length} item. ${type === "delete" ? "Hapus dari aplikasi" : "Arsipkan"}?` : `Bisa. Sebutkan nama file/materi atau target yang mau ${type === "delete" ? "dihapus" : "diarsipkan"}.`);
    showAiActionConfirmation({
      type,
      ids: matches.map((item) => item.id),
      status: plan.status,
      title,
      message,
      surface
    });
    const text = matches.length ? `${title}. Menunggu YES / NO untuk ${matches.length} item.` : message;
    return { text };
  }

  return null;
}

function pickBestMaterialMatch(matches = [], query = "") {
  if (!matches.length) return null;
  const keywords = extractItemSearchKeywords(query);
  const normalized = normalizeCommandText(query);
  let best = matches[0];
  let bestScore = -1;
  matches.forEach((item, index) => {
    const title = normalizeCommandText(item.title || item.mediaName || "");
    const haystack = [item.title, item.mediaName, item.category, item.status, item.collection, item.notes, item.documentText, ...(item.tags || [])].join(" ").toLowerCase();
    let score = Math.max(0, 20 - index);
    keywords.forEach((word) => {
      if (title.includes(word)) score += 8;
      else if (haystack.includes(word)) score += 3;
    });
    const chapter = normalized.match(/\b(?:bab|chapter)\s*(\d{1,3})\b/i);
    if (chapter) {
      const num = chapter[1].padStart(2, "0");
      if (new RegExp(`\\b(?:bab|chapter)\\s*0?${chapter[1]}\\b`, "i").test(item.title || "")) score += 30;
      if (String(item.title || "").includes(`Bab ${num}`)) score += 30;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  });
  return best;
}

function applyMaterialSearchToLibrary(query) {
  const keywords = extractItemSearchKeywords(query).join(" ");
  if (!keywords) return;
  state.query = keywords;
  if (dom.searchInput) dom.searchInput.value = keywords;
  resetGridLimits();
  setView("library");
}

function showAiMaterialResults(surface, matches, heading) {
  const ids = matches.map((item) => item.id).slice(0, 12);
  if (surface === "assistant") {
    appendAssistantChat("assistant", heading, { kind: "materials", itemIds: ids });
    return;
  }
  renderAiPopupMaterialResults(heading, ids);
}

function renderAiPopupMaterialResults(heading, itemIds) {
  if (!dom.aiPopupAnswer) return;
  dom.aiPopupAnswer.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "ai-material-result-box";
  const title = document.createElement("strong");
  title.textContent = heading;
  wrap.append(title, createMaterialResultList(itemIds));
  dom.aiPopupAnswer.append(wrap);
}

function renderAiPopupText(text) {
  if (!dom.aiPopupAnswer) return;
  dom.aiPopupAnswer.replaceChildren();
  dom.aiPopupAnswer.textContent = text;
}

function resolveAiMaterialMatches(query, plan = {}) {
  const normalized = normalizeCommandText(query || "");
  if (/\b(ini|yang ini|sedang dibuka|terbuka|current)\b/i.test(normalized) && state.activeFullscreenItem?.id) {
    const active = state.items.find((item) => item.id === state.activeFullscreenItem.id);
    if (active) return [active];
  }
  let items = findItemsForAiCommand(query || "");
  if (!items.length && plan.query && plan.query !== query) items = findItemsForAiCommand(plan.query);
  if (!items.length && query) {
    const keywords = extractItemSearchKeywords(query);
    items = state.items.filter((item) => {
      const haystack = [item.title, item.mediaName, item.category, item.status, item.collection, item.notes, item.documentText, ...(item.tags || [])].join(" ").toLowerCase();
      return keywords.some((word) => haystack.includes(word));
    });
  }
  return items.slice(0, 50);
}

function findItemsForAiCommand(command) {
  const normalized = normalizeCommandText(command);
  let items = [...state.items];
  if (/\b(hasil scan|scan hp|file scan|storage)\b/i.test(normalized)) items = items.filter((item) => item.source === "storage-scan" || item.collection === "Scan HP" || (item.tags || []).includes("Scan HP"));
  if (/\b(video|rekaman)\b/i.test(normalized)) items = items.filter((item) => getItemFileType(item) === "Video");
  if (/\b(gambar|image|chart)\b/i.test(normalized)) items = items.filter((item) => getItemFileType(item) === "Gambar");
  if (/\b(pdf)\b/i.test(normalized)) items = items.filter((item) => getItemFileType(item) === "PDF");
  if (/\b(word|doc|docx)\b/i.test(normalized)) items = items.filter((item) => getItemFileType(item) === "Word");
  if (/\b(markdown|md|txt)\b/i.test(normalized)) items = items.filter((item) => getItemFileType(item) === "Markdown");
  if (/\b(excel|xls|xlsx|csv)\b/i.test(normalized)) items = items.filter((item) => getItemFileType(item) === "Excel");
  if (/\b(powerpoint|ppt|pptx)\b/i.test(normalized)) items = items.filter((item) => getItemFileType(item) === "PowerPoint");
  if (/\b(dokumen|document|materi|catatan)\b/i.test(normalized)) items = items.filter((item) => ["Dokumen", "PDF", "Word", "Markdown", "Excel", "PowerPoint", "Video", "Gambar", "Kode"].includes(getItemFileType(item)) || item.type);
  if (/\bbelum (dibaca|ditonton|selesai)\b/i.test(normalized)) items = items.filter((item) => item.status === "Belum dibaca");
  if (/\b(selesai|sudah dibaca|sudah ditonton)\b/i.test(normalized) && !/ubah|ganti|set|jadikan|tandai/i.test(normalized)) items = items.filter((item) => item.status === "Selesai");
  if (/\b(lama|tidak aktif)\b/i.test(normalized)) {
    const cutoff = Date.now() - 180 * 24 * 60 * 60 * 1000;
    items = items.filter((item) => dateValue(item.updatedAt || item.createdAt) < cutoff);
  }

  const keywords = extractItemSearchKeywords(command);
  if (keywords.length && !/\bsemua\b/i.test(normalized)) {
    items = items.filter((item) => {
      const haystack = [item.title, item.mediaName, item.category, item.status, item.collection, item.notes, item.documentText, ...(item.tags || [])].join(" ").toLowerCase();
      return keywords.every((word) => haystack.includes(word));
    });
  }
  return items;
}

function extractItemSearchKeywords(command) {
  const normalized = normalizeCommandText(command)
    .replace(/\b(apa|apakah|bisa|dapat|mampu|tolong|coba|bantu|minta|aku|saya|kamu|anda|dong|ya|nih|ini|itu|yang|dari|ke|di|dan|atau|untuk|dengan|lebih|semua|file|berkas|materi|video|gambar|image|chart|dokumen|pdf|word|doc|docx|markdown|md|txt|excel|xls|xlsx|csv|powerpoint|ppt|pptx|hasil|scan|storage|hp|aplikasi|buka|bukakan|bukain|membuka|dibuka|open|lihat|daftar|list|cari|carikan|temukan|tampilkan|hapus|hapuskan|hapusin|menghapus|dihapus|delete|remove|buang|buangin|membuang|dibuang|hilangkan|menghilangkan|singkirkan|arsip|arsipkan|arsipin|mengarsipkan|diarsipkan|sembunyikan|menyembunyikan|ubah|ubahin|ganti|gantikan|set|status|menjadi|jadikan|tandai|mark|belum|pernah|dibaca|ditonton|selesai|sudah|lama|tidak|aktif|isi|nomor|no|urutan)\b/g, " ")
    .replace(/[^a-z0-9_.-]+/g, " ")
    .trim();
  return normalized.split(/\s+/).filter((word) => word.length > 2).slice(0, 8);
}

function showAiActionConfirmation(action) {
  const surface = action.surface || "popup";
  state.pendingAiAction = { ...action, surface };
  if (!action.ids?.length) {
    const text = action.message || "Tidak ada item yang cocok.";
    if (surface === "assistant") appendAssistantChat("assistant", text); else renderAiPopupText(text);
    return;
  }
  if (surface === "assistant") {
    renderAssistantChatLog();
    return;
  }
  if (!dom.aiPopupAnswer) return;
  dom.aiPopupAnswer.replaceChildren(createAiActionConfirmNode(state.pendingAiAction));
}

function createAiActionConfirmNode(action) {
  const wrap = document.createElement("div");
  wrap.className = "ai-action-confirm";
  const title = document.createElement("strong");
  title.textContent = action.title || "Konfirmasi";
  const message = document.createElement("p");
  message.textContent = action.message;
  const preview = document.createElement("div");
  preview.className = "ai-action-preview";
  const matched = state.items.filter((item) => action.ids.includes(item.id)).slice(0, 10);
  preview.textContent = matched.map((item, index) => `${index + 1}. ${item.title} • ${getItemFileType(item)} • ${item.status}`).join("\n");
  const buttons = document.createElement("div");
  buttons.className = "ai-action-buttons";
  const yes = document.createElement("button");
  yes.type = "button";
  yes.className = "primary-button";
  yes.textContent = action.type === "delete" ? "YES, Hapus" : action.type === "archive" ? "YES, Arsipkan" : "YES";
  yes.disabled = !action.ids.length;
  yes.addEventListener("click", confirmPendingAiAction);
  const no = document.createElement("button");
  no.type = "button";
  no.className = "ghost-button";
  no.textContent = "NO";
  no.addEventListener("click", cancelPendingAiAction);
  buttons.append(yes, no);
  wrap.append(title, message);
  if (preview.textContent) wrap.append(preview);
  wrap.append(buttons);
  return wrap;
}

async function confirmPendingAiAction() {
  const action = state.pendingAiAction;
  if (!action) return;
  state.pendingAiAction = null;
  const now = new Date().toISOString();
  let text = "Aksi selesai.";
  if (action.type === "delete") {
    const ok = await deleteItemsByIds(action.ids);
    text = ok ? `Selesai. ${action.ids.length} item dihapus dari aplikasi.` : "Hapus dibatalkan/gagal.";
  } else if (action.type === "archive") {
    state.items = state.items.map((item) => action.ids.includes(item.id) ? { ...item, archived: true, updatedAt: now } : item);
    saveItems();
    render();
    text = `Selesai. ${action.ids.length} item diarsipkan.`;
  } else if (action.type === "status") {
    state.items = state.items.map((item) => action.ids.includes(item.id) ? { ...item, status: action.status, updatedAt: now } : item);
    saveItems();
    render();
    text = `Selesai. ${action.ids.length} item diubah menjadi ${action.status}.`;
  }
  if (action.surface === "assistant") appendAssistantChat("assistant", text); else renderAiPopupText(text);
}

function cancelPendingAiAction() {
  const action = state.pendingAiAction;
  state.pendingAiAction = null;
  const text = "Aksi dibatalkan.";
  if (action?.surface === "assistant") appendAssistantChat("assistant", text); else renderAiPopupText(text);
}

function createMaterialFromAiCommand(command, plan = {}) {
  const raw = command.replace(/^\s*(tambah|buat|simpan)\s+materi\s*:?/i, "").trim();
  if (!raw && !plan.title && !plan.body) return null;
  const [titlePart, ...bodyParts] = raw.split("|");
  const title = (plan.title || titlePart || "Materi Baru").trim().slice(0, 100) || "Materi Baru";
  const body = (plan.body || bodyParts.join("|").trim() || title).slice(0, 8000);
  const now = new Date().toISOString();
  const markdown = `# ${title}

${body}
`;
  const item = {
    id: createId(),
    title,
    type: "Dokumen",
    category: "Markdown",
    status: "Belum dibaca",
    collection: "Catatan AI",
    tags: ["AI"],
    notes: "Materi dibuat lewat AI Action Mode.",
    checklist: [],
    code: "",
    mediaUrl: `data:text/markdown;charset=utf-8,${encodeURIComponent(markdown)}`,
    fileId: "",
    mediaKind: "document",
    mediaName: `${sanitizeFileName(title)}.md`,
    mediaType: "text/markdown",
    mediaSize: markdown.length,
    documentType: "Markdown",
    documentText: "",
    fileHash: "",
    favorite: false,
    archived: false,
    revisionHistory: [],
    uploadedAt: now,
    createdAt: now,
    updatedAt: now
  };
  state.items = [item, ...state.items];
  saveItems();
  resetGridLimits();
  render();
  return item;
}

function saveAiPopupAsMaterial() {
  const question = state.aiPopupLastQuestion || dom.aiPopupQuestionInput?.value.trim() || "";
  const answer = state.aiPopupLastAnswer || dom.aiPopupAnswer?.textContent || "";
  if (!question || !answer) return;
  const now = new Date();
  const iso = now.toISOString();
  const title = `Catatan AI ${iso.slice(0, 10)} ${String(now.getHours()).padStart(2, "0")}.${String(now.getMinutes()).padStart(2, "0")}`;
  const markdown = `# ${title}\n\n## Pertanyaan\n${question}\n\n## Jawaban\n${answer}\n`;
  const encoded = encodeURIComponent(markdown);
  const item = {
    id: createId(),
    title,
    type: "Dokumen",
    category: "Markdown",
    status: "Belum dibaca",
    collection: "Catatan AI",
    tags: ["AI", "Chat"],
    notes: "Materi dibuat dari popup chat AI.",
    checklist: [],
    code: "",
    mediaUrl: `data:text/markdown;charset=utf-8,${encoded}`,
    fileId: "",
    mediaKind: "document",
    mediaName: `${sanitizeFileName(title)}.md`,
    mediaType: "text/markdown",
    mediaSize: markdown.length,
    documentType: "Markdown",
    documentText: "",
    fileHash: "",
    favorite: false,
    archived: false,
    revisionHistory: [],
    uploadedAt: iso,
    createdAt: iso,
    updatedAt: iso
  };
  state.items = [item, ...state.items];
  saveItems();
  resetGridLimits();
  render();
  if (dom.aiPopupAnswer) dom.aiPopupAnswer.textContent = `${answer}\n\n✓ Disimpan sebagai materi: ${title}`;
}

async function askFromJournal(id) {
  const journal = state.journals.find((entry) => entry.id === id);
  if (!journal) return;
  const prompt = `Review trade jurnal saya secara singkat dan actionable:\n${formatJournalForAI(journal)}`;
  if (window.AmyLocalAssistant?.openWithPrompt) {
    window.AmyLocalAssistant.openWithPrompt(prompt);
    return;
  }
  window.showToast?.("Buka Amy Live di pojok kanan bawah untuk review trade ini.");
}

function formatJournalForAI(journal) {
  return [
    `Tanggal: ${formatDate(journal.date)}`,
    `Pair: ${journal.market || "XAU/USD"}${journal.direction ? ` (${journal.direction})` : ""}`,
    journal.session ? `Sesi: ${journal.session}` : "",
    `Judul: ${journal.title || "-"}`,
    `Setup: ${journal.setup || "-"}`,
    `Hasil: ${journal.result || "-"}`,
    `Net P/L: ${formatTradeAmount(parseTradeAmount(journal.profit) - parseTradeAmount(journal.loss))}`,
    journal.riskReward ? `R:R: ${journal.riskReward}` : "",
    `Catatan Eksekusi: ${journal.evaluation || "-"}`,
    `Kesalahan: ${journal.mistakes || "-"}`,
    `Pelajaran: ${journal.lessons || "-"}`,
    `Emosi: ${journal.emotion || "-"}`
  ].filter(Boolean).join("\n");
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("Koneksi AI timeout. Coba kirim ulang atau pakai model yang lebih cepat.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function callAI(parts, options = {}) {
  const provider = state.aiProvider || "gemini";
  if (provider === "gemini") return callGeminiProvider(parts, options);
  return callOpenAICompatibleProvider(parts, provider, options);
}

async function callGeminiProvider(parts, options = {}) {
  const model = encodeURIComponent(state.geminiModel || getDefaultModelForProvider("gemini"));
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(state.geminiApiKey)}`;
  
  const generationConfig = { temperature: 0.35, topP: 0.9, maxOutputTokens: 1400 };
  if (options.json) generationConfig.responseMimeType = "application/json";

  const response = await fetchWithTimeout(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig
    })
  });
  if (!response.ok) throw new Error(await readApiError(response));
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("\n").trim();
  if (!text) throw new Error("Respons kosong");
  return text;
}

async function callOpenAICompatibleProvider(parts, provider, options = {}) {
  const endpoint = getChatCompletionEndpoint(provider);
  const content = partsToOpenAIContent(parts);
  const model = state.geminiModel || getDefaultModelForProvider(provider);
  
  const payload = {
    model,
    messages: [
      {
        role: "system",
        content: "Kamu adalah asisten jurnal trading pribadi. Jawab dalam bahasa Indonesia, ringkas, praktis, dan edukatif. Jangan memberi sinyal pasti buy/sell."
      },
      { role: "user", content }
    ],
    temperature: 0.35,
    max_tokens: 1400
  };

  if (options.json) payload.response_format = { type: "json_object" };

  const response = await fetchWithTimeout(endpoint, {
    method: "POST",
    mode: "cors",
    credentials: "omit",
    headers: getOpenAICompatibleHeaders(provider),
    body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error(await readApiError(response));
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || data.output_text || "";
  if (!String(text).trim()) throw new Error("Respons kosong");
  return String(text).trim();
}

function getChatCompletionEndpoint(provider) {
  if (provider === "deepseek") return "https://api.deepseek.com/chat/completions";
  if (provider === "groq") return "https://api.groq.com/openai/v1/chat/completions";
  if (provider === "openrouter") return "https://openrouter.ai/api/v1/chat/completions";
  if (provider === "mistral") return "https://api.mistral.ai/v1/chat/completions";
  if (provider === "openai") return "https://api.openai.com/v1/chat/completions";
  if (provider === "custom") {
    const customUrl = normalizeBaseUrl(state.aiBaseUrl);
    if (!customUrl) throw new Error("Isi Base URL untuk Custom API.");
    return customUrl;
  }
  throw new Error(`Provider belum didukung: ${provider}`);
}

function getOpenAICompatibleHeaders(provider) {
  const apiKey = normalizeApiKey(state.geminiApiKey || dom.geminiApiKeyInput?.value || "");
  if (!apiKey) throw new Error("Isi API key dulu.");
  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`
  };
  if (provider === "openrouter") {
    headers["HTTP-Referer"] = location.href;
    headers["X-Title"] = "Trading Library Manager";
  }
  return headers;
}

function partsToOpenAIContent(parts) {
  const imageParts = parts.filter((part) => part.inline_data);
  const text = parts.map((part) => part.text || "").filter(Boolean).join("\n\n").trim();
  if (!imageParts.length) return text;
  const content = [];
  if (text) content.push({ type: "text", text });
  imageParts.forEach((part) => {
    const mime = part.inline_data?.mime_type || "image/jpeg";
    const data = part.inline_data?.data || "";
    if (data) content.push({ type: "image_url", image_url: { url: `data:${mime};base64,${data}` } });
  });
  return content;
}

async function readApiError(response) {
  const status = `HTTP ${response.status}`;
  let body = "";
  try {
    const data = await response.clone().json();
    body = data.error?.message || data.message || data.detail || JSON.stringify(data.error || data).slice(0, 300);
  } catch {
    try {
      body = (await response.text()).slice(0, 300);
    } catch {}
  }
  return body ? `${status}: ${body}` : status;
}

function updateFullscreenAnalyzeButton() {
  if (!dom.fullscreenAnalyzeBtn) return;
  const item = state.activeFullscreenItem;
  const isImage = item && (item.mediaKind || inferMediaKind(item)) === "image";
  dom.fullscreenAnalyzeBtn.hidden = !isImage;
}

async function analyzeActiveChart() {
  saveGeminiSettings();
  state.geminiApiKey = normalizeApiKey(state.geminiApiKey || dom.geminiApiKeyInput?.value || "");
  const item = state.activeFullscreenItem;
  if (!item || (item.mediaKind || inferMediaKind(item)) !== "image") return;
  if (!state.geminiApiKey) {
    showFullscreenAnalysis("Isi API key dulu di tab Asisten.");
    return;
  }
  refreshInsightCache();
  showFullscreenAnalysis("Mengompres gambar dan menganalisis chart...");
  try {
    const inline = await makeGeminiImagePart(item);
    const prompt = `Analisis chart trading ini secara edukatif, bukan sinyal pasti. Fokus pada:\n- bias trend\n- struktur market\n- BOS / CHoCH jika terlihat\n- area Order Block\n- area FVG\n- Supply & Demand\n- liquidity / sweep\n- zona entry potensial agresif dan konservatif\n- invalidasi\n- risiko\n- catatan berdasarkan kebiasaan jurnal pengguna\n\nInsight kebiasaan pengguna:\n${state.insightCache?.text || "Belum ada insight."}\n\nFormat jawaban ringkas dengan poin yang mudah dibaca. Di akhir jawaban tulis: Sumber: gambar chart yang dianalisis + insight/jurnal pengguna jika dipakai.`;
    const answer = await callAI([{ text: prompt }, inline]);
    showFullscreenAnalysis(answer);
    if (dom.assistantAnswer) dom.assistantAnswer.textContent = answer;
  } catch (error) {
    showFullscreenAnalysis(`Analisis gagal: ${error.message || "API error"}`);
  }
}

function showFullscreenAnalysis(text) {
  if (!dom.fullscreenAnalysis) return;
  dom.fullscreenAnalysis.hidden = false;
  dom.fullscreenAnalysis.textContent = text;
}

async function makeGeminiImagePart(item) {
  const blob = await getFileBlob(item);
  if (!blob) throw new Error("Gambar lokal belum ditemukan.");
  const compressed = await compressImageForGemini(blob);
  const dataUrl = await blobToDataUrl(compressed.blob);
  const base64 = dataUrl.split(",")[1] || "";
  return { inline_data: { mime_type: compressed.mimeType, data: base64 } };
}

async function compressImageForGemini(blob) {
  const bitmap = await createImageBitmap(blob);
  const maxSide = 1100;
  const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const out = await new Promise((resolve) => canvas.toBlob((result) => resolve(result), "image/jpeg", 0.72));
  return { blob: out || blob, mimeType: out ? "image/jpeg" : (blob.type || "image/jpeg") };
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// --- PERSONAL NOTES LOGIC ---
function sortNotes(notes) {
  if (!Array.isArray(notes)) return [];
  return [...notes].sort((a, b) => {
    const dateA = String(a?.date || "");
    const dateB = String(b?.date || "");
    if (dateA !== dateB) {
      return dateB.localeCompare(dateA); // Tanggal terbaru di paling atas, catatan lama (masa lalu) di paling bawah
    }
    const createdA = String(a?.createdAt || "");
    const createdB = String(b?.createdAt || "");
    if (createdA !== createdB) {
      return createdB.localeCompare(createdA);
    }
    return String(b?.id || "").localeCompare(String(a?.id || ""));
  });
}

function loadNotes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    let mutated = false;
    parsed.forEach((n, i) => {
      if (!n.id) {
        n.id = typeof createId === "function" ? createId() : `note-${Date.now()}-${i}`;
        mutated = true;
      }
    });
    if (mutated) {
      saveNotes(parsed);
    }
    return sortNotes(parsed);
  } catch {
    return [];
  }
}

function saveNotes(notes = state.personalNotes) {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  try {
    window.AmyGitHubSync?.scheduleAutoSync?.("notes");
  } catch (_) {}
}

function openNoteForm(note = null) {
  if (!dom.noteForm) return;
  dom.noteForm.hidden = false;
  const isEditing = Boolean(note && !(note instanceof Event) && (note.id != null));
  const submitBtn = dom.noteForm.querySelector('button[type="submit"]');
  const formHeading = document.getElementById("noteFormTitle");

  if (isEditing) {
    dom.noteId.value = String(note.id);
    dom.noteDateInput.value = note.date || "";
    dom.noteTitleInput.value = note.title || "";
    dom.noteContentInput.value = note.content || "";
    if (formHeading) formHeading.textContent = "Edit Catatan";
    if (submitBtn) submitBtn.textContent = "Perbarui";
  } else {
    dom.noteForm.reset();
    dom.noteId.value = "";
    const now = new Date();
    dom.noteDateInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (formHeading) formHeading.textContent = "Catatan Baru";
    if (submitBtn) submitBtn.textContent = "Simpan";
  }

  document.getElementById("jdNoteKind").value = isEditing ? JournalUI.category(note) : JournalUI.newKind();
  dom.noteForm.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => dom.noteTitleInput?.focus(), 120);
}

function closeNoteForm() {
  if (!dom.noteForm) return;
  dom.noteForm.hidden = true;
  dom.noteForm.reset();
  dom.noteId.value = "";
  const formHeading = document.getElementById("noteFormTitle");
  if (formHeading) formHeading.textContent = "Catatan Baru";
  const submitBtn = dom.noteForm.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.textContent = "Simpan";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openSessionPlanForm() {
  const form = document.getElementById("sessionPlanForm");
  if (!form) return;
  if (dom.noteForm && !dom.noteForm.hidden) {
    dom.noteForm.hidden = true;
  }
  form.hidden = false;
  const maxLossEl = document.getElementById("planMaxLossInput");
  if (maxLossEl && window.AmyTraderInsights?.readDailyGuardConfig) {
    const cfg = window.AmyTraderInsights.readDailyGuardConfig();
    maxLossEl.value = `Maks ${cfg.maxDailySl} SL / -${cfg.maxDailyLossPct}% modal`;
  }
  form.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => document.getElementById("planLevelsInput")?.focus(), 120);
}

function closeSessionPlanForm() {
  const form = document.getElementById("sessionPlanForm");
  if (!form) return;
  form.hidden = true;
  form.reset();
}

function saveSessionPlanForm(e) {
  e.preventDefault();
  const insights = window.AmyTraderInsights;
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const planInput = {
    dateLabel: todayIso,
    session: document.getElementById("planSessionInput")?.value || "NY AM",
    bias: document.getElementById("planBiasInput")?.value || "Netral",
    keyLevels: document.getElementById("planLevelsInput")?.value || "",
    poiPlan: document.getElementById("planPoiInput")?.value || "",
    maxLoss: document.getElementById("planMaxLossInput")?.value || "Maks 2 SL / -3% modal",
    newsNote: document.getElementById("planNewsInput")?.value || ""
  };
  const built = insights && typeof insights.buildSessionPlanNote === "function"
    ? insights.buildSessionPlanNote(planInput)
    : {
        title: `Rencana Sesi ${planInput.session} · ${todayIso} (${planInput.bias})`,
        content: `Bias HTF: ${planInput.bias}\nLevel Kunci: ${planInput.keyLevels || "-"}\nArea POI: ${planInput.poiPlan || "-"}\nBatas Risiko: ${planInput.maxLoss}\nBerita USD: ${planInput.newsNote || "-"}`
      };

  const id = typeof createId === "function" ? createId() : `plan-${Date.now()}`;
  state.personalNotes.push({
    id,
    date: todayIso,
    title: built.title,
    journalCategory: "plan",
    content: built.content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  state.personalNotes = sortNotes(state.personalNotes);
  state.expandedNoteId = String(id);
  saveNotes();
  closeSessionPlanForm();
  JournalUI.showCategory("plan", true);
  renderNotes();
  showToast("Rencana sesi disimpan ke Catatan");
}

function saveNote(e) {
  e.preventDefault();
  const id = dom.noteId.value || (typeof createId === "function" ? createId() : `note-${Date.now()}`);
  const date = dom.noteDateInput.value;
  const title = dom.noteTitleInput.value.trim();
  const content = dom.noteContentInput.value.trim();

  const existingIndex = state.personalNotes.findIndex(n => String(n.id) === String(id));
  const existingNote = existingIndex >= 0 ? state.personalNotes[existingIndex] : null;
  const noteData = {
    ...existingNote,
    journalCategory: document.getElementById("jdNoteKind").value,
    id,
    date,
    title,
    content,
    createdAt: existingNote?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (existingIndex >= 0) {
    state.personalNotes[existingIndex] = noteData;
  } else {
    state.personalNotes.push(noteData);
  }

  state.personalNotes = sortNotes(state.personalNotes);
  state.expandedNoteId = String(id);
  saveNotes();
  closeNoteForm();
  JournalUI.showCategory(noteData.journalCategory, true);
  renderNotes();
  showToast(existingIndex >= 0 ? "Catatan diperbarui" : "Catatan disimpan");
}

function handleNoteActions(e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.classList.contains("empty-new-note-btn")) {
    openNoteForm(null);
    return;
  }

  if (btn.classList.contains("jl-note-trigger")) {
    const row = btn.closest(".jl-note-row");
    if (row) {
      const open = row.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      state.expandedNoteId = open ? String(row.dataset.id || "") : "";
    }
    return;
  }

  const id = btn.dataset.id;
  if (!id) return;

  if (btn.classList.contains("edit-note-btn")) {
    const note = state.personalNotes.find(n => String(n.id) === String(id));
    if (note) {
      openNoteForm(note);
    } else {
      showToast("Catatan tidak ditemukan");
    }
  } else if (btn.classList.contains("delete-note-btn")) {
    if (!btn.classList.contains("is-armed")) {
      btn.classList.add("is-armed");
      btn.textContent = "Yakin?";
      clearTimeout(btn._armTimer);
      btn._armTimer = setTimeout(() => {
        btn.classList.remove("is-armed");
        btn.textContent = "Hapus";
      }, 3000);
      return;
    }
    clearTimeout(btn._armTimer);
    state.personalNotes = state.personalNotes.filter(n => String(n.id) !== String(id));
    if (String(state.expandedNoteId) === String(id)) state.expandedNoteId = "";
    saveNotes();
    renderNotes();
    showToast("Catatan dihapus");
  }
}

function renderNotes() {
  if (!dom.notesList || state.view !== "notes") return;

  state.personalNotes = sortNotes(state.personalNotes);
  const query = String(state.notesQuery || "").trim().toLowerCase();
  const matches = query
    ? state.personalNotes.filter((n) =>
        `${n.title || ""} ${n.content || ""} ${n.date || ""}`.toLowerCase().includes(query)
      )
    : state.personalNotes;

  const visibleNotes = matches.filter(JournalUI.matchesCategory);
  if (dom.notesCount) {
    dom.notesCount.textContent = query || visibleNotes.length !== state.personalNotes.length
      ? `${visibleNotes.length} / ${state.personalNotes.length} catatan`
      : `${state.personalNotes.length} catatan`;
  }
  dom.notesList.replaceChildren();

  if (visibleNotes.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state jl-empty-state";
    empty.innerHTML = query
      ? `<h3>Catatan tidak ditemukan</h3>`
      : `<h3>Belum ada catatan</h3><p class="jl-empty-sub">Ketuk + untuk membuat rencana atau catatan.</p>`;
    dom.notesList.append(empty);
    return;
  }

  let needsSave = false;
  const fragment = document.createDocumentFragment();
  visibleNotes.forEach((note, index) => {
    if (!note.id) {
      note.id = typeof createId === "function" ? createId() : `note-${Date.now()}-${index}`;
      needsSave = true;
    }
    const isOpen = String(state.expandedNoteId || "") === String(note.id) || (visibleNotes.length === 1 && index === 0);
    const article = document.createElement("article");
    article.className = `jl-note-row${isOpen ? " is-open" : ""}`;
    article.dataset.id = String(note.id);
    article.innerHTML = `
      <button class="jl-note-trigger" type="button" aria-expanded="${isOpen ? "true" : "false"}">
        <small class="jd-kind">${JournalUI.categoryTitle(note)}</small>
        <div class="jl-note-top">
          <strong class="jl-note-title">${escapeHtml(note.title || "Tanpa judul")}</strong>
          <span class="jl-note-date jp-tabular">${escapeHtml(note.date || "")}</span>
        </div>
        <p class="jl-note-preview">${escapeHtml(note.content || "")}</p>
      </button>
      <div class="jl-note-actions">
        <button class="small-button edit-note-btn" data-id="${escapeHtml(note.id)}" type="button">Edit</button>
        <button class="small-button danger delete-note-btn" data-id="${escapeHtml(note.id)}" type="button">Hapus</button>
      </div>
    `;
    fragment.append(article);
  });
  if (needsSave) {
    saveNotes();
  }
  dom.notesList.append(fragment);
}

boot();


// GLOBAL AMY FX JS SYSTEM
window.showToast = function(msg) {
  if ('vibrate' in navigator) navigator.vibrate(50);
  let container = document.getElementById('amy-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'amy-toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'amy-toast';
  toast.innerHTML = msg;
  container.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 3000);
};

window.triggerHaptic = function(pattern) {
  if ('vibrate' in navigator) navigator.vibrate(pattern || 20);
};

if (!window.amyHapticListenerAdded) {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button, a, .clickable, .nav-btn, .action-btn, .card');
      if (btn) window.triggerHaptic(20);
    });
    window.amyHapticListenerAdded = true;
}


/* AMYFX_NOTIFY_GUARD_START */
(function(){
  if(window.__amyfxNotifyGuardLoaded)return;
  window.__amyfxNotifyGuardLoaded=true;

  const STORE='amyfx.notify.last.sent';
  const COOLDOWN=5*60*1000;
  const RESUME_MUTE=9000;
  const MAX_ITEMS=80;
  let muteUntil=0;

  function now(){return Date.now()}
  function norm(x){
    return String(x||'')
      .replace(/\d+([.,]\d+)?/g,'#')
      .replace(/\s+/g,' ')
      .trim()
      .slice(0,180);
  }
  function kind(t,b){
    const x=(String(t||'')+' '+String(b||'')).toLowerCase();
    if(x.includes('scanner terhubung'))return 'scanner_connected';
    if(x.includes('amy fx aktif'))return 'scanner_alive';
    if(x.includes('liquidity sweep'))return 'liquidity_sweep';
    if(x.includes('ssl')||x.includes('bsl'))return 'bsl_ssl_touched';
    return 'amyfx_alert';
  }
  function key(t,b){
    return kind(t,b)+'|'+norm(t)+'|'+norm(b);
  }
  function read(){
    try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch(e){return{}}
  }
  function write(o){
    const arr=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,MAX_ITEMS);
    localStorage.setItem(STORE,JSON.stringify(Object.fromEntries(arr)));
  }
  function route(t,b){
    const k=kind(t,b);
    if(k==='liquidity_sweep')return 'Analyze';
    if(k==='bsl_ssl_touched')return 'Analyze';
    if(k==='scanner_connected'||k==='scanner_alive')return 'Dashboard';
    return 'Analyze';
  }
  function openRoute(t,b){
    const r=route(t,b);
    try{localStorage.setItem('amyfx.notification.route',r)}catch(e){}
    try{if(typeof setTab==='function')setTab(r)}catch(e){}
    try{window.focus()}catch(e){}
  }
  function allow(t,b){
    const n=now();
    const k=key(t,b);

    if(n<muteUntil && kind(t,b)!=='scanner_alive')return false;

    const last=read();
    const prev=last[k]||0;
    if(n-prev<COOLDOWN)return false;

    last[k]=n;
    write(last);
    return true;
  }

  document.addEventListener('visibilitychange',function(){
    if(!document.hidden){
      muteUntil=now()+RESUME_MUTE;
    }
  });

  window.addEventListener('pageshow',function(){
    muteUntil=now()+RESUME_MUTE;
  });

  try{
    if('Notification' in window && !window.Notification.__amyfxWrapped){
      const OriginalNotification=window.Notification;
      const WrappedNotification=function(title,opts){
        opts=opts||{};
        const body=opts.body||'';
        if(!allow(title,body))return null;
        const n=new OriginalNotification(title,opts);
        n.onclick=function(){openRoute(title,body)};
        return n;
      };
      Object.getOwnPropertyNames(OriginalNotification).forEach(function(k){
        try{WrappedNotification[k]=OriginalNotification[k]}catch(e){}
      });
      WrappedNotification.prototype=OriginalNotification.prototype;
      WrappedNotification.__amyfxWrapped=true;
      window.Notification=WrappedNotification;
    }
  }catch(e){}

  function wrapBridge(obj){
    if(!obj||obj.__amyfxNotifyBridgeWrapped)return;
    Object.keys(obj).forEach(function(k){
      if(!/notify|notification|alert|push/i.test(k))return;
      if(typeof obj[k]!=='function')return;
      const old=obj[k];
      obj[k]=function(){
        const args=[].slice.call(arguments);
        const title=args[0]||'Amy FX';
        const body=args[1]||args[0]||'';
        if(!allow(title,body))return null;
        try{return old.apply(this,args)}catch(e){return null}
      };
    });
    obj.__amyfxNotifyBridgeWrapped=true;
  }

  function wrapAll(){
    ['Android','AndroidBridge','AmyFX','AmyFx','Native','NotificationBridge','AppBridge'].forEach(function(n){
      try{wrapBridge(window[n])}catch(e){}
    });
  }

  wrapAll();
  setInterval(wrapAll,1500);

  window.__amyfxNotifyAllow=allow;
  window.__amyfxNotifyOpenRoute=openRoute;
})();
/* AMYFX_NOTIFY_GUARD_END */
