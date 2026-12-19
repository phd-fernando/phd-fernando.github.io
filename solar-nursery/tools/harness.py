"""Browser test harness for the solar nursery walkthrough.

Usage: python harness.py <site_dir> <page_relpath> <out_dir> [--mobile]
Serves <site_dir> over HTTP, opens <page_relpath> in Chrome via Playwright,
seeds Math.random, instruments WebGL, measures loading and runs functional checks.
The page must expose window.__dbg (see instrument_original.py / ?debug in main.js).
"""
import sys, os, json, time, threading, functools, hashlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

site, page_rel, out = sys.argv[1], sys.argv[2], sys.argv[3]
MOBILE = '--mobile' in sys.argv
MBPS = next((float(a.split('=')[1]) for a in sys.argv if a.startswith('--mbps=')), 0)
QUICK = '--quick' in sys.argv
os.makedirs(out, exist_ok=True)

BUCKET = {'t': time.time(), 'lock': threading.Lock()}
def throttle(n):
    # Global token bucket shared by all connections: emulates one link of MBPS megabits/s.
    if not MBPS: return
    with BUCKET['lock']:
        start = max(BUCKET['t'], time.time()); BUCKET['t'] = start + n * 8 / (MBPS * 1e6)
        wait = BUCKET['t'] - time.time()
    if wait > 0: time.sleep(wait)
class Throttled:
    def __init__(self, f): self.f = f
    def write(self, b):
        for i in range(0, len(b), 65536): throttle(len(b[i:i+65536])); self.f.write(b[i:i+65536])
    def __getattr__(self, k): return getattr(self.f, k)
class H(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def copyfile(self, src, dst): super().copyfile(src, Throttled(dst))
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=site))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/{page_rel}'

INIT = r"""
(()=>{const mk=seed=>{let s=seed;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}};
const app=mk(12345),uuid=mk(999);Math.random=function(){const st=new Error().stack||'';return /three\.module/.test(st.split('\n').slice(2,3).join())?uuid():app();};
const st=window.__gl={draws:0,frames:0,tex:new Map(),texBytes:0,maxTexBytes:0,progress:[]};
const bpp=(f,t)=>{return 4};
for(const C of [WebGL2RenderingContext,WebGLRenderingContext]){const P=C.prototype;
 for(const fn of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=P[fn];if(o)P[fn]=function(){st.draws++;return o.apply(this,arguments)}}
 const bound=new WeakMap();
 const ob=P.bindTexture;P.bindTexture=function(t,x){this.__bt=this.__bt||{};this.__bt[t]=x;return ob.apply(this,arguments)};
 const ts=P.texStorage2D;if(ts)P.texStorage2D=function(t,l,f,w,h){const x=this.__bt&&this.__bt[t];let b=0,ww=w,hh=h;for(let i=0;i<l;i++){b+=ww*hh*4;ww=Math.max(1,ww>>1);hh=Math.max(1,hh>>1)}if(t===this.TEXTURE_CUBE_MAP)b*=6;if(x){st.texBytes-=st.tex.get(x)||0;st.tex.set(x,b);st.texBytes+=b;st.maxTexBytes=Math.max(st.maxTexBytes,st.texBytes)}return ts.apply(this,arguments)};
 const ti=P.texImage2D;P.texImage2D=function(t,l){const x=this.__bt&&this.__bt[t===this.TEXTURE_2D?t:this.TEXTURE_CUBE_MAP];let w,h;if(arguments.length>=8){w=arguments[3];h=arguments[4]}else{const src=arguments[5];w=src&&(src.width||src.videoWidth);h=src&&(src.height||src.videoHeight)}
  if(x&&w&&h&&l===0&&t===this.TEXTURE_2D){const b=Math.round(w*h*4*1.333);st.texBytes-=st.tex.get(x)||0;st.tex.set(x,b);st.texBytes+=b;st.maxTexBytes=Math.max(st.maxTexBytes,st.texBytes)}return ti.apply(this,arguments)};
 const dt=P.deleteTexture;P.deleteTexture=function(x){st.texBytes-=st.tex.get(x)||0;st.tex.delete(x);return dt.apply(this,arguments)};
}
const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(cb){return raf.call(window,t=>{st.frames++;cb(t)})};
const t0=performance.now();const iv=setInterval(()=>{const b=document.getElementById('loadBar');if(b){st.progress.push([Math.round(performance.now()-t0),+b.value]);}if(document.getElementById('loadingStatus')?.classList.contains('ready')){st.readyAt=performance.now()-t0;clearInterval(iv)}},100);
})();
"""

