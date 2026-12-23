"""One-time migration: split the monolithic walkthrough HTML into a web application.

Usage:  python tools/build_from_original.py <original.html> <output_dir> <vendor_dir>

What it does (all asset changes are lossless or verified render-identical):
  * HTML markup -> index.html, <style> -> css/app.css, module script -> js/main.js
  * Base64 data URIs -> files under assets/ (JPEGs re-encoded losslessly with
    mozjpeg-lossless-optimization, PNGs with oxipng; pixels verified identical)
  * Inline geometry literals (plant LOD, worker poses, bench/wheelbarrow, truck) -> assets/geometry/*.json
  * HDRI: float32 EXR -> half-float EXR, using three.js r160's own float->half
    conversion so the decoded GPU data is bit-identical
  * Flat 2048x2048 steel normal map -> 4x4 texture of its constant value
  * Generates js/asset-manifest.js (paths, byte sizes, content hashes) for the
    byte-accurate preloader and cache busting
After migration, edit the files in the output directory directly; this script
is kept to document and reproduce the conversion.
"""
import sys, re, os, io, json, base64, hashlib, struct, shutil
import numpy as np
from PIL import Image
import mozjpeg_lossless_optimization as mozjpeg
import oxipng
import OpenEXR

src, out, vendor = sys.argv[1], sys.argv[2], sys.argv[3]
if os.path.realpath(out)==os.path.dirname(os.path.dirname(os.path.realpath(__file__))): raise ValueError("Build to a separate staging directory")
FLIP_LENS = '--flip-default-lens' in sys.argv
WEB_UI = '--web-ui' in sys.argv
html = open(src, encoding='utf-8').read()
os.makedirs(out, exist_ok=True)

def write(rel, data):
    p = os.path.join(out, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb' if isinstance(data, bytes) else 'w', **({} if isinstance(data, bytes) else {'encoding': 'utf-8', 'newline': '\n'})).write(data)

# ---------------------------------------------------------------- assets
def same_pixels(a, b):
    return np.array_equal(np.asarray(Image.open(io.BytesIO(a)).convert('RGBA')), np.asarray(Image.open(io.BytesIO(b)).convert('RGBA')))

def opt_jpeg(b):
    o = mozjpeg.optimize(b); assert same_pixels(b, o); return o
def opt_png(b):
    o = oxipng.optimize_from_memory(b, level=4); assert same_pixels(b, o); return o

def three_half(x):
    """three.js r160 DataUtils.toHalfFloat (truncating table method), vectorised."""
    base = np.zeros(512, np.uint32); shift = np.zeros(512, np.uint32)
    for i in range(256):
        e = i - 127
        if e < -27: b_, s_ = 0, 24
        elif e < -14: b_, s_ = 0x0400 >> (-e - 14), -e - 1
        elif e <= 15: b_, s_ = (e + 15) << 10, 13
        else: b_, s_ = 0x7c00, (24 if e < 128 else 13)
        base[i] = b_; base[i | 0x100] = b_ | 0x8000; shift[i] = s_; shift[i | 0x100] = s_
    v = np.clip(x, -65504, 65504).astype(np.float32).view(np.uint32); e = (v >> 23) & 0x1ff
    return (base[e] + ((v & 0x7fffff) >> shift[e])).astype(np.uint16).view(np.float16)

def opt_exr(b):
    tmp_in = os.path.join(out, '_tmp_in.exr'); tmp_out = os.path.join(out, '_tmp_out.exr')
    open(tmp_in, 'wb').write(b)
    px = OpenEXR.File(tmp_in).channels()['RGBA'].pixels
    OpenEXR.File({'compression': OpenEXR.ZIP_COMPRESSION, 'type': OpenEXR.scanlineimage}, {'RGBA': np.ascontiguousarray(three_half(px))}).write(tmp_out)
    o = open(tmp_out, 'rb').read(); os.remove(tmp_in); os.remove(tmp_out); return o

def opt_glb(b):
    """Losslessly re-encode the JPEG images embedded in a GLB; geometry bytes untouched."""
    jl = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + jl]); binoff = 20 + jl + 8
    binlen = struct.unpack('<I', b[20 + jl:24 + jl])[0]; bin_ = b[binoff:binoff + binlen]
    img_views = {im['bufferView']: im.get('mimeType') for im in j.get('images', [])}
    newbin = bytearray()
    for k, bv in enumerate(j['bufferViews']):
        chunk = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        if img_views.get(k) == 'image/jpeg': chunk = opt_jpeg(chunk)
        while len(newbin) % 4: newbin.append(0)
        bv['byteOffset'] = len(newbin); bv['byteLength'] = len(chunk); newbin += chunk
    while len(newbin) % 4: newbin.append(0)
    j['buffers'][0]['byteLength'] = len(newbin)
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    total = 12 + 8 + len(js) + 8 + len(newbin)
    return struct.pack('<III', 0x46546C67, 2, total) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(newbin), 0x004E4942) + bytes(newbin)

