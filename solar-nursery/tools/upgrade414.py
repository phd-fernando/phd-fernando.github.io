from pathlib import Path
d=Path(__file__).resolve().parent
p=d.parent/'js/main.js'
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
def cut(a,b,insert):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+insert+s[j:]
sub('// Main access road is unpaved:',(d/'terrain414.js').read_text()+'\n// Main access road is unpaved:')
cut('function tourClock(){','const sectionReadout','')
s=s.replace('tourClock();','')
cut(' const moving=stages.slice(1).reduce',' if(i!==edu.index','')
sub("const aisleInk=", "const spanX=51,spanY=3.85,walkX=48,walkY=.18;\nconst aisleInk=")
s=s.replace('ruler(69,low,','ruler(spanX,spanY,').replace('ruler(69,.12,','ruler(walkX,walkY,').replace('project(69,low,','project(spanX,spanY,').replace('project(69,.12,','project(walkX,walkY,')
sub('tag((a[0]+b[0])/2+38,(a[1]+b[1])/2-25','tag((a[0]+b[0])/2+Math.max(0,110-Math.abs(b[0]-a[0])*.22),(a[1]+b[1])/2-21')
sub('tag((A[0]+B[0])/2-15,','tag((A[0]+B[0])/2,')
sub('tag(C[0]+22,Math.max(B[1],C[1])+23','tag((C[0]+B[0])/2,Math.max(B[1],C[1])+23')
sub(' measurementView(s,w,h,mobile);ride49',""" // Ease into a head-on view of the foreground rulers, fitting both T caps
 // in the usable viewport. No lateral camera move through the crop rows.
 const frame=ease(s,57,80)*(1-ease(s,83,108));
 if(frame>0){
  const left=mobile?0:Math.min(355,.39*w)+32;
  const focal=Math.min((w-left)*.78, h*(mobile?.53:.92));
  yaw=THREE.MathUtils.lerp(yaw,-94*rad,frame);
  pitch=THREE.MathUtils.lerp(pitch,-17*rad,frame);
  camera.fov=THREE.MathUtils.lerp(camera.fov,Math.atan(h/(2*focal))*360/Math.PI,frame);
  const view=camera.view;
  camera.setViewOffset(w,h,THREE.MathUtils.lerp(view.offsetX,-left/2,frame),THREE.MathUtils.lerp(view.offsetY,mobile?h*.16:0,frame),w,h);
 }
 measurementView(s,w,h,mobile);ride49""")
p.write_text(s)
sub('function aisleRuler(w,h,near,far,left,right){',"""const rulerBorder=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0x15232c,side:THREE.DoubleSide,transparent:true,opacity:.74,depthWrite:false,toneMapped:false}));
rulerBorder.renderOrder=14;rulerBorder.frustumCulled=false;aisleInk.add(rulerBorder);
function aisleRuler(w,h,near,far,left,right){
 for(const layer of [rulerBorder,aisleInk]){
 const pad=layer===rulerBorder?.8:0;""")
sub('const p=[point(l,t),point(r,t),point(r,b),point(l,b)];','l-=pad;r+=pad;t-=pad;b+=pad;const p=[point(l,t),point(r,t),point(r,b),point(l,b)];')
sub('aisleInk.geometry.dispose();aisleInk.geometry=new THREE.BufferGeometry();','layer.geometry.dispose();layer.geometry=new THREE.BufferGeometry();')
sub("aisleInk.geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));aisleInk.visible=true;", "layer.geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));}\n aisleInk.visible=true;")
sub('Math.min((w-left)*.78, h*(mobile?.53:.92))','Math.min((w-left)*.735, h*(mobile?.53:.92))')
sub('tag((C[0]+B[0])/2,Math.max(B[1],C[1])+23', 'tag((C[0]+B[0])/2,Math.max(B[1],C[1])+(C[0]-A[0]<202?51:23)')
p.write_text(s)