R = {'url': url, 'mobile': MOBILE, 'console': [], 'pageerrors': [], 'requests': {}, 'checks': {}}
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True,
                          args=['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-unsafe-swiftshader','--disable-gpu-vsync','--disable-frame-rate-limit'])
    if MOBILE:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True,
                            user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    else:
        ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    ctx.add_init_script(INIT)
    pg = ctx.new_page()
    pg.on('console', lambda m: R['console'].append([m.type, m.text[:300]]))
    pg.on('pageerror', lambda e: R['pageerrors'].append(str(e)[:400]))
    def onresp(r):
        try: n = len(r.body())
        except Exception: n = -1
        R['requests'][r.url[-90:]] = n
    pg.on('response', onresp)
    t0 = time.time()
    pg.goto(url, wait_until='commit', timeout=120000)
    pg.wait_for_selector('#loadingStatus.ready', timeout=300000)
    R['wall_ready_s'] = round(time.time() - t0, 2)
    R['gpu'] = pg.evaluate("""()=>{const c=document.createElement('canvas').getContext('webgl2');const e=c.getExtension('WEBGL_debug_renderer_info');return e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'}""")
    R['load'] = pg.evaluate("()=>({readyAt:__gl.readyAt,progress:__gl.progress,stage:document.getElementById('loadStage').textContent,detail:document.getElementById('loadDetail').textContent,appInert:document.getElementById('app').inert})")
    R['transfer_bytes'] = sum(v for v in R['requests'].values() if v > 0)
    if QUICK:
        b.close(); srv.shutdown(); print(json.dumps({'wall_ready_s':R['wall_ready_s'],'readyAt':R['load']['readyAt'],'progress':R['load']['progress'][::5]})); sys.exit()
    pg.screenshot(path=f'{out}/00_loading_ready.png')
    # Start: tap/click or key
    if MOBILE: pg.tap('#loadingScreen')
    else: pg.keyboard.press('KeyX')
    pg.wait_for_function('document.getElementById("loadingScreen").hidden', timeout=10000)
    pg.wait_for_timeout(800)
    D = 'window.__dbg'
    R['checks']['app_visible'] = pg.evaluate("!document.body.classList.contains('loading') && !document.getElementById('app').inert")
    pg.screenshot(path=f'{out}/01_start.png')

    def frame_stats(seconds=3):
        pg.evaluate("()=>{__gl.draws=0;__gl.frames=0;__gl.t=performance.now();__dbg.requestRender()}")
        pg.evaluate("()=>{__dbg.__spin=true;const f=()=>{if(!__dbg.__spin)return;__dbg.requestRender();requestAnimationFrame(f)};f()}")
        pg.wait_for_timeout(seconds * 1000)
        r = pg.evaluate("()=>{__dbg.__spin=false;const dt=(performance.now()-__gl.t)/1000;return {fps:__gl.frames/dt/2,draws_per_frame:__dbg.renderer.info.render.calls,tris:__dbg.renderer.info.render.triangles,geometries:__dbg.renderer.info.memory.geometries,textures:__dbg.renderer.info.memory.textures,programs:__dbg.renderer.info.programs.length,tex_MB:__gl.texBytes/1048576,heap_MB:performance.memory?performance.memory.usedJSHeapSize/1048576:null}}")
        return {k: (round(v, 1) if isinstance(v, float) else v) for k, v in r.items()}

    # Views: fixed camera poses for visual comparison and per-view performance
    views = {
        'entrance': [-5, 5.4, -47, -1.5708, 0],
        'aisle': [50, 5.4, 18, 0.0, -0.05],
        'under_panel': [40, 5.4, 8.5, 1.5708, 0.05],
        'workers': [30, 5.4, -4, 3.1416, -0.15],
        'truck': [45, 5.4, -56, 0, -0.1],
    }
    R['views'] = {}
    def jsclick(sel):
        pg.evaluate('s=>document.querySelector(s).click()', sel)
    def setq(q):
        pg.evaluate(f"()=>{{const e=document.querySelector('#graphicsQuality');e.value='{q}';e.dispatchEvent(new Event('change',{{bubbles:true}}))}}")
    for name, (x, y, z, yaw, pitch) in views.items():
        pg.evaluate(f"()=>__dbg.setPose({x},{y},{z},{yaw},{pitch})")
        pg.wait_for_timeout(400)
        for q in (['original', 'high', 'balanced', 'performance'] if name in ('aisle', 'entrance') else [None]):
            if q:
                setq(q); pg.wait_for_timeout(500)
            R['views'][f'{name}_{q or "default"}'] = frame_stats(2)
            pg.screenshot(path=f'{out}/v_{name}_{q or "default"}.png')
        setq('balanced' if MOBILE else 'high'); pg.wait_for_timeout(300)
    pg.evaluate("()=>__dbg.setPose(50,125,38,0,0)")
    jsclick('#overview'); pg.wait_for_timeout(600)
    R['views']['overview'] = frame_stats(2); pg.screenshot(path=f'{out}/v_overview.png')

    # Collision: sample isWalkable over grid for both soft-collision states
    def grid():
        return pg.evaluate("()=>{let s='';for(let x=-12;x<=110;x+=0.5)for(let z=-84;z<=74;z+=0.5)s+=__dbg.isWalkable(x,z)?'1':'0';return s}")
    g1 = grid(); jsclick('#softCollision'); g2 = grid(); jsclick('#softCollision')
    R['checks']['collision_hash'] = hashlib.md5(g1.encode()).hexdigest()
    R['checks']['collision_soft_hash'] = hashlib.md5(g2.encode()).hexdigest()
    R['checks']['walkable_fraction'] = round(g1.count('1') / len(g1), 4)

    # Walk: enter, hold W into a panel row & fence; ensure position stays walkable
    jsclick('#enter'); pg.wait_for_timeout(300)
    start = pg.evaluate("()=>__dbg.pos()")
    if MOBILE:
        box = pg.locator('#mobile').bounding_box()
        cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        pg.evaluate(f"""()=>{{const pad=document.getElementById('mobile');const o={{pointerId:7,pointerType:'touch',clientX:{cx},clientY:{cy},bubbles:true}};pad.dispatchEvent(new PointerEvent('pointerdown',o));pad.dispatchEvent(new PointerEvent('pointermove',{{...o,clientY:{cy - 40}}}))}}""")
        pg.wait_for_timeout(1500)
        pg.evaluate("()=>document.getElementById('mobile').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,pointerType:'touch',bubbles:true}))")
        before = pg.evaluate("()=>__dbg.yaw()")
        cv = pg.locator('canvas').bounding_box()
        pg.evaluate(f"""()=>{{const c=document.querySelector('canvas');const o={{pointerId:9,pointerType:'touch',bubbles:true}};c.dispatchEvent(new PointerEvent('pointerdown',{{...o,clientX:200,clientY:400}}));c.dispatchEvent(new PointerEvent('pointermove',{{...o,clientX:260,clientY:400}}));c.dispatchEvent(new PointerEvent('pointerup',o))}}""")
        R['checks']['touch_look_changes_yaw'] = abs(pg.evaluate("()=>__dbg.yaw()") - before) > 0.1
        R['checks']['joystick_visible'] = pg.evaluate("getComputedStyle(document.getElementById('mobile')).display!=='none'")
    else:
        pg.keyboard.down('w'); pg.wait_for_timeout(1500); pg.keyboard.up('w')
    after = pg.evaluate("()=>__dbg.pos()")
    R['checks']['walk_moved_ft'] = round(((after[0] - start[0]) ** 2 + (after[2] - start[2]) ** 2) ** .5, 2)
    # Long walk south into fence & panel rows: position must always remain walkable
    pg.evaluate("()=>__dbg.setPose(50,5.4,14,3.1416,0)")  # yaw pi -> forward = +z, toward crop bed at z>=16.85
    if not MOBILE:
        pg.keyboard.down('w'); pg.wait_for_timeout(2500); pg.keyboard.up('w')
    R['checks']['blocked_by_crop_bed'] = pg.evaluate("()=>{const p=__dbg.pos();return [p[0],p[2],__dbg.isWalkable(p[0],p[2])]}")
    pg.screenshot(path=f'{out}/02_after_walk.png')

    # Solar / climate: sweep times, dates, latitudes and record DOM outputs
    jsclick('#settingsToggle'); pg.wait_for_timeout(200)
    sol = []
    for date in ['2026-06-21', '2026-12-21', '2026-03-20']:
        for lat in ['25.76', '29.65']:
            for hour in ['3', '6.5', '9', '12', '15.5', '19', '21']:
                sol.append(pg.evaluate(f"""()=>{{const set=(s,v)=>{{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{{bubbles:true}}))}};set('#solarDate','{date}');set('#latSlider','{lat}');set('#timeSlider','{hour}');
                 const q=s=>document.querySelector(s).textContent;return [q('#clockTime'),q('#clockPhase'),q('#clockRise'),q('#clockSet'),q('#clockIrr'),q('#clockUV'),q('#underTemp'),q('#betweenTemp'),q('#underRH'),q('#betweenRH'),q('#solarAlt'),__dbg.sunState()].join('|')}}"""))
    R['checks']['solar_hash'] = hashlib.md5('\n'.join(sol).encode()).hexdigest()
    R['solar_samples'] = sol[:3] + sol[7:10]
    # Night screenshot + noon screenshot
    pg.evaluate("()=>{const e=document.querySelector('#timeSlider');e.value='22';e.dispatchEvent(new Event('input',{bubbles:true}))}")
    jsclick('#closeSettings'); pg.evaluate("()=>__dbg.setPose(50,5.4,18,0,0)"); pg.wait_for_timeout(500); pg.screenshot(path=f'{out}/03_night.png')
    pg.evaluate("()=>{const e=document.querySelector('#timeSlider');e.value='16';e.dispatchEvent(new Event('input',{bubbles:true}))}")
    pg.wait_for_timeout(500); pg.screenshot(path=f'{out}/04_afternoon.png')
    # Units
    t_imp = pg.evaluate("()=>document.querySelector('#measurePanel').innerHTML+'|'+document.querySelector('#betweenTemp').textContent+'|'+document.querySelector('#speedValue').textContent")
    jsclick('#units'); pg.wait_for_timeout(200)
    t_met = pg.evaluate("()=>document.querySelector('#measurePanel').innerHTML+'|'+document.querySelector('#betweenTemp').textContent+'|'+document.querySelector('#speedValue').textContent")
    R['checks']['units_imperial'] = t_imp; R['checks']['units_metric'] = t_met
    R['checks']['label_texts_metric_hash'] = hashlib.md5(pg.evaluate("()=>__dbg.labelTexts()").encode()).hexdigest()
    jsclick('#dimensionsToggle'); pg.wait_for_timeout(300); pg.screenshot(path=f'{out}/05_metric_dimensions.png'); jsclick('#dimensionsToggle')
    jsclick('#units')
    # Buttons & toggles
    states = {}
    for sel in ['#measure', '#softCollision', '#labelStyle', '#animateTime', '#groundZones', '#units', '#overview', '#reset', '#cleanToggle', '#settingsToggle', '#dimensionsToggle']:
        before = pg.evaluate(f"()=>document.querySelector('{sel}').textContent")
        jsclick(sel); pg.wait_for_timeout(150)
        after = pg.evaluate(f"()=>document.querySelector('{sel}').textContent+' body='+document.body.className")
        states[sel] = [before, after]
        if sel in ('#cleanToggle',): jsclick(sel)
        if sel in ('#settingsToggle',): jsclick('#closeSettings')
    R['checks']['buttons'] = states
    # Animate time on for 3s: time should advance
    jsclick('#animateTime'); t1 = pg.evaluate("document.querySelector('#timeSlider').value")
    if pg.evaluate("document.querySelector('#animateTime').textContent").endswith('OFF'): jsclick('#animateTime')
    pg.wait_for_timeout(3000); t2 = pg.evaluate("document.querySelector('#timeSlider').value")
    R['checks']['animate_time_advances'] = [t1, t2]
    R['final_gpu'] = frame_stats(1)
    R['scene_signature'] = pg.evaluate("()=>__dbg.signature()")
    b.close()
srv.shutdown()
json.dump(R, open(f'{out}/report.json', 'w'), indent=1)
errs = [c for c in R['console'] if c[0] in ('error', 'warning')]
print(json.dumps({k: R[k] for k in ['wall_ready_s', 'transfer_bytes', 'gpu']}), '\nload', R['load']['readyAt'], 'progress samples', len(R['load']['progress']))
print('errors/warnings', errs, R['pageerrors'])
for k, v in R['views'].items(): print(k, v)
for k, v in R['checks'].items():
    if k != 'buttons': print(k, str(v)[:200])
