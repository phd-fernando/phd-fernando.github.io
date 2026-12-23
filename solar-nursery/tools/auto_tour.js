// Distance along the unrounded rectangle, in feet. Ease through each bend.
const tourButton=document.querySelector('#autoTour'), finishPanel=document.querySelector('#finishTour');
let tour=false,tourTime=0;
function tourPos(s){
 const ramp=x=>x<=-4?0:x>=4?x:(x+4)**2/16;
 const exit=ramp(s-145);
 const stepBack=2.7*(THREE.MathUtils.smoothstep(s,146,156)-THREE.MathUtils.smoothstep(s,156,169));
 // Come closer to the facilities on the clear shoulder.
 const shoulder=7*(THREE.MathUtils.smoothstep(s,166,189)-THREE.MathUtils.smoothstep(s,216,241));
 return [-5+stepBack+ramp(s-37)-exit-ramp(s-182),-47+s-ramp(s-37)-exit+ramp(s-182)-shoulder];
}
// Distance, yaw and pitch. Look across the entrance, into the pump, then along the crops.
const gaze=[[0,-90,-3],[10,-127,-7],[16,-165,-9],[22,-153.435,-45],[26,-90,-62],[30,-32,-44],[35,-60,-13],[41,-90,-5],[53,-68,-15],[60,-93,-9],[70,-109,-17],[80,-90,-5],[95,-72,-19],[102,-92,-9],[116,-90,-4],
 [124,-74,-10],[132,-48,-26],[138,-17,-32],[145,33,-20],[156,90,-9],[169,24,-6],
 [181,28,-4],[192,21,-8],[200,-4,-9],[210,-5,-8],[218,-16,-11],[228,58,-5],[238,62,-7],[253,78,-4],[269,57,-2],[277,100,-3],[290,270,-3]];
function aim(s){
 const i=gaze.findIndex(p=>p[0]>=s),a=gaze[Math.max(0,i-1)],b=gaze[i];
 const t=THREE.MathUtils.smoothstep(s,a[0],b[0]);
 yaw=THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a[1],b[1],t));
 pitch=THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a[2],b[2],t));setLook();
}
const timeline=[[0,0]];let turnStart,pumpStart;
for(let i=1;i<=2900;i++){
 const s=i/10,near=(center,r)=>THREE.MathUtils.smoothstep(Math.abs(s-center),r,r+4);
 const speed=Math.min(4, ...[10,22,26,53,95,138,150].map(c=>2.5+1.5*near(c,3)),...[37,145,182,284].map(c=>3+near(c,4)));
 const dist=Math.min(Math.abs(s-156-.05),Math.abs(s-22-.05));
 // Integrate constant deceleration to rest and a matching restart.
 const t=timeline.at(-1)[0]+(dist<2.25?Math.sqrt(Math.max(0,dist+.05))-Math.sqrt(Math.max(0,dist-.05)):.1/speed);
 timeline.push([t,s]);if(s===22){pumpStart=t;timeline.push([t+3,s])}if(s===156){turnStart=t;timeline.push([t+4,s])}if([10,95,290].includes(s))timeline.push([t+1.25,s]);
}
const duration=timeline.at(-1)[0];
function tourClock(){
 const h=Math.round((9+8*(tourTime-THREE.MathUtils.clamp(tourTime-turnStart,0,4)-THREE.MathUtils.clamp(tourTime-pumpStart,0,3))/(duration-7))*20)/20;
 if(+timeSlider.value!==h){timeSlider.value=h;updateSun();refreshGroundZones();}
}
const sectionReadout=document.createElement('div');
sectionReadout.id='sectionReadout';sectionReadout.hidden=true;viewport.append(sectionReadout);
function sectionView(){
 sectionReadout.hidden=!(tour&&filters.structures&&tourTime>=turnStart-.4&&tourTime<turnStart+4.4);
 if(!sectionReadout.hidden&&sectionReadout.dataset.units!==String(metricUnits)){
  sectionReadout.dataset.units=String(metricUnits);
  sectionReadout.innerHTML=[['High edge',7.03],['Center',4.51],['Low edge',low],['Footprint',projection]].map(([label,value])=>'<span>'+label+'<b>'+unitText(value.toFixed(2)+' ft')+'</b></span>').join('');
 }
}
function setTour(on){
 if(!on)sectionReadout.hidden=true;
 finishPanel.hidden=true;
 if(on===tour)return;
 tour=on;tourButton.textContent=on?'Stop tour':'Guided tour';tourButton.setAttribute('aria-pressed',String(on));
 crosshair.style.display=on?'none':'block';
 if(on){
  document.exitPointerLock?.();overview=false;walk=true;applyCameraLens();prompt.style.display='none';
  tourTime=0;last=performance.now();camera.position.set(-5,playerHeight,-47);aim(0);tourClock();updateLocation();
  status.textContent='Guided tour · Move to take control';
 }else{resetSolarAnimation();status.textContent='Explore freely';}
 requestRender();
}
tourButton.onclick=()=>setTour(!tour);
document.querySelector('#replay').onclick=()=>setTour(true);
document.querySelector('#resume').onclick=()=>setTour(false);
for(const el of [timeSlider,solarMode,animateTimeButton])el.addEventListener(el===animateTimeButton?'click':'input',()=>setTour(false),true);
renderer.domElement.addEventListener('pointerdown',()=>setTour(false));
pad.addEventListener('pointerdown',()=>setTour(false));
document.addEventListener('keydown',e=>{if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','escape'].includes(e.key.toLowerCase()))setTour(false)});
function stepTour(dt){
 if(!tour||document.hidden)return;
 tourTime=Math.min(duration,tourTime+dt);
 let lo=0,hi=timeline.length-1;
 while(hi-lo>1){const m=(hi+lo)>>1;if(timeline[m][0]<tourTime)lo=m;else hi=m}
 const [t0,s0]=timeline[lo],[t1,s1]=timeline[hi],s=THREE.MathUtils.lerp(s0,s1,(tourTime-t0)/(t1-t0));
 const [x,z]=tourPos(s);moveWithCollision(x-camera.position.x,z-camera.position.z);
 aim(s);sectionView();tourClock();updateLocation();
 if(tourTime>=duration){setTour(false);finishPanel.hidden=false}
}
