// Horizontal end-suction booster. Share geometry across all four pads.
{
 const blue=mat(0x1264a4,.49,.22),rim=mat(0x3786bf,.46,.26),iron=mat(0x243743,.59,.25),red=mat(0xcf351a,.44,.2),ivory=mat(0xfff8e1);
 const parts=new Map(),o=new THREE.Object3D(),axis=new THREE.Vector3(0,1,0);
 const cyl=new THREE.CylinderGeometry(1,1,1,32),cube=new THREE.BoxGeometry(),bend=new THREE.TorusGeometry(.22,.101,10,16,Math.PI/2);
 function add(g,m,p,s,q){
  const k=g.uuid+m.uuid;
  if(!parts.has(k))parts.set(k,{g,m,list:[]});
  o.scale.set(...s);o.quaternion.copy(q||new THREE.Quaternion());
  for(const z of rows){o.position.set(p[0]-3,p[1],p[2]+z);o.updateMatrix();parts.get(k).list.push(o.matrix.clone())}
 }
 const Q=(a,b)=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...a),b);
 const B=(m,p,s,q)=>add(cube,m,p,s,q);
 function C(m,r,a,b){
  const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  add(cyl,m,a.map((x,i)=>(x+b[i])/2),[r,v.length(),r],new THREE.Quaternion().setFromUnitVectors(axis,v.normalize()));
 }
 const X=(m,r,a,b,y=.84,z=0)=>C(m,r,[a,y,z],[b,y,z]);
 const Y=(m,r,a,b,x,z=0)=>C(m,r,[x,a,z],[x,b,z]);
 B(iron,[.06,.225,0],[1.83,.09,1.1]);
 for(const x of [-.68,.8])for(const z of [-.47,.47])Y(steelLight,.052,.26,.31,x,z);
 B(blue,[-.35,.37,0],[.42,.24,.69]);B(iron,[.45,.36,0],[.75,.21,.56]);
 X(iron,.24,-.27,.16);X(pumpMat,.344,.11,.84);X(iron,.37,.8,1.01);
 for(let j=0;j<18;j++){
  const a=j*Math.PI/9;
  B(steel,[.47,.84+.35*Math.cos(a),.35*Math.sin(a)],[.65,.075,.023],Q([1,0,0],a));
 }
 B(iron,[.46,1.23,0],[.39,.21,.44]);B(steel,[.46,1.345,0],[.42,.035,.47]);
 X(blue,.53,-.52,-.15);X(rim,.55,-.56,-.49);X(blue,.46,-.61,-.55);X(rim,.33,-.65,-.61);X(blue,.215,-.77,-.64);
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5;
  X(steelLight,.032,-.598,-.55,.84+.501*Math.cos(a),.501*Math.sin(a));
 }
 // Flanged inlet and sweep from the buried irrigation main.
 X(steelLight,.175,-.83,-.75);X(blue,.12,-.91,-.82);
 add(bend,blue,[-.9,.62,0],[1,1,1],Q([0,1,0],Math.PI));Y(blue,.103,-.18,.63,-1.12);
 Y(steelLight,.145,.25,.35,-1.12);
 // Discharge, valve, union and downpipe to the row header.
 Y(blue,.154,1.08,1.55,-.35,.21);Y(rim,.212,1.42,1.49,-.35,.21);
 Y(steelLight,.19,1.5,1.56,-.35,.21);Y(steel,.103,1.55,1.63,-.35,.21);
 add(bend,steel,[-.13,1.63,.21],[1,1,1],Q([0,0,1],Math.PI/2));
 X(steel,.101,-.13,.88,1.85,.21);
 for(const x of [.28,.6])X(brass,.14,x-.048,x+.048,1.85,.21);
 X(brass,.127,.32,.56,1.85,.21);Y(brass,.048,1.91,2.085,.44,.21);
 B(red,[.44,2.09,.04],[.109,.068,.51]);Y(steelLight,.04,2.12,2.15,.44,.21);
 add(bend,steel,[.88,1.63,.21],[1,1,1]);Y(pipeMat,.097,.13,1.64,1.1,.21);
 Y(steelLight,.135,1.35,1.48,1.1,.21);C(pipeMat,.098,[1.1,.13,.21],[1.1,.13,0]);
 // Dial faces the service road.
 C(brass,.04,[-.35,1.29,.21],[-.35,1.29,-.35]);Y(brass,.041,1.26,1.72,-.35,-.35);
 X(iron,.229,-.44,-.28,1.88,-.35);X(steelLight,.228,-.47,-.43,1.88,-.35);X(ivory,.202,-.478,-.47,1.88,-.35);
 for(let i=-6;i<=6;i++){
  const a=i*Math.PI/8;
  B(i>4?red:iron,[-.484,1.88+.166*Math.cos(a),-.35+.166*Math.sin(a)],[.012,i%2?.027:.053,.014],Q([1,0,0],a));
 }
 C(red,.012,[-.496,1.88,-.35],[-.496,1.98,-.255]);X(iron,.027,-.51,-.49,1.88,-.35);
 for(const {g,m,list} of parts.values()){
  const mesh=new THREE.InstancedMesh(g,m,list.length);mesh.name='Row booster pumps';
  list.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
 }
}
