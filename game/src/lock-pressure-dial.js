// Lock 2: the sluice wheel and its cracked pressure gauge. The needle
// truly reads low; no target is painted anywhere. The ledger page
// remembers the reading at which the seal sang.
import {roundRect} from './tide-clock.js';
import {needleReading} from './ledger-twelve-tides.js';
export const DIAL = {x:180,y:448,r:84};
export const LEVERS = [
  {mode:'drain',x:28, y:552,w:116,h:44,label:'DRAIN',key:'Z'},
  {mode:'shut', x:152,y:552,w:116,h:44,label:'SHUT',key:'X'},
  {mode:'flood',x:276,y:552,w:116,h:44,label:'FLOOD',key:'C'},
];
export function drawPressureDial(c,s){
  const {x,y,r}=DIAL;
  // iron pipe behind the gauge
  c.fillStyle='#24343c'; c.fillRect(x-26,y+r-6,52,66);
  c.fillStyle='#101d24'; c.beginPath(); c.arc(x,y,r+16,0,Math.PI*2); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=6;
  c.beginPath(); c.arc(x,y,r+16,0,Math.PI*2); c.stroke();
  c.fillStyle='#e9dcbc'; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  for(let i=0;i<=10;i++){
    const a=Math.PI*0.75+i*(Math.PI*1.5/10);
    c.strokeStyle='#5a4632'; c.lineWidth=i%5===0?5:3;
    c.beginPath();
    c.moveTo(x+Math.cos(a)*(r-14),y+Math.sin(a)*(r-14));
    c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); c.stroke();
    c.fillStyle='#2a2118'; c.font='700 22px Georgia,serif'; c.textAlign='center';
    c.fillText(String(i),x+Math.cos(a)*(r-36),y+Math.sin(a)*(r-36)+7);
  }
  // the needle shows the cracked reading, not the true pressure
  const shown=needleReading(s.dial);
  const a=Math.PI*0.75+shown*(Math.PI*1.5/10);
  c.strokeStyle='#a3271f'; c.lineWidth=8; c.beginPath(); c.moveTo(x,y);
  c.lineTo(x+Math.cos(a)*(r-22),y+Math.sin(a)*(r-22)); c.stroke();
  // crack across the glass
  c.strokeStyle='rgba(40,60,70,.75)'; c.lineWidth=2; c.beginPath();
  c.moveTo(x-58,y-70); c.lineTo(x-18,y-26); c.lineTo(x+22,y-40);
  c.lineTo(x+58,y+6); c.moveTo(x-18,y-26); c.lineTo(x-6,y+34); c.stroke();
  c.fillStyle='#8a6d2f'; c.beginPath(); c.arc(x,y,14,0,Math.PI*2); c.fill();
  // riveted plate: true rest pressure and true seal pressure. The
  // needle at rest reads 1, so the gauge error is the player's to derive.
  c.fillStyle='#2a2118'; roundRect(c,x-86,y-r-58,172,38,8); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=2; roundRect(c,x-86,y-r-58,172,38,8); c.stroke();
  c.fillStyle='#f4e3b2'; c.font='700 21px Georgia,serif'; c.textAlign='center';
  c.fillText('REST 3 \u00B7 SEAL 7',x,y-r-32); c.textAlign='left';
  // turn affordance: brass arrows on both cheeks of the wheel
  c.fillStyle='#f2c14e'; c.font='700 34px Georgia,serif'; c.textAlign='center';
  c.fillText('\u25C0',x-r-34,y+12); c.fillText('\u25B6',x+r+34,y+12);
  c.textAlign='left';
  if(s.faults.leak) burstSeal(c,s);
  for(const lv of LEVERS) lever(c,lv,s.sluice===lv.mode);
}
function lever(c,lv,on){
  c.fillStyle=on?'#1d6b4f':'#24343c'; roundRect(c,lv.x,lv.y,lv.w,lv.h,10); c.fill();
  c.strokeStyle=on?'#57e6a9':'#8a6d2f'; c.lineWidth=3;
  roundRect(c,lv.x,lv.y,lv.w,lv.h,10); c.stroke();
  c.fillStyle='#f7f0d8'; c.font='700 22px Georgia,serif'; c.textAlign='center';
  c.fillText(lv.label,lv.x+lv.w/2-8,lv.y+lv.h/2+8);
  c.font='700 15px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText(lv.key,lv.x+lv.w-16,lv.y+lv.h/2+6); c.textAlign='left';
}

// Permanent burst-seal indicator: a split pipe beside the gauge that
// sprays for the rest of the run, so the fault is never forgotten.
function burstSeal(c,s){
  const x=306,y=470;
  c.fillStyle='#24343c'; c.fillRect(x-14,y-70,28,150);
  c.strokeStyle='#a3271f'; c.lineWidth=6;
  c.beginPath(); c.moveTo(x-16,y-18); c.lineTo(x+16,y+6); c.stroke();
  c.strokeStyle='rgba(160,230,235,.85)'; c.lineWidth=3;
  for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(x,y-8+i*4);
    c.quadraticCurveTo(x+44,y-26+i*12,x+74,y+16+i*16); c.stroke(); }
  c.fillStyle='#ff9d7a'; c.font='700 18px Georgia,serif'; c.textAlign='center';
  c.fillText('SEAL BURST',x+8,y+104); c.textAlign='left';
}
