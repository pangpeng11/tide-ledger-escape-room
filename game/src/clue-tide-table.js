// Clue hidden in plain sight: low water and high water for four tides.
// No rings, no marked digit — the gate counts each rise (high minus
// low), so the code is computed by the keeper, never read off.
import {roundRect} from './tide-clock.js';
import {TIDE_TABLE} from './ledger-twelve-tides.js';
export const TABLE_BOX = {x:36,y:28,w:300,h:262};
export function drawTideTable(c,s){
  const {x,y,w,h}=TABLE_BOX;
  c.fillStyle='#2a2118'; roundRect(c,x-8,y-8,w+16,h+16,12); c.fill();
  c.fillStyle='#17333d'; roundRect(c,x,y,w,h,8); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=3; roundRect(c,x,y,w,h,8); c.stroke();
  for(const [nx,ny] of [[x+14,y+14],[x+w-14,y+14],[x+14,y+h-14],[x+w-14,y+h-14]]){
    c.fillStyle='#c9a227'; c.beginPath(); c.arc(nx,ny,5,0,Math.PI*2); c.fill();
  }
  c.fillStyle='#f4e3b2'; c.font='700 26px Georgia,serif'; c.textAlign='center';
  c.fillText('TIDE TABLE', x+w/2, y+40);
  c.font='700 19px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText('\u2193 LOW', x+176, y+74);
  c.fillText('\u2191 HIGH', x+248, y+74);
  TIDE_TABLE.forEach((row,i)=>{
    const ry=y+122+i*44;
    c.fillStyle='#9fd8d2'; c.font='21px Georgia,serif'; c.textAlign='left';
    c.fillText(row.label, x+24, ry);
    c.fillStyle='#f7f0d8'; c.font='700 38px Georgia,serif'; c.textAlign='center';
    c.fillText(String(row.low), x+176, ry);
    c.fillText(String(row.high), x+248, ry);
    c.strokeStyle='rgba(159,216,210,.35)'; c.lineWidth=2;
    c.beginPath(); c.moveTo(x+196,ry-12); c.lineTo(x+222,ry-12); c.stroke();
    c.beginPath(); c.moveTo(x+222,ry-12); c.lineTo(x+214,ry-18);
    c.moveTo(x+222,ry-12); c.lineTo(x+214,ry-6); c.stroke();
  });
  c.textAlign='left';
}
