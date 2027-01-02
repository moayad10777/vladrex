/* VLADREX service worker fix0098 */
const VX_VERSION="fix0098";
const CACHE="vladrex-"+VX_VERSION;
const CORE=["./","offline.html",0,1,2,3,4].map(x=>typeof x==="number"?"vx-data-"+x+".js?v=fix0041":x);
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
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
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   const home=req.mode==="navigate"&&(url.pathname.endsWith("/vladrex/")||url.pathname.endsWith("/index.html")||url.pathname==="/");
   try{const r=await fetch(req,{cache:"no-store"});if(r.ok&&home)e.waitUntil(cache.put("./",r.clone()));return r}
   catch(err){return (home&&await cache.match("./"))||(await cache.match(req))||(req.mode==="navigate"&&await cache.match("offline.html"))||Response.error()}
  })());
  return;
 }
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  const net=fetch(req).then(r=>{if(r&&r.ok)cache.put(req,r.clone());return r}).catch(()=>hit);
  return hit||net;
 })());
});
