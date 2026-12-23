// Integrate the same panel silhouettes as the growing-area overlay, without changing the scene clock.
function dayBudget(){
 const {decl}=solarCalendar(),lat=+latSlider.value*Math.PI/180;
 const ha0=Math.acos(THREE.MathUtils.clamp(-Math.tan(lat)*Math.tan(decl),-1,1));
 const day=24*ha0/Math.PI, samples=96, pixels=new Uint32Array(zonePixels.length);
 let shade=0,restricted=0;
 const cells=(growingEnd-growingFirst)*growingSpans.filter(Boolean).length;
 for(let k=0;k<samples;k++){
  const ha=ha0*(2*(k+.5)/samples-1);
  const y=Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha);
  const az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(decl)*Math.cos(lat))+Math.PI;
  const horiz=Math.max(.08,Math.sqrt(Math.max(0,1-y*y)));
  paintBeds({x:Math.sin(az)*horiz,y,z:Math.cos(az)*horiz},pixels);
  for(const c of pixels){if(c===zoneBlue)shade++;else if(c===zoneRed)restricted++}
 }
 const blocked=restricted/(samples*cells),dark=shade/(samples*cells),sunny=1-dark-blocked;
 const pots=plantLocations.reduce((n,line)=>n+line.length,0),area=cells/4,perRow=pots/rows.length;
 const scale=43560/area,dayHours=n=>(day*n/(1-blocked)).toFixed(1)+' h';
 const a=n=>(n*43560*(metricUnits?.09290304:1)).toLocaleString('en-US',{maximumFractionDigits:0})+(metricUnits?' m²':' ft²');
 const pct=n=>(n*100).toFixed(1)+'%';
 const date=new Date((solarDate.value||'2026-06-21')+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
 const pot=metricUnits?'25.4 cm':'10 in';
 const label=date+' · '+Number(latSlider.value).toFixed(2)+'° N';
 const sunPct=Math.round(100*sunny),redPct=Math.round(100*blocked);
 return {
 perRow,pot,total:Math.round(pots*scale).toLocaleString('en-US'),sunPct,redPct,shadePct:100-sunPct-redPct,
 light:rowFact('Sun · usable ground',dayHours(sunny))+rowFact('Panel shade · usable ground',dayHours(dark))+rowFact('Restricted land',pct(blocked))+'<small>'+label+' · Clear-sky model</small>',
 capacity:rowFact('Pots in the block',pots)+rowFact('Pots per production acre','≈ '+Math.round(pots*scale).toLocaleString('en-US'))+rowFact('One pot circle',unitText((Math.PI*(5/12)**2).toFixed(3)+' ft²')),
 more:'<h4>One production acre · daylight average</h4>'+rowFact('Sun · '+pct(sunny),a(sunny))+rowFact('Shade · '+pct(dark),a(dark))+rowFact('Low clearance · '+pct(blocked),a(blocked))+'<p>Each usable point contributes sun or shade over '+day.toFixed(1)+' hours with the sun above the horizon. The hours shown are averages across usable ground. Low clearance stays excluded all day. The model samples 96 sun positions and only panel shadows.</p><h4>Planting assumptions</h4><p>The first array holds 190 pots and each of the other three holds 192. Two positions are open for kneeling access. The block holds '+pots+' pots on '+unitText('10000 ft²')+'. Centers are '+unitText('3 ft')+' apart along a line, with '+unitText('1.7 ft')+' between philodendron lines and '+unitText('2 ft')+' between hibiscus lines.</p><p>A '+pot+' circle measures the pot rim. Including aisles and restricted strips, the layout uses '+unitText((area/pots).toFixed(2)+' ft²')+' per pot. One plant per pot gives '+pots+' plants per full cycle before losses. At this density, an acre represents '+(rows.length*scale).toFixed(1)+' equivalent 100-foot arrays, excluding facilities and roads. Mature foliage, equipment and access can reduce capacity.</p>'
 };
}
