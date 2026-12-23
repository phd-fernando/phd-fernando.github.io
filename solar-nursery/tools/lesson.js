// Station distance, dwell time, tag, caption, details, icon and optional references.
const lessonStops=[
 [19,8,'Technical','Co-location of solar panels and nursery crops','The nursery shares its land with solar power generation.','Each array shares its footprint with a nursery bed. The open aisle gives crews room to reach the pots and service the irrigation lines.','M3 20V9l9-6 9 6v11H3M7 20v-6h10v6'],
 [312,11,'Safety','Water and electric shock','The pump supplies irrigation water. Keep electrical connections protected from spray and check cable insulation for damage.','For covered general industry work, electrical equipment and conductors must be suitable for wet conditions. Insulation alone cannot establish safety. Keep clear of damaged equipment and report it. Agricultural operations have separate coverage under §1928.21.','M12 2Q4 11 4 15a8 8 0 0 0 16 0Q20 11 12 2ZM8 15q0 4 4 4',[['Wet','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.303'],['Scope','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.21']]],
 [41,9,'Technical','Where can plants grow?','Blue marks accessible ground under the panels. Yellow marks accessible ground between arrays.','The colors follow the layout. Actual sunlight changes with the hour and season. These areas include working space and do not guarantee standing clearance or plant suitability.','M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5'],
 [64,10,'Simulation','Two crops, two microclimates','On your left, shade-loving philodendrons grow beneath the high edge. On your right, sun-loving hibiscus receive more direct light.','These illustrative clear-sky estimates use date, latitude and time. The two readings represent typical sun and shade conditions. They are not sensor measurements, plant recommendations or a heat-stress assessment.','M4 21Q4 8 20 3Q21 21 6 18M3 22L15 9'],
 [81,9,'Design','Room to work','The panel edges are farther apart than the pots. Workers need room to turn a wheelbarrow, lift plants and pass each other.','The suggested aisle measures the shortest gap between the rims of opposite pots. Foliage, tools and people can narrow the available passage. Footprints show model dimensions, separate from collision margins.','M2 5h20v14H2ZM6 5v6m4-6v4m4-4v6m4-6v4'],
 [156,12,'Design','Standing room','Only about 20.5% of the panel footprint has six feet of vertical clearance. Workers may still be able to tend shorter plants from the aisle.','Six feet is an illustrative standing envelope, not an OSHA minimum. Using the nominal 2.00 and 7.03 ft edges gives about 2.87 ft of width before accounting for rails, wiring or protective equipment.','M2 20h20M3 4l18 10M12 9v11M3 8v9m18-1v2'],
 [196,8,'Best practice','Recovering from heat','The open shelter gives workers a place to sit and recover. Breaks should account for heat, physical effort and protective clothing.','Air temperature alone cannot measure heat stress. Humidity, air movement, radiant heat and workload also matter. OSHA recommends a cool recovery area and more frequent breaks as heat stress rises. The roof design and chair count are illustrative.','M2 12Q12-5 22 12H2ZM12 12v8q0 4-4 1',[['OSHA · Water, rest, shade','https://www.osha.gov/heat-exposure/water-rest-shade']]],
 [208,15,'Regulation','Restroom and handwashing','Place the wash station beside the toilet and within a quarter-mile walk of field work.','The wash basin uses a separate potable supply. A buried drain carries wastewater to the septic tank behind the restroom. The system shown is illustrative. Local authorities determine whether an onsite system is appropriate.<h4>OSHA §1928.110(a), (c)(2)–(4)</h4>For covered operations with 11 or more hand laborers in the field on any one day, provide one toilet and one handwashing station per 20 workers or fraction. Fixed and portable toilets are allowed. Check terrain and short-duration exceptions. Maintain supplies, dispose of waste safely, explain hygiene and facility locations and allow time for use.','M3 11h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM7 11V6a3 3 0 0 1 6 0v2m-4 11v3m6-3v3',[['Florida · Rule 64E-14.016','https://www.floridahealth.gov/wp-content/uploads/2025/08/64E-14Current.pdf#page=9'],['OSHA · 1928.110','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.110']]],
 [218,8,'Regulation','Drinking water','A plumbed drinking fountain stands beside the restroom.','The fountain and wash basin share a drinking-water supply. Agricultural well water feeds the irrigation system separately.<h4>OSHA §1928.110(c)(1), (3)</h4>For covered field crews, provide enough suitably cool drinking water for the work and weather. Use individual single-use cups or fountains and keep containers covered and sanitary.','M5 3h14l-2 18H7ZM6 10q3-2 6 0t6 0',[['Florida · Rule 64E-14.016','https://www.floridahealth.gov/wp-content/uploads/2025/08/64E-14Current.pdf#page=10']]],
 [273,10,'Regulation','Electrical access','Keep the nursery route outside the barrier. Only qualified workers may enter to work near exposed, energized parts where the cited rule applies.','For covered work under OSHA 1910.269(l)(1)(ii), only qualified employees may work in areas with unguarded, uninsulated energized lines or equipment parts at 50 volts or above. The stripes and amber area illustrate a site layout. They do not establish a safe approach distance.<h4>OSHA §1910.269(b)–(c)</h4>Covered electrical work also calls for first-aid arrangements and job briefings addressing hazards, procedures, precautions, energy controls and protective equipment.','M14 2L4 14h7l-1 8L20 9h-7Z',[['OSHA · 1910.269(l)(1)','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.269']]],
 [312,12,'Economics','How much light reaches the beds?','Daylight hours averaged over the ground outside the low-clearance strips.','', 'M2 20h20M3 14l6-6 5 5 7-9M15 4h6v6'],
 [297,11,'Safety','What protection does this task need?','The worker here wears a helmet. Select gear for the actual task, including eye protection where flying debris puts eyes at risk.','For covered general industry work, assess hazards and choose suitable protective equipment. A helmet is required for falling-object hazards, with electrical protection where the head could contact exposed conductors. Routine nursery work does not automatically require a helmet. Check agricultural coverage separately. <a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.133" target="_blank" rel="noopener">OSHA §1910.133(a)(1) · Eye and face protection ↗</a>','M2 16h20v3H2ZM4 16a8 8 0 0 1 16 0M12 6v6',[['PPE','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.132'],['Helmet','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.135'],['Scope','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.21']]]
];
const learnUI=Object.fromEntries('flare lesson lessonHeader lessonTitle lessonText lessonFacts lessonExtras learn stopProgress lessonBar lpause lnext lprev lessonPins'.split(' ').map(id=>[id,byId(id)]));
const ease=(v,a=0,b=1)=>THREE.MathUtils.smoothstep(v,a,b);
// Each physical stop can have multiple timed cards.
const chapters=[
 [0,0,0,104,'Agrivoltaics in U.S. nurseries','Agrivoltaics combines farming and solar power generation on the same land. More efficient land use can make U.S. nurseries more sustainable and competitive.\n\nGrowers must navigate overlapping OSHA requirements, manage electrical hazards near water, coordinate pesticide applications with panel maintenance and avoid overinsurance.',[0]],
 [2,37,37,44,'Growing areas','',[2]],
 [4,81,81,30,'Aisle width and equipment access','The distance between pot rims determines how much room workers have to pass with tools. Allow extra turning space for a loaded wheelbarrow as foliage spreads.',[4]],
 [5,156,156,16,'Clearance beneath the array','Low clearance makes the ground between the center posts and the lower edge inaccessible for routine nursery work. A gap in the outer rows lets workers reach the innermost plants.',[5]],
 [6,196,218,38,'Water, rest and sanitation','Workers need a cool place to recover, drinking water and easy access to a toilet and handwashing supplies.',[6,7,8]],
 [17,218,218,89,'Underground utilities','',[]],
 [10,242,242,9,'Nursery map','',[10]]
];
const openingBase=[
 chapters[0],
 [1,0,0,12,'Electrical safety near irrigation','Irrigation and pesticide spray can reach electrical connections. Before servicing the pump, have qualified personnel verify that its power supply is isolated.',[1]],
 [11,0,0,15,'Training and protective gear','A safety helmet protects against head injuries. Electrical hazards may also call for an electrically rated helmet, voltage-rated gloves and specialized training.',[11]]
];
const openingCards=[openingBase[0],openingBase[2],[13,0,0,14,'','',[]],[12,0,0,14,'','',[]],openingBase[1]];
const holds49={0:[23,46,68,86,104],5:[13,33,63,89]};
const widthCard=[4,81,81,17,'The cost of a wider aisle','Removing the outer hibiscus row frees space for equipment. Would the labor savings justify giving up 32 plants per growing cycle?',[4]];
const offsets=[[0,31,54,72,90],[0,11,22,33],[0,13],[0],[0,10,24],[0,19,49,72],[0]];
const stages=[];let lengthSec=0;
chapters.forEach(([id,s,to,hold],i)=>{
 const from=i?stages[i-1].to:s,travel=[2,4,11,18,8,7,7][i];
 const start=lengthSec+travel;
 stages.push({id,s,to,from,travel,depart:lengthSec,start,end:start+hold});lengthSec=start+hold;
});

