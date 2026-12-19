// Agrivoltaic Solar Nursery walkthrough - application module.
// Extracted from solar_nursery_walkthrough.html; see README.md for structure.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js';
import {preloadAssets} from './preload.js';
import MANIFEST from './asset-manifest.js';
// Download every model, texture and geometry file in parallel before the scene is
// built; the loading bar follows the bytes actually received (0-70 %).
const {url:ASSET,json:GEO}=await preloadAssets(MANIFEST,new URL('../',import.meta.url));
document.querySelector('#settingsToggle').onclick=()=>{document.body.classList.remove('clean');document.body.classList.toggle('settings');document.exitPointerLock?.()};document.querySelector('#closeSettings').onclick=()=>document.body.classList.remove('settings');document.querySelector('#cleanToggle').onclick=()=>{document.body.classList.toggle('clean');document.body.classList.remove('settings');document.querySelector('#cleanToggle').textContent=document.body.classList.contains('clean')?'Show controls':'Immersive'};document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('settings','clean');document.querySelector('#cleanToggle').textContent='Immersive'}});

// Shared soil/compost maps (loaded once, cloned per material).
const asset_0=ASSET.soil_map;
const asset_1=ASSET.soil_normalMap;
const asset_2=ASSET.soil_roughnessMap;
const viewport=document.querySelector('#viewport'),prompt=document.querySelector('#prompt'),crosshair=document.querySelector('#crosshair'),status=document.querySelector('#status'),measurePanel=document.querySelector('#measurePanel');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xb9cbd0);scene.fog=new THREE.Fog(0xb9cbd0,145,330);
const camera=new THREE.PerspectiveCamera(65,1,.1,600);camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;viewport.prepend(renderer.domElement);
let renderDirty=true;function requestRender(){renderDirty=true;}
function invalidateShadows(){renderer.shadowMap.needsUpdate=true;requestRender();}
const ambient=new THREE.HemisphereLight(0xe7f0f0,0x64604b,1.55);scene.add(ambient);
const sun=new THREE.DirectionalLight(0xfff1d9,2.15);sun.position.set(-45,85,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
// Procedural photographic surface maps: irregular color/noise rather than flat game-like materials.
function noiseTexture(base,spots,count=18000,size=1024){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,size,size);for(let i=0;i<count;i++){const r=spots[0]+Math.random()*spots[1],a=.025+Math.random()*.12;x.globalAlpha=a;x.fillStyle=Math.random()>.5?spots[2]:spots[3];x.beginPath();x.arc(Math.random()*size,Math.random()*size,r,0,Math.PI*2);x.fill()}x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const grassMap=noiseTexture('#697d4e',[.4,3,'#b2a36b','#263f2d'],24000),dirtMap=noiseTexture('#8b8068',[.5,5,'#b9a987','#514838'],18000),roadMap=noiseTexture('#77766e',[.3,2,'#b2aea0','#343a38'],22000),panelMap=noiseTexture('#142f43',[.2,1.3,'#78909a','#071a2b'],10000);
const grass= new THREE.MeshStandardMaterial({map:grassMap,bumpMap:grassMap,bumpScale:.09,color:0xffffff,roughness:1}),grass2=mat(0x78845a),soil=new THREE.MeshStandardMaterial({map:dirtMap,bumpMap:dirtMap,bumpScale:.07,roughness:1}),steel=mat(0x626966,.83,.48),steelLight=mat(0x9da29c,.72,.38),dark=mat(0x142c3c,.5,.35),cell=new THREE.MeshStandardMaterial({map:panelMap,color:0x9bb0bd,roughness:.72,metalness:.12}),roadMat=new THREE.MeshStandardMaterial({map:roadMap,bumpMap:roadMap,bumpScale:.06,roughness:1}),concrete=mat(0x85847b,.95),white=mat(0xe7e3d7),blue=mat(0x397ca0);
const geometryCache=new Map();
function cachedGeometry(C,...args){const key=C.name+':'+args.join(',');let g=geometryCache.get(key);if(!g){g=new C(...args);geometryCache.set(key,g);}return g;}
function box(w,h,d,material,x,y,z,cast=true){const m=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m}
function beam(a,b,r,material=steel){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const m=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,r,r,v.length(),8),material);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());m.castShadow=true;scene.add(m);return m}
let metricUnits=false;function unitText(t){return metricUnits?t.replace(/(\d+(?:\.\d+)?)\s*ft²/g,(_,n)=>(Number(n)*.09290304).toFixed(3)+' m²').replace(/(\d+(?:\.\d+)?)\s*ft\b/g,(_,n)=>(Number(n)*.3048).toFixed(2)+' m').replace(/(\d+(?:\.\d+)?)\s*in\b/g,(_,n)=>(Number(n)*2.54).toFixed(1)+' cm'):t;}let solidLabels=true;const labelBackground=()=>solidLabels?'#26343b':'#26343b99';function textSprite(text,color='#ffffff',bg='#12232bdd'){const c=document.createElement('canvas');c.width=512;c.height=100;const x=c.getContext('2d');x.fillStyle=bg;x.beginPath();x.roundRect(4,4,504,92,16);x.fill();x.font='bold 30px Arial, sans-serif';x.textAlign='center';x.fillStyle=color;x.fillText(unitText(text),256,64,490);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.userData.labelText=text;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:true,depthWrite:false,transparent:true,alphaTest:.02,toneMapped:false}));s.scale.set(12,2.35,1);return s}
// Public-domain photographic PBR textures; procedural fallback if unavailable.
const assetManager=new THREE.LoadingManager();let assetsFinished=false,assetErrors=0;const loadStage=document.getElementById('loadStage'),loadBar=document.getElementById('loadBar');assetManager.onStart=()=>{assetsFinished=false;};assetManager.onProgress=(url,n,total)=>{loadBar.value=Math.max(loadBar.value,70+15*n/total);loadStage.textContent=`Decoding models and textures… ${n}/${total}`;};assetManager.onError=()=>{assetErrors++;};assetManager.onLoad=()=>{assetsFinished=true;};const photoLoader=new THREE.TextureLoader(assetManager);photoLoader.setCrossOrigin('anonymous');
const sharedPhotoLoads=new Map();
function loadSharedPhoto(url,onLoad,_progress,onError){
 let entry=sharedPhotoLoads.get(url);
 if(entry){if(entry.texture)onLoad(entry.texture.clone());else if(entry.error)onError?.(entry.error);else entry.waiters.push([onLoad,onError]);return;}
 entry={waiters:[[onLoad,onError]],texture:null,error:null};sharedPhotoLoads.set(url,entry);
 photoLoader.load(url,t=>{entry.texture=t;for(const [ok] of entry.waiters)ok(t.clone());entry.waiters=[];},undefined,e=>{entry.error=e;for(const [,fail] of entry.waiters)fail?.(e);entry.waiters=[];});
}

function photoMaterial(material,asset,repeat){for(const [suffix,slot] of [['diff','map'],['nor_gl','normalMap'],['rough','roughnessMap']]){const ext=suffix==='diff'?'jpg':'png';const url=`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${asset}/${asset}_${suffix}_1k.jpg`;photoLoader.load(url,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(slot==='map')t.colorSpace=THREE.SRGBColorSpace;material[slot]=t;if(slot==='normalMap'){material.bumpMap=null;material.normalScale.set(.65,.65)}material.needsUpdate=true},undefined,()=>{});}}

grassMap.repeat.set(10,13);dirtMap.repeat.set(8,8);roadMap.repeat.set(1,1);panelMap.repeat.set(2,2);
// Keep the detailed farm floor within the actual navigable boundary. The exterior
// terrain is a cheap, natural grass surface rather than more gravel.
const ground=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,118,154),grass);ground.rotation.x=-Math.PI/2;ground.position.set(49,-.08,-5);ground.receiveShadow=true;scene.add(ground);
const exteriorGrassMap=grassMap.clone();exteriorGrassMap.repeat.set(29,25);exteriorGrassMap.needsUpdate=true;
const exteriorGround=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,520,460),new THREE.MeshStandardMaterial({map:exteriorGrassMap,color:0xa5b397,roughness:1}));
exteriorGround.rotation.x=-Math.PI/2;exteriorGround.position.set(49,-.11,-5);exteriorGround.receiveShadow=false;scene.add(exteriorGround);
// Subtle distant tree line and humid Florida sky haze.
const skyGeo=cachedGeometry(THREE.SphereGeometry,480,32,18);const skyMat=new THREE.MeshBasicMaterial({color:0xb8cbd2,side:THREE.BackSide,fog:false});const skyMesh=new THREE.Mesh(skyGeo,skyMat);scene.add(skyMesh);
const assetStatus=document.createElement("div");assetStatus.style.cssText="font-size:11px;color:#c9d8df";status.after(assetStatus);let loaded=0,failed=0;function report(ok){ok?loaded++:failed++;assetStatus.textContent=`Assets: ${loaded}/45 loaded${failed?` · ${failed} failed`:""}`;}
photoLoader.load(ASSET.steel_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;for(const m of [steel,steelLight]){m.map=t;m.color.set(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;}report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.steel_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;for(const m of [steel,steelLight]){m.normalMap=t;m.color.set(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;}report(true);},undefined,()=>report(false));
// GPU memory: roughness (G) and metalness (B) are packed into one texture instead of two
// 2048x2048 uploads. Both source maps are grayscale, so the sampled values are unchanged.
const steelPack={};
function packSteelMaps(){if(!steelPack.rough||!steelPack.metal)return;const w=steelPack.rough.width,h=steelPack.rough.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(steelPack.rough,0,0);const rm=g.getImageData(0,0,w,h);g.drawImage(steelPack.metal,0,0);const mm=g.getImageData(0,0,w,h);for(let i=2;i<rm.data.length;i+=4)rm.data[i]=mm.data[i];g.putImageData(rm,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;for(const m of [steel,steelLight]){m.roughnessMap=t;m.metalnessMap=t;m.color.set(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;}requestRender();}
photoLoader.load(ASSET.steel_roughnessMap,t=>{steelPack.rough=t.image;packSteelMaps();report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.steel_metalnessMap,t=>{steelPack.metal=t.image;packSteelMaps();report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.cell_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;cell.map=t;cell.color.set(0xffffff);cell.roughness=.48;cell.metalness=.08;cell.needsUpdate=true;report(true);},undefined,()=>report(false));
new EXRLoader(assetManager).load(ASSET.hdri,t=>{t.mapping=THREE.EquirectangularReflectionMapping;scene.environment=t;scene.environmentIntensity=.3;scene.background=t;scene.backgroundIntensity=.65;scene.remove(skyMesh);updateSun();report(true);},undefined,()=>report(false));

photoLoader.load(ASSET.grass_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...[29.5,38.13]);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;grass.map=t;grass.bumpMap=null;grass.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.grass_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...[29.5,38.13]);t.anisotropy=8;grass.normalMap=t;grass.bumpMap=null;grass.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.grass_roughnessMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...[29.5,38.13]);t.anisotropy=8;grass.roughnessMap=t;grass.bumpMap=null;grass.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.roadMat_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;roadMat.map=t;roadMat.bumpMap=null;roadMat.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.roadMat_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=8;roadMat.normalMap=t;roadMat.normalScale.set(.38,.38);roadMat.bumpMap=null;roadMat.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.roadMat_roughnessMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=8;roadMat.roughnessMap=t;roadMat.bumpMap=null;roadMat.needsUpdate=true;report(true);},undefined,()=>report(false));
const underside=mat(0xffffff,.88,.12);photoLoader.load(ASSET.underside_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(20,4);underside.map=t;underside.needsUpdate=true;report(true)},undefined,()=>report(false));
const tuftMat=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,alphaTest:.38,roughness:1});photoLoader.load(ASSET.tuftMat_map,t=>{t.colorSpace=THREE.SRGBColorSpace;tuftMat.map=t;tuftMat.needsUpdate=true;report(true)},undefined,()=>{tuftMat.visible=false;report(false)});
// Grass tufts
// Sparse grass tufts only in the immediate exterior strip. No costly grass carpet beyond the tree line.
const tufts=new THREE.InstancedMesh(cachedGeometry(THREE.PlaneGeometry,1,1),tuftMat,1800);const dummy=new THREE.Object3D();let n=0;
for(let i=0;i<900;i++){const edge=i%4,t=Math.random(),d=1+Math.random()*17;let x,z;
 if(edge===0){x=-10-d;z=-82+t*154;}else if(edge===1){x=108+d;z=-82+t*154;}else if(edge===2){x=-10+t*118;z=-82-d;}else{x=-10+t*118;z=72+d;}
 if(x< -10&&z>=-60&&z<=-34)continue;
 const h=.25+Math.random()*.60;for(let j=0;j<2;j++){dummy.position.set(x,h/2,z);dummy.rotation.set(0,i*2.399+j*Math.PI/2,0);dummy.scale.set(h*.9,h,1);dummy.updateMatrix();tufts.setMatrixAt(n++,dummy.matrix);}
}
tufts.count=n;tufts.receiveShadow=false;tufts.castShadow=false;scene.add(tufts);
// Compacted, dusty dirt road: plane surfaces meet the terrain instead of appearing as raised slabs.
// The microscopic gravel texture is still photographic; the macro layer adds irregular tire wear.
const roadSurfaceY=-.065,roadSurfaces=[],roadWearSurfaces=[],parkingMarks=[];
const roadWearMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const parkingWearMaterial=roadWearMaterial.clone();roadWearMaterial.visible=parkingWearMaterial.visible=false;
photoLoader.load(ASSET.roadWearMaterial_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;roadWearMaterial.map=t;roadWearMaterial.visible=true;roadWearMaterial.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.parkingWearMaterial_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;parkingWearMaterial.map=t;parkingWearMaterial.visible=true;parkingWearMaterial.needsUpdate=true;report(true);},undefined,()=>report(false));
function dirtyRoad(w,d,x,z,isMain=false){
 // Slightly irregular shoulders, using a few extra vertices rather than raised edges.
 const g=new THREE.PlaneGeometry(w,d,Math.ceil(w/2),1),p=g.attributes.position;for(let i=0;i<p.count;i++){
  const xx=p.getX(i),edge=p.getY(i)>0?1:-1;const irregular=.105*Math.sin(xx*.65+edge*1.8)+.07*Math.sin(xx*1.9+edge);
  p.setY(i,p.getY(i)+irregular);
 }
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 const worn=g.clone(),uv=g.attributes.uv;
 // Repeat each four feet in both directions, independent of the apron dimensions.
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/4,uv.getY(i)*d/4);
 const base=new THREE.Mesh(g,roadMat);base.name=isMain?'Compacted dirt access road':'Gravel/dirt parking surface';base.rotation.x=-Math.PI/2;base.position.set(x,roadSurfaceY,z);base.receiveShadow=true;scene.add(base);roadSurfaces.push(base);
 const wear=new THREE.Mesh(worn,isMain?roadWearMaterial:parkingWearMaterial);wear.rotation.x=-Math.PI/2;wear.position.set(x,roadSurfaceY+.004,z);wear.receiveShadow=true;wear.renderOrder=1;scene.add(wear);roadWearSurfaces.push(wear);
}
dirtyRoad(118,22,49,-47,true);
dirtyRoad(65,19,28,-68);dirtyRoad(28,17,83,-67);
// Main access road is unpaved: no asphalt-style center stripe. Keep faint parking-bay
// marks for orientation, in a muted dusty limestone color rather than bright paint.
const parkingMarkMat=new THREE.MeshStandardMaterial({color:0xd2c8ae,roughness:1,transparent:true,opacity:.54,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function parkingMark(w,d,x,z){const m=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,w,d),parkingMarkMat);m.rotation.x=-Math.PI/2;m.position.set(x,roadSurfaceY+.011,z);m.receiveShadow=true;m.renderOrder=2;scene.add(m);parkingMarks.push(m);}
for(let x=27;x<=56;x+=9)parkingMark(.12,18,x,-68);parkingMark(65,.15,28,-77);
// Perimeter fence: visible mesh and collision boundary.
const fenceMat=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.35,roughness:.85});photoLoader.load(ASSET.fenceMat_map,t=>{t.colorSpace=THREE.SRGBColorSpace;fenceMat.map=t;fenceMat.needsUpdate=true;report(true)},undefined,()=>report(false));
for(const z of [-82,72]){for(let x=-10;x<=108;x+=8){beam([x,0,z],[x,6,z],.15,fenceMat)}beam([-10,5.7,z],[108,5.7,z],.085,fenceMat);beam([-10,1.2,z],[108,1.2,z],.065,fenceMat)}
for(const x of [-10,108]){for(let z=-82;z<=72;z+=8)beam([x,0,z],[x,6,z],.15,fenceMat);beam([x,5.7,-82],[x,5.7,72],.085,fenceMat);beam([x,1.2,-82],[x,1.2,72],.065,fenceMat)}

