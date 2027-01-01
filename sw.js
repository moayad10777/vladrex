/* VLADREX service worker — fix0032 */
var VX_VERSION="fix0032";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
