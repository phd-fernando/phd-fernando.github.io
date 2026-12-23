from pathlib import Path
def apply(root,src):
 root,src=Path(root),Path(src)
 d=Path(__file__).parent
 def read(p):return p.read_text(encoding='utf8')
 def write(p,s):p.write_text(s,encoding='utf8')
 h=read(src/'index.html')
 i=h.index('<div id="choices">')
 h=h[:i]+'''<div id="choices"><button id="guide">Guided tour</button><button id="explore">Explore freely</button></div>'''+h[h.index('</div>',i)+6:]
 h=h.replace('<div id="viewport">','<div id="viewport">'+read(d/'lesson.html')).replace('<button id="replay">','<button id="goAir" hidden>Aerial overview</button><button id="replay">').replace('<div id="navTools"></div>','<div id="navTools"><button id="quickWalk">Quick tour</button></div>')
 write(root/'index.html',h)
 write(root/'css/app.css',read(src/'css/app.css')+'\n'+read(d/'lesson.css'))
 s=read(src/'js/main.js')
 s=s.replace('new ResizeObserver(resize).observe(viewport);',read(d/'economics.js')+'\n'+read(d/'frame.js')+'\n'+read(d/'lesson.js')+'\nnew ResizeObserver(resize).observe(viewport);')
 s=s.replace("document.querySelector('#guide').textContent='Guided tour · '+Math.round(duration)+' s';","""byId('guide').innerHTML='Guided tour<small>7 stops · 2 min 02 s</small>';
 byId('explore').innerHTML='Explore freely<small>Self-paced</small>';""")
 s=s.replace("const guide=e.target.id==='guide'&&","const choice=e.target.closest?.('button')?.id;const guide=choice==='guide'&&").replace('resolve(guide);','resolve(guide?choice:null);').replace('if(guided)setTour(true);',"if(guided==='guide')startLesson();")
 s=s.replace('function setTour(on){','function setTour(on){\n if(edu.on)endLesson();edu.complete=false;byId("goAir").hidden=true;')
 s=s.replace('if(tour)stepTour(Math.min(elapsed,1));','if(edu.on)runLesson(Math.min(elapsed,1));else if(tour)stepTour(Math.min(elapsed,1));')
 s=s.replace('if(walk&&!overview){let f','if(walk&&!overview&&!edu.on){let f').replace('if(!ready)return;\n try{localStorage','if(!ready||edu.on)return;\n try{localStorage')
 s=s.replace('zctx.putImageData(zoneImage,0,0);',"""if(edu.on&&edu.index===2)for(let i=0;i<zonePixels.length;i++){
 const c=zonePixels[i],order=c===zoneRed?3:c===zoneBlue?2:c===zoneYellow?1:0;
 if(order)zoneImage.data[i*4+3]=255*THREE.MathUtils.clamp((edu.reveal-order)*10,0,1);
 }
 zctx.putImageData(zoneImage,0,0);""")
 s=s.replace('for(const {o,kind,anchor} of marks)o.visible=',"""if(edu.on){
  for(const {o,kind,anchor} of marks){
   const i=edu.index,d=camera.position.distanceTo(anchor);
   o.visible=i===4&&kind==='outlines'&&d<22;
  }return;
 }
 for(const {o,kind,anchor} of marks)o.visible=""")
 s=s.replace('new ResizeObserver(resize).observe(viewport);','if(window.__dbg)Object.assign(window.__dbg,{edu,stages,runLesson,jump,lessonPos,pauseLesson});\nnew ResizeObserver(resize).observe(viewport);')
 post='box(.34,8.6,.34,steel,shelterX+dx,4.3,shelterZ+dz);'
 assert post in s
 s=s.replace(post,post+"""
 box(.48,.08,.48,steel,shelterX+dx,8.64,shelterZ+dz);
 if(dx<0)box(9,.24,.32,steel,shelterX,8.80,shelterZ+dz);
 const bearing=box(.54,.11,.30,steel,shelterX+dx,8.929,shelterZ+dz);
 bearing.rotation.x=Math.sign(dz)*Math.atan(1/3);""")
 start=s.index(' const slope=rise/projection,den=d.y')
 end=s.index(' if(edu.on&&edu.index===2)',start)
 fill=s[start:end]
 s=s[:start]+' paintBeds(d,zonePixels);\n'+s[end:]
 s=s.replace('function refreshGroundZones(){','function paintBeds(d,zonePixels){\n'+fill+'}\nfunction refreshGroundZones(){')
 s=s.replace(' worker(x-3.35,z,true,0x778d65,0xa97958,Math.PI/2,"barrow");\n // Wheel points +X, handles point back to the newly reposed worker\'s hands.\n barrowVisuals.push(placedFurniture(\'barrow\',x,0,z,Math.PI/2));\n',' const dir=z===barrowSites[0][1]?-1:1;\n worker(x-dir*3.35,z,true,0x778d65,0xa97958,dir*Math.PI/2,"barrow");\n barrowVisuals.push(placedFurniture(\'barrow\',x,0,z,dir*Math.PI/2));\n')
 s=s.replace('cx-.70,.85,','cx-.70*dx,.85,')
 s=s.replace('[x,3.5,z+7],[x,3.5,z+19]','[x,low,z+projection/2],[x,low,rows[i+1]-projection/2]')
 s=s.replace('plant(x,rz+3.7,false);plant(x,rz+5.4,false);','if(rz!==rows[0]||x!==96){plant(x,rz+3.7,false);plant(x,rz+5.4,false);}')
 s=s.replace('// Open-sided worker rest shelter','kneelingWorker(96,rows[0]+3.55,Math.PI,0x7c8d65,0xa97958);\n// Open-sided worker rest shelter')
 s=s.replace('camera.position.set(-5,5.4,-47);camera.rotation.y=-Math.PI/2;let yaw=-Math.PI/2,pitch=-.03',"camera.position.set(-4,5.4,-50);camera.rotation.set(-Math.PI/180,-166*Math.PI/180,0,'YXZ');let yaw=-166*Math.PI/180,pitch=-Math.PI/180")
 s=s.replace('camera.position.set(-5,playerHeight,-47);yaw=-Math.PI/2;pitch=0;','camera.position.set(-4,playerHeight,-50);yaw=-166*Math.PI/180;pitch=-Math.PI/180;')
 s=s.replace('if(order)zoneImage.data[i*4+3]=255*THREE.MathUtils.clamp((edu.reveal-order)*10,0,1);','if(order)zoneImage.data[i*4+3]=edu.part===3?(order===3?255:75):edu.part===2?(order<3?255:0):order===edu.part+1?255:0;')
 s=s.replace('7 stops · 2 min 02 s','6 stops · 2 min 25 s')
 s=s.replace('const plantLocations=[[],[]];','const plantLocations=[[],[]];\nconst previewMeshes=[],previewHardware=[];\nlet widePreview=false;\nfunction rememberLine(mesh,ids,locations){\n const indices=[];\n ids.forEach((id,j)=>{if(locations[id][1]===rows[1]-13)indices.push(j)});\n if(indices.length)previewMeshes.push({mesh,indices,original:mesh.instanceMatrix.array.slice()});\n}\nfunction setWidePreview(active){\n if(active===widePreview)return;\n widePreview=active;\n for(const {mesh,indices,original} of previewMeshes){\n  const matrix=mesh.instanceMatrix;\n  for(const j of indices){\n   const off=j*16;\n   if(active)matrix.array[off+13]=-200;\n   else matrix.array[off+13]=original[off+13];\n  }\n  matrix.needsUpdate=true;\n }\n for(const o of previewHardware)o.visible=!active;\n invalidateShadows();\n}')
 s=s.replace('mesh.setMatrixAt(j,o.matrix);});','mesh.setMatrixAt(j,o.matrix);});rememberLine(mesh,ids,locs);')
 s=s.replace('multiply(o.matrixWorld)));mesh.instanceMatrix','multiply(o.matrixWorld)));if(k===1)rememberLine(mesh,ids,plantLocations[k]);mesh.instanceMatrix')
 s=s.replace('contact.renderOrder=2;','rememberLine(contact,spots.map((_,j)=>j),spots);contact.renderOrder=2;')
 s=s.replace('beam([0,.13,z+offset],[100,.13,z+offset],.045,pipeMat);','const lateral=beam([0,.13,z+offset],[100,.13,z+offset],.045,pipeMat);if(z+offset===-8)previewHardware.push(lateral);')
 s=s.replace('box(.12,.09,.12,brass,x,.17,z+offset);','const tip=box(.12,.09,.12,brass,x,.17,z+offset);if(z+offset===-8)previewHardware.push(tip);')
 s=s.replace('if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh','if(previewHardware.includes(o)||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh')
 s=s.replace('if(edu.on&&edu.index===2)for(let i=0;i<zonePixels.length;i++){','if(edu.on&&edu.index===5)for(let i=0;i<zonePixels.length;i++){if(zonePixels[i]!==zoneRed)zonePixels[i]=zoneNight}\n if(edu.on&&edu.index===2)for(let i=0;i<zonePixels.length;i++){')
 s=s.replace('6 stops · 2 min 25 s','6 stops · 4 min 08 s')
 s=s.replace("bc.fillText(['!','⚡','!'][i],x,250);","if(i===1){bc.beginPath();bc.moveTo(x+16,177);bc.lineTo(x-24,223);bc.lineTo(x,223);bc.lineTo(x-12,261);bc.lineTo(x+29,208);bc.lineTo(x+5,208);bc.closePath();bc.fill()}else bc.fillText('!',x,250);")
 s=s.replace('facilities();\n',"facilities();\n// Fence-mounted wayfinding map. World +X runs right and +Z runs up the plan.\nfunction nurseryMap(){\n const c=document.createElement('canvas');c.width=1536;c.height=1024;\n const g=c.getContext('2d'),ink='#112f2b',teal='#137460',blue='#428cc1',amber='#f0bd51',red='#bf402a';\n function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}\n function txt(str,x,y,size,col=ink,align='left'){\n  g.textAlign=align;g.fillStyle=col;g.font='bold '+size+'px Arial';g.fillText(str,x,y);\n }\n function dot(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}\n rect(0,0,1536,1024,'#f8f6e9');rect(0,0,1536,142,ink);\n txt('Solar nursery',52,98,84,'white');txt('SITE MAP',1484,91,51,'#aeeacf','right');\n const X=x=>56+(x+10)*7.34,Y=z=>179+(72-z)*5.1;\n rect(50,173,878,797,ink);rect(56,179,866,785,'#dce4d3');\n for(const [i,z] of rows.entries()){\n  rect(X(0),Y(z+7),734,71,'#233f55');\n  for(let x=5;x<100;x+=5)rect(X(x),Y(z+7),2,71,'#819baa');\n  rect(X(0),Y(z+7),734,34,blue);\n  rect(X(0),Y(z-8),734,25,amber);\n  rect(X(43),Y(z)-20,104,40,ink);txt('0'+(i+1),X(50),Y(z)+13,36,'white','center');\n  dot(X(-4),Y(z),14,teal)\n }\n rect(56,Y(-36),866,112,'#c5b69a');txt('ACCESS ROAD',X(47),Y(-47)+13,39,ink,'center');\n rect(48,Y(-36),16,112,ink);txt('GATE',75,Y(-47)+13,32);\n const service=(x,w,label,col)=>{rect(X(x),Y(-59),w*7.34,92,col);txt(label,X(x+w/2),Y(-68)+14,40,'white','center')};\n service(2,20,'1',ink);service(27,28,'P','#466279');service(70,12,'2',teal);service(84,12,'3',teal);\n dot(X(64.7),Y(-77),28,'white');dot(X(64.7),Y(-77),21,red);\n const a=978;txt('Growing areas',a,228,50);\n for(const [j,col,name] of [[0,blue,'Under panels'],[1,amber,'Between panels'],[2,teal,'Water pump']]){\n  const y=302+69*j;if(j===2)dot(a+23,y-14,17,col);else rect(a,y-38,46,39,col);\n  txt(name,a+68,y,40)\n }\n rect(a,488,504,3,'#aebdb2');txt('Services',a,560,50);\n for(const [j,num,name] of [[0,'1','Electrical area'],[1,'P','Parking'],[2,'2','Restroom'],[3,'3','Rest shelter']]){\n  const y=629+67*j;txt(num,a+22,y,40,teal,'center');txt(name,a+68,y,40)\n }\n dot(a+22,916,22,red);txt('You are here',a+68,931,46,red);\n const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;\n box(8.12,5.49,.2,steel,64.7,4.6,-81.54);\n const face=new THREE.Mesh(new THREE.PlaneGeometry(7.96,5.31),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));\n face.position.set(64.7,4.6,-81.42);scene.add(face);\n for(const x of [61,68.4])box(.19,7.5,.27,steel,x,3.75,-81.8);\n facilityBounds.push([64.7,-81.58,4.08,.24]);\n}\nnurseryMap();\n")
 s=s.replace('let widePreview=false;','let widePreview=0;')
 s=s.replace('function setWidePreview(active){\n if(active===widePreview)return;\n widePreview=active;\n for(const {mesh,indices,original} of previewMeshes){\n  const matrix=mesh.instanceMatrix;\n  for(const j of indices){\n   const off=j*16;\n   if(active)matrix.array[off+13]=-200;\n   else matrix.array[off+13]=original[off+13];\n  }\n  matrix.needsUpdate=true;\n }\n for(const o of previewHardware)o.visible=!active;\n invalidateShadows();\n}\n','function setWidePreview(progress){\n progress=Math.round(progress*120)/120;\n if(progress===widePreview)return;\n for(const item of previewMeshes){\n  const {mesh,indices,original}=item,matrix=mesh.instanceMatrix;\n  if(!widePreview||!progress){\n   for(const j of indices)matrix.array[j*16+13]=progress?-200:original[j*16+13];\n   matrix.needsUpdate=true;\n  }\n  if(progress>0&&progress<1&&!item.ghost){\n   const mat=mesh.material.clone();mat.transparent=true;mat.depthWrite=false;\n   const ghost=new THREE.InstancedMesh(mesh.geometry,mat,indices.length);\n   indices.forEach((j,k)=>ghost.setMatrixAt(k,new THREE.Matrix4().fromArray(original,j*16)));\n   ghost.frustumCulled=false;ghost.renderOrder=2;scene.add(ghost);item.ghost=ghost;\n  }\n  if(item.ghost){item.ghost.material.opacity=mesh.material.opacity*(1-progress);item.ghost.visible=progress>0&&progress<1}\n }\n for(const o of previewHardware)o.visible=progress<.5;\n if(!widePreview||!progress||(progress<.5)!==(widePreview<.5))invalidateShadows();\n widePreview=progress;requestRender();\n}\n')
 s=s.replace(' if(edu.on&&edu.index===2)for(let i=0;i<zonePixels.length;i++){\n const c=zonePixels[i],order=c===zoneRed?3:c===zoneBlue?2:c===zoneYellow?1:0;\n if(order)zoneImage.data[i*4+3]=edu.part===3?(order===3?255:75):edu.part===2?(order<3?255:0):order===edu.part+1?255:0;\n }\n',' if(edu.on&&edu.index===2){\n  zonePixels.fill(zoneNight);\n  for(let j=0;j<ZH;j++){\n   const z=-82+(j+.5)/2;\n   const under=rows.some(r=>z>=r&&z<r+projection/2);\n   const between=rows.some((r,k)=>k>0&&z>=rows[k-1]+projection/2&&z<r-projection/2);\n   if(under&&edu.part!==1||between&&edu.part!==0)\n    zonePixels.fill(under?zoneBlue:zoneYellow,j*ZW+growingFirst,j*ZW+growingEnd);\n  }\n }\n')
 s=s.replace('6 stops · 4 min 08 s','6 stops · 3 min 26 s')
 s=s.replace('6 stops · 3 min 26 s','6 stops · 3 min 38 s')
 s=s.replace(' // Four of the nine existing jobs use the female rig variants; no extra workers.',' // Keep the original pose assignments stable when adding a worker.')
 s=s.replace(' geometry.setIndex(mustache?template.index:template.clean);'," geometry.setIndex(mustache?template.index:template.clean);\n if(pose==='notes'&&workerNumber===10){\n  // Raise this worker’s gaze toward the upper panel, keeping the writing pose.\n  const p=template.pos.clone(),n=template.normal.clone(),v=new THREE.Vector3();\n  const pivot=new THREE.Vector3(0,4.94,.17),axis=new THREE.Vector3(1,0,0);\n  for(let j=0;j<p.count;j++){\n   const tag=template.tags[j],weight=tag===0?THREE.MathUtils.smoothstep(p.getY(j),4.82,5.06):tag>=6&&tag<=9?1:0;\n   if(weight===0)continue;\n   const angle=-.13*weight,turn=new THREE.Vector3(0,1,0);\n   v.fromBufferAttribute(p,j).sub(pivot).applyAxisAngle(axis,angle).applyAxisAngle(turn,-.60*weight).add(pivot);\n   p.setXYZ(j,v.x,v.y,v.z);\n   v.fromBufferAttribute(n,j).applyAxisAngle(axis,angle).applyAxisAngle(turn,-.60*weight);\n   n.setXYZ(j,v.x,v.y,v.z);\n  }\n  geometry.setAttribute('position',p);geometry.setAttribute('normal',n);\n }")
 s=s.replace('// Open-sided worker rest shelter','worker(-1.25,-37.25,false,0x577d91,0x985e43,1.64);\n// Open-sided worker rest shelter')
 s=s.replace('6 stops · 3 min 38 s','6 stops · 3 min 45 s')
 s=s.replace('worker(-1.25,-37.25,false,0x577d91,0x985e43,1.64);','worker(-5,-61,false,0x577d91,0x985e43,1.94);')
 s=s.replace('applyAxisAngle(turn,-.60*weight)','applyAxisAngle(turn,.10*weight)')
 s=s.replace('if(edu.on&&edu.index===5)for(let i=0;i<zonePixels.length;i++){if(zonePixels[i]!==zoneRed)zonePixels[i]=zoneNight}','')
 s=s.replace('function setWidePreview(progress){\n progress=Math.round(progress*120)/120;\n if(progress===widePreview)return;\n for(const item of previewMeshes){\n  const {mesh,indices,original}=item,matrix=mesh.instanceMatrix;\n  if(!widePreview||!progress){\n   for(const j of indices)matrix.array[j*16+13]=progress?-200:original[j*16+13];\n   matrix.needsUpdate=true;\n  }\n  if(progress>0&&progress<1&&!item.ghost){\n   const mat=mesh.material.clone();mat.transparent=true;mat.depthWrite=false;\n   const ghost=new THREE.InstancedMesh(mesh.geometry,mat,indices.length);\n   indices.forEach((j,k)=>ghost.setMatrixAt(k,new THREE.Matrix4().fromArray(original,j*16)));\n   ghost.frustumCulled=false;ghost.renderOrder=2;scene.add(ghost);item.ghost=ghost;\n  }\n  if(item.ghost){item.ghost.material.opacity=mesh.material.opacity*(1-progress);item.ghost.visible=progress>0&&progress<1}\n }\n for(const o of previewHardware)o.visible=progress<.5;\n if(!widePreview||!progress||(progress<.5)!==(widePreview<.5))invalidateShadows();\n widePreview=progress;requestRender();\n}\n','function setWidePreview(progress){\n const count=Math.round(progress*32);\n if(count===widePreview*32)return;\n for(const {mesh,indices,original} of previewMeshes){\n  const matrix=mesh.instanceMatrix;\n  let dirty=false;\n  for(const j of indices){\n   const off=j*16,rank=1+Math.round((96-original[off+12])/3);\n   const y=rank<=count?-200:original[off+13];\n   if(matrix.array[off+13]!==y){matrix.array[off+13]=y;dirty=true}\n  }\n  if(dirty)matrix.needsUpdate=true;\n }\n for(const o of previewHardware)o.visible=count<32;\n widePreview=count/32;invalidateShadows();\n}\n')
 s=s.replace(" surface(steel,'agedZinc'"," // Recolor the red petals by line, preserving leaf, stem and pot colors at all detail levels.\n const bloomMaterials=new Set();\n for(const tile of plantTiles)if(tile.species===1)for(const m of tile.materials)bloomMaterials.add(m);\n for(const m of bloomMaterials){\n  const previous=m.onBeforeCompile,baseKey=m.customProgramCacheKey();\n  m.customProgramCacheKey=()=>baseKey+'-hibiscus-line';\n  m.onBeforeCompile=function(shader,renderer){\n   previous.call(this,shader,renderer);\n   shader.vertexShader='varying float flowerLine, flowerHeight;\\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n   flowerLine=0.; flowerHeight=position.y;\n   #ifdef USE_INSTANCING\n    float rowZ=instanceMatrix[3].z;\n    flowerLine=floor(mod(rowZ+34.5,26.)/2.);\n   #endif`);\n   shader.fragmentShader='varying float flowerLine, flowerHeight;\\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n   vec3 cFlower=diffuseColor.rgb;\n   float isPetal=smoothstep(.85,1.1,flowerHeight)*smoothstep(.045,.16,cFlower.r)*smoothstep(.12,.48,(cFlower.r-2.4*cFlower.g)/max(.001,cFlower.r));\n   vec3 hue=flowerLine<.5?vec3(1.37,.72,.045):flowerLine<1.5?vec3(1.45,.26,.55):vec3(1.18,.025,.065);\n   diffuseColor.rgb=mix(cFlower,hue*cFlower.r,isPetal);`);\n  };\n  m.needsUpdate=true;\n }\n surface(steel,'agedZinc'")
 s=s.replace('const count=Math.round(progress*32);','const count=progress?32:0;').replace('const off=j*16,rank=1+Math.round((96-original[off+12])/3);','const off=j*16;').replace('rank<=count?-200','count?-200')
 s=s.replace('function addPanelRow(z,index){',read(d/'array46.js')+'\nfunction addPanelRow(z,index){')
 s=s[:s.index(' // Panel assemblies as')]+""" const angle=Math.atan2(rise,projection);
 const group=new THREE.Group();group.position.set(0,low,z0);group.rotation.x=-angle;scene.add(group);
 pvTable(group,index);
"""+s[s.index(' // Centerline longitudinal'):]
 s=s.replace('t.repeat.set(20,4);underside','t.repeat.set(1,2);underside').replace('19°','19.8°')
 s=s[:s.index('cabinet(18,-68')]+s[s.index('// High-visibility alternating'):]
 s=s[:s.index('// Inverter skid details')]+read(d/'power46.js')+'\n'+s[s.index('function setMeasurements(v)'):]
 s=s.replace('if(x>2.5&&x<21.5', 'if(x>-2.75&&x<-.12&&rows.some(r=>Math.abs(z-r+4)<2.28))return false;\n if(x>2.5&&x<21.5')
 s=s.replace("perimeterTreeLine('near');perimeterTreeLine('far');","perimeterTreeLine('near');perimeterTreeLine('far');for(const t of treeSites)if(t.edge==='south'&&t.layer==='near'&&t.x>-9&&t.x<35)t.z-=23;")
 s=s.replace(' // Covered fresh water reservoir, foot pump, greywater cabinet and stainless basin.', ' // Plumbed wash basin.')
 s=s.replace("plaque(x,.97,z+.95,1.28,.35,['FOOT PUMP']);","plaque(x,.97,z+.95,1.28,.35,['HANDWASH']);").replace(' box(.55,.09,.32,dark,x,.1,z+1.1).rotation.x=-.16;','')
 s=s[:s.index(' box(1.33,1.37,.59,tank')]+""" box(.4,.37,.35,steelSink,x,3.47,-64.29);
 beam([x,3.47,-64.4],[x,3.47,-63.86],.066,steelSink);
"""+s[s.index(' beam([x,3.47,-63.86]'):]
 s=s[:s.index(' // Separate insulated dispenser')]+""" // Stainless pedestal drinking fountain
 const a=70.43,b=-67.7;
 box(1.98,.185,1.96,concrete,a-.04,.0275,b);
 box(1.21,2.67,1.26,steelSink,a,1.43,b);
 box(1.5,.17,1.49,steelSink,a,2.86,b);
 box(1.36,.021,1.36,dark,a,2.95,b);
 for(const t of [-1,1]){box(.08,.15,1.5,steelSink,a+t*.71,2.99,b);box(1.36,.15,.08,steelSink,a,2.99,b+t*.71)}
 cylinder(a,2.965,b,.135,.034,steelSink);
 beam([a-.39,2.96,b+.22],[a-.39,3.24,b+.22],.076,steelSink);
 beam([a-.39,3.24,b+.22],[a-.24,3.31,b+.22],.065,steelSink);
 box(.42,.21,.11,blue,a+.27,2.47,b+.66);
 plaque(a,1.76,b+.64,1.15,.59,['DRINKING WATER','AGUA POTABLE']);
"""+s[s.index(' facilityBounds.push([a-.1,b+.08'):]
 s=s.replace('facilities();\n// Fence-mounted','facilities();\n'+read(d/'site47.js')+'\n// Fence-mounted')
 s=s.replace('new ResizeObserver(resize).observe(viewport);',read(d/'net47.js')+'\nnew ResizeObserver(resize).observe(viewport);')
 write(root/'css/app.css',read(root/'css/app.css')+'\n'+read(d/'net47.css'))
 s=s.replace('6 stops · 3 min 45 s','7 stops · 6 min 18 s').replace('const chapters=[',read(d/'guide48.js')+'\nconst chapters=[')
 write(root/'css/app.css',read(root/'css/app.css')+'\n'+read(d/'guide48.css'))
 s=s.replace('dot(X(64.7),Y(-77)','dot(X(-5),Y(-71.1)').replace('face.position.set(64.7,4.6,-81.42);scene.add(face);',"""face.rotation.y=Math.PI/2;face.position.set(-9.62,4,-71.1);scene.add(face);
 box(.2,5.49,8.12,steel,-9.75,4,-71.1);
 for(const z of [-74.7,-67.5])box(.2,6.73,.17,steel,-9.88,3.365,z);
 facilityBounds.push([-9.73,-71.1,.27,4.08]);""")
 s=s.replace('nurseryMap();', 'nurseryMap();'+read(d/'boards410.js'))
 s=s.replace('function measurementView(',read(d/'aisle410.js')+'\nfunction measurementView(')
 write(root/'js/main.js',s)
if __name__=='__main__':apply('.','../base')
