// Teaching points along a continuous camera route.
const stops48={
 12:{title:'From the panels to the road',text:'Cables beneath the panels carry direct current to the string inverter. The inverter converts it to alternating current. Its disconnect gives technicians a way to isolate part of the circuit.',more:'Each white inverter serves one array. The feeder takes power to the AC collection cabinet inside the striped barrier. The smaller data link carries monitoring signals.',links:[],
   pins:[[-1.99,3.4,-25,'String inverter'],[-1.72,.1,-25.68,'Feeder conduit']]},
 13:{title:'Water for the nursery',text:'The agricultural well supplies the irrigation filters. The round dials show water pressure. A change in pressure can prompt a filter inspection.',more:'This station sits near the entrance. The filter vessels trap debris before water reaches the drip lines. The gauges are illustrative. The tour does not measure pressure or simulate filter clogging.',links:[],
   pins:[[-1.65,1.9,-29.5,'Wellhead'],[-1.65,2,-33.9,'Filter vessel'],[-2,3.5,-32.3,'Pressure gauge'],[-2.12,2.45,-30.7,'Pump control']]},
 1:{title:'Water at each row',text:'The booster pump raises water pressure. The header feeds the drip lines, and small emitters release water beside each pot.',more:'Water and pesticide spray can reach electrical connections. Before pump service, have qualified personnel verify isolation of its electrical supply. Sunlit PV modules can still produce voltage.',links:[],
   pins:[[-3,.83,-21,'Booster pump'],[.4,.2,-21,'Irrigation header'],[3,.18,-19,'Drip emitter']]},
 14:{title:'Inside the striped barrier',text:'Red feeders carry power to the AC cabinet. The transformer raises voltage and switchgear isolates circuits. Orange lines carry monitoring data from the weather mast and inverters.',more:'The sensor mast represents wind, sunlight and air measurements. Tour readings are simulated. The outgoing power line runs underground to a substation beyond the fence.',links:[0,4],
   pins:[[7,5.6,-66.4,'AC collection'],[18,3.9,-65.6,'Transformer'],[13,5.6,-66.4,'Switchgear'],[24,9,-72,'Weather mast']]},
 6:{title:'Rest and shade',text:'The open shelter gives workers a shaded place to rest. Breaks depend on the heat, the work and the protective clothing worn.',links:[],pins:[[89,6.8,-64,'Rest shelter']]},
 7:{title:'Handwashing after fieldwork',text:'After fieldwork, workers can wash with soap and potable water, dry their hands with single-use towels and dispose of them in the bin.',links:[],pins:[[78.06,4.1,-64,'Soap'],[80.06,4.1,-64,'Single-use towels'],[81,1.25,-62.9,'Waste bin']]},
 8:{title:'Safe drinking water',text:'Workers can refill bottles or drink at the fountain next to the restroom. Drinking water must be accessible throughout the workday.',links:[],pins:[[70.43,3,-67.7,'Drinking fountain'],[79.04,3.47,-63.6,'Handwashing tap']]},
 16:{title:'Water and power to the rows',text:'Follow the purple main from the filters to each booster pump. Red branches power the motors. The separate red feeders carry electricity from the inverters back across the road.',more:'The routes illustrate why irrigation repairs and electrical maintenance need coordination. Color identifies the service. It does not establish safe digging depth.',links:[3,0],pins:[[-1.65,2,-32,'Filters'],[-3,.8,-21,'Row pump'],[-1.72,2,-25,'Inverter']]},
 17:{title:'Water for the crew',text:'The blue line supplies drinking water to the fountain, wash basin and restroom. This supply stays separate from the agricultural well. The red branch powers the lights.',more:'The potable supply enters from outside the site. The equipment behind the restroom represents backflow protection.',links:[1,0],pins:[[70.43,3,-67.7,'Fountain'],[79,3.4,-63.7,'Wash basin'],[75,8,-64.3,'Light']]},
 15:{title:'Behind the restroom',text:'Wastewater flows to the septic tank. Solids settle there. Liquid continues to the drainfield beyond the fence, where soil provides further treatment.',more:'The cleanout provides access to the drain. The tank location and drainfield are conceptual. A real design depends on available land, soils, groundwater and local approvals.',links:[2],
   pins:[[78,.35,-74.5,'Cleanout'],[78,-1.25,-77,'Septic tank'],[85,-1.3,-93,'Drainfield']]}
};
const hues48=['#ff4248','#22cfff','#3aff91','#d072ff','#ff9c25'];
const keys48=['Power','Potable water','Wastewater','Irrigation','Data'];
const glow48=new THREE.Group();glow48.name='Tour underground view';scene.add(glow48);glow48.visible=false;
// Keep perspective at depth. Compare against the depth of the soil surface so
// the earth is see-through while the above-ground equipment still occludes runs.
function build48(n){
 const seg=[],d=[1.25,1,1.5,1,1.05][n];
 const add=(a,b)=>seg.push([new THREE.Vector3(...a),new THREE.Vector3(...b)]);
 for(const pts of supply47[n][2]){
  pts.slice(1).forEach(([x,z],j)=>add([pts[j][0],-d,pts[j][1]],[x,-d,z]));
 }
 const risers=[
  [...rows.flatMap(z=>[[-1.72,z-4.68],[-3.36,z-1]]),[7,-68],[13,-68],[18,-68],[75,-68],[-1.65,-29.5]],
  [[70.22,-67.7],[79.04,-63.43],[67,-72]],
  [[70.63,-67.7],[79.38,-63.43],[78,-74.5],[76,-68]],
  [...rows.map(z=>[-4.1,z]),[-1.65,-29.5],[-2.65,-34.4]],
  [...rows.map(z=>[-.5,z-4]),[24,-72],[7,-68]]
 ];
 for(const [x,z] of risers[n])add([x,-d,z],[x,.15,z]);
 if(n===2)for(const a of [-1,1]){
  add([78+a*3.5,-d,-79],[78+a*3.5,-d,-75]);add([74.5,-d,-77+2*a],[81.5,-d,-77+2*a]);
 }
 const group=new THREE.Group();glow48.add(group);
 for(const [radius,alpha,white] of [[.38,.12,0],[.22,.28,0],[.109,.98,0],[.043,.93,.63]]){
  const mat=new THREE.MeshBasicMaterial({color:new THREE.Color(hues48[n]).lerp(new THREE.Color('white'),white),transparent:true,opacity:alpha,depthWrite:false,toneMapped:false});
  mat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec3 site=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    float t=clamp((cameraPosition.y-.11)/max(.001,cameraPosition.y-site.y),.01,1.);
    vec4 skin=projectionMatrix*viewMatrix*vec4(mix(cameraPosition,site,t),1.);
    gl_Position.z=skin.z/max(.001,skin.w)*gl_Position.w;`)};
  const m=new THREE.InstancedMesh(cachedGeometry(THREE.CylinderGeometry,1,1,1,8),mat,seg.length),o=new THREE.Object3D();
  seg.forEach(([a,b],j)=>{o.position.lerpVectors(a,b,.5);o.scale.set(radius,a.distanceTo(b)+radius*.7,radius);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());o.updateMatrix();m.setMatrixAt(j,o.matrix)});
  m.renderOrder=12+group.children.length;group.add(m);
 }
 return group;
}
const groups48={};
function show48(i){
 const ids=stops48[i]?.links||[];
 glow48.visible=ids.length>0;
 for(const n of ids)groups48[n]??=build48(n);
 for(const n in groups48)groups48[n].visible=ids.includes(+n);
 requestRender();
}
// Camera keys in world feet, joined by smooth interpolation throughout automatic playback.
// x, eye height, z, yaw, pitch, horizontal span at target, distance, mobile and desktop offsets
function ride49(n,local,r,w,h,mobile){
 const left=Math.min(355,.39*w)+32;
 const first=[-4,5.4,-50,-166,-1,78,0,0,1];
 const worker=[-4,5.4,-50,-4,3,78,0,0,1];
 const well=[-8.9,5.7,-32,-91,-26,11.7,8.2,1,1];
 const inverter=[-8.65,5.4,-25.7,-96,-20,10.6,7.3,1,1];
 const pump=[-8.4,5.4,-20.7,-89,-32,11.8,7.7,1,1];
 const ail=[-5,5.4,-11.8,-90,-19,mobile?96:lensVerticalFov(camera.aspect),0,1,1];
 const welfare=[81,5.4,-43,0,-5,mobile?Math.max(92,Math.atan(.59/camera.aspect)*360/Math.PI):Math.max(56,Math.atan(12*h/(w-left)/19)*360/Math.PI),0,1,1];
 const irrigation=[3,19,-47,161,-41,32,26,1,1];
 const electric=[6,21,-47,-21,-39,38,29,1,1];
 const service=[62,22,-49,-34,-40,37,31,1,1];
 const tank=[56,31,-69.5,-62,-49,37,41,1,1];
 const end=[-.2,5.4,-71.1,90,-8.45,2*Math.atan(Math.max(5.31/.68,7.96/(camera.aspect*.86))/(2*9.42))*180/Math.PI,0,0,0];
 function state(v){
  const [x,y,z,a,b,span,dist,up,shift]=v;
  const focal=Math.min((w-(mobile?0:left))/span,h/(span*.68))*dist;
  return [x,y,z,a,b,dist?2*Math.atan(h/(2*focal))*180/Math.PI:span,mobile?0:-Math.min(.193*w,180)*shift,mobile?.165*h*up:0];
 }
 function blend(a,b,f){
  const A=state(a),B=state(b);
  return A.map((v,j)=>v+(B[j]-v)*f);
 }
 let v;
 if(n===0){
  const keys=[[0,first],[23,first],[31,worker],[46,worker],[54,well],[68,well],[72,inverter],[86,inverter],[90,pump],[104,pump]];
  const j=Math.max(1,keys.findIndex(k=>k[0]>=local));
  v=blend(keys[j-1][1],keys[j][1],ease(local,keys[j-1][0],keys[j][0]));
 }else if(n===1&&local<0)v=blend(pump,ail,r);
 else if(n===5){
  if(local<0)v=blend(welfare,service,ease(r));
  else if(local<19)v=blend(service,tank,ease(local,13,19));
  else if(local<49){
   const f=ease(local,33,49);
   v=blend(tank,irrigation,f);
   // Move outward to the road before passing parking, then look along it toward the gate.
   v[2]=-69.5+22.5*ease(local,33,40);
   v[3]=-62+223*ease(local,33,49);
  }else v=blend(irrigation,electric,ease(local,63,72));
 }else if(n===6){
  v=blend(electric,end,ease(r));
  v[0]=6-6.2*ease(r,0,.64);
 }
 if(!v)return;
 const [x,y,z,a,b,fov,dx,dy]=v;
 camera.position.set(x,y,z);yaw=a*Math.PI/180;pitch=b*Math.PI/180;
 camera.fov=fov;camera.setViewOffset(w,h,dx,dy,w,h);
}
function facts48(i){
 const s=stops48[i],u=learnUI;if(!s)return;
 const html='<section class="pins48">'+s.pins.map((p,j)=>'<div><i>'+(j+1)+'</i>'+p[3]+'</div>').join('')+'</section>'+
 (s.links.length?'<section class="key48">'+s.links.map(n=>'<span style="color:'+hues48[n]+'">'+keys48[n]+'</span>').join('')+'</section>':'');
 if(edu.group!==html){u.lessonFacts.innerHTML=html;edu.group=html}
}
function pins48(i){
 const host=learnUI.lessonPins,w=viewport.clientWidth,h=viewport.clientHeight;
 const mobile=w<=720&&w<h,card=learnUI.lesson.getBoundingClientRect(),left=mobile?16:card.right+16;
 let lines='',tags='';const used=[];
 stops48[i].pins.forEach(([x,y,z],j)=>{
  const p=new THREE.Vector3(x,y,z).project(camera),X=(p.x+1)*w/2,Y=(1-p.y)*h/2;
  const side=X<(w+left)/2?-1:1;
  let a,b;
  for(const [dx,dy] of [[29,-32],[-29,-32],[36,22],[-36,22],[10,-61],[-18,48]]){
   a=THREE.MathUtils.clamp(X+side*dx,left,w-16);b=THREE.MathUtils.clamp(Y+dy,74,mobile?card.top-16:h-86);
   if(!used.some(([u,v])=>Math.hypot(a-u,b-v)<32))break;
  }
  used.push([a,b]);lines+='<line stroke="white" stroke-width="1.5" x1="'+X+'" y1="'+Y+'" x2="'+a+'" y2="'+b+'"/><circle fill="white" cx="'+X+'" cy="'+Y+'" r="3"/>';
  tags+='<span style="left:'+a+'px;top:'+b+'px">'+(j+1)+'</span>';
 });
 const html='<svg>'+lines+'</svg>'+tags;if(host.dataset.content!==html||!host.childElementCount){host.innerHTML=html;host.dataset.content=html}
}
