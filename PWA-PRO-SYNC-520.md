# PWA Pro 520 alignment

Baseline PWA main: 4af23f146201a7cc7d036d645119a32e45945967 (metadata/build 408, package/service worker 390). Pro main: 3b1922c647e71006e180afd13640777642ed42a2 (950520). Difference: 112 build numbers, not necessarily 112 individual features.

Baseline checks failed: missing base path and PWA runtime scripts, APK updater loaded, outdated Preview pipeline and stale source version.

Implementation: 1129 tracked app assets copied from Pro; 78 Academy chapters packaged using Gradle-equivalent text selection. Preserved PWA member authentication, install manifest/icons, Web Push registration, device storage and web service-worker update. Auth wrappers retained for Journal and Academy; Journal no longer unregisters PWA SW. Native-only Android methods are absent rather than silently stubbed; Pine sandbox permitted on PWA while native WebView guard remains in Android. Same-origin relative API routing uses document base; stream adapter parses Pro SSE message events, suppresses outdated/out-of-order/closed-market ticks and does not forward member credentials to public price endpoint. New foreground market-window settings use IANA timezones; closed-app scheduling requires server Web Push.

Verification: platform validation 8 entrypoints; source metadata and 78 chapters; 422 unchanged non-HTML assets match byte-for-byte; 11 Node fixture tests (9 native Pine, 2 PWA DST/SSE); 8 HTTP entrypoints and 125 local resources served at project subpath. Browser launch unavailable (Chromium executable missing, download refused, cloud browser could not reach localhost). Physical Safari/iPhone, real member login, real Web Push, live market and deployed backend not verified. Production previously observed at Pro 519; deployment separate.

No repo Android changes, no push/deploy. This is a local working copy for review.
