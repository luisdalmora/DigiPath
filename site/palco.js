const mon=D[n],num3=id=>String(id).padStart(3,'0')
function mudar(id){if(D[id])location.replace('./visor.html?n='+id)}
function grupo(t,arr){
 if(!arr.length)return ''
 return '<details open><summary>'+t+' · '+arr.length+'</summary><div class="linha3">'+arr.map(id=>'<button onclick="mudar('+id+')" title="'+D[id].name+'"><img src="'+(id===476?D[id].portrait:D[id].img)+'" alt="">'+D[id].name+'</button>').join('')+'</div></details>'
}
if(mon){
 document.title=mon.name+' · DigiPath 3D'
 parent.postMessage({ficha:n},'*')
 $('nome').innerHTML='<div><h1 style="font-size:'+Math.min(7,95/mon.name.length)+'cqw">'+mon.name+'</h1><b lang="ja">'+mon.jp+'</b></div><div><span>Catálogo</span><strong>'+num3(n)+'</strong></div>'
 $('info').innerHTML='<div class="atrib"><div>Atributo<b>'+mon.attr+'</b></div><div>Tipo<b>'+mon.family+'</b></div></div>'+grupo('Evoluções',mon.up)+grupo('Regressões',mon.down)+grupo('Formas',mon.mode)+'<details open><summary>Descrição</summary><p id="bio"></p></details>'
 $('bio').textContent=mon.bio
 $('prev3').onclick=()=>mudar(n===1?476:n-1)
 $('next3').onclick=()=>mudar(n===476?1:n+1)
 $('aleatorio').onclick=()=>mudar((n-1+1+Math.floor(Math.random()*475))%476+1)
 $('ficha3').onclick=()=>parent===window?location.assign('./index.html?d='+n):parent.postMessage({ficha:n,abrir:true},'*')
 $('busca3').placeholder='#'+num3(n)+'  '+mon.name
 $('busca3').oninput=()=>{
  const q=$('busca3').value.trim().toLowerCase().replace(/^#/,'')
  const results=Object.values(D).filter(i=>i.name.toLowerCase().includes(q)||num3(i.id).includes(q)).sort((a,b)=>Number(b.id===Number(q)||b.name.toLowerCase()===q)-Number(a.id===Number(q)||a.name.toLowerCase()===q))
  $('result').innerHTML=results.slice(0,12).map(i=>'<button type="button" onclick="mudar('+i.id+')">#'+num3(i.id)+' · '+i.name+'</button>').join('')||'Sem resultados'
  $('result').hidden=!q
 }
 $('busca').onsubmit=e=>{e.preventDefault();$('result').querySelector('button')?.click()}
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#busca'))$('result').hidden=true})
 $('busca3').onfocus=()=>$('busca3').oninput()
}
