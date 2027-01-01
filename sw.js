/* VLADREX service worker — fix0050 */
var VX_VERSION="fix0050";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(event){
  if(event.request.mode==="navigate"){
    event.respondWith(fetch(event.request).catch(function(){return caches.match(event.request);}));
  }
});
