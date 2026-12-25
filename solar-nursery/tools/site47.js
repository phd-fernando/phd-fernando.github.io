// Illustrative utility routes. Plan coordinates and ground projections use the same centerlines.
const supply47=[
 ['Power','#ff5b52',[]],['Drinking water','#48baff',[]],['Wastewater','#51cf86',[]],
 ['Irrigation','#c497ff',[]],['Data','#ffa035',[]],['Service access','#ffdb71',[]]
];
const routes47=new THREE.Group();routes47.visible=false;scene.add(routes47);
const service47=[[12,-68,19,16],[-1.65,-32,5,9],[78,-77,9,6],[74,-63,14,4]];
{
 const root=new THREE.Group();root.name='Water and utilities';scene.add(root);
 const {part:B,run:R,flush}=pvBatch(root);
 const inox=mat(0xb0bfc0,.38,.63),body=mat(0x256568,.55,.19),ink=mat(0x202e31),valve=mat(0xb34e23),white=mat(0xe9ebde),blue=mat(0x2e68a1),yellow=mat(0xf2bd34);
 const U=(n,...p)=>supply47[n][2].push(p);
 for(const [i,z] of rows.entries()){
  const t=z-4.68,x=4+i*.35;
  U(0,[-1.72,t],[x,t],[x,-68],[6.4+i*.36,-68]);
  U(0,[-6.3,z-1],[-3.36,z-1],[-3.36,z]);
  U(3,[-4.9,z],[-3,z]);
  U(4,[-.5,z-4],[-.5,z-6],[-7.7,z-6]);
  service47.push([-2.6,z-4,4.1,4],[-3,z,3.5,2.4]);
  R(body,.088,[-4.9,-1,z],[-4.12,-1,z],[-4.12,-.12,z]);
  R(inox,.054,[-3.36,-1,z-1],[-3.36,.29,z-1],[-2.54,.29,z-1],[-2.54,1.22,z-1],[-2.54,1.22,z]);
  R(inox,.034,[-.5,-1,z-4],[-.5,1.7,z-4],[-1.32,1.7,z-4],[-1.32,2.12,z-4]);
  // Guard stripes on the inverter rack, separate from the DC lead insulation.
  for(const s of [-1,1])for(let j=0;j<6;j++)B(j%2?ink:yellow,[-1.1,.48+.18*j,z+s*1.25],[.07,.18,.175]);
 }
 U(0,[7,-68],[18,-68],[13,-68],[13,-105]);
 U(0,[7,-68],[-6.3,-68],[-6.3,56]);
 U(0,[-6.3,-29.5],[-1.65,-29.5]);
 U(0,[7,-68],[7,-58],[75,-58],[75,-68]);
 U(4,[-7.7,51],[-7.7,-79],[7,-79],[7,-68]);
 U(4,[7,-79],[24,-79],[24,-72]);
 U(3,[-1.65,-29.5],[-1.65,-34.4],[-2.65,-34.4],[-4.9,-34.4],[-4.9,57]);
 U(1,[67,-82],[67,-72],[68.4,-72],[68.4,-71],[76,-71],[76,-68],[79.04,-68],[79.04,-63.43]);
 U(1,[70.22,-71],[70.22,-67.7]);
 U(2,[70.63,-67.7],[70.63,-69.4],[78,-69.4],[78,-77],[78,-88],[91,-88]);
 U(2,[79.38,-63.43],[79.38,-69.4],[78,-69.4]);
 U(2,[76,-68],[76,-69.4]);
 for(const x of [79,83,87,91])U(2,[x,-88],[x,-100]);
 // Physical services below grade. Buried PV feeders already exist in power46.
 supply47.slice(0,5).forEach(([name,color,paths],n)=>{
  for(const pts of paths){if(n===0&&(pts[0][0]===-1.72||pts[0][0]===7&&pts[1][0]===18))continue;R([inox,blue,ink,body,ink][n],[.046,.058,.14,.105,.036][n],...pts.map(([x,z])=>[x,-[1,1.2,2,1,1][n],z]));}
 });
 R(inox,.052,[7,-1,-68],[7,.65,-68]);R(inox,.056,[24,-1,-72],[24,3.8,-72]);
 B(concrete,[78,-2,-77],[7,3.7,4.3]);
 for(const x of [76,80])R(ink,.88,[x,-.16,-77],[x,.05,-77]);
 // Companion risers at the wash basin, toilet, and plumbed drinking fountain.
 for(const [x,z] of [[79.04,-63.43],[76,-68],[70.22,-67.7]])R(blue,.055,[x,-1.2,z],[x,3,z]);
 for(const [x,z] of [[79.38,-63.43],[76,-68],[70.63,-67.7]])R(ink,.095,[x,-2,z],[x,2.43,z]);
 R(inox,.12,[78,-2,-69.4],[78,12.25,-69.4]);R(ink,.096,[78,12.25,-69.4],[78,12.27,-69.4]);
 R(white,.17,[78,-2,-74.5],[78,.31,-74.5]);R(white,.21,[78,.31,-74.5],[78,.42,-74.5]);
 R(inox,.063,[75,-1,-68],[75,8,-68],[75,8,-64.33]);B(white,[75,8,-64.3],[.73,.22,.21]);
 B(ink,[67,0,-75],[1.45,.16,2.06]);B(blue,[67,.09,-75],[1.19,.046,1.75]);
 R(inox,.085,[67,-1.2,-72],[67,1.6,-72],[68.4,1.6,-72],[68.4,-1.2,-72],[68.4,-1.2,-71]);
 R(body,.23,[67.3,1.6,-72],[68.1,1.6,-72]);B(valve,[67.1,1.89,-72],[.48,.07,.1]);
 facilityBounds.push([67.7,-72,.93,.27],[78,-74.5,.22,.22]);
 flush();
}
{
 const root=new THREE.Group();root.name="Gate filter station";scene.add(root);
 root.rotation.y=Math.PI/2;root.position.set(-68.65,0,-22);
 const {part:B,run:R,flush}=pvBatch(root);
 const inox=mat(0xb0bfc0,.38,.63),body=mat(0x256568,.55,.19),ink=mat(0x202e31),valve=mat(0xb34e23),white=mat(0xe9ebde);
 R(inox,.06,[7.5,-1,67],[8.7,-1,67],[8.7,2.12,67]);
 R(body,.105,[7.5,-1,67],[7.5,1.47,67]);
 // Agricultural wellhead, motor controller, filter vessels, gauges and outlet manifold.
 B(concrete,[10,.05,67],[7.45,.24,3.2]);facilityBounds.push([-1.65,-32,1.62,3.75]);
 R(inox,.34,[7.5,-3,67],[7.5,1.8,67]);R(body,.48,[7.5,1.75,67],[7.5,2.09,67]);
 R(inox,.16,[7.5,2,67],[7.5,3.46,67],[11.9,3.46,67]);
 B(ink,[8.7,1.47,67],[.12,2.9,.14]);B(white,[8.7,2.23,66.8],[1.18,1.44,.51]);
 B(body,[8.7,2.46,66.535],[.83,.33,.035]);B(valve,[8.7,1.92,66.48],[.24,.24,.13]);
 for(const x of [10.3,11.9]){
  R(body,.58,[x,.28,67],[x,2.95,67]);R(inox,.16,[x,2.95,67],[x,3.46,67]);
  for(const y of [.46,1.75,2.87])R(ink,.61,[x,y,67],[x,y+.09,67]);
  R(inox,.11,[x,.74,67],[x,.74,66]);
  R(ink,.215,[x,3.47,67],[x,3.47,66.69]);R(white,.181,[x,3.47,66.69],[x,3.47,66.66]);
  for(let j=0;j<=10;j++){const a=(-.8+j*.16)*Math.PI;const point=r=>[x+r*Math.sin(a),3.47+r*Math.cos(a),66.652];R(j>8?valve:ink,.006,point(.13),point(.162))}
  R(ink,.023,[x,3.47,66.65],[x,3.47,66.63]);
  R(ink,.016,[x,3.47,66.64],[x+.07,3.58,66.64]);
 }
 R(inox,.13,[10.3,.74,66],[12.4,.74,66],[12.4,-1,66]);B(valve,[12.2,.97,66],[.51,.08,.14]);
 flush();
}
