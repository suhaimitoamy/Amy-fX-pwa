'use strict';
// Retirement worker: only this legacy registration; never touches shared app data or new PWA caches.
const OLD_BASE = new URL('/Amy-fX-pwa/', self.location.origin);
const NEW_APP = new URL('/Amy-fx-pro/', self.location.origin).href;
const LEGACY_PAGE = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Amy FX Pro telah pindah</title><h1>Versi lama tidak aktif</h1><p><a href="${NEW_APP}">Buka Amy FX Pro terbaru</a></p><p>Jangan hapus data lokal lama sebelum memastikan jurnal dan progres yang dibutuhkan tersedia.</p></html>`;
const isLegacy = url => url.origin === OLD_BASE.origin && url.pathname.startsWith(OLD_BASE.pathname);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  // Old and new apps can share an origin; only remove the old registration's push subscription.
  if (!isLegacy(new URL(self.registration.scope))) return;
  await self.clients.claim();
  try { const subscription = await self.registration.pushManager?.getSubscription(); if (subscription) await subscription.unsubscribe(); } catch (_) {}
})()));
self.addEventListener('fetch', event => {
  // Controlled legacy clients may no longer call APIs, including cross-origin APIs.
  if (!isLegacy(new URL(self.registration.scope))) return;
  if (event.request.mode === 'navigate') {
    const url = new URL(event.request.url);
    if (isLegacy(url)) event.respondWith(new Response(LEGACY_PAGE, {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}));
    return;
  }
  event.respondWith(new Response('Legacy Amy FX PWA retired', {status:410,headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}}));
});
self.addEventListener('push', () => {});
