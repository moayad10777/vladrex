/* VLADREX service worker — social0024 */
var VX_VERSION="social0024";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
