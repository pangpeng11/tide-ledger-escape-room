// Tide clock: a brass disc on the wall. Minutes giant, tide name under it;
// the current tide's flow is what makes the name matter.
import {tideAt} from './ledger-twelve-tides.js';
export const CLOCK = {x:1136,y:96,r:64};
export function drawTideClock(c,s){
  const {x,y,r}=CLOCK;
  c.fillStyle='#2a2118'; c.beginPath(); c.arc(x,y,r+10,0,Math.PI*2); c.fill();
  c.fillStyle='#f2e6c4'; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5;
  c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.stroke();
  const urgent=s.minutes<=10;
  c.fillStyle=urgent?'#a3271f':'#2a2118'; c.textAlign='center';
  c.font='700 56px Georgia,serif';
  c.fillText(String(Math.max(0,s.minutes)),x,y+12);
  c.font='700 16px Georgia,serif'; c.fillStyle='#5a4632';
  c.fillText('MINUTES',x,y+32);
  c.font='700 13px Georgia,serif'; c.fillStyle='#a3271f';
  c.fillText('EACH ACT \u22121 MIN',x,y+50);
  c.font='700 21px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText(tideAt(s.minutes).name.toUpperCase(),x,y+r+32);
  // flow chevrons: how hard this tide pushes the water, seen not
  // read — chevrons, so they never read as progress dots
  const flow=tideAt(s.minutes).flow;
  c.lineWidth=5; c.lineCap='round';
  for(let i=0;i<4;i++){
    c.strokeStyle=i<=flow?'#57e6a9':'rgba(159,216,210,.25)';
    const cx=x-30+i*20, cy=y+r+50;
    c.beginPath(); c.moveTo(cx-7,cy+6); c.lineTo(cx,cy-6);
    c.lineTo(cx+7,cy+6); c.stroke();
  }
  c.lineCap='butt';
  c.textAlign='left';
}
export function roundRect(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
