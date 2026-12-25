from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=root/'js/main.js'
s=p.read_text()
if 'Horizontal end-suction booster' not in s:
 a=s.index(' const motor=beam([px-.65')
 b=s.index(' beam([px+1.1,.13,pz],[100',a)
 s=s[:a]+s[b:]
 s=s.replace('const pumpObstacles=[];', 'const pumpObstacles=[];\n'+(root/'tools/pump417.js').read_text()).replace("[-3,.83,-21,'Booster pump']","[-3.36,.93,-21,'Booster pump']")
 p.write_text(s)
for p in [p,root/'tools/site47.js']:
 s=p.read_text().replace('[-4.1,-1,z],[-4.1,.65,z],[-3.7,.65,z]','[-4.12,-1,z],[-4.12,-.12,z]').replace('[-3.36,1.07,z-1],[-3.36,1.07,z]','[-3.36,.29,z-1],[-2.54,.29,z-1],[-2.54,1.22,z-1],[-2.54,1.22,z]')
 p.write_text(s)
p=root/'js/main.js'
s=p.read_text().replace('of [[29,-32],[-29,-32],[36,22]', 'of [...(i===1&&j===0?[[side*(mobile?42:65),12]]:[]),[29,-32],[-29,-32],[36,22]')
p.write_text(s)
