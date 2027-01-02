/* VLADREX service worker fix0091: offline-first basics, network-first page */
const VX_VERSION="fix0091";
const CACHE="vladrex-"+VX_VERSION;
const CORE=["./","index.html","offline.html","manifest.json","icon-192.png","icon-512.png",
 "vx-data-0.js","vx-data-1.js","vx-data-2.js","vx-data-3.js","vx-data-4.js"];
self.addEventListener("install",e=>{
  e.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.all(CORE.map(u=>cache.add(u).catch(()=>null)));
    await self.skipWaiting();
  })());
});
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
  if(url.pathname.endsWith("/sw.js"))return; /* always fresh version check */
  if(req.mode==="navigate"||url.pathname.endsWith("/")||url.pathname.endsWith("index.html")){
    e.respondWith((async()=>{
      try{
        const r=await fetch(req,{cache:"no-store"});
        if(r&&r.ok){const cache=await caches.open(CACHE);cache.put("index.html",r.clone());}
        return r;
      }catch(err){
        const cache=await caches.open(CACHE);
        return (await cache.match(req))||(await cache.match("index.html"))||
               (await cache.match("./"))||(await cache.match("offline.html"))||
               Response.error();
      }
    })());
    return;
  }
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(req,{ignoreSearch:true});
    const net=fetch(req).then(r=>{if(r&&r.ok)cache.put(req,r.clone());return r}).catch(()=>hit);
    return hit||net;
  })());
});
