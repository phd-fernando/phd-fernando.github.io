from pathlib import Path
def apply(root):
 d=Path(__file__).parent
 p=Path(root)/'js/main.js'
 s=p.read_text(encoding='utf8')
 i=s.index('const c=document.createElement',s.index('function restroom(x,women)'))
 j=s.index('const t=new THREE.CanvasTexture(c)',i)
 s=s[:i]+"""const c=document.createElement('canvas');c.width=c.height=256;const a=c.getContext('2d');
 a.fillStyle='#174651';a.fillRect(0,0,256,256);a.fillStyle='white';
 for(const cx of [73,183]){
  a.beginPath();a.arc(cx,45,17,0,Math.PI*2);a.fill();
  a.fillRect(cx-29,70,58,12);
  for(const side of [-1,1]){
   a.fillRect(cx+side*11-7,128,14,48);
   a.fillRect(cx+side*29-5,73,10,46);
  }
  if(cx===73)a.fillRect(cx-19,71,38,64);
  else{a.beginPath();a.moveTo(cx-13,70);a.lineTo(cx+13,70);a.lineTo(cx+30,142);a.lineTo(cx-30,142);a.fill()}
 }
 a.fillRect(127,26,2,150);a.font='bold 30px Arial';a.textAlign='center';a.fillText('RESTROOM',128,224);
 """+s[j:]
 s=s.replace('function isWalkable(x,z){',(d/'sanitation.js').read_text()+'\nfunction isWalkable(x,z){').replace('[benchObstacles,barrowObstacles','[facilityBounds,benchObstacles,barrowObstacles')
 i=s.index('// Distance along the unrounded rectangle')
 s=s[:i]+(d/'auto_tour.js').read_text()+'\n'+s[s.index('function animate(now)',i):]
 s=s.replace('formats,duration,tourPos,stepTour','formats,duration,turnStart,tourPos,stepTour,get elapsed(){return tourTime}')
 p.write_text(s,encoding='utf8')
if __name__=='__main__':apply('.')
