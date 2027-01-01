/* VLADREX service worker — fix0036 */
var VX_VERSION="fix0036";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
