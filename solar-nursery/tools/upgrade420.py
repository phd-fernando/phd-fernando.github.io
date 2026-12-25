from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
p=root/'js/main.js'
s=p.read_text()
def rep(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
def block(a,b,t):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+t+s[j:]
# Road frontage
rep('detailedRestroomDoor(x,z+3.5)','detailedRestroomDoor(x-2.55,z+3.5)')
rep('sign.position.set(x,7.9,z+3.59)','sign.position.set(x-2.55,7.9,z+3.59)')
rep('box(.45,.35,.12,steelSink,77.04','const hardwareStart=scene.children.length;box(.45,.35,.12,steelSink,77.04')
rep('box(1.85,1.09,.12,steelSink,73','for(const m of scene.children.slice(hardwareStart))m.position.x-=2.55;\n box(1.85,1.09,.12,steelSink,79')
rep('dark,73,7.38','dark,79,7.38')
rep('steelSink,73,7.0','steelSink,79,7.0')
rep('79.04','76.72');rep('79.38','77.06')
rep('const a=70.43,b=-67.7;',"""const a=79.43,b=-63.43;
 box(.09,2.35,1.96,steelSink,78.22,3.22,-63.49);
 box(10.15,.14,3.18,roofShade420(),76.24,8.93,-62.99).rotation.x=.082;
 function roofShade420(){return mat(0x536264,.7,.25)}
 for(const x of [71.7,80.45])beam([x,7.12,-64.42],[x,8.78,-61.7],.066,steelSink);
 plaque(a,5.52,-64.41,1.89,.87,['DRINKING WATER','AGUA POTABLE'],'#17618b');""")
rep('70.22','79.22');rep('70.63','79.63')
rep('79.22,-71','79.22,-68');rep('U(1,[79.22,-68]','U(1,[76.72,-68],[79.22,-68]')
rep('79.22,-67.7','79.22,-63.43');rep('79.63,-67.7','79.63,-63.43')
rep('70.43,3,-67.7','79.43,3,-63.43');rep('79,3.4,-63.7','76.72,3.4,-63.7')
rep("pins:[[78.06,4.1,-64,'Soap'],[80.06,4.1,-64,'Single-use towels'],[81,1.25,-62.9,'Waste bin']]","pins:[[75.73,4.1,-64,'Soap'],[76.72,2.8,-63.4,'Wash basin'],[77.74,4.1,-64,'Single-use towels'],[81,1.25,-62.9,'Waste bin']]")
block(" 8:{title:'Safe drinking water'",' 16:{title:',""" 8:{pins:[[79.43,3,-63.43,'Drinking fountain']],links:[]},
""")
rep('const end=[-.2','const end=[-.2')
rep('[[0,first],[23,first],[31,worker],[46,worker],[54,well],[68,well],[72,inverter],[86,inverter],[90,pump],[104,pump]]','[[0,first],[25,first],[33,worker],[55,worker],[63,well],[91,well],[95,inverter],[123,inverter],[127,pump],[145,pump]]')
block(' else if(n===4&&local>=52)',' if(!v)return;',""" else if(n===4&&local>=0){
  const bay=[66,7.1,-48,40,-7,24,25,1,1];
  const front=[76.6,5.4,-49,0,-5,15,15,1,1];
  if(local<37)v=blend(welfare,bay,ease(local,32,37));
  else v=blend(bay,front,ease(local,59,65));
 }else if(n===5){
  if(local<0)v=blend([76.6,5.4,-49,0,-5,15,15,1,1],service,ease(r));
  else if(local<22)v=blend(service,tank,ease(local,16,22));
  else if(local<56){
   v=blend(tank,irrigation,ease(local,40,56));
   v[2]=-69.5+22.5*ease(local,40,47);
  }else v=blend(irrigation,electric,ease(local,71,80));
 }else if(n===6){
  const map=[...end];map[7]=1;map[8]=1;
  map[5]=2*Math.atan(Math.max(5.31/.49,7.96/((mobile?w:w-left)/h*.83))/(2*9.42))*180/Math.PI;
  v=local<0?blend(electric,map,ease(r)):blend(map,end,ease(local,32,35));
  if(local<0)v[0]=6-6.2*ease(r,0,.64);
 }
""")
block('const chapters=[','const stages=[];',"""const chapters=[[0,0,0,145],[2,37,37,32],[4,81,81,25],[5,156,156,22],[6,196,196,84],[17,218,218,98],[23,242,242,36]];
const offsets=[[0,33,63,95,127],[0,17],[0],[0],[0,14,37,65],[0,22,56,80],[0]];
const holds49={0:[25,55,91,123,145],4:[14,32,59,84],5:[16,40,71,98],6:[32]};
const sequence420=[[0,11,13,12,1],[2,2],[4],[5],[6,18,19,7],[17,15,16,14],[23]];
const ordinal420=(n,part)=>[0,5,7,8,9,13,17][n]+part;
""")
rep('function subject(id,t){','''function subject(id,t){
 if(id===19&&t>=48)return 20;
 if(id===7&&t>=77)return 8;''')
rep('if(i===4)html=edu.part?', 'if(i===4)html=widePreview?')
rep("if(phase===0&&!shade||phase===1&&shade)continue;","if(phase===0&&!shade)continue;")
rep('if(under&&edu.part!==1||between&&edu.part!==0)','if(under||between&&edu.part!==0)')
block('const decisions415=', 'function pauseLesson(value)',"""const cards420="""+json.dumps(json.loads((root/'tools/cards420.json').read_text()),ensure_ascii=False,indent=1)+""";
function present(i){
 const u=learnUI;
 edu.index=i;edu.group=null;edu.more=false;edu.focus=-2;
 u.lessonPins.replaceChildren();u.lessonFacts.replaceChildren();
 u.lessonExtras.hidden=true;u.learn.hidden=true;
 const show=i>=0&&i!==10;
 u.lesson.classList.toggle('introCards',i===0||i===11);
 u.lesson.classList.toggle('shown',show);u.lesson.inert=!show;
 if(!show)return;
 const idx=ordinal420(edu.leg,edu.part),[who,title,copy]=cards420[idx];
 u.lessonHeader.textContent=who;
 const count=document.createElement('span');count.textContent=String(idx+1).padStart(2,'0')+' / 18';u.lessonHeader.append(count);
 u.lessonTitle.textContent=title;u.lessonText.hidden=false;u.lessonText.textContent=unitText(copy);
 const refs=byId('lessonRefs');refs.replaceChildren();
 const law=(label,url)=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=label+' ↗';refs.append(a)};
 const field=()=>law('OSHA §1928.110','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.110');
 if(i===11)law('OSHA §1910.335','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.335');
 if(i===6)law('OSHA heat guidance','https://www.osha.gov/heat-exposure/water-rest-shade');
 if(i===18||i===19)law('Florida 64E-14.016','https://flrules.org/gateway/ruleNo.asp?id=64E-14.016');
 if(i===7||i===18)field();
 if(i===2){
  const shade=!edu.part,area=rowLength*(shade?projection/2:rows[1]-rows[0]-projection);
  u.lessonFacts.innerHTML=rowFact(shade?'Under each array':'Between adjacent rows',unitText(area+' ft²'))+
   rowFact('Share of the 4 arrays and 3 gaps',Math.round(100*area*(shade?4:3)/9200)+'%')+
   rowFact(shade?'Philodendrons along this aisle':'Hibiscus along this aisle',shade?'94 pots':'96 pots')+'<small>Simulated microclimate · '+byId('clockTime').textContent+'</small>';
 }
 u.lesson.scrollTop=0;
}
learnUI.lesson.addEventListener('pointerdown',()=>{if(edu.on&&!edu.paused)pauseLesson(true)});
learnUI.lesson.addEventListener('wheel',()=>{if(edu.on&&!edu.paused)pauseLesson(true)},{passive:true});
""")
block(' if(!value&&edu.more)', 'learnUI.lpause.onclick=', '}\n')
block(' if(edu.t>=stages[6].start)', ' // All captioned stops',""" const finishAt=stages[6].start+35;
 if(edu.t>=finishAt){edu.t=finishAt;if(!edu.paused)pauseLesson(true)}
 const u=learnUI,time=edu.t,n=stages.findIndex(k=>time<k.end),k=stages[n],at=time>=k.start;
 const t=time-k.start,part=at?offsets[n].filter(v=>v<=t).length-1:0;
 let i=at?sequence420[n][part]:-1;
 if(at&&holds49[n]&&t>=holds49[n][part])i=-1;
 if(time>=finishAt)i=10;
 const demo=n<4||n===4&&t<62;
 changeStation(demo?'portable':'permanent',i===19?(t<48?'waste':'water'):'none');
 const widen=i===4&&t>=8&&t<17;
 const focusId=subject(i,t);
""")
rep('const lock=[n,i,part,vw','const lock=[n,i,part,widen,focusId,vw')
rep('edu.focus===i){','edu.focus===focusId){')
rep('if(i>=0&&!seek&&edu.index===i','if(i===10&&edu.index===10&&!seek&&edu.lock===lock)return;\n if(i>=0&&!seek&&edu.index===i')
rep('facts(i,time-k.start);markers(i);','facts(focusId,time-k.start);markers(focusId);')
rep('const widening=i===4&&part===1?1:0;', 'const widening=widen?1:0;')
rep('if(at&&i>=0){','if(at&&i>=0&&i!==10){')
rep('if(i!==edu.index||changed)present(i);','if(i!==edu.index||changed||edu.lastUnits!==metricUnits){present(i);edu.lastUnits=metricUnits;}')
rep('if(edu.index<0)return jump(edu.leg,offsets[edu.leg].find(t=>t>edu.t-stages[edu.leg].start)??0);','if(edu.index<0){const upcoming=offsets[edu.leg].find(t=>t>edu.t-stages[edu.leg].start);return upcoming===undefined?jump(edu.leg+1):jump(edu.leg,upcoming)}')
rep('if(edu.leg===6&&edu.index===10)','if(edu.leg===6&&edu.index!==10&&edu.t>=stages[6].start){edu.t=stages[6].start+35;runLesson(0,true);return}\n if(edu.leg===6&&edu.index===10)')
rep('if(edu.index<0&&edu.t>=stages[edu.leg].start)','if(edu.index===10)return jump(6);\n if(edu.index<0&&edu.t>=stages[edu.leg].start)')
rep('if(i===10)u.lpause.textContent', "if(i===10)u.lpause.textContent")
p.write_text(s)
rep('7 stops · 8 min 05 s','18 cards · 8 min 18 s')
rep('function nurseryMap(){','let mapEmphasis=()=>{};\nfunction nurseryMap(){')
rep(' box(8.12,5.49,.2,steel,64.7',""" const clean=g.getImageData(0,0,1536,1024);
 let previous=0;
 mapEmphasis=mode=>{
  if(previous===mode)return;
  previous=mode;g.putImageData(clean,0,0);
  if(mode){
   g.save();g.strokeStyle='#0c7662';g.lineWidth=12;g.lineJoin='round';
   const frame=(x,y,w,h)=>{g.strokeRect(x,y,w,h)};
   if(mode===1){frame(94,203,792,450);frame(955,165,550,307)}
   else{frame(45,715,893,262);frame(955,503,550,364)}
   g.restore();
  }
  tex.needsUpdate=true;requestRender()
 };
 box(8.12,5.49,.2,steel,64.7""")
rep('const focusId=subject(i,t);','const focusId=subject(i,t);mapEmphasis(i===23?(t<16?1:2):0);')
rep('aisleInk.visible=false;show48(-1);','mapEmphasis(0);aisleInk.visible=false;show48(-1);')
rep('...(i===1&&j===0?', '...(i===7?[[side*[-36,0,37,27][j],[-27,37,-26,-30][j]]]:[]),...(i===1&&j===0?')
rep(' if(i===10)return;', ' if(i===10)return;') if ' if(i===10)return;' in s else None
rep(' if(i===10)u.lpause.textContent', " if(i===10)u.lpause.textContent")
rep('const a=79.43,b=-63.43;',"""const a=79.43,b=-63.43;
 const icon=document.createElement('canvas');icon.width=icon.height=128;
 const ctx=icon.getContext('2d');ctx.fillStyle='#17618b';ctx.beginPath();ctx.arc(64,64,62,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(64,16);ctx.bezierCurveTo(52,37,31,55,31,76);ctx.bezierCurveTo(31,119,97,119,97,76);ctx.bezierCurveTo(97,55,76,37,64,16);ctx.fill();
 const iconMap=new THREE.CanvasTexture(icon);iconMap.colorSpace=THREE.SRGBColorSpace;
 const disc=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:iconMap,alphaTest:.4,toneMapped:false}));
 disc.position.set(a,4.5,-64.4);scene.add(disc);
 box(.09,.27,.24,steelSink,a-.48,3.19,b+.22);""")
p.write_text(s)
