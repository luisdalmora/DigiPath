"""Instala a edição portátil usando os mesmos GLBs distribuídos pelo site."""
import hashlib, tempfile, zipfile, shutil, urllib.request, sys, time
from pathlib import Path
from baixar import root, folder, json, gravar, salvo, atualizar

def main():
    meta=json.loads((root/'modelos.json').read_text(encoding='utf8'))
    if meta['repo']!='luisdalmora/DigiPath' or meta['tag']!='modelos-09':raise ValueError('Origem desconhecida')
    ids=[i for i in range(1,477) if not salvo(i)]
    if not ids:
        print('Os 476 modelos já estão instalados.')
        return
    print(f'{len(ids)} modelos pendentes. Mantenha a conexão com a internet.')
    for start in range(1,477,20):
        chosen=[i for i in ids if start<=i<start+20]
        if not chosen:continue
        if shutil.disk_usage(folder).free<1024**3:raise OSError('Libere pelo menos 1 GB para o próximo lote.')
        name=f'modelos-{start:03}.zip'
        print('Recebendo',name,flush=True)
        url='https://github.com/luisdalmora/DigiPath/releases/download/modelos-09/'+name
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/name
            for attempt in range(3):
                try:
                    with urllib.request.urlopen(url,timeout=160) as r,path.open('wb') as stream:
                        shutil.copyfileobj(r,stream)
                    with zipfile.ZipFile(path) as pack:
                        for i in chosen:
                            key=f'{i:03}.glb'
                            if pack.getinfo(key).file_size>192*1024**2:raise ValueError('Modelo excedeu limite')
                            b=pack.read(key)
                            if hashlib.sha256(b).hexdigest()!=meta['files'][key]:raise ValueError('Arquivo diferente do catálogo')
                            gravar(i,b)
                            print(f'{i:03} instalado',flush=True)
                    atualizar()
                    break
                except Exception as e:
                    if attempt>=2:raise
                    print('Tentando novamente.',e)
                    time.sleep(4)
    print('Instalação finalizada. Abra Iniciar.bat.')
if __name__=='__main__':
    try:main()
    except (Exception,KeyboardInterrupt) as err:
        print('Interrompido.',err,'Execute outra vez para continuar.')
        sys.exit(1)
    finally:atualizar()
