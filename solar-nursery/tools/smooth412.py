from pathlib import Path
p=Path(__file__).resolve().parents[1]/"js/main.js"
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
a=s.index('function animate(now)')
b=s.index('else advanceSolarTime',a)
s=s[:a]+'''// Smooth camera time independently of real-time weather. Discard long stalls
// instead of carrying a backlog into the next turn. A stable cadence passes unchanged.
let frameMean=1/60,lessonTravel=false;
function cameraSeconds(dt){
 if(dt<=0)return 0;
 const capped=Math.min(dt,.05,frameMean*1.65);
 frameMean+=.27*(capped-frameMean);
 return frameMean;
}
function animate(now){
 requestAnimationFrame(animate);
 if(document.hidden)return;
 const elapsed=Math.max(0,(now-last)/1000);last=now;
 const step=cameraSeconds(elapsed),dt=Math.min(.04,step);
 if(edu.on)runLesson(step);else if(tour)stepTour(step);'''+s[b:]
sub('if(walk&&!overview&&(tour||keys.w','if(walk&&!overview&&((edu.on&&!edu.paused&&lessonTravel)||tour||keys.w')
sub('if(fps<24||fast>=3){','if(fps<24||(!edu.on&&fast>=3)){')
sub("document.querySelector('#location').textContent=nearest","const place=document.querySelector('#location');if(place.textContent!==nearest)place.textContent=nearest")
sub('last=performance.now();requestRender();});','last=performance.now();frameMean=1/60;requestRender();});')
sub('edu.budget=null;edu.on=true;', 'samples=fast=totalTime=0;edu.budget=null;edu.on=true;')
sub('edu.paused=value;learnUI','frameMean=1/60;edu.paused=value;learnUI')
sub(' const changed=part!==edu.part;', ''' // All captioned stops use a fixed pose. Keep the GPU free for foliage
 // and drippers between camera moves. Reframe on resize, seeks or changes.
 lessonTravel=i<0;
 const vw=viewport.clientWidth,vh=viewport.clientHeight;
 const lock=[n,i,part,vw,vh,metricUnits,solidLabels,lensMode,edu.more].join('/');
 if(i>=0&&!seek&&edu.index===i&&edu.lock===lock&&edu.focus===i){
  const starts=offsets[n],end=holds49[n]?.[part]??(starts[part+1]??(k.end-k.start));
  const progress=Math.floor((time-k.start-starts[part])/(end-starts[part])*1000);
  if(progress!==edu.lastProgress)u.stopProgress.value=progress/1000;
  edu.lastProgress=progress;
  // Follow card layout through its entrance transition and after detail toggles.
  if(performance.now()<edu.layoutUntil || (i===7 && (time-k.start<10)!==edu.earlyWash)){
   facts(i,time-k.start);markers(i);edu.earlyWash=time-k.start<10;
  }
  return;
 }
 edu.lock=lock;edu.lastProgress=-1;edu.layoutUntil=performance.now()+700;
 const changed=part!==edu.part;''')
sub("u.lprev.disabled=n===0&&part===0;u.lnext.textContent=i===10?'Restart ↻':'Next ›';","u.lprev.disabled=n===0&&part===0;const nextText=i===10?'Restart ↻':'Next ›';if(u.lnext.textContent!==nextText)u.lnext.textContent=nextText;")
sub('if(new URLSearchParams(location.search).has(\'debug\')){window.__dbg={','if(new URLSearchParams(location.search).has(\'debug\')){window.__dbg={cameraSeconds,adapt,')
p.write_text(s)
