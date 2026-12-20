from pathlib import Path
import base64
def apply(root):
 root=Path(root)
 d=Path(__file__).parent
 def read(p):return p.read_text(encoding='utf8')
 def save(p,s):p.write_text(s,encoding='utf8')
 p=root/'index.html'
 h=read(p)
 h=h[:h.index('<section id="loadingScreen"')]+read(d/'intro.html')+h[h.index('</section>')+10:]
 h=h.replace('<div id="quick">','<div id="finishTour" hidden><button id="replay">Replay tour</button><button id="resume">Explore freely</button></div><div id="quick">').replace('Auto tour: Row 1','Guided tour')
 save(p,h)
 p=root/'css/app.css'
 save(p,read(p).split('/* Web edition: compact')[0]+read(d/'intro.css').replace('BACKDROP','data:image/jpeg;base64,'+base64.b64encode((d/'intro.jpg').read_bytes()).decode()))
 p=root/'js/main.js'
 s=read(p)
 a=s.index('const tour',s.index('document.addEventListener("visibilitychange"'))
 s=s[:a]+read(d/'auto_tour.js')+s[s.index('function animate(now)',a):]
 s=s.replace('advanceSolarTime(Math.min(elapsed,1));stepTour(dt);','if(tour)stepTour(Math.min(elapsed,1));else advanceSolarTime(Math.min(elapsed,1));')
 s=s.replace('function enter(){overview','function enter(){setTour(false);overview').replace('onclick=()=>{overview=true','onclick=()=>{setTour(false);overview=true')
 s=s.replace('▶ Press any key or tap', "Press any key or tap anywhere to explore")
 a=s.index(' await new Promise(resolve=>{const enter=')
 s=s[:a]+""" document.querySelector('#guide').textContent='Guided tour · '+Math.round(duration)+' s';
 const guided=await new Promise(resolve=>{
  function choose(e){
   if(e.type==='keydown'&&(e.repeat||e.key==='Tab'||e.key==='Shift'||e.ctrlKey||e.metaKey||e.altKey))return;
   const guide=e.target.id==='guide'&&(e.type==='click'||['Enter',' '].includes(e.key));
   e.preventDefault();e.stopImmediatePropagation();
   window.removeEventListener('keydown',choose,true);screen.removeEventListener('click',choose,true);
   if(!guide&&matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.()?.catch(()=>{});
   resolve(guide);
  }
  window.addEventListener('keydown',choose,true);screen.addEventListener('click',choose,true);
 });
"""+s[s.index(' for(const k of Object.keys(keys))',a):]
 s=s.replace("hidden=true;ready=true;last=", "hidden=true;ready=true;if(guided)setTour(true);last=")
 s=s.replace('window.__dbg={camera','window.__dbg={duration,tourPos,stepTour,camera')
 save(p,s)
if __name__=='__main__': apply(Path(__file__).resolve().parents[1])
