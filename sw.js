/* VLADREX service worker — fix0042 */
var VX_VERSION="fix0042";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
