"""DigiPath 0.9. Biblioteca pessoal de modelos de referência, Python 3.9+."""
import base64,json,os,re,shutil,struct,sys,time,urllib.request,urllib.error,zipfile
from pathlib import Path
root=Path(__file__).resolve().parent
folder=root/'site'/'modelos'
folder.mkdir(exist_ok=True)
catalog={i['n']:i for i in json.loads((root/'catalogo.json').read_text(encoding='utf8'))}
def validar(b):
    if len(b)<24 or struct.unpack_from('<4sII',b)!=(b'glTF',2,len(b)):raise ValueError('GLB incompleto')
    size,tag=struct.unpack_from('<I4s',b,12)
    if tag!=b'JSON' or not 0<size<32*1024*1024:raise ValueError('Metadados inválidos')
    meta=json.loads(b[20:20+size])
    if not meta.get('meshes') or any(x.get('uri') for k in ('buffers','images') for x in meta.get(k,[])):raise ValueError('Modelo sem malha ou com dependências externas')
def inicio(n):return ('window.dpModel(%d,"'%n).encode()
def salvo(n):
    path=folder/f'{n:03}.js'
    if not path.exists():return False
    try:
        raw=path.read_bytes();head=inicio(n)
        if not raw.startswith(head) or not raw.endswith(b'");'):return False
        validar(base64.b64decode(raw[len(head):-3],validate=True))
        return True
    except (ValueError,OSError,struct.error):return False
def gravar(n,blob):
    validar(blob)
    dest=folder/f'{n:03}.js'
    tmp=dest.with_suffix('.part')
    with tmp.open('wb') as out:
        out.write(inicio(n))
        for pos in range(0,len(blob),3*2**18):
            out.write(base64.b64encode(blob[pos:pos+3*2**18]))
        out.write(b'");')
    os.replace(tmp,dest)
def obter(n):
    if salvo(n):return 'já salvo'
    if shutil.disk_usage(folder).free<500*1024**2:raise OSError('Menos de 500 MB livres')
    slug=catalog[n]['slug']
    if not re.fullmatch('[a-zA-Z0-9_-]+',slug):raise ValueError('Identificador inesperado')
    source=f'https://cdn.nuffle.me/v3/dsts-opt/digimon/{slug}/{slug}.glb'
    for tent in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(source,headers={'User-Agent':'DigiPath-Offline/0.9 (personal reference viewer)','Accept':'model/gltf-binary, application/octet-stream'}),timeout=100) as f:
                if f.geturl().split('/')[2]!='cdn.nuffle.me':raise ValueError('Servidor diferente do esperado')
                blob=f.read(192*1024**2+1)
            if len(blob)>192*1024**2:raise ValueError('Modelo maior que 192 MiB')
            gravar(n,blob);time.sleep(.6)
            return f'{len(blob)/1048576:.1f} MiB'
        except urllib.error.HTTPError as e:
            if e.code in (403,404,429) or tent==2:raise
        except (TimeoutError,urllib.error.URLError):
            if tent==2:raise
        time.sleep(3+4*tent)
def selecionar(text):
    text=text.lower().strip()
    if text=='todos':return sorted(catalog)
    selected=[]
    for t in text.split(','):
        t=t.strip().lstrip('#')
        if t.isdecimal():selected.append(int(t))
        elif re.fullmatch('[0-9]+-[0-9]+',t):
            a,b=map(int,t.split('-'))
            if not 1<=a<=b<=476:raise ValueError('Intervalo inválido')
            selected.extend(range(a,b+1))
        else:
            ids=[k for k,v in catalog.items() if t in (v['slug'],v['nome'].lower())]
            if len(ids)!=1:raise ValueError('Use o número da ficha para '+t)
            selected+=ids
    if not selected or not all(n in catalog for n in selected):raise ValueError('Escolha números de 1 a 476')
    return list(dict.fromkeys(selected))
def atualizar():
    arquivos=[int(f.stem) for f in folder.glob('[0-9][0-9][0-9].js') if int(f.stem) in catalog]
    tmp=folder/'lista.part'
    tmp.write_text('window.modelosLocais='+json.dumps(sorted(arquivos))+';window.pesosLocais='+json.dumps({n:(folder/f'{n:03}.js').stat().st_size for n in arquivos})+';',encoding='utf8')
    tmp.replace(folder/'lista.js')
def main():
    print('DigiPath 0.9 | Modelos locais do DSTS Viewer')
    print('Exemplos: 229 ou Agumon ou 1-30,117 ou TODOS')
    print('O catálogo inteiro pode ocupar vários GB. Ctrl+C interrompe. Rode de novo para continuar.')
    print('Espaço livre: %.1f GB'%(shutil.disk_usage(folder).free/10**9))
    arg=' '.join(sys.argv[1:]) or input('Quais modelos baixar? ')
    ids=selecionar(arg)
    falhas=[]
    for pos,n in enumerate(ids,1):
        print(f'[{pos}/{len(ids)}] {n:03} {catalog[n]["nome"]}',end=' · ',flush=True)
        try:print(obter(n),flush=True);atualizar()
        except Exception as e:
            falhas.append(f'{n}: {e}');print('Falha:',e,flush=True)
            if getattr(e,'code',None) in (403,429) or 'livres' in str(e) or len(falhas)>=10:
                print('Coleta interrompida. Reexecute depois para continuar.');break
    if falhas:(root/'falhas-modelos.txt').write_text('\n'.join(falhas),encoding='utf8')
    print('Abra ou recarregue site/index.html. Consulte os avisos acima.')
if __name__=='__main__':
    try:main()
    except KeyboardInterrupt:print('Pausado. Modelos concluídos preservados.')
    except Exception as e:print('Falha:',e);sys.exit(1)
