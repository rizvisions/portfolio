// Only app assets; never cache media, API responses, or authenticated pages.
const cacheName='riz-phone-2';
const local=new Set(['phone.css','phone.js','app.js','site-content.js','styles.css','war-engine.js','terminal-engine.js']);
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin||
    !(local.has(url.pathname.slice(1))||url.pathname.startsWith('/assets/icons/')||url.pathname.startsWith('/assets/brand/')))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const cached=await cache.match(req);
    if(cached&&url.search)return cached;
    try{
      const res=await fetch(req);
      if(res.ok&&!res.redirected&&!res.headers.get('content-type')?.includes('text/html'))await cache.put(req,res.clone());
      return res;
    }catch(err){if(cached)return cached;throw err}
  })());
});