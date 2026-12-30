package br.digipath.guia;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import org.json.*;
import java.io.*;
import java.util.concurrent.*;
import java.nio.charset.StandardCharsets;

public final class Main extends Activity {
 private WebView web;
 private Guide guide;
 private ValueCallback<Uri[]> picker;
 private String backup;
 private static final ExecutorService worker=Executors.newSingleThreadExecutor();
 private boolean checking;
 private long last;
 private String status="Guia offline disponível. As atualizações são automáticas.";
 private JSONObject ready;
 private void toast(String text){Toast.makeText(this,text,Toast.LENGTH_SHORT).show();}
 private void sync(String text){
  if(web==null)return;
  status=text;
  web.evaluateJavascript("window.status11 && status11("+JSONObject.quote(text)+")",null);
 }
 private void check(boolean manual){
  if(ready!=null){
   if(manual){
    guide.current=ready;ready=null;
    status="Guia atualizado. Sua coleção foi mantida.";
    web.reload();
   }
   return;
  }
  long now=SystemClock.elapsedRealtime();
  if(checking||(!manual&&last!=0&&now-last<900000))return;
  checking=true;last=now;
  sync("Verificando atualizações…");
  worker.execute(()->{
   try{
    JSONObject result=guide.update();
    runOnUiThread(()->{
     if(isDestroyed()||web==null)return;
     checking=false;
     if(result==guide.current){sync("Guia atualizado. Fichas e imagens disponíveis offline.");return;}
     ready=result;
     sync("Atualização pronta. Toque em Verificar atualização para aplicar agora ou reabra o app.");
     if(manual)check(true);else toast("Guia atualizado para a próxima abertura.");
    });
   }catch(Exception ex){
    runOnUiThread(()->{
     if(isDestroyed()||web==null)return;
     checking=false;
     sync("Não foi possível verificar agora. O guia salvo continua disponível. Tente novamente com internet.");
    });
   }
  });
 }
 private static boolean own(Uri u){return "https".equals(u.getScheme())&&"digipath-mu.vercel.app".equals(u.getAuthority());}
 private static String mime(String path){
  if(path.endsWith(".html"))return "text/html";
  if(path.endsWith(".js"))return "application/javascript";
  if(path.endsWith(".css"))return "text/css";
  if(path.endsWith(".webp"))return "image/webp";
  if(path.endsWith(".jpg"))return "image/jpeg";
  return "text/plain";
 }
 private void recovery(){
  if(web!=null){
   if(web.getParent() instanceof ViewGroup)((ViewGroup)web.getParent()).removeView(web);
   web.destroy();web=null;
  }
  LinearLayout pane=new LinearLayout(this);
  pane.setOrientation(LinearLayout.VERTICAL);
  pane.setGravity(Gravity.CENTER);
  int gap=(int)(24*getResources().getDisplayMetrics().density);
  pane.setPadding(gap,gap,gap,gap);
  TextView title=new TextView(this);
  title.setText("DigiPath");title.setTextSize(28);title.setTextColor(0xff50e8cd);
  pane.addView(title);
  TextView message=new TextView(this);
  message.setText("O Android interrompeu a exibição do guia. Tente abrir novamente. Se o problema continuar, atualize o Android System WebView e o Chrome. Evite desinstalar o DigiPath para manter sua coleção.");
  message.setTextSize(16);message.setPadding(0,gap,0,gap);pane.addView(message);
  Button retry=new Button(this);retry.setText("Reabrir guia");retry.setOnClickListener(v->recreate());pane.addView(retry);
  Button browser=new Button(this);browser.setText("Abrir site no navegador");
  browser.setOnClickListener(v->{
   try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(Guide.ROOT)));}
   catch(ActivityNotFoundException ex){toast("Navegador indisponível.");}
  });
  pane.addView(browser);setContentView(pane);
 }
 @Override protected void onCreate(Bundle saved){
  super.onCreate(saved);
  try{guide=new Guide(getApplicationContext());}
  catch(Exception err){TextView tv=new TextView(this);tv.setText("Guia indisponível. Reinstale o APK sem remover os dados.");setContentView(tv);return;}
  FrameLayout root=new FrameLayout(this);
  if(Build.VERSION.SDK_INT>=35)root.setOnApplyWindowInsetsListener((v,i)->{
   android.graphics.Insets x=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
   v.setPadding(x.left,x.top,x.right,x.bottom);return WindowInsets.CONSUMED;
  });
  try{web=new WebView(this);}catch(RuntimeException e){recovery();return;}
  root.addView(web);setContentView(root);
  web.setBackgroundColor(0xff080f1c);
  WebSettings s=web.getSettings();
  s.setUserAgentString(s.getUserAgentString()+" DigiPathAndroid/1.1");
  s.setDomStorageEnabled(true);s.setJavaScriptEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
    if(view==web)recovery();
    return true;
   }
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(own(u)){
     String path=u.getPath().substring(1);
     if(path.matches("modelos/[0-9]{3}\\.glb"))return null;
     if(path.isEmpty())path="index.html";
     try{
      String type=mime(path);
      return new WebResourceResponse(type,type.startsWith("image")?null:"UTF-8",200,"OK",
       java.util.Collections.singletonMap("Cache-Control","no-store"),guide.read(path));
     }catch(IOException ignored){}
    }
    return new WebResourceResponse("text/plain","UTF-8",404,"Local only",null,new ByteArrayInputStream(new byte[0]));
   }
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(own(u))return false;
    if(r.isForMainFrame()&&"digipath://update".equals(u.toString())){check(true);return true;}
    if("https".equals(u.getScheme())&&"nuffle.me".equals(u.getHost()))
     try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException e){toast("Instale um navegador para abrir o DSTS.");}
    return true;
   }
   @Override public void onPageFinished(WebView v,String url){sync(status);}
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> result,FileChooserParams params){
    if(picker!=null)picker.onReceiveValue(null);
    picker=result;
    try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),1);}
    catch(ActivityNotFoundException e){picker=null;result.onReceiveValue(null);toast("Seletor de arquivos indisponível.");}
    return true;
   }
   @Override public boolean onJsPrompt(WebView v,String url,String message,String value,JsPromptResult result){
    if(!own(Uri.parse(url))||!"DigiPathBackup".equals(message)||value==null||value.length()>2000000)return false;
    result.confirm("");backup=value;
    try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
     .setType("application/json").putExtra(Intent.EXTRA_TITLE,"DigiPath-progresso.json"),2);}
    catch(ActivityNotFoundException e){backup=null;toast("Não foi possível abrir o seletor de arquivos.");}
    return true;
   }
  });
  web.loadUrl(Guide.ROOT+"index.html");
 }
 @Override protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
  if(code==1&&picker!=null){
   picker.onReceiveValue(uri!=null&&"content".equals(uri.getScheme())?new Uri[]{uri}:null);picker=null;
  }
  if(code==2&&backup!=null){
   if(uri!=null&&"content".equals(uri.getScheme())){
    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
     out.write(backup.getBytes(StandardCharsets.UTF_8));out.flush();toast("Progresso salvo.");
    }catch(Exception e){toast("Não foi possível salvar a cópia.");}
   }
   backup=null;
  }
 }
 @Override protected void onResume(){super.onResume();if(web!=null){web.onResume();check(false);}}
 @Override protected void onPause(){if(web!=null)web.onPause();super.onPause();}
 @Override public void onBackPressed(){
  if(web==null){finish();return;}
  web.evaluateJavascript("window.voltar11 && voltar11()",v->{if(!"true".equals(v))finish();});
 }
 @Override protected void onDestroy(){
  if(picker!=null)picker.onReceiveValue(null);
  if(web!=null){((ViewGroup)web.getParent()).removeView(web);web.destroy();}
  super.onDestroy();
 }
}
