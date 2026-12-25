from pathlib import Path
d=Path(__file__).resolve().parent
root=d.parent
p=root/'js/main.js'
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
sub('restroom(76,false);',"""const permanentBay=new THREE.Group();permanentBay.name='Permanent worker facilities';scene.add(permanentBay);
function fixed413(fn){const n=scene.children.length;fn();for(const item of scene.children.slice(n))permanentBay.add(item)}
fixed413(()=>restroom(76,false));""")
sub('placeNurseryBag(71.02','fixed413(()=>{placeNurseryBag(71.02')
sub('.67,0xa2aa8d);','.67,0xa2aa8d)});')
sub('\nfacilities();','\nfixed413(facilities);')
sub(' B(concrete,[78,-2,-77]',""" flush();
}
{
 const {part:B,run:R,flush}=pvBatch(permanentBay);
 const inox=mat(0xb0bfc0,.38,.63),body=mat(0x256568,.55,.19),ink=mat(0x202e31),valve=mat(0xb34e23),white=mat(0xe9ebde),blue=mat(0x2e68a1);
 for(const n of [0,1,2])for(const pts of supply47[n][2]){
  if(n!==0||pts.at(-1)[0]===75)R([inox,blue,ink][n],[.046,.058,.14][n],...pts.map(([x,z])=>[x,-[1,1.2,2][n],z]));
 }
 B(concrete,[78,-2,-77]""")
sub('for(const pts of paths){if(n===0','for(const pts of paths){if(n===1||n===2||n===0&&pts.at(-1)[0]===75)continue;if(n===0')
sub('function isWalkable(x,z){',(d/'portable413.js').read_text()+"""
const fixedBounds=facilityBounds.splice(0,5);
const portableBounds=[[75,-67,2.1,2.32],[79,-65.5,1.43,1.44],[81.23,-65.75,.67,.67],[69.4,-68.5,2.14,2.14],[71.65,-64.35,1,.95]];
const fleetBounds=[[50,-69,4.43,10.3],[56.1,-62.2,1.25,1],[45.05,-57.85,.53,.53],[54.95,-57.85,.53,.53]];
function isWalkable(x,z){""")
sub('if(Math.abs(x-76)<5.0','if(permanentBay.visible&&Math.abs(x-76)<5.0')
sub('barrowObstacles,bagObstacles,coolerObstacles','barrowObstacles,permanentBay.visible?bagObstacles:[],permanentBay.visible?fixedBounds:portableBounds,serviceBay.visible?fleetBounds:[],coolerObstacles')
sub('if(parent===measurementGroup','if(parent===permanentBay||parent===portableBay||parent===serviceBay||parent===measurementGroup')
sub('6 min 18 s','7 min 25 s')
sub('const stops48={',"""const stops48={
 18:{title:'A portable alternative',text:'The grower can remove this station when the agreement ends. The toilet stores waste on site. The foot-operated sink has separate tanks for clean water and used wash water.',more:'A portable unit left in continuous use may require permanent-placement approval. Confirm the proposed use with the permitting authority. The shelter stays in place.',links:[],pins:[[75,5.6,-64.7,'Self-contained toilet'],[79,3,-65,'Wash station'],[71.65,3.4,-63.5,'Drinking water']]},
 19:{title:'Who enters the solar farm?',text:'Florida requires field toilets to be emptied at least weekly. Year-round use could mean about 52 scheduled visits a year. Each visit needs a route that keeps the truck clear of electrical equipment.',more:'The operator and grower can agree on approved drivers, check-in procedures, escort arrangements and photography restrictions. Confirm that the sanitation provider holds the required permit and arrange backup service.',links:[],pins:[[50,5,-59,'Waste collection'],[56.1,4.7,-62.2,'Service technician']]},
 20:{title:'Delivering drinking water',text:'A dedicated potable-water truck supplies the crew. The grower needs a backup supply if a delivery is delayed. Irrigation water comes from a separate agricultural well.',more:'Keep drinking water cool and protected. Clean and sanitize drinking-water containers daily. Reserve dedicated transfer equipment for potable water and keep it separate from waste equipment.',links:[],pins:[[50,6,-60,'Potable water'],[53.8,3.9,-68,'Fill point']]},
 21:{title:'Planning for shared access',text:'Portable facilities need less construction up front. Over time, repeated visits raise questions about liability and confidentiality. The land agreement should specify who authorizes entry and how crews maintain sanitation if access is delayed.',more:'In this hypothetical arrangement the grower maintains vegetation in exchange for use of the land. A short agreement can favor removable equipment. A longer agreement may justify permanent connections. The next view traces those permanent connections.',links:[],pins:[[69.4,4,-67,'Potable supply'],[79,2,-64.5,'Wash water storage']]},
""")
sub("[6,196,218,38,","[6,196,218,105,")
sub('5:[13,33,63,89]','4:[10,24,38,52,72,87,105],5:[13,33,63,89]')
sub('[0,10,24],[0,19','[0,10,24,38,57,72,92],[0,19')
sub('if(at&&n===4)i=[6,7,8][part];',"""if(at&&n===4)i=[6,7,8,18,19,20,21][part];
 const demo=at&&n===4&&part>=3;
 changeStation(demo?'portable':'permanent',demo&&part===4?'waste':demo&&part===5?'water':'none');""")
