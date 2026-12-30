const $=id=>document.getElementById(id),all=Object.values(D),num=n=>'#'+String(n).padStart(3,'0'),mobile=()=>matchMedia('(max-width:760px)').matches
const icons={search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',check:'M5 12l5 5L20 6',cube:'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10',next:'M9 5l7 7-7 7',expand:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',book:'M3 5l9-2 9 2v15l-9-2-9 2z M12 3v15',x:'M6 6l12 12M18 6L6 18',route:'M4 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M14 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M7 14V9h5l2-2',star:'M12 3v18M3 12h18'}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
let st={got:{},v:{},c:{}},look='game',curr=229,trail=[],tab='up',alpha=false
try{st=JSON.parse(localStorage.getItem('dp03'))||st;look=localStorage.getItem('dp05-look')==='ref'?'ref':'game'}catch{$('notice').textContent='Armazenamento local indisponível.'}
function save(){try{localStorage.setItem('dp03',JSON.stringify(st));localStorage.setItem('dp05-look',look)}catch{alert('Sem espaço para salvar o progresso neste navegador.')}}
function art(n,style=look){let i=D[n];return style==='ref'&&i.art?i.art:style==='tiny'&&n!==476?i.img:i.portrait}
const avatar=n=>`<img class="avatar" alt="" src="${art(n,'tiny')}" loading="lazy">`
function title(t){return `<div class="between"><h2>${t}</h2><button class="close" aria-label="Fechar" onclick="this.closest('dialog').close()">${icon('x')}</button></div>`}
function pop(id,h){let d=$(id);d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0}
function searchIn(i,q){return [i.name,i.jp,i.key,i.model].some(v=>v.toLowerCase().includes(q))||num(i.id).includes(q)||i.profile===q}
function count(){return all.filter(i=>st.got[i.id]).length}
function entry(n,action,sub){return `<button class="entry" onclick="${action}">${avatar(n)}<span><strong>${D[n].name}</strong><small>${sub}</small></span>${action.startsWith('navigate')?icon('next'):''}</button>`}
function rank(i,q){
 if(!q)return 0
 if(i.name.toLowerCase()===q||i.jp===q||i.model===q||i.key.toLowerCase()===q||String(i.id)===q||num(i.id).slice(1)===q)return 0
 return i.name.toLowerCase().startsWith(q)?1:2
}
function drawList(){
 let query=$('search').value.toLowerCase().trim(),q=query.replace(/^#/,''),l=all.filter(i=>(/^#\d{3}$/.test(query)?i.id===Number(q):searchIn(i,q))&&(!$('stage').value||i.stage===$('stage').value)&&(!$('family').value||i.family===$('family').value)&&corresponde(i))
 l.sort((a,b)=>rank(a,q)-rank(b,q)||(alpha?a.name.localeCompare(b.name):a.id-b.id))
 $('total').textContent=l.length+' / 476'
 $('list').innerHTML=l.map(i=>`<article id="r${i.id}" class="${curr===i.id?'current':''}">${entry(i.id,'openCard('+i.id+')',num(i.id)+' · '+i.stage)}<button class="mark" aria-label="Adquirido · ${i.name}" aria-pressed="${!!st.got[i.id]}" title="Marcar como adquirido" onclick="toggle(${i.id})">${icon('check')}</button></article>`).join('')||'<div class="empty">Nenhum Digimon encontrado. <button onclick="clearFilters()">Limpar filtros</button></div>'
 $('progress').innerHTML=icon('book')+'<span class="hideSm">Minha coleção</span> '+count()+' / 476'
}
function filter(){drawList();$('list').scrollTop=0}
function clearFilters(){for(let k of ['search','stage','family','owned'])$(k).value='';filter()}
function sortList(){alpha=!alpha;$('order').textContent=alpha?'A–Z':'Nº';filter()}
function toggle(n){st.got[n]=!st.got[n];save();drawList();if(curr===n)hero();document.querySelectorAll('[data-owned="'+n+'"]').forEach(e=>e.textContent=st.got[n]?' · ✓ Adquirido':'')}
function backList(){document.body.classList.remove('detail');$('list').scrollTop=listPos;scrollTo(0,0)}
function openCard(n){listPos=$('list').scrollTop;trail=[];select(n)}
function navigate(n){$('panel9').close();$('partner9').close();if(n!==curr)trail.push({id:curr,tab,scroll:mobile()?scrollY:$('main').scrollTop,opened:[...document.querySelectorAll('#tree .abrir[aria-expanded=true]')].map(b=>b.dataset.path)});$('how').close();select(n)}
function previous(){
 const last=trail.pop();if(!last)return
 select(last.id);tab=last.tab;branches()
 for(const path of last.opened)document.querySelector('#tree [data-path="'+path+'"]')?.click()
 if(mobile())scrollTo(0,last.scroll);else $('main').scrollTop=last.scroll
}
function select(n){
 $('r'+curr)?.classList.remove('current');curr=n;remember(n);$('r'+n)?.classList.add('current')
 document.body.classList.add('detail')
 tab=['up','mode','down'].find(t=>D[n][t].length)||'up'
 draw();$('main').scrollTop=0;if(mobile())scrollTo(0,0)
}
let compact=true
try{compact=localStorage.getItem('dp-compact')!=='0'}catch{}
function hero(){
 let i=D[curr],n=curr
 $('hero').innerHTML=`<section class="hero"><div class="heroInfo"><em>${num(n)}　·　${i.stage.toUpperCase()}</em><h1>${i.name}</h1><small>${i.family} · ${i.attr}</small><div class="tags"><span>${i.pers}</span><span id="offlineStatus" ${instalados.has(n)?'':'hidden'}>✓ 3D offline</span>${i.extra.filter(t=>t.includes('DLC')).map(t=>'<span>'+t+'</span>').join('')}</div>
 <div class="actions"><button class="primary" onclick="planner()">${icon('route')} Como obter</button><button onclick="view3d()">${icon('cube')} Ver 3D</button><button onclick="toggle(${n})" aria-pressed="${!!st.got[n]}">${icon(st.got[n]?'check':'star')}${st.got[n]?'Adquirido':'Adquiri'}</button><button class="fav" aria-label="Favorito" title="Favorito" aria-pressed="${!!st.fav?.[n]}" onclick="favorito()">${st.fav?.[n]?'★':'☆'}</button><button onclick="comparar()" title="Comparar Digimon">Comparar</button></div></div>
 <div class="portrait ${look==='ref'&&i.art?'refHero':''}"><button onclick="photo()" aria-label="Ampliar imagem de ${i.name}"><img alt="${i.name}" src="${art(n)}"></button><button class="expand" onclick="photo()" aria-label="Ver imagens">${icon('expand')}</button></div></section>
 <details class="bio" ${compact?'':'open'} ontoggle="compact=!this.open;localStorage.setItem('dp-compact',compact?1:0)"><summary>Descrição</summary><p id="descText"></p></details>`
 $('descText').textContent=i.bio
}
function draw(){
 hero();let last=trail.at(-1)?.id;$('previous').hidden=!last;$('previous').textContent=last?'← '+D[last].name:''
 $('back').hidden=!last&&!mobile()
 $('sheetMeta').innerHTML=`<details><summary>Dados da ficha</summary><p>${D[curr].jp} · ${D[curr].family}<br>Personalidade base · ${D[curr].pers}<br>Modelo ${D[curr].model} · Perfil ${D[curr].profile}<br>${D[curr].key}</p></details>`
 branches()
}
function photo(style=look){let i=D[curr],ref=style==='ref'&&i.art
 pop('zoom',title(i.name)+`<img class="${ref?'ref':'gameImage'}" src="${art(curr,style)}" alt="${i.name}"><small>${ref?'Arte de referência · '+i.size:'Perfil de Time Stranger · 512 × 512'} px</small>${i.art?'<p><button onclick="photo(\''+(ref?'game':'ref')+'\')">'+(ref?'Ver perfil':'Ver arte alternativa')+'</button></p>':''}`)}
function view3d(){
 let i=D[curr],url='https://nuffle.me/dsts-viewer?m='+encodeURIComponent(i.slug)
 pop('viewer',`<div class="between"><h2>${i.name} · 3D</h2><a target="_blank" rel="noopener noreferrer" href="${url}">DSTS online ↗</a><button class="close" aria-label="Fechar" onclick="$('viewer').close()">${icon('x')}</button></div><iframe title="Modelo 3D de ${i.name}" src="./visor.html?n=${i.id}"></iframe>`)
}
$('viewer').onclose=()=>$('viewer').replaceChildren()
const farm={SP:'Boombox',HP:'Sauna',ATK:'Punching Bag',DEF:'Club',SPD:'Treadmill',INT:'Classroom',SPI:'Tearoom'}
function hint(k,n){
 let label=k==='Rank'?'Agent Rank':k
 let t=k==='Rank'?'Conclua missões principais e secundárias. Invista os Anomaly Points na árvore Agent Skills para aumentar o Agent Rank.':farm[k]?'Na DigiFarm, instale '+farm[k]+' A e selecione o Digimon para treinar '+k+'. Ganho de referência em 30 minutos: +'+(['HP','SP'].includes(k)?100:30)+'. Confira o efeito do treino sobre a personalidade.':k==='Talento'?'Consulte Talent na ficha depois de evoluir ou regredir. Talento e nível são atributos diferentes.':k==='Personalidade'?'Confira a personalidade atual na ficha do Digimon. Na DigiFarm, verifique os efeitos do treino sobre a personalidade antes de iniciar.':k.includes('Digi-Egg')?'Procure a oficina de Guardromon (Gold) no presente. '+(k.includes('Miracles')||k.includes('Destiny')?'Separe um Immortal Egg e confira os demais materiais.':n===183?'Separe 5 Fluid Animation Data, Wolkenapalm I e 10.000 ienes.':'Confira os materiais e o disco de habilidade pedidos na loja.'):k.includes('DLC')?'Confira o conteúdo adicional disponível na sua edição.':D[n].extra.includes(k)?'Localização ainda sem confirmação.':'Abra Agent Skills e conte as habilidades aprendidas no ramo de '+k+'. Use pontos de anomalia para desbloquear novas habilidades.'
 pop('tips',title(label)+'<p>'+t+'</p>')
}
function kind(x,y){return D[x].mode.includes(y)?'Forma':D[x].down.includes(y)?'Regressão':D[y].dna.length?'Fusão DNA':'Evolução'}
function requirements(x,y){
 let i=D[y],k=kind(x,y)
 if(k==='Regressão')return D[x].dna.length?'<small class="pending">Confira as opções de separação da fusão DNA no jogo.</small>':`<small>Já encontrou ${i.name} <b>ou</b> a personalidade atual de ${D[x].name} é</small><button onclick="hint('Personalidade',${y})">${i.pers}</button>`
 let html=k==='Forma'?'<small>Troca de forma · Confira o desbloqueio no jogo.</small>':Object.entries(i.req).map(([t,v])=>`<button onclick="hint('${t}',${y})">${t==='Rank'?'Agent Rank':['SP','HP'].includes(t)?t+' máx.':t} <b>${v}+</b></button>`).join('')
 if(k==='Fusão DNA')html+=dupla(i,x)
 return html+i.extra.map(t=>`<button onclick="hint('${t}',${y})">${t}</button>`).join('')||'<small>Sem requisito cadastrado.</small>'
}
function node(x,y,step=''){let i=D[y];return `<div class="node">${entry(y,'navigate('+y+')',step+kind(x,y)+' · '+i.stage)}<div class="req">${requirements(x,y)}</div></div>`}
let startId=0
function planner(){
 startId=0
 pop('how',title('Como obter '+D[curr].name)+`<p>Qual Digimon você já tem?</p><input type="search" id="find" placeholder="Pesquisar na lista" aria-label="Buscar Digimon" oninput="choices()"><div class="choices" id="choices"></div><details><summary>Filtros do caminho</summary><div class="filters">${[['reg','Permitir regressões'],['dna','Permitir fusões'],['dlc','Incluir DLCs e bônus']].map(([id,t])=>`<label><input id="${id}" type="checkbox" checked onchange="if(startId)pathFrom(startId)"> ${t}</label>`).join('')}</div></details><div id="steps"></div>`)
 choices()
}
function choices(){
 startId=0;$('steps').innerHTML='';let q=$('find').value.trim().toLowerCase().replace(/^#/,'')
 let l=all.filter(i=>i.id!==curr&&searchIn(i,q)).sort((a,b)=>rank(a,q)-rank(b,q)||Number(!!st.got[b.id])-Number(!!st.got[a.id]))
 $('choices').innerHTML=l.slice(0,40).map(i=>entry(i.id,'pathFrom('+i.id+')',num(i.id)+(st.got[i.id]?' · Adquirido':''))).join('')+(l.length>40?'<small>Pesquise pelo nome para ver os demais.</small>':l.length?'':'<small>Nenhum resultado.</small>')
}
function shortest(a,b,reg=true,dna=true,dlc=true){
 let q=[a],seen=new Map([[a,0]])
 for(let n of q){
 if(n===b){let r=[];while(n){r.unshift(n);n=seen.get(n)}return r}
 let i=D[n]
 for(let y of [...i.up,...i.mode,...(reg?i.down:[])]){
 if(seen.has(y)||(!dna&&(kind(n,y)==='Fusão DNA'||kind(n,y)==='Regressão'&&i.dna.length))||(!dlc&&D[y].extra.some(t=>t.includes('DLC'))))continue
 seen.set(y,n);q.push(y)
 }}
}
function pathFrom(n){
 startId=n;$('find').value=D[n].name;$('choices').innerHTML='<button class="mini" onclick="planner()">Trocar Digimon</button>'
 let p=shortest(n,curr,$('reg').checked,$('dna').checked,$('dlc').checked)
 $('steps').innerHTML=p?`<h3>${D[n].name} → ${D[curr].name}</h3><p>${p.length-1} ${p.length===2?'etapa':'etapas'}${p.some((v,j)=>j&&kind(p[j-1],v)==='Fusão DNA')?' · Prepare o segundo parceiro separadamente.':''}</p>`+p.slice(1).map((y,j)=>node(p[j],y,(j+1)+'. ')).join(''):'<p>Não há caminho com esses filtros.</p>'
 $('how').scrollTop=0
}
function settings(){
 pop('prefs',title('Minha coleção')+`<h3>${count()} de 476 adquiridos</h3><div class="flex"><button onclick="$('prefs').close();gestao()">Modelos 3D</button><button onclick="$('prefs').close();filtrarFavoritos()">★ Favoritos</button></div><progress max="476" value="${count()}"></progress><p>Marque o círculo ao lado do nome para registrar um Digimon.</p><label>Imagem principal<select id="look" onchange="look=this.value;save();hero()"><option value="game">Perfil de Time Stranger</option><option value="ref">Arte de referência</option></select></label><p>Progresso salvo neste navegador.</p><div class="actions"><button onclick="backup()">Salvar progresso</button><button onclick="$('restore').click()">Restaurar cópia</button><input hidden type="file" id="restore" accept=".json"></div>`)
 $('look').value=look
 $('restore').onchange=async e=>{
 try{let f=e.target.files[0];if(!f)return;if(f.size>2000000)throw Error()
 let o=JSON.parse(await f.text()),s=o.estado,valid=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>!['__proto__','constructor','prototype'].includes(k))
 if((s?.fav&&(!valid(s.fav)||Object.values(s.fav).some(v=>typeof v!=="boolean")))||o.digipath!==4||![s,s.v,s.got,s.c].every(valid)||!Object.values(s.v).every(valid)||!Object.values(s.c).concat(Object.values(s.got)).every(v=>typeof v==='boolean'))throw Error()
 if(confirm('Substituir o progresso deste navegador pelos dados da cópia?')){localStorage.setItem('dp03',JSON.stringify(s));location.reload()}
 }catch{alert('Não foi possível restaurar. Confira o arquivo e o espaço disponível.')}finally{e.target.value=''}}
}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({digipath:4,estado:st})],{type:'application/json'}));a.download='DigiPath-progresso.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
$('lens').innerHTML=icon('search')
for(let [id,prop] of [['stage','stage'],['family','family']]){
 let vals=[...new Set(all.map(i=>i[prop]))];if(id==='family')vals.sort((a,b)=>a.localeCompare(b,'pt-BR'))
 for(let v of vals)$(id).add(new Option(v,v))
}
for(let id of ['search','stage','family','owned'])$(id).oninput=filter
$('search').onkeydown=e=>{if(e.key==='Enter')document.querySelector('#list .entry')?.click()}
matchMedia('(max-width:760px)').onchange=()=>draw()

if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{$('notice').textContent='Cache offline indisponível.'})
