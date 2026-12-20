// Service worker for the solar nursery walkthrough (scope: this folder only).
// Assets are requested with ?v=<content hash> and three.js lives in a
// version-named folder, so both are immutable: serve them cache-first.
// Pages, CSS and app scripts are network-first so updates appear immediately.
const CACHE='solar-nursery-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('solar-nursery-v')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const immutable=u.searchParams.has('v')||u.pathname.includes('/vendor/three-');
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(immutable){const hit=await cache.match(e.request);if(hit)return hit;const res=await fetch(e.request);if(res.ok)cache.put(e.request,res.clone());return res;}
  try{const res=await fetch(e.request);if(res.ok)cache.put(e.request,res.clone());return res;}catch(err){const hit=await cache.match(e.request);if(hit)return hit;throw err;}
 })());
});