function trackingPosition(k,t){

 if(k.id===6)return 196;
 return k.s;
}
function subject(id,t){
 
 return id;
}
const edu={on:false,paused:false,t:0,index:-1,leg:0,more:false,group:-1,autoResume:false,complete:false};
const pins=[
 [],[[-3,.85,-21,'Pump']],[],
 [[33.33,1.7,-15.6,'Philodendron'],[33.33,2,-8,'Hibiscus']],
 [],[],[],
 [[76,7.9,-64.3,'Private restroom'],[73,7.35,-64.3,'Vent and door closer'],[79,3.47,-63.7,'Potable-water tap'],[79,2.5,-63.4,'Basin drain'],[78.06,4.1,-64,'Soap'],[80.06,4.1,-64,'Single-use towels'],[81,1.25,-62.9,'Waste bin']],
 [[70.43,3.1,-67.7,'Fountain basin'],[70.43,3.36,-67.1,'Bilingual label'],[70.1,3.13,-67.36,'Drinking fountain'],[70.7,2.47,-67.04,'Push button']],
 [],[],[[-5,5.45,-61,'Worker']]];
const potRings=[-15.6,-8].map(z=>{
 const pts=Array.from({length:81},(_,j)=>new THREE.Vector3(51+5/12*Math.cos(j*Math.PI/40),.09,z+5/12*Math.sin(j*Math.PI/40)));
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:0xffffff,dashSize:.11,gapSize:.055}));line.computeLineDistances();line.visible=false;scene.add(line);return line;
});
const lessonLight=new THREE.Group();scene.add(lessonLight);
function accent(x,z,w,h,color,y){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,opacity:.45,transparent:true,depthWrite:false,toneMapped:false}));
 m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=4;lessonLight.add(m);return m;
}
const drip=[accent(49,-21,102,.22,0x2ebeff,.24),accent(0,-24.8,.23,18.6,0x2ebeff,.22),...[2,3.7,5.4,-9,-11,-13].map(v=>accent(50,-21+v,100,.17,0x2ebeff,.21))];
const shelterGlow=accent(89,-68,10,8,0x9cdbb1,.145),electricGlow=accent(12,-68,18,15,0xffae27,.21);
lessonLight.visible=false;
function caution(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const a=c.getContext('2d');
 a.fillStyle='#fffcea';a.fillRect(0,0,512,256);a.fillStyle='#aa2019';a.fillRect(0,0,512,96);
 a.textAlign='center';a.font='bold 76px Arial';a.fillStyle='white';a.fillText('DANGER',256,76);
 a.fillStyle='#142023';a.font='bold 53px Arial';a.fillText('HIGH VOLTAGE',256,164);a.font='bold 29px Arial';a.fillText('AUTHORIZED PERSONNEL ONLY',256,222);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 box(3.6,1.8,.09,new THREE.MeshStandardMaterial({map:tex}),10,3.68,-60.8);
}
caution();
let pumpHum;
function hum(active){
 if(!audioCtx)return;
 if(!pumpHum){const osc=audioCtx.createOscillator();pumpHum=audioCtx.createGain();pumpHum.gain.value=0;osc.frequency.value=92;osc.connect(pumpHum).connect(audioCtx.destination);osc.start()}
 pumpHum.gain.setTargetAtTime(active?.022:0,audioCtx.currentTime,.22);
}
function stageLayers(i){
 aisleInk.visible=false;
 show48(i);
 groundOverlay.visible=i===2;groundLegends.visible=false;groundOverlay.material.opacity=.38;
 zoneKey='';if(groundOverlay.visible)refreshGroundZones();
 measurementGroup.visible=false;
 potRings.forEach(m=>m.visible=false);watering=i===1;hum(watering);lessonLight.visible=true;
 drip.forEach(m=>m.visible=watering);shelterGlow.visible=i===6;electricGlow.visible=i===9;
 requestRender();
}
function rowFact(k,v){return '<div>'+k+'<b>'+v+'</b></div>'}
function facts(i,t){
 if(stops48[i])return facts48(i);
 const u=learnUI;
 let html='';
 if(i===2)return;
 if(i===1||i===11)html='<div><i>1</i>'+(i===1?'Irrigation pump':'Nursery worker')+'</div>';
 if(i===4)html=edu.part?rowFact('Preview · hibiscus across the aisle','64 pots')+rowFact('Wider aisle',unitText('8.77 ft')):rowFact('Philodendrons · left','94 pots')+rowFact('Hibiscus · right','96 pots')+'<small>Three lines per crop along this '+unitText('100 ft')+' aisle</small>';
 if(i===5)html=rowFact('Inaccessible per array',unitText('700 ft²'));
 if(i===7||i===8){
  edu.visiblePins=i===7?(t<10?[0,1]:[4,5,6]):[2,3];
  html=edu.visiblePins.map(j=>'<div><i>'+(j+1)+'</i>'+pins[i][j][3]+'</div>').join('');
 }
 if(edu.group!==html){u.lessonFacts.innerHTML=html;edu.group=html}
}
function markers(i){
 if(stops48[i])return pins48(i);
 if(i===2||i===4||i===5){measurementPins(i);return}
 
 const host=learnUI.lessonPins,pts=pins[i];if(!pts?.length){if(host.childElementCount)host.replaceChildren();return}
 const w=viewport.clientWidth,h=viewport.clientHeight,used=[];
 let labels='',lines='';
 for(const j of (i===7||i===8?edu.visiblePins:pts.map((_,n)=>n))){
  const [x,y,z,txt]=pts[j],v=new THREE.Vector3(x,y,z).project(camera);
  if(v.z>1||v.z< -1||Math.abs(v.x)>1||Math.abs(v.y)>1)continue;
  const X=(1+v.x)*w/2,Y=(1-v.y)*h/2,cap=i===3||i===9,margin=cap?66:18;
  const card=learnUI.lesson.getBoundingClientRect();
  const floorX=w>720||w>h?card.right+margin+6:margin;
  const intro=i===1||i===11;
  if(!intro&&(X<floorX-margin||Y>=card.top&&X<=card.right&&card.width>w*.6))continue;
  const u=THREE.MathUtils.clamp(X+(i===7&&j>=4?(j===4?-1:1):(j%2?-1:1))*43,floorX,w-margin);
  let b=intro&&w<=720&&w<h?Math.max(card.bottom+16,Y-24):Math.max(75,Y-32);while(used.some(([a,c])=>Math.abs(a-u)<margin*1.8&&Math.abs(c-b)<31))b+=33;
  used.push([u,b]);lines+='<line x1="'+X+'" y1="'+Y+'" x2="'+u+'" y2="'+b+'" stroke="white" stroke-width="1.4"/><circle cx="'+X+'" cy="'+Y+'" r="3" fill="white"/>';
  labels+='<span class="'+(cap?'cap':'')+'" style="left:'+u+'px;top:'+b+'px">'+(cap?txt:j+1)+'</span>';
 }
 const html='<svg>'+lines+'</svg>'+labels;if(host.dataset.content!==html||!host.childElementCount){host.innerHTML=html;host.dataset.content=html}
}
function present(i){
 edu.index=i;edu.group=null;edu.more=false;edu.reveal=3.1;edu.focus=-2;
 const u=learnUI;
 u.lessonExtras.hidden=true;u.learn.textContent=i===2?'Calculation details +':'Details +';u.learn.setAttribute('aria-expanded','false');
 u.lesson.classList.toggle('introCards',edu.leg===0&&!stops48[i]);u.lesson.classList.toggle('shown',i>=0);u.lesson.inert=i<0;
 u.lessonPins.replaceChildren();u.lessonFacts.replaceChildren();
 if(i===10){u.lesson.classList.remove('shown');u.lesson.inert=true;return}
 if(i<0)return;
 const [,,,,title,text,ids]=(edu.leg===4||edu.leg===5)?[0,0,0,0,stops48[i]?.title,stops48[i]?.text,i>=14?[]:[i]]:edu.leg===0?openingCards[edu.part]:edu.part&&edu.leg===2?widthCard:chapters[edu.leg];
 const group=['Introduction','Land use','Worker access','Clearance','Worker welfare','Underground utilities','Map'][edu.leg];
 u.lessonHeader.textContent=group;
 const count=document.createElement('span');
 count.textContent='Stop '+(edu.leg+1)+' of 7'+(offsets[edu.leg].length>1?'  ·  '+(edu.part+1)+'/'+offsets[edu.leg].length:'');
 u.lessonHeader.append(count);
 u.lessonTitle.textContent=title;u.lessonText.textContent=text;u.lessonText.hidden=!text;
 const refs=byId('lessonRefs');
 const names={6:['OSHA heat guidance'],7:['Florida 64E-14.016','OSHA §1928.110'],9:['OSHA §1910.269(l)'],1:['OSHA §1910.303(b)(6)'],11:['OSHA §1910.132(d)','§1910.135(a)']};
 refs.innerHTML=ids.flatMap(j=>(names[j]||[]).map((name,n)=>'<a target="_blank" rel="noopener" href="'+lessonStops[j][7][n][1]+'">'+name+'</a>')).join('');
 refs.onclick=()=>pauseLesson(true);
 u.lessonExtras.innerHTML=ids.map(j=>'<h4>'+lessonStops[j][3]+'</h4>'+lessonStops[j][5]+(lessonStops[j][7]||[]).map(([l,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+(({Scope:'OSHA §1928.21 · Agricultural scope',Wet:'OSHA §1910.303(b)(6) · Wet locations',PPE:'OSHA §1910.132(d) · PPE',Helmet:'OSHA §1910.135(a) · Helmets'})[l]||l)+' ↗</a>').join('')).join('');
 if(i===0){
  u.lessonExtras.innerHTML='<h4>Land use and operating costs</h4>Growing plants beneath and between arrays can keep land in production. The financial outcome depends on plant quality, labor costs and how the nursery and solar operator share expenses and revenue.<h4>Planning the work</h4>Identify which safety standards apply to each task. Coordinate spray dates and pesticide entry restrictions with the maintenance crew. Ask a broker to check whether the policies cover the same losses and whether limits exceed the value at risk.<a href="https://www.energy.gov/cmei/systems/agrivoltaics-solar-and-agriculture-co-location" target="_blank" rel="noopener">U.S. Department of Energy · Agrivoltaics ↗</a><a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.21" target="_blank" rel="noopener">OSHA · Agricultural scope ↗</a><a href="https://www.epa.gov/pesticide-worker-safety/restrictions-protect-workers-after-pesticide-applications" target="_blank" rel="noopener">EPA · Pesticide entry restrictions ↗</a>';
 }
 if(i===2)u.lessonExtras.innerHTML+='<h4>Water use</h4>Evapotranspiration combines evaporation from the potting mix with water released by leaves. Some positions receive prolonged shade, but year-round shade is not assumed. Check moisture in each bed before changing irrigation. The simulation does not predict water savings.'+rowFact('Irradiance · UV index',byId('clockIrr').textContent+' · '+byId('clockUV').textContent);
 if(i===7)u.lessonExtras.innerHTML+='<h4>At the wash station</h4>Look for the tap, drain, soap, single-use towels and waste bin. Choose Analyze, then Underground utilities, to trace supply and wastewater lines.';
 if(i===12)u.lessonExtras.innerHTML+='<h4>From the modules to the grid</h4>The black leads beneath each row connect modules in series. Look for the white string inverter beside the low edge at the road. It converts direct current (DC) to alternating current (AC). Buried feeders run to the striped enclosure, where a transformer raises the voltage and switchgear controls the connection to the off-site substation.<h4>Illustrative capacity</h4>Each row has 52 modules. At an assumed 540 W per module, the four rows total 112.32 kW DC. This block represents part of a larger plant. The equipment and cable routes are schematic.<h4>Water supply</h4>A separate agricultural well feeds filters and four row booster pumps. Open Analyze and select Underground utilities to trace these services after the tour.<h4>Separate energy sources</h4>Sunlit modules can still produce DC voltage when the pump is off. The model does not show a verified isolation system.<a href="https://www.osha.gov/green-jobs/solar/electrical" target="_blank" rel="noopener">OSHA · Solar electrical hazards ↗</a>';
 if(i===11)u.lessonExtras.innerHTML+='<h4>Head protection</h4>Choose protective equipment for the hazards of the task. A general-purpose helmet may lack electrical protection. See OSHA 29 CFR 1910.135 and 1910.335 where applicable.<a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.135" target="_blank" rel="noopener">OSHA · Head protection ↗</a>';
 if(i===11)u.lessonExtras.innerHTML+='<h4>Insurance review</h4>Ask a broker to compare the nursery and solar operator policies for damage to structures, crop losses and worker injuries. Review limits, exclusions and overlapping coverage before changing either policy.';
 if(i===4)u.lessonExtras.innerHTML+='<h4>Capacity versus access</h4>Each full line has 32 pots. The shaded bed has a gap for workers to reach the inner row. The hibiscus across the aisle belong to the next array. Removing one line reduces block capacity from 766 to 734 pots. Compare lost sales with time saved handling plants. The preview resets when you leave this card.';
 if(i===11){
  refs.innerHTML='<a target="_blank" rel="noopener" href="https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.21">OSHA §1928.21 · Scope ↗</a>';
  refs.innerHTML+='<a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.335" target="_blank" rel="noopener">OSHA §1910.335 · Electrical PPE ↗</a>';
  u.lessonExtras.innerHTML+='<h4>Shared access</h4>Co-location does not automatically extend every general industry standard to farm work. Identify the applicable rules by task and employer. Pesticide entry restrictions are a separate EPA consideration.';
 }
 if(i===2){
  const under=rows.length*rowLength*projection/2;
  const between=rows.slice(1).reduce((a,z,j)=>a+(z-rows[j]-projection)*rowLength,0);
  const area=n=>unitText(n+' ft²');
  const [heading,body,detail,color]=[
   ['Under the panel','The higher half of the array offers space for high-value nursery crops such as shade-tolerant philodendrons.',rowFact('Accessible per array',area(rowLength*projection/2)),'#94d6ff'],
   ['Between the panels','Brighter ground between arrays can support high-value flowering crops such as hibiscus. Each flower color marks a separate planting line.',rowFact('Accessible per gap',area(between/(rows.length-1))),'#ffdf79'],
   ['Crop microclimates','Panel shade can reduce evapotranspiration, helping potting mix retain moisture. Even under fixed panels, the hours of shade vary with the season and the sun’s position.',rowFact('Under the panel · 4 arrays',area(under))+rowFact('Between the panels · 3 gaps',area(between)),'#b8e7da'],
   ['Accessible area','The accessible area includes paths. To estimate planting capacity, reserve space for equipment, workers and mature foliage.',rowFact('Under and between',area(under+between)),'#b8e7da']
  ][edu.part];
  u.lessonTitle.textContent=heading;u.lessonText.hidden=false;u.lessonText.textContent=body;
  u.lessonFacts.innerHTML=detail+'<small style="color:'+color+'">Layout estimate · '+byId('clockTime').textContent+' · simulated climate</small>';
  u.lessonExtras.innerHTML+='<h4>Area calculation</h4>'+unitText('Four 100 ft rows each have a 7 ft strip beneath the higher half. Three 12 ft gaps run the same length. This estimate excludes the outside margins and includes aisle space. It measures horizontal ground, not net plantable area. Climate values illustrate sun and shade and are not sensor readings.');
 }
 if(stops48[i]){
  const s=stops48[i];u.lessonTitle.textContent=s.title;u.lessonText.textContent=s.text;u.lessonText.hidden=false;
  if(s.more)u.lessonExtras.innerHTML='<h4>'+s.title+'</h4>'+s.more+u.lessonExtras.innerHTML;
  if(s.links.length)u.lessonExtras.innerHTML+='<h4>Underground view</h4>The glowing lines show illustrative routes below the soil. Depths and placement are approximate. Explore all networks under Analyze → Underground utilities.';
 }
 u.lesson.scrollTop=0;
}
function pauseLesson(value){
 edu.paused=value;learnUI.lpause.textContent=value?'Play':'Pause';last=performance.now();
 if(!value&&edu.more){edu.more=false;learnUI.lessonExtras.hidden=true;learnUI.lesson.scrollTop=0;learnUI.learn.textContent=edu.index===2?'Calculation details +':'Details +';learnUI.learn.setAttribute('aria-expanded','false')}
}
learnUI.learn.onclick=()=>{
 if(edu.more){learnUI.lessonExtras.hidden=true;learnUI.lesson.scrollTop=0;learnUI.learn.setAttribute('aria-expanded','false');learnUI.learn.textContent=edu.index===2?'Calculation details +':'Details +';edu.more=false;if(edu.autoResume)pauseLesson(false);return}
 edu.autoResume=!edu.paused;edu.more=true;pauseLesson(true);learnUI.learn.textContent='Close details −';learnUI.learn.setAttribute('aria-expanded','true');learnUI.lessonExtras.hidden=false;
 learnUI.lesson.scrollTop=Math.max(0,learnUI.lessonExtras.offsetTop-learnUI.learn.offsetHeight-12);
};
learnUI.lpause.onclick=()=>{
 if(edu.index===10){endLesson();return}
 pauseLesson(!edu.paused)
};
function jump(i,offset=0){
 if(i>=stages.length){edu.t=lengthSec-.001;pauseLesson(true);present(-1);runLesson(0,true);return}
 edu.t=stages[Math.max(i,0)].start+offset;pauseLesson(false);present(-1);runLesson(0,true);
}
learnUI.lnext.onclick=()=>{
 if(edu.leg===6&&edu.index===10){endLesson();startLesson();return}

 if(edu.index<0)return jump(edu.leg,offsets[edu.leg].find(t=>t>edu.t-stages[edu.leg].start)??0);
 const next=offsets[edu.leg][edu.part+1];
 if(next!==undefined)return jump(edu.leg,next);
 jump(edu.leg+1)
};
learnUI.lprev.onclick=()=>{

 if(edu.index<0&&edu.t>=stages[edu.leg].start)return jump(edu.leg,offsets[edu.leg][edu.part]);
 if(edu.part>0)return jump(edu.leg,offsets[edu.leg][edu.part-1]);
 if(edu.leg>0)jump(edu.leg-1,offsets[edu.leg-1].at(-1));
};
function lessonPos(s){
 if(s<=22)return [-4-ease(s,0,12),-50+25*s/22];
 const centerZ=(rows[0]+5.4+rows[1]-13)/2;
 if(s<=37)return [-5,-25+(centerZ+25)*(s-22)/15];
 if(s<52){const t=(s-37)/15;return [-5+15*t,centerZ+(-10-centerZ)*ease(t)]}
 if(s>=138&&s<=156){
  const t=(s-138)/18;
  // Cubic tangent to the aisle at entry, stopping at the end elevation.
  return [96+3*6*t*(1-t)**2+9.7*t*t*(3-2*t),-10-11*t*t*(3-2*t)];
 }
 if(s>156&&s<=218){
  // Pass the last panel on the road, then hold a single view across the facilities.
  const t=Math.min(1,(s-156)/40);
  return [105.7-24.7*ease(t,.22,1),-21-22*ease(t,0,.84)];
 }
 if(s>218){
  const t=Math.min(1,(s-218)/24);
  return [6-6.2*ease(t,0,.64),-47-24.1*ease(t)];
 }
 return tourPos(s);
}
function startLesson(){
 if(edu.on)return;
 setTour(false);finishPanel.hidden=true;closeAll();document.exitPointerLock?.();
 edu.saved={zones:groundOverlay.visible,legends:groundLegends.visible,alpha:groundOverlay.material.opacity,marks:measurementGroup.visible,water:watering,hour:timeSlider.value,expanded:clockBox.classList.contains('expanded')};
 clockBox.classList.remove('expanded');document.body.classList.remove('clean');document.body.classList.add('lessonOn');
 edu.budget=null;edu.on=true;edu.complete=false;edu.t=0;edu.leg=0;overview=false;walk=true;applyCameraLens();crosshair.style.display='none';
 tourButton.textContent='Exit tour';tourButton.setAttribute('aria-pressed','true');
 pauseLesson(false);present(-1);runLesson(0,true);
}
function endLesson(done=false){
 if(!edu.on)return;
 aisleInk.visible=false;show48(-1);setLook();setWidePreview(0);const state=edu.saved;edu.on=false;edu.complete=done;
 camera.position.y=playerHeight;renderer.domElement.style.clipPath='';document.body.classList.remove('lessonOn');camera.clearViewOffset();renderer.domElement.style.filter='';
 clockBox.classList.toggle('expanded',state.expanded);tourButton.textContent='Guided tour';tourButton.setAttribute('aria-pressed','false');
 potRings.forEach(m=>m.visible=false);lessonLight.visible=false;hum(false);watering=state.water;measurementGroup.visible=state.marks;
 groundOverlay.visible=state.zones;groundLegends.visible=state.legends;groundOverlay.material.opacity=state.alpha;
 timeSlider.value=state.hour;zoneKey='';resetSolarAnimation();updateSun();refreshGroundZones();
 if(!isWalkable(camera.position.x,camera.position.z)){camera.position.set(-5,playerHeight,-47);yaw=-Math.PI/2;pitch=-.03;setLook()}
 walk=true;overview=false;crosshair.style.display='block';applyCameraLens();updateLocation();requestRender();
 finishPanel.hidden=!done;byId('goAir').hidden=!done;
}
function runLesson(dt,seek=false){
 if(!edu.on||document.hidden)return;
 if(!edu.paused)edu.t+=dt;
 if(edu.t>=stages[6].start){edu.t=stages[6].start;if(!edu.paused)pauseLesson(true)}
 const u=learnUI,time=edu.t,n=stages.findIndex(k=>time<k.end),k=stages[n],at=time>=k.start;let i=at?k.id:-1;
 const part=at?offsets[n].filter(v=>v<=time-k.start).length-1:0;
 if(at&&n===0)i=openingCards[part][0];
 if(at&&n===4)i=[6,7,8][part];
 if(at&&n===5)i=[17,15,16,14][part];
 if(at&&holds49[n]&&time-k.start>=holds49[n][part])i=-1;
 const changed=part!==edu.part;
 edu.part=part;edu.leg=n;
 const local=time-k.start,raw=k.travel?THREE.MathUtils.clamp((time-k.depart)/k.travel,0,1):1;
 const edge=Math.min(.21,.65/Math.max(.01,k.travel));
 const r=(raw<edge?raw*raw/(2*edge):raw>1-edge?1-edge-(1-raw)**2/(2*edge):raw-edge/2)/(1-edge);
 const s=at?trackingPosition(k,local):THREE.MathUtils.lerp(k.from,k.s,r);
 const [x,z]=lessonPos(s);
 if(n===0||n>=5||n===1&&!at){}else if(seek)camera.position.set(x,playerHeight,z);else moveWithCollision(x-camera.position.x,z-camera.position.z);
 aim(Math.min(290,s));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const iris=reduce?1:ease(time,0,2);
 u.flare.style.background='#070b0a';u.flare.style.opacity=iris===1?0:1;
 u.flare.style.maskImage=iris===1?'none':'radial-gradient(circle at center,transparent '+iris*73+'vmax,black '+(iris*73+1.5)+'vmax)';
 camera.position.y=playerHeight;
 const widening=i===4&&part===1?1:0;
 setWidePreview(widening);
 const rad=Math.PI/180;
 const portrait=viewport.clientWidth<=720&&viewport.clientWidth<viewport.clientHeight;
 const roadTurn=reduce?(time>=74?1:0):ease(time,67,74);
 if(s<=81){
  const aisle=ease(s,0,36),walkIn=ease(s,37,64);
  yaw=(-166+162*roadTurn-86*aisle-6*walkIn)*rad;
  pitch=(-1+4*roadTurn-22*aisle+8*walkIn)*rad;
 }
 if(s>81&&s<=156){
  // The path and the bearing share a smooth curve around the helmet.
  const bearing=Math.atan2(x-96,z+18.15);
  const follow=ease(s,90,122);
  const finishTurn=ease(s,139,156);
  yaw=THREE.MathUtils.lerp(THREE.MathUtils.lerp(-96*rad,bearing,follow),Math.PI/2,finishTurn);
  pitch=THREE.MathUtils.lerp(-11*rad,Math.atan2(3.4-playerHeight,Math.hypot(x-96,z+18.15)),follow)*(1-finishTurn);
 }
 for(const [center,range,angle,tilt] of [[41,6,-90,-15],[196,8,0,2],[208,6,0,-7],[218,8,-22,-14],[273,15,0,-5]]){
  const weight=1-ease(Math.abs(s-center),0,range);
  yaw=THREE.MathUtils.lerp(yaw,angle*Math.PI/180,weight);pitch=THREE.MathUtils.lerp(pitch,tilt*Math.PI/180,weight);
 }
 const settle=ease(s,156,196),finish=ease(s,218,242);
 if(s>156){
  yaw=90*(1-settle)*rad;
  pitch=(-5*settle+.15*finish)*rad;
 }
 const w=viewport.clientWidth,h=viewport.clientHeight,mobile=w<=720&&w<h;
 const strength=s>156?1:s>=52&&s<128?ease(s,52,76)*(1-ease(s,92,126)):(n<=1?(mobile?ease(s,0,25):1):ease(local,-.9,0))*(n===5||n===0?1:1-ease(local,k.end-k.start-.5,k.end-k.start));
 if(mobile&&s>52&&s<126)yaw+=12*rad*ease(s,52,76)*(1-ease(s,92,126));
 const wide=1-ease(s,38,57);
 camera.fov=THREE.MathUtils.lerp(lensVerticalFov(camera.aspect),96,mobile?wide:0);
 if(mobile&&s>38)camera.fov=THREE.MathUtils.lerp(96,Math.max(86,Math.atan(.45/camera.aspect)*360/Math.PI),ease(s,38,57));
 camera.fov=THREE.MathUtils.lerp(78,camera.fov,ease(s,0,30));
 if(s>156)camera.fov=mobile?Math.max(92,Math.atan(.59/camera.aspect)*360/Math.PI):Math.max(56,Math.atan(12*h/(w-Math.min(355,.39*w)-32)/19)*360/Math.PI);
 const mapFov=2*Math.atan(Math.max(5.31/.68,7.96/(camera.aspect*.86))/(2*9.42))*180/Math.PI;
 camera.fov=THREE.MathUtils.lerp(camera.fov,mapFov,finish);
 camera.setViewOffset(w,h,mobile?0:-Math.min(w*.193,180)*strength*(1-finish),mobile?h*.165*strength*(1-finish):0,w,h);
 measurementView(s,w,h,mobile);ride49(n,local,r,w,h,mobile);
 renderer.domElement.style.clipPath='';
 setLook();updateLocation();
 const moving=stages.slice(1).reduce((sum,v)=>sum+THREE.MathUtils.clamp(time-v.depart,0,v.travel),0);
 const hour=Math.round((9+8*moving/55)*20)/20;
 if(+timeSlider.value!==hour){timeSlider.value=hour;updateSun()}
 if(i!==edu.index||changed)present(i);
 const focus=subject(i,local);
 if(edu.focus!==focus){
  edu.focus=focus;u.lessonPins.replaceChildren();stageLayers(focus);
  if(focus===3)u.lessonExtras.innerHTML=u.lessonExtras.innerHTML.replace(/Irradiance · UV index<b>.*?<[/]b>/,'Irradiance · UV index<b>'+byId('clockIrr').textContent+' · '+byId('clockUV').textContent+'</b>');
 }
 
 if(at&&i>=0){
  const starts=offsets[n],end=holds49[n]?.[part]??(starts[part+1]??(k.end-k.start));
  u.stopProgress.value=(local-starts[part])/(end-starts[part]);facts(focus,local);
  camera.updateMatrixWorld();markers(focus);
 }
 if(i===10)u.lpause.textContent='Explore';
 u.lprev.disabled=n===0&&part===0;u.lnext.textContent=i===10?'Restart ↻':'Next ›';

}
byId('quickWalk').onclick=()=>{closeAll();setTour(true)};
byId('goAir').onclick=()=>byId('overview').click();
tourButton.onclick=()=>{if(edu.on)endLesson();else if(tour)setTour(false);else startLesson()};
byId('replay').onclick=()=>edu.complete?startLesson():setTour(true);
document.addEventListener('keydown',e=>{if(edu.on&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();learnUI.lpause.click()}});
