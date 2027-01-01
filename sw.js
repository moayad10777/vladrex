/* VLADREX service worker — fix0029 */
var VX_VERSION="fix0029";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
