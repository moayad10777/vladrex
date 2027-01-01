/* VLADREX service worker — fix0039 */
var VX_VERSION="fix0039";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
