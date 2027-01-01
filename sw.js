/* VLADREX service worker — fix0041 */
var VX_VERSION="fix0041";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
