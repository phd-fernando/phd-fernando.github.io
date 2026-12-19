window.__dbg={camera,scene,renderer,isWalkable,requestRender,
 setPose:(x,y,z,yw,pt)=>{overview=false;walk=true;camera.position.set(x,y,z);yaw=yw;pitch=pt;setLook();updateLocation();},
 pos:()=>camera.position.toArray(),yaw:()=>yaw,
 sunState:()=>[...sun.position.toArray().map(v=>v.toFixed(3)),sun.intensity.toFixed(4),ambient.intensity.toFixed(4),renderer.toneMappingExposure.toFixed(4),sun.castShadow].join(','),
 labelTexts:()=>{const a=[];measurementGroup.traverse(o=>{const m=o.material?.map;if(m?.userData?.labelText)a.push(m.userData.climate?m.userData.labelText+'/'+m.userData.comparison:unitText(m.userData.labelText))});return a.join('\n')},
 signature:()=>{let meshes=0,inst=0,verts=0,mats=new Set(),texs=new Set();scene.traverse(o=>{if(!o.isMesh&&!o.isSprite&&!o.isLine)return;meshes++;inst+=o.isInstancedMesh?o.count:1;verts+=o.geometry.attributes.position.count;for(const m of [].concat(o.material)){mats.add(m.type+m.color?.getHexString());for(const v of Object.values(m))if(v?.isTexture)texs.add(v.image?.width+'x'+v.image?.height)}});return {meshes,inst,verts,materialKinds:mats.size,textureSizes:[...texs].sort().join(' ')}}
};