// Diagonal cross braces on perimeter fence bays; leave the closed entrance gate unobstructed.
for(const z of [-82,72])for(let x=-10;x<108;x+=8){const e=Math.min(x+8,108);beam([x,1.2,z],[e,5.7,z],.075,fenceMat);beam([x,5.7,z],[e,1.2,z],.075,fenceMat);}
for(const x of [-10,108])for(let z=-82;z<72;z+=8){const e=Math.min(z+8,72);if(x===-10&&z< -36&&e> -58)continue;beam([x,1.2,z],[x,5.7,e],.075,fenceMat);beam([x,5.7,z],[x,1.2,e],.075,fenceMat);}
// 4 solar rows. Each row is 100 ft long; 14 ft projected panel width + 12 ft open lane.
const panelSurface=14.88,projection=14,rise=Math.sqrt(panelSurface**2-projection**2),low=2,high=low+rise,rows=[-21,5,31,57],rowLength=100;
const panels=[];
function addPanelRow(z,index){
 const z0=z-projection/2,z1=z+projection/2;
 // underside zones in contrasting ground tints, not raised geometry
 const zone=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,rowLength,6.5),new THREE.MeshStandardMaterial({color:0xb58a39,roughness:1,transparent:true,opacity:.035,depthWrite:false}));zone.rotation.x=-Math.PI/2;zone.position.set(50,.015,z+3.75);scene.add(zone);
 // Panel assemblies as 5 longitudinal structural bays, continuous 100 ft table.
 const angle=Math.atan2(rise,projection);
 const group=new THREE.Group();group.position.set(0,low,z0);group.rotation.x=-angle;scene.add(group);
 // local panel plane spans 100 x 14.88; local y rises with z due rotation
 const deck=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,rowLength,.16,panelSurface),[steel,steel,steel,underside,steel,steel]);deck.position.set(50,0,panelSurface/2);deck.castShadow=true;deck.receiveShadow=true;group.add(deck);
 // modules: 10 columns along length x 4 across slope
 for(let ix=0;ix<10;ix++)for(let iz=0;iz<4;iz++){
  const m=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,9.65,.055,3.58),cell);m.position.set(5+ix*10,.105,1.86+iz*3.72);m.castShadow=true;m.receiveShadow=true;group.add(m);
  // cell grid lines
  for(let k=1;k<1;k++){const ln=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.012,.008,3.5),steelLight);ln.position.set(5+ix*10-4.8+k*1.6,.137,1.86+iz*3.72);group.add(ln)}
 }
 // perimeter rails
 for(const zz of [0,panelSurface]){const rail=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,rowLength,.12,.12),steelLight);rail.position.set(50,-.13,zz);group.add(rail)}
 for(const xx of [0,rowLength]){const rail=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.12,.12,panelSurface),steelLight);rail.position.set(xx,-.13,panelSurface/2);group.add(rail)}
 // Centerline longitudinal torque tube below panel
 beam([0,low+rise/2-.23,z],[100,low+rise/2-.23,z],.13,steel);
 // Central support bents: single centered line under panel, spaced along 25 ft bays.
 for(const x of [8,32,56,80,96]){
  const railY=dz=>low+rise/2+(rise/projection)*dz-.23;
  const top=railY(0);
  beam([x,.2,z],[x,top,z],.19,steel);
  // transverse cap at centerline
  beam([x,railY(-6.8),z-6.8],[x,railY(6.8),z+6.8],.12,steelLight);
  // V bracing centered below the panel, attached to central post/cap
  beam([x,.8,z],[x,railY(-2.3),z-2.3],.085,steel);
  beam([x,.8,z],[x,railY(2.3),z+2.3],.085,steel);
  box(1.3,.25,1.3,concrete,x,.12,z,false);
 }
 // Labels
 // Array labels omitted to keep the view unobstructed.
 panels.push({z,z0,z1});
}
rows.forEach(addPanelRow);

// Nursery inventory: 10-inch diameter pots, arranged in straight production rows.
const nurseryObstacles=[];
const potMat=mat(0x292a25,1), compost=mat(0x45372a,1), stemMat=mat(0x53633a,1);
loadSharedPhoto(asset_0,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,3);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;soil.map=t;soil.color.set(0xffffff);soil.bumpMap=null;soil.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_0,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;compost.map=t;compost.color.set(0xffffff);compost.bumpMap=null;compost.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_1,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,3);t.anisotropy=4;soil.normalMap=t;soil.color.set(0xffffff);soil.bumpMap=null;soil.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_1,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;compost.normalMap=t;compost.color.set(0xffffff);compost.bumpMap=null;compost.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_2,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,3);t.anisotropy=4;soil.roughnessMap=t;soil.color.set(0xffffff);soil.bumpMap=null;soil.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_2,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;compost.roughnessMap=t;compost.color.set(0xffffff);compost.bumpMap=null;compost.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.concrete_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;concrete.map=t;concrete.color.set(0xffffff);concrete.bumpMap=null;concrete.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.concrete_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;concrete.normalMap=t;concrete.color.set(0xffffff);concrete.bumpMap=null;concrete.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.concrete_roughnessMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;concrete.roughnessMap=t;concrete.color.set(0xffffff);concrete.bumpMap=null;concrete.needsUpdate=true;report(true);},undefined,()=>report(false));
const leafMats=[0x345c30,0x426e35,0x567b3a,0x264b29,0x688448].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.88,side:THREE.DoubleSide}));
const flowerMats=[0xbd343e,0xd35b51,0xe69a57].map(c=>mat(c,.85));
const potGeo=cachedGeometry(THREE.CylinderGeometry,10/24,.29,.68,16,1,true), soilGeo=new THREE.CircleGeometry(.385,16);
const leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.24,.06,.24,-.19,.11,.52,0,.13,.83,.19,.11,.52,.24,.06,.24,0,.14,.38],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();
const plantLocations=[[],[]];
const batches=new Map();function inst(geo,material,pos,rot,scale){const key=geo.uuid+material.uuid;if(!batches.has(key))batches.set(key,{geo,material,items:[]});const o=new THREE.Object3D();o.position.set(...pos);o.rotation.set(...rot);o.scale.set(...scale);o.updateMatrix();batches.get(key).items.push(o.matrix.clone());}
const petalGeo=cachedGeometry(THREE.SphereGeometry,1,7,5), stalkGeo=cachedGeometry(THREE.CylinderGeometry,.018,.025,1,5);
function plant(x,z,hib){plantLocations[hib?1:0].push([x,z]);nurseryObstacles.push([x,z,.54]);inst(potGeo,potMat,[x,.34,z],[0,0,0],[1,1,1]);inst(soilGeo,compost,[x,.65,z],[-Math.PI/2,0,0],[1,1,1]);const h=hib?1.65+Math.random()*.4:.65+Math.random()*.35;inst(stalkGeo,stemMat,[x,.65+h/2,z],[0,0,0],[1,h,1]);for(let j=0;j<(hib?19:10);j++){const a=j*2.399+Math.random()*.4,r=hib?.18:.09,y=.7+h*(hib?(.25+.75*Math.random()):(.3+.4*Math.random()));const k=hib?.45+Math.random()*.25:.8+Math.random()*.45;inst(leafGeo,leafMats[j%5],[x+Math.sin(a)*r,y,z+Math.cos(a)*r],[-.35-Math.random()*.6,a,0],[k,k,k]);}if(hib)for(let j=0;j<3;j++){const a=j*2.1+x,fx=x+.38*Math.cos(a),fz=z+.38*Math.sin(a),fy=.65+h-.1*j;for(let k=0;k<5;k++){const b=k*2*Math.PI/5;inst(petalGeo,flowerMats[Math.floor(x)%3],[fx+.105*Math.cos(b),fy,fz+.105*Math.sin(b)],[0,-b,0],[.14,.035,.09]);}inst(petalGeo,matFlowerCenter,[fx,fy+.06,fz],[0,0,0],[.035,.09,.035]);}}
const matFlowerCenter=mat(0xe6bc49,.9);
for(const rz of rows){for(let x=3;x<98;x+=3){plant(x,rz+2.0,false);plant(x,rz+3.7,false);plant(x,rz+5.4,false);}}
for(const rz of rows)for(let x=3;x<98;x+=3){plant(x,rz-9.0,true);plant(x,rz-11.0,true);plant(x,rz-13.0,true);}

const fallbackPlants=[];
for(const {geo,material,items} of batches.values()){const mesh=new THREE.InstancedMesh(geo,material,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);fallbackPlants.push(mesh);}

