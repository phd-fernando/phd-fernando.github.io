from pathlib import Path
import json
p=Path(__file__).resolve().parents[1]/'js/main.js'
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
def cut(a,b):
 global s
 i=s.index(a);s=s[:i]+s[s.index(b,i):]
sub('y=3.85;','y=.055;')
cut(' for(const [edge,height] of [[l,high]', ' dimension([48,.09')
sub('const spanX=51,spanY=3.85,walkX=48,walkY=.18;', 'const spanX=52.5,spanY=.055,walkX=48,walkY=.055;')
sub('function ruler(x,y,a,b,endY=y,guide=false)','function ruler(x,y,a,b)')
sub('new THREE.Vector3(x,endY,b)','new THREE.Vector3(x,y,b)')
cut('  if(guide){','  for(let k=0;k<len;k+=10)')
cut(' ruler(spanX,spanY,left,left,high,true);',' ruler(spanX,spanY,left,right);')
sub('const pump=[-8.4,5.4,-20.7,-89,-32,11.8,7.7,1,1];','const pump=[-8.65,5.4,-20.7,-89,-32,10.6,7.3,1,1];')
sub('const well=[-8.9,5.7,-32,-91,-26,11.7,8.2,1,1];','const well=[-8.65,5.4,-32,-91,-26,10.6,7.3,1,1];')
sub('[115,inverter],[119,pump],[137,pump]', '[115,inverter],[120,pump],[138,pump]')
sub('[0,0,0,137]','[0,0,0,138]')
sub('[0,25,55,87,119]','[0,25,55,87,120]')
sub('25,47,83,115,137','25,47,83,115,138')
sub('travel=[2,4,11','travel=[2,6,11')
sub('8 min 10 s','8 min 13 s')
sub('}else if(n===1&&local<0)v=blend(pump,ail,r);','''}else if(n===1&&local<0){
  // Stop at both ends and keep lateral speed steady through the middle.
  const u=THREE.MathUtils.clamp(1+local/stages[1].travel,0,1);
  v=blend(pump,ail,ease(u));
  v[0]=THREE.MathUtils.lerp(pump[0],ail[0],ease(u,.16,1));
  v[2]=THREE.MathUtils.lerp(pump[2],ail[2],r);
 }else if(n===1)v=state(ail);''')
sub('function adapt(dt){','''let pendingTourQuality=null;
function adapt(dt){''')
sub(" const levels=['performance','balanced','high'],idx=levels.indexOf(graphicsQuality);",''' if(edu.on&&fps<24&&lessonTravel){pendingTourQuality=fps;return}
 adjustQuality423(fps)
}
function adjustQuality423(fps){
 const levels=['performance','balanced','high'],idx=levels.indexOf(graphicsQuality);''')
sub('lessonTravel=i<0;', '''lessonTravel=i<0;
 if(!lessonTravel&&pendingTourQuality!==null){
  if(autoQuality)adjustQuality423(pendingTourQuality);
  pendingTourQuality=null;
 }''')
sub('samples=fast=totalTime=0;edu.budget','pendingTourQuality=null;samples=fast=totalTime=0;edu.budget')
sub('const capped=Math.min(dt,.05,frameMean*1.65);','const capped=Math.min(dt,.05,frameMean*(edu.on&&lessonTravel?1.22:1.65));')
sub('The 7 ft strip marks the ground available for growing. ','')
sub('Each gap is 12 ft wide, leaving room for flowering plants and an aisle for workers and equipment.', 'The gaps leave room for flowering plants and an aisle for workers and equipment.')
sub("if(i===4)html=widePreview?", "if(i===4)html=rowFact('Growing strip under each array',unitText('7 ft'))+(widePreview?")
sub("+' aisle</small>';","+' aisle</small>');")
p.write_text(s)
(p.parents[1]/'tools/cards420.json').write_text(json.dumps(json.loads(s.split('const cards420=')[1].split('];')[0]+']'),ensure_ascii=False,indent=1))
