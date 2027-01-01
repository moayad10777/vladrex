/* VLADREX service worker — fix0043 */
var VX_VERSION="fix0043";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
