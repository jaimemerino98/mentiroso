// Guarda el juego en el móvil para jugar sin conexión y lo renueva en segundo plano.
const CACHE='mentiroso-2';
const FILES=['./','index.html','manifest.webmanifest','abril.woff2','barlow-500.woff2','barlow-600.woff2','icono-180.png','icono-192.png','icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mentiroso-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const old=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)e.waitUntil(c.put(e.request.url.split('?')[0],r.clone()));return r});
  if(!old)return net;
  e.waitUntil(net.catch(()=>{}));
  // El juego se pide primero a la red, para ver siempre la última versión; sin conexión o si tarda, el guardado.
  if(e.request.mode==='navigate')return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(()=>r(old),3000))]);
  return old;
 }));
});
