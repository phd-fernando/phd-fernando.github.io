// The same artwork is used on the fabric, service fleet and fence directory.
const crewNames=['Nursery','Solar','Water','Sanitation'],crewColors=['#155c38','#173558','#006494','#573966'];
function crewIcon(g,n,x,y,size){
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 g.beginPath();g.arc(0,0,49,0,2*Math.PI);g.fillStyle='#fffef1';g.fill();
 g.lineWidth=4;g.strokeStyle=g.fillStyle=crewColors[n];g.stroke();
 const paths=[
 'M-22 21 Q-41 -18 29 -33 Q40 29 -15 24 L17 -17 L-29 32 L-34 27 L-22 17Z',
 'M4 -36 L-26 5 L-5 5 L-14 37 L27 -9 L6 -9 L19 -36Z',
 'M0 -36 C-9 -19 -26 -5 -26 9 A26 26 0 0 0 26 9 C26 -5 9 -19 0 -36Z',
 'M-31 -9 Q-31 -18 -22 -18 H19 Q29 -18 29 -8 V8 Q29 17 20 17 H-22 Q-31 17 -31 8Z M-17 -21 V-27 H-3 V-21 Z M-22 19 H-14 V25 H-22 Z M12 19 H20 V25 H12Z'
 ];
 g.fill(new Path2D(paths[n]));
 if(n===0){g.strokeStyle='#fffef1';g.lineWidth=4;g.stroke(new Path2D('M-19 20 L16 -15'))}
 if(n===2||n===3){g.fillStyle='#fffef1';g.fill(new Path2D(n===2?'M-17 4 Q-20 19 -4 24 L-2 19 Q-12 16 -12 4Z':'M0 -13 Q-16 9 0 11 Q16 9 0 -13Z'))}
 g.restore()
}
const badgeSheet=document.createElement('canvas');badgeSheet.width=1024;badgeSheet.height=256;
crewNames.forEach((_,n)=>crewIcon(badgeSheet.getContext('2d'),n,128+256*n,128,238));
const badgeMap=new THREE.CanvasTexture(badgeSheet);badgeMap.colorSpace=THREE.SRGBColorSpace;badgeMap.anisotropy=4;
const visitingCrew={value:3};
function vestCoordinates(geometry,tags,pose,role){
 const points=geometry.attributes.position,uv=new Float32Array(points.count*4);
 // Project the patches in the local plane of the torso, including bent poses.
 const [cy,cz,tilt]=pose==='notes'?[4.27,.165,-.04]:pose==='notesFemale'?[3.95,.155,-.04]:pose.startsWith('kneel')?[2.37,.55,.51]:[2.55,.58,.64];
 for(let i=0;i<points.count;i++){
  const dy=points.getY(i)-cy,dz=points.getZ(i)-cz;
  uv.set([points.getX(i),dy*Math.cos(tilt)+dz*Math.sin(tilt),dz*Math.cos(tilt)-dy*Math.sin(tilt),tags[i]===2?role+1:0],4*i);
 }
 geometry.setAttribute('vestCoord',new THREE.BufferAttribute(uv,4))
}
function printVests(){
 const prior=workerMaterial.onBeforeCompile;
 workerMaterial.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.uniforms.uBadges={value:badgeMap};shader.uniforms.uVisit=visitingCrew;
  shader.vertexShader='attribute vec4 vestCoord; varying vec4 vPatch;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPatch=vestCoord;');
  shader.fragmentShader='uniform sampler2D uBadges;uniform float uVisit;varying vec4 vPatch;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(vPatch.w>.9) {
    float role=vPatch.w>2.5?uVisit:vPatch.w-1.;
    vec2 uvp=vPatch.z<0.?vec2(-vPatch.x,vPatch.y)/.62:vec2(vPatch.x-.143,vPatch.y-.045)/.248;
    if(max(abs(uvp.x),abs(uvp.y))<.5){
     vec4 ink=texture2D(uBadges,vec2((role+.5+uvp.x)*.25,.5+uvp.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a);
    }
   }`);
 };
 workerMaterial.customProgramCacheKey=()=> 'textile415';workerMaterial.needsUpdate=true;
}
