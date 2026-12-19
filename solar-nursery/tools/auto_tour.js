const tourPath=[[-7,-38],[103,-38],[103,-10],[-7,-10]],tourButton=document.querySelector('#autoTour');let tour=false,tourLeg=0;
function setTour(on){if(on===tour)return;tour=on;tourButton.textContent=on?'Auto tour: ON':'Auto tour: Row 1';tourButton.setAttribute('aria-pressed',String(on));
 if(on){enter();camera.position.set(tourPath[0][0],playerHeight,tourPath[0][1]);tourLeg=1;yaw=-Math.PI/2;pitch=-.05;setLook();updateLocation();status.textContent='Auto tour · walking around solar array 1 · any movement key or the joystick stops it';}
 else status.textContent='Auto tour stopped · WASD / arrows · mouse or touch to look';requestRender();}
tourButton.onclick=()=>setTour(!tour);
function stepTour(dt){if(!tour)return;if(overview||!walk){setTour(false);return}
 if(keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||joy.x||joy.y){setTour(false);return}
 let [tx,tz]=tourPath[tourLeg],dx=tx-camera.position.x,dz=tz-camera.position.z,d=Math.hypot(dx,dz);
 if(d<.25){tourLeg=(tourLeg+1)%tourPath.length;[tx,tz]=tourPath[tourLeg];dx=tx-camera.position.x;dz=tz-camera.position.z;d=Math.hypot(dx,dz)}
 const step=Math.min(d,Math.max(3,moveSpeed*.4)*dt);if(d>0)moveWithCollision(dx/d*step,dz/d*step);
 const a=Math.atan2(-dx,-dz)-yaw,turn=Math.atan2(Math.sin(a),Math.cos(a));yaw+=turn*Math.min(1,dt*2.5);setLook();updateLocation();requestRender();}
