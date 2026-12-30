const apk11=navigator.userAgent.includes('DigiPathAndroid/')
const local9=location.protocol==='file:',cache9='digipath-modelos-09',instalados=new Set(local9?window.modelosLocais||[]:[])
const modeloUrl=n=>new URL('./modelos/'+String(n).padStart(3,'0')+'.glb',location.href).href
function tamanho(bytes){return (bytes/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})+' MB'}
async function lerModelo(n){
 let cache,resp
 try{cache=await caches.open(cache9);resp=await cache.match(modeloUrl(n))}catch{}
 if(resp)return resp.arrayBuffer()
 const r=await fetch(modeloUrl(n))
 if(!r.ok)throw Error('Modelo indisponível')
 const b=await r.arrayBuffer(),v=new DataView(b)
 if(b.byteLength<20||v.getUint32(0,true)!==0x46546c67||v.getUint32(8,true)!==b.byteLength)throw Error('Arquivo incompleto')
 if(cache)try{await cache.put(modeloUrl(n),new Response(b,{headers:{'Content-Type':'model/gltf-binary','Content-Length':String(b.byteLength)}}))}catch{}
 return b
}
async function atualizarMidia(){
 if(local9)return
 try{
  const c=await caches.open(cache9),keys=await c.keys()
  instalados.clear()
  keys.forEach(r=>{const k=r.url.match(/(\d{3})\.glb$/);if(k)instalados.add(Number(k[1]))})
  if($('offlineStatus'))$('offlineStatus').hidden=!instalados.has(curr)
  if($('owned').value==='local')drawList()
 }catch{}
}
async function gestao(){
 await atualizarMidia()
 pop('panel9',title('Modelos 3D')+'<p id="uso"></p>'+(apk11?'<p>Imagens e fichas já estão no aparelho. Abra um modelo com internet ou toque em Salvar para usá-lo offline. Remover libera apenas o modelo.</p>':local9?'<p>Use Importar-3D.bat para adicionar arquivos. Para liberar espaço, mova o arquivo numerado para outra pasta e rode Atualizar-lista.bat.</p>':'<p>Os modelos abertos ficam no cache quando há espaço disponível. Remover libera apenas a cópia deste navegador.</p><button id="galeria" onclick="salvarImagens(this)">Salvar imagens para uso offline</button>')+'<input type="search" id="midiaBusca" placeholder="Pesquisar modelo" aria-label="Pesquisar modelo" oninput="linhas()"><label><input style="width:auto" type="checkbox" id="soLocal" onchange="linhas()"> Somente offline</label><div id="midiaLista"></div>')
 linhas()
}
function linhas(){
 const q=$('midiaBusca').value.toLowerCase().trim().replace(/^#/,'')
 $('uso').textContent=instalados.size+' de 476 offline · '+tamanho([...instalados].reduce((a,n)=>a+(local9?window.pesosLocais?.[n]||0:window.pesos?.[n]||0),0))
 $('midiaLista').innerHTML=all.filter(i=>searchIn(i,q)&&(!$('soLocal').checked||instalados.has(i.id))).map(({id:n})=>'<div class="mediaRow">'+entry(n,'navigate('+n+')',num(n)+(instalados.has(n)?' · ✓ Offline':'')+' · '+tamanho((local9&&window.pesosLocais?.[n])||window.pesos?.[n]||0))+(local9?'':'<button onclick="cachear(this,'+n+')">'+(instalados.has(n)?'Remover':'Salvar')+'</button>')+'</div>').join('')||'<p>Nenhum modelo encontrado.</p>'
}
async function cachear(el,n){
 el.disabled=true;el.textContent='Aguarde…'
 try{
  const c=await caches.open(cache9)
  if(instalados.has(n))await c.delete(modeloUrl(n))
  else{await lerModelo(n);if(!await c.match(modeloUrl(n)))throw Error('Espaço indisponível')}
  await atualizarMidia();if($('midiaLista'))linhas()
 }catch{el.textContent='Tentar de novo';el.disabled=false;alert('Confira a conexão, a disponibilidade do arquivo e o espaço livre.')}
}
async function salvarImagens(btn){
 btn.disabled=true
 try{
 const c=await caches.open('digipath-web-11b'),files=all.flatMap(i=>[i.portrait,i.img,i.art]).filter(Boolean)
 for(let j=0;j<files.length;j+=6){
  btn.textContent='Salvando imagens · '+Math.round(j*100/files.length)+'%'
  await Promise.all(files.slice(j,j+6).map(async f=>{if(!await c.match(f))await c.add(f)}))
 }
 btn.textContent='✓ Imagens salvas'
 }catch{btn.textContent='Continuar download das imagens';btn.disabled=false}
}
