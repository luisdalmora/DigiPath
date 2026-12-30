"""Importa somente dados GLB autocontidos do DigiPath. Não executa o JS de origem."""
from baixar import base64, catalog, inicio, gravar, salvo, atualizar, Path, sys
def main():
    origem=Path((sys.argv[1] if len(sys.argv)>1 else input('Arraste a pasta modelos da versão anterior e pressione Enter: ')).strip().strip('"'))
    if (origem/'site'/'modelos').is_dir():origem=origem/'site'
    if (origem/'modelos').is_dir():origem=origem/'modelos'
    if not origem.is_dir():raise ValueError('Pasta não encontrada')
    ok=skip=bad=0
    for p in sorted(origem.glob('[0-9][0-9][0-9].js')):
        n=int(p.stem)
        if n not in catalog:continue
        try:
            if salvo(n):skip+=1;continue
            if p.stat().st_size>256*1024**2:raise ValueError('Acima de 256 MB')
            raw=p.read_bytes().strip()
            prefix=inicio(n)
            if not raw.startswith(prefix) or not raw.endswith(b'");'):raise ValueError('Formato ou número incorreto')
            gravar(n,base64.b64decode(raw[len(prefix):-3],validate=True))
            print(p.name,'importado')
            ok+=1
        except Exception as e:
            print(p.name,'ignorado',e);bad+=1
    atualizar()
    print(f'{ok} importados, {skip} já instalados, {bad} com erro.')
    if not ok+skip+bad:print('Não encontrei arquivos como 001.js. Descompacte a pasta antes de importar.')
if __name__=='__main__':
    try:main()
    except KeyboardInterrupt:print('Cancelado. Modelos concluídos preservados.')
    except Exception as e:print('Erro:',e);sys.exit(1)
