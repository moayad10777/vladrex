/* VLADREX service worker — app shell only.
   The main page is a single ~21MB file, so it is NEVER precached
   (neither './' nor './index.html' is in the install list — precaching
   either would download the whole page during install and can stall
   or fail activation). Navigations are network-first (always fresh
   when online) and a copy is cached on fetch for offline use.
   Only small shell files are precached, each independently, so one
   missing/failed shell file can never block activation. */
'use strict';
var VERSION = 'vladrex-pwa-2026-12-19-v2';
var SHELL_CACHE = VERSION + '-shell';
var PAGE_CACHE = VERSION + '-pages';
var SHELL = [
  './offline.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './icon-180.png',
  './vladrex-logo.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function (cache) {
        /* Per-file precache with individual failure tolerance:
           cache.addAll() is atomic — a single 404/network error
           rejects the whole install and the worker never activates. */
        return Promise.all(SHELL.map(function (url) {
          return cache.add(url).catch(function () { return null; });
        }));
      })
      .catch(function () { return null; })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== SHELL_CACHE && key !== PAGE_CACHE) return caches.delete(key);
        return null;
      }));
    }).catch(function () { return null; })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function isPanel(url) { return /\/panel-[^/]*\.html$/.test(url.pathname); }

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;      /* analytics etc: network only */
  if (req.headers.get('range')) return;                  /* video streaming: untouched */
  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return;   /* large media: never cached */
  if (isPanel(url)) return;                              /* owner panel: never cached */

  if (req.mode === 'navigate') {
    /* Network-first: fresh page online; cached copy offline; else offline page.
       The page copy is written via waitUntil so the worker is not
       terminated mid-write, without delaying the response. */
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          event.waitUntil(
            caches.open(PAGE_CACHE)
              .then(function (cache) { return cache.put('./index.html', copy); })
              .catch(function () { return null; })
          );
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (cached) {
          return cached || caches.match('./offline.html');
        });
      })
    );
    return;
  }

  /* Shell assets: cache-first, refresh in background. */
  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          event.waitUntil(
            caches.open(SHELL_CACHE)
              .then(function (cache) { return cache.put(req, copy); })
              .catch(function () { return null; })
          );
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
