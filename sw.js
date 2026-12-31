// Cache only public code. Private Firestore responses never enter Cache Storage.
const CACHE='family-trip-private-shell-v1';
const ASSETS=['./','./index.html','./styles.css?v=private-v1','./app.js?v=private-v1','./local-preview.mjs?v=private-v1','./firebase-public.mjs?v=private-v1','./demo-update.mjs?v=private-v1','./core.mjs?v=private-v1','./private-trip.mjs?v=private-v1','./manifest.webmanifest?v=private-v1','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('family-trip-shell-')||k.startsWith('family-trip-demo-shell-')||k.startsWith('family-trip-private-shell-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('./index.html')));return;}
 const asset=ASSETS.find(path=>new URL(path,self.registration.scope).href===url.href);
 if(asset)event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));
});
