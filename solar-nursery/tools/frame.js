// Size the three measurement views to the viewport left free by the caption.
function measurementView(s,w,h,portrait){
 const left=portrait?0:Math.min(355,.39*w)+32;
 const center=(w+left)/2,cy=h*(portrait?.354:.5);
 const available=w-left;
 for(const [stop,range,angle,tilt,dist,span] of [[156,11,90,0,5.7,17.3]]){
  const b=s<=156?ease(s,128,156):1-ease(s,156,196);
  if(!b)continue;
  const focal=Math.min(available*dist/span,h*(portrait?.36:.75));
  const fov=2*Math.atan(h/(2*focal))*180/Math.PI;
  camera.fov=THREE.MathUtils.lerp(camera.fov,fov,b);
  const v=camera.view,dy=stop===156?1.85*focal/dist:0;
  camera.setViewOffset(w,h,THREE.MathUtils.lerp(v.offsetX,w/2-center,b),THREE.MathUtils.lerp(v.offsetY,h/2-cy+dy,b),w,h);
 }
}
function measurementPins(i){
 const host=learnUI.lessonPins,w=viewport.clientWidth,h=viewport.clientHeight;
 const phase=edu.part;
 const key=[i,phase,widePreview,w,h,metricUnits,solidLabels,timeSlider.value].join('/');
 if(host.childElementCount&&host.dataset.layout===key)return;
 const project=(x,y,z)=>{
  const p=new THREE.Vector3(x,y,z).project(camera);
  return [(1+p.x)*w/2,(1-p.y)*h/2];
 };
 const side=w<=720&&w<h?0:learnUI.lesson.getBoundingClientRect().right+9;
 const f=Math.min(w<520?12:14,Math.max(10,(w-side-52)/23));
 let svg='',tags='';
 function tag(x,y,str,angle=0,size=f){
  const width=str.length*.565*size+18;
  const a=angle*Math.PI/180;
  const m=Math.abs(Math.cos(a))*width*.5+Math.abs(Math.sin(a))*13+4;
  x=THREE.MathUtils.clamp(x,side+m,w-m);
  tags+='<g transform="translate('+x+' '+y+') rotate('+angle+')"><rect x="'+(-width/2)+'" y="-13" width="'+width+'" height="26" rx="5" fill="'+(solidLabels?'#26343b':'#26343bc9')+'"/><text text-anchor="middle" y="4.5" fill="white" font-family="Arial,sans-serif" font-weight="bold" font-size="'+size+'">'+str+'</text></g>';
 }
 function line(a,b){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=6*Math.sin(angle),dy=6*Math.cos(angle);
  svg+='<g stroke="#fff" stroke-width="1.6" style="filter:drop-shadow(0 1px 1px #14221e)"><line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke-dasharray="5 5"/>';
  for(const [x,y] of [a,b])svg+='<line x1="'+(x-dx)+'" x2="'+(x+dx)+'" y1="'+(y+dy)+'" y2="'+(y-dy)+'"/>';
  svg+='</g>';
 }
 if(i===2){
  for(const [shade,z,name] of [[true,-17.3,'Philodendron'],[false,-6,'Hibiscus']]){
   if(phase===0&&!shade||phase===1&&shade)continue;
   const [x,y]=project(8,3.2,z);
   const data=byId(shade?'clockShadeClimate':'clockSunClimate').textContent;
   const delta=climateTemplates.get(shade).material.map.userData.comparison.split(' · ')[0];
   const pad=f*5.4+10,mid=(w+side)/2;
   const cx=shade?THREE.MathUtils.clamp(x,side+pad,mid-pad):THREE.MathUtils.clamp(x,mid+pad,w-pad),cy=Math.max(106,y-69);
   tag(cx,cy-25,name,0,f-1);tag(cx,cy+3,data);
   tag(cx,cy+31,delta,0,f-1);
  }
 }
 else if(i===4){
  const leftEdge=rows[0]+projection/2,rightEdge=rows[1]-projection/2;
  const near=rows[0]+5.4+5/12,far=rows[1]-13-5/12;
  const a=project(69,low,leftEdge),b=project(69,low,rightEdge);
  aisleRuler(w,h,near,far,leftEdge,rightEdge);tag((a[0]+b[0])/2+38,(a[1]+b[1])/2-25,unitText('Panel gap · 12 ft'));
  const A=project(69,.12,near),B=project(69,.12,far);
  tag((A[0]+B[0])/2-15,(A[1]+B[1])/2+23,unitText('Aisle · 6.77 ft'));
  if(widePreview){
   const C=project(69,.12,far+2);

   tag(C[0]+22,Math.max(B[1],C[1])+23,unitText('+2 ft'));
  }
 }else{
  const L=project(100,high,-14),R=project(100,low,-28),base=project(100,0,-21)[1];
  line(L,R);
  const slope=Math.atan2(R[1]-L[1],R[0]-L[0])*180/Math.PI;
  tag((L[0]+R[0])/2,(L[1]+R[1])/2-23,unitText('Surface · 14.88 ft · 19°'),slope);
  for(const [z,height,txt] of [[-14,high,'7.03 ft'],[-21,low+rise/2,'4.51 ft'],[-28,low,'2 ft']]){
   const a=project(100,height,z),b=project(100,0,z);
   line(a,b);
   tag(a[0]+(z===-14?-17:17),Math.min(base-16,(a[1]+base)/2),unitText(txt),-90,f-1);
  }
  const post=project(100,0,-21)[0],edge=R[0];
  line([post,base-5],[edge,base-5]);
  tag((post+edge)/2,base-22,unitText('Low clearance · 7 ft'),0,Math.min(f-1,(edge-post-15)/11));
  line([L[0],base+25],[R[0],base+25]);tag((L[0]+R[0])/2,base+25,unitText('Footprint · 14 ft'));
 }
 host.innerHTML='<svg aria-label="Measurements" viewBox="0 0 '+w+' '+h+'">'+svg+tags+'</svg>';host.dataset.layout=key;
}