// Load embedded plant models, retaining procedural plants if either fails.
const gltfLoader=new GLTFLoader(assetManager);
const modelData=GEO.modelData;
function loadPlant(data){return new Promise((resolve,reject)=>gltfLoader.load(data,resolve,undefined,reject));}
// v2.0.1: original vertices and textures remain available. Simplified indices generated
// offline using meshoptimizer; mid/far colors and impostor atlas are baked from original diffuse maps.
const plantLODAssets=GEO.plantLODAssets;
const optimizedHibiscusLevels=GEO.optimizedHibiscusLevels;
const plantTiles=[],plantBillboardReady=[false,false];
const plantBillboardMaterials=plantLODAssets.map((asset,k)=>{
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0,side:THREE.DoubleSide,alphaTest:.42,depthWrite:true});
 photoLoader.load(asset.atlas,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());m.map=t;m.needsUpdate=true;plantBillboardReady[k]=true;requestRender();},undefined,()=>{console.warn('Distant plant image unavailable; using 3D far detail.');});
 return m;
});
function plantBillboardGeometry(bounds){
 const [xmin,ymin,zmin]=bounds.min,[xmax,ymax,zmax]=bounds.max,xc=(xmin+xmax)/2,zc=(zmin+zmax)/2;
 // Two orthogonal, alpha-cutout cards: front and side baked from the original model. 
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([
  xmin,ymin,zc,xmax,ymin,zc,xmax,ymax,zc,xmin,ymax,zc,
  xc,ymin,zmax,xc,ymin,zmin,xc,ymax,zmin,xc,ymax,zmax],3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute([
  0,0,.5,0,.5,1,0,1, .5,0,1,0,1,1,.5,1],2));
 g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
const graphicsProfiles={
 original:{pixel:2,shadow:2048,thresholds:[Infinity,Infinity,Infinity,Infinity]},
 high:{pixel:2,shadow:2048,thresholds:[8,30,58,104]},
 balanced:{pixel:1.35,shadow:1024,thresholds:[0,21,42,80]},
 performance:{pixel:1,shadow:512,thresholds:[0,14,29,58]}
};
let graphicsQuality=matchMedia('(pointer:coarse)').matches?'balanced':'high';
function updatePlantLOD(force=false){
 const p=graphicsProfiles[graphicsQuality];let changed=false;
 for(const tile of plantTiles){
  const horizontal=Math.hypot(Math.max(0,Math.abs(camera.position.x-tile.x)-tile.halfX),Math.max(0,Math.abs(camera.position.z-tile.z)-tile.halfZ)),height=Math.abs(camera.position.y),d=Math.hypot(horizontal,height);
  let level=p.thresholds.findIndex(t=>d<t);if(level===-1)level=4;
  // Avoid illusory flat plants when viewed steeply from above.
  const billboardOK=plantBillboardReady[tile.species]&&!(height>18&&height>horizontal*.6);
  if(level===4&&!billboardOK)level=3;
  // Hysteresis for adjacent resolution levels; never retain cards when viewing from above.
  if(!force&&Math.abs(level-tile.level)===1&&!(tile.level===4&&!billboardOK)){
   const boundary=p.thresholds[Math.min(level,tile.level)];
   if(Math.abs(d-boundary)<2.5)level=tile.level;
  }
  if(level!==tile.level){tile.mesh.geometry=tile.geometries[level];tile.mesh.material=tile.materials[level];tile.level=level;changed=true;}
 }
 if(changed)invalidateShadows();
}

// v2.7: compact plant mesh buffers, generated from the supplied hibiscus OBJ.
// Pot diameter = 10 inches; geometry in feet. Preserve crop placement/collisions.
function addOptimizedHibiscus(additions){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 const levels=optimizedHibiscusLevels.map(d=>{
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(decode(d.p)),v=>v/4096),3));
  g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(decode(d.n)),3,true));
  g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(decode(d.c)),3,true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(decode(d.i)),1));
  g.computeBoundingBox();g.computeBoundingSphere();return g;
 });
 levels.push(plantBillboardGeometry(plantLODAssets[1].bounds));
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0,side:THREE.DoubleSide});
 const materials=[material,material,material,material,plantBillboardMaterials[1]];
 const locs=plantLocations[1],tiles=new Map();
 locs.forEach(([x,z],i)=>{const key=Math.floor(x/24)+':'+Math.floor((z+18)/12);if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(i);});
 for(const ids of tiles.values()){
  const xs=ids.map(i=>locs[i][0]),zs=ids.map(i=>locs[i][1]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
  const mesh=new THREE.InstancedMesh(levels[0],material,ids.length);
  ids.forEach((id,j)=>{const [x,z]=locs[id],o=new THREE.Object3D();o.position.set(x,0,z);o.rotation.y=Math.random()*Math.PI*2;o.updateMatrix();mesh.setMatrixAt(j,o.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.boundingSphere.radius*=1.03;
  mesh.castShadow=mesh.receiveShadow=true;additions.push(mesh);
  plantTiles.push({mesh,geometries:levels,materials,species:1,x:(xmin+xmax)/2,z:(zmin+zmax)/2,halfX:(xmax-xmin)/2,halfZ:(zmax-zmin)/2,level:0});
 }
}

let introPlantsReady=false;
Promise.all(modelData.map(loadPlant)).then(models=>{
 const additions=[];
 models.forEach((g,k)=>{
  const root=g.scene;root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(root);
  // Estimate pot rim from lower portion of the mesh, then normalize to 10 inches.
  const points=[];root.traverse(o=>{if(o.isMesh){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(v.y<bounds.min.y+(bounds.max.y-bounds.min.y)*.30)points.push(v);}}});
  const pb=new THREE.Box3().setFromPoints(points),potCenter=pb.getCenter(new THREE.Vector3());
  const potRadius=Math.max(...points.map(p=>Math.hypot(p.x-potCenter.x,p.z-potCenter.z)));
  const scale=(5/12)/Math.max(.001,potRadius);
  // Crop coordinates are the center of the actual pot, not the foliage bounding box.
  const matrices=plantLocations[k].map(([x,z])=>{const o=new THREE.Object3D();o.position.set(x,0,z);o.rotation.y=Math.random()*Math.PI*2;o.scale.setScalar(scale);o.updateMatrix();return o.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(-potCenter.x,-bounds.min.y,-potCenter.z));});
  // Spatially split each species into crop-row tiles for frustum culling.
  const tiles=new Map();
  plantLocations[k].forEach(([x,z],i)=>{const key=Math.floor(x/24)+':'+Math.floor((z+18)/12);if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(i);});
  root.traverse(o=>{if(!o.isMesh)return;const full=o.geometry,asset=plantLODAssets[k];
   const colors=new THREE.BufferAttribute(Uint8Array.from(atob(asset.colors),c=>c.charCodeAt(0)),3,true);
   const levels=[full,...asset.indices.map((data,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',full.attributes.position);g.setAttribute('normal',full.attributes.normal);
    if(i===0)g.setAttribute('uv',full.attributes.uv);else g.setAttribute('color',colors);
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer),1));g.computeBoundingBox();g.computeBoundingSphere();return g;}),plantBillboardGeometry(asset.bounds)];
   // Baked diffuse vertex colors avoid atlas-seam streaking on heavily decimated triangles.
   const reducedMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:o.material.side});
   const materials=[o.material,o.material,reducedMaterial,reducedMaterial,plantBillboardMaterials[k]];
   for(const ids of tiles.values()){
    const xs=ids.map(i=>plantLocations[k][i][0]),zs=ids.map(i=>plantLocations[k][i][1]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
    const mesh=new THREE.InstancedMesh(full,o.material,ids.length);ids.forEach((i,j)=>mesh.setMatrixAt(j,matrices[i].clone().multiply(o.matrixWorld)));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.boundingSphere.radius*=1.03;mesh.castShadow=true;mesh.receiveShadow=true;additions.push(mesh);
    plantTiles.push({mesh,geometries:levels,materials,species:k,x:(xmin+xmax)/2,z:(zmin+zmax)/2,halfX:(xmax-xmin)/2,halfZ:(zmax-zmin)/2,level:0});
   }
  });
 });
 addOptimizedHibiscus(additions);
 additions.forEach(m=>scene.add(m));fallbackPlants.forEach(m=>m.visible=false);status.textContent+=' · 3D plants loaded';
}).catch(e=>{console.warn('Plant model load failed',e);status.textContent+=' · Plant fallback active';}).finally(()=>{introPlantsReady=true;});

// Human-scale nursery workers: Quaternius Worker (user supplied).
// Static meshes baked from the rig offline; unused animations and skeleton are not embedded.
const workerPoseData=GEO.workerPoseData;
const workerCollisionHulls=[],uprightWorkerDimensions=[],workerVisuals=[];
const posedWorkerGeometry=new Map();
const workerMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0});
function workerPoseGeometry(pose){
 if(posedWorkerGeometry.has(pose))return posedWorkerGeometry.get(pose);
 const d=workerPoseData.poses[pose],decode=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
 const pos=new THREE.BufferAttribute(Float32Array.from(new Int16Array(decode(d.p).buffer),v=>v/4096),3);
 const normal=new THREE.BufferAttribute(new Int16Array(decode(d.n).buffer),3,true);
 const tags=decode(d.t),index=new Uint16Array(decode(d.i).buffer),withoutHair=[];
 for(let i=0;i<index.length;i+=3)if(tags[index[i]]!==8)withoutHair.push(index[i],index[i+1],index[i+2]);
 const result={pos,normal,tags,index:new THREE.BufferAttribute(index,1),clean:new THREE.BufferAttribute(new Uint16Array(withoutHair),1)};
 posedWorkerGeometry.set(pose,result);return result;
}
function buildPosedWorker(x,z,dir,shirt,skin,pose){
 const workerNumber=workerVisuals.length;
 // Four of the nine existing jobs use the female rig variants; no extra workers.
 const female=[1,3,4,7].includes(workerNumber),variant=pose+(female?'Female':'');
 const template=workerPoseGeometry(variant),geometry=new THREE.BufferGeometry();
 // Share the standing variant between two heights; scale its clipboard/pen by the same factor.
 const size=female&&pose==='notes'&&workerNumber===3?5.65/5.48:1;
 geometry.setAttribute('position',size===1?template.pos:new THREE.BufferAttribute(Float32Array.from(template.pos.array,v=>v*size),3));geometry.setAttribute('normal',template.normal);
 const mustache=!female&&[0,6,8].includes(workerNumber);
 geometry.setIndex(mustache?template.index:template.clean);
 const pants=[0x404d55,0x5b5141,0x444b50,0x45545b][workerNumber%4],darkerPants=new THREE.Color(pants).multiplyScalar(.74);
 const helmet=[0xeec229,0xf1cb37,0xeeb82d,0xe8e2d8][workerNumber%4],vest=[0xeb892d,0xe7a42d,0xf09a35][workerNumber%3];
 const hair=female?({1:0x35251b,3:0x513724,4:0x27231e,7:0x3b2921}[workerNumber]):[0x332920,0x292722,0x534235][workerNumber%3];
 const palette=[new THREE.Color(skin),new THREE.Color(shirt),new THREE.Color(vest),new THREE.Color(0xa5aaa0),new THREE.Color(0x43484a),new THREE.Color(0x302d29),new THREE.Color(helmet),new THREE.Color(hair),new THREE.Color(hair),new THREE.Color(0x2e251d),new THREE.Color(pants),darkerPants,new THREE.Color(skin).lerp(new THREE.Color(0x864a40),.35),new THREE.Color(skin).lerp(new THREE.Color(0x6b4537),.50)];
 // One colored vertex attribute per worker, shared position/normal/index data per pose.
 const colors=new Float32Array(template.tags.length*3);
 for(let i=0;i<template.tags.length;i++){const c=palette[template.tags[i]];colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=dir;scene.add(g);
 const mesh=new THREE.Mesh(geometry,workerMaterial);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
 workerVisuals.push({group:g,mesh,pose,x,z,dir,mustache,female,variant,size});
 if(pose==='notes'){
  // Left palm supports the clipboard from below; thumb hooks over its edge.
  // Right index/thumb are posed around the pen, whose tip is on the writing surface.
  const d=workerPoseData.poses[variant],f=d.scale*size,ground=d.groundOffset;
  const scaled=(x,y,z)=>new THREE.Vector3(x*f,(y-ground)*f,z*f);
  const clipboard=new THREE.Group();clipboard.position.copy(scaled(.03,1.162,.33));clipboard.rotation.x=-.15;g.add(clipboard);
  const board=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.28*f,.012*f,.21*f),mat(0x69533b));board.castShadow=true;board.receiveShadow=true;clipboard.add(board);
  const paper=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.258*f,.004*f,.19*f),mat(0xf1eee3));paper.position.y=.009*f;paper.receiveShadow=true;clipboard.add(paper);
  const clip=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.072*f,.006*f,.02*f),steelLight);clip.position.set(0,.014*f,.085*f);clipboard.add(clip);
  const ink=mat(0x7b8290);
  for(const z of [.054,.029,.004,-.021]){const line=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.165*f,.0005*f,.0016*f),ink);line.position.set(-.023*f,.0115*f,z*f);clipboard.add(line);}
  const top=scaled(-.022,1.295,.266),tip=scaled(-.075,1.179,.370),axis=top.clone().sub(tip),length=axis.length();axis.normalize();
  const nibLength=.03,nibTop=tip.clone().addScaledVector(axis,nibLength);
  const shaft=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,.014,.014,length-nibLength,8),mat(0x294d78));
  shaft.position.copy(top.clone().add(nibTop).multiplyScalar(.5));shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis);g.add(shaft);
  const nib=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,.014,.001,nibLength,8),mat(0x343536));nib.position.copy(tip.clone().add(nibTop).multiplyScalar(.5));nib.quaternion.copy(shaft.quaternion);g.add(nib);

 }
 return g;
}
function worker(x,z,bent,shirt,skin,dir=null,task="notes"){
 const facing=dir??0;if(!bent)uprightWorkerDimensions.push({x,z,dir:facing});
 buildPosedWorker(x,z,facing,shirt,skin,task==="barrow"?"barrow":"notes");
}
worker(19,rows[0]+8.3,false,0x9a9d58,0x9d6848,Math.PI);worker(43,rows[1]+8.3,false,0x788fa2,0xb98058,Math.PI);worker(67,rows[3]+8.3,false,0x8d7959,0x79513b,Math.PI);worker(5,-35.8,false,0xb18c54,0x97694e,0);

// Facilities along road, simple recognizable service buildings
function building(x,z,w,d,h,wall,roof,label){
 box(w,h,d,wall,x,h/2,z);const r=box(w+0.5,.25,d+0.5,roof,x,h+.12,z);r.castShadow=true;
 const sign=textSprite(label);sign.scale.set(8,1.5,1);sign.position.set(x,h+2,z);scene.add(sign);
}

const restroomWall=mat(0xffffff,.95);photoLoader.load(ASSET.restroomWall_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);restroomWall.map=t;restroomWall.needsUpdate=true;},undefined,()=>console.warn('Restroom texture failed'));
// Door geometry from the uploaded Rhino OBJ: original leaf, inset panel, frame,
 // weather seal and metal hardware. The source's unrelated wall/floor are omitted.
const restroomDoorParts=GEO.restroomDoorParts;
const doorCanvas=document.createElement('canvas');doorCanvas.width=128;doorCanvas.height=256;
const dg2=doorCanvas.getContext('2d'),doorPixels=dg2.createImageData(128,256);
for(let y=0;y<256;y++)for(let x=0;x<128;x++){
 const j=(y*128+x)*4,grain=5*Math.sin(x*.61+Math.sin(y*.018)*.8)+4*Math.sin(x*1.91)+Math.random()*5;
 const worn=232+grain;doorPixels.data[j]=doorPixels.data[j+1]=doorPixels.data[j+2]=worn;doorPixels.data[j+3]=255;
}
dg2.putImageData(doorPixels,0,0);const doorPaint=new THREE.CanvasTexture(doorCanvas);doorPaint.colorSpace=THREE.SRGBColorSpace;doorPaint.wrapS=doorPaint.wrapT=THREE.RepeatWrapping;
const doorPalette={leaf:0x77827b,panel:0x68766d,moulding:0x859085,frame:0x515e58,gasket:0x293531,metal:0xaab3b0};
const restroomDoorVisuals=[];
function detailedRestroomDoor(x,z){
 const group=new THREE.Group();group.name='Paneled restroom door';group.position.set(x,roadSurfaceY,z+.025);
 for(const d of restroomDoorParts){
  const geom=perimeterGeometry(d,4096),metal=d.name==='metal',gasket=d.name==='gasket';
  const m=new THREE.MeshStandardMaterial({color:doorPalette[d.name],roughness:metal?.48:gasket?.93:.86,metalness:metal?.66:0});
  if(!metal&&!gasket){m.map=doorPaint;m.bumpMap=doorPaint;m.bumpScale=.012;}
  const mesh=new THREE.Mesh(geom,m);mesh.name='Door '+d.name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 }
 scene.add(group);restroomDoorVisuals.push(group);
}
function restroom(x,women){const z=-68,h=9,w=9,d=7;box(w,h-roadSurfaceY,d,restroomWall,x,(h+roadSurfaceY)/2,z);const roofMat=mat(0x555e60,.9);const slope=Math.atan2(2.3,4);for(const side of [-1,1]){const roof=box(w+1,.22,Math.hypot(4,2.3),roofMat,x,h+1.15,z+side*2);roof.rotation.x=side*slope;}const shape=new THREE.Shape();shape.moveTo(-3.5,0);shape.lineTo(3.5,0);shape.lineTo(0,2.3);shape.closePath();for(const side of [-1,1]){const g=new THREE.Mesh(new THREE.ShapeGeometry(shape),restroomWall);g.material.side=THREE.DoubleSide;g.rotation.y=Math.PI/2;g.position.set(x+side*w/2,h,z);scene.add(g);}detailedRestroomDoor(x,z+3.5);const c=document.createElement('canvas');c.width=256;c.height=256;const a=c.getContext('2d');a.fillStyle='#25445d';a.fillRect(0,0,256,256);a.fillStyle='white';a.beginPath();a.arc(128,47,18,0,Math.PI*2);a.fill();a.fillRect(91,77,74,14);if(women){a.beginPath();a.moveTo(112,76);a.lineTo(144,76);a.lineTo(168,145);a.lineTo(88,145);a.fill();}else a.fillRect(107,76,42,70);a.fillRect(110,140,15,43);a.fillRect(132,140,15,43);a.font='bold 23px Arial';a.textAlign='center';a.fillText('RESTROOM',128,222);a.fillStyle='#25445d';a.fillRect(0,0,256,196);a.fillStyle='white';a.font='bold 94px Arial';a.fillText('WC',128,145);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,1.8,1.8),new THREE.MeshBasicMaterial({map:t}));sign.position.set(x,7.9,z+3.59);scene.add(sign);}
restroom(76,false);

