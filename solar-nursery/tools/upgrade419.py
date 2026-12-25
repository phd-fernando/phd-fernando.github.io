from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
cards=json.loads((root/'tools/remaining419.json').read_text())
assert len(cards)==20
for p in [root/'tools/cards415.js',root/'js/main.js']:
 s=p.read_text()
 a=s.index(" '2.0':",s.index('const decisions415='))
 b=s.index('\n};',a)
 s=s[:a]+',\n'.join(' '+repr(k)+':'+json.dumps(v,ensure_ascii=False) for k,v in cards.items())+s[b:]
 a=s.index(' u.lessonText.textContent=',s.index('function decision415('))
 b=s.index('\n}',a)
 s=s[:a]+""" u.lessonText.textContent=unitText(copy);
 u.lessonText.hidden=false;
 u.lessonExtras.innerHTML=unitText(detail);
 if(key==='2.2')u.lessonExtras.innerHTML+=rowFact('Irradiance · UV index',byId('clockIrr').textContent+' · '+byId('clockUV').textContent);"""+s[b:]
 if p.name=='main.js':
  s=s.replace("i===2?'Calculation details +':'Details +'","'Details +'").replace("edu.index===2?'Calculation details +':'Details +'","'Details +'")
  s=s.replace("6.77 ft","6.77 ft")
  a=s.index(' u.lessonExtras.innerHTML=ids.map',s.index('function present(i)'))
  b=s.index(' decision415(i,u);',a)
  s=s[:a]+""" if(i===11)refs.innerHTML='<a target="_blank" rel="noopener" href="https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.21">OSHA §1928.21 · Scope ↗</a><a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.335" target="_blank" rel="noopener">OSHA §1910.335 · Electrical PPE ↗</a>';
 if(i===2){
  const under=rows.length*rowLength*projection/2;
  const between=rows.slice(1).reduce((a,z,j)=>a+(z-rows[j]-projection)*rowLength,0);
  const area=n=>unitText(n+' ft²');
  const summary=[
    rowFact('Accessible per array',area(under/rows.length)),
    rowFact('Accessible per gap',area(between/(rows.length-1))),
    rowFact('Under the panel · 4 arrays',area(under))+rowFact('Between the panels · 3 gaps',area(between)),
    rowFact('Including aisles',area(under+between))
  ];
  u.lessonFacts.innerHTML=summary[edu.part]+'<small style="color:'+['#94d6ff','#ffdf79','#b8e7da','#b8e7da'][edu.part]+'">Layout estimate · '+byId('clockTime').textContent+' · simulated climate</small>';
 }
"""+s[b:]
 p.write_text(s)
