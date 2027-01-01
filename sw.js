// Garde le jeu sur l'appareil : il s'ouvre depuis la copie locale, puis cherche une version plus récente quand il y a du réseau.
const CACHE='memoria-v1',FILES=['./','manifest.webmanifest','icone-180.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('memoria-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(new URL(r.url).pathname.startsWith(new URL('tons/',self.registration.scope).pathname))return; // l'essai des tons ne passe pas par la copie du jeu
  const key=r.mode==='navigate'?'./':r;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const old=await c.match(key),net=fetch(r.mode==='navigate'?'./':r,{cache:'no-cache'}).then(async x=>{if(x.ok)await c.put(key,x.clone());return x});
    if(old){e.waitUntil(net.catch(()=>{}));return old}
    return net;
  }));
});
