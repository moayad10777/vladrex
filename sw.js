/* VLADREX service worker — fix0033 */
var VX_VERSION="fix0033";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
