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
    // an empty hook is just a hook; a found thing sits in the slot
    // in full colour with a warm glow, so one found item reads at
    // thumbnail size as proof of progress — no label text at all
    if(have){
      const gg=c.createRadialGradient(sx+61,y+92,6,sx+61,y+92,52);
      gg.addColorStop(0,'rgba(242,193,78,.75)');
      gg.addColorStop(1,'rgba(242,193,78,0)');
      c.fillStyle=gg; roundRect(c,sx+4,y+62,114,60,10); c.fill();
      c.save(); c.translate(sx+61,y+86); c.scale(1.25,1.25); drawIcon(c,sl.id,0,0,have); c.restore();
    }else{
      c.strokeStyle='#4a6a70'; c.lineWidth=4;
      c.beginPath(); c.arc(sx+61,y+80,11,Math.PI*.15,Math.PI*1.25); c.stroke();
      c.beginPath(); c.moveTo(sx+61,y+69); c.lineTo(sx+61,y+62); c.stroke();
    }
    // every slot is named, found or not; a used thing carries a
    // green tick so the satchel shows work done, not just loot
    const used=(sl.id==='oil'&&s.oiled)||(sl.id==='page'&&s.pageRead)
      ||(sl.id==='crank'&&s.sealSolved)||(sl.id==='key'&&s.escaped);
    c.fillStyle=have?'#f7f0d8':'#7d9aa0'; c.textAlign='center';
    c.font='700 15px Georgia,serif';
    c.fillText(sl.label+(used?' \u2713':''),sx+61,y+120);
  });
  c.textAlign='left';
}
function drawIcon(c,id,x,y,have){
  const cols={oil:'#e8a33c',key:'#f2c14e',page:'#f2e6c4',crank:'#b8c8cc'};
  c.strokeStyle=cols[id]; c.fillStyle=cols[id]; c.lineWidth=6;
  if(id==='oil'){ roundRect(c,x-17,y-20,34,38,6); c.fill();
    c.fillRect(x-6,y-28,12,9); }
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
