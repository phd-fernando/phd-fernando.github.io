// Conceptual collection circuit. Below-grade geometry traces the route to the grid.
const pvGroup=new THREE.Group();pvGroup.name='Electrical';scene.add(pvGroup);
{
 const {part:B,run:R,flush}=pvBatch(pvGroup);
 const porcelain=mat(0xe7e8df,.48,.15),green=mat(0x586f62,.61,.25),dark=mat(0x303d42,.6,.28),light=mat(0xe4bc48),statusLED=new THREE.MeshBasicMaterial({color:0x89f2b1});
 function plate(face,x,y,z,width,title,sub){
  const c=document.createElement('canvas');c.width=768;c.height=192;
  const g=c.getContext('2d');g.fillStyle='#173036';g.fillRect(0,0,768,192);
  g.fillStyle='#efb338';g.fillRect(0,0,15,192);g.fillStyle='#fff';g.font='bold 74px Arial';g.fillText(title,40,87,695);
  g.fillStyle='#c7dad8';g.font='bold 43px Arial';g.fillText(sub,42,154,692);
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const label=new THREE.Mesh(new THREE.PlaneGeometry(width,width/4),new THREE.MeshBasicMaterial({map}));
  label.position.set(x,y,z);label.rotation.y=face;pvGroup.add(label);
 }
 function bolt(x,y,z,size,angle=0){
  const m=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,size,size),hazardMat);
  m.position.set(x,y,z);m.rotation.y=angle;pvGroup.add(m);
 }
 rows.forEach((row,i)=>{
  const z=row-4;
  B(concrete,[-1.33,.1,z],[1.65,.2,3.65]);
  for(const off of [-1.25,1.25]){
   B(steel,[-1,2.35,z+off],[.16,4.55,.16]);
   B(pvClip,[-1,.24,z+off],[.48,.1,.46]);
  }
  for(const y of [2.36,3.88])B(steel,[-1.125,y,z],[.15,.18,3.17]);
  B(dark,[-1.4,3.12,z],[.44,2.14,2.84],null,false,true);
  B(porcelain,[-1.75,3.12,z],[.45,2.08,2.78],null,false,true);
  B(pvClip,[-1.5,4.28,z],[1.33,.085,3.32]);
  for(let j=0;j<16;j++)B(dark,[-1.37,3.12,z-1.43+j*.19],[.43,1.92,.038]);
  B(dark,[-1.99,3.13,z],[.045,.29,2.79]);
  B(statusLED,[-2.02,3.13,z-.78],[.02,.065,.33]);
  plate(-Math.PI/2,-1.985,3.74,z,2.36,'STRING INVERTER','INV–0'+(i+1)+'    /    DC TO AC');
  bolt(-1.99,2.60,z-.91,.47,-Math.PI/2);
  B(light,[-2.01,2.57,z+.84],[.095,.46,.48]);
  B(pvRed,[-2.11,2.57,z+.84],[.14,.33,.124]);
  plate(-Math.PI/2,-1.99,2.55,z,.99,'DC ISOLATOR','PV ARRAY 0'+(i+1));
  for(let k=0;k<4;k++){
   const a=3.13+.08*k,b=z+.08+k*.16;
   R(k%2?pvRed:pvRubber,.033,[-.11-.052*k,low+a*rise/panelSurface-.15*projection/panelSurface,row-7+a*projection/panelSurface+.15*rise/panelSurface],[-.45,2.51,b],[-.57,1.75,b],[-.83,1.53,b],[-1.34,1.53,b],[-1.42,1.8,b],[-1.42,2.14,b]);
   R(dark,.055,[-1.42,1.91,b],[-1.42,2.14,b]);
  }
  R(pvBond,.029,[.24,2.93,z],[-1,2.5,z-1.25],[-1,-1,z-1.25]);
  R(steel,.095,[-1.72,2.16,z-.68],[-1.72,-1.7,z-.68],[4+i*.35,-1.7,z-.68],[4+i*.35,-1.7,-68],[6.4+i*.36,-1.7,-68],[6.4+i*.36,.8,-68]);
 });
 // Roadside collection, protection and pad-mount transformer.
 for(const [x,title,sub] of [[7,'AC COLLECTION','INV 01 – 04   /   MAIN'],[13,'MV SWITCHGEAR','FEEDER 01   /   GRID']]){
  plate(0,x,5.63,-66.38,2.93,title,sub);
  B(dark,[x,3.29,-66.36],[2.58,.84,.14]);
  for(let j=0;j<4;j++){
   B(pvClip,[x-.89+j*.59,3.32,-66.27],[.4,.52,.065]);
   B(j===3?pvRed:dark,[x-.89+j*.59,3.32,-66.21],[.21,.27,.11]);
  }
  for(let j=0;j<8;j++)B(dark,[x,1.14+j*.14,-66.38],[2.45,.05,.085]);
  for(const dx of [-1,1])R(steel,.10,[x+dx,.8,-66.4],[x+dx,.8,-65.97],[x+dx,.12,-65.97]);
  B(steel,[x,6.21,-68],[3.78,.12,3.24]);
 }
 B(green,[18,2.43,-68],[4.64,4.52,4.52],null,false,true);
 B(green,[18,4.78,-68],[4.84,.2,4.7]);
 for(const side of [-1,1]){
  B(green,[18+side*1.09,2.35,-65.7],[2.14,4.13,.1]);
  B(dark,[18+side*.19,2.22,-65.58],[.09,.56,.12]);
  for(let j=0;j<12;j++)B(green,[18+side*2.55,2.54,-69.78+j*.315],[.55,3.43,.075]);
 }
 plate(0,18,3.87,-65.61,3.42,'TRANSFORMER','TX–01    /    STEP-UP');
 bolt(16.95,2.57,-65.62,.68);
 for(const [x,X,Z] of [[7,18,-68],[18,13,-68],[13,13,-105]])R(steel,.12,[x,.6,-68],[x,-2.2,-68],[X,-2.2,Z],[X,.65,Z]);
 R(steel,.074,[7,6,-69],[7,10.1,-69]);B(porcelain,[7,9.68,-69],[.21,1.26,.2]);
 // Instrument mast, shielded temperature sensor, pyranometer and cup anemometer.
 B(concrete,[24,.15,-72],[2,.3,2]);equipmentObstacles.push([24,-72,1]);
 R(steel,.095,[24,.2,-72],[24,13,-72]);
 B(porcelain,[24,4,-71.65],[1.22,1.71,.6]);plate(0,24,4.27,-71.33,1.1,'WEATHER','MET–01');
 R(steel,.051,[22.4,8,-72],[25.65,8,-72]);
 for(let j=0;j<8;j++)B(porcelain,[22.55,8.11+j*.114,-72],[.69,.065,.69]);
 R(porcelain,.31,[25.5,8,-72],[25.5,8.19,-72]);R(dark,.14,[25.5,8.19,-72],[25.5,8.34,-72]);
 for(let k=0;k<3;k++){
  const a=k*2*Math.PI/3,x=24+Math.cos(a)*.97,z=-72+Math.sin(a)*.97;
  R(dark,.035,[24,12.94,-72],[x,12.94,z]);R(dark,.205,[x,12.94,z],[x-.29*Math.sin(a),12.94,z+.29*Math.cos(a)]);
 }
 // Off-site collector substation, with buswork and insulator stacks.
 B(concrete,[13,.2,-105],[27,.5,16]);
 B(green,[13,3.7,-105],[9,7,7]);
 for(let j=0;j<17;j++)B(green,[9+j*.5,3.83,-101],[.14,5.53,1.12]);
 for(const x of [2,24]){
  for(const h of [1,14,20])R(steel,.14,[x-1,h,-105],[x+1,h,-105]);
  for(const a of [-1,1]){
   R(steel,.14,[x+a,0,-105],[x+a,20,-105]);
   for(let j=0;j<5;j++)R(steel,.068,[x+a,j*4,-105],[x-a,j*4+4,-105]);
  }
 }
 for(const y of [18.5,20])R(steel,.15,[1,y,-105],[25,y,-105]);
 for(const x of [6,13,20]){
  R(dark,.12,[x,17,-105],[x,20,-105]);for(let j=0;j<8;j++)R(porcelain,.31,[x,17+j*.32,-105],[x,17.13+j*.32,-105]);
  R(dark,.05,[x,17,-105],[x,15,-125],[x,17,-159]);
  const b=13+(x-13)*.45;
  R(dark,.19,[b,7,-105],[b,11,-105]);for(let j=0;j<9;j++)R(dark,.38,[b,7.5+j*.36,-105],[b,7.68+j*.36,-105]);
  R(dark,.05,[x,17,-105],[b,11,-105]);
 }
 flush();
}
