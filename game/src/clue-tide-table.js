// Clue hidden in plain sight: a brass-ringed numeral in each row of the
// tide table. Nothing prints the code; the keeper reads the rings.
import {roundRect} from './tide-clock.js';
import {TIDE_TABLE} from './ledger-twelve-tides.js';
export const TABLE_BOX = {x:36,y:28,w:286,h:248};
export function drawTideTable(c,s){
  const {x,y,w,h}=TABLE_BOX;
  c.fillStyle='#2a2118'; roundRect(c,x-8,y-8,w+16,h+16,12); c.fill(); // wooden frame
  c.fillStyle='#17333d'; roundRect(c,x,y,w,h,8); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=3; roundRect(c,x,y,w,h,8); c.stroke();
  for(const [nx,ny] of [[x+14,y+14],[x+w-14,y+14],[x+14,y+h-14],[x+w-14,y+h-14]]){
    c.fillStyle='#c9a227'; c.beginPath(); c.arc(nx,ny,5,0,Math.PI*2); c.fill();
  }
  c.fillStyle='#f4e3b2'; c.font='700 26px Georgia,serif'; c.textAlign='center';
  c.fillText('TIDE TABLE', x+w/2, y+40);
  TIDE_TABLE.forEach((row,i)=>{
    const ry=y+96+i*42;
    c.fillStyle='#9fd8d2'; c.font='21px Georgia,serif'; c.textAlign='left';
    c.fillText(row.label, x+24, ry);
    row.nums.forEach((n,j)=>{
      const nx=x+176+j*68;
      c.fillStyle='#f7f0d8'; c.font='700 36px Georgia,serif'; c.textAlign='center';
      c.fillText(n,nx,ry);
      if(row.ringed===j){
        c.strokeStyle='#e8b93c'; c.lineWidth=4;
        c.beginPath(); c.arc(nx,ry-12,24,0,Math.PI*2); c.stroke();
      }
    });
  });
  c.textAlign='left';
}
