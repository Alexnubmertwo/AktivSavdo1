// Aktiv Savdo: keeps the last version of the page so it opens without internet. The database requests are never cached.
// build.py puts the version here, so every release is noticed by installed apps.
const V='70485d034a03',C='aktivsavdo-'+V,FONTS='aktivsavdo-fonts';
const FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
const CSS='https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap';
async function fonts(){const c=await caches.open(FONTS);if(await c.match(CSS))return;const r=await fetch(CSS);if(!r.ok)return;const txt=await r.clone().text();
  await c.addAll([...new Set(txt.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g)||[])]);await c.put(CSS,r)}
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('aktivsavdo-')&&k!==C&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));fonts().catch(()=>{})});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(u.href).then(x=>x||fetch(r)));return}
  if(u.origin!==location.origin)return;
  const nav=r.mode==='navigate';if(nav&&u.pathname!==new URL('./',location).pathname&&!u.pathname.endsWith('/index.html'))return;
  const key=nav?'./':r,cached=()=>caches.open(C).then(c=>c.match(key,{ignoreSearch:nav}));
  if(!nav){e.respondWith(cached().then(x=>x||fetch(r)));return}
  // slow connection: do not make the cashier wait longer than 4 seconds
  e.respondWith(new Promise((ok,no)=>{const tm=setTimeout(()=>cached().then(x=>x&&ok(x)),4000);
    fetch(u.href,{cache:'no-cache'}).then(x=>{clearTimeout(tm);if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put('./',y)));ok(x)}else cached().then(o=>ok(o||x))},er=>{clearTimeout(tm);cached().then(x=>x?ok(x):no(er))})}))});
