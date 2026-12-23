from pathlib import Path
def apply(root):
 p=Path(root)/'js/main.js'
 d=Path(__file__).parent
 s=p.read_text(encoding='utf8')
 i=s.index('// Rear bench faces')
 s=s[:i]+s[s.index('const foldingChairVisuals=',i):]
 i=s.index('foldingChair(shelterX')
 s=s[:i]+'''// Four folding chairs angled inwards around the cooler.
foldingChair(86.83,-66.15,-.42);
foldingChair(91.33,-66.32,.51);
foldingChair(86.73,-69.81,Math.PI+.49);
foldingChair(91.16,-69.94,Math.PI-.37);
'''+s[s.index('// Supplied cooler',i):]
 s=s.replace('between the two chairs','between the four chairs').replace('shelterX-.05,.12,shelterZ+2.13','shelterX-.05,.12,shelterZ+.07')
 s=s.replace('truckGroup.position.set(45,','truckGroup.position.set(40.5,').replace('spots.push([45,-68','spots.push([40.5,-68').replace('x of [42,48]','x of [37.5,43.5]').replace('if(truckRearBlocks(x,z))','if((x>=truckEnvelope.min.x-.35&&x<=truckEnvelope.max.x+.35&&z>=truckEnvelope.min.z-.35&&z<=truckEnvelope.max.z)||truckRearBlocks(x,z))')
 s=s[:s.index('// Road-facing facilities.')]+(d/'sanitation.js').read_text()+'\n'+s[s.index('function isWalkable(x,z){'):]
 s=s[:s.index('// Distance along the unrounded rectangle')]+(d/'auto_tour.js').read_text()+'\n'+s[s.index('function animate(now)',s.index('// Distance along the unrounded rectangle')):]
 s=s.replace('formats,duration,turnStart,tourPos','formats,duration,turnStart,pumpStart,tourPos')
 p.write_text(s,encoding='utf8')
if __name__=='__main__':apply('.')
