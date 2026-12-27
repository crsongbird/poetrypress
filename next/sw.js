/*
 * sw.js — the service worker. Keeps Unfixable Vellum working offline.
 *
 *   The page first, from the network if it can be reached, so an update
 *   arrives the next time you open the app; from the cache when it can't.
 *   Everything else — icons, fonts, the colour picker's script — from the
 *   cache, refreshed quietly in the background.
 *
 * VERSION is stamped by build.mjs from the page's contents, so a new build
 * gets a new cache. Its PACKS (packs.js: the surfaces' parts, the Athanor) come
 * down quietly once the page has opened, so all of it works offline; each is
 * named by its contents, so one that hasn't changed is carried over from the
 * last cache. That last cache is kept beside the new one, for a page still open
 * from before the update; anything older is cleared out.
 */
const VERSION = '2238dc8cd324';
const CACHE = 'vellumtrial-' + VERSION;
const SHELL = ['./', './index.html', './manifest.webmanifest',
               './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

const PACKS = ['./packs/engine-497bf787c3.js', './packs/light-7c7b304aa4.js', './packs/whimsy-c95703d6d5.js', './packs/touch-3ecf1ce780.js', './packs/chaos-dceaf0bf3d.js', './packs/growth-020aae8aeb.js', './packs/flora-bcd8a28801.js', './packs/scenes-0f0b87a2f9.js', './packs/cards-fb39226207.js', './packs/studies-dfd8e7754e.js', './packs/editor-58783cce09.js', './packs/save-e0eb0b6aa2.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() =>
    // (one that can't be had now is fetched when it is wanted)
    Promise.all(PACKS.map(p => caches.match(p).then(had => had ? c.put(p, had) : c.add(p)).catch(() => {}))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      // (keys come oldest first: the last of the others is the one before this)
      .then(keys => Promise.all(keys.filter(k => k.startsWith('vellumtrial-') && k !== CACHE).slice(0, -1).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if(req.method !== 'GET') return;
  // only this page is ours: a folder beneath it (a trial build in next/, the sources in app/) answers for itself
  const url = new URL(req.url), home = new URL('./', self.location).pathname;
  if(url.origin === self.location.origin && !(url.pathname === home || SHELL.includes('./' + url.pathname.slice(home.length)) || url.pathname.startsWith(home + 'packs/'))) return;

  // the page itself: network first, so updates arrive; cache when offline
  if(req.mode === 'navigate'){
    event.respondWith(
      fetch(req)
        .then(res => { if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } return res; })   // (never an error page in its place)
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // a pack never changes under its name: from whichever cache has it, else the network, and kept
  if(url.origin === self.location.origin && url.pathname.startsWith(home + 'packs/')){
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })));
    return;
  }

  // everything else: answer from the cache, refresh it behind the scenes.
  // Fonts and the picker script come from other origins; they are cached
  // after the first successful load, so the app keeps its type offline.
  event.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req).then(hit => {
        const fresh = fetch(req).then(res => {
          if(res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || fresh;
      })
    )
  );
});
