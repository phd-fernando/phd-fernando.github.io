"""Pack the current web edition into one HTML file. Python 3, standard library only."""
import json,base64,gzip,re,sys,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(p):return (root/p).read_text(encoding='utf8')
def enc(b):return base64.b64encode(b).decode()
v='vendor/three-0.160.0/'
mods={}
for name,path in [('three','build/three.module.min.js'),('fflate','examples/jsm/libs/fflate.module.js'),('buf-utils','examples/jsm/utils/BufferGeometryUtils.js'),('three/addons/loaders/GLTFLoader.js','examples/jsm/loaders/GLTFLoader.js'),('three/addons/loaders/EXRLoader.js','examples/jsm/loaders/EXRLoader.js')]:
 code=read(v+path).replace('../libs/fflate.module.js','fflate').replace('../utils/BufferGeometryUtils.js','buf-utils')
 mods[name]='data:text/javascript;base64,'+enc(code.encode())
html=read('index.html')
html=html[:html.index('<link rel="stylesheet"')]+'<style>'+read('css/app.css')+'</style>\n<script type="importmap">'+json.dumps({'imports':mods})+'</script>\n'+html[html.index('</head>'):]
html=html[:html.index('<script type="module" src=')].replace('href="CREDITS.html"','id="offlineCredits" href="#"').replace('Check your internet connection or reload the page.','Reload in a current WebGL-enabled browser.')
credits=read('CREDITS.html').replace('<p><a href="./">← Back to the walkthrough</a></p>','').replace('href="'+v+'LICENSE"','href="#three-license"').replace('</main>','<pre id="three-license" style="white-space:pre-wrap">'+read(v+'LICENSE')+'</pre></main>')
manifest=json.loads(read('js/asset-manifest.js').split('export default ')[1].strip().rstrip(';'))
for key,d in manifest.items():
 data=(root/d['path']).read_bytes()
 assert len(data)==d['bytes'],key
 packed=gzip.compress(data,compresslevel=6,mtime=0)
 d['compressed']=len(packed)<len(data)*.98
 html+='<script type="application/octet-stream" id="packed_'+key+'">'+enc(packed if d['compressed'] else data)+'</script>\n'
pre=read('js/preload.js')
pre=pre[pre.index('export async'):].replace('export async','async').replace('Downloading 3D models and textures','Unpacking 3D models and textures')
pre=pre[:pre.index(' await Promise.all')]+"""
 for(const [key,f] of entries){
  const el=document.getElementById('packed_'+key);
  const raw=atob(el.textContent);el.remove();
  const bytes=new Uint8Array(raw.length);
  for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
  let blob=new Blob([bytes]);
  if(f.compressed)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
  if(blob.size!==f.bytes)throw Error('Incomplete asset '+key);
  if(f.json)json[key.slice(4)]=JSON.parse(await blob.text());
  else url[key]=URL.createObjectURL(blob);
  received+=f.bytes;
  if(performance.now()-lastPaint>65){paint(true);await new Promise(r=>requestAnimationFrame(r));}
 }
"""+pre[pre.index(' paint(true);'):]
js=read('js/main.js')
js=js[:js.index('import {preloadAssets}')]+"""
document.querySelector('#offlineCredits').href=URL.createObjectURL(new Blob([%s],{type:'text/html;charset=utf-8'}));
const MANIFEST=%s;
%s
const {url:ASSET,json:GEO}=await preloadAssets(MANIFEST).catch(e=>{
 document.getElementById('loadingStatus').classList.add('error');
 document.getElementById('loadStage').textContent='Could not unpack the walkthrough. Open the complete file in a current browser.';
 throw e;
});
"""%(json.dumps(credits),json.dumps(manifest),pre)+js[js.index("document.querySelector('#settingsToggle')"):]
html+='<script type="module">'+js.replace('</script','<\\/script')+'</script></body></html>'
out=Path(sys.argv[1]);out.write_text(html,encoding='utf8');print(len(manifest),out.stat().st_size)
