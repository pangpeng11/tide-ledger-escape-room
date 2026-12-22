// Tide clock: a brass disc on the wall. Minutes giant, tide name under it;
// the current tide's flow is what makes the name matter.
import {tideAt} from './ledger-twelve-tides.js';
export const CLOCK = {x:1136,y:88,r:58};
export function drawTideClock(c,s){
  const {x,y,r}=CLOCK;
  c.fillStyle='#2a2118'; c.beginPath(); c.arc(x,y,r+10,0,Math.PI*2); c.fill();
  c.fillStyle='#f2e6c4'; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5;
  c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.stroke();
  const urgent=s.minutes<=10;
  c.fillStyle=urgent?'#a3271f':'#2a2118'; c.textAlign='center';
  c.font='700 64px Georgia,serif';
  c.fillText(String(Math.max(0,s.minutes)),x,y+22);
  c.font='700 26px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText(tideAt(s.minutes).name.toUpperCase(),x,y+r+34);
  c.textAlign='left';
}
export function roundRect(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
