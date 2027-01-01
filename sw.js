/* VLADREX service worker — rescue0021 */
var VX_VERSION="rescue0021";
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(self.clients.claim());
});
