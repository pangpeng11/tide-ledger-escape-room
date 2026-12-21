// Lock 2: pressure dial sluice. Cracked gauge reads two low; drain or flood.
import {roundRect} from './tide-clock.js';
export const DIAL={x:196,y:470,r:104};
export function drawPressureDial(c,s){
  const {x,y,r}=DIAL;
  c.fillStyle='#10262f'; c.beginPath(); c.arc(x,y,r+22,0,Math.PI*2); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5; c.beginPath(); c.arc(x,y,r+22,0,Math.PI*2); c.stroke();
  for(let i=0;i<=10;i++){ const a=Math.PI*0.75+i*(Math.PI*1.5/10);
    const hot=i===7; c.strokeStyle=hot?'#57e6a9':'#7fa8ad'; c.lineWidth=hot?7:3;
    c.beginPath(); c.moveTo(x+Math.cos(a)*(r-16),y+Math.sin(a)*(r-16));
    c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); c.stroke();
    c.fillStyle=hot?'#57e6a9':'#cfe6e3'; c.font='700 22px Georgia,serif'; c.textAlign='center';
    c.fillText(String(i),x+Math.cos(a)*(r-38),y+Math.sin(a)*(r-38)+7); }
  const shown=Math.max(0,s.dial-2); // cracked gauge lies
  const a=Math.PI*0.75+s.dial*(Math.PI*1.5/10);
  c.strokeStyle='#f2c14e'; c.lineWidth=8; c.beginPath(); c.moveTo(x,y);
  c.lineTo(x+Math.cos(a)*(r-24),y+Math.sin(a)*(r-24)); c.stroke();
  c.fillStyle='#f4e3b2'; c.beginPath(); c.arc(x,y,15,0,Math.PI*2); c.fill();
  c.font='700 24px Georgia,serif'; c.fillStyle='#f7f0d8'; c.textAlign='center';
  c.fillText('SLUICE DIAL',x,y+r+52);
  c.font='19px Georgia,serif'; c.fillStyle='#ff9d7a';
  c.fillText(`gauge reads ${shown} — cracked`,x,y+r+26); c.textAlign='left';
  // drain / flood levers
  lever(c,92,640,'DRAIN',s.sluice==='drain'); lever(c,212,640,'FLOOD',s.sluice==='flood'); lever(c,140,694,'SHUT',s.sluice==='shut');
}
function lever(c,x,y,label,on){ c.fillStyle=on?'#1d6b4f':'#17333d'; roundRect(c,x,y,104,46,10); c.fill();
  c.strokeStyle=on?'#57e6a9':'#8a6d2f'; c.lineWidth=3; roundRect(c,x,y,104,46,10); c.stroke();
  c.fillStyle='#f7f0d8'; c.font='700 22px Georgia,serif'; c.textAlign='center'; c.fillText(label,x+52,y+30); c.textAlign='left'; }
