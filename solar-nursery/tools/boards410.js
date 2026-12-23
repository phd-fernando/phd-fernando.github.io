// Information board at the former map location. This is a summary, not a statutory posting.
{
 const c=document.createElement('canvas');c.width=1536;c.height=1024;
 const g=c.getContext('2d');
 function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function label(text,x,y,size,color='#122c41'){g.fillStyle=color;g.font='bold '+size+'px Arial';g.fillText(text,x,y,1430)}
 rect('#fffdf4',0,0,1536,1024);rect('#12344a',0,0,1536,196);
 label('OSHA  /  Worker safety',52,108,90,'#fff');
 label('FIELD SANITATION    •    29 CFR 1928.110',56,163,38,'#a7e8e1');
 for(const [j,head,detail] of [
  ['Drinking water','Drink frequently. Use the fountain or an individual cup.'],
  ['Handwashing','Wash with soap and potable water before eating.'],
  ['Toilets and supplies','Report missing soap, towels or unsafe facilities.']
 ].entries()){
  const y=228+j*192;
  rect('#d7e8e3',52,y,1432,160);rect('#167369',52,y,12,160);
  label(head,94,y+65,58);label(detail,94,y+124,45);
 }
 rect('#12344a',0,820,1536,204);
 label('Report unsafe conditions',56,895,56,'#fff');
 label('1-800-321-OSHA (6742)     •     osha.gov',56,978,65,'#ffd463');
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(7.96,5.31),new THREE.MeshBasicMaterial({map,toneMapped:false}));
 panel.position.set(64.7,4.6,-81.42);scene.add(panel);
}
