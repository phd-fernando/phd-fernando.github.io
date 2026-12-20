const byId=id=>document.getElementById(id),drawer=byId('drawer'),clockBox=byId('solarClock'),prefsKey='solar-nursery.34';
let prefs={};try{prefs=JSON.parse(localStorage.getItem(prefsKey))||{}}catch{}
let mode='Inspect',autoQuality=true,moving=!matchMedia('(prefers-reduced-motion: reduce)').matches,watering=false;
const filters={structures:true,outlines:true,weather:false,proximity:true};
const icons={menu:'M3 6h18M3 12h18M3 18h18',cleanToggle:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',settingsToggle:'M2 6h6m4 0h10M2 18h11m4 0h5M8 3h4v6H8zM13 15h4v6h-4z'};
const quick=byId('quick'),menu=document.createElement('button');menu.id='menu';
quick.append(tourButton,menu);
drawer.append(byId('controls'));
for(const id of ['settingsToggle','dimensionsToggle','overview','reset'])byId('navTools').append(byId(id));
byId('settingsToggle').textContent='Settings';
for(const [id,title] of [['menu','Tools'],['cleanToggle','Immersive view']]){
 const b=byId(id);b.title=title;b.setAttribute('aria-label',title);
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
}
function closeTools(){drawer.hidden=true;menu.setAttribute('aria-expanded','false')}
function closeAll(){closeTools();document.body.classList.remove('settings');measurePanel.style.display='none';byId('dimensionsToggle').setAttribute('aria-expanded','false')}
menu.onclick=()=>{const open=drawer.hidden;closeAll();drawer.hidden=!open;menu.setAttribute('aria-expanded',String(open));document.exitPointerLock?.()};
byId('dismiss').onclick=closeTools;
byId('cleanToggle').onclick=()=>{closeAll();document.body.classList.toggle('clean')};
for(const id of ['overview','reset','dimensionsToggle','settingsToggle','autoTour'])byId(id).addEventListener('click',closeTools);
const closeInfo=document.createElement('button');closeInfo.textContent='×';closeInfo.setAttribute('aria-label','Close dimensions');closeInfo.onclick=closeAll;
function infoClose(){measurePanel.prepend(closeInfo)}
infoClose();unitsButton.addEventListener('click',infoClose);
renderer.domElement.addEventListener('pointerdown',closeAll);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
byId('full').disabled=!document.fullscreenEnabled;
byId('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{byId('full').textContent='Unavailable'}};
document.addEventListener('fullscreenchange',()=>byId('full').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen');
clockBox.tabIndex=0;clockBox.role='button';clockBox.title='Solar conditions';
clockBox.onclick=()=>clockBox.setAttribute('aria-expanded',String(clockBox.classList.toggle('expanded')));
clockBox.onkeydown=e=>{if(['Enter',' '].includes(e.key))clockBox.click()};
const choices=[...document.querySelectorAll('[data-mode]')];
function syncFilters(){
 for(const b of choices)b.setAttribute('aria-pressed',String(mode===b.dataset.mode));
 for(const k in filters)byId(k).setAttribute('aria-pressed',String(filters[k]));
 setMeasurements(filters.structures||filters.outlines||filters.weather);requestRender();
}
function changeMode(name){
 closeAll();mode=name;filters.structures=filters.outlines=mode==='Inspect';filters.weather=mode==='Analyze';
 if(groundOverlay.visible!==filters.weather)zoneButton.onclick();
 clockBox.classList.toggle('expanded',filters.weather);clockBox.setAttribute('aria-expanded',String(filters.weather));syncFilters();
}
for(const b of choices)b.onclick=()=>changeMode(b.dataset.mode);
for(const k in filters)byId(k).onclick=()=>{filters[k]=!filters[k];if(k!=='proximity')mode=filters.structures||filters.outlines?'Inspect':filters.weather||groundOverlay.visible?'Analyze':'Explore';syncFilters()};
zoneButton.addEventListener('click',()=>{if(!measurementGroup.visible){mode=groundOverlay.visible?'Analyze':'Explore';syncFilters()}});
const marks=[];
for(const o of measurementGroup.children){
 const kind=o.userData.kind||'weather',anchor=o.userData.anchor||o.position;
 marks.push({o,kind,anchor});
}
function filterMarks(){
 if(!measurementGroup.visible)return;
 for(const {o,kind,anchor} of marks)o.visible=filters[kind]&&(!filters.proximity||overview||camera.position.distanceToSquared(anchor)<(kind==='outlines'?16:kind==='weather'?36:39)**2);
}
const autoOption=new Option('Automatic','auto');graphicsSelect.prepend(autoOption);
function quality(q){
 autoQuality=q==='auto';graphicsQuality=autoQuality?(matchMedia('(pointer:coarse)').matches?'balanced':'high'):q;
 applyGraphicsQuality();if(autoQuality)showAuto();
}
function showAuto(){graphicsSelect.value='auto';qualityHint.textContent='Automatic · '+graphicsQuality+' · '+Math.round(renderer.getPixelRatio()/devicePixelRatio*100)+'% resolution'}
graphicsSelect.onchange=()=>quality(graphicsSelect.value);
let samples=0,totalTime=0,fast=0;
function adapt(dt){
 if(!autoQuality||dt<=0||document.hidden)return;
 totalTime+=Math.min(1,dt);samples++;
 if(totalTime<3||samples<6)return;
 const fps=samples/totalTime;totalTime=samples=0;
 fast=fps>52?fast+1:0;
 const levels=['performance','balanced','high'],idx=levels.indexOf(graphicsQuality);
 if(fps<24||fast>=3){
  const next=levels[THREE.MathUtils.clamp(idx+(fps<24?-1:1),0,2)];
  if(next!==graphicsQuality){graphicsQuality=next;applyGraphicsQuality()}
  else if(idx===0&&fps<24&&renderer.getPixelRatio()>.76){renderer.setPixelRatio(.75);requestRender()}
  fast=0;showAuto();
 }
}
function refreshEffects(){
 for(const [id,v,title] of [['motion',moving,'Motion'],['water',watering,'Drippers']]){
  byId(id).setAttribute('aria-pressed',String(v));byId(id).textContent=title+(v?' on':' off');
 }
 requestRender();
}
byId('motion').onclick=()=>{moving=!moving;refreshEffects()};
byId('water').onclick=()=>{watering=!watering;refreshEffects()};
function restore(){
 changeMode(['Analyze','Explore','Inspect'].includes(prefs.mode)?prefs.mode:'Inspect');
 if(prefs.filters)for(const k in filters)if(typeof prefs.filters[k]==='boolean')filters[k]=prefs.filters[k];
 if(typeof prefs.zones==='boolean'&&groundOverlay.visible!==prefs.zones)zoneButton.onclick();
 if(prefs.metric)unitsButton.onclick();infoClose();
 if(prefs.natural)viewLensButton.onclick();
 if(prefs.solid===false)styleButton.onclick();
 if(prefs.speed){speedControl.value=prefs.speed;speedControl.oninput()}
 if(prefs.animate===false)animateTimeButton.onclick();
 moving=prefs.moving??moving;watering=prefs.watering??false;
 quality(prefs.quality in graphicsProfiles?prefs.quality:'auto');refreshEffects();syncFilters();
}
function remember(){
 if(!ready)return;
 try{localStorage.setItem(prefsKey,JSON.stringify({mode,filters,zones:groundOverlay.visible,metric:metricUnits,natural:lensMode==='natural',solid:solidLabels,speed:moveSpeed,animate:animateSolarTime,moving,watering,quality:graphicsSelect.value}))}catch{}
}
for(const ev of ['click','change'])byId('app').addEventListener(ev,remember);
