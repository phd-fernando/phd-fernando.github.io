from pathlib import Path
p=Path(__file__).resolve().parents[1]/'js/main.js'
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
sub('x===1.4&&z===-36.4','x===2.1&&z===-35.8')
sub('worker(1.4,-36.4,false,0x1c3656,0x955c3e,1.18);','worker(2.1,-35.8,false,0x1c3656,0x955c3e,0);')
sub("[1.4,5.55,-36.4,'Solar technician']","[2.1,5.55,-35.8,'Solar technician']")
sub('Y=z=>179+(72-z)*5.1','Y=z=>179+(z+82)*5.1')
sub("rect(X(0),Y(z+7),734,71,'#233f55')","rect(X(0),Y(z-7),734,71,'#233f55')")
sub('rect(X(x),Y(z+7),2,71','rect(X(x),Y(z-7),2,71')
sub('rect(X(0),Y(z+7),734,34,blue)','rect(X(0),Y(z),734,35,blue)')
sub('rect(X(0),Y(z-8),734,25,amber)','rect(X(0),Y(z-14),734,25,amber)')
sub('rect(56,Y(-36),866,112','rect(56,Y(-58),866,112')
sub('rect(48,Y(-36),16,112','rect(48,Y(-58),16,112')
sub('rect(X(x),Y(-59),w*7.34,92','rect(X(x),Y(-77),w*7.34,92')
sub('dot(X(-5),Y(-71.1),28','dot(X(-.2),Y(-71.1),28')
sub('dot(X(-5),Y(-71.1),21','dot(X(-.2),Y(-71.1),21')
sub('frame(94,203,792,450)','frame(84,410,798,538)')
sub('frame(45,715,893,262)','frame(45,170,893,227)')
p.write_text(s)
