// Parallel, byte-accurate asset preloader.
// Every file listed in asset-manifest.js is fetched at once; the loading bar
// advances with the bytes actually received (0-70 % of the bar). Binary assets
// become blob: URLs handed to the three.js loaders; JSON geometry is parsed.
// URLs carry ?v=<content hash> so browsers and the service worker can cache
// them indefinitely and still pick up a replaced file immediately.
export async function preloadAssets(manifest,base){
 const bar=document.getElementById('loadBar'),stage=document.getElementById('loadStage');
 const entries=Object.entries(manifest),total=entries.reduce((a,[,f])=>a+f.bytes,0);
 let received=0,lastPaint=0;
 const paint=(force)=>{const now=performance.now();if(!force&&now-lastPaint<80)return;lastPaint=now;
  bar.value=Math.max(bar.value,70*Math.min(1,received/total));
  stage.textContent=`Downloading 3D models and textures… ${(received/1048576).toFixed(1)} of ${(total/1048576).toFixed(1)} MB`;};
 const url={},json={};
 await Promise.all(entries.map(async([key,f])=>{
  const href=new URL(f.path+'?v='+f.hash,base).href;let got=0;
  try{
   const res=await fetch(href);if(!res.ok)throw new Error(res.status+' '+res.statusText);
   const reader=res.body.getReader(),chunks=[];
   for(;;){const {done,value}=await reader.read();if(done)break;chunks.push(value);got+=value.length;received+=value.length;paint();}
   // Compressed transfers report decompressed bytes; keep the total consistent.
   received+=f.bytes-got;
   const blob=new Blob(chunks);
   if(f.json)json[key.replace(/^geo_/,'')]=JSON.parse(await blob.text());else url[key]=URL.createObjectURL(blob);
  }catch(e){
   received+=f.bytes-got;console.warn('Asset preload failed; the loader will retry directly:',f.path,e);
   if(f.json){stage.textContent='A required geometry file could not be downloaded. Check your connection and reload.';throw e;}
   url[key]=href;
  }
  paint();
 }));
 paint(true);
 // Asset references inside JSON data ("asset:<key>") become the downloaded file's URL.
 const resolve=o=>{if(typeof o==='string')return o.startsWith('asset:')?(url[o.slice(6)]??o):o;
  if(o&&typeof o==='object')for(const k of Object.keys(o))o[k]=resolve(o[k]);return o;};
 for(const k of Object.keys(json))resolve(json[k]);
 return {url,json};
}
