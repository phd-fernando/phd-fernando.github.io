// Portable station and two distinct service vehicles. Shared hardware is instanced.
const portableBay=new THREE.Group(),serviceBay=new THREE.Group();
portableBay.name='Portable welfare station';serviceBay.name='Authorized service vehicles';
scene.add(portableBay,serviceBay);
const vehicleVariants={};
let stationMode='permanent',visit='none',refresh413=()=>{};
{
 const cream=mat(0xeaece2),sea=mat(0x126660),rib=mat(0x31897f),black=mat(0x202b2c),rim=mat(0x99a3a2,.32,.51),blue=mat(0x1677a4),white=mat(0xf5f5ef),rubber=mat(0x191d20),orange=mat(0xff711c),glass=mat(0x25404d,.23,.48),red=mat(0xb31e16),amber=mat(0xffb420),olive=mat(0x7b923d);
 let root,batch;
 function start(g){root=g;batch=pvBatch(g)}
 function b(m,x,y,z,w,h,d,angle=0){batch.part(m,[x,y,z],[w,h,d],angle?new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),angle):null,false,true)}
 function shape(g,m,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o}
 function drum(m,x,y,z,r,h,axis='y',top=r){
  const o=shape(cachedGeometry(THREE.CylinderGeometry,top,r,h,32),m,x,y,z);
  if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o
 }
 function badge(x,y,z,w,h,title,bg,ang=0){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);
  const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,512,c.height);a.fillStyle='#ffffff';a.textAlign='center';a.textBaseline='middle';a.font='bold '+Math.floor(.65*c.height)+'px Arial';a.fillText(title,256,c.height/2,473);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const o=shape(cachedGeometry(THREE.PlaneGeometry,w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),x,y,z);o.rotation.y=ang;o.castShadow=false
 }
 start(portableBay);
 // Fluted enclosure, vent screens, privacy latch, roof and skid.
 b(black,75,.19,-67,4.2,.38,4.4);b(sea,75,3.86,-67,3.94,7,4.08);
 for(const side of [-1,1]){
  for(let j=-3;j<=3;j++)b(rib,75+side*1.98,3.48,-67+j*.53,.13,5.83,.21);
  b(black,75+side*1.99,6.88,-67,.1,.55,2.98);
  for(let j=-1;j<=1;j++)b(rib,75+side*2.05,6.88+j*.16,-67,.15,.064,3.04)
  b(rib,75+side*1.77,3.85,-64.91,.26,6.99,.2);
 }
 b(cream,75,7.4,-67,4.27,.21,4.45);b(cream,75,7.57,-67,3.98,.18,4.1);
 drum(black,76.4,6.7,-69.2,.13,2.6);drum(black,76.4,8,-69.2,.21,.12);
 b(black,75,3.64,-64.9,3.09,6.47,.14);b(rib,75,3.64,-64.8,2.97,6.36,.13);
 for(let j=-2;j<=2;j++)b(sea,75+j*.5,1.97,-64.71,.31,2.5,.08);
 for(let j=0;j<3;j++)b(rim,73.5,1.05+2.5*j,-64.66,.2,.36,.09);
 b(black,76.1,3.6,-64.61,.14,.79,.19);b(cream,76.1,4.25,-64.68,.34,.28,.11);
 badge(75,5.61,-64.706,2.42,.65,'RESTROOM','#113839');
 badge(75,4.73,-64.7,1.5,.38,'VACANT','#246247');
 // Self-contained wash station and covered towel bin.
 b(black,79,.2,-65.6,2.74,.39,2.41);b(rib,79,1.62,-65.6,2.58,2.79,2.21);
 b(cream,79,3.02,-65.6,2.75,.25,2.37);b(rim,79,3.16,-65.48,1.83,.05,1.31);
 b(sea,79,4.15,-66.59,2.68,2.19,.21);b(white,78.34,4.35,-66.24,.54,.87,.48);
 b(blue,78.34,4,-65.98,.28,.17,.14);b(cream,79.57,4.45,-66.24,.95,.79,.44);b(white,79.57,3.93,-66.18,.54,.31,.04);
 batch.run(rim,.07,[79,3.1,-66.1],[79,3.8,-66.1],[79,3.8,-65.46],[79,3.59,-65.46]);
 b(black,79,.24,-64.19,.7,.18,.51);badge(79,2.28,-64.48,2.16,.4,'HANDWASH ONLY','#15353b');badge(79,1.61,-64.48,2.16,.36,'DO NOT DRINK','#15353b');
 drum(black,81.23,1.1,-65.75,.65,2.22);drum(rim,81.23,2.24,-65.75,.69,.12);
 // Covered drinking dispenser and dedicated potable supply tank.
 b(black,69.4,.17,-68.5,4.25,.35,4.25);drum(blue,69.4,2.36,-68.5,1.95,4.05);
 for(const y of [.6,1.08,3.79,4.1])drum(blue,69.4,y,-68.5,2,.13);
 drum(blue,69.4,4.62,-68.5,1.95,.5,'y',.92);drum(black,69.4,4.99,-68.5,.69,.24);
 badge(69.4,2.82,-66.52,2.64,.56,'POTABLE WATER','#103456');
 b(sea,71.65,1.12,-64.35,1.68,2.22,1.67);drum(blue,71.65,3.25,-64.35,.76,2.05);drum(white,71.65,4.32,-64.35,.81,.17);
 b(white,71.65,2.56,-63.53,.23,.24,.31);drum(cream,70.74,3.32,-64.35,.18,1.39);
 badge(71.65,1.66,-63.5,1.57,.36,'DRINKING WATER','#124f64');badge(71.65,1.25,-63.5,1.57,.34,'AGUA POTABLE','#124f64');
 batch.flush();
 start(serviceBay);
 // Compact cab-over truck, parked beside the pickup, facing the access road.
 serviceBay.position.set(50,roadSurfaceY,-69);
 b(black,0,1.87,0,5.56,.66,19.54);b(cream,0,3.49,6.82,7.17,3.31,5.97);
 b(glass,0,6.02,6.88,6.98,2.58,5.49);b(cream,0,7.43,6.9,7.24,.25,5.88);
 b(cream,0,6.16,4.07,7.18,2.74,.32);b(black,0,5.14,9.73,7.11,.23,.12);
 b(black,0,3.42,9.84,4.15,1.87,.21);b(rim,0,1.97,9.98,7.28,.59,.46);
 for(let j=0;j<6;j++)b(rim,0,2.81+j*.25,9.97,4,.08,.15);
 for(const k of [-1,1]){
  for(const z of [4.47,6.14,9.54])b(cream,k*3.46,6.12,z,.22,2.51,.21);
  b(cream,k*3.53,4.4,6.92,.18,1.22,5.65);b(black,k*3.65,4.62,5.17,.15,.11,.62);
  b(black,k*3.92,5.52,9.16,1,.11,.11);b(black,k*4.33,6.09,9.16,.21,1.15,.56);
  b(white,k*2.85,3.24,9.87,1.15,.68,.21);b(amber,k*2.85,3.83,9.88,1.17,.23,.21);
  drum(amber,k*2.63,7.79,6.8,.26,.52);
  b(rim,k*3.35,2,-.89,.68,1.63,4.03);b(cream,k*3.58,2.85,-3,.16,.4,13.6);
  for(let j=0;j<8;j++)b(red,k*3.68,2.85,-9+j*1.64,.07,.26,.8);
  for(const z of [-6.35,6.7]){
   drum(rubber,k*3.3,1.42,z,1.43,1.02,'x');drum(rim,k*3.83,1.42,z,.87,.14,'x');drum(black,k*3.93,1.42,z,.38,.14,'x');
   for(let j=0;j<8;j++)batch.run(black,.075,[k*3.85,1.42+.62*Math.cos(j*.7854),z+.62*Math.sin(j*.7854)],[k*3.95,1.42+.62*Math.cos(j*.7854),z+.62*Math.sin(j*.7854)]);
  }
 }
 for(const x of [-4.95,4.95]){
  b(black,x,.11,11.15,1.03,.18,1.03);drum(orange,x,.91,11.15,.45,1.55,'y',.08);drum(white,x,1.06,11.15,.27,.26,'y',.2)
 }
 // Cab trim, divided glazing, mirror arms, wipers, lights and wheel arches.
 const lamp=mat(0xd3e5ec,.18,.35);
 b(black,0,6.23,9.66,.09,2.32,.08);
 b(black,0,5.08,9.83,7.04,.13,.11);
 b(black,0,7.21,9.77,7.22,.09,.38);
 b(black,0,1.59,9.96,6.69,.22,.28);
 badge(0,1.98,10.23,1.18,.5,'FL  814','#1f453d');
 for(const k of [-1,1]){
  batch.run(black,.038,[k*1.85,5.1,9.83],[k*1.27,5.54,9.83]);
  batch.run(black,.034,[k*.51,5.48,9.84],[k*2.57,5.68,9.84]);
  b(black,k*2.83,3.21,9.91,1.28,.94,.12);
  b(lamp,k*2.83,3.21,10.01,1.1,.65,.11);
  b(black,k*2.83,3.21,10.08,.08,.67,.05);
  b(black,k*3.62,5.31,9.18,.22,.28,.29);
  batch.run(black,.054,[k*3.61,6.99,9.12],[k*4.34,6.76,9.16],[k*4.34,5.48,9.16]);
  b(rim,k*4.46,6.1,9.16,.06,1.05,.42);
  b(black,k*3.608,4.15,4.71,.06,2.45,.04);
  b(black,k*3.608,4.15,9.26,.06,2.45,.04);
  b(black,k*3.48,1.47,4.32,1.1,.22,1.33);
  b(rim,k*3.62,1.63,4.32,1,.09,1.31);
  for(const z of [6.7,-6.35]){
   for(let j=0;j<14;j++){
    const a=(j+.5)*Math.PI/14;
    b(black,k*3.64,1.42+1.58*Math.sin(a),z+1.58*Math.cos(a),.65,.14,.39,Math.PI/2-a)
   }
   b(rubber,k*3.46,.91,z-1.67,1.23,1.58,.13)
  }
  b(red,k*2.69,1.82,-9.8,1.32,.51,.18);
 }
 const shade=document.createElement('canvas');shade.width=shade.height=96;
 const pen=shade.getContext('2d'),fade=pen.createRadialGradient(48,48,0,48,48,48);
 fade.addColorStop(0,'#140f0ac0');fade.addColorStop(.55,'#140f0a7a');fade.addColorStop(1,'#140f0a00');pen.fillStyle=fade;pen.fillRect(0,0,96,96);
 const under=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shade),transparent:true,depthWrite:false});
 for(const [x,z,w,h] of [[0,0,12,26],[6.1,6.8,2.9,2.3],...[3.4,-3.4].flatMap(x=>[6.7,-6.35].map(z=>[x,z,2.7,3.4]))]){
  const o=shape(cachedGeometry(THREE.PlaneGeometry,w,h),under,x,.019,z);o.rotation.x=-Math.PI/2;o.castShadow=false;o.renderOrder=2
 }
 batch.flush();
 for(const water of [false,true]){
  const g=new THREE.Group();vehicleVariants[water?'water':'waste']=g;serviceBay.add(g);start(g);
  const paint=water?blue:olive,color=water?'#164974':'#354829',title=water?'POTABLE WATER':'SANITATION SERVICE';
  drum(paint,0,5.47,-3,3,10.8,'z');
  for(const z of [-8.4,2.4])shape(cachedGeometry(THREE.SphereGeometry,3,24,12),paint,0,5.47,z).scale.z=.31;
  for(const z of [-7.8,-4.6,-1.4,1.8])drum(rim,0,5.47,z,3.04,.17,'z');
  drum(black,0,8.56,-4,.73,.34);b(paint,0,4.5,9.87,6.92,.68,.14);badge(0,4.5,9.96,5.6,.61,title,color);
  for(const side of [-1,1])badge(side*3.08,5.85,-3,6.7,1.11,title,color,side*Math.PI/2);
  if(!water){
   for(let j=0;j<4;j++)shape(cachedGeometry(THREE.TorusGeometry,1.05,.136,9,30),black,3.05+j*.26,4.63,.55).rotation.y=Math.PI/2;
   batch.run(black,.185,[3.3,3.8,1.15],[3.3,3.45,-8.1],[2.4,3.45,-9.48]);drum(rim,2.4,3.45,-9.52,.27,.46,'z');
  }else{
   b(cream,3.34,3.78,1,1.11,1.72,2.45);badge(3.91,3.86,1,2,.54,'FILL POINT',color,Math.PI/2)
  }
  batch.flush()
 }
 const tech=buildPosedWorker(56.1,-62.2,-1.15,0x304352,0x986b49,'notes');
 workerVisuals.pop();tech.position.sub(serviceBay.position);serviceBay.add(tech);
}
function changeStation(m,v,manual=false){
 if(m==='permanent')v='none';
 if(m===stationMode&&visit===v&&!manual)return;
 stationMode=m;visit=v;
 permanentBay.visible=m==='permanent';portableBay.visible=!permanentBay.visible;
 serviceBay.visible=v!=='none';
 for(const [k,obj] of Object.entries(vehicleVariants))obj.visible=k===v;
 if(manual&&!overview&&!isWalkable(camera.position.x,camera.position.z)){
  const x=camera.position.x,z=camera.position.z;
  for(let j=0;j<40;j++)if(isWalkable(x,z+j)){camera.position.z=z+j;break}
  updateLocation()
 }
 refresh413();invalidateShadows()
}
portableBay.visible=serviceBay.visible=false;
