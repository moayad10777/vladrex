/* VLADREX service worker — offline last version, fresh online.
   Navigations: network-first, cached copy offline, offline page last.
   Static same-origin assets: stale-while-revalidate.
   Owner panel, video and cross-origin requests are never cached. */
'use strict';
var VERSION = 'vladrex-pwa-2027-01-01-icons2138';
var SHELL_CACHE = VERSION + '-shell';
var PAGE_CACHE = VERSION + '-pages';
var ASSET_CACHE = VERSION + '-assets';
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
        if (key !== SHELL_CACHE && key !== PAGE_CACHE && key !== ASSET_CACHE) {
          return caches.delete(key);
        }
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
  if (url.origin !== self.location.origin) return;
  if (req.headers.get('range')) return;
  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return;
  if (isPanel(url)) return;

  if (req.mode === 'navigate') {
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

  /* Static assets and data scripts: serve cache instantly, refresh behind. */
  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(ASSET_CACHE)
            .then(function (cache) { return cache.put(req, copy); })
            .catch(function () { return null; });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
