/* VLADREX service worker — fix0037 */
var VX_VERSION="fix0037";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