// Additional helmeted workers, posed facing the plants.
const kneelingWorkerDimensions=[];
function kneelingWorker(x,z,dir,shirt,skin){
 kneelingWorkerDimensions.push({x,z,dir});
 buildPosedWorker(x,z,dir,shirt,skin,'kneel');

}
kneelingWorker(69,rows[1]+6.85,Math.PI,0x7c8d65,0xa97958);
kneelingWorker(25,rows[2]+6.85,Math.PI,0x8396a2,0x936447);
// User-supplied Bench (Quaternius) and Wheelbarrow (Poly by Google).
// Small indexed meshes decoded once; all identical copies reuse geometry/material.
const furnishedModels=GEO.furnishedModels;
const modelCache=new Map();
function placedFurniture(kind,x,y,z,rotation){
 if(!modelCache.has(kind)){
  const parts=furnishedModels[kind].map(p=>{
   const bytes=a=>Uint8Array.from(atob(a),c=>c.charCodeAt(0)).buffer,geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(p.p)),v=>v/4096),3));
   geo.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(bytes(p.n)),3,true));
   geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(p.i)),1));geo.computeBoundingBox();geo.computeBoundingSphere();
   const [r,g,b]=p.color,color=(r<<16)|(g<<8)|b;
   return {geo,material:mat(color,kind==='bench'?.9:kind==='cooler'?(r>100?.65:.88):.76,kind==='barrow'&&r===112?.42:0)};
  });
  modelCache.set(kind,parts);
 }
 const root=new THREE.Group();root.name=kind;root.position.set(x,y,z);root.rotation.y=rotation;
 for(const p of modelCache.get(kind)){const mesh=new THREE.Mesh(p.geo,p.material);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);}
 scene.add(root);return root;
}
const barrowSites=[[62,rows[0]+9.2],[52,rows[2]+9.2],[28,rows[3]+9.2]];
const barrowWidth=2.1185,barrowLength=4.6,barrowVisuals=[],barrowObstacles=[];
for(const [x,z] of barrowSites){
 worker(x-3.35,z,true,0x778d65,0xa97958,Math.PI/2,"barrow");
 // Wheel points +X, handles point back to the newly reposed worker's hands.
 barrowVisuals.push(placedFurniture('barrow',x,0,z,Math.PI/2));
 barrowObstacles.push([x,z,barrowLength/2,barrowWidth/2]);

}

// Open-sided worker rest shelter, replacing the second restroom.
const shelterX=89,shelterZ=-68,shelterObstacles=[];
const shelterRoof=mat(0x555e60,.9),benchVisuals=[],benchObstacles=[];
box(10,.12,8,concrete,shelterX,.06,shelterZ,false);
for(const dx of [-4.1,4.1])for(const dz of [-3.1,3.1]){
 box(.34,8.6,.34,steel,shelterX+dx,4.3,shelterZ+dz);
 shelterObstacles.push([shelterX+dx,shelterZ+dz,.25]);
}
for(const side of [-1,1]){const r=box(10.5,.18,Math.hypot(4.5,1.5),shelterRoof,shelterX,9.35,shelterZ+side*2.25);r.rotation.x=side*Math.atan2(1.5,4.5);}
// Rear bench faces the road; two casually spaced folding chairs leave the center open.
const benchX=shelterX,benchZ=shelterZ-2.3;
benchVisuals.push(placedFurniture('bench',benchX,.12,benchZ,Math.PI));
benchObstacles.push([benchX,benchZ,3,1.094]);
const foldingChairVisuals=[];
const foldingSeatMat=mat(0x8b704f,.87),foldingFrameMat=mat(0x787f7c,.56,.5),foldingFootMat=mat(0x484b47,.91);
function foldingChair(x,z,dir){
 const g=new THREE.Group();g.name='Folding chair';g.position.set(x,.12,z);g.rotation.y=dir;scene.add(g);
 function b(w,h,d,material,x0,y0,z0,rx=0){const m=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,w,h,d),material);m.position.set(x0,y0,z0);m.rotation.x=rx;m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 function tube(a,b,r=.045,material=foldingFrameMat){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),m=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,r,r,v.length(),8),material);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());m.castShadow=m.receiveShadow=true;g.add(m);}
 // Rounded slim tubular frame, thin plastic seat and lightly angled backrest.
 b(1.49,.075,1.42,foldingSeatMat,0,1.49,0,.025);
 b(1.48,.69,.085,foldingSeatMat,0,2.42,.72,-.12);
 for(const a of [-.69,.69]){
  tube([a,.05,-.65],[a,2.8,.77],.045);
  tube([a,.05,.71],[a,1.48,-.66],.045);
  tube([a,.01,-.65],[a,.13,-.59],.06,foldingFootMat);
  tube([a,.01,.71],[a,.13,.65],.06,foldingFootMat);
  b(.09,.09,.09,foldingFrameMat,a,1.06,-.08);
 }
 tube([-.69,.34,.53],[.69,.34,.53],.038);
 tube([-.69,.35,-.49],[.69,.35,-.49],.038);
 foldingChairVisuals.push(g);shelterObstacles.push([x,z,.92]);
}
foldingChair(shelterX-2.38,shelterZ+1.91,-.28);
foldingChair(shelterX+2.28,shelterZ+2.35,.63);
// Supplied cooler placed between the two chairs, lid and latches facing the road.
// The slab is 0.12 ft high; the 2 ft by 1.5 ft cooler sits on it, not inside it.
const coolerVisual=placedFurniture('cooler',shelterX-.05,.12,shelterZ+2.13,0);
coolerVisual.name='Insulated cooler';coolerVisual.updateMatrixWorld(true);
const coolerBounds=new THREE.Box3().setFromObject(coolerVisual,true),coolerCenter=coolerBounds.getCenter(new THREE.Vector3()),coolerSize=coolerBounds.getSize(new THREE.Vector3());
const coolerObstacles=[[coolerCenter.x,coolerCenter.z,coolerSize.x/2,coolerSize.z/2]];


// Entrance gate and safety information board
// Closed entrance gate across the road at its western boundary.
for(const z of [-58,-36])box(.65,6.3,.65,steel,-9.4,3.15,z);
for(const y of [.65,3,5.6])box(.28,.25,22,steel,-9.4,y,-47);
for(let z=-57.7;z<=-36.3;z+=.65)box(.18,5,.18,steelLight,-9.4,3.1,z);
for(const z of [-52.5,-41.5])beam([-9.4,.7,z-5.4],[-9.4,5.6,z+5.4],.13,steel);
const boardCanvas=document.createElement('canvas');boardCanvas.width=768;boardCanvas.height=512;const bc=boardCanvas.getContext('2d');bc.fillStyle='#e9e9df';bc.fillRect(0,0,768,512);bc.fillStyle='#263c46';bc.fillRect(0,0,768,100);bc.fillStyle='white';bc.font='bold 48px Arial';bc.fillText('SOLAR NURSERY',35,65);for(let i=0;i<3;i++){const x=135+i*245;bc.fillStyle='#f5c733';bc.beginPath();bc.moveTo(x,135);bc.lineTo(x-75,275);bc.lineTo(x+75,275);bc.closePath();bc.fill();bc.strokeStyle='#202020';bc.lineWidth=8;bc.stroke();bc.fillStyle='#202020';bc.font='bold 65px Arial';bc.textAlign='center';bc.fillText(['!','⚡','!'][i],x,250);}bc.font='bold 28px Arial';bc.fillText('AUTHORIZED PERSONNEL • PPE REQUIRED',384,335);for(let i=0;i<4;i++)bc.fillRect(65,365+i*25,620-i*45,5);const bt=new THREE.CanvasTexture(boardCanvas);bt.colorSpace=THREE.SRGBColorSpace;const board=box(7,4.7,.14,new THREE.MeshStandardMaterial({map:bt}),-9.75,4.0,-63);board.rotation.y=Math.PI/2;for(const z of [-66,-60])beam([-10,0,z],[-10,6,z],.16,steel);
// Measurement overlays, placed as world labels
const measurementGroup=new THREE.Group();scene.add(measurementGroup);
function dimension(a,b,label,small=false){
 const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);const line=new THREE.Line(g,new THREE.LineDashedMaterial({color:0xe5eeee,dashSize:small?.07:.22,gapSize:small?.04:.16,transparent:true,opacity:.52,depthWrite:false}));line.computeLineDistances();measurementGroup.add(line);const mid=new THREE.Vector3(...a).add(new THREE.Vector3(...b)).multiplyScalar(.5);
 const sprite=textSprite(label,'#ffffff',labelBackground());const width=Math.max(2.1,label.length*.125),height=.48;
 const direction=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
 const normal=Math.abs(direction.x)>.5?new THREE.Vector3(0,0,1):new THREE.Vector3(-1,0,0);
 const up=new THREE.Vector3().crossVectors(normal,direction).normalize();
 for(const endpoint of [a,b]){const center=new THREE.Vector3(...endpoint);const tickGeo=new THREE.BufferGeometry().setFromPoints([center.clone().addScaledVector(up,small?-.07:-.20),center.clone().addScaledVector(up,small?.07:.20)]);measurementGroup.add(new THREE.Line(tickGeo,new THREE.LineBasicMaterial({color:0xe5eeee,transparent:true,opacity:.72,depthWrite:false})));}
 const basis=new THREE.Matrix4().makeBasis(direction,up,normal);
 for(const side of [1,-1]){const mesh=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,width,height),new THREE.MeshBasicMaterial({map:sprite.material.map,transparent:true,depthWrite:true,alphaTest:.02,depthTest:true,toneMapped:false}));mesh.quaternion.setFromRotationMatrix(basis);if(side<0)mesh.rotateY(Math.PI);mesh.position.copy(mid).addScaledVector(up,.43).addScaledVector(normal,side*.025);measurementGroup.add(mesh);}
 sprite.material.dispose();
}
// v2.8: measurement outlines describe the actual models' top-down envelopes.
// They are deliberately independent of the player's extra collision clearance.
const footprintMarkers=[];
function footprintOutline(kind,points,label,tagPosition,tagWidth,details){
 const geo=new THREE.BufferGeometry().setFromPoints(points);
 const line=new THREE.Line(geo,new THREE.LineDashedMaterial({color:0xffffff,dashSize:.105,gapSize:.065,transparent:true,opacity:.84,depthWrite:false,depthTest:true}));
 line.computeLineDistances();measurementGroup.add(line);
 const tag=textSprite(label,'#ffffff',labelBackground());tag.scale.set(tagWidth,.68,1);tag.position.copy(tagPosition);tag.material.depthTest=true;tag.material.depthWrite=solidLabels;measurementGroup.add(tag);
 const record={kind,line,tag,...details};footprintMarkers.push(record);return record;
}
function footprintCircle(x,z,r,label,side=1,kind='pot',tagPosition=null,details={}){
 const pts=[];for(let i=0;i<=96;i++){const a=i*Math.PI*2/96;pts.push(new THREE.Vector3(x+r*Math.cos(a),.09,z+r*Math.sin(a)));}
 return footprintOutline(kind,pts,label,tagPosition??new THREE.Vector3(x,.85,z+side*(r+.85)),kind==='pot'?3.5:3.8,{x,z,r,area:Math.PI*r*r,...details});
}
// All descendant mesh vertices, including the clipboard and pen, in the model's local space.
function localModelEnvelope(root){
 root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),points=[];
 root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,m=inverse.clone().multiply(o.matrixWorld);for(let k=0;k<p.count;k++)points.push(new THREE.Vector3().fromBufferAttribute(p,k).applyMatrix4(m));});
 return {points,bounds:new THREE.Box3().setFromPoints(points)};
}
// Convex projected model bounds, with the independent 0.35-foot player clearance.
function addWorkerCollisionHull(w,points){
 const world=points.map(p=>{const q=p.clone().applyMatrix4(w.group.matrixWorld);return [q.x,q.z];}).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const unique=world.filter((p,i)=>i===0||Math.abs(p[0]-world[i-1][0])>1e-8||Math.abs(p[1]-world[i-1][1])>1e-8);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function half(seq){const r=[];for(const p of seq){while(r.length>=2&&cross(r[r.length-2],r[r.length-1],p)<=1e-9)r.pop();r.push(p);}return r;}
 const lo=half(unique),hi=half([...unique].reverse());lo.pop();hi.pop();const hull=lo.concat(hi);
 workerCollisionHulls.push({worker:w,hull,minX:Math.min(...hull.map(p=>p[0])),maxX:Math.max(...hull.map(p=>p[0])),minZ:Math.min(...hull.map(p=>p[1])),maxZ:Math.max(...hull.map(p=>p[1]))});
}
function workerHullBlocks(x,z,h,clearance=.35){
 if(x<h.minX-clearance||x>h.maxX+clearance||z<h.minZ-clearance||z>h.maxZ+clearance)return false;
 let inside=true;const p=h.hull;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],px=x-a[0],pz=z-a[1];
  if(dx*pz-dz*px<0)inside=false;
  const t=THREE.MathUtils.clamp((px*dx+pz*dz)/(dx*dx+dz*dz),0,1);
  if(Math.hypot(px-t*dx,pz-t*dz)<clearance)return true;
 }
 return inside;
}
function workerFootprint(w){
 const {points,bounds}=localModelEnvelope(w.group),center=bounds.getCenter(new THREE.Vector3());
 addWorkerCollisionHull(w,points);
 center.y=0;
 const toWorld=(x,z)=>new THREE.Vector3(x,.09,z).applyMatrix4(w.group.matrixWorld);
 const worldCenter=toWorld(center.x,center.z),cx=worldCenter.x,cz=worldCenter.z,dx=Math.sin(w.dir),dz=Math.cos(w.dir);
 if(w.pose==='kneel'){
  const half=bounds.getSize(new THREE.Vector3()).multiplyScalar(.5);
  // A scaled, pose-aligned ellipse encloses even the reaching hands and rear feet.
  const factor=Math.max(...points.map(p=>Math.hypot((p.x-center.x)/half.x,(p.z-center.z)/half.z)));
  const rx=half.x*factor,rz=half.z*factor,pts=[];
  for(let i=0;i<=96;i++){const a=i*2*Math.PI/96;pts.push(toWorld(center.x+rx*Math.cos(a),center.z+rz*Math.sin(a)));}
  const area=Math.PI*rx*rz;
  footprintOutline('kneeling',pts,`Kneeling footprint: ${area.toFixed(2)} ft²`,new THREE.Vector3(cx-dx*(rz+.75),.85,cz-dz*(rz+.75)),4.1,{worker:w,cx,cz,rx,rz,dir:w.dir,localCenter:center,area});
 }else{
  // The circle encloses the full projected pose, not merely a nominal 0.75 ft radius.
  const r=Math.max(...points.map(p=>Math.hypot(p.x-center.x,p.z-center.z)));
  const area=Math.PI*r*r;
  // Notes workers: read from the aisle behind them. Barrow workers: place beside the handles,
  // with a small backwards offset to avoid the wheelbarrow label.
  const tag=w.pose==='barrow'?new THREE.Vector3(cx-.70,.85,cz+r+.80):new THREE.Vector3(cx-dx*(r+.75),.85,cz-dz*(r+.75));
  footprintCircle(cx,cz,r,`Worker footprint: ${area.toFixed(2)} ft²`,1,'worker',tag,{worker:w,localCenter:center});
 }
 if(w.pose==='notes'){
  const worldBox=new THREE.Box3().setFromObject(w.group,true),h=worldBox.max.y-worldBox.min.y;
  const x=worldBox.max.x+.24,z=(worldBox.min.z+worldBox.max.z)/2;
  dimension([x,worldBox.min.y,z],[x,worldBox.max.y,z],`Worker height: ${h.toFixed(2)} ft`);
  w.heightMeasurement={height:h,x,z,minY:worldBox.min.y,maxY:worldBox.max.y};
 }
}
function barrowFootprint(root){
 root.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(root,true),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,length=b.max.x-b.min.x,width=b.max.z-b.min.z,area=length*width;
 const pts=[[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z],[b.min.x,b.min.z]].map(([x,z])=>new THREE.Vector3(x,.09,z));
 footprintOutline('barrow',pts,`Wheelbarrow footprint: ${area.toFixed(2)} ft²`,new THREE.Vector3(cx+.3,1.05,b.max.z+.9),4.25,{root,bounds:b,length,width,area,cx,cz});
}
for(const root of barrowVisuals)barrowFootprint(root);
for(const w of workerVisuals)workerFootprint(w);
rows.forEach((z,i)=>{
 for(const x of [6.56,93.44]){dimension([x,1,z-7],[x,1,z+7],'Footprint: 14 ft');dimension([x,low+.65,z-7],[x,high+.65,z+7],'Panel surface: 14.88 ft · Tilt: 19°');dimension([x,0,z-7],[x,low,z-7],'Min height: 2 ft');dimension([x,0,z+7],[x,high,z+7],'Max height: 7.03 ft');dimension([x,0,z],[x,low+rise/2,z],'Mid height: 4.51 ft');}
 for(const x of [32,80]) dimension([x+.4,0,z],[x+.4,low+rise/2,z],'Mid height: 4.51 ft');
 for(const [species,targetZ,side] of [[0,z+5.4,1],[1,z-13,-1]]){
   const loc=plantLocations[species].find(([px,pz])=>Math.abs(px-9)<1e-6&&Math.abs(pz-targetZ)<1e-6);
   if(loc)footprintCircle(loc[0],loc[1],5/12,'Pot footprint: 0.55 ft²',side,'pot',null,{species,row:i});
  }
 dimension([10,.2,z+.5],[10,.2,z+7],'Shaded area: 6.5 ft');
 dimension([0,.15,z-7],[100,.15,z-7],'Row '+(i+1)+' length (end to end): 100 ft');
 if(i<rows.length-1){for(const x of [50]){dimension([x,3.5,z+7],[x,3.5,z+19],'Room between panels: 12 ft');dimension([48,.09,z+5.4+5/12],[48,.09,rows[i+1]-13-5/12],'Suggested length of walkable aisle: 6.77 ft');}}
});
function drawClimateLabel(map){const key=[solidLabels,map.userData.labelText,map.userData.comparison,map.userData.comparisonColor].join('|');if(map.userData.drawKey===key)return;map.userData.drawKey=key;const c=map.image;if(c.width!==768)c.width=768;if(c.height!==160)c.height=160;const g=c.getContext('2d');g.clearRect(0,0,768,160);g.fillStyle=labelBackground();g.beginPath();g.roundRect(4,4,760,152,16);g.fill();g.textAlign='center';g.font='bold 40px Arial, sans-serif';g.fillStyle='#ffffff';g.fillText(map.userData.labelText,384,62,730);g.font='bold 30px Arial, sans-serif';g.fillStyle=map.userData.comparisonColor;g.fillText(map.userData.comparison,384,119,730);map.needsUpdate=true;}
const climateLabels=[],climateTemplates=new Map();
for(const z of rows){for(const x of [100/3,200/3])for(const shaded of [true,false]){let template=climateTemplates.get(shaded);if(!template){template=textSprite('Climate estimate','#ffffff',labelBackground());climateTemplates.set(shaded,template);}const label=template.clone();label.material.depthTest=true;label.scale.set(6.4,1.33,1);label.position.set(x,3.5,z+(shaded?3.7:-11));measurementGroup.add(label);climateLabels.push({label,shaded});}}
// Irrigation: compact pump at each row entrance, protected low mainline and drip laterals.
const pipeMat=mat(0x292d2b,.85),pumpMat=mat(0x365e65,.55,.35),brass=mat(0xa38a52,.5,.6);
const pumpObstacles=[];

