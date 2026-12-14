// Network-first for the page (so updates arrive), falls back to cache offline within 2.5s.
// Icons/manifest are cache-first. Bump C on every release.
const C='g2048-v2';
const A=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const q=e.request; if(q.method!=='GET')return;
  if(q.mode==='navigate'){
    e.respondWith((async()=>{
      const cached=()=>caches.match('index.html');
      try{
        const net=fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('index.html',cp))}return r});
        const timeout=new Promise((_,rej)=>setTimeout(()=>rej(0),2500));
        return await Promise.race([net,timeout]);
      }catch(_){return (await cached())||fetch(q)}
    })());
    return;
  }
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q)));
});