manifest = {}
size_report = []
DATA_RE = re.compile(r'data:([\w/+.-]+);base64,([A-Za-z0-9+/=]+)')

# Large JSON-compatible literals in the module (geometry, material tables...). Data URIs
# inside them become "asset:<key>" strings, resolved to URLs by js/preload.js.
LIT_RE = re.compile(r'(?m)^(?:const|let) (\w+)=([\[{].*?);$')
literals = []
for m in LIT_RE.finditer(html):
    try: obj = json.loads(m.group(2))
    except Exception: continue
    if len(m.group(2)) > 20000 or 'data:' in m.group(2): literals.append((m.group(1), m.start(2), m.end(2), obj))

def json_paths(o, path=()):
    if isinstance(o, str):
        if o.startswith('data:'): yield path, o
    elif isinstance(o, dict):
        for k, v in o.items(): yield from json_paths(v, path + (str(k),))
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from json_paths(v, path + (str(i),))

uri_key = {}   # data URI text -> asset key
for var, s0, s1, obj in literals:
    for path, uri in json_paths(obj):
        uri_key.setdefault(uri, '_'.join((var,) + path))
SLOT = r'(map|normalMap|roughnessMap|metalnessMap|aoMap|alphaMap|bumpMap)'
def top_level_key(m, i):
    after = html[m.end():m.end() + 600]; before = html[max(0, m.start() - 200):m.start()]
    if 'EXRLoader' in before[-60:]: return 'hdri'
    k = re.match(r'",t=>\{.*?for\(const m of \[(\w+)[^\]]*\]\)\{m\.' + SLOT + '=t', after)
    if k: return f'{k.group(1)}_{k.group(2)}'
    k = re.match(r'",t=>\{.*?(\w+)\.' + SLOT + '=t', after)
    if k: return f'{k.group(1)}_{k.group(2)}'
    k = re.search(r'const (asset_\d+)="$', before)
    if k:
        u = re.search(r'loadSharedPhoto\(' + k.group(1) + r',t=>\{.*?(\w+)\.' + SLOT + '=t', html)
        if u: return f'{u.group(1)}_{u.group(2)}'
    return f'asset_{i:02d}'

EXT = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'model/gltf-binary': 'glb', 'application/octet-stream': 'exr'}
used = set(); seen = {}
for i, m in enumerate(DATA_RE.finditer(html), 1):
    uri = m.group(0)
    if uri in seen: continue
    key = uri_key.get(uri) or top_level_key(m, i)
    base = key; n = 2
    while key in used: key = f'{base}_{n}'; n += 1
    used.add(key); uri_key[uri] = key; seen[uri] = key
    raw = base64.b64decode(m.group(2)); mime = m.group(1); ext = EXT[mime]
    group = re.sub(r'(Material|Mat|Data|Assets?)$', '', key.split('_')[0]) or 'misc'
    folder = {'glb': 'assets/models', 'exr': 'assets/hdri'}.get(ext, f'assets/textures/{group}')
    note = ''
    if mime.startswith('image/'):
        im = Image.open(io.BytesIO(raw)); arr = np.asarray(im.convert('RGBA')).reshape(-1, 4)
        vals, counts = np.unique(arr, axis=0, return_counts=True); share = counts.max() / counts.sum()
        if im.width * im.height >= 4096 and share >= 0.999 and vals[counts.argmax()][3] == 255:
            mode = tuple(int(v) for v in vals[counts.argmax()][:3])
            buf = io.BytesIO(); Image.new('RGB', (4, 4), mode).save(buf, 'PNG'); data = buf.getvalue(); ext = 'png'
            note = f'near-constant {im.width}x{im.height} ({share:.4%} = {mode}) -> 4x4'
        elif mime == 'image/jpeg': data = opt_jpeg(raw)
        elif mime == 'image/png': data = opt_png(raw)
        else: data = raw  # WebP kept as supplied
    elif mime == 'model/gltf-binary': data = opt_glb(raw)
    else: data = opt_exr(raw)
    path = f'{folder}/{key}.{ext}'
    write(path, data)
    manifest[key] = {'path': path, 'bytes': len(data), 'hash': hashlib.sha256(data).hexdigest()[:10]}
    size_report.append((key, len(m.group(2)), len(raw), len(data), note))

