// Aktiv Savdo: keeps the last version of the page so it opens without internet. The database requests are never cached.
const C='aktivsavdo-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const own=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
  const key=r.mode==='navigate'?'./':r;
  const net=()=>fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,y)))}return x});
  if(font){e.respondWith(caches.match(key).then(x=>x||net()));return}
  // slow connection: do not make the cashier wait longer than 4 seconds
  e.respondWith(new Promise((ok,no)=>{let done=false;const old=()=>caches.match(key).then(x=>{if(x&&!done){done=true;ok(x)}return x});const tm=setTimeout(old,4000);
    net().then(x=>{clearTimeout(tm);if(!done){done=true;ok(x)}},er=>{clearTimeout(tm);old().then(x=>{if(!x&&!done)no(er)})})}))});
