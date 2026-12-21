// Inventory of what you have found: giant icons, always visible.
import {roundRect} from './tide-clock.js';
export const SLOTS=[{id:'oil',label:'OIL CAN',icon:'🛢'},{id:'key',label:'BRASS KEY',icon:'🗝'},
 {id:'page',label:'LEDGER PAGE',icon:'📜'},{id:'crank',label:'CRANK',icon:'⚙'}];
export function drawInventory(c,s){
  c.fillStyle='rgba(6,24,32,.92)'; roundRect(c,356,694,568,92,14); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=3; roundRect(c,356,694,568,92,14); c.stroke();
  SLOTS.forEach((sl,i)=>{ const x=380+i*138, have=s.inv[sl.id];
    c.fillStyle=have?'#274b3a':'#12262e'; roundRect(c,x,708,122,64,10); c.fill();
    c.strokeStyle=have?'#57e6a9':'#3d5a60'; c.lineWidth=2; roundRect(c,x,708,122,64,10); c.stroke();
    c.globalAlpha=have?1:.28; drawIcon(c,sl.id,x+61,736); c.textAlign='center';
    c.fillStyle='#f7f0d8'; c.font='700 15px Georgia,serif'; c.fillText(sl.label,x+61,766);
    c.globalAlpha=1; });
  c.textAlign='left';
}
function drawIcon(c,id,x,y){ c.strokeStyle='#f2c14e'; c.fillStyle='#f2c14e'; c.lineWidth=5;
  if(id==='oil'){ roundRect(c,x-16,y-20,32,34,5); c.fill(); }
  else if(id==='key'){ c.beginPath(); c.arc(x-10,y-8,11,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(x-2,y); c.lineTo(x+20,y+16); c.moveTo(x+12,y+10); c.lineTo(x+22,y+4); c.stroke(); }
  else if(id==='page'){ c.fillStyle='#f2e6c4'; roundRect(c,x-15,y-20,30,38,3); c.fill();
    c.strokeStyle='#8a6d2f'; c.lineWidth=3; [ -10,0,10].forEach(dy=>{c.beginPath();c.moveTo(x-9,y+dy);c.lineTo(x+9,y+dy);c.stroke();}); }
  else { c.beginPath(); c.arc(x,y,15,0,Math.PI*2); c.stroke();
    for(let i=0;i<6;i++){ const a=i*Math.PI/3; c.beginPath();
      c.moveTo(x+Math.cos(a)*15,y+Math.sin(a)*15); c.lineTo(x+Math.cos(a)*22,y+Math.sin(a)*22); c.stroke(); } } }