beam([68,.13,-32],[97,.13,-32],.045,pipeMat);
rows.forEach(z=>{
 const px=-3,pz=z;
 box(2.1,.18,1.6,concrete,px,.09,pz);
 const motor=beam([px-.65,.65,pz],[px+.35,.65,pz],.39,pumpMat);for(let j=0;j<9;j++)beam([px-.62+j*.105,.65,pz],[px-.58+j*.105,.65,pz],.43,steel);beam([px-.82,.65,pz],[px-.65,.65,pz],.34,steelLight);beam([px+.35,.65,pz],[px+.75,.65,pz],.48,pumpMat);beam([px+.75,.65,pz],[px+1.05,.65,pz],.16,brass);beam([px+.65,1.3,pz],[px+.65,1.65,pz],.06,brass);const gauge=beam([px+.65,1.65,pz-.06],[px+.65,1.65,pz+.06],.16,steelLight);
 box(.55,.65,.7,steel,px+.65,.55,pz);
 box(.35,.28,.42,steelLight,px-.25,1.1,pz);
 beam([px+.65,.7,pz],[px+.65,1.3,pz],.11,brass);
 beam([px+.65,1.3,pz],[px+1.1,1.3,pz],.1,pipeMat);
 beam([px+1.1,1.3,pz],[px+1.1,.13,pz],.1,pipeMat);
 beam([px+1.1,.13,pz],[100,.13,pz],.085,pipeMat);
 for(const offset of [2,3.7,5.4,-9,-11,-13]){
  beam([0,.13,z],[0,.13,z+offset],.055,pipeMat);
  beam([0,.13,z+offset],[100,.13,z+offset],.045,pipeMat);
  for(let x=3;x<98;x+=3){box(.12,.09,.12,brass,x,.17,z+offset);}
 }
 pumpObstacles.push([px,pz,1.15]);
});

