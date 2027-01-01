/* VLADREX service worker — persona-bar2359: تحديث فوري وشبكة أولًا */
self.addEventListener("install",function(event){self.skipWaiting();});
self.addEventListener("activate",function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){return caches.delete(k);}));
    }).then(function(){return self.clients.claim();}).then(function(){
      return self.clients.matchAll({type:"window"}).then(function(clients){
        clients.forEach(function(c){c.postMessage({type:"vx-updated",version:"persona-bar2359"});});
      });
    })
  );
});
