const app='digipath-web-09',base=new URL('index.html',self.location),all=['index.html','estilo.css','arvore.css','catalogo.js','app.js','midia.js','arvore.js','modelos/lista.js','pesos.js','visor.html','motor3d.js']
self.addEventListener('install',e=>e.waitUntil(caches.open(app).then(c=>c.addAll(all)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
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
