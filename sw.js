/* VLADREX service worker — identity2348
   Root fix for stale phones: network-first with no-store for the page,
   old caches wiped on activate, clients told to refresh once. */
var CACHE = "vladrex-identity2348";
var CORE = ["./", "./index.html", "./manifest.json", "./vx-data-0.js", "./vx-data-1.js", "./vx-data-2.js", "./vx-data-3.js", "./vx-data-4.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) {
        return Promise.all(CORE.map(function (u) {
          return fetch(u, { cache: "no-store" }).then(function (res) {
            if (res && res.ok) return c.put(u, res);
          }).catch(function () {});
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
      .then(function () { return self.clients.matchAll({ type: "window" }); })
      .then(function (clients) {
        clients.forEach(function (cl) {
          try { cl.postMessage({ type: "vx-updated", version: "identity2348" }); } catch (err) {}
        });
      })
  );
});

self.addEventListener("message", function (e) {
  if (!e.data) return;
  if (e.data.type === "SKIP_WAITING") self.skipWaiting();
  if (e.data.type === "CLEAR_CACHES") {
    e.waitUntil(caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }));
  }
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (/panel|owner/i.test(url.pathname)) return;
  var isPage = e.request.mode === "navigate" ||
    /\/(index\.html)?$/.test(url.pathname) ||
    /sw\.js$/.test(url.pathname);
  e.respondWith(
    fetch(e.request, isPage ? { cache: "no-store" } : undefined)
      .then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
        return res;
      })
      .catch(function () {
        return caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match("./index.html");
        });
      })
  );
});
