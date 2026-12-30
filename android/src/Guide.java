package br.digipath.guia;

import android.content.Context;
import android.util.AtomicFile;
import org.json.*;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;
import java.nio.charset.StandardCharsets;

final class Guide {
 static final String ROOT="https://digipath-mu.vercel.app/";
 private final Context ctx;
 private final File objects;
 private final AtomicFile index;
 private final JSONObject built;
 volatile JSONObject current;
 private static JSONObject parse(InputStream in) throws Exception {
  try(InputStream src=in; ByteArrayOutputStream out=new ByteArrayOutputStream()){
   copy(src,out,600000);
   JSONObject data=new JSONObject(out.toString("UTF-8")), files=data.getJSONObject("files");
   if(data.getInt("format")!=1 || !data.getString("id").matches("[0-9a-f]{64}") ||
      files.length()>5000 || !files.has("index.html") || !files.has("app.js") || !files.has("catalogo.js"))
    throw new IOException();
   for(Iterator<String> it=files.keys();it.hasNext();){
    String s=it.next();
    if(!s.matches("(?:img/|licencas/|modelos/)?[a-zA-Z0-9_.-]+\\.(?:js|css|html|txt|jpg|webp)") ||
     !files.getString(s).matches("[a-f0-9]{64}"))throw new IOException();
   }
   return data;
  }
 }
 Guide(Context context) throws Exception {
  ctx=context;
  objects=new File(ctx.getFilesDir(),"guide");
  objects.mkdirs();
  index=new AtomicFile(new File(ctx.getFilesDir(),"active.json"));
  built=parse(ctx.getAssets().open("android.json"));
  current=built;
  try{
   JSONObject stored=parse(index.openRead());
   if(stored.optString("base").equals(built.optString("id"))&&available(stored))current=stored;
  }catch(Exception ignored){}
 }
 private boolean bundled(String path,String sha){return sha.equals(built.optJSONObject("files").optString(path));}
 private boolean available(JSONObject data){
  JSONObject f=data.optJSONObject("files");
  for(Iterator<String> it=f.keys();it.hasNext();){
   String name=it.next(),sha=f.optString(name);
   if(!bundled(name,sha)&&!new File(objects,sha).isFile())return false;
  }
  return true;
 }
 InputStream read(String path)throws IOException{
  String sha=current.optJSONObject("files").optString(path);
  if(sha.isEmpty())throw new FileNotFoundException();
  return bundled(path,sha)?ctx.getAssets().open(path):new FileInputStream(new File(objects,sha));
 }
 private static long copy(InputStream in,OutputStream out,long limit)throws IOException{
  byte[] buf=new byte[32768];long total=0;
  for(int n;(n=in.read(buf))!=-1;){
   if((total+=n)>limit)throw new IOException();
   out.write(buf,0,n);
  }
  return total;
 }
 private static InputStream get(String path)throws IOException{
  HttpURLConnection c=(HttpURLConnection)new URL(ROOT+path).openConnection();
  c.setInstanceFollowRedirects(false);c.setUseCaches(false);c.setRequestProperty("Cache-Control","no-cache");
  c.setConnectTimeout(9000);c.setReadTimeout(16000);
  if(c.getResponseCode()!=200){c.disconnect();throw new IOException();}
  return c.getInputStream();
 }
 JSONObject update() throws Exception {
  JSONObject data=parse(get("android.json"));
  JSONObject files=data.getJSONObject("files");
  Set<String> keep=new HashSet<>();
  for(JSONObject obj:new JSONObject[]{files,current.getJSONObject("files")}){
   for(Iterator<String> i=obj.keys();i.hasNext();)keep.add(obj.getString(i.next()));
  }
  File[] existing=objects.listFiles();
  if(existing!=null)for(File f:existing)if(!keep.contains(f.getName()))f.delete();
  if(data.getString("id").equals(current.getString("id"))&&available(current))return current;
  long total=0;
  for(Iterator<String> it=files.keys();it.hasNext();){
   String path=it.next(),sha=files.getString(path);
   File file=new File(objects,sha);
   if(bundled(path,sha)||file.isFile())continue;
   File tmp=new File(objects,"incoming");
   MessageDigest digest=MessageDigest.getInstance("SHA-256");
   try(InputStream in=new java.security.DigestInputStream(get(path),digest);FileOutputStream out=new FileOutputStream(tmp)){
    total+=copy(in,out,12000000);
    out.getFD().sync();
   }
   String hash=String.format(Locale.ROOT,"%064x",new java.math.BigInteger(1,digest.digest()));
   if(total>120000000 || !sha.equals(hash)||!tmp.renameTo(file))throw new IOException();
  }
  data.put("base",built.getString("id"));
  FileOutputStream out=index.startWrite();
  try{out.write(data.toString().getBytes(StandardCharsets.UTF_8));index.finishWrite(out);}
  catch(Exception ex){index.failWrite(out);throw ex;}
  return data;
 }
}
