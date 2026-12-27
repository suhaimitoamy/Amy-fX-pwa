/* Amy FX Pro — Public GitHub Cloud Video Backup, Anti-Duplicate & Auto-Discovery Engine */
(function initAmyCloudVideoSync(globalScope) {
  "use strict";

  const CONFIG_STORAGE_KEY = "amy_cloud_video_config_v1";
  const CATALOG_CACHE_KEY = "amy_cloud_videos_cache_v1";
  const DEFAULT_PUBLIC_REPO = "suhaimitoamy/Amy-fx";
  const FALLBACK_PUBLIC_REPOS = Object.freeze([
    "suhaimitoamy/Amy-fx",
    "suhaimitoamy/Amy-fx-pro"
  ]);
  const DEFAULT_BRANCH = "cloud-videos";
  const MANIFEST_PATH = "videos/manifest.json";
  const VIDEO_DIR = "videos";
  const GITHUB_API_BASE = "https://api.github.com";
  const GITHUB_API_VERSION = "2022-11-28";
  const MAX_CLOUD_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB per video (safe for GitHub Contents API + raw streaming)
  const MAX_THUMB_DATA_CHARS = 75000;

  const REPO_SEGMENT_RE = /^[A-Za-z0-9_.-]{1,100}$/;
  const BRANCH_RE = /^[A-Za-z0-9._/-]{1,100}$/;
  const ALLOWED_VIDEO_EXTS = new Set(["mp4", "webm", "ogg", "mov", "m4v"]);
  const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;
  const ALLOWED_VIDEO_URL_PREFIXES = [
    "https://raw.githubusercontent.com/",
    "https://cdn.jsdelivr.net/gh/",
    "https://github.com/"
  ];

  const DB_NAME = "tradingLibraryManager.files";
  const DB_VERSION = 2;
  const FILE_STORE = "files";
  const META_STORE = "metadata";

  let catalogInFlight = null;
  let lastCatalogAttemptMs = 0;

  function getDefaultStorage(storage) {
    if (storage) return storage;
    try {
      return globalScope.localStorage || null;
    } catch (_) {
      return null;
    }
  }

  function safeReadJson(storage, key, fallback) {
    const store = getDefaultStorage(storage);
    if (!store) return fallback;
    try {
      const raw = store.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function safeWriteJson(storage, key, value) {
    const store = getDefaultStorage(storage);
    if (!store) return false;
    try {
      store.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function parseRepoSlug(rawRepo) {
    const cleaned = String(rawRepo || "").trim().replace(/^\/+|\/+$/g, "");
    if (!cleaned) {
      return { valid: false, owner: "", name: "", slug: "", error: "Repositori video wajib diisi (contoh: owner/nama-repo)." };
    }
    if (/^https?:\/\//i.test(cleaned) || cleaned.includes("://") || cleaned.includes("..")) {
      return { valid: false, owner: "", name: "", slug: "", error: "Isi hanya format owner/repo tanpa URL lengkap." };
    }
    const parts = cleaned.split("/");
    if (parts.length !== 2) {
      return { valid: false, owner: "", name: "", slug: "", error: "Format repositori harus owner/nama-repo." };
    }
    const [owner, name] = parts;
    if (!REPO_SEGMENT_RE.test(owner) || !REPO_SEGMENT_RE.test(name) || owner === "." || name === ".") {
      return { valid: false, owner: "", name: "", slug: "", error: "Nama owner atau repositori mengandung karakter tidak valid." };
    }
    return { valid: true, owner, name, slug: `${owner}/${name}`, error: "" };
  }

  function validateBranchName(rawBranch) {
    const branch = String(rawBranch || DEFAULT_BRANCH).trim();
    if (!branch || !BRANCH_RE.test(branch) || branch.startsWith("/") || branch.endsWith("/") || branch.includes("..") || branch.includes("//")) {
      return { valid: false, branch: "", error: "Nama branch video tidak valid." };
    }
    return { valid: true, branch, error: "" };
  }

  // Pure-JS SHA-256 fallback (FIPS 180-4) so hashing works identically in non-HTTPS WebViews & Node
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function sha256PureJs(bytes) {
    const len = bytes.length;
    const bitLenHi = Math.floor((len * 8) / 0x100000000);
    const bitLenLo = (len * 8) >>> 0;
    const paddedLen = ((len + 9 + 63) & ~63);
    const buf = new Uint8Array(paddedLen);
    buf.set(bytes, 0);
    buf[len] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(paddedLen - 8, bitLenHi, false);
    dv.setUint32(paddedLen - 4, bitLenLo, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i += 1) w[i] = dv.getUint32(offset + i * 4, false);
      for (let i = 16; i < 64; i += 1) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i += 1) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    const out = [h0, h1, h2, h3, h4, h5, h6, h7];
    return out.map((v) => v.toString(16).padStart(8, "0")).join("");
  }

  async function toUint8Array(input) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (typeof Blob !== "undefined" && input instanceof Blob) {
      if (typeof input.arrayBuffer === "function") {
        return new Uint8Array(await input.arrayBuffer());
      }
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(new Uint8Array(reader.result));
        reader.onerror = () => reject(reader.error || new Error("Gagal membaca file."));
        reader.readAsArrayBuffer(input);
      });
    }
    if (typeof input === "string") {
      return new TextEncoder().encode(input);
    }
    throw new Error("Format data tidak didukung untuk hash SHA-256.");
  }

  async function computeSha256Hex(input) {
    const bytes = await toUint8Array(input);
    try {
      const subtle = globalScope.crypto && globalScope.crypto.subtle;
      if (subtle && typeof subtle.digest === "function") {
        const digest = await subtle.digest("SHA-256", bytes);
        const arr = new Uint8Array(digest);
        let hex = "";
        for (let i = 0; i < arr.length; i += 1) {
          hex += arr[i].toString(16).padStart(2, "0");
        }
        return hex;
      }
    } catch (_) {}
    return sha256PureJs(bytes);
  }

  function encodeBase64Utf8(text) {
    const str = String(text ?? "");
    if (typeof Buffer !== "undefined" && typeof btoa !== "function") {
      return Buffer.from(str, "utf8").toString("base64");
    }
    const bytes = new TextEncoder().encode(str);
    const chunkSize = 0x8000;
    let binary = "";
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function decodeBase64Utf8(base64Str) {
    const normalized = String(base64Str || "").replace(/\s+/g, "");
    if (!normalized) return "";
    if (typeof Buffer !== "undefined" && typeof atob !== "function") {
      return Buffer.from(normalized, "base64").toString("utf8");
    }
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  async function blobToBase64(input) {
    if (typeof Blob !== "undefined" && input instanceof Blob && typeof FileReader !== "undefined") {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || "");
          const commaIdx = res.indexOf(",");
          resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
        };
        reader.onerror = () => reject(reader.error || new Error("Gagal mengubah video ke Base64."));
        reader.readAsDataURL(input);
      });
    }
    const bytes = await toUint8Array(input);
    if (typeof Buffer !== "undefined") {
      return Buffer.from(bytes).toString("base64");
    }
    const chunkSize = 0x8000;
    let binary = "";
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function normalizeVideoName(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-z0-9]+/g, "");
  }

  function sanitizeVideoExt(fileName, mimeType) {
    const fromName = String(fileName || "").trim().toLowerCase().split(".").pop() || "";
    if (ALLOWED_VIDEO_EXTS.has(fromName)) return fromName;
    const mime = String(mimeType || "").toLowerCase();
    if (mime.includes("webm")) return "webm";
    if (mime.includes("ogg")) return "ogg";
    if (mime.includes("quicktime")) return "mov";
    return "mp4";
  }

  function buildSafeCloudPath(sha256, titleOrName, mimeType) {
    const prefix = String(sha256 || "").toLowerCase().slice(0, 16) || Date.now().toString(36);
    const ext = sanitizeVideoExt(titleOrName, mimeType);
    const base = String(titleOrName || "video")
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "video";
    return `${VIDEO_DIR}/${prefix}_${base}.${ext}`;
  }

  function buildRawVideoUrl(repoSlug, branch, cloudPath) {
    const parsed = parseRepoSlug(repoSlug);
    if (!parsed.valid) return "";
    const encodedPath = String(cloudPath || "").replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");
    return `https://raw.githubusercontent.com/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}/${encodeURIComponent(branch)}/${encodedPath}`;
  }

  function isSafeCloudVideoUrl(url) {
    const u = String(url || "").trim();
    if (!u || u.length > 1000) return false;
    if (u.startsWith("/api/cloud-videos?")) return true;
    return ALLOWED_VIDEO_URL_PREFIXES.some((prefix) => u.startsWith(prefix));
  }

  function isSafeThumbnailUrl(url) {
    const u = String(url || "").trim();
    if (!u || u.length > MAX_THUMB_DATA_CHARS) return false;
    if (SAFE_DATA_IMAGE_RE.test(u)) return true;
    if (u.startsWith("https://raw.githubusercontent.com/") && !/["'()\\\r\n]/.test(u)) return true;
    return false;
  }

  function sanitizeCloudVideoEntry(entry, fallbackRepo = DEFAULT_PUBLIC_REPO, fallbackBranch = DEFAULT_BRANCH) {
    if (!entry || typeof entry !== "object") return null;
    const sha256 = String(entry.sha256 || entry.contentHash || "").trim().toLowerCase();
    const cloudPath = String(entry.cloudPath || "").trim().replace(/^\/+/, "");
    const fileName = String(entry.fileName || entry.mediaName || "").trim();
    let mediaUrl = String(entry.mediaUrl || entry.cloudUrl || "").trim();
    if (!mediaUrl && cloudPath) {
      mediaUrl = buildRawVideoUrl(fallbackRepo, fallbackBranch, cloudPath);
    }
    if (!isSafeCloudVideoUrl(mediaUrl)) return null;

    const rawThumb = String(entry.thumbnailUrl || entry.videoThumb || "").trim();
    const thumbnailUrl = isSafeThumbnailUrl(rawThumb) ? rawThumb : "";
    const tags = Array.isArray(entry.tags)
      ? entry.tags.map((t) => String(t || "").trim().slice(0, 32)).filter(Boolean).slice(0, 8)
      : ["Video", "Cloud"];

    return {
      id: String(entry.id || (sha256 ? `cloud_vid_${sha256.slice(0, 16)}` : `cloud_vid_${Date.now()}`)).slice(0, 120),
      sha256: /^[a-f0-9]{64}$/.test(sha256) ? sha256 : "",
      title: String(entry.title || fileName.replace(/\.[^/.]+$/, "") || "Video Trading").slice(0, 180),
      category: String(entry.category || "Setup XAU").slice(0, 60),
      tags,
      notes: String(entry.notes || "").slice(0, 500),
      fileName: fileName.slice(0, 180),
      cloudPath: cloudPath.slice(0, 240),
      mediaUrl,
      thumbnailUrl,
      mediaType: String(entry.mediaType || "video/mp4").startsWith("video/") ? String(entry.mediaType) : "video/mp4",
      size: Math.max(0, Number(entry.size || entry.mediaSize || 0) || 0),
      uploadedAt: String(entry.uploadedAt || entry.createdAt || ""),
      updatedAt: String(entry.updatedAt || entry.uploadedAt || "")
    };
  }

  function findDuplicateVideo(candidate, existingList) {
    if (!candidate || !Array.isArray(existingList) || existingList.length === 0) {
      return { duplicate: false, reason: "", existing: null };
    }
    const candHash = String(candidate.sha256 || candidate.contentHash || "").trim().toLowerCase();
    const candPath = String(candidate.cloudPath || "").trim().replace(/^\/+/, "");
    const candSize = Number(candidate.size || candidate.mediaSize || 0) || 0;
    const candNormName = normalizeVideoName(candidate.fileName || candidate.mediaName || candidate.title || "");

    for (const item of existingList) {
      if (!item || typeof item !== "object") continue;
      const itemHash = String(item.sha256 || item.contentHash || "").trim().toLowerCase();
      if (candHash && itemHash && candHash === itemHash) {
        return { duplicate: true, reason: "same_content_hash", existing: item };
      }
      const itemPath = String(item.cloudPath || "").trim().replace(/^\/+/, "");
      if (candPath && itemPath && candPath === itemPath) {
        return { duplicate: true, reason: "same_cloud_path", existing: item };
      }
      const itemSize = Number(item.size || item.mediaSize || 0) || 0;
      const itemNormName = normalizeVideoName(item.fileName || item.mediaName || item.title || "");
      if (candSize > 0 && itemSize === candSize && candNormName && itemNormName && candNormName === itemNormName) {
        return { duplicate: true, reason: "same_name_and_size", existing: item };
      }
    }
    return { duplicate: false, reason: "", existing: null };
  }

  function deduplicateManifestVideos(videos, fallbackRepo = DEFAULT_PUBLIC_REPO, fallbackBranch = DEFAULT_BRANCH) {
    const result = [];
    if (!Array.isArray(videos)) return result;
    for (const raw of videos) {
      const clean = sanitizeCloudVideoEntry(raw, fallbackRepo, fallbackBranch);
      if (!clean) continue;
      if (findDuplicateVideo(clean, result).duplicate) continue;
      result.push(clean);
    }
    return result;
  }

  function clampBatchSize(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return 5;
    return Math.max(1, Math.min(25, Math.round(num)));
  }

  function loadConfig(storage) {
    const saved = safeReadJson(storage, CONFIG_STORAGE_KEY, null);
    const base = saved && typeof saved === "object" ? saved : {};
    return {
      repo: typeof base.repo === "string" && base.repo.trim() ? base.repo.trim() : DEFAULT_PUBLIC_REPO,
      branch: typeof base.branch === "string" && base.branch.trim() ? base.branch.trim() : DEFAULT_BRANCH,
      token: typeof base.token === "string" ? base.token.trim() : "",
      batchSize: clampBatchSize(base.batchSize || 5),
      autoBackup: Boolean(base.autoBackup),
      connected: Boolean(base.connected),
      isPrivate: typeof base.isPrivate === "boolean" ? base.isPrivate : null,
      lastCatalogSyncAt: typeof base.lastCatalogSyncAt === "string" ? base.lastCatalogSyncAt : "",
      lastBackupAt: typeof base.lastBackupAt === "string" ? base.lastBackupAt : ""
    };
  }

  function saveConfig(patch, storage) {
    const current = loadConfig(storage);
    const next = {
      ...current,
      ...(patch && typeof patch === "object" ? patch : {})
    };
    next.repo = String(next.repo || DEFAULT_PUBLIC_REPO).trim();
    next.branch = String(next.branch || DEFAULT_BRANCH).trim();
    next.token = String(next.token || "").trim();
    next.batchSize = clampBatchSize(next.batchSize || 5);
    next.autoBackup = Boolean(next.autoBackup);
    safeWriteJson(storage, CONFIG_STORAGE_KEY, next);
    return next;
  }

  function resolveTokenSource(configOverride, storage) {
    const cfg = configOverride || loadConfig(storage);
    if (cfg && cfg.token && String(cfg.token).trim()) {
      return { token: String(cfg.token).trim(), isFallback: false };
    }
    try {
      const ghCfg = globalScope.AmyGitHubSync?.loadConfig?.(storage);
      if (ghCfg && ghCfg.token && String(ghCfg.token).trim()) {
        return { token: String(ghCfg.token).trim(), isFallback: true };
      }
    } catch (_) {}
    const rawSync = safeReadJson(storage, "amy_github_sync_config_v1", null);
    const tok = rawSync && typeof rawSync.token === "string" ? rawSync.token.trim() : "";
    return { token: tok, isFallback: Boolean(tok) };
  }

  function resolveEffectiveToken(configOverride, storage) {
    return resolveTokenSource(configOverride, storage).token;
  }

  function canUpload(storage) {
    return Boolean(resolveEffectiveToken(null, storage));
  }

  function getCachedCatalog(storage) {
    const cached = safeReadJson(storage, CATALOG_CACHE_KEY, null);
    if (!cached || !Array.isArray(cached.videos)) {
      return { repo: DEFAULT_PUBLIC_REPO, branch: DEFAULT_BRANCH, updatedAt: "", fetchedAt: "", videos: [] };
    }
    const repo = String(cached.repo || DEFAULT_PUBLIC_REPO);
    const branch = String(cached.branch || DEFAULT_BRANCH);
    return {
      repo,
      branch,
      updatedAt: String(cached.updatedAt || ""),
      fetchedAt: String(cached.fetchedAt || ""),
      videos: deduplicateManifestVideos(cached.videos, repo, branch)
    };
  }

  function saveCachedCatalog(catalog, storage) {
    const repo = String(catalog?.repo || DEFAULT_PUBLIC_REPO);
    const branch = String(catalog?.branch || DEFAULT_BRANCH);
    const cleanVideos = deduplicateManifestVideos(catalog?.videos || [], repo, branch);
    const record = {
      schemaVersion: 1,
      repo,
      branch,
      updatedAt: String(catalog?.updatedAt || ""),
      fetchedAt: new Date().toISOString(),
      videos: cleanVideos
    };
    safeWriteJson(storage, CATALOG_CACHE_KEY, record);
    return record;
  }

  function cloudVideoToMediaItem(cv) {
    return {
      id: cv.id,
      cloudId: cv.id,
      contentHash: cv.sha256 || "",
      sha256: cv.sha256 || "",
      cloudPath: cv.cloudPath || "",
      cloudUrl: cv.mediaUrl,
      cloudSynced: true,
      isCloudOnly: true,
      title: cv.title,
      type: "Video Pembelajaran",
      category: cv.category || "Setup XAU",
      status: "Belum dibaca",
      collection: "Cloud Video",
      tags: Array.isArray(cv.tags) && cv.tags.length ? cv.tags : ["Video", "Cloud"],
      notes: cv.notes || "Video dari Cloud Amy FX Pro.",
      fileId: "",
      mediaUrl: cv.mediaUrl,
      thumbnailUrl: cv.thumbnailUrl || "",
      videoThumb: cv.thumbnailUrl || "",
      mediaKind: "video",
      mediaName: cv.fileName || `${cv.title}.mp4`,
      mediaType: cv.mediaType || "video/mp4",
      mediaSize: Number(cv.size || 0),
      uploadedAt: cv.uploadedAt || "",
      createdAt: cv.uploadedAt || new Date().toISOString(),
      updatedAt: cv.updatedAt || cv.uploadedAt || ""
    };
  }

  function mergeLocalAndCloudVideos(localItems, cloudVideos) {
    const locals = Array.isArray(localItems) ? localItems : [];
    const clouds = Array.isArray(cloudVideos) ? cloudVideos : [];
    if (!clouds.length) return locals.slice();

    const matchedCloudIds = new Set();
    const merged = locals.map((localItem) => {
      if (!localItem || typeof localItem !== "object") return localItem;
      const isVid = localItem.mediaKind === "video" ||
        localItem.type === "Video Pembelajaran" ||
        (localItem.mediaType && String(localItem.mediaType).startsWith("video/"));
      if (!isVid) return localItem;

      const dup = findDuplicateVideo(localItem, clouds);
      if (dup.duplicate && dup.existing) {
        matchedCloudIds.add(dup.existing.id);
        return {
          ...localItem,
          cloudSynced: true,
          isCloudOnly: false,
          cloudId: dup.existing.id,
          cloudPath: dup.existing.cloudPath || localItem.cloudPath || "",
          cloudUrl: dup.existing.mediaUrl || localItem.cloudUrl || "",
          contentHash: localItem.contentHash || dup.existing.sha256 || "",
          sha256: localItem.sha256 || dup.existing.sha256 || "",
          mediaUrl: localItem.mediaUrl || dup.existing.mediaUrl || "",
          thumbnailUrl: localItem.thumbnailUrl || dup.existing.thumbnailUrl || ""
        };
      }
      return localItem;
    });

    for (const cv of clouds) {
      if (!cv || matchedCloudIds.has(cv.id)) continue;
      if (merged.some((m) => m && (m.id === cv.id || m.cloudId === cv.id))) continue;
      merged.push(cloudVideoToMediaItem(cv));
    }

    return merged;
  }

  function resolveApiBase() {
    try {
      if (typeof globalScope.location !== "undefined") {
        const proto = String(globalScope.location.protocol || "").toLowerCase();
        const host = String(globalScope.location.hostname || "").toLowerCase();
        if ((proto === "http:" || proto === "https:") && host && host !== "appassets.androidplatform.net") {
          return "/api/cloud-videos";
        }
      }
    } catch (_) {}
    return "https://amy-fx.vercel.app/api/cloud-videos";
  }

  function resolveFetch(fetchImpl) {
    const fn = fetchImpl || globalScope.fetch;
    if (typeof fn !== "function") throw new Error("Fetch API tidak tersedia.");
    return fn;
  }

  function buildGithubHeaders(token) {
    return {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": GITHUB_API_VERSION
    };
  }

  function buildContentsUrl(owner, name, filePath, branch) {
    const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");
    const base = `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/contents/${encodedPath}`;
    return branch ? `${base}?ref=${encodeURIComponent(branch)}` : base;
  }

  function mapGithubError(status, fallback) {
    if (status === 401) return "Token PAT tidak valid atau kedaluwarsa (401).";
    if (status === 403) return "Izin token kurang untuk repo video. Aktifkan Contents: Read and write (403).";
    if (status === 404) return "Repositori atau branch video tidak ditemukan (404).";
    if (status === 409) return "Konflik versi manifest di GitHub (409). Coba lagi.";
    if (status === 413 || status === 422) return "Ukuran video terlalu besar atau path ditolak GitHub (maks 50 MB).";
    if (status === 429) return "Batas kecepatan GitHub tercapai (429). Tunggu sebentar lalu lanjutkan Part berikutnya.";
    return fallback || `Gagal menghubungi GitHub (HTTP ${status || "error"}).`;
  }

  function emitEvent(name, detail) {
    try {
      if (typeof globalScope.dispatchEvent === "function" && typeof CustomEvent === "function") {
        globalScope.dispatchEvent(new CustomEvent(name, { detail }));
      }
    } catch (_) {}
  }

  async function syncPublicCatalog({ force = false, fetchImpl, storage, repoOverride, branchOverride } = {}) {
    const now = Date.now();
    if (!force && catalogInFlight) return catalogInFlight;
    const prevCheck = getCachedCatalog(storage);
    if (!force && prevCheck.fetchedAt && prevCheck.videos.length > 0 && lastCatalogAttemptMs && (now - lastCatalogAttemptMs) < 15000) {
      return { ok: true, cached: true, ...prevCheck };
    }

    const run = (async () => {
      lastCatalogAttemptMs = Date.now();
      const cfg = loadConfig(storage);
      const repo = String(repoOverride || cfg.repo || DEFAULT_PUBLIC_REPO).trim();
      const branch = String(branchOverride || cfg.branch || DEFAULT_BRANCH).trim();
      const doFetch = resolveFetch(fetchImpl);
      const prevCache = getCachedCatalog(storage);
      const prevSig = prevCache.videos.map((v) => `${v.id}:${v.sha256}:${v.updatedAt}`).join("|");

      // 1. Primary: /api/cloud-videos?manifest=1 (fast Vercel edge / local dev proxy)
      const params = new URLSearchParams({ manifest: "1", repo, branch });
      try {
        const apiRes = await doFetch(`${resolveApiBase()}?${params.toString()}`, {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store"
        });
        if (apiRes.ok) {
          const data = await apiRes.json();
          if (data && data.ok !== false && Array.isArray(data.videos)) {
            const saved = saveCachedCatalog({
              repo: data.repo || repo,
              branch: data.branch || branch,
              updatedAt: data.updatedAt || "",
              videos: data.videos
            }, storage);
            saveConfig({ lastCatalogSyncAt: saved.fetchedAt }, storage);
            const nextSig = saved.videos.map((v) => `${v.id}:${v.sha256}:${v.updatedAt}`).join("|");
            const changed = nextSig !== prevSig;
            if (changed) emitEvent("amyfx:cloud-video-updated", saved);
            return { ok: true, changed, source: "api", ...saved };
          }
        }
      } catch (_) {}

      // 2. Fallback: Direct public raw.githubusercontent.com (zero-PAT, works even if Vercel proxy unreachable)
      const reposToTry = [repo, ...FALLBACK_PUBLIC_REPOS.filter((r) => r !== repo)];
      for (const slug of reposToTry) {
        const parsed = parseRepoSlug(slug);
        if (!parsed.valid) continue;
        const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}/${encodeURIComponent(branch)}/${MANIFEST_PATH}?t=${Date.now()}`;
        try {
          const rawRes = await doFetch(rawUrl, { method: "GET", cache: "no-store" });
          if (rawRes.ok) {
            const data = await rawRes.json();
            const saved = saveCachedCatalog({
              repo: parsed.slug,
              branch,
              updatedAt: data?.updatedAt || "",
              videos: Array.isArray(data?.videos) ? data.videos : []
            }, storage);
            saveConfig({ lastCatalogSyncAt: saved.fetchedAt }, storage);
            const nextSig = saved.videos.map((v) => `${v.id}:${v.sha256}:${v.updatedAt}`).join("|");
            const changed = nextSig !== prevSig;
            if (changed) emitEvent("amyfx:cloud-video-updated", saved);
            return { ok: true, changed, source: "raw", ...saved };
          }
        } catch (_) {}
      }

      return { ok: false, changed: false, ...prevCache };
    })();

    catalogInFlight = run;
    try {
      return await run;
    } finally {
      if (catalogInFlight === run) catalogInFlight = null;
    }
  }

  async function fetchRemoteManifestAuth(cfg, token, { fetchImpl } = {}) {
    const parsed = parseRepoSlug(cfg.repo);
    if (!parsed.valid) return { ok: false, error: parsed.error };
    const branchCheck = validateBranchName(cfg.branch);
    if (!branchCheck.valid) return { ok: false, error: branchCheck.error };

    const doFetch = resolveFetch(fetchImpl);
    const url = buildContentsUrl(parsed.owner, parsed.name, MANIFEST_PATH, branchCheck.branch);
    const res = await doFetch(url, {
      method: "GET",
      headers: buildGithubHeaders(token),
      cache: "no-store"
    });

    if (res.status === 404) {
      return {
        ok: true,
        exists: false,
        sha: null,
        manifest: { schemaVersion: 1, app: "amy-fx-pro", updatedAt: "", videos: [] }
      };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, error: mapGithubError(res.status) };
    }
    const data = await res.json();
    const text = decodeBase64Utf8(data?.content || "");
    const parsedJson = text ? JSON.parse(text) : { videos: [] };
    const videos = deduplicateManifestVideos(parsedJson?.videos || [], parsed.slug, branchCheck.branch);
    return {
      ok: true,
      exists: true,
      sha: String(data?.sha || ""),
      manifest: {
        schemaVersion: 1,
        app: "amy-fx-pro",
        updatedAt: String(parsedJson?.updatedAt || ""),
        videos
      }
    };
  }

  async function ensureVideoBranch(cfg, token, { fetchImpl } = {}) {
    const parsed = parseRepoSlug(cfg.repo);
    if (!parsed.valid) return { ok: false, error: parsed.error };
    const branchCheck = validateBranchName(cfg.branch);
    if (!branchCheck.valid) return { ok: false, error: branchCheck.error };

    const doFetch = resolveFetch(fetchImpl);
    const headers = buildGithubHeaders(token);
    const branchUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}/branches/${encodeURIComponent(branchCheck.branch)}`;
    const checkRes = await doFetch(branchUrl, { method: "GET", headers, cache: "no-store" });
    if (checkRes.ok) {
      return { ok: true, created: false, branch: branchCheck.branch };
    }
    if (checkRes.status !== 404) {
      return { ok: false, status: checkRes.status, error: mapGithubError(checkRes.status) };
    }

    // Create a clean orphan branch so video files NEVER bloat the main code branch
    const repoApi = `${GITHUB_API_BASE}/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}`;
    const jsonHeaders = { ...headers, "Content-Type": "application/json" };
    const initManifest = JSON.stringify({
      schemaVersion: 1,
      app: "amy-fx-pro",
      updatedAt: new Date().toISOString(),
      videos: []
    }, null, 2);

    const blobRes = await doFetch(`${repoApi}/git/blobs`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ content: initManifest, encoding: "utf-8" })
    });
    if (!blobRes.ok) return { ok: false, status: blobRes.status, error: mapGithubError(blobRes.status) };
    const blobData = await blobRes.json();

    const treeRes = await doFetch(`${repoApi}/git/trees`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        tree: [{ path: MANIFEST_PATH, mode: "100644", type: "blob", sha: blobData.sha }]
      })
    });
    if (!treeRes.ok) return { ok: false, status: treeRes.status, error: mapGithubError(treeRes.status) };
    const treeData = await treeRes.json();

    const commitRes = await doFetch(`${repoApi}/git/commits`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        message: "chore(cloud-videos): initialize public video library branch",
        tree: treeData.sha,
        parents: []
      })
    });
    if (!commitRes.ok) return { ok: false, status: commitRes.status, error: mapGithubError(commitRes.status) };
    const commitData = await commitRes.json();

    const refRes = await doFetch(`${repoApi}/git/refs`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        ref: `refs/heads/${branchCheck.branch}`,
        sha: commitData.sha
      })
    });
    if (!refRes.ok && refRes.status !== 422) {
      return { ok: false, status: refRes.status, error: mapGithubError(refRes.status) };
    }
    return { ok: true, created: true, branch: branchCheck.branch };
  }

  async function testVideoCloudConnection(configPatch, { fetchImpl, storage } = {}) {
    const merged = configPatch ? saveConfig(configPatch, storage) : loadConfig(storage);
    const parsed = parseRepoSlug(merged.repo);
    if (!parsed.valid) return { ok: false, error: parsed.error };
    const branchCheck = validateBranchName(merged.branch);
    if (!branchCheck.valid) return { ok: false, error: branchCheck.error };

    const token = resolveEffectiveToken(merged, storage);
    if (!token) {
      return { ok: false, error: "Isi Token PAT di Cloud Sync atau Token Video terlebih dahulu." };
    }

    const doFetch = resolveFetch(fetchImpl);
    const headers = buildGithubHeaders(token);
    try {
      const repoUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}`;
      const repoRes = await doFetch(repoUrl, { method: "GET", headers, cache: "no-store" });
      if (!repoRes.ok) {
        saveConfig({ connected: false, isPrivate: null }, storage);
        return { ok: false, status: repoRes.status, error: mapGithubError(repoRes.status) };
      }
      const repoData = await repoRes.json();
      const isPrivate = Boolean(repoData?.private);

      const branchRes = await doFetch(`${repoUrl}/branches/${encodeURIComponent(branchCheck.branch)}`, {
        method: "GET",
        headers,
        cache: "no-store"
      });
      const branchExists = branchRes.ok;

      let remoteCount = 0;
      if (branchExists) {
        const man = await fetchRemoteManifestAuth(merged, token, { fetchImpl });
        if (man.ok) {
          remoteCount = man.manifest.videos.length;
          saveCachedCatalog({
            repo: parsed.slug,
            branch: branchCheck.branch,
            updatedAt: man.manifest.updatedAt,
            videos: man.manifest.videos
          }, storage);
        }
      }

      saveConfig({
        repo: parsed.slug,
        branch: branchCheck.branch,
        connected: true,
        isPrivate,
        lastCatalogSyncAt: new Date().toISOString()
      }, storage);

      const msg = isPrivate
        ? `Terhubung (${remoteCount} video), tapi repo masih Private! Ubah repo ke Publik agar semua pengguna aplikasi bisa menonton.`
        : branchExists
          ? `Siap! Terhubung ke repo Publik (${remoteCount} video di Cloud).`
          : `Terhubung ke repo Publik! Branch "${branchCheck.branch}" akan dibuat otomatis saat backup video pertama.`;

      return {
        ok: true,
        repo: parsed.slug,
        branch: branchCheck.branch,
        isPrivate,
        branchExists,
        videoCount: remoteCount,
        message: msg
      };
    } catch (_) {
      return { ok: false, error: "Tidak dapat terhubung ke GitHub. Periksa koneksi internet." };
    }
  }

  async function uploadVideoToCloud(item, blobInput, { fetchImpl, storage, configOverride, onProgress } = {}) {
    const cfg = configOverride ? { ...loadConfig(storage), ...configOverride } : loadConfig(storage);
    const parsed = parseRepoSlug(cfg.repo);
    if (!parsed.valid) return { ok: false, error: parsed.error };
    const branchCheck = validateBranchName(cfg.branch);
    if (!branchCheck.valid) return { ok: false, error: branchCheck.error };

    const token = resolveEffectiveToken(cfg, storage);
    if (!token) return { ok: false, error: "Token PAT GitHub belum diisi di Pengaturan → Cloud Sync." };
    if (!blobInput) return { ok: false, error: "File video lokal tidak ditemukan di perangkat." };

    const size = Number(blobInput.size || blobInput.byteLength || item?.mediaSize || 0);
    if (size <= 0) return { ok: false, error: "File video kosong." };
    if (size > MAX_CLOUD_VIDEO_BYTES) {
      return {
        ok: false,
        tooLarge: true,
        error: `Ukuran "${item?.title || "video"}" (${(size / (1024 * 1024)).toFixed(1)} MB) melebihi batas 50 MB per video untuk Cloud GitHub.`
      };
    }

    const report = (msg) => { if (typeof onProgress === "function") onProgress(msg); };

    try {
      report("Menghitung sidik jari SHA-256 (anti-duplikat)...");
      const sha256 = await computeSha256Hex(blobInput);
      const fileName = String(item?.mediaName || blobInput.name || `${item?.title || "video"}.mp4`).trim();
      const mimeType = String(item?.mediaType || blobInput.type || "video/mp4");
      const cloudPath = buildSafeCloudPath(sha256, fileName, mimeType);

      report("Menyiapkan branch Cloud Video...");
      const branchEnsure = await ensureVideoBranch(cfg, token, { fetchImpl });
      if (!branchEnsure.ok) return { ok: false, error: branchEnsure.error };

      report("Memeriksa katalog Cloud (anti-duplikat)...");
      const remote = await fetchRemoteManifestAuth(cfg, token, { fetchImpl });
      if (!remote.ok) return { ok: false, error: remote.error };

      const candidate = {
        sha256,
        cloudPath,
        fileName,
        title: String(item?.title || fileName.replace(/\.[^/.]+$/, "") || "Video Trading"),
        size
      };

      const dupCheck = findDuplicateVideo(candidate, remote.manifest.videos);
      if (dupCheck.duplicate && dupCheck.existing) {
        saveCachedCatalog({
          repo: parsed.slug,
          branch: branchCheck.branch,
          updatedAt: remote.manifest.updatedAt,
          videos: remote.manifest.videos
        }, storage);
        return {
          ok: true,
          duplicate: true,
          reason: dupCheck.reason,
          sha256,
          entry: dupCheck.existing,
          message: `Duplikat dilewati: "${dupCheck.existing.title}" sudah ada di Cloud.`
        };
      }

      // Check if exact binary file already exists at cloudPath on GitHub (extra idempotency guard)
      const doFetch = resolveFetch(fetchImpl);
      const headers = buildGithubHeaders(token);
      const existingFileRes = await doFetch(
        buildContentsUrl(parsed.owner, parsed.name, cloudPath, branchCheck.branch),
        { method: "GET", headers, cache: "no-store" }
      );

      if (!existingFileRes.ok) {
        report(`Mengunggah "${candidate.title}" ke GitHub Cloud...`);
        const base64Data = await blobToBase64(blobInput);
        const putFileRes = await doFetch(
          buildContentsUrl(parsed.owner, parsed.name, cloudPath, ""),
          {
            method: "PUT",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({
              message: `video(cloud): upload ${candidate.title}`,
              content: base64Data,
              branch: branchCheck.branch
            })
          }
        );
        if (!putFileRes.ok) {
          return { ok: false, status: putFileRes.status, error: mapGithubError(putFileRes.status) };
        }
      }

      const nowIso = new Date().toISOString();
      const rawThumb = String(item?.thumbnailUrl || item?.videoThumb || "").trim();
      const safeThumb = isSafeThumbnailUrl(rawThumb) ? rawThumb : "";
      const newEntry = sanitizeCloudVideoEntry({
        id: `cloud_vid_${sha256.slice(0, 16)}`,
        sha256,
        title: candidate.title,
        category: String(item?.category || "Setup XAU"),
        tags: Array.isArray(item?.tags) && item.tags.length ? item.tags : ["Video", "Cloud"],
        notes: String(item?.notes || ""),
        fileName,
        cloudPath,
        mediaUrl: buildRawVideoUrl(parsed.slug, branchCheck.branch, cloudPath),
        thumbnailUrl: safeThumb,
        mediaType: mimeType.startsWith("video/") ? mimeType : "video/mp4",
        size,
        uploadedAt: nowIso,
        updatedAt: nowIso
      }, parsed.slug, branchCheck.branch);

      report("Memperbarui katalog publik...");
      // Save updated manifest (retry once on 409 SHA race)
      let manifestSha = remote.sha;
      let currentVideos = remote.manifest.videos.slice();
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const mergedVideos = deduplicateManifestVideos([newEntry, ...currentVideos], parsed.slug, branchCheck.branch);
        const nextManifest = {
          schemaVersion: 1,
          app: "amy-fx-pro",
          updatedAt: nowIso,
          videos: mergedVideos
        };
        const putBody = {
          message: `video(manifest): add ${candidate.title}`,
          content: encodeBase64Utf8(JSON.stringify(nextManifest, null, 2)),
          branch: branchCheck.branch
        };
        if (manifestSha) putBody.sha = manifestSha;

        const putManRes = await doFetch(
          buildContentsUrl(parsed.owner, parsed.name, MANIFEST_PATH, ""),
          {
            method: "PUT",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify(putBody)
          }
        );

        if (putManRes.ok) {
          const savedCat = saveCachedCatalog({
            repo: parsed.slug,
            branch: branchCheck.branch,
            updatedAt: nowIso,
            videos: mergedVideos
          }, storage);
          saveConfig({ connected: true, lastBackupAt: nowIso, lastCatalogSyncAt: savedCat.fetchedAt }, storage);
          emitEvent("amyfx:cloud-video-updated", savedCat);
          return {
            ok: true,
            duplicate: false,
            sha256,
            entry: newEntry,
            totalCloudCount: mergedVideos.length
          };
        }

        if (putManRes.status === 409 && attempt === 0) {
          const refreshed = await fetchRemoteManifestAuth(cfg, token, { fetchImpl });
          if (refreshed.ok) {
            manifestSha = refreshed.sha;
            currentVideos = refreshed.manifest.videos;
            continue;
          }
        }
        return { ok: false, status: putManRes.status, error: mapGithubError(putManRes.status) };
      }
      return { ok: false, error: "Gagal memperbarui katalog video di GitHub." };
    } catch (_) {
      return { ok: false, error: "Gagal mengunggah video ke GitHub Cloud. Periksa koneksi internet." };
    }
  }

  async function deleteCloudVideo(targetIdOrHash, { fetchImpl, storage, configOverride } = {}) {
    const cfg = configOverride ? { ...loadConfig(storage), ...configOverride } : loadConfig(storage);
    const parsed = parseRepoSlug(cfg.repo);
    if (!parsed.valid) return { ok: false, error: parsed.error };
    const branchCheck = validateBranchName(cfg.branch);
    if (!branchCheck.valid) return { ok: false, error: branchCheck.error };

    const token = resolveEffectiveToken(cfg, storage);
    if (!token) return { ok: false, error: "Token PAT GitHub diperlukan untuk menghapus video di Cloud." };

    try {
      const remote = await fetchRemoteManifestAuth(cfg, token, { fetchImpl });
      if (!remote.ok) return { ok: false, error: remote.error };
      const target = remote.manifest.videos.find(
        (v) => v.id === targetIdOrHash || (v.sha256 && v.sha256 === targetIdOrHash)
      );
      if (!target) return { ok: false, error: "Video tidak ditemukan di katalog Cloud." };

      const doFetch = resolveFetch(fetchImpl);
      const headers = buildGithubHeaders(token);

      // Delete binary asset if present
      if (target.cloudPath) {
        const infoRes = await doFetch(
          buildContentsUrl(parsed.owner, parsed.name, target.cloudPath, branchCheck.branch),
          { method: "GET", headers, cache: "no-store" }
        );
        if (infoRes.ok) {
          const infoData = await infoRes.json();
          if (infoData?.sha) {
            await doFetch(buildContentsUrl(parsed.owner, parsed.name, target.cloudPath, ""), {
              method: "DELETE",
              headers: { ...headers, "Content-Type": "application/json" },
              body: JSON.stringify({
                message: `video(cloud): remove ${target.title}`,
                sha: infoData.sha,
                branch: branchCheck.branch
              })
            }).catch(() => {});
          }
        }
      }

      const nowIso = new Date().toISOString();
      const remaining = remote.manifest.videos.filter((v) => v.id !== target.id);
      const nextManifest = {
        schemaVersion: 1,
        app: "amy-fx-pro",
        updatedAt: nowIso,
        videos: remaining
      };
      const putBody = {
        message: `video(manifest): remove ${target.title}`,
        content: encodeBase64Utf8(JSON.stringify(nextManifest, null, 2)),
        branch: branchCheck.branch
      };
      if (remote.sha) putBody.sha = remote.sha;

      const putRes = await doFetch(buildContentsUrl(parsed.owner, parsed.name, MANIFEST_PATH, ""), {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(putBody)
      });
      if (!putRes.ok) return { ok: false, status: putRes.status, error: mapGithubError(putRes.status) };

      const savedCat = saveCachedCatalog({
        repo: parsed.slug,
        branch: branchCheck.branch,
        updatedAt: nowIso,
        videos: remaining
      }, storage);
      emitEvent("amyfx:cloud-video-updated", savedCat);
      return { ok: true, removedTitle: target.title, totalCloudCount: remaining.length };
    } catch (_) {
      return { ok: false, error: "Gagal menghapus video dari GitHub Cloud." };
    }
  }

  function defaultOpenDb() {
    if (typeof globalScope.indexedDB === "undefined") return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        const req = globalScope.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(FILE_STORE)) db.createObjectStore(FILE_STORE, { keyPath: "id" });
          if (!db.objectStoreNames.contains(META_STORE)) db.createObjectStore(META_STORE, { keyPath: "id" });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function readStoreRecord(storeName, id, openDb = defaultOpenDb) {
    let db = null;
    try {
      db = await openDb();
      if (!db || !db.objectStoreNames.contains(storeName)) return null;
      return await new Promise((resolve) => {
        const tx = db.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (_) {
      return null;
    } finally {
      try { db?.close?.(); } catch (_) {}
    }
  }

  async function writeMetaRecord(id, value, openDb = defaultOpenDb) {
    let db = null;
    try {
      db = await openDb();
      if (!db || !db.objectStoreNames.contains(META_STORE)) return false;
      return await new Promise((resolve) => {
        const tx = db.transaction(META_STORE, "readwrite");
        const req = tx.objectStore(META_STORE).put({ id, value, updatedAt: new Date().toISOString() });
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      });
    } catch (_) {
      return false;
    } finally {
      try { db?.close?.(); } catch (_) {}
    }
  }

  function delayMs(ms) {
    if (!(ms > 0)) return Promise.resolve();
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function isVideoItemRecord(it) {
    if (!it || it.isCloudOnly || !it.fileId) return false;
    return it.mediaKind === "video" ||
      it.type === "Video Pembelajaran" ||
      (it.mediaType && String(it.mediaType).startsWith("video/"));
  }

  async function readLocalMediaItems({ storage, openDb = defaultOpenDb } = {}) {
    const metaRec = await readStoreRecord(META_STORE, "items.v2", openDb);
    let localItems = Array.isArray(metaRec?.value) ? metaRec.value : null;
    if (!localItems) {
      localItems = safeReadJson(storage, "tradingLibraryManager.items.v1", []);
    }
    return Array.isArray(localItems) ? localItems : [];
  }

  async function persistLocalMediaItems(items, { storage, openDb = defaultOpenDb } = {}) {
    if (!Array.isArray(items)) return;
    await writeMetaRecord("items.v2", items, openDb);
    safeWriteJson(storage, "tradingLibraryManager.items.v1", items);
  }

  async function getLocalVideoBackupSummary({ storage, openDb = defaultOpenDb } = {}) {
    const items = await readLocalMediaItems({ storage, openDb });
    const videos = items.filter(isVideoItemRecord);
    const synced = videos.filter((it) => Boolean(it.cloudSynced && (it.cloudUrl || it.cloudPath))).length;
    return {
      totalLocal: videos.length,
      syncedLocal: synced,
      pendingLocal: Math.max(0, videos.length - synced)
    };
  }

  async function preflightUploadAccess(cfg, tokenInfo, { fetchImpl } = {}) {
    const parsed = parseRepoSlug(cfg.repo);
    if (!parsed.valid) return { ok: false, error: parsed.error };
    const branchCheck = validateBranchName(cfg.branch);
    if (!branchCheck.valid) return { ok: false, error: branchCheck.error };

    const doFetch = resolveFetch(fetchImpl);
    const headers = buildGithubHeaders(tokenInfo.token);
    try {
      const repoUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}`;
      const res = await doFetch(repoUrl, { method: "GET", headers, cache: "no-store" });
      if (!res.ok) {
        if ((res.status === 403 || res.status === 404) && tokenInfo.isFallback) {
          return {
            ok: false,
            status: res.status,
            error: `Token Cloud Sync di atas tidak punya akses ke ${parsed.slug}. Isi kotak "Token PAT Video" dengan token yang berizin Contents: Read and write untuk repo ini.`
          };
        }
        return { ok: false, status: res.status, error: mapGithubError(res.status) };
      }
      const repoData = await res.json();
      if (repoData && repoData.permissions && repoData.permissions.push === false) {
        return {
          ok: false,
          status: 403,
          error: tokenInfo.isFallback
            ? `Token Cloud Sync di atas hanya bisa baca di ${parsed.slug}. Isi "Token PAT Video" dengan izin Contents: Read and write.`
            : `Token PAT Video hanya punya izin baca (Read-only) di ${parsed.slug}. Aktifkan izin Contents: Read and write.`
        };
      }
      return { ok: true, parsed, branchCheck, isPrivate: Boolean(repoData?.private) };
    } catch (_) {
      return { ok: false, error: "Gagal memeriksa akses repo GitHub. Periksa koneksi internet." };
    }
  }

  async function commitManifestEntries(cfg, parsed, branchCheck, token, newEntries, remoteState, { fetchImpl, storage } = {}) {
    if (!Array.isArray(newEntries) || !newEntries.length) {
      return { ok: true, totalCloudCount: remoteState?.manifest?.videos?.length || getCachedCatalog(storage).videos.length };
    }
    const doFetch = resolveFetch(fetchImpl);
    const headers = buildGithubHeaders(token);
    let manifestSha = remoteState?.sha || null;
    let currentVideos = Array.isArray(remoteState?.manifest?.videos) ? remoteState.manifest.videos.slice() : [];
    const nowIso = new Date().toISOString();
    const lastTitle = newEntries[0]?.title || "batch";

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const mergedVideos = deduplicateManifestVideos([...newEntries, ...currentVideos], parsed.slug, branchCheck.branch);
      const nextManifest = {
        schemaVersion: 1,
        app: "amy-fx-pro",
        updatedAt: nowIso,
        videos: mergedVideos
      };
      const putBody = {
        message: newEntries.length === 1
          ? `video(manifest): add ${lastTitle}`
          : `video(manifest): add ${newEntries.length} videos`,
        content: encodeBase64Utf8(JSON.stringify(nextManifest, null, 2)),
        branch: branchCheck.branch
      };
      if (manifestSha) putBody.sha = manifestSha;

      const putManRes = await doFetch(
        buildContentsUrl(parsed.owner, parsed.name, MANIFEST_PATH, ""),
        {
          method: "PUT",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify(putBody)
        }
      );

      if (putManRes.ok) {
        const manJson = await putManRes.json().catch(() => null);
        const savedCat = saveCachedCatalog({
          repo: parsed.slug,
          branch: branchCheck.branch,
          updatedAt: nowIso,
          videos: mergedVideos
        }, storage);
        saveConfig({ connected: true, lastBackupAt: nowIso, lastCatalogSyncAt: savedCat.fetchedAt }, storage);
        emitEvent("amyfx:cloud-video-updated", savedCat);
        return {
          ok: true,
          sha: manJson?.content?.sha || manifestSha,
          videos: mergedVideos,
          totalCloudCount: mergedVideos.length
        };
      }

      if (putManRes.status === 409 && attempt === 0) {
        const refreshed = await fetchRemoteManifestAuth(cfg, token, { fetchImpl });
        if (refreshed.ok) {
          manifestSha = refreshed.sha;
          currentVideos = refreshed.manifest.videos;
          continue;
        }
      }
      return { ok: false, status: putManRes.status, error: mapGithubError(putManRes.status) };
    }
    return { ok: false, error: "Gagal memperbarui katalog video di GitHub." };
  }

  async function uploadSingleBinaryToCloud(cfg, parsed, branchCheck, token, item, blobInput, remoteManifest, { fetchImpl, onProgress } = {}) {
    const size = Number(blobInput.size || blobInput.byteLength || item?.mediaSize || 0);
    if (size <= 0) return { ok: false, error: "File video kosong." };
    if (size > MAX_CLOUD_VIDEO_BYTES) {
      return {
        ok: false,
        tooLarge: true,
        error: `Ukuran "${item?.title || "video"}" (${(size / (1024 * 1024)).toFixed(1)} MB) melebihi batas 50 MB per video untuk Cloud GitHub.`
      };
    }

    const report = (msg) => { if (typeof onProgress === "function") onProgress(msg); };
    report("Menghitung sidik jari SHA-256...");
    const sha256 = await computeSha256Hex(blobInput);
    const fileName = String(item?.mediaName || blobInput.name || `${item?.title || "video"}.mp4`).trim();
    const mimeType = String(item?.mediaType || blobInput.type || "video/mp4");
    const cloudPath = buildSafeCloudPath(sha256, fileName, mimeType);
    const title = String(item?.title || fileName.replace(/\.[^/.]+$/, "") || "Video Trading");

    const dupCheck = findDuplicateVideo(
      { sha256, cloudPath, fileName, title, size },
      remoteManifest?.videos || []
    );
    if (dupCheck.duplicate && dupCheck.existing) {
      return { ok: true, duplicate: true, reason: dupCheck.reason, sha256, entry: dupCheck.existing };
    }

    const doFetch = resolveFetch(fetchImpl);
    const headers = buildGithubHeaders(token);
    const existingFileRes = await doFetch(
      buildContentsUrl(parsed.owner, parsed.name, cloudPath, branchCheck.branch),
      { method: "GET", headers, cache: "no-store" }
    );

    if (!existingFileRes.ok) {
      report(`Mengunggah "${title}" (${(size / (1024 * 1024)).toFixed(1)} MB)...`);
      const base64Data = await blobToBase64(blobInput);
      const putFileRes = await doFetch(
        buildContentsUrl(parsed.owner, parsed.name, cloudPath, ""),
        {
          method: "PUT",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({
            message: `video(cloud): upload ${title}`,
            content: base64Data,
            branch: branchCheck.branch
          })
        }
      );
      if (!putFileRes.ok) {
        return { ok: false, status: putFileRes.status, error: mapGithubError(putFileRes.status) };
      }
    }

    const nowIso = new Date().toISOString();
    const rawThumb = String(item?.thumbnailUrl || item?.videoThumb || "").trim();
    const safeThumb = isSafeThumbnailUrl(rawThumb) ? rawThumb : "";
    const newEntry = sanitizeCloudVideoEntry({
      id: `cloud_vid_${sha256.slice(0, 16)}`,
      sha256,
      title,
      category: String(item?.category || "Setup XAU"),
      tags: Array.isArray(item?.tags) && item.tags.length ? item.tags : ["Video", "Cloud"],
      notes: String(item?.notes || ""),
      fileName,
      cloudPath,
      mediaUrl: buildRawVideoUrl(parsed.slug, branchCheck.branch, cloudPath),
      thumbnailUrl: safeThumb,
      mediaType: mimeType.startsWith("video/") ? mimeType : "video/mp4",
      size,
      uploadedAt: nowIso,
      updatedAt: nowIso
    }, parsed.slug, branchCheck.branch);

    return { ok: true, duplicate: false, sha256, entry: newEntry };
  }

  async function backupAllLocalVideosToCloud({
    fetchImpl,
    storage,
    openDb = defaultOpenDb,
    onProgress,
    configOverride,
    batchSize,
    shouldStop,
    interUploadDelayMs = 300
  } = {}) {
    const cfg = configOverride ? { ...loadConfig(storage), ...configOverride } : loadConfig(storage);
    const tokenInfo = resolveTokenSource(cfg, storage);
    if (!tokenInfo.token) return { ok: false, error: "Token PAT GitHub belum diisi di Pengaturan → Cloud Sync." };

    let localItems = await readLocalMediaItems({ storage, openDb });
    const localVideos = localItems.filter(isVideoItemRecord);

    if (!localVideos.length) {
      return {
        ok: true,
        uploadedCount: 0,
        skippedDuplicates: 0,
        failedCount: 0,
        totalLocalVideos: 0,
        syncedLocalCount: 0,
        remainingCount: 0,
        batchSize: clampBatchSize(batchSize ?? cfg.batchSize),
        totalCloudCount: getCachedCatalog(storage).videos.length,
        errors: [],
        message: "Belum ada video lokal di perangkat untuk dibackup."
      };
    }

    if (typeof onProgress === "function") {
      onProgress("Memeriksa izin token & koneksi repo GitHub...");
    }
    const preflight = await preflightUploadAccess(cfg, tokenInfo, { fetchImpl });
    if (!preflight.ok) {
      return {
        ok: false,
        preflightFailed: true,
        status: preflight.status,
        error: preflight.error,
        uploadedCount: 0,
        skippedDuplicates: 0,
        failedCount: 0,
        totalLocalVideos: localVideos.length,
        syncedLocalCount: localVideos.filter((v) => v.cloudSynced && (v.cloudUrl || v.cloudPath)).length,
        remainingCount: localVideos.filter((v) => !(v.cloudSynced && (v.cloudUrl || v.cloudPath))).length,
        batchSize: clampBatchSize(batchSize ?? cfg.batchSize),
        totalCloudCount: getCachedCatalog(storage).videos.length,
        errors: [preflight.error]
      };
    }

    const { parsed, branchCheck } = preflight;
    const branchEnsure = await ensureVideoBranch(cfg, tokenInfo.token, { fetchImpl });
    if (!branchEnsure.ok) {
      return {
        ok: false,
        error: branchEnsure.error,
        uploadedCount: 0,
        skippedDuplicates: 0,
        failedCount: 0,
        totalLocalVideos: localVideos.length,
        syncedLocalCount: localVideos.filter((v) => v.cloudSynced && (v.cloudUrl || v.cloudPath)).length,
        remainingCount: localVideos.filter((v) => !(v.cloudSynced && (v.cloudUrl || v.cloudPath))).length,
        batchSize: clampBatchSize(batchSize ?? cfg.batchSize),
        totalCloudCount: getCachedCatalog(storage).videos.length,
        errors: [branchEnsure.error]
      };
    }

    const remote = await fetchRemoteManifestAuth(cfg, tokenInfo.token, { fetchImpl });
    if (!remote.ok) {
      return {
        ok: false,
        error: remote.error,
        uploadedCount: 0,
        skippedDuplicates: 0,
        failedCount: 0,
        totalLocalVideos: localVideos.length,
        syncedLocalCount: localVideos.filter((v) => v.cloudSynced && (v.cloudUrl || v.cloudPath)).length,
        remainingCount: localVideos.filter((v) => !(v.cloudSynced && (v.cloudUrl || v.cloudPath))).length,
        batchSize: clampBatchSize(batchSize ?? cfg.batchSize),
        totalCloudCount: getCachedCatalog(storage).videos.length,
        errors: [remote.error]
      };
    }

    // Reconcile any local video that already exists in remote manifest (mark cloudSynced immediately)
    let reconciled = 0;
    const pendingVideos = [];
    const remoteVideos = remote.manifest.videos.slice();
    for (const item of localVideos) {
      const alreadyMarkedSynced = Boolean(item.cloudSynced && (item.cloudUrl || item.cloudPath));
      if (alreadyMarkedSynced) continue;
      const remoteDup = findDuplicateVideo(item, remoteVideos);
      if (remoteDup.duplicate && remoteDup.existing) {
        reconciled += 1;
        localItems = localItems.map((it) => (it && it.id === item.id ? {
          ...it,
          contentHash: item.contentHash || remoteDup.existing.sha256 || "",
          sha256: item.sha256 || remoteDup.existing.sha256 || "",
          cloudSynced: true,
          cloudId: remoteDup.existing.id,
          cloudPath: remoteDup.existing.cloudPath,
          cloudUrl: remoteDup.existing.mediaUrl,
          mediaUrl: item.mediaUrl || remoteDup.existing.mediaUrl
        } : it));
      } else {
        pendingVideos.push(item);
      }
    }
    if (reconciled > 0) {
      await persistLocalMediaItems(localItems, { storage, openDb });
    }

    const effectiveBatchSize = batchSize === Infinity || batchSize === 0
      ? pendingVideos.length
      : clampBatchSize(batchSize ?? cfg.batchSize);

    if (!pendingVideos.length) {
      const savedCat = saveCachedCatalog({
        repo: parsed.slug,
        branch: branchCheck.branch,
        updatedAt: remote.manifest.updatedAt,
        videos: remoteVideos
      }, storage);
      return {
        ok: true,
        uploadedCount: 0,
        skippedDuplicates: reconciled,
        failedCount: 0,
        totalLocalVideos: localVideos.length,
        syncedLocalCount: localVideos.length,
        remainingCount: 0,
        batchSize: effectiveBatchSize,
        totalCloudCount: savedCat.videos.length,
        errors: [],
        message: `Semua ${localVideos.length} video sudah tersinkron di Cloud.`
      };
    }

    const batch = pendingVideos.slice(0, effectiveBatchSize);
    let uploadedCount = 0;
    let skippedDuplicates = reconciled;
    let failedCount = 0;
    let stopped = false;
    const errors = [];
    const partEntries = [];

    for (let i = 0; i < batch.length; i += 1) {
      if (typeof shouldStop === "function" && shouldStop()) {
        stopped = true;
        break;
      }
      const item = batch[i];
      if (typeof onProgress === "function") {
        onProgress(`Part (${i + 1}/${batch.length}): ${item.title || item.mediaName || "Video"}...`);
      }
      const fileRec = await readStoreRecord(FILE_STORE, item.fileId, openDb);
      if (!fileRec?.blob) {
        failedCount += 1;
        errors.push(`${item.title || item.id}: file lokal tidak ditemukan`);
        continue;
      }

      try {
        const res = await uploadSingleBinaryToCloud(
          cfg,
          parsed,
          branchCheck,
          tokenInfo.token,
          item,
          fileRec.blob,
          { videos: [...partEntries, ...remoteVideos] },
          {
            fetchImpl,
            onProgress: (subMsg) => {
              if (typeof onProgress === "function") onProgress(`[${i + 1}/${batch.length}] ${subMsg}`);
            }
          }
        );

        if (res.ok && res.entry) {
          if (res.duplicate) {
            skippedDuplicates += 1;
          } else {
            uploadedCount += 1;
            partEntries.push(res.entry);
          }
          // Immediate per-video checkpoint so progress survives interruption
          localItems = localItems.map((it) => (it && it.id === item.id ? {
            ...it,
            contentHash: res.sha256 || res.entry.sha256 || it.contentHash || "",
            sha256: res.sha256 || res.entry.sha256 || it.sha256 || "",
            cloudSynced: true,
            cloudId: res.entry.id,
            cloudPath: res.entry.cloudPath,
            cloudUrl: res.entry.mediaUrl,
            mediaUrl: it.mediaUrl || res.entry.mediaUrl
          } : it));
          await persistLocalMediaItems(localItems, { storage, openDb });
        } else {
          failedCount += 1;
          errors.push(`${item.title || item.id}: ${res.error || "gagal upload"}`);
          if (res.status === 401 || res.status === 403 || res.status === 429) {
            break; // Stop batch early on auth/rate-limit error
          }
        }
      } catch (_) {
        failedCount += 1;
        errors.push(`${item.title || item.id}: gagal memproses video`);
      }

      if (i < batch.length - 1 && interUploadDelayMs > 0) {
        await delayMs(interUploadDelayMs);
      }
    }

    let manifestError = "";
    let totalCloudCount = remoteVideos.length;
    if (partEntries.length > 0) {
      if (typeof onProgress === "function") {
        onProgress(`Menyimpan katalog Part (${partEntries.length} video)...`);
      }
      const manRes = await commitManifestEntries(
        cfg,
        parsed,
        branchCheck,
        tokenInfo.token,
        partEntries,
        remote,
        { fetchImpl, storage }
      );
      if (manRes.ok) {
        totalCloudCount = manRes.totalCloudCount;
      } else {
        manifestError = manRes.error || "Gagal menyimpan katalog manifest Part.";
        errors.push(manifestError);
      }
    }

    const syncedLocalCount = localItems.filter(isVideoItemRecord).filter((v) => Boolean(v.cloudSynced && (v.cloudUrl || v.cloudPath))).length;
    const remainingCount = Math.max(0, localVideos.length - syncedLocalCount);
    const hasProgress = uploadedCount > 0 || skippedDuplicates > 0;
    const firstError = manifestError || errors[0] || "";

    return {
      ok: !manifestError && (failedCount === 0 || hasProgress),
      uploadedCount,
      skippedDuplicates,
      failedCount,
      stopped,
      totalLocalVideos: localVideos.length,
      syncedLocalCount,
      remainingCount,
      batchSize: effectiveBatchSize,
      totalCloudCount,
      error: (!manifestError && hasProgress) ? "" : firstError,
      errors
    };
  }

  const api = {
    CONFIG_STORAGE_KEY,
    CATALOG_CACHE_KEY,
    DEFAULT_PUBLIC_REPO,
    FALLBACK_PUBLIC_REPOS,
    DEFAULT_BRANCH,
    MANIFEST_PATH,
    VIDEO_DIR,
    MAX_CLOUD_VIDEO_BYTES,
    parseRepoSlug,
    validateBranchName,
    computeSha256Hex,
    normalizeVideoName,
    buildSafeCloudPath,
    buildRawVideoUrl,
    isSafeCloudVideoUrl,
    isSafeThumbnailUrl,
    sanitizeCloudVideoEntry,
    findDuplicateVideo,
    deduplicateManifestVideos,
    loadConfig,
    saveConfig,
    resolveEffectiveToken,
    canUpload,
    getCachedCatalog,
    saveCachedCatalog,
    cloudVideoToMediaItem,
    mergeLocalAndCloudVideos,
    syncPublicCatalog,
    ensureVideoBranch,
    testVideoCloudConnection,
    preflightUploadAccess,
    getLocalVideoBackupSummary,
    uploadVideoToCloud,
    deleteCloudVideo,
    backupAllLocalVideosToCloud
  };

  globalScope.AmyCloudVideoSync = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
