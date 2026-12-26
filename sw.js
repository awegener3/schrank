/* offline copy of the app, plus the pictures from this device's own storage */
const C='ks-13753b82',ML='ks-ml1',F=['./','index.html','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ks-')&&n!==C&&n!==ML).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
let D;const db=()=>D??=new Promise((ok,no)=>{const q=indexedDB.open('kleiderschrank',1);q.onupgradeneeded=()=>['docs','img'].forEach(n=>q.result.createObjectStore(n));q.onsuccess=()=>{q.result.onclose=()=>D=null;ok(q.result)};q.onerror=()=>{D=null;no(q.error)}});
const pic=async id=>{for(let i=0;i<2;i++)try{const d=await db();const r=await new Promise((ok,no)=>{const q=d.transaction('img').objectStore('img').get(id);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});return r?.data?new Response(r.data,{headers:{'content-type':r.type,'cache-control':'max-age=31536000, immutable'}}):new Response('',{status:404})}catch(e){D=null}return new Response('',{status:503})};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const m=u.pathname.match(/\/_blob\/([0-9a-f]{32})$/);if(m)return e.respondWith(pic(m[1]));
 /* the cut-out model is large and never changes: fetch it once, then keep it */
 if(u.pathname.includes('/ml/'))return e.respondWith(caches.open(ML).then(async c=>{const o=await c.match(e.request,{ignoreSearch:true});if(o)return o;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
 /* the stored app opens at once, the newest one is fetched behind it for the next start */
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(e.request,r.clone());return r});if(!old)return net;e.waitUntil(net.catch(()=>{}));return old})())});
