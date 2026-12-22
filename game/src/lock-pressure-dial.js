// Lock 2: the sluice wheel and its cracked pressure gauge. The needle
// truly reads low; no target is painted anywhere. The ledger page
// remembers the reading at which the seal sang.
import {roundRect} from './tide-clock.js';
import {needleReading} from './ledger-twelve-tides.js';
export const DIAL = {x:180,y:420,r:78};
// Big turn arrows flanking the gauge: the affordance is the button.
export const DIAL_ARROWS=[
  {x:66,y:420,r:34,dir:-1,glyph:'\u2212'},
  {x:294,y:420,r:34,dir:1,glyph:'+'},
];
export const LEVERS = [
  {mode:'drain',x:24, y:514,w:120,h:54,label:'\u2193'},
  {mode:'shut', x:152,y:514,w:116,h:54,label:'\u25A0'},
  {mode:'flood',x:276,y:514,w:120,h:54,label:'\u2191'},
];
export function drawPressureDial(c,s){
  const {x,y,r}=DIAL;
  // inscription engraved on the pipe plate over the gauge, carrying
  // the ledger-page glyph: the page is this lock's clue, the needle
  // is not to be trusted — the offset itself is never stated
  // red anchor disc: the same stamp that marks the seal tide on the
  // earned page, riveted here so gauge and page visibly belong together
  // iron pipe behind the gauge
  c.fillStyle='#24343c'; c.fillRect(x-26,y+r-6,52,66);
  c.fillStyle='#101d24'; c.beginPath(); c.arc(x,y,r+16,0,Math.PI*2); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=6;
  c.beginPath(); c.arc(x,y,r+16,0,Math.PI*2); c.stroke();
  c.fillStyle='#e9dcbc'; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  // red anchor stamped on the face: same mark as the page's seal stamp
  c.strokeStyle='#7a1f1f'; c.lineWidth=3;
  c.beginPath(); c.arc(x-46,y-46,16,0,Math.PI*2); c.stroke();
  c.fillStyle='#7a1f1f'; c.font='700 20px Georgia,serif'; c.textAlign='center';
  c.fillText('\u2693',x-46,y-39);
  for(let i=0;i<=10;i++){
    const a=Math.PI*0.75+i*(Math.PI*1.5/10);
    c.strokeStyle='#5a4632'; c.lineWidth=i%5===0?5:3;
    c.beginPath();
    c.moveTo(x+Math.cos(a)*(r-14),y+Math.sin(a)*(r-14));
    c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); c.stroke();
    c.fillStyle='#2a2118'; c.font='700 25px Georgia,serif'; c.textAlign='center';
    c.fillText(String(i),x+Math.cos(a)*(r-36),y+Math.sin(a)*(r-36)+7);
  }
  // permanent ghost needle pinned where the needle rested (reading 1
  // at true REST 3): turning the dial can never destroy the offset clue
  const ga=Math.PI*0.75+1*(Math.PI*1.5/10);
  c.strokeStyle='rgba(90,70,50,.55)'; c.lineWidth=5; c.setLineDash([6,5]);
  c.beginPath(); c.moveTo(x,y);
  c.lineTo(x+Math.cos(ga)*(r-18),y+Math.sin(ga)*(r-18)); c.stroke();
  c.setLineDash([]);
  c.fillStyle='#5a4632'; c.beginPath();
  c.arc(x+Math.cos(ga)*(r-12),y+Math.sin(ga)*(r-12),7,0,Math.PI*2); c.fill();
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
  // REST 3 engraved on the gauge face itself: true rest pressure,
  // needle sits at 1, the error is the player's to derive. The seal
  // pressure is only on the earned page — no redundant clue.
  c.fillStyle='#5a4632'; c.font='700 24px Georgia,serif'; c.textAlign='center';
  c.fillText('REST 3',x,y+r-16); c.textAlign='left';
  // turn affordance: a spoked handle over the hub, click either cheek
  c.strokeStyle='#8a6d2f'; c.lineWidth=6;
  for(let i=0;i<3;i++){ const ha=i*Math.PI*2/3+s.dial*.35;
    c.beginPath(); c.moveTo(x-Math.cos(ha)*30,y-Math.sin(ha)*30);
    c.lineTo(x+Math.cos(ha)*30,y+Math.sin(ha)*30); c.stroke(); }
  // turn arrows: brass discs with a curved arrow and a big sign,
  // drawn over the water so they are never washed out
  for(const ar of DIAL_ARROWS){
    c.fillStyle='#2a2118'; c.beginPath(); c.arc(ar.x,ar.y,ar.r,0,Math.PI*2); c.fill();
    c.strokeStyle='#f2c14e'; c.lineWidth=4;
    c.beginPath(); c.arc(ar.x,ar.y,ar.r,0,Math.PI*2); c.stroke();
    c.strokeStyle='#f7f0d8'; c.lineWidth=5; c.beginPath();
    if(ar.dir>0) c.arc(ar.x,ar.y,19,-2.4,.9); else c.arc(ar.x,ar.y,19,Math.PI-0.9,Math.PI+2.4,true);
    c.stroke();
    const ha=ar.dir>0?.9:Math.PI-0.9;
    const hx=ar.x+Math.cos(ha)*19, hy=ar.y+Math.sin(ha)*19;
    c.fillStyle='#f7f0d8'; c.beginPath();
    c.moveTo(hx,hy); c.lineTo(hx-11*ar.dir,hy-3); c.lineTo(hx-3*ar.dir,hy+11);
    c.closePath(); c.fill();
    c.font='700 30px Georgia,serif'; c.textAlign='center';
    c.fillText(ar.glyph,ar.x,ar.y+11);
  }
  c.textAlign='left';
  if(s.faults.leak) burstSeal(c,s);
  if(s.sluice==='shut') seepDrips(c,s);
  for(const lv of LEVERS) lever(c,lv,s.sluice===lv.mode);
}
function lever(c,lv,on){
  c.fillStyle=on?'#1d6b4f':'#24343c'; roundRect(c,lv.x,lv.y,lv.w,lv.h,10); c.fill();
  c.strokeStyle=on?'#57e6a9':'#8a6d2f'; c.lineWidth=3;
  roundRect(c,lv.x,lv.y,lv.w,lv.h,10); c.stroke();
  c.fillStyle='#f7f0d8'; c.font='700 40px Georgia,serif'; c.textAlign='center';
  c.fillText(lv.label,lv.x+lv.w/2,lv.y+lv.h/2+9); c.textAlign='left';
}

// Permanent burst-seal indicator: a split pipe beside the gauge that
// sprays for the rest of the run, so the fault is never forgotten.
function burstSeal(c,s){
  const x=334,y=420;
  c.fillStyle='#24343c'; c.fillRect(x-14,y-70,28,150);
  c.strokeStyle='#a3271f'; c.lineWidth=6;
  c.beginPath(); c.moveTo(x-16,y-18); c.lineTo(x+16,y+6); c.stroke();
  c.strokeStyle='rgba(160,230,235,.85)'; c.lineWidth=3;
  for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(x,y-8+i*4);
    c.quadraticCurveTo(x+44,y-26+i*12,x+74,y+16+i*16); c.stroke(); }
  c.textAlign='left';
}

// Shut is not sealed: seep drips from the pipe joint while shut, so
// the slow rise is seen, not just told.
function seepDrips(c,s){
  c.fillStyle='rgba(160,230,235,.9)';
  for(let i=0;i<4;i++){
    const dy=492+((s.actions*23+i*31)%64);
    c.beginPath(); c.arc(214,dy,3.4,0,Math.PI*2); c.fill();
  }
}
