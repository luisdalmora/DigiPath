import {mkdir,readFile,writeFile,cp,rm,stat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {createWriteStream} from 'node:fs'
import {pipeline} from 'node:stream/promises'
import {execFileSync} from 'node:child_process'
const manifest=JSON.parse(await readFile('modelos.json','utf8'))
const repo=process.env.DIGIPATH_REPO || manifest.repo
const models=Object.entries(manifest.files)
if(models.length!==476)throw Error('Catálogo 3D incompleto')
await rm('dist',{recursive:true,force:true})
await cp('site','dist',{recursive:true,filter:f=>!f.endsWith('/modelos')})
await mkdir('dist/modelos',{recursive:true})
await writeFile('dist/modelos/lista.js','window.modelosLocais=[];')
await mkdir('pacotes',{recursive:true})
async function install(file){
 const dest='pacotes/'+file
 for(let i=0;i<3;i++){
  try{
   if(!await stat(dest).catch(()=>false)){
    if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw Error('Defina DIGIPATH_REPO')
    const res=await fetch('https://github.com/'+repo+'/releases/download/'+manifest.tag+'/'+file,{signal:AbortSignal.timeout(240000)})
    if(!res.ok)throw Error('HTTP '+res.status)
    await pipeline(res.body,createWriteStream(dest))
   }
   const names=execFileSync('unzip',['-Z1',dest],{encoding:'utf8'}).trim().split('\n')
   if(!names.every(n=>/^\d{3}\.glb$/.test(n)&&manifest.files[n]))throw Error('Pacote inválido')
   execFileSync('unzip',['-oq',dest,'-d','dist/modelos'])
   console.log('OK',file)
   return
  }catch(e){
   if(i===2||!repo)throw e
   await rm(dest,{force:true})
   await new Promise(r=>setTimeout(r,2000*(i+1)))
  }
 }
}
const queue=[...manifest.packs]
await Promise.all(Array.from({length:3},async()=>{while(queue.length)await install(queue.shift())}))
for(const [file,hash] of models){
 const b=await readFile('dist/modelos/'+file)
 if(createHash('sha256').update(b).digest('hex')!==hash)throw Error('Falha ao conferir '+file)
}
console.log('476 modelos verificados.')
await import('./android/snapshot.mjs')