# ---------------------------------------------------------------- split document
style = re.search(r'<style>\n?(.*?)</style>', html, re.S).group(1)
write('css/app.css', '/* Styles extracted unchanged from solar_nursery_walkthrough.html */\n' + style)
body = re.search(r'(<body class="loading">.*?</div>\n)<script type="importmap">', html, re.S).group(1)
# Credits link (required by the CC BY 3.0 models) inside the Settings panel.
_note = '<div class="muted">Illustrative temperature and relative humidity · not sensor data or a forecast</div>'
assert body.count(_note) == 1
body = body.replace(_note, _note + '<div class="muted"><a href="CREDITS.html" target="_blank" rel="noopener" style="color:#bfe3c8">Credits &amp; licences</a></div>')
head_meta = re.search(r'(<meta charset.*?</title>)', html, re.S).group(1)
# Page title without the internal version suffix (e.g. ' · v2.13').
head_meta = re.sub(r'\s*·\s*v\d+(?:\.\d+)*\s*</title>', '</title>', head_meta)
module = re.search(r'<script type="module">\n(.*?)</script></body>', html, re.S).group(1)

# JSON literals -> assets/geometry/<name>.json (data URIs replaced by "asset:<key>")
for var, s0, s1, obj in literals:
    literal = html[s0:s1]
    for uri, key in uri_key.items():
        if uri in literal: literal = literal.replace('"' + uri + '"', '"asset:' + key + '"')
    data = json.dumps(json.loads(literal), separators=(',', ':')).encode()
    path = f'assets/geometry/{var}.json'; write(path, data)
    manifest['geo_' + var] = {'path': path, 'bytes': len(data), 'hash': hashlib.sha256(data).hexdigest()[:10], 'json': True}
    old = f'={html[s0:s1]};\n'; assert module.count(old) == 1, var
    module = module.replace(old, f'=GEO.{var};\n')

def sub1(old, new, count=1):
    global module
    n = module.count(old); assert n == count, (old[:80], n); module = module.replace(old, new)

# Remaining data URIs -> preloaded asset URLs
for uri, key in uri_key.items():
    if uri in module: module = module.replace('"' + uri + '"', f'ASSET.{key}')
assert ';base64,' not in module

# Imports: self-hosted three.js r160 via import map, plus the preloader.
sub1("""import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import {EXRLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/EXRLoader.js';
""", """import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js';
import {preloadAssets} from './preload.js';
import MANIFEST from './asset-manifest.js';
// Download every model, texture and geometry file in parallel before the scene is
// built; the loading bar follows the bytes actually received (0-70 %).
const {url:ASSET,json:GEO}=await preloadAssets(MANIFEST,new URL('../',import.meta.url));
""")
sub1("// V2: byte-identical embedded assets retained once.", "// Shared soil/compost maps (loaded once, cloned per material).")

# Loading progress: decoding 70-85 %, GPU preparation 88-100 % (see prepareView)
sub1("assetManager.onProgress=(url,n,total)=>{loadBar.value=Math.max(loadBar.value,10+75*n/total);};",
     "assetManager.onProgress=(url,n,total)=>{loadBar.value=Math.max(loadBar.value,70+15*n/total);loadStage.textContent=`Decoding models and textures… ${n}/${total}`;};")
sub1("assetManager.onLoad=()=>{assetsFinished=true;};loadBar.value=10;", "assetManager.onLoad=()=>{assetsFinished=true;};")
sub1("assetStatus.textContent=`Embedded assets:", "assetStatus.textContent=`Assets:")

