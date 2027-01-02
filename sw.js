/* VLADREX service worker fix0070 */
const VX_VERSION="fix0070";
const CACHE="vladrex-"+VX_VERSION;
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
 const cs=await self.clients.matchAll({type:"window"});
 cs.forEach(c=>c.postMessage({type:"vx-updated",version:VX_VERSION}));
})())});
self.addEventListener("fetch",e=>{
 const req=e.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 if(req.mode==="navigate"||url.pathname.endsWith("/")||url.pathname.endsWith("index.html")||url.pathname.endsWith("sw.js")){
  e.respondWith(fetch(req,{cache:"no-store"}).catch(()=>caches.match(req)));
  return;
 }
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  const net=fetch(req).then(r=>{if(r&&r.ok)cache.put(req,r.clone());return r}).catch(()=>hit);
  return hit||net;
 })());
});
