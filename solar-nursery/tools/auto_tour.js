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
