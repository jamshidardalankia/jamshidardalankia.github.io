'use strict';
// Keep one public start page available offline. Only handle navigations within /duet/.
const entry=new URL('./',self.location.href).href;
const cacheName='duet-start-page-v1';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.add(new Request(entry,{cache:'reload',credentials:'omit'}));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.mode!=='navigate'||r.method!=='GET')return;
  const url=new URL(r.url);
  const clean=url.origin+url.pathname;
  if(clean!==entry && clean!==entry+'index.html')return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const fresh=await fetch(r);
      if(fresh.ok&&!fresh.redirected && fresh.headers.get('Content-Type')?.includes('text/html')){
        if(!url.search)await cache.put(entry,fresh.clone()).catch(()=>{});
        return fresh;
      }
      return (await cache.match(entry))||fresh;
    }catch(err){
      const last=await cache.match(entry);
      if(last)return last;
      throw err;
    }
  })());
});