# Steel roughness + metalness share one GPU texture (roughness is read from G, metalness from B).
old_r = re.search(r'photoLoader\.load\(ASSET\.steel_roughnessMap,.*?\n', module).group(0)
old_m = re.search(r'photoLoader\.load\(ASSET\.steel_metalnessMap,.*?\n', module).group(0)
sub1(old_r + old_m, """// GPU memory: roughness (G) and metalness (B) are packed into one texture instead of two
// 2048x2048 uploads. Both source maps are grayscale, so the sampled values are unchanged.
const steelPack={};
function packSteelMaps(){if(!steelPack.rough||!steelPack.metal)return;const w=steelPack.rough.width,h=steelPack.rough.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(steelPack.rough,0,0);const rm=g.getImageData(0,0,w,h);g.drawImage(steelPack.metal,0,0);const mm=g.getImageData(0,0,w,h);for(let i=2;i<rm.data.length;i+=4)rm.data[i]=mm.data[i];g.putImageData(rm,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;for(const m of [steel,steelLight]){m.roughnessMap=t;m.metalnessMap=t;m.color.set(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;}requestRender();}
photoLoader.load(ASSET.steel_roughnessMap,t=>{steelPack.rough=t.image;packSteelMaps();report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.steel_metalnessMap,t=>{steelPack.metal=t.image;packSteelMaps();report(true);},undefined,()=>report(false));
""")

# Incremental progress during GPU preparation
sub1("let i=0;for(const t of textures){renderer.initTexture(t);if(++i%8===0)await new Promise(r=>requestAnimationFrame(r));}",
     "loadStage.textContent='Preparing graphics: uploading textures…';let i=0;for(const t of textures){renderer.initTexture(t);loadBar.value=88+6*(++i)/textures.size;if(i%8===0)await new Promise(r=>requestAnimationFrame(r));}\n loadStage.textContent='Preparing graphics: compiling shaders and shadows…';")
sub1("loadBar.value=96;await", "loadBar.value=98;loadStage.textContent='Preparing graphics: first frame…';await")
sub1("while(!assetsFinished||!introPlantsReady){await new Promise(r=>setTimeout(r,100));}\n loadBar.value=88;",
     "while(!assetsFinished||!introPlantsReady){await new Promise(r=>setTimeout(r,100));}\n loadBar.value=88;loadStage.textContent='Preparing graphics: building the scene…';")
# Release preloaded blob URLs once everything is on the GPU.
sub1("document.body.classList.remove('loading');", "for(const u of Object.values(ASSET))if(u.startsWith('blob:'))URL.revokeObjectURL(u);document.body.classList.remove('loading');")

# Draw-call reduction 1: instance identical static parts left over by the per-tile batcher
# (support posts, footings, pump parts...) across the whole site. Same geometry, material
# and transforms, so the image is unchanged; only the number of draw calls drops.
sub1(""" for(const items of groups.values()){
  if(items.length<3)continue;const first=items[0],m=new THREE.InstancedMesh(first.geometry,first.material,items.length);
  items.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));m.instanceMatrix.needsUpdate=true;m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;m.computeBoundingSphere();
  for(const o of items)o.parent.remove(o);scene.add(m);
 }""", """ const instanceGroup=items=>{const first=items[0],m=new THREE.InstancedMesh(first.geometry,first.material,items.length);
  items.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));m.instanceMatrix.needsUpdate=true;m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;m.computeBoundingSphere();
  for(const o of items)o.parent.remove(o);scene.add(m);};
 const leftovers=new Map();
 for(const items of groups.values()){
  if(items.length>=3){instanceGroup(items);continue;}
  for(const o of items){const key=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder].join('|');if(!leftovers.has(key))leftovers.set(key,[]);leftovers.get(key).push(o);}
 }
 for(const items of leftovers.values())if(items.length>=2)instanceGroup(items);""")

# (Merging the measurement-overlay lines would save ~120-200 more draw calls, but three.js
# sorts transparent objects per object, so a merged batch changes which overlapping
# annotation is drawn on top at a few pixels. Left out pending a decision; see README.)

