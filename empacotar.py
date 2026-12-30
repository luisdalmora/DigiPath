"""Prepara arquivos de distribuição do site a partir dos modelos numerados."""
from pathlib import Path
import sys, json, hashlib, zipfile, base64
from baixar import inicio, validar
def pacotes(source,repo):
 out=Path('pacotes');out.mkdir(exist_ok=True)
 data={'repo':repo,'tag':'modelos-09','packs':[],'files':{}}
 weights={}
 for start in range(1,477,20):
  name=f'modelos-{start:03}.zip'
  with zipfile.ZipFile(out/name,'w',compression=zipfile.ZIP_STORED) as z:
   for i in range(start,min(477,start+20)):
    filename=f'{i:03}.glb';f=source/filename
    if f.is_file():b=f.read_bytes()
    else:
     a=f.with_suffix('.js').read_bytes().strip()
     if not a.startswith(inicio(i)) or not a.endswith(b'");'):raise ValueError(i)
     b=base64.b64decode(a[len(inicio(i)):-3],validate=True)
    validar(b);weights[i]=len(b)
    z.writestr(zipfile.ZipInfo(filename),b)
    data['files'][filename]=hashlib.sha256(b).hexdigest()
  data['packs'].append(name)
 Path('modelos.json').write_text(json.dumps(data,indent=2))
 Path('site/pesos.js').write_text('window.pesos='+json.dumps(weights))
if __name__=='__main__':pacotes(Path(sys.argv[1]) if len(sys.argv)>1 else Path('site/modelos'),sys.argv[2] if len(sys.argv)>2 else '')
