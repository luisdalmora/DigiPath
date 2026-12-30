let listPos=0,historyIds=[]
try{historyIds=JSON.parse(localStorage.getItem('dp-hist')||'[]').filter(n=>Number.isInteger(n)&&D[n])}catch{}
function remember(n){
 historyIds=[n,...historyIds.filter(j=>j!==n)].slice(0,20)
 try{localStorage.setItem('dp-hist',JSON.stringify(historyIds))}catch{}
}
function recentes(){
 pop('panel9',title('Últimas fichas')+(historyIds.length?historyIds.map(n=>entry(n,'navigate('+n+')',num(n)+' · '+D[n].stage)).join('')+'<button onclick="historyIds=[];localStorage.removeItem(\'dp-hist\');recentes()">Limpar histórico</button>':'<p>Abra uma ficha para iniciar o histórico.</p>'))
}
function corresponde(i){
 const v=$('owned').value
 return !v|| (v==='local'?instalados.has(i.id):v==='fav'?!!st.fav?.[i.id]:!!st.got[i.id]===(v==='yes'))
}
function favorito(){st.fav??={};st.fav[curr]=!st.fav[curr];save();hero();drawList()}
function filtrarFavoritos(){clearFilters();$('owned').value='fav';filter();if(mobile())backList()}
function comparar(){
 pop('panel9',title('Comparar com '+D[curr].name)+'<input type="search" aria-label="Segundo Digimon" id="pair" placeholder="Nome ou número" oninput="candidatos()"><div id="pairs"></div>')
 candidatos();$('pair').focus()
}
function candidatos(){
 const q=$('pair').value.trim().toLowerCase().replace(/^#/,'')
 $('pairs').innerHTML=all.filter(i=>i.id!==curr&&searchIn(i,q)).sort((a,b)=>rank(a,q)-rank(b,q)||Number(!!st.fav?.[b.id])-Number(!!st.fav?.[a.id])).slice(0,24).map(i=>entry(i.id,'lado('+i.id+')',i.stage)).join('')||'<p>Nenhum resultado.</p>'
}
function lado(n){
 const a=D[curr],b=D[n],row=(label,x,y)=>'<div class="duo"><small>'+label+'</small><span>'+x+'</span><span>'+y+'</span></div>'
 $('pairs').innerHTML='<div class="duo">'+[a,b].map(i=>'<button onclick="navigate('+i.id+')"><img src="'+art(i.id)+'">'+i.name+'</button>').join('')+'</div>'+[['Estágio','stage'],['Tipo','family'],['Atributo','attr'],['Personalidade','pers']].map(([t,k])=>row(t,a[k],b[k])).join('')+row('Evoluções',a.up.length,b.up.length)+row('Regressões',a.down.length,b.down.length)+'<h3>Requisitos para obter</h3>'+[...new Set([...Object.keys(a.req),...Object.keys(b.req)])].map(k=>row(k,a.req[k]??'—',b.req[k]??'—')).join('')+row('Outras condições',...[a,b].map(i=>[...i.extra,...i.dna.map(([j,p])=>D[j].name+' · '+p)].join(' / ')||'—'))+'<small>— indica ausência de requisito cadastrado.</small>'
 $('panel9').scrollTop=0
}
function dupla(i,x){
 return '<div class="dna"><small>Fusão de DNA · reúna os dois parceiros</small>'+i.dna.map(([j,p])=>'<button class="partner" onclick="navigate('+j+')">'+avatar(j)+'<span>'+D[j].name+'<small>'+p+'<span data-owned="'+j+'">'+(st.got[j]?' · ✓ Adquirido':'')+'</span></small></span></button>').join('<b>+</b>')+i.dna.filter(([j])=>j!==x).map(([j])=>'<button class="linha" onclick="preparar('+j+')">Como obter '+D[j].name+' ↗</button>').join('')+'</div>'
}
function preparar(n){
 pop('partner9',title('Obter '+D[n].name)+'<p>Escolha um Digimon para preparar esse parceiro. A rota anterior ficará aberta.</p><input type="search" id="part" placeholder="Nome ou número" oninput="parOp('+n+')"><div id="parOut"></div>')
 parOp(n)
}
function parOp(n){
 const q=$('part').value.trim().toLowerCase().replace(/^#/,'')
 $('parOut').innerHTML=all.filter(i=>i.id!==n&&searchIn(i,q)).sort((a,b)=>rank(a,q)-rank(b,q)||Number(!!st.got[b.id])-Number(!!st.got[a.id])).slice(0,30).map(i=>entry(i.id,'parRota('+i.id+','+n+')',i.stage)).join('')||'<p>Nenhum resultado.</p>'
}
function parRota(a,n){
 const path=shortest(a,n,...['reg','dna','dlc'].map(k=>$('how').open?$(k).checked:true))
 $('part').value=D[a].name
 $('parOut').innerHTML='<button class="mini" onclick="preparar('+n+')">Trocar Digimon</button>'+(path?path.slice(1).map((v,k)=>node(path[k],v,(k+1)+'. ')).join(''):'<p>Nenhum caminho com esses filtros.</p>')
 $('partner9').scrollTop=0
}
function children9(id,path){return D[id][tab].filter(j=>!path.includes(j))}
function ramo(path){
 const y=path.at(-1),x=path.at(-2),next=children9(y,path)
 return '<section class="ramo"><div class="node">'+entry(y,'navigate('+y+')',kind(x,y)+' · '+D[y].stage+(st.got[y]?' · ✓':''))+'<div class="req">'+requirements(x,y)+'</div>'+(next.length?'<button class="abrir" data-path="'+path.join('-')+'" aria-expanded="false" onclick="expandir(this,['+path+'])"><span>＋</span> '+next.length+' '+(next.length===1?'ramo':'ramos')+'</button>':'<small class="fim">Fim do ramo</small>')+'</div><div class="filhos" hidden></div></section>'
}
function expandir(el,path){
 const sub=el.closest('.node').nextElementSibling
 if(!sub.childElementCount)sub.innerHTML=children9(path.at(-1),path).map(j=>ramo([...path,j])).join('')
 sub.hidden=!sub.hidden;el.setAttribute('aria-expanded',String(!sub.hidden));el.firstElementChild.textContent=sub.hidden?'＋':'−'
 el.closest('.ramo').classList.toggle('aberto',!sub.hidden)
}
function branches(){
 const i=D[curr],buttons=[['up','Evoluções'],['down','Regressões'],['mode','Formas']].filter(([k])=>i[k].length).map(([k,t])=>`<button class="${tab===k?'sel':''}" onclick="tab='${k}';branches()">${t} <span>${i[k].length}</span></button>`).join('')
 $('tree').innerHTML='<div class="tabs">'+buttons+'</div><div class="root">'+avatar(curr)+'<span>'+i.name+'</span><button class="mini" onclick="branches()">Recolher</button></div><div class="filhos">'+i[tab].map(y=>ramo([curr,y])).join('')+'</div>'
}
drawList()
const direto=Number(new URLSearchParams(location.search).get('d'))
if(D[direto])openCard(direto)
else{draw();if(!mobile())remember(curr)}
atualizarMidia()
$('viewer').addEventListener('close',atualizarMidia)
