// Inventory satchel along the floor, message on its lid: one surface.
// Empty hooks stay dim so a filled cover reads at thumbnail size.
import {roundRect} from './tide-clock.js';
export const SATCHEL={x:360,y:652,w:560,h:136};
export const SLOTS=[
  {id:'oil',label:'OIL CAN'},{id:'key',label:'BRASS KEY'},
  {id:'page',label:'LEDGER PAGE'},{id:'crank',label:'CRANK'},
];
export function drawInventory(c,s){
  const {x,y,w,h}=SATCHEL;
  c.fillStyle='rgba(24,17,10,.94)'; roundRect(c,x,y,w,h,14); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=3; roundRect(c,x,y,w,h,14); c.stroke();
  // the message lives on the satchel lid: one bottom surface, not two panels
  c.fillStyle='#f7f0d8'; c.textAlign='center';
  let size=24; c.font=`600 ${size}px Georgia,serif`;
  while(c.measureText(s.msg).width>w-48&&size>15){
    size-=1; c.font=`600 ${size}px Georgia,serif`;
  }
  c.fillText(s.msg,x+w/2,y+36);
  c.strokeStyle='rgba(201,162,39,.45)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x+18,y+48); c.lineTo(x+w-18,y+48); c.stroke();
  SLOTS.forEach((sl,i)=>{
    const sx=x+16+i*134, have=s.inv[sl.id];
    c.fillStyle=have?'#274b3a':'#1a262c'; roundRect(c,sx,y+58,122,68,10); c.fill();
    // affordance: the usable item glows — oil before oiling, page to read
    const usable=(sl.id==='oil'&&have&&!s.oiled)||(sl.id==='page'&&have);
    c.strokeStyle=usable?'#f2c14e':have?'#57e6a9':'#3d5a60';
    c.lineWidth=usable?4:2;
    roundRect(c,sx,y+58,122,68,10); c.stroke();
    c.globalAlpha=have?1:.35;
    drawIcon(c,sl.id,sx+61,y+86);
    c.textAlign='center'; c.fillStyle='#f7f0d8';
    c.font='700 15px Georgia,serif'; c.fillText(sl.label,sx+61,y+120);
    c.globalAlpha=1;
  });
  c.textAlign='left';
}
function drawIcon(c,id,x,y){
  c.strokeStyle='#f2c14e'; c.fillStyle='#f2c14e'; c.lineWidth=5;
  if(id==='oil'){ roundRect(c,x-15,y-18,30,32,5); c.fill(); }
  else if(id==='key'){
    c.beginPath(); c.arc(x-10,y-8,11,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(x-2,y); c.lineTo(x+20,y+15);
    c.moveTo(x+12,y+9); c.lineTo(x+22,y+3); c.stroke();
  }else if(id==='page'){
    c.fillStyle='#f2e6c4'; roundRect(c,x-14,y-18,28,36,3); c.fill();
    c.strokeStyle='#8a6d2f'; c.lineWidth=3;
    [-9,0,9].forEach(dy=>{ c.beginPath();
      c.moveTo(x-8,y+dy); c.lineTo(x+8,y+dy); c.stroke(); });
  }else{
    c.beginPath(); c.arc(x,y,14,0,Math.PI*2); c.stroke();
    for(let i=0;i<6;i++){ const a=i*Math.PI/3; c.beginPath();
      c.moveTo(x+Math.cos(a)*14,y+Math.sin(a)*14);
      c.lineTo(x+Math.cos(a)*21,y+Math.sin(a)*21); c.stroke(); }
  }
}
export function slotAt(mx,my){
  const {x,y}=SATCHEL;
  for(let i=0;i<SLOTS.length;i++){
    const sx=x+16+i*134;
    if(mx>=sx&&mx<=sx+122&&my>=y+58&&my<=y+126) return SLOTS[i].id;
  }
  return null;
}
