{
 const panel=document.createElement('section');panel.id='utilities47';panel.hidden=true;
 panel.innerHTML='<button id="uToggle" aria-pressed="false">Underground utilities</button><div id="uBox" hidden><div id="uLayers"></div><button id="uMap" aria-expanded="false">View site plan</button><div id="uPlan" hidden></div><small>Illustrative routes and service areas. Not for excavation.</small></div>';
 viewport.append(panel);
 const button=byId('uToggle'),box47=byId('uBox'),map=byId('uMap'),plan=byId('uPlan'),layers=byId('uLayers');
 const canvas=document.createElement('canvas');canvas.width=1180;canvas.height=1820;
 const g=canvas.getContext('2d'),tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const proj=new THREE.Mesh(new THREE.PlaneGeometry(118,182),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
 proj.rotation.x=-Math.PI/2;proj.position.set(49,.063,-19);proj.renderOrder=8;routes47.add(proj);
 const sets=supply47.map(([name,col],n)=>{
  const b=document.createElement('button');b.innerHTML='<i style="background:'+col+'"></i>'+name;b.setAttribute('aria-pressed','true');
  b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));draw()};layers.append(b);return b;
 });
 function draw(){
  g.setTransform(10,0,0,10,100,1100);g.clearRect(-10,-110,118,182);
  g.lineCap=g.lineJoin='round';
  let art='<svg viewBox="-16 -114 132 193" role="img" aria-label="Site utility routes"><rect x="-10" y="-82" width="118" height="154" fill="#173a35" stroke="#73908a" stroke-width=".5"/>';
  for(const z of rows)art+='<rect x="0" y="'+(z-7)+'" width="100" height="14" fill="#496068"/><text x="50" y="'+(z+1.8)+'">Array '+(rows.indexOf(z)+1)+'</text>';
  for(const [x,z,w,h] of [[12,-68,18,15],[76,-68,9,7],[78,-77,7,4],[-1.65,-32,3,8],[13,-105,25,8]])art+='<rect x="'+(x-w/2)+'" y="'+(z-h/2)+'" width="'+w+'" height="'+h+'" fill="#8a9994"/>';
  for(const n of [5,0,1,2,3,4]){
   if(sets[n].getAttribute('aria-pressed')==='false')continue;
   const [,color,lines]=supply47[n];g.strokeStyle=color;
   if(n===5){
    g.lineWidth=.12;g.setLineDash([.48,.31]);g.fillStyle='#ffdb7130';
    for(const [x,z,w,h] of service47){
     g.fillRect(x-w/2,z-h/2,w,h);g.strokeRect(x-w/2,z-h/2,w,h);
     art+='<rect x="'+(x-w/2)+'" y="'+(z-h/2)+'" width="'+w+'" height="'+h+'" fill="none" stroke="'+color+'" stroke-width=".59" stroke-dasharray="1.3 .8"/>';
    }continue;
   }
   g.setLineDash(n===4?[.57,.32]:[]);
   for(const pts of lines){
    g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));
    g.lineWidth=.39;g.strokeStyle='#122126cc';g.stroke();g.lineWidth=.235;g.strokeStyle=color;g.stroke();
    art+='<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width=".95" '+(n===4?'stroke-dasharray="1.8 .8"':'')+'/>';
    for(const [x,z] of [pts[0],pts.at(-1)]){g.beginPath();g.arc(x,z,.24,0,Math.PI*2);g.fillStyle=color;g.fill()}
   }
  }
  for(const [x,z,t] of [[13,-96,'Substation'],[84,-104,'Drainfield'],[13,-53,'Power'],[44,-74,'Water service'],[82,-53,'Restroom'],[98,-76,'Septic'],[18,-32,'Well + filters']])art+='<text x="'+x+'" y="'+z+'">'+t+'</text>';
  plan.innerHTML=art+'</svg>';tex.needsUpdate=true;requestRender();
 }
 function toggle(on){
  box47.hidden=!on;routes47.visible=on;button.setAttribute('aria-pressed',String(on));
  button.textContent=on?'Hide utilities':'Underground utilities';
  if(on){closeAll();clockBox.classList.remove('expanded');clockBox.setAttribute('aria-expanded','false');draw()}
  else{plan.hidden=true;map.textContent='View site plan';map.setAttribute('aria-expanded','false');requestRender()}
 }
 function sync(){
  panel.hidden=mode!=='Analyze'||edu.on||tour;
  if(panel.hidden&&routes47.visible)toggle(false);
 }
 button.onclick=()=>toggle(!routes47.visible);
 map.onclick=()=>{plan.hidden=!plan.hidden;map.textContent=plan.hidden?'View site plan':'Close site plan';map.setAttribute('aria-expanded',String(!plan.hidden));box47.scrollTop=0};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&routes47.visible){if(!plan.hidden)map.click();else toggle(false)}});
 new MutationObserver(sync).observe(byId('modes'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 new MutationObserver(sync).observe(tourButton,{attributes:true,attributeFilter:['aria-pressed']});
 sync();
}
