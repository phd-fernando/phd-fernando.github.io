// Projected dashes have a constant screen width. They use the scene depth buffer.
const aisleInk=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,depthTest:true,depthWrite:false,transparent:true,opacity:.91,toneMapped:false}));
aisleInk.name='Aisle dimensions';aisleInk.frustumCulled=false;aisleInk.visible=false;aisleInk.renderOrder=15;scene.add(aisleInk);
function aisleRuler(w,h,near,far,left,right){
 const coords=[];
 function ruler(x,y,a,b){
  const start=new THREE.Vector3(x,y,a).project(camera),end=new THREE.Vector3(x,y,b).project(camera);
  const dx=(end.x-start.x)*w/2,dy=(end.y-start.y)*h/2,len=Math.hypot(dx,dy);
  const point=(u,v)=>new THREE.Vector3(start.x+(dx*u-dy*v)*2/(w*len),start.y+(dy*u+dx*v)*2/(h*len),start.z+(end.z-start.z)*u/len).unproject(camera);
  function strip(l,r,t,b){
   const p=[point(l,t),point(r,t),point(r,b),point(l,b)];
   for(const j of [0,1,2,0,2,3])coords.push(...p[j].toArray());
  }
  for(let k=0;k<len;k+=10)strip(k,Math.min(k+5.5,len),-.93,.93);
  for(const k of [0,len])strip(k-1,k+1,-6,6);
 }
 ruler(69,low,left,right);ruler(69,.12,near,far);if(widePreview)ruler(69,.12,far,far+2);
 aisleInk.geometry.dispose();aisleInk.geometry=new THREE.BufferGeometry();
 aisleInk.geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));aisleInk.visible=true;
}
