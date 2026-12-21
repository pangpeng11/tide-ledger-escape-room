// Tide clock: minutes left and the named tide, giant numerals only.
import {tideName} from './ledger-twelve-tides.js';
export function drawTideClock(c,s){
  c.fillStyle='rgba(6,24,32,.85)'; roundRect(c,1010,24,246,104,14); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=3; roundRect(c,1010,24,246,104,14); c.stroke();
  c.fillStyle='#f4e3b2'; c.font='700 58px Georgia,serif'; c.textAlign='center';
  c.fillText(String(Math.max(0,s.minutes)),1133,86);
  c.font='700 19px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText(tideName(s.minutes).toUpperCase(),1133,114); c.textAlign='left';
}
export function roundRect(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
