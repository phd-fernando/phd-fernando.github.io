const breeze={value:0};
let rain,skyLayer;
function surface(material,key,vertex,fragment){
 material.customProgramCacheKey=()=>key;
 material.onBeforeCompile=s=>{
  s.uniforms.uTime=breeze;
  s.vertexShader='uniform float uTime; varying vec3 vLocal;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLocal=position;\n'+vertex);
  s.fragmentShader='varying vec3 vLocal;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+fragment);
 };material.needsUpdate=true;
}
function initNature(){
 const leafMaterials=new Set();
 for(const tile of plantTiles)for(const m of tile.materials.slice(0,4))leafMaterials.add(m);
 for(const m of leafMaterials)surface(m,'leafWind',`
 #ifdef USE_INSTANCING
 vec3 wp=(instanceMatrix*vec4(transformed,1.)).xyz;
 float id=dot(instanceMatrix[3].xz,vec2(12.37,8.62));
 float top=max(0.,wp.y-.83);
 vec3 wave=vec3(.044*sin(uTime*1.7+wp.x*.39+wp.z*.58)+.014*sin(uTime*3.2+id),.075*sin(id),.022*cos(uTime*1.3+wp.z*.41));
 transformed+=inverse(mat3(instanceMatrix))*(wave*top);
 vLocal=vec3(id,wp.y,wp.x);
 #endif`,`
 float variation=sin(vLocal.x)*smoothstep(.84,1.3,vLocal.y);
 diffuseColor.rgb*=1.+vec3(.105,.062,-.05)*variation;`);
 surface(steel,'agedZinc','',`
 float pitting=fract(sin(dot(floor(vLocal*54.),vec3(33.3,47.1,9.8)))*845.1);
 diffuseColor.rgb*=mix(vec3(.66,.59,.48),vec3(.99),smoothstep(.0,.15,pitting))*(.95+.045*sin(vLocal.y*4.+vLocal.z));`);
 surface(workerMaterial,'textile',`
 float chest=smoothstep(2.8,4.1,position.y)*(1.-smoothstep(4.1,4.8,position.y));
 transformed.z+=.012*chest*sin(uTime*1.8+modelMatrix[3].x)*max(0.,1.-abs(position.x)*1.7);`,`
 float weave=sin(vLocal.y*147.)*sin(vLocal.x*138.+vLocal.z*90.);
 float folds=sin(vLocal.y*24.+vLocal.x*6.+sin(vLocal.z*5.));
 diffuseColor.rgb*=.982+.028*weave+.036*folds;
 diffuseColor.rgb*=mix(vec3(.77,.68,.59),vec3(1.),smoothstep(.0,.7,vLocal.y));`);
 const c=document.createElement('canvas');c.width=c.height=96;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'rgba(10,7,3,.69)');g.addColorStop(.42,'rgba(12,8,5,.43)');g.addColorStop(1,'rgba(15,9,4,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 const spots=plantLocations.flat().map(([x,z])=>[x,z,1.41,1.41]);
 for(const w of workerVisuals)spots.push([w.x,w.z,2.55,w.pose==='kneel'?3.55:2.3]);
 spots.push([45,-68,10.6,20]);
 for(const x of [42,48])for(const z of [-73,-63])spots.push([x,z,2.4,3.1]);
 const contact=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}),spots.length);
 spots.forEach(([x,z,w,h],i)=>{const o=new THREE.Object3D();o.rotation.x=-Math.PI/2;o.position.set(x,z<-36?roadSurfaceY+.009:-.029,z);o.scale.set(w,h,1);o.updateMatrix();contact.setMatrixAt(i,o.matrix)});
 contact.renderOrder=2;scene.add(contact);
 // Paired tread marks with irregular gaps on the access road.
 const tracks=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,.61),new THREE.MeshBasicMaterial({color:0x482f1b,transparent:true,opacity:.122,depthWrite:false}),520);
 let n=0;
 for(let i=0;i<260;i++)for(const side of [-1,1]){
  if(Math.sin(i*5.517)<-.66)continue;
  const o=new THREE.Object3D();o.position.set(-9+i*.445,roadSurfaceY+.008,-47+side*2.85+.37*Math.sin(i*.03));o.rotation.set(-Math.PI/2,0,.24*side);o.updateMatrix();tracks.setMatrixAt(n++,o.matrix);
 }
 tracks.count=n;tracks.renderOrder=2;scene.add(tracks);
 const cloud=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,uniforms:{t:breeze,light:{value:1}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float t,light;
 float hash(vec2 a){return fract(sin(dot(a,vec2(37.17,51.36)))*14258.5);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 v=normalize(dir);if(v.y<.01)discard;
 vec2 p=v.xz/(v.y+.15)*2.2+vec2(.012*t,.003*t);
 float f=.53*noise(p)+.27*noise(p*2.1)+.14*noise(p*4.3)+.06*noise(p*9.);
 float a=smoothstep(.51,.74,f);
 gl_FragColor=vec4(mix(vec3(.11,.32,.58),vec3(.92,.95,1.),a)*light,(.14+.45*a)*smoothstep(.01,.27,v.y)*light);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 skyLayer=new THREE.Mesh(new THREE.SphereGeometry(390,32,16),cloud);skyLayer.renderOrder=-10;scene.add(skyLayer);
 rain=new THREE.InstancedMesh(new THREE.SphereGeometry(.023,5,4),new THREE.MeshBasicMaterial({color:0xade6ff,transparent:true,opacity:.8}),plantLocations.flat().length);
 rain.frustumCulled=false;scene.add(rain);rain.visible=false;
}
let fxTime=0,fxLast=0;
function nature(now){
 if(!moving&&!watering){rain.visible=false;return}
 if(now-fxLast<(graphicsQuality==='performance'?80:40)&&!renderDirty)return;
 const dt=Math.min(.2,(now-fxLast)/1000);fxLast=now;fxTime+=dt;
 if(moving)breeze.value+=dt;
 rain.visible=watering;
 if(watering){
  let i=0;const m=new THREE.Matrix4();
  for(const locs of plantLocations)for(const [x,z] of locs){
   if((x-camera.position.x)**2+(z-camera.position.z)**2>24**2)continue;
   const u=(fxTime*1.8+x*.23+z*.67)%1+1,v=u%1;
   m.makeScale(1,1.65,1);m.setPosition(x+.37+.19*v,.69+.12*v-.66*v*v,z);rain.setMatrixAt(i++,m);
  }rain.count=i;rain.instanceMatrix.needsUpdate=true;
 }
 requestRender();
}
let audioCtx;
bySound();
function bySound(){
 const button=document.getElementById('sound');
 button.onclick=async()=>{
  if(!audioCtx){
   const a=audioCtx=new AudioContext(),buffer=a.createBuffer(1,a.sampleRate*6,a.sampleRate),samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   for(const [hz,gain] of [[470,.033],[6400,.004]]){
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),volume=a.createGain();
    src.buffer=buffer;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=hz>1000?15:.76;volume.gain.value=gain;
    const wave=a.createOscillator(),depth=a.createGain();wave.frequency.value=hz>1000?5.1:.13;depth.gain.value=gain*.48;wave.connect(depth).connect(volume.gain);wave.start();
    src.connect(filter).connect(volume).connect(a.destination);src.start();
   }
   setInterval(()=>{
    if(a.state!=='running'||sun.intensity<.2||Math.random()>.56)return;
    for(let i=0;i<3;i++){
     const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+i*.21;
     o.frequency.setValueAtTime(1850+i*175,t);o.frequency.exponentialRampToValueAtTime(2800-i*90,t+.11);
     v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.011,t+.025);v.gain.linearRampToValueAtTime(0,t+.15);
     o.connect(v).connect(a.destination);o.start(t);o.stop(t+.16);
    }
   },4800);
  }
  const on=button.getAttribute('aria-pressed')!=='true';await (on?audioCtx.resume():audioCtx.suspend());
  button.setAttribute('aria-pressed',String(on));button.textContent=on?'Sound on':'Sound off';
 };
 document.addEventListener('visibilitychange',()=>{if(audioCtx&&button.getAttribute('aria-pressed')==='true')document.hidden?audioCtx.suspend():audioCtx.resume()});
}
