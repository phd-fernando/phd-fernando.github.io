from pathlib import Path
p=Path(__file__).resolve().parents[1]/'js/main.js'
s=p.read_text()
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
sub('const duty=x===-5&&z===-61?1:', 'const skyObserver=x===1.4&&z===-36.4;\n const duty=skyObserver||x===-5&&z===-61?1:')
sub("pose==='notes'&&workerNumber===10","pose==='notes'&&(workerNumber===10||skyObserver)")
sub('const angle=-.13*weight','const angle=(skyObserver?-.69:-.13)*weight')
sub('// Open-sided worker rest shelter',"""worker(1.4,-36.4,false,0x1c3656,0x955c3e,1.18);
// Open-sided worker rest shelter""")
sub('const first=[-4,5.4,-50,-166,-1,78,0,0,1];','const first=[-4,5.4,-50,-156,-3,mobile?74:62,0,-.40,.90];')
sub('const worker=[-4,5.4,-50,-4,3,78,0,0,1];','const worker=first;')
sub('[[0,first],[25,first],[33,worker],[55,worker],[63,well],[91,well],[95,inverter],[123,inverter],[127,pump],[145,pump]]','[[0,first],[25,worker],[47,worker],[55,well],[83,well],[87,inverter],[115,inverter],[119,pump],[137,pump]]')
sub('[[0,0,0,145]', '[[0,0,0,137]')
sub('[[0,33,63,95,127]', '[[0,25,55,87,119]')
sub('{0:[25,55,91,123,145]', '{0:[25,47,83,115,137]')
sub('8 min 18 s','8 min 10 s')
sub("[[-5,5.45,-61,'Worker']]","[[5,5.38,-35.8,'Nursery worker'],[1.4,5.55,-36.4,'Solar technician']]")
sub("if(i===1||i===11)html='<div><i>1</i>'+(i===1?'Irrigation pump':'Solar technician')+'</div>';", """if(i===1)html='<div><i>1</i>Irrigation pump</div>';
 if(i===11)html='<section class="pins48"><div><i>1</i>Nursery worker</div><div><i>2</i>Solar technician</div></section>';""")
sub('const u=THREE.MathUtils.clamp(X+(i===7','const u=THREE.MathUtils.clamp(X+(i===11?(j?1:-1):i===7')
p.write_text(s)
