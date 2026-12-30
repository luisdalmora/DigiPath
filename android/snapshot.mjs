import {readdir, readFile, writeFile, mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'
const offline=process.argv[2]
const out=offline || 'dist'
const files={}
const hash=b=>createHash('sha256').update(b).digest('hex')
async function add(path,b){
 files[path]=hash(b)
 if(offline){await mkdir(dirname(out+'/'+path),{recursive:true});await writeFile(out+'/'+path,b)}
}
for(const dir of ['','img/','licencas/']){
 for(const file of (await readdir('site/'+dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name,'en'))){
  if(file.isFile() && /\.(js|css|html|webp|jpg|txt)$/.test(file.name) && file.name!=='sw.js')
   await add(dir+file.name,await readFile('site/'+dir+file.name))
 }
}
await add('modelos/lista.js',Buffer.from('window.modelosLocais=[];'))
if(!files['guia.js'] || !files['index.html'] || Object.keys(files).length<1400)throw Error('Guia incompleto')
const data={format:1,version:'1.1',files}
data.id=hash(JSON.stringify(files))
await writeFile(out+'/android.json',JSON.stringify(data))
console.log(data.id,Object.keys(files).length)