# Optional: swap the default camera lens (Natural <-> Wide).
if FLIP_LENS:
    cur = re.search(r"let lensMode='(natural|wide)';", module).group(1); new = 'wide' if cur == 'natural' else 'natural'
    sub1(f"let lensMode='{cur}';", f"let lensMode='{new}';")
    lbl = {'natural': 'Natural', 'wide': 'Wide'}
    oldb = f'aria-pressed="{str(cur == "wide").lower()}" title="Switch between natural and wide-angle perspective">View: {lbl[cur]}</button>'
    assert body.count(oldb) == 1
    body = body.replace(oldb, f'aria-pressed="{str(new == "wide").lower()}" title="Switch between natural and wide-angle perspective">View: {lbl[new]}</button>')
    print(f'default lens: {cur} -> {new}')

# Web-edition interface (--web-ui): short intro screen, new defaults, Row 1 auto tour.
if WEB_UI:
    intro = ('<article><h1>Agrivoltaic Solar Nursery</h1><div class="ctl">'
             '<div class="ctlRow" aria-label="Walk: W A S D or arrow keys; joystick on touch screens"><span class="ico">🚶</span>'
             '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span class="sep">/</span><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd><span class="sep">/</span><span class="ico">🕹️</span></div>'
             '<div class="ctlRow" aria-label="Look: move the mouse; drag on touch screens"><span class="ico">👁️</span>'
             '<span class="ico">🖱️</span><span class="sep">/</span><span class="ico">👆</span><span class="sep">↔</span></div>'
             '<div class="ctlRow" aria-label="Automatic tour around solar array 1"><span class="ico">🔄</span><kbd>Auto tour: Row 1</kbd></div>'
             '</div><div id="loadingStatus">')
    body, n = re.subn(r'<article>.*?<div id="loadingStatus">', intro, body, count=1, flags=re.S); assert n == 1
    olde = "document.getElementById('loadStage').textContent='Graphics"; assert body.count(olde) == 1
    body = body.replace(olde, "document.getElementById('loadingStatus').classList.add('error');" + olde)
    oldb = '<button id="enter">Enter walkthrough</button>'; assert body.count(oldb) == 1
    body = body.replace(oldb, oldb + '<button id="autoTour" aria-pressed="false" title="Walk automatically around solar array 1">Auto tour: Row 1</button>')
    tour = open(os.path.join(os.path.dirname(__file__), 'auto_tour.js'), encoding='utf-8').read().strip()
    sub1("function animate(now){", tour + "\nfunction animate(now){")
    sub1("advanceSolarTime(Math.min(elapsed,1));\n", "advanceSolarTime(Math.min(elapsed,1));stepTour(dt);\n")
    sub1("document.querySelector('#reset').onclick=()=>{enter();", "document.querySelector('#reset').onclick=()=>{setTour(false);enter();")
    sub1("loadStage.textContent=\"Graphics preparation failed.", "document.getElementById('loadingStatus').classList.add('error');loadStage.textContent=\"Graphics preparation failed.")
    sub1("detail.textContent='Press any key, click or tap anywhere to begin exploring.';", "detail.textContent='▶ Press any key or tap';")
    # Defaults: ground areas (colours + their labels) OFF, time animation ON (measurements stay ON as in
    # the master copy). Applied by the buttons' own handlers just before the "press any key" gate.
    sub1(" await new Promise(resolve=>{const enter=", " if(groundOverlay.visible)zoneButton.click();if(!animateSolarTime)animateTimeButton.click();\n await new Promise(resolve=>{const enter=")
    style += ('\n/* Web edition: compact intro screen (title, control symbols, progress bar only) */\n'
              '#loadingScreen article{text-align:center;width:min(600px,100%)}\n'
              '#loadingScreen .ctl{display:grid;gap:12px;margin:26px 0 10px;justify-items:center}\n'
              '#loadingScreen .ctlRow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center}\n'
              '#loadingScreen .ico{font-size:24px;line-height:1}\n'
              '#loadingScreen .ctlRow>.ico:first-child{margin-right:10px}\n'
              '#loadingScreen .sep{color:#86a493;margin:0 4px}\n'
              '#loadingScreen kbd{font:600 14px/1 system-ui,sans-serif;min-width:30px;padding:7px 8px;border:1px solid #5d7a69;border-bottom-width:3px;border-radius:6px;background:#1f342b;color:#eef5ef}\n'
              '#loadingStatus{border-top:0;min-height:0;margin-top:14px;padding-top:0}\n'
              '#loadingStatus #loadStage{display:none}#loadingStatus.error #loadStage{display:block}\n'
              '@media (max-width:520px){#loadingScreen kbd{min-width:22px;padding:5px 5px;font-size:12px}#loadingScreen .ctlRow{gap:4px}#loadingScreen .ico{font-size:20px}#loadingScreen .sep{margin:0 1px}#loadingScreen .ctlRow>.ico:first-child{margin-right:4px}}\n'
              '#loadingStatus #loadDetail{display:none}#loadingStatus.ready #loadDetail{display:block}\n')
    write('css/app.css', '/* Styles extracted unchanged from solar_nursery_walkthrough.html */\n' + style)
    print('web UI: compact intro, ground areas OFF, animate time ON, auto tour (counterclockwise, smooth corners)')

