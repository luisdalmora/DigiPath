const chips={"HP":[["Tokyo Metropolitan Government Building: 24F South Wing","Shinjuku Underground: Promenade"],["Abyss Beach","Abyss Sanctuary"],["Heat Cosmic: Yellowflame Area","Palace Otherside: West Passage"]],"SP":[["Shinjuku Underground Waterway: North Block","Higashi-Shinjuku: Koshu-Kaido Intersection"],["Gear Forest: Shaded Woods","Marunonaka Line: Shinjuku Station"],["Heat Cosmic: Whiteflame Area","Palace Otherside: East Passage"]],"ATK":[["Factorial Area","Tokyo Metropolitan Government Building: 36F South Tower"],["Abyss Sanctuary","Higashi-Shinjuku: Koshu-Kaido Intersection"],["Palace Otherside: East Passage","Dark Crevasse"]],"DEF":[["Central Isle","Central Town: Spiral Waterway"],["Abyss Surface","Gear Forest: Floating Island Plains"],["Heat Cosmic: Redflame Area","Chill Cosmic: Crescent Moon Area"]],"INT":[["Central Isle","Central Tower: Steel Maze"],["Gear Forest: Floating Island Plains","Gear Forest: Floating Rock Islands"],["Heat Cosmic: Yellowflame Area","Chill Cosmic: New Moon Area"]],"SPI":[["Outer Dungeon 15","Marunonaka Line: Shinjuku Station"],["Abyss Depths","Abyss Sanctuary"],["Special Forces Underground Base: Research Division","Palace Otherside"]],"SPD":[["Central Tower: Steel Maze","Marunonaka Line: Shinjuku Station"],["Gear Forest: Floating Island Plains","Shinjuku: Kabukicho, Theater Square"],["Chill Cosmic: Crescent Moon Area","Dark Crevasse"]]}
const treinos={
 HP:['Sauna','vida máxima','Heart','Tree Model','Clear Sky-Blue Texture','Bonfire','Clear Sky-Blue Texture',4500],
 SP:['Boombox','pontos de habilidade máximos','Understanding','Fluid Animation Data','Iron Texture','Generator','Iron Texture',3500],
 ATK:['Punching Bag','ataque físico','Heart e Affection','Rock Model Fragment','Arched Model','Snowman','Arched Model',4500],
 DEF:['Club','defesa física','Heart e Companionship','Tree Model','Blackish Texture','Robot','Leaf Model',4000],
 INT:['Classroom','inteligência','Understanding e Companionship','Gray Texture','Mineral Texture','Bench','Mineral Texture',4500],
 SPI:['Tearoom','espírito','Understanding e Affection','Fluid Animation Data','Leaf Model','Reservoir','Blackish Texture',4000],
 SPD:['Treadmill','velocidade','Heart e Companionship','Rusty Iron Texture','Mineral Texture','Merry-Go-Round','Iron Texture',4500]
}
const decor={
 Bonfire:[[3,'Woodgrain Texture'],[1,'Liquid Model']],Generator:[[3,'Rusty Iron Texture']],Snowman:[[3,'Crystalline Structure Model'],[1,'Tree Model']],Robot:[[2,'Iron Texture'],[2,'Blackish Texture']],Bench:[[3,'Woodgrain Texture'],[1,'Cylindrical Model']],Reservoir:[[2,'Fluid Animation Data'],[2,'Clear Sky-Blue Texture']],'Merry-Go-Round':[[5,'Crystalline Structure Model']]
}
const mat={}
for(const [elemento,...nomes] of [
 ['nenhuma resistência','Gravel Dataset','Rock Model Fragment','Mineral Texture'],
 ['Fogo ou Aço','Cylindrical Model','Rusty Iron Texture','Iron Texture'],
 ['Gelo ou Água','Crystalline Structure Model','Spherical Model','Clear Sky-Blue Texture'],
 ['Eletricidade ou Trevas','Liquid Model','Fluid Animation Data','Blackish Texture'],
 ['Terra ou Luz','Brown Texture','Gray Texture','Arched Model'],
 ['Planta ou Vento','Woodgrain Texture','Tree Model','Leaf Model']
])nomes.forEach((m,i)=>mat[m]=[elemento,['qualquer estágio','Rookie ou superior','Mega ou superior'][i]])
const ovos={
 Courage:[5,'Fluid Animation Data','Wolkenapalm I','Abyss Area'],
 Friendship:[1,'Blackish Texture','Nanomachine Break I','Factorial Area'],
 Love:[5,'Spherical Model','Wind Claw I'],
 Sincerity:[5,'Tree Model','Iron Slash I','Gear Forest'],
 Knowledge:[10,'Gravel Dataset','Iron Slash I','Central Tower'],
 Reliability:[10,'Crystalline Structure Model','Tidal Stream I','Abyss Area'],
 Hope:[10,'Brown Texture','Holy Light I','Mundo Humano'],
 Light:[5,'Rusty Iron Texture','Comet Hammer I','Factorial Area'],
 Miracles:[1,'Immortal Egg','Digi-Jewel'],
 Destiny:[1,'Immortal Egg','Safety Guard'],
 'Human Spirit of Flame':[4,'Barbeque Skewer Set','Wolkenapalm I'],
 'Beast Spirit of Flame':[5,'Digimeat','Ignition Flare I'],
 'Human Spirit of Light':[3,'Fruit Tart','Saint Knuckle I'],
 'Beast Spirit of Light':[5,'DigiApple','Crush Blade I']
}
const origem={
 'Digimeat':'Compre de Mushroomon ou Bakemon em Central Town por ¥ 200 cada.',
 'DigiApple':'Compre de Mushroomon ou Bakemon em Central Town por ¥ 200 cada.',
 'Barbeque Skewer Set':'Loja de itens no distrito comercial leste de Shinjuku (East Shopping District). Cada conjunto custa ¥ 900.',
 'Fruit Tart':'Loja de itens no distrito comercial leste de Shinjuku (East Shopping District). Cada torta custa ¥ 1.200.',
 'Immortal Egg':'Procure durante Incoming Conflict, antes do confronto com Vulcanusmon. Outras opções são as recompensas de An Odd Letter, Minervamon’s Decision e Royal Knights, Assemble! Reserve dois ovos se quiser fabricar Miracles e Destiny.',
 'Digi-Jewel':'Examine pontos de coleta em Central Tower. É um achado raro. Há também tesouros no Tokyo Metropolitan Government Building, 36F North Tower (Alternate Dimension), e em Shinjuku Underground Reservoir (Anti-ParadoX). Essas duas áreas dependem de DLC.',
 'Safety Guard':'Leve Garbagemon ao nível 2 ou Crowmon ao 20. Retire Safety Guard das habilidades equipadas para liberar o disco e confira o inventário. Também é aprendido por DarkSuperStarmon e Enbarrmon no nível 30.'
}
const moeda=v=>'¥ '+v.toLocaleString('pt-BR')
function bloco(t,body){return '<section><h3>'+t+'</h3>'+body+'</section>'}
function passos(...linhas){return '<ol>'+linhas.map(t=>'<li>'+t+'</li>').join('')+'</ol>'}
function listaMateriais(list){
 return list.map(([q,m,lugar])=>{
  let s=origem[m]
  if(mat[m]){
   const [el,min]=mat[m]
   s=(lugar?'Procure em pontos de coleta em '+lugar+'. ':'')+'Na DigiFarm, deixe um Digimon de '+min+(el==='nenhuma resistência'?' sem resistência elemental':' com resistência ou imunidade a '+el)+'. Recolha os materiais no menu da fazenda a cada 60 min.'
  }else if(decor[m])s='Monte a decoração com Zudomon por ¥ 500.'+listaMateriais(decor[m])
  else if(m.includes('Attachment II'))s='Compre de Dinohyumon em Central Town ou Rebellion Village por '+moeda(treinos[m.split(' ')[0]][7])+'.'
  else if(/Boost$|Capsule/.test(m))s='Compre de Vademon em Central Town quando disponível. '+(m.endsWith('Boost')?'O Boost custa ¥ 700 e entra na receita. Seu efeito em combate é temporário.':'Cada cápsula custa '+moeda({'HP Capsule I':300,'SP Capsule I':400,'HP Capsule III':3300,'SP Capsule III':6700}[m])+'.')
  else if(!s)s='Compre o disco no bar do In-Between Theater. Confira o estoque conforme avança na história e retire o disco se estiver equipado.'+(m==='Iron Slash I'?' Custa ¥ 1.500. Separe dois para fabricar Sincerity e Knowledge.':'')
  return '<div class="ingred"><strong>'+q+' × '+m+'</strong><div>'+s+'</div></div>'
 }).join('')
}
function treino(k){
 const [nome,desc,tend,a,b,c,d]=treinos[k],v=k==='HP'||k==='SP',g=v?[100,300,500]:[30,100,150],ganhos=v?[50,150,300]:[30,50,100]
 const receitas=[[[v?10:5,k+(v?' Capsule I':' Boost')],[3,a],[1,b]],[[1,c],[3,d]],[[5,k+(v?' Capsule III':' Boost')],[1,k+' Attachment II']]]
 return bloco('Como aumentar '+desc,passos('No In-Between Theater, abra a DigiFarm e transfira o Digimon que vai evoluir.','Instale <b>'+nome+'</b>, selecione o Digimon e inicie o treino. Deixe completar o ciclo e retire o Digimon para conferir o resultado.','Volte à tela de evolução e confira '+(v?'o máximo de '+k+', mesmo se a barra estiver vazia':k)+'. Se ainda faltar, repita o treino ou use um chip.'))+
 bloco('Treino e fabricação','<p>Procure <b>Zudomon</b> em Central Town ou Rebellion Village. Abra uma opção para ver a receita e a origem de cada material.</p>'+receitas.map((r,j)=>'<details><summary>'+nome+' '+['A','B','C'][j]+' <b>+'+g[j]+' · '+(30*(j+1))+' min</b></summary><p>'+moeda((j+1)*5000)+' pela fabricação. '+(j===1?'Use também 1 × '+nome+' A. ':'')+(j===2?'Preserva a personalidade.':'Pode deslocar a personalidade para '+tend+'.')+'</p>'+listaMateriais(r)+'</details>').join(''))+
 bloco('Alternativa rápida · chips','<p>Use um chip no Digimon para aumentar o valor acumulado. Procure estes tesouros nas áreas indicadas.</p>'+chips[k].map((loc,j)=>'<div class="ingred"><strong>'+k+' Augment Chip '+['I','II','III'][j]+' · +'+ganhos[j]+'</strong><div>'+loc.join(' ou ')+'</div></div>').join(''))+
 bloco('Como manter parte do ganho','<p>Ao evoluir ou regredir, 10% do ganho por nível e treino pode passar ao valor acumulado em azul. O vínculo limita quantas vezes isso acontece. Para aumentar o vínculo, batalhe, converse ou ofereça comida na DigiFarm.</p>')
}
const grupos={Coragem:'Valor',Amizade:'Amicability',Amor:'Philanthropy',Sabedoria:'Wisdom'}
const tipos=[['Adoring','Devoted','Zealous','Brave'],['Tolerant','Overprotective','Reckless','Daring'],['Enlightened','Sly','Opportunistic','Friendly'],['Astute','Strategic','Sociable','Compassionate']]
function personalidade(p){
 if(p==='Dedicada')p='Devoted'
 const y=tipos.findIndex(t=>t.includes(p)),x=tipos[y].indexOf(p)
 return bloco('Como chegar a '+p,'<p>Localize o ponto atual no gráfico de personalidade. O quadro destacado é o alvo. Use as direções abaixo conforme a posição atual.</p><div class="mapaP">'+tipos.flat().map(t=>'<span class="'+(p===t?'alvo':'')+'">'+t+'</span>').join('')+'</div>'+
 passos('Para chegar ao lado de <b>'+(x<2?'Understanding':'Heart')+'</b>, use '+(x<2?'Boombox':'Sauna')+' A ou B.','Se precisar mover também para <b>'+(y<2?'Affection':'Companionship')+'</b>, treine com '+(y<2?(x<2?'Tearoom':'Punching Bag'):(x<2?'Classroom':'Treadmill'))+' A ou B.','Confira o ponto após cada ciclo. Pare quando a ficha indicar '+p+'. Use equipamentos C para treinar sem mudar de personalidade.')+'<p>Os equipamentos são fabricados com Zudomon em Central Town. As habilidades Farm Adaptation podem mudar a direção do avanço.</p>')
}
function hint(k,n,x){
 const i=D[n],val=i.req[k],item=ovos[k.replace('Digi-Egg of ','')];let t='',titulo=k
 if(treinos[k])t=treino(k)
 else if(k==='Rank'){
  titulo='Agent Rank'
  const pontos=[0,0,10,160,460,960,1710,2710,3960,5460,8610]
  t=bloco('Meta de investimento','<p>Para o rank '+val+', o total gasto em Agent Skills deve chegar a <b>'+pontos[val].toLocaleString('pt-BR')+' pontos de anomalia</b>.</p>'+passos('Conclua missões da história e secundárias que concedem Anomaly Points.','Abra Agent Skills, escolha uma habilidade ligada a um nó já liberado e confirme a compra. Pontos guardados não elevam o rank.','Acompanhe o rank no menu de agente. Se faltarem missões disponíveis, avance a história.'))
 }else if(grupos[k]){
  titulo='Bonds of '+grupos[k]
  t=bloco('Desbloqueie '+val+' habilidades',passos('Ganhe pontos de anomalia em missões principais e secundárias.','Entre em Agent Skills → '+titulo+'. Compre os nós conectados, começando pelos que liberam mais caminhos.','Conte as habilidades aprendidas apenas neste ramo. A meta é de habilidades, e cada uma pode custar vários pontos.'))+'<p>Se houver mais de um ramo nos requisitos, complete cada meta separadamente.</p>'
 }else if(k==='Talento')t=bloco('Aumente o limite de nível',passos('Confira Talent na ficha. Ele determina até que nível o Digimon pode crescer.','Use esse Digimon em batalhas, acerte fraquezas, dê o golpe final e tente vencer sem sofrer dano. O treino na fazenda também ajuda.','Evolua quando possível. O talento é preservado na regressão. Repita o ciclo e confira o limite até chegar a '+val+'.'))
 else if(item){
  let [q,m,d,z]=item
  t=bloco('Onde fabricar',passos('Avance na história da Factorial Area até liberar a oficina de Vulcanusmon em <b>Factorial Core</b>.','Se o ferreiro não estiver disponível, procure Guardromon (Gold) em <b>Factorial Town</b>.','Escolha '+k+' e pague <b>¥ 10.000</b> além dos materiais. Depois, volte ao menu de evolução. O item fabricado é reutilizável.'))+bloco('O que levar e onde encontrar',listaMateriais([[q,m,z],[d==='Digi-Jewel'?3:1,d]]))
 }else if(k==='Omni Sword'||k==='Omni Blade'){
  titulo='Omni Blade'
  t=bloco('Recompensa da arena',passos('Entre no Paradise Colosseum e inicie a missão The Greatest OMNI Carnival.','Vença os desafios anteriores da lista até liberar Imperialdramon: Paladin Mode. Se a lista parar, avance na história e retorne à arena.','Derrote Imperialdramon PM. Ele é do atributo Vacina e vulnerável a Trevas. Priorize Digimon do atributo Dados com golpes desse elemento.','Com a Omni Blade no inventário, abra a evolução de Imperialdramon FM e confira os demais requisitos.'))
 }else if(k==='Personalidade')t=bloco('Escolha uma das duas condições','<p>Encontre '+i.name+' durante a aventura ou ajuste a personalidade atual de '+D[x].name+' para a personalidade base do alvo.</p>')+personalidade(i.pers)
 else if(k==='DNA')t=bloco('Antes da fusão','<p>Reúna os dois parceiros e confira a personalidade atual de cada um. Marcar a espécie como adquirida não substitui essa verificação. Abra a fusão permanente na tela de Digivolution.</p>')+i.dna.map(([j,p])=>'<h3>'+D[j].name+'</h3>'+personalidade(p)).join('')
 else if(k==='Forma')t=bloco('Troca de forma','<p>Abra a ficha de '+D[x].name+' e procure '+i.name+' nas opções de Mode Change. Confira os itens e conteúdos adicionais indicados nesta ligação. Se a opção estiver bloqueada, confira a condição exibida no jogo.</p>')
 else if(k==='Separação')t=bloco('Regressão de uma fusão','<p>Abra De-Digivolution em '+D[x].name+' e confira os parceiros indicados antes de confirmar. Para refazer a fusão, confira as duas personalidades.</p>')+D[x].dna.map(([j,p])=>'<p>'+D[j].name+' · '+p+'</p>').join('')
 else if(k.startsWith('DLC')){
  titulo=['','Alternate Dimension','GAKU-RAN','Anti-ParadoX'][Number(k.slice(-1))]
  t=bloco('Additional Digimon & Episode Pack '+k.slice(-1),passos('Confira se o pacote '+titulo+' está instalado para sua edição.','Procure a missão A New World Truth no In-Between Theater. Use o elevador depois da recepção e procure a Door of Truth.','Confira se a rota de '+i.name+' aparece no menu de evolução e cumpra as condições da ficha.'))
 }else if(k.includes('pré-venda'))t=bloco('Linha de Agumon (Black) e Gabumon (Black)','<p>Confira se sua edição inclui o Pre-Order Bonus Pack e se ele está instalado. Resgate o conteúdo de bônus e procure Agumon (Black) ou Gabumon (Black). Use Como obter para acompanhar as evoluções a partir deles.</p>')
 else t='<p>Método ainda sem confirmação.</p>'
 pop('tips',title(titulo+(val!==undefined?' · '+val+'+':''))+'<div class="guia10"><div class="destino">'+avatar(n)+'<b>'+i.name+'</b></div>'+t+'</div>')
}
