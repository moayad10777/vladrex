/* VLADREX service worker — ai2318 */
var CACHE="vladrex-ai2318";
var CORE=["./","./index.html","./manifest.json","./vx-data-0.js","./vx-data-1.js","./vx-data-2.js","./vx-data-3.js","./vx-data-4.js"];
self.addEventListener("install",function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(keys){
  return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
 }).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
 if(e.request.method!=="GET")return;
 var url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;
 if(/panel|owner/i.test(url.pathname))return;
 e.respondWith(
  fetch(e.request).then(function(res){
   var copy=res.clone();
   caches.open(CACHE).then(function(c){c.put(e.request,copy)});
   return res;
  }).catch(function(){
   return caches.match(e.request).then(function(hit){
    return hit||caches.match("./index.html");
   });
  })
 );
});