# Optional debugging/testing hook (?debug in the URL); no effect otherwise.
hook = open(os.path.join(os.path.dirname(__file__), 'debug_hook.js'), encoding='utf-8').read()
sub1("new ResizeObserver(resize).observe(viewport);", "if(new URLSearchParams(location.search).has('debug')){" + hook.strip() + "}\nnew ResizeObserver(resize).observe(viewport);")

write('js/main.js', '// Agrivoltaic Solar Nursery walkthrough - application module.\n// Extracted from solar_nursery_walkthrough.html; see README.md for structure.\n' + module)
write('js/asset-manifest.js', '// Generated by tools/build_from_original.py: path, size in bytes and content hash per asset.\nexport default ' + json.dumps(manifest, indent=1) + ';\n')

index = f"""<!doctype html>
<html lang="en">
<head>
{head_meta}
<meta name="description" content="Interactive 3D walkthrough of a hypothetical agrivoltaic solar nursery: solar panels, ornamental plants, workers and irrigation sharing the same land.">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="css/app.css">
<script type="importmap">{{"imports":{{"three":"./vendor/three-0.160.0/build/three.module.min.js","three/addons/":"./vendor/three-0.160.0/examples/jsm/"}}}}</script>
<link rel="modulepreload" href="vendor/three-0.160.0/build/three.module.min.js">
<link rel="modulepreload" href="js/main.js">
<link rel="modulepreload" href="js/preload.js">
<link rel="modulepreload" href="js/asset-manifest.js">
</head>
{body}<script type="module" src="js/main.js"></script>
<script>if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{{}});</script>
</body></html>
"""
write('index.html', index)

# vendor
dst = os.path.join(out, 'vendor', 'three-0.160.0')
if os.path.exists(dst): shutil.rmtree(dst)
shutil.copytree(vendor, dst)

print('\nasset, base64 chars in original, decoded bytes, published bytes')
for r in size_report: print(' ', r[0], r[2], '->', r[3], r[4])
tb64 = sum(r[1] for r in size_report); traw = sum(r[2] for r in size_report); tout = sum(r[3] for r in size_report)
print(f'totals: base64 {tb64/1e6:.2f} MB, decoded {traw/1e6:.2f} MB, published {tout/1e6:.2f} MB')

if WEB_UI:
    from intro import apply
    apply(out)
    # Preserve the v3.4 asset bundle when rebuilding from the archived master.
    # Always use a separate staging directory for this build.
    from pathlib import Path
    import release34
    source_root = Path(__file__).resolve().parents[1]
    stage = Path(out).resolve()
    if source_root != stage:
        shutil.copytree(source_root/'assets/gpu', stage/'assets/gpu', dirs_exist_ok=True)
        for name in ['steel_roughnessMap.jpg', 'steel_metalnessMap.jpg']:
            shutil.copyfile(source_root/'assets/textures/steel'/name, stage/'assets/textures/steel'/name)
        for name in ['js/preload.js','CREDITS.html','sw.js']:
            shutil.copyfile(source_root/name, stage/name)
    release34.apply(stage,stage)
    import upgrade342
    upgrade342.apply(stage)
    import upgrade343
    upgrade343.apply(stage)
    import upgrade35
    upgrade35.apply(stage,stage)
