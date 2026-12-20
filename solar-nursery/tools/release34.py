from pathlib import Path
import hashlib,json,sys
def apply(root,src):
 root=Path(root);src=Path(src);d=Path(__file__).parent
 def read(p):return p.read_text(encoding='utf8')
 def write(p,s):p.write_text(s,encoding='utf8')
 def ext(n):return read(d/n) if (d/n).exists() else ''
 p='js/asset-manifest.js'
 m=json.loads(read(src/p).split('export default ')[1].strip().rstrip(';'))
 for file in (root/'assets/gpu').glob('*'):
  k=file.stem
  if k in m and m[k]['path']!=str(file.relative_to(root)):(root/m[k]['path']).unlink(missing_ok=True)
  m[k]=dict(path=file.relative_to(root).as_posix())
 for item in m.values():
  data=(root/item['path']).read_bytes();item.update(bytes=len(data),hash=hashlib.sha256(data).hexdigest()[:10])
 write(root/p,'export default '+json.dumps(m,indent=1)+';\n')
 h=read(src/'index.html').replace('🌡️','').replace('💧','').replace('<div id="quick">',ext('dock.html')+'<div id="quick">')
 for k,path in [('Temp','M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 9v9'),('RH','M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2Z')]:
  for kind in ['under','between']:
   a='<b id="'+kind+k+'"'
   h=h.replace(a,'<svg viewBox="0 0 24 24" aria-label="'+('Temperature' if k=='Temp' else 'Relative humidity')+'"><path d="'+path+'"/></svg>'+a)
 write(root/'index.html',h)
 write(root/'css/app.css',read(src/'css/app.css')+'\n'+ext('dock.css'))
 s=read(src/'js/main.js')
 def before(a,b):
  nonlocal s
  assert a in s,a
  s=s.replace(a,b+'\n'+a,1)
 before('const sharedPhotoLoads=',ext('basis.js')+'\n'+ext('gpu.js'))
 s=s.replace('window.__dbg={duration','window.__dbg={formats,duration')
 before('new ResizeObserver(resize)',ext('nature.js')+'\n'+ext('dock.js'))
 s=s.replace("document.querySelector('#cleanToggle').textContent='Immersive'","void 0")
 s=s.replace("function dimension(a,b,label,small=false){","function dimension(a,b,label,small=false){const startMark=measurementGroup.children.length;")
 s=s.replace(" sprite.material.dispose();"," for(const child of measurementGroup.children.slice(startMark))child.userData={anchor:mid,kind:label.startsWith('Worker')?'outlines':'structures'};sprite.material.dispose();")
 s=s.replace('const record={kind,line,tag,','line.userData=tag.userData={kind:"outlines",anchor:tag.position};const record={kind,line,tag,')
 s=s.replace("☀️ Sun","Sun").replace("🌡️ ","").replace("💧 ","")
 s=s.replace("if(groundOverlay.visible)zoneButton.click();if(!animateSolarTime)animateTimeButton.click();","if(groundOverlay.visible)zoneButton.click();if(!animateSolarTime)animateTimeButton.click();restore();")
 s=s.replace('requestAnimationFrame(animate);const elapsed=', 'requestAnimationFrame(animate);if(document.hidden)return;const elapsed=')
 s=s.replace('if(renderDirty){updatePlantLOD();renderer.render(scene,camera);renderDirty=false;}',"""nature(now);
 if(renderDirty){if(walk&&!overview&&(tour||keys.w||keys.s||keys.a||keys.d||keys.arrowup||keys.arrowleft||keys.arrowright||keys.arrowdown||joy.x||joy.y))adapt(elapsed);
 skyLayer.material.uniforms.light.value=Math.min(1,ambient.intensity/1.4);filterMarks();updatePlantLOD();renderer.render(scene,camera);renderDirty=false;}""")
 s=s.replace('if(changed)invalidateShadows();','if(changed)requestRender();')
 s=s.replace('if(shadowSolarKey!==shadowKey)', 'if(sun.castShadow&&shadowSolarKey!==shadowKey)')
 s=s.replace('thresholds:[0,21,42,80]', 'thresholds:[0,19,36,64]').replace('thresholds:[0,14,29,58]','thresholds:[0,12,24,45]')
 s=s.replace('const p=graphicsProfiles[graphicsQuality];let changed=false;',"""const p=graphicsProfiles[graphicsQuality];let changed=false;
 camera.updateMatrixWorld();
 const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));""")
 s=s.replace('const horizontal=Math.hypot(Math.max(0,Math.abs(camera.position.x-tile.x)', 'if(!force&&!frustum.intersectsObject(tile.mesh))continue;const horizontal=Math.hypot(Math.max(0,Math.abs(camera.position.x-tile.x)')
 s=s.replace('window.__dbg={formats,','window.__dbg={get marks(){return marks},formats,')
 s=s.replace('batchStaticMeshes();scene.updateMatrixWorld(true);','batchStaticMeshes();initNature();scene.updateMatrixWorld(true);')
 s=s.replace("function textSprite(text,color='#ffffff',bg='#12232bdd'){","const labelTextures=new Map();function textSprite(text,color='#ffffff',bg='#12232bdd'){if(text!=='Climate estimate'&&labelTextures.has(text))return new THREE.Sprite(new THREE.SpriteMaterial({map:labelTextures.get(text),depthTest:true,depthWrite:false,transparent:true,alphaTest:.02,toneMapped:false}));")
 s=s.replace('tex.userData.labelText=text;', "tex.userData.labelText=text;if(text!=='Climate estimate')labelTextures.set(text,tex);")
 s=s.replace("g.fillText(map.userData.labelText,384,62,730);","""g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(45,51);g.lineTo(45,30);g.arc(52,30,7,Math.PI,2*Math.PI);g.lineTo(59,51);g.arc(52,60,11,-.89,4.03);g.stroke();g.fillText(map.userData.labelText,403,62,640);""")
 s=s.replace("e=>{keys[e.key.toLowerCase()]=true;", "e=>{if(e.target.matches?.('input,select,textarea'))return;keys[e.key.toLowerCase()]=true;")
 s=s.replace("document.addEventListener('keyup'", "window.addEventListener('blur',()=>{for(const k of Object.keys(keys))keys[k]=false;releaseJoy()});document.addEventListener('keyup'")
 write(root/'js/main.js',s)
if __name__=='__main__':apply(Path('.'),Path(sys.argv[1]))
