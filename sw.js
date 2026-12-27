/* Guarda o que já foi aberto para o site funcionar sem internet. Com internet, a página vem sempre da rede. */
const C='guache-10',N=['./','index.html','style.css?v=10','data.js?v=10','inc.js?v=10','app.js?v=10','icone.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(N)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('guache-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  /* ao guardar uma versão nova de um arquivo, tira a antiga */
  const guarda=x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(async c=>{await c.put(r,y);if(u.search)for(const k of await c.keys(r,{ignoreSearch:true}))if(k.url!==r.url)await c.delete(k)}))}return x};
  if(/\/q\/|\?v=/.test(u.href))e.respondWith(caches.match(r).then(x=>x||fetch(r).then(guarda)));
  else e.respondWith(fetch(r).then(guarda).catch(()=>caches.match(r).then(x=>x||caches.match('./'))))});
