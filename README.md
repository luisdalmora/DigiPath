# DigiPath 1.0

Abra um requisito na árvore ou na rota para consultar treinos, receitas e locais de obtenção. Os nomes de itens em inglês facilitam a busca nos menus do jogo. Veja as [referências](referencias.md).

Em Ver 3D, pesquise outro Digimon, explore evoluções e regressões ou escolha Ver ficha para voltar ao catálogo. O visor usa os mesmos pacotes de modelos da 0.9. Se você já instalou os modelos no Windows, preserve a pasta site/modelos ao atualizar.

Guia de fãs em português para Digimon Story Time Stranger. Escolha um Digimon e abra os ramos da árvore com o botão +. Clique no retrato para trocar de ficha ou em um requisito para consultar a orientação. Como obter calcula a menor sequência de transformações para o Digimon escolhido. As fusões permitem consultar a preparação do parceiro em uma janela separada.

## Recursos

- Catálogo de 476 fichas com imagens, descrições resumidas, pesquisa, filtros, favoritos, histórico e comparação.
- Evoluções, regressões e formas com requisitos somente para consulta.
- Minha coleção salva o progresso neste navegador e permite baixar ou restaurar um JSON compatível com a 0.8. Exporte antes de trocar de pasta, navegador ou endereço.
- Ver 3D inicializa o visor WebGL 2 sob demanda. Os controles incluem rotação, zoom, animações disponíveis no modelo, pausa, quadro e velocidade.
- No site, abra Minha coleção → Modelos 3D para gerenciar o cache e salvar a galeria. Os arquivos 3D são armazenados quando abertos ou salvos, se houver espaço. O navegador pode remover dados do cache.

## Uso local no Windows

Extraia o projeto e abra Iniciar.bat. Para reaproveitar modelos numerados do DigiPath, rode Importar-3D.bat e arraste a pasta modelos da versão anterior. O utilitário usa Python 3.9 ou posterior, verifica os arquivos e pula os já instalados. Atualizar-lista.bat refaz o índice ao alterar a pasta manualmente. Baixar-3D.bat continua disponível para a coleção local.

## Créditos

Guia independente e não oficial. Digimon e o material do jogo pertencem aos respectivos titulares. O motor de exibição é adaptado do [DSTS Viewer](https://nuffle.me/dsts-viewer) de Nuffle. Consulte site/licencas para os avisos de licença do software. A licença do código não abrange personagens, marcas, ilustrações ou modelos.

## Modelos e publicação

Para instalar os 476 modelos da distribuição na edição portátil, rode Instalar-todos-3D.bat. O download é dividido em lotes e confere o SHA-256 de cada GLB antes de criar o arquivo local. Pode ocupar vários gigabytes. Para interromper, pressione Ctrl+C. Execute o arquivo de novo para retomar. Se já possui a coleção da 0.8, prefira Importar-3D.bat para não baixar de novo.

O site hospedado mantém o catálogo, o estilo, as miniaturas, os retratos e o motor 3D em arquivos separados. Os pacotes de modelos ficam na seção Releases. O comando de compilação é `node build.mjs` com Node 22 ou superior e unzip. Ele prepara a pasta dist, confere os 476 arquivos e interrompe a publicação se algum divergir. A edição web usa os GLBs individualmente e a edição local pode abrir diretamente pelo navegador com os arquivos JS numerados. Use `?d=430` no endereço da página para abrir uma ficha específica.

Dados em português são adaptações resumidas dos perfis. Uma marca de adquirido não garante que o Digimon atenda aos requisitos. Os valores servem para consulta. O histórico fica neste navegador e os favoritos acompanham o backup do progresso.
