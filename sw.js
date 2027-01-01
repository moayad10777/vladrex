/* VLADREX service worker — fix0040 */
var VX_VERSION="fix0040";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