// Conceptual electrical compound and service truck; solid equipment footprints.
const equipmentObstacles=[];
const hazardCanvas=document.createElement('canvas');hazardCanvas.width=256;hazardCanvas.height=256;const hc=hazardCanvas.getContext('2d');hc.fillStyle='#f5c52d';hc.fillRect(0,0,256,256);hc.strokeStyle='#181818';hc.lineWidth=12;hc.beginPath();hc.moveTo(128,18);hc.lineTo(18,225);hc.lineTo(238,225);hc.closePath();hc.stroke();hc.fillStyle='#181818';hc.beginPath();hc.moveTo(135,65);hc.lineTo(88,142);hc.lineTo(125,142);hc.lineTo(109,198);hc.lineTo(174,111);hc.lineTo(137,111);hc.closePath();hc.fill();const hazardTex=new THREE.CanvasTexture(hazardCanvas);const hazardMat=new THREE.MeshBasicMaterial({map:hazardTex});
function cabinet(x,z,w,d,h){box(w+.5,.18,d+.5,concrete,x,.09,z);box(w,h,d,mat(0xa5aaa5,.83,.35),x,h/2+.18,z);box(w*.88,h*.85,.08,steelLight,x,h/2+.18,z+d/2+.05);box(.65,.65,.03,hazardMat,x,h*.7,z+d/2+.11);box(.08,.35,.12,steel,x+w*.32,h*.5,z+d/2+.14);equipmentObstacles.push([x,z,Math.hypot(w,d)/2]);}
box(18,.18,15,concrete,12,.09,-68);for(const x of [7,13])cabinet(x,-68,3.5,3,6);cabinet(18,-68,3.5,4,4.5);for(let i=0;i<8;i++)box(.15,3,3.5,steel,16.5+i*.4,2,-68);// High-visibility alternating yellow/black safety barriers around electrical compound.
const safetyYellow=mat(0xf5c400,.72),safetyBlack=mat(0x171717,.78);
function stripedBarrier(a,b,r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),n=Math.ceil(A.distanceTo(B)/.65);for(let i=0;i<n;i++){const start=A.clone().lerp(B,i/n),end=A.clone().lerp(B,(i+1)/n);beam(start.toArray(),end.toArray(),r,i%2?safetyBlack:safetyYellow);}}
for(const x of [3,21])for(const z of [-75,-61])stripedBarrier([x,0,z],[x,5,z],.19);
for(const z of [-75,-61])for(const y of [1,4.5])stripedBarrier([3,y,z],[21,y,z],.13);
for(const x of [3,21])for(const y of [1,4.5])stripedBarrier([x,y,-75],[x,y,-61],.13);
// User-supplied textured pickup truck FBX: baked static mesh with source PBR maps.
const trim=mat(0x262b2e,.65);
const pickupMaterialData=GEO.pickupMaterialData;
const pickupParts=GEO.pickupParts;
const pickupMaterials={};
const pickupTextures=[];
function loadPickupTexture(data,material,slot,key){
 photoLoader.load(data,t=>{
  t.colorSpace=key==='map'?THREE.SRGBColorSpace:THREE.NoColorSpace;
  t.wrapS=t.wrapT=slot==='lens'?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(key==='orm'){material.aoMap=t;material.roughnessMap=t;material.metalnessMap=t;}
  else {material[key]=t;if(slot==='tread'&&key==='map'){material.bumpMap=t;material.bumpScale=.012;}}
  pickupTextures.push(t);material.needsUpdate=true;report(true);
 },undefined,()=>{console.warn('Pickup texture unavailable',slot,key);report(false);});
}
for(const [id,d] of Object.entries(pickupMaterialData)){
 const paint=id==='21'||id==='07',glass=id==='13',lens=id==='lens';
 const params={color:d.color,roughness:d.roughness,metalness:d.metalness,envMapIntensity:glass?1.15:paint?.9:1};
 const material=paint||glass||lens?new THREE.MeshPhysicalMaterial({...params,clearcoat:glass?.66:paint?.31:.42,clearcoatRoughness:glass?.14:paint?.36:.2}):new THREE.MeshStandardMaterial(params);
 if(d.normalMap)material.normalScale.set(.72,.72);
 pickupMaterials[id]=material;
 for(const key of ['map','normalMap','orm'])if(d[key])loadPickupTexture(d[key],material,id,key);
}
const truckPaint=pickupMaterials['21'];
// Procedural multi-scale road grime on painted bodywork, strongest near rocker panels.
truckPaint.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTruckWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTruckWorld=(modelMatrix*vec4(position,1.0)).xyz;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vTruckWorld;
 float dirtHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float dirtNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(dirtHash(i),dirtHash(i+vec3(1,0,0)),f.x),mix(dirtHash(i+vec3(0,1,0)),dirtHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(dirtHash(i+vec3(0,0,1)),dirtHash(i+vec3(1,0,1)),f.x),mix(dirtHash(i+vec3(0,1,1)),dirtHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 float lowDirt=1.0-smoothstep(1.5,3.9,vTruckWorld.y);
 float patches=dirtNoise(vTruckWorld*3.2)*0.65+dirtNoise(vTruckWorld*22.0)*0.35;
 float splatter=smoothstep(0.46,0.76,patches)*lowDirt;
 float dust=0.10*dirtNoise(vTruckWorld*5.0)+lowDirt*0.095+splatter*0.24;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.28,0.19,0.10),clamp(dust,0.0,0.72));
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,0.94,clamp(dust,0.0,0.85));`);
};
truckPaint.customProgramCacheKey=()=> 'textured-truck-road-dirt-v26';


const truckGroup=new THREE.Group();truckGroup.name='Textured pickup';truckGroup.position.set(45,roadSurfaceY,-68);scene.add(truckGroup);
const pickupDecode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
for(const p of pickupParts){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(pickupDecode(p.p)),v=>v/2048),3));
 g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(pickupDecode(p.n)),3,true));
 const uv=new THREE.BufferAttribute(new Float32Array(pickupDecode(p.uv)),2);g.setAttribute('uv',uv);
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(pickupDecode(p.i)),1));
 g.computeBoundingBox();g.computeBoundingSphere();
 const mesh=new THREE.Mesh(g,pickupMaterials[p.id]);mesh.name='Pickup '+p.id;mesh.castShadow=mesh.receiveShadow=true;truckGroup.add(mesh);
}
const rearPlateMount=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,1.06,.54,.035),trim);rearPlateMount.position.set(0,2.02,7.913);rearPlateMount.castShadow=rearPlateMount.receiveShadow=true;truckGroup.add(rearPlateMount);
for(const z of [-74,-70,-66,-62])equipmentObstacles.push([45,z,3.8]);
// Fictional Florida-style rear registration plate.
const plateCanvas=document.createElement('canvas');plateCanvas.width=512;plateCanvas.height=256;const pc=plateCanvas.getContext('2d');pc.fillStyle='#f4f3e6';pc.fillRect(0,0,512,256);pc.strokeStyle='#315e42';pc.lineWidth=5;pc.strokeRect(8,8,496,240);pc.textAlign='center';pc.fillStyle='#256347';pc.font='bold 37px sans-serif';pc.fillText('FLORIDA',256,48);pc.fillStyle='#e99a32';pc.beginPath();pc.arc(256,127,46,0,Math.PI*2);pc.fill();pc.fillStyle='#286040';pc.font='bold 73px monospace';pc.fillText('DEMO',135,153);pc.fillText('26',390,153);pc.fillStyle='#e98a17';pc.beginPath();pc.arc(267,132,43,0,Math.PI*2);pc.fill();pc.fillStyle='#377c38';pc.beginPath();pc.ellipse(280,85,24,9,-.5,0,Math.PI*2);pc.fill();pc.fillStyle='#286040';pc.font='bold 25px sans-serif';pc.fillText('SUNSHINE STATE',256,224);const plateTex=new THREE.CanvasTexture(plateCanvas);plateTex.colorSpace=THREE.SRGBColorSpace;const plate=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,1,.5),new THREE.MeshStandardMaterial({map:plateTex,roughness:.65}));plate.position.set(0,2.02,7.94);truckGroup.add(plate);
// The truck remains at its unchanged, fixed real-world dimensions. Add only a modest
// camera stand-off behind its rear face to prevent excessive close-range wide-angle distortion.
truckGroup.updateMatrixWorld(true);
const truckEnvelope=new THREE.Box3().setFromObject(truckGroup,true),rearViewClearance=3.6;
function truckRearBlocks(x,z){
 const dz=z-truckEnvelope.max.z;
 if(dz<0||dz>=rearViewClearance)return false;
 const dx=Math.max(0,truckEnvelope.min.x-x,x-truckEnvelope.max.x),side=.55;
 // Round off the lateral edge of the invisible rear camera stand-off.
 return dx<side&&dz<rearViewClearance*Math.sqrt(Math.max(0,1-(dx/side)**2));
}
// Inverter skid details, conduits, ventilation and communications masts.
for(const x of [7,13,18]){for(let j=0;j<7;j++)box(1.6,.055,.12,trim,x,1.1+j*.15,-66.42);for(const dx of [-.65,.65]){beam([x+dx,.3,-66.3],[x+dx,.3,-64.7],.09,trim);beam([x+dx,.3,-64.7],[x+dx,1,-64.7],.09,trim);}beam([x,5.8,-69],[x,9,-69],.055,steel);box(.18,1.2,.18,steelLight,x,9,-69);}

function setMeasurements(v){measurementGroup.visible=v;document.querySelector('#measure').classList.toggle('active',v);document.querySelector('#measure').textContent='Measurements: '+(v?'ON':'OFF')}
setMeasurements(true);
measurePanel.style.display="none";
document.querySelector("#dimensionsToggle").onclick=()=>{const show=measurePanel.style.display==="none";measurePanel.style.display=show?"block":"none";document.querySelector("#dimensionsToggle").setAttribute("aria-expanded",String(show));document.body.classList.remove("settings");document.exitPointerLock?.();};
document.querySelector("#settingsToggle").addEventListener("click",()=>{measurePanel.style.display="none";document.querySelector("#dimensionsToggle").setAttribute("aria-expanded","false");});
// User-supplied Gleditsia trees: two distinct source models baked with their actual
// leaf/flower/bark maps. Near trees have decimated 3D trunks plus photo-real crown cards.
// The second line uses full-tree impostors. All vegetation is beyond the walkable fence.
const perimeterAsset=GEO.perimeterAsset;
function perimeterGeometry(d,scale){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(decode(d.p)),v=>v/scale),3));
 g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(decode(d.n)),3,true));
 g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(decode(d.u)),2));
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(decode(d.i)),1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
let perimeterSeed=6673031;function perimeterRandom(){perimeterSeed=(1664525*perimeterSeed+1013904223)>>>0;return perimeterSeed/4294967296;}
const treeSites=[];
function perimeterTreeLine(layer){
 const near=layer==='near',start=-15,end=115;
 for(const edge of ['west','east','north','south']){
  const long=edge==='west'||edge==='east',lo=long?-89:start,hi=long?79:end,spacing=near?17.5:22;
  for(let t=lo+(perimeterRandom()-.5)*4;t<hi;t+=spacing*(.78+perimeterRandom()*.48)){
   const offset=(near?22:57)+perimeterRandom()*(near?10:20);let x,z;
   if(edge==='west'){x=-10-offset;z=t;}else if(edge==='east'){x=108+offset;z=t;}else if(edge==='south'){x=t;z=-82-offset;}else{x=t;z=72+offset;}
   // Preserve an open approach outside the entrance gate and avoid a wall of identical stems.
   if(edge==='west'&&z>-66&&z<-29)continue;
   const height=(near?25:29)+perimeterRandom()*(near?10:14);
   treeSites.push({layer,edge,x,z,height,variant:perimeterRandom()<.52?0:1,rotation:perimeterRandom()*Math.PI*2});
  }
 }
}
perimeterTreeLine('near');perimeterTreeLine('far');
const treeBarkMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95});
photoLoader.load(perimeterAsset.bark,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;treeBarkMat.map=t;treeBarkMat.needsUpdate=true;report(true);},undefined,()=>report(false));
// Atlas uses front, side and top views. A true 3D trunk replaces the lower part of
// the near-tree cards, and a one-sided canopy top improves aerial inspection.
function treeCardGeometry(asset,near,top=false){
 const span=asset.size/asset.height,h=span/2,base=.5-h,upper=.5+h,cut=near?.28:base,uv0=(cut-base)/span;
 const p=[],uv=[],idx=[];
 function card(coords,tile,vmin=0){
  const i=p.length/3;coords.forEach(v=>p.push(...v));
  const u0=tile/3+.0003,u1=(tile+1)/3-.0003;uv.push(u0,vmin,u1,vmin,u1,1,u0,1);idx.push(i,i+1,i+2,i,i+2,i+3);
 }
 if(top)card([[-h,.78,h],[h,.78,h],[h,.78,-h],[-h,.78,-h]],2);
 else{
  card([[-h,cut,0],[h,cut,0],[h,upper,0],[-h,upper,0]],0,uv0);
  card([[0,cut,h],[0,cut,-h],[0,upper,-h],[0,upper,h]],1,uv0);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
const treeMeshes=[];
function addTreeInstances(geometry,material,sites,label){
 if(!sites.length)return;
 const mesh=new THREE.InstancedMesh(geometry,material,sites.length),o=new THREE.Object3D();
 mesh.name=label;sites.forEach((s,i)=>{o.position.set(s.x,-.10,s.z);o.rotation.set(0,s.rotation,0);o.scale.setScalar(s.height);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
 // Exterior windbreak remains visual context, not a change to the solar shade experiment.
 mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);treeMeshes.push(mesh);
}
perimeterAsset.trees.forEach((asset,i)=>{
 const front=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide,alphaTest:.35,depthWrite:true});
 const top=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.FrontSide,alphaTest:.35,depthWrite:true});
 front.visible=top.visible=false;
 photoLoader.load(asset.atlas,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;front.map=top.map=t;front.visible=top.visible=true;front.needsUpdate=top.needsUpdate=true;report(true);requestRender();},undefined,()=>report(false));
 const all=treeSites.filter(s=>s.variant===i),near=all.filter(s=>s.layer==='near'),far=all.filter(s=>s.layer==='far');
 addTreeInstances(perimeterGeometry(asset.trunk,20000),treeBarkMat,near,'3D perimeter trunk');
 addTreeInstances(treeCardGeometry(asset,true),front,near,'Perimeter crown');
 addTreeInstances(treeCardGeometry(asset,false),front,far,'Distant tree');
 addTreeInstances(treeCardGeometry(asset,false,true),top,all,'Tree canopy top');
});
// Two supplied nursery sacks, untextured in the archive. A shared small weave map
// and different fabric tints retain the wrinkled geometry without heavy new textures.
const bagGeo=perimeterGeometry(perimeterAsset.bag,4096),bagCanvas=document.createElement('canvas');bagCanvas.width=bagCanvas.height=128;
const bc2=bagCanvas.getContext('2d'),bi=bc2.createImageData(128,128);
for(let yy=0;yy<128;yy++)for(let xx=0;xx<128;xx++){
 const idx=(yy*128+xx)*4,grain=perimeterRandom()*15,thread=((xx%4===0||yy%3===0)?-8:4),value=228+thread-grain;
 bi.data[idx]=bi.data[idx+1]=bi.data[idx+2]=value;bi.data[idx+3]=255;
}
bc2.putImageData(bi,0,0);const bagWeave=new THREE.CanvasTexture(bagCanvas);bagWeave.colorSpace=THREE.SRGBColorSpace;bagWeave.wrapS=bagWeave.wrapT=THREE.RepeatWrapping;bagWeave.repeat.set(5,5);
const bagVisuals=[],bagObstacles=[];
function placeNurseryBag(x,z,yaw,scale,color){
 const mesh=new THREE.Mesh(bagGeo,new THREE.MeshStandardMaterial({color,map:bagWeave,bumpMap:bagWeave,bumpScale:.014,roughness:.98,metalness:0}));
 mesh.name='Nursery sack';mesh.position.set(x,roadSurfaceY,z);mesh.rotation.y=yaw;mesh.scale.setScalar(scale);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);mesh.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(mesh,true),cx=(bounds.min.x+bounds.max.x)/2,cz=(bounds.min.z+bounds.max.z)/2;
 bagVisuals.push(mesh);bagObstacles.push([cx,cz,(bounds.max.x-bounds.min.x)/2,(bounds.max.z-bounds.min.z)/2]);
}
// Against the west (car-facing) restroom wall, near its road-side corner.
placeNurseryBag(71.02,-64.43,-Math.PI/2+.07,.72,0xb7b095);
placeNurseryBag(71.01,-65.50,-Math.PI/2-.08,.67,0xa2aa8d);


// Walk controls
camera.position.set(-5,5.4,-47);camera.rotation.y=-Math.PI/2;let yaw=-Math.PI/2,pitch=-.03,walk=true,overview=false;const keys={};let joy={x:0,y:0},last=performance.now();
// A rectilinear lens with a horizontal cap avoids the extreme stretching caused by
// the old fixed 78° vertical FOV on large widescreen displays. Keep a useful portrait view.
let lensMode='wide';
const viewLensButton=document.querySelector('#viewLens');
function lensVerticalFov(aspect,mode=lensMode,isOverview=overview){
 if(isOverview||mode==='wide')return 78;
 const horizontalCap=88,verticalCap=70;
 return Math.min(verticalCap,THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(horizontalCap/2))/Math.max(.1,aspect))));
}
function applyCameraLens(){
 camera.fov=lensVerticalFov(camera.aspect);camera.updateProjectionMatrix();requestRender();
}
viewLensButton.onclick=()=>{
 lensMode=lensMode==='natural'?'wide':'natural';
 viewLensButton.textContent='View: '+(lensMode==='natural'?'Natural':'Wide');
 viewLensButton.setAttribute('aria-pressed',String(lensMode==='wide'));applyCameraLens();
};
const playerHeight=5.4;let moveSpeed=12;const speedControl=document.querySelector('#walkSpeed');speedControl.oninput=()=>{moveSpeed=Number(speedControl.value);document.querySelector('#speedValue').textContent=metricUnits?(moveSpeed*.3048).toFixed(2)+' m/s':moveSpeed.toFixed(0)+' ft/s';};
function setLook(){camera.rotation.set(pitch,yaw,0,'YXZ');requestRender();}
let passPotsPumps=false;const softButton=document.querySelector("#softCollision");softButton.onclick=()=>{passPotsPumps=!passPotsPumps;softButton.textContent="Pass pots/pumps: "+(passPotsPumps?"ON":"OFF");softButton.setAttribute("aria-pressed",String(passPotsPumps));};
function isWalkable(x,z){
 // Hard site perimeter: the player cannot pass through the perimeter fence.
 if(x< -10||x>108||z< -82||z>72)return false;
 if(x>2.5&&x<21.5&&z>-75.5&&z<-60.5)return false;
 for(const [ex,ez,er] of equipmentObstacles)if(Math.hypot(x-ex,z-ez)<er+.35)return false;
 if(truckRearBlocks(x,z))return false;
 // Building footprints are solid obstacles.
 if(Math.abs(x+9.75)<.65&&Math.abs(z+63)<3.8)return false;
 if(Math.abs(x+9.4)<.75&&z>=-58.5&&z<=-35.5)return false;
 if(Math.abs(x-76)<5.0&&Math.abs(z+68)<4.0)return false;
 for(const [sx,sz,r] of shelterObstacles)if(Math.hypot(x-sx,z-sz)<r+.35)return false;
 for(const obstacles of [benchObstacles,barrowObstacles,bagObstacles,coolerObstacles])for(const [ox,oz,hx,hz] of obstacles){
  const dx=Math.max(0,Math.abs(x-ox)-hx),dz=Math.max(0,Math.abs(z-oz)-hz);
  if(Math.hypot(dx,dz)<.35)return false;
 }
 // Panel footprint collision: enter only where the actual underside leaves headroom.
 // The low edge is 2 ft; the player is 5.4 ft tall, so the low portion is blocked.
 for(const rz of rows){const near=Math.abs(z-rz);if(near<projection/2+.65&&x>-.5&&x<100.5){
   const localZ=THREE.MathUtils.clamp(z-(rz-projection/2),0,projection);
   const underside=low+(rise/projection)*localZ-.12;
   if(localZ<7.5 || underside<playerHeight+.25)return false;
 }}
 // Continuous invisible crop-bed envelopes prevent entry into narrow gaps between pots.
 // Physical pot geometry and reference footprint annotations are independent.
 if(!passPotsPumps){const clearance=1.15;for(const rz of rows){for(const [lo,hi] of [[rz+2,rz+5.4],[rz-13,rz-9]]){const dx=Math.max(3-x,0,x-96),dz=Math.max(lo-z,0,z-hi);if(Math.hypot(dx,dz)<clearance)return false;}}}
 for(const h of workerCollisionHulls)if(workerHullBlocks(x,z,h))return false;
 if(!passPotsPumps)for(const [px,pz,r] of pumpObstacles)if(Math.hypot(x-px,z-pz)<r+.35)return false;
 // Central posts, footings and cross-braces are collision obstacles.
 for(const rz of rows){if(Math.abs(z-rz)<1.05){for(const px of [8,32,56,80,96])if(Math.abs(x-px)<1.25)return false}}
 return true;
}
// Growing-area classification: low clearance takes precedence over panel shade. Service infrastructure is not classified.
const zoneCanvas=document.createElement('canvas');zoneCanvas.width=236;zoneCanvas.height=308;const zctx=zoneCanvas.getContext('2d');const zoneTex=new THREE.CanvasTexture(zoneCanvas);zoneTex.colorSpace=THREE.SRGBColorSpace;zoneTex.magFilter=THREE.NearestFilter;const groundOverlay=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,118,154),new THREE.MeshBasicMaterial({map:zoneTex,transparent:true,opacity:.23,depthWrite:false}));groundOverlay.rotation.x=-Math.PI/2;groundOverlay.position.set(49,.045,-5);groundOverlay.visible=true;scene.add(groundOverlay);
const groundLegends=new THREE.Group();scene.add(groundLegends);groundLegends.visible=true;
const lc=document.createElement('canvas');lc.width=640;lc.height=280;const lg=lc.getContext('2d');const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;
function drawLegend(){lg.clearRect(0,0,640,280);lg.fillStyle=labelBackground();lg.fillRect(0,0,640,280);lg.font='bold 50px sans-serif';for(const [i,c,t] of [[0,'#ef5555','Low clearance'],[1,'#459bea','Shaded area'],[2,'#f4d34a','Sunlit area']]){lg.fillStyle=c;lg.fillRect(22,20+i*85,55,55);lg.fillStyle='white';lg.fillText(t,100,65+i*85);}lt.needsUpdate=true;}drawLegend();
for(const rz of rows)for(const x of [-2,102]){const m=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,4.6,2.35),new THREE.MeshBasicMaterial({map:lt,side:THREE.DoubleSide,transparent:true,depthWrite:true,alphaTest:.02,toneMapped:false}));m.rotation.x=-Math.PI/2;m.rotateZ(x<0?-Math.PI/2:Math.PI/2);m.position.set(x,.07,rz+3.75);groundLegends.add(m);}
const styleButton=document.querySelector('#labelStyle');styleButton.onclick=()=>{solidLabels=!solidLabels;styleButton.textContent='Labels: '+(solidLabels?'Solid':'Transparent');styleButton.setAttribute('aria-pressed',String(solidLabels));const maps=new Set();measurementGroup.traverse(o=>{if(o.material?.map?.userData?.labelText){maps.add(o.material.map);o.material.depthWrite=solidLabels;o.material.needsUpdate=true;}});groundLegends.traverse(o=>{if(o.material){o.material.depthWrite=solidLabels;o.material.needsUpdate=true;}});for(const map of maps){if(map.userData.climate){drawClimateLabel(map);continue;}const c=map.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle=labelBackground();g.beginPath();g.roundRect(4,4,504,92,16);g.fill();g.font='bold 30px Arial, sans-serif';g.textAlign='center';g.fillStyle='#ffffff';g.fillText(unitText(map.userData.labelText),256,64,490);map.needsUpdate=true;}drawLegend();};
const ZW=236,ZH=308,zoneImage=zctx.createImageData(ZW,ZH),zonePixels=new Uint32Array(zoneImage.data.buffer);
const zoneColor=(r,g,b,a)=>{const arr=new Uint8Array([r,g,b,a]);return new Uint32Array(arr.buffer)[0];};
const zoneRed=zoneColor(220,45,45,255),zoneBlue=zoneColor(35,130,235,255),zoneYellow=zoneColor(250,210,35,255),zoneNight=zoneColor(35,130,235,0);
const blockedSpans=Array.from({length:ZH},(_,j)=>{const z=-82+(j+.5)/2;return rows.some(rz=>z>=rz-7&&z<rz);});
// Restrict the overlay to the 100-ft production rows, the outer crop beds, and
// inter-row aisles. Roads, parking, rest facilities, electrical compound and margin
// vegetation are outside the agrivoltaic growing-area analysis.
const growingBounds={minX:0,maxX:rowLength,minZ:rows[0]-14,maxZ:rows[rows.length-1]+8};
const growingFirst=Math.max(0,Math.ceil(2*(growingBounds.minX+10)-.5));
const growingEnd=Math.min(ZW,Math.ceil(2*(growingBounds.maxX+10)-.5));
const growingSpans=Array.from({length:ZH},(_,j)=>{const z=-82+(j+.5)/2;return z>=growingBounds.minZ&&z<growingBounds.maxZ;});
let zoneKey='';
function refreshGroundZones(){
 if(!groundOverlay.visible)return;
 const d=sun.position.clone().sub(sun.target.position).normalize(),key=[d.x,d.y,d.z].map(v=>v.toFixed(5)).join(',');
 if(key===zoneKey)return;zoneKey=key;
 const slope=rise/projection,den=d.y-slope*d.z;
 zonePixels.fill(zoneNight);
 for(let j=0;j<ZH;j++){
  if(!growingSpans[j])continue;
  const z=-82+(j+.5)/2,offset=j*ZW;
  if(d.y>0)zonePixels.fill(zoneYellow,offset+growingFirst,offset+growingEnd);
  if(d.y>0&&Math.abs(den)>1e-6)for(const rz of rows){
   const t=(low+slope*(z-rz+7))/den,zz=z+t*d.z;
   if(t<0||zz<rz-7||zz>rz+7)continue;
   const shift=t*d.x,first=Math.max(growingFirst,Math.ceil(2*(10-shift)-.5)),end=Math.min(growingEnd,Math.floor(2*(110-shift)-.5)+1);
   if(end>first)zonePixels.fill(zoneBlue,offset+first,offset+end);
  }
  if(blockedSpans[j])zonePixels.fill(zoneRed,offset+growingFirst,offset+growingEnd);
 }
 zctx.putImageData(zoneImage,0,0);zoneTex.needsUpdate=true;requestRender();
}
const zoneButton=document.querySelector('#groundZones');zoneButton.onclick=()=>{groundOverlay.visible=!groundOverlay.visible;groundLegends.visible=groundOverlay.visible;zoneButton.textContent='Ground areas: '+(groundOverlay.visible?'ON':'OFF');zoneButton.setAttribute('aria-pressed',String(groundOverlay.visible));requestAnimationFrame(refreshGroundZones);};
const graphicsSelect=document.querySelector('#graphicsQuality'),qualityHint=document.querySelector('#qualityHint');
function applyGraphicsQuality(){
 graphicsSelect.value=graphicsQuality;const p=graphicsProfiles[graphicsQuality];
 renderer.setPixelRatio(Math.min(devicePixelRatio,p.pixel));
 if(sun.shadow.mapSize.x!==p.shadow){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(p.shadow,p.shadow);}
 qualityHint.textContent=graphicsQuality==='original'?'Full original plant geometry and shadows.':graphicsQuality==='high'?'Original models close up · 7.5k / 2k / 500 triangles · distant photo cards.':graphicsQuality==='balanced'?'Adaptive plant detail and distant photo cards · reduced render resolution.':'Earlier plant detail transitions and lower shadow resolution.';
 updatePlantLOD(true);invalidateShadows();
}
graphicsSelect.onchange=()=>{graphicsQuality=graphicsSelect.value;applyGraphicsQuality();};
applyGraphicsQuality();
function clampPlayer(){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-9,106);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-80,69);camera.position.y=playerHeight}
function moveWithCollision(dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));for(let i=0;i<n;i++){const nx=camera.position.x+dx/n,nz=camera.position.z+dz/n;if(isWalkable(nx,camera.position.z))camera.position.x=nx;if(isWalkable(camera.position.x,nz))camera.position.z=nz;}clampPlayer()}
function enter(){overview=false;applyCameraLens();camera.position.set(-5,playerHeight,-47);yaw=-Math.PI/2;pitch=0;setLook();walk=true;prompt.style.display='none';crosshair.style.display='block';status.textContent='Photo-style walk mode · WASD / arrows · mouse or touch to look';if(matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.()}
document.querySelector('#enter').onclick=enter;
document.querySelector('#reset').onclick=()=>{setTour(false);enter();status.textContent='Position reset · At site entrance'};
document.querySelector('#overview').onclick=()=>{overview=true;applyCameraLens();walk=false;document.exitPointerLock?.();camera.position.set(50,125,38);camera.lookAt(48,0,8);prompt.style.display='none';crosshair.style.display='none';status.textContent='Aerial overview · Click Enter walkthrough to return'};
document.querySelector('#measure').onclick=()=>setMeasurements(!measurementGroup.visible);
document.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault()});
document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&walk){yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;pitch=THREE.MathUtils.clamp(pitch,-1.35,1.35);setLook()}});
renderer.domElement.addEventListener('click',()=>{if(walk&&matchMedia('(pointer:fine)').matches&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.()});
let lookTouch=null;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')lookTouch=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&lookTouch&&walk){yaw-=(e.clientX-lookTouch[0])*.006;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-lookTouch[1])*.006,-1.35,1.35);lookTouch=[e.clientX,e.clientY];setLook()}});
renderer.domElement.addEventListener('pointerup',()=>lookTouch=null);renderer.domElement.addEventListener('pointercancel',()=>lookTouch=null);
// Mobile joystick
const pad=document.querySelector('#mobile'),stick=document.querySelector('#stick');let padId=null;
pad.addEventListener('pointerdown',e=>{padId=e.pointerId;pad.setPointerCapture(padId);moveJoy(e)});
pad.addEventListener('pointermove',e=>{if(e.pointerId===padId)moveJoy(e)});
function moveJoy(e){const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.max(1,Math.hypot(dx,dy)),f=Math.min(1,42/len);joy.x=dx/42*f;joy.y=dy/42*f;stick.style.transform=`translate(${joy.x*34}px,${joy.y*34}px)`}
function releaseJoy(){padId=null;joy={x:0,y:0};stick.style.transform=''}
pad.addEventListener('pointerup',releaseJoy);pad.addEventListener('pointercancel',releaseJoy);
function updateLocation(){const p=camera.position;let nearest='Solar farm grounds';if(p.z<-33)nearest='Access road / entrance';if(p.z<-58&&p.x>68)nearest=p.x>82.5?'Open shaded rest area':'Restroom';for(let i=0;i<rows.length;i++){if(Math.abs(p.z-rows[i])<7.5)nearest='Under solar array '+(i+1);else if(i<3&&p.z>rows[i]+7&&p.z<rows[i]+19)nearest='Between arrays '+(i+1)+' and '+(i+2)}document.querySelector('#location').textContent=nearest}
// Date/time and latitude driven sun position. Seasonal declination is set to a representative summer day.
const timeSlider=document.querySelector('#timeSlider'),latSlider=document.querySelector('#latSlider');
const animateTimeButton=document.querySelector('#animateTime'),solarDate=document.querySelector('#solarDate'),solarMode=document.querySelector('#solarMode');let animateSolarTime=false,solarElapsed=0,solarStart=0;
let solarCalendarKey='',solarCalendarValue;
function solarCalendar(){const key=solarDate.value+'|'+latSlider.value;if(key===solarCalendarKey&&solarCalendarValue)return solarCalendarValue;const date=solarDate.value||'2026-06-21',year=Number(date.slice(0,4)),day=(Date.parse(date+'T12:00:00Z')-Date.UTC(year,0,1,12))/86400000+1,days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000,g=2*Math.PI/days*(day-1),decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),dst=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',timeZoneName:'short'}).format(new Date(date+'T16:00:00Z')).includes('EDT'),noon=(720+4*80.5-eq+(dst?-240:-300))/60,lat=Number(latSlider.value)*Math.PI/180,ha=Math.acos(THREE.MathUtils.clamp((Math.cos(90.833*Math.PI/180)-Math.sin(lat)*Math.sin(decl))/(Math.cos(lat)*Math.cos(decl)),-1,1))*12/Math.PI;solarCalendarKey=key;return solarCalendarValue={decl,noon,rise:noon-ha,set:noon+ha};}
function loopBounds(){const c=solarCalendar();return solarMode.value==='full'?[0,24]:solarMode.value==='day'?[c.rise,c.set]:[c.rise-.5,c.set+.5];}
function resetSolarAnimation(){solarElapsed=0;solarStart=Number(timeSlider.value);if(animateSolarTime){const [lo,hi]=loopBounds();if(solarStart<lo||solarStart>=hi){solarStart=lo;timeSlider.value=String(lo);}}}
animateTimeButton.onclick=()=>{animateSolarTime=!animateSolarTime;animateTimeButton.textContent='Animate time: '+(animateSolarTime?'ON':'OFF');animateTimeButton.setAttribute('aria-pressed',String(animateSolarTime));resetSolarAnimation();updateSun();refreshGroundZones();};
for(const el of [timeSlider,latSlider,solarDate,solarMode])el.addEventListener('input',()=>{resetSolarAnimation();updateSun();refreshGroundZones();});
function advanceSolarTime(seconds){if(!animateSolarTime||document.hidden)return;solarElapsed+=seconds;const [min,max]=loopBounds(),hour=min+((solarStart-min+solarElapsed/10)%(max-min)),next=Math.min(23.95,Math.round(hour*20)/20);if(Math.abs(next-Number(timeSlider.value))>.001){timeSlider.value=String(next);updateSun();refreshGroundZones();}}
function clockFmt(h){const m=(Math.round(h*60)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
let shadowSolarKey='';
function updateSun(){requestRender();const hour=Number(timeSlider.value),lat=Number(latSlider.value)*Math.PI/180,{decl,noon,rise:sr,set:ss}=solarCalendar();
 const ha=(hour-noon)*15*Math.PI/180;const sinAlt=Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha);const alt=Math.asin(THREE.MathUtils.clamp(sinAlt,-1,1));
 const az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(decl)*Math.cos(lat))+Math.PI;
 const horizontal=Math.max(.08,Math.cos(alt));const dir=new THREE.Vector3(Math.sin(az)*horizontal,Math.sin(alt),Math.cos(az)*horizontal).normalize();
 sun.target.position.set(45,0,8);sun.position.copy(dir.clone().multiplyScalar(130).add(sun.target.position));scene.add(sun.target);const elevation=alt*180/Math.PI,day=THREE.MathUtils.smoothstep(elevation,-6,25),twilight=THREE.MathUtils.smoothstep(elevation,-12,0),direct=THREE.MathUtils.smoothstep(elevation,0,30);sun.intensity=2.5*direct*Math.max(.25,Math.sin(alt));sun.castShadow=elevation>0;const shadowKey=[dir.x,dir.y,dir.z,sun.castShadow].join('|');if(shadowSolarKey!==shadowKey){shadowSolarKey=shadowKey;invalidateShadows();}sun.color.set(0xff9a57).lerp(new THREE.Color(0xfff1d9),day);ambient.intensity=.025+.18*twilight+1.345*day;ambient.color.set(0x667eae).lerp(new THREE.Color(0xe7f0f0),day);scene.environmentIntensity=.008+.292*day;scene.backgroundIntensity=.018+.632*day;renderer.toneMappingExposure=.45+.43*day;const skyColor=new THREE.Color(0x101a35).lerp(new THREE.Color(0xb9cbd0),day);scene.fog.color.copy(skyColor);skyMat.color.copy(skyColor);if(scene.background?.isColor)scene.background.copy(skyColor);
 const phase=hour<sr?(elevation>-12?'Dawn':'Night'):hour>ss?(elevation>-12?'Dusk':'Night'):'Daylight',p=THREE.MathUtils.clamp((hour-sr)/(ss-sr),0,1),clockSun=document.querySelector('#clockSun');clockSun.setAttribute('cx',12+156*p);clockSun.setAttribute('cy',61-194*p*(1-p));clockSun.setAttribute('visibility',elevation>=-.833?'visible':'hidden');document.querySelector('#clockMoon').setAttribute('visibility',elevation<-.833?'visible':'hidden');document.querySelector('#clockSky').setAttribute('fill','#'+skyColor.getHexString());document.querySelector('#clockTime').textContent=clockFmt(hour);document.querySelector('#clockPhase').textContent=phase;document.querySelector('#clockRise').textContent='↑ '+clockFmt(sr);document.querySelector('#clockSet').textContent='↓ '+clockFmt(ss);
 document.querySelector('#timeLabel').textContent=String(Math.floor(Math.round(hour*60)/60)).padStart(2,'0')+':'+String(Math.round(hour*60)%60).padStart(2,'0');
 document.querySelector('#latLabel').textContent=Number(latSlider.value).toFixed(2)+'° '+(Number(latSlider.value)>=0?'N':'S');document.querySelector('#solarAlt').textContent='Sun '+Math.round(alt*180/Math.PI)+'°';
 // Deterministic synthetic clear-sky irradiance and seasonal microclimate, not weather observations.
 const date=solarDate.value||'2026-06-21',d=new Date(date+'T12:00:00Z'),year=d.getUTCFullYear(),doy=(d-Date.UTC(year,0,1,12))/86400000+1,season=(1+Math.cos(2*Math.PI*(doy-205)/365.2425))/2;
 const daylight=Math.max(0,Math.sin(alt)),irradiance=daylight>0?1090*Math.pow(daylight,1.25):0,uv=daylight>0?Math.min(12,12*Math.pow(daylight,1.7)):0;
 // Minimum near sunrise, maximum roughly three hours after solar noon; continuous across midnight.
 const peak=noon+3,elapsed=(hour-sr+24)%24,span=peak-sr,thermal=elapsed<=span?.5-.5*Math.cos(Math.PI*elapsed/span):.5+.5*Math.cos(Math.PI*(elapsed-span)/(24-span));
 const base=14+11*season+(10-2*season)*thermal,exposure=irradiance/1090,under=base,between=base+5*exposure;
 const clampRH=v=>Math.round(Math.max(25,Math.min(99,v))),rhUnder=clampRH(88+6*season-(22+5*season)*thermal),rhBetween=clampRH(rhUnder-17*exposure);const fmt=t=>metricUnits?t.toFixed(1)+'°C':Math.round(t*1.8+32)+'°F';
 document.querySelector('#clockIrr').textContent=Math.round(irradiance)+' W/m²';document.querySelector('#irrFill').style.width=(100*exposure).toFixed(1)+'%';document.querySelector('#clockUV').textContent=uv.toFixed(1);document.querySelector('#clockSunClimate').textContent=fmt(between)+' · '+rhBetween+'% RH';document.querySelector('#clockShadeClimate').textContent=fmt(under)+' · '+rhUnder+'% RH';
 document.querySelector('#underTemp').textContent=fmt(under);document.querySelector('#betweenTemp').textContent=fmt(between);document.querySelector('#underRH').textContent=rhUnder+'% RH';document.querySelector('#betweenRH').textContent=rhBetween+'% RH';
 const sunF=Math.round(between*1.8+32),shadeF=Math.round(under*1.8+32);
 for(const [shaded,label] of climateTemplates){const map=label.material.map;const t=shaded?shadeF:sunF,rh=shaded?rhUnder:rhBetween,dt=metricUnits?Number(((shaded?under-between:between-under)).toFixed(1)):t-(shaded?sunF:shadeF),dr=rh-(shaded?rhBetween:rhUnder);const other=shaded?'under sunlight':'under shade';map.userData.climate=true;map.userData.labelText=(shaded?'Shade':'☀️ Sun')+' · 🌡️ '+fmt(shaded?under:between)+' · 💧 '+rh+'% RH';map.userData.comparison=(dt===0?'Same temperature':(metricUnits?Math.abs(dt).toFixed(1)+'°C':Math.abs(dt)+'°F')+' '+(dt>0?'hotter':'cooler'))+' · '+(dr===0?'same RH':Math.abs(dr)+' pp '+(dr>0?'more humid':'drier'))+' compared with '+other;map.userData.comparisonColor=shaded?'#9be3b5':'#ffad91';drawClimateLabel(map);}

 }
updateSun();requestAnimationFrame(refreshGroundZones);
const unitsButton=document.querySelector('#units');const dimensionsOriginal=measurePanel.innerHTML;const clearanceNode=document.querySelector('#hud .muted:last-child');const clearanceOriginal=clearanceNode.textContent;unitsButton.onclick=()=>{metricUnits=!metricUnits;unitsButton.textContent=metricUnits?'Units: m / °C':'Units: ft / °F';unitsButton.setAttribute('aria-pressed',String(metricUnits));measurePanel.innerHTML=unitText(dimensionsOriginal);clearanceNode.textContent=metricUnits?'Ground clearance: 0.61–2.14 m · Row length: 30.48 m':clearanceOriginal;speedControl.oninput();updateSun();const maps=new Set();measurementGroup.traverse(o=>{const m=o.material?.map;if(m?.userData?.labelText&&!m.userData.climate)maps.add(m);});for(const map of maps){const c=map.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle=labelBackground();g.beginPath();g.roundRect(4,4,504,92,16);g.fill();g.font='bold 30px Arial, sans-serif';g.textAlign='center';g.fillStyle='#ffffff';g.fillText(unitText(map.userData.labelText),256,64,490);map.needsUpdate=true;}};
// Reveal only after managed assets, plant instancing and initial GPU preparation.
// All building/worker/panel geometry is static. Batch repeated opaque parts by spatial tile.
function batchStaticMeshes(){
 scene.updateMatrixWorld(true);
 const groups=new Map();
 scene.traverseVisible(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.material.transparent||o.material===truckPaint||o.geometry.morphAttributes.position||o.matrixWorld.determinant()<=0||o===skyMesh||o===ground)return;
  let parent=o.parent;while(parent&&parent!==scene){if(parent===measurementGroup||parent===groundLegends)return;parent=parent.parent;}
  const pos=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
  const key=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,Math.floor(pos.x/24),Math.floor(pos.z/24)].join('|');
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
 });
 const instanceGroup=items=>{const first=items[0],m=new THREE.InstancedMesh(first.geometry,first.material,items.length);
  items.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));m.instanceMatrix.needsUpdate=true;m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;m.computeBoundingSphere();
  for(const o of items)o.parent.remove(o);scene.add(m);};
 const leftovers=new Map();
 for(const items of groups.values()){
  if(items.length>=3){instanceGroup(items);continue;}
  for(const o of items){const key=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder].join('|');if(!leftovers.has(key))leftovers.set(key,[]);leftovers.get(key).push(o);}
 }
 for(const items of leftovers.values())if(items.length>=2)instanceGroup(items);
 invalidateShadows();
}
let ready=false;
async function prepareView(){
 while(!assetsFinished||!introPlantsReady){await new Promise(r=>setTimeout(r,100));}
 loadBar.value=88;loadStage.textContent='Preparing graphics: building the scene…';
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 refreshGroundZones();updatePlantLOD(true);batchStaticMeshes();scene.updateMatrixWorld(true);
 const textures=new Set();scene.traverseVisible(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)for(const v of Object.values(m))if(v?.isTexture)textures.add(v);});for(const m of plantBillboardMaterials)if(m.map)textures.add(m.map);if(scene.environment)textures.add(scene.environment);if(scene.background?.isTexture)textures.add(scene.background);
 loadStage.textContent='Preparing graphics: uploading textures…';let i=0;for(const t of textures){renderer.initTexture(t);loadBar.value=88+6*(++i)/textures.size;if(i%8===0)await new Promise(r=>requestAnimationFrame(r));}
 loadStage.textContent='Preparing graphics: compiling shaders and shadows…';
 const plantWarmup=new THREE.Group(),seenPlantMaterial=new Set();
 for(const tile of plantTiles){for(let i=0;i<tile.materials.length;i++){const material=tile.materials[i];if(seenPlantMaterial.has(material)||(i===4&&!plantBillboardReady[tile.species]))continue;seenPlantMaterial.add(material);const m=new THREE.InstancedMesh(tile.geometries[i],material,1);m.setMatrixAt(0,new THREE.Matrix4());m.castShadow=true;m.receiveShadow=true;plantWarmup.add(m);}}
 scene.add(plantWarmup);if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile(scene,camera);scene.remove(plantWarmup);
 for(const m of plantWarmup.children)m.dispose();
 loadBar.value=98;loadStage.textContent='Preparing graphics: first frame…';await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 renderer.render(scene,camera);renderer.getContext().finish();
 loadBar.value=100;loadStage.textContent='Environment ready — 100%';
 const screen=document.getElementById('loadingScreen');
 const detail=document.getElementById('loadDetail');detail.textContent='▶ Press any key or tap';document.getElementById('loadingStatus').classList.add('ready');if(assetErrors||failed)detail.textContent+=' (Some assets failed to load; fallbacks are in use.)';
 if(groundOverlay.visible)zoneButton.click();if(!animateSolarTime)animateTimeButton.click();
 await new Promise(resolve=>{const enter=e=>{if(e.type==='keydown'&&e.repeat)return;e.preventDefault();e.stopImmediatePropagation();window.removeEventListener('keydown',enter,true);screen.removeEventListener('click',enter,true);resolve();};window.addEventListener('keydown',enter,true);screen.addEventListener('click',enter,true);});
 for(const k of Object.keys(keys))keys[k]=false;
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 for(const u of Object.values(ASSET))if(u.startsWith('blob:'))URL.revokeObjectURL(u);document.body.classList.remove('loading');document.getElementById('app').inert=false;document.getElementById('loadingScreen').hidden=true;ready=true;last=performance.now();if(assetErrors||failed)status.textContent+=' · Some assets failed to load';requestAnimationFrame(animate);
}
document.addEventListener("visibilitychange",()=>{last=performance.now();requestRender();});
document.addEventListener('click',requestRender,true);document.addEventListener('input',requestRender,true);document.addEventListener('change',requestRender,true);
const tourPath=[[-7,-38],[-7,-10],[103,-10],[103,-38]],tourButton=document.querySelector('#autoTour');let tour=false,tourS=0;
const tourSeg=tourPath.map((p,i)=>{const q=tourPath[(i+1)%tourPath.length];return Math.hypot(q[0]-p[0],q[1]-p[1])}),tourLen=tourSeg.reduce((a,b)=>a+b,0);
function tourPoint(s){s=((s%tourLen)+tourLen)%tourLen;for(let i=0;i<tourPath.length;i++){if(s<=tourSeg[i]){const p=tourPath[i],q=tourPath[(i+1)%tourPath.length],t=s/tourSeg[i];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]}s-=tourSeg[i]}return tourPath[0]}
// Rounded corners: average the path over a +-3 ft window, so the walker curves through each corner.
function tourPos(s){let x=0,z=0;for(let k=-3;k<=3;k+=.5){const p=tourPoint(s+k);x+=p[0];z+=p[1]}return [x/13,z/13]}
// Heading aims 7 ft ahead along the path, so turning starts before a corner and continues while walking.
function tourYaw(){const p=tourPos(tourS+7);return Math.atan2(-(p[0]-camera.position.x),-(p[1]-camera.position.z))}
function setTour(on){if(on===tour)return;tour=on;tourButton.textContent=on?'Auto tour: ON':'Auto tour: Row 1';tourButton.setAttribute('aria-pressed',String(on));
 if(on){enter();tourS=0;const p=tourPos(0);camera.position.set(p[0],playerHeight,p[1]);yaw=tourYaw();pitch=-.05;setLook();updateLocation();status.textContent='Auto tour · walking around solar array 1 · any movement key or the joystick stops it';}
 else status.textContent='Auto tour stopped · WASD / arrows · mouse or touch to look';requestRender();}
tourButton.onclick=()=>setTour(!tour);
function stepTour(dt){if(!tour)return;if(overview||!walk){setTour(false);return}
 if(keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||joy.x||joy.y){setTour(false);return}
 tourS=(tourS+Math.max(3,moveSpeed*.4)*dt)%tourLen;const p=tourPos(tourS);moveWithCollision(p[0]-camera.position.x,p[1]-camera.position.z);
 const a=tourYaw()-yaw,turn=Math.atan2(Math.sin(a),Math.cos(a));yaw+=turn*Math.min(1,dt*3);setLook();updateLocation();requestRender();}
function animate(now){requestAnimationFrame(animate);const elapsed=Math.max(0,(now-last)/1000);const dt=Math.min(.04,elapsed);last=now;advanceSolarTime(Math.min(elapsed,1));stepTour(dt);

 if(walk&&!overview){let f=0,s=0;if(keys.w||keys.arrowup)f+=1;if(keys.s||keys.arrowdown)f-=1;if(keys.d||keys.arrowright)s+=1;if(keys.a||keys.arrowleft)s-=1;f-=joy.y;s+=joy.x;const len=Math.hypot(f,s);if(len>1){f/=len;s/=len}const speed=moveSpeed*dt;if(f||s){const x=camera.position.x,z=camera.position.z;moveWithCollision((-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed);if(x!==camera.position.x||z!==camera.position.z){updateLocation();requestRender();}}}
 if(renderDirty){updatePlantLOD();renderer.render(scene,camera);renderDirty=false;}}
function resize(){const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;applyCameraLens();}
if(new URLSearchParams(location.search).has('debug')){window.__dbg={camera,scene,renderer,isWalkable,requestRender,
 setPose:(x,y,z,yw,pt)=>{overview=false;walk=true;camera.position.set(x,y,z);yaw=yw;pitch=pt;setLook();updateLocation();},
 pos:()=>camera.position.toArray(),yaw:()=>yaw,
 sunState:()=>[...sun.position.toArray().map(v=>v.toFixed(3)),sun.intensity.toFixed(4),ambient.intensity.toFixed(4),renderer.toneMappingExposure.toFixed(4),sun.castShadow].join(','),
 labelTexts:()=>{const a=[];measurementGroup.traverse(o=>{const m=o.material?.map;if(m?.userData?.labelText)a.push(m.userData.climate?m.userData.labelText+'/'+m.userData.comparison:unitText(m.userData.labelText))});return a.join('\n')},
 signature:()=>{let meshes=0,inst=0,verts=0,mats=new Set(),texs=new Set();scene.traverse(o=>{if(!o.isMesh&&!o.isSprite&&!o.isLine)return;meshes++;inst+=o.isInstancedMesh?o.count:1;verts+=o.geometry.attributes.position.count;for(const m of [].concat(o.material)){mats.add(m.type+m.color?.getHexString());for(const v of Object.values(m))if(v?.isTexture)texs.add(v.image?.width+'x'+v.image?.height)}});return {meshes,inst,verts,materialKinds:mats.size,textureSizes:[...texs].sort().join(' ')}}
};}
new ResizeObserver(resize).observe(viewport);resize();prepareView().catch(e=>{console.error(e);document.getElementById('loadingStatus').classList.add('error');loadStage.textContent="Graphics preparation failed. Try reloading or using a device with more graphics memory.";});
