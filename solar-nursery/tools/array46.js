// Local coordinates in feet. Dimensions based on 2256 x 1133 x 35 mm modules.
const pvRubber=mat(0x1c2225,.69),pvClip=mat(0x939d9e,.43,.62),pvBond=mat(0x398257,.55),pvRed=mat(0xb84228,.64);
function pvBatch(parent){
 const batches=new Map(),axis=new THREE.Vector3(0,1,0),o=new THREE.Object3D();
 function part(m,p,s,q=null,tube=false,shadow=false){
  const key=m.uuid+'-'+tube+'-'+shadow;
  if(!batches.has(key))batches.set(key,{m,tube,shadow,list:[]});
  o.position.set(...p);o.scale.set(...s);o.quaternion.identity();if(q)o.quaternion.copy(q);
  o.updateMatrix();batches.get(key).list.push(o.matrix.clone());
 }
 function run(m,r,...pts){
  for(let i=1;i<pts.length;i++){
   const a=new THREE.Vector3(...pts[i-1]),b=new THREE.Vector3(...pts[i]),v=b.clone().sub(a),len=v.length();
   if(len<.0001)continue;
   part(m,a.lerp(b,.5).toArray(),[r,len,r],new THREE.Quaternion().setFromUnitVectors(axis,v.normalize()),true);
  }
 }
 function flush(){
  for(const {m,tube,shadow,list} of batches.values()){
   const g=tube?cachedGeometry(THREE.CylinderGeometry,1,1,1,6):cachedGeometry(THREE.BoxGeometry,1,1,1);
   const mesh=new THREE.InstancedMesh(g,m,list.length);
   mesh.name=parent.name+' / '+(m===cell?'modules':tube?'conductors':'hardware');
   list.forEach((v,j)=>mesh.setMatrixAt(j,v));mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);
  }
 }
 return {part,run,flush};
}
function pvTable(group,index){
 group.name='PV '+(index+1);
 const {part,run,flush}=pvBatch(group),w=1133/304.8,d=2256/304.8,h=35/304.8,p=100/26;
 for(let j=0;j<2;j++){
  const z=panelSurface*(.25+.5*j),trunk=z+.44;
  for(const side of [-1,1]){
   const rail=z+side*2.14;
   part(steel,[50,-.112,rail],[100,.16,.14]);
   for(let i=0;i<=26;i++)part(pvClip,[i*p,h-.024,rail],[.22,.087,.19]);
  }
  for(let i=0;i<26;i++){
   const x=p*(i+.5);
   part(underside,[x,.017,z],[w-.055,.034,d-.055],null,false,true);
   part(cell,[x,h-.026,z],[w-.10,.036,d-.10]);
   for(const side of [-1,1]){
    part(pvClip,[x+side*(w-.05)/2,h/2,z],[.05,h,d]);
    part(pvClip,[x,h/2,z+side*(d-.05)/2],[w-.1,h,.05]);
   }
   part(pvRubber,[x,-.079,z],[.56,.17,.32]);
   part(pvClip,[x,-.166,z],[.29,.008,.13]);
   for(const side of [-1,1]){
    const end=x+side*p/2;
    run(side>0?pvRed:pvRubber,.021,[x+side*.19,-.10,z],[x+side*.48,-.21,z+.05],[x+side*.79,-.23,z+.32],[x+side*1.04,-.14,trunk],[end,-.14,trunk]);
    part(pvClip,[x+side*1.04,-.084,trunk],[.067,.18,.085]);
    run(pvRubber,.055,[end,-.14,trunk],[end-side*.16,-.14,trunk]);
    run(side>0?pvRed:pvRubber,.061,[end-side*.05,-.14,trunk],[end-side*.09,-.14,trunk]);
   }
   part(pvClip,[x,-.085,trunk+.16],[.06,.19,.09]);
   part(pvClip,[x,-.08,z-2.04],[.105,.13,.15]);
  }
  // Return lead and frame bonding along the support rail.
  run(pvRed,.025,[100,-.14,trunk],[100,-.14,trunk+.16],[0,-.14,trunk+.16]);
  run(pvBond,.02,[100,-.14,z-2.04],[.24,-.14,z-2.04],[.24,-.14,3.13]);
  for(let k=0;k<2;k++){
   const l=trunk+.16*k;
   run(k?pvRed:pvRubber,.03,[0,-.14,l],[-.11-.052*(2*j+k),-.15,l],[-.11-.052*(2*j+k),-.15,3.13+.08*(2*j+k)]);
  }
 }
 part(steel,[.015,-.10,7.44],[.12,.17,14.88]);
 part(steel,[99.985,-.10,7.44],[.12,.17,14.88]);
 flush();
}
