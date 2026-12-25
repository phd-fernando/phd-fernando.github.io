// Cut the turf to the exact shoulder vertices of each road mesh. The main
// road runs across the site. Two parking aprons are on its south side.
{
 function makeFloor(mesh,w,d,bands){
  const xyz=[],uv=[],indices=[];
  for(const [a,b,c,e] of bands){
   const j=xyz.length/3;
   for(const [x,z] of [a,b,c,e]){
    const u=x-mesh.position.x,v=mesh.position.z-z;
    xyz.push(u,v,0);uv.push(.5+u/w,.5+v/d)
   }
   indices.push(j,j+2,j+1,j+1,j+2,j+3)
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();mesh.geometry=g
 }
 const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x0,z1],[x1,z1]];
 makeFloor(exteriorGround,520,460,[rect(-211,-10,-235,225),rect(108,309,-235,225),rect(-10,108,-235,-82),rect(-10,108,72,225)]);
 const bands=[];
 function shoulder(mesh,upper){
  const p=mesh.geometry.attributes.position,n=p.count/2;
  return Array.from({length:n},(_,i)=>{const j=upper?n+i:i;return [mesh.position.x+p.getX(j),mesh.position.z-p.getY(j)]})
 }
 function heightAt(points,x){
  const i=points.findIndex(p=>p[0]>=x);
  if(i<=0)return points[i===0?0:points.length-1][1];
  const [a,b]=points[i-1],[c,d]=points[i];return b+(d-b)*(x-a)/(c-a)
 }
 function fill(a,b,lower,upper){
  const tabs=[a,...lower.concat(upper).map(p=>p[0]).filter(x=>x>a&&x<b),b].sort((x,y)=>x-y);
  for(let j=1;j<tabs.length;j++){
   const l=tabs[j-1],r=tabs[j];if(l===r)continue;
   bands.push([[l,heightAt(lower,l)],[r,heightAt(lower,r)],[l,heightAt(upper,l)],[r,heightAt(upper,r)]])
  }
 }
 const edge=shoulder(roadSurfaces[0],false),south=[[-10,-82],[108,-82]];
 fill(-10,108,shoulder(roadSurfaces[0],true),[[-10,72],[108,72]]);
 let x=-10;
 for(const apron of roadSurfaces.slice(1)){
  const a=shoulder(apron,false),b=shoulder(apron,true),l=a[0][0],r=a.at(-1)[0];
  fill(x,l,south,edge);fill(l,r,south,a);fill(l,r,b,edge);x=r
 }
 fill(x,108,south,edge);makeFloor(ground,118,154,bands);
 // Seal the tiny vertical seam at grazing angles without raising the road.
 const skirt=[];
 for(const m of roadSurfaces){
  const a=shoulder(m,false),b=shoulder(m,true),loop=[...a,...b.reverse(),a[0]];
  for(let j=1;j<loop.length;j++){
   const [x,z]=loop[j-1],[u,v]=loop[j],h=roadSurfaceY;
   skirt.push(x,h,z,u,h,v,x,-.12,z,x,-.12,z,u,h,v,u,-.12,v)
  }
 }
 const lip=new THREE.BufferGeometry();lip.setAttribute('position',new THREE.Float32BufferAttribute(skirt,3));lip.computeVertexNormals();
 scene.add(new THREE.Mesh(lip,new THREE.MeshStandardMaterial({color:0x80694d,side:THREE.DoubleSide})));
}
