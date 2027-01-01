/* VLADREX service worker — fix0038 */
var VX_VERSION="fix0038";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
