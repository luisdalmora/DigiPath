# Compilação do DigiPath para Android

Na raiz do repositório, execute `bash android/build.sh` com Node 22+, JDK 17 ou superior, zip, plataforma Android 35 e Build Tools 35. Defina as variáveis abaixo com caminhos absolutos.

- `ANDROID_JAR` aponta para platforms/android-35/android.jar.
- `BT` aponta para build-tools/35.0.0.
- `KEYSTORE` aponta para o PKCS12 privado com o alias digipath.
- `PASSFILE` aponta para o arquivo privado com a senha da chave.
- `ECJ` é opcional e aponta para o JAR do compilador Eclipse. Sem ele, a compilação usa javac.

As chaves ficam fora do repositório. Para atualizar o APK mantenha o pacote br.digipath.guia, use a mesma chave e incremente versionCode e versionName no manifesto. Atualize também o nome do APK no script, a identificação de versão, o endereço do download e a tag da release.

## Publicação do guia

A compilação na Vercel executa snapshot.mjs e gera android.json junto dos arquivos em dist. A estrutura de diretórios e o endereço de produção devem permanecer estáveis. As imagens, scripts e páginas da edição inicial ficam nos assets do APK. O índice remoto lista os hashes SHA-256 dos arquivos. Guide.java verifica os downloads e grava o índice de forma atômica após concluir o lote. Cada processo lê uma edição por vez. Os modelos GLB são carregados sob demanda e usam o cache do WebView. A origem do guia é fixa e o progresso usa a mesma chave dp03 em todas as edições.

Ao mudar as páginas do site, atualize a identificação do cache em site/sw.js e site/midia.js. Para mudar o conjunto de formatos aceitos também atualize Guide.java e o formato do índice. Em uma publicação de conteúdo compatível, o APK já instalado obtém o guia automaticamente. Não é necessário recompilar o aplicativo.
