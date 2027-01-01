/* VLADREX service worker — ai0027 */
var VX_VERSION="ai0027";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
