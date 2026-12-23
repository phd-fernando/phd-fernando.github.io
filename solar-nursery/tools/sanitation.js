// Road-facing facilities. Dimensions in feet, with the door kept clear.
const facilityBounds=[];
function facilities(){
 const enamel=mat(0xeeeede,.45),steelSink=mat(0xb4c4c7,.35,.46),dark=mat(0x253833,.77),blue=mat(0x166680,.63),tank=mat(0xd2dacc,.6),lid=mat(0x344842,.86);
 function cylinder(x,y,z,r,h,m){
  const o=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,r,r,h,32),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);
 }
 function plaque(x,y,z,w,h,lines,bg='#143e46'){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);
  const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,c.width,c.height);a.fillStyle='#ffffff';a.textAlign='center';a.textBaseline='middle';
  a.strokeStyle='#ffffffb0';a.lineWidth=3;a.strokeRect(7,7,498,c.height-14);
  const dy=(c.height-16)/lines.length;
  lines.forEach((s,i)=>{a.font='bold '+Math.min(.75*dy,430/(s.length*.61))+'px Arial';a.fillText(s,256,9+dy*(i+.5),470)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  const sign=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));sign.position.set(x,y,z);scene.add(sign);
 }
 // Privacy indicator and closer hardware on the existing fixed door.
 box(.45,.35,.12,steelSink,77.04,3.76,-64.28);
 plaque(77.04,3.76,-64.211,.40,.17,['FREE'],'#176344');
 box(.72,.2,.18,steelSink,75.16,6.45,-64.25);
 beam([75.1,6.52,-64.15],[75.69,6.71,-64.02],.034,dark);
 beam([75.69,6.71,-64.02],[75.42,6.89,-64.41],.034,dark);
 box(1.85,1.09,.12,steelSink,73,7.38,-64.43);
 box(1.69,.95,.06,dark,73,7.38,-64.35);
 for(let i=0;i<7;i++)box(1.68,.044,.16,steelSink,73,7.0+i*.13,-64.3).rotation.x=.4;
 // Covered fresh water reservoir, foot pump, greywater cabinet and stainless basin.
 const x=79.04,z=-63.43;
 box(2.55,2.45,1.78,lid,x,1.16,z);
 box(2.35,2.12,.065,tank,x,1.18,z+.91);
 box(.61,.09,.09,dark,x,2.07,z+.99);
 box(.55,.09,.32,dark,x,.1,z+1.1).rotation.x=-.16;
 plaque(x,.97,z+.95,1.28,.35,['FOOT PUMP']);
 box(2.67,.13,1.9,steelSink,x,2.39,z);
 box(2.62,.52,.14,steelSink,x,2.68,z+.87);
 box(2.62,.52,.14,steelSink,x,2.68,z-.87);
 for(const side of [-1,1])box(.14,.52,1.65,steelSink,x+side*1.24,2.68,z);
 cylinder(x,2.466,z,.13,.015,dark);
 box(1.33,1.37,.59,tank,x,3.78,-64.14);
 cylinder(x,4.52,-64.14,.19,.105,blue);
 plaque(x,4,-63.833,1.11,.33,['POTABLE WATER']);
 beam([x,3.47,-63.86],[x,3.47,-63.39],.066,steelSink);
 beam([x,3.5,-63.39],[x,3.27,-63.39],.066,steelSink);
 for(const [dx,w,label] of [[-.99,.45,'SOAP'],[1.02,.61,'TOWELS']]){
  box(w,.83,.41,enamel,x+dx,4.13,-64.23);
  box(w*.83,.17,.39,blue,x+dx,3.67,-64.2);
  plaque(x+dx,4.16,-64.018,w*.91,.19,[label]);
 }
 box(.43,.34,.02,enamel,x+1.02,3.44,-64.06);
 plaque(x,5.52,-64.455,2.51,.87,['WASH HANDS','BEFORE EATING']);
 cylinder(81.01,.81,z,.52,1.75,lid);cylinder(81.01,1.7,z,.56,.14,dark);cylinder(81.01,1.78,z,.39,.026,mat(0x0f1917));
 plaque(81.01,1.14,z+.53,.77,.27,['WASTE']);
 facilityBounds.push([x,-63.3,1.36,1.14],[81.01,z,.55,.55]);
 // Separate insulated dispenser on its own stand at the west restroom wall.
 const a=70.43,b=-67.7;
 box(1.98,.185,1.96,concrete,a-.04,.0275,b);
 box(1.18,.12,1.18,lid,a,2.18,b);
 for(const dx of [-.49,.49])for(const dz of [-.49,.49])box(.098,2,.098,steelSink,a+dx,1.12,b+dz);
 cylinder(a,3.13,b,.57,1.78,blue);cylinder(a,4.08,b,.613,.15,enamel);
 cylinder(a,2.33,b,.59,.15,enamel);
 plaque(a,3.36,b+.582,1.03,.51,['DRINKING WATER','AGUA POTABLE']);
 beam([a,2.65,b+.52],[a,2.65,b+.82],.069,enamel);
 box(.18,.057,.23,blue,a,2.76,b+.71);
 beam([a,2.65,b+.8],[a,2.51,b+.8],.05,dark);
 cylinder(a-.67,3.16,b+.14,.145,1.17,steelSink);
 cylinder(a-.67,2.52,b+.14,.111,.17,enamel);
 facilityBounds.push([a-.1,b+.08,.73,.76]);
}
facilities();
