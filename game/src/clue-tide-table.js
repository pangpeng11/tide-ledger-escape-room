// Clue hidden in plain sight: brass-ringed numerals on the tide table are the code.
import {roundRect} from './tide-clock.js';
export function drawTideTable(c,s){
  c.fillStyle='#17333d'; roundRect(c,36,24,300,252,10); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=4; roundRect(c,36,24,300,252,10); c.stroke();
  c.fillStyle='#f4e3b2'; c.font='700 25px Georgia,serif'; c.fillText('TIDE TABLE',58,62);
  const rows=[['Slack','4','9'],['Mud','2','1'],['Gate','7','5'],['Brass','3','8']];
  const ringed=[0,1,0,0]; // 4,1,7,3 top to bottom
  rows.forEach((r,i)=>{ const y=112+i*42;
    c.fillStyle='#9fd8d2'; c.font='21px Georgia,serif'; c.fillText(r[0],58,y);
    [r[1],r[2]].forEach((n,j)=>{ const x=196+j*72;
      c.fillStyle='#f7f0d8'; c.font='700 34px Georgia,serif'; c.textAlign='center'; c.fillText(n,x,y); c.textAlign='left';
      if(ringed[i]===j){ c.strokeStyle='#e8b93c'; c.lineWidth=4;
        c.beginPath(); c.arc(x,y-11,23,0,Math.PI*2); c.stroke(); } }); });
}