sub('else if(n===5){\n  if(local<0)',"""else if(n===4&&local>=52){
  const bay=[66,7.1,-48,40,-7,24,25,1,1];
  v=blend(welfare,bay,ease(local,52,57)*(1-ease(local,87,92)));
 }else if(n===5){
  if(local<0)""")
sub('edu.saved={zones:', 'edu.saved={facility:stationMode,service:visit,zones:')
sub('edu.complete=done;', 'edu.complete=done;changeStation(state.facility,state.service);')
sub("refs.onclick=()=>pauseLesson(true);","""if([18,19,20].includes(i))refs.innerHTML='<a target="_blank" rel="noopener" href="https://flrules.org/gateway/ruleNo.asp?id=64E-14.016">Florida 64E-14.016 ↗</a><a target="_blank" rel="noopener" href="https://flrules.org/gateway/ruleNo.asp?id=62-6.0101">62-6.0101 ↗</a>';
 refs.onclick=()=>pauseLesson(true);""")
sub("title:'Water for the crew',text:'The blue line","title:'Permanent water service',text:'Back at the permanent station, the blue line")
sub("panel.innerHTML='<button id=\"uToggle\"", """panel.innerHTML='<button id="stationButton" aria-expanded="false">Worker facilities</button><div id="stationOptions" hidden><label>Facilities<select id="stationSelect"><option value="permanent">Permanent</option><option value="portable">Portable</option></select></label><label id="visitLabel" hidden>Service visit<select id="visitSelect"><option value="none">No vehicle</option><option value="waste">Waste collection</option><option value="water">Water delivery</option></select></label><small id="stationNote"></small></div><button id="uToggle" """)
sub("const canvas=document.createElement('canvas');canvas.width=1180;", """const opts=byId('stationOptions'),fac=byId('stationSelect'),vehicle=byId('visitSelect'),openStation=byId('stationButton');
 function settings(show){
  opts.hidden=!show;openStation.setAttribute('aria-expanded',String(show));
  if(show){closeAll();if(routes47.visible)toggle(false);clockBox.classList.remove('expanded')}
 }
 openStation.onclick=()=>settings(opts.hidden);
 fac.onchange=()=>changeStation(fac.value,'none',true);
 vehicle.onchange=()=>changeStation('portable',vehicle.value,true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')settings(false)});
 const canvas=document.createElement('canvas');canvas.width=1180;""")
sub('[76,-68,9,7],[78,-77,7,4]', '...(permanentBay.visible?[[76,-68,9,7],[78,-77,7,4]]:[[75,-67,4,4],[69,-68,4,4],[79,-65,3,3]])')
sub('for(const [x,z,w,h] of service47){', 'for(const [x,z,w,h] of service47){if(!permanentBay.visible&&x===78)continue;')
sub("if(sets[n].getAttribute('aria-pressed')", "if(!permanentBay.visible&&(n===1||n===2))continue;if(sets[n].getAttribute('aria-pressed')")
sub('for(const pts of lines){\n    g.beginPath()', 'for(const pts of lines){\n    if(!permanentBay.visible&&n===0&&pts.at(-1)[0]===75)continue;g.beginPath()')
sub("[84,-104,'Drainfield'],[13,-53,'Power'],[44,-74,'Water service'],[82,-53,'Restroom'],[98,-76,'Septic']", "[13,-53,'Power'],...(permanentBay.visible?[[84,-104,'Drainfield'],[44,-74,'Water service'],[82,-53,'Restroom'],[98,-76,'Septic']]:[[78,-54,'Portable station']])")
sub('if(on){closeAll();clockBox','if(on){settings(false);closeAll();clockBox')
sub('if(panel.hidden&&routes47.visible)toggle(false);', 'if(panel.hidden){settings(false);if(routes47.visible)toggle(false)}')
sub(' button.onclick=()=>toggle(!routes47.visible);',""" refresh413=()=>{
  fac.value=stationMode;vehicle.value=visit;byId('visitLabel').hidden=permanentBay.visible;
  byId('stationNote').textContent=permanentBay.visible?'Plumbed restroom with septic system.':'Self-contained units. Water delivery and waste collection take place separately.';
  for(const i of [1,2])sets[i].hidden=!permanentBay.visible;
  if(routes47.visible)draw()
 };
 refresh413();
 button.onclick=()=>toggle(!routes47.visible);""")
p.write_text(s)
