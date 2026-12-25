from pathlib import Path
d=Path(__file__).resolve().parent
p=d.parent/'js/main.js'
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
sub('function workerPoseGeometry(pose){',(d/'crews415.js').read_text()+'\nfunction workerPoseGeometry(pose){')
sub('const workerNumber=workerVisuals.length;',"""const workerNumber=workerVisuals.length;
 const duty=x===-5&&z===-61?1:x===56.1?2:0;
 shirt=[0x667d3e,0x1c3656,0x3a4046][duty];""")
sub('const helmet=[0xeec229,0xf1cb37,0xeeb82d,0xe8e2d8][workerNumber%4]', 'const helmet=0xffca28')
sub('const colors=new Float32Array(template.tags.length*3);','vestCoordinates(geometry,template.tags,variant,duty);\n const colors=new Float32Array(template.tags.length*3);')
sub('workerVisuals.push({group:g','g.name=crewNames[duty]+" crew";workerVisuals.push({group:g')
sub('workerVisuals.pop();tech.position','const techInfo=workerVisuals.pop();tech.userData.info=techInfo.variant;tech.position')
sub("serviceBay.visible=v!=='none';","""serviceBay.visible=v!=='none';
 visitingCrew.value=v==='water'?2:3;
 const tech=serviceBay.children.at(-1);
 tech.name=crewNames[visitingCrew.value]+' crew';
 const color=tech.children[0].geometry.attributes.color,tags=workerPoseGeometry(tech.userData.info).tags;
 const shirt=new THREE.Color(v==='water'?0x79b9df:0x3a4046);
 for(let j=0;j<tags.length;j++)if(tags[j]===1)color.setXYZ(j,shirt.r,shirt.g,shirt.b);
 color.needsUpdate=true;""")
sub(" const c=document.createElement('canvas');c.width=c.height=96;"," printVests();\n const c=document.createElement('canvas');c.width=c.height=96;")
sub("const y=228+j*192;","const y=211+j*154;")
sub("52,y,1432,160","52,y,1432,143")
sub("52,y,12,160","52,y,12,143")
sub("label(head,94,y+65,58);label(detail,94,y+124,45);","label(head,94,y+58,54);label(detail,94,y+114,43);")
sub(" rect('#12344a',0,820,1536,204);",""" crewNames.forEach((name,n)=>{crewIcon(g,n,100+n*367,744,103);label(name,164+n*367,760,43,crewColors[n])});
 rect('#12344a',0,820,1536,204);""")
sub("  for(const side of [-1,1])badge(side*3.08", """  for(const side of [-1,1]){
   const m=new THREE.MeshBasicMaterial({map:badgeMap,transparent:true,depthWrite:false,toneMapped:false});
   const q=new THREE.PlaneGeometry(1.55,1.55),uv=q.attributes.uv;
   for(let k=0;k<uv.count;k++)uv.setX(k,(uv.getX(k)+(water?2:3))/4);
   const sign=shape(q,m,side*3.09,5.82,-6.63);sign.rotation.y=side*Math.PI/2;sign.castShadow=false;
  }
  for(const side of [-1,1])badge(side*3.08""")
sub("function present(i){",(d/'cards415.js').read_text()+'\nfunction present(i){')
sub("const stops48={","""const stops48={
 22:{title:'Grower response',text:'',pins:[],links:[]},
 23:{title:'Utility offer',text:'',pins:[],links:[]},""")
sub('17,218,218,89','17,218,218,129')
sub('5:[13,33,63,89]','5:[13,33,63,89,109,129]')
sub('[0,19,49,72]','[0,19,49,72,89,109]')
sub('[17,15,16,14][part]','[17,15,16,14,22,23][part]')
sub("?'Irrigation pump':'Nursery worker'","?'Irrigation pump':'Solar technician'")
sub('7 min 25 s','8 min 05 s')
sub(" u.lesson.scrollTop=0;\n}\nfunction pauseLesson"," decision415(i,u);\n u.lesson.scrollTop=0;\n}\nfunction pauseLesson")
sub("if(stops48[i])return facts48(i);","if(i===22||i===23)return;\n if(stops48[i])return facts48(i);")
sub("if(stops48[i])return pins48(i);","if(i===22||i===23)return;\n if(stops48[i])return pins48(i);")
sub("if(s.more)u.lessonExtras.innerHTML=", "if(![18,19,20,21,22,23].includes(i))u.lessonExtras.innerHTML='<h4>'+s.title+'</h4>'+s.text+u.lessonExtras.innerHTML;\n  if(s.more)u.lessonExtras.innerHTML=")
p.write_text(s)
sub('new THREE.Color(shirt),new THREE.Color(vest),new THREE.Color(0xa5aaa0)','new THREE.Color(0xd2dad5),new THREE.Color(vest),new THREE.Color(shirt)')
sub('if(tags[j]===1)color.setXYZ','if(tags[j]===3)color.setXYZ')
sub('worker(-5,-61,false,0x577d91,0x985e43,1.94)','worker(-5,-61,false,0x577d91,0x985e43,2.28)')
sub('56.1,-62.2,-1.15','56.1,-62.2,-2.03')
sub("if(s.more)u.lessonExtras.innerHTML='<h4>'+s.title+'</h4>'+s.more+u.lessonExtras.innerHTML;", "if(s.more)u.lessonExtras.innerHTML+='<h4>Site details</h4>'+s.more;")
p.write_text(s)
