const app='digipath-web-11c',base=new URL('index.html',self.location),all=['index.html','guia.js','painel.css','palco.css','palco.js','estilo.css','arvore.css','catalogo.js','app.js','midia.js','arvore.js','modelos/lista.js','pesos.js','visor.html','motor3d.js']
self.addEventListener('install',e=>e.waitUntil(caches.open(app).then(c=>c.addAll(all.map(f=>new Request(new URL(f,base),{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const old=await caches.open(await caches.has('digipath-web-11b')?'digipath-web-11b':await caches.has('digipath-web-11')?'digipath-web-11':'digipath-web-10'),fresh=await caches.open(app)
 for(const r of await old.keys())if(new URL(r.url).pathname.includes('/img/')){
  try{const v=await old.match(r);if(v)await fresh.put(r,v)}catch{}
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==base.origin||e.request.method!=='GET')return
 let f=u.pathname.slice(new URL('./',base).pathname.length)||'index.html'
 if(!all.includes(f)&&!f.startsWith('img/'))return
 e.respondWith((async()=>{
 const c=await caches.open(app),hit=await c.match(new URL(f,base).href)
 if(hit)return hit
 let res
 try{res=await fetch(e.request)}catch{return new Response('',{status:503})}
 if(res.ok)try{await c.put(new URL(f,base).href,res.clone())}catch{}
 return res
 })())
})
