// Lock 1: brass keypad gate. Code is the ringed tide-table numerals.
import {roundRect} from './tide-clock.js';
export const KEYPAD={x:972,y:392,w:252,h:300};
export function drawKeypadGate(c,s){
  const {x,y,w,h}=KEYPAD;
  c.fillStyle=s.gateOpen?'#123527':'#2a2118'; roundRect(c,x-14,y-92,w+28,h+108,16); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5; roundRect(c,x-14,y-92,w+28,h+108,16); c.stroke();
  c.fillStyle='#f4e3b2'; c.font='700 27px Georgia,serif'; c.textAlign='center';
  c.fillText(s.gateOpen?'GATE OPEN':'BRASS GATE',x+w/2,y-52);
  c.fillStyle='#07151c'; roundRect(c,x+26,y-38,w-52,44,8); c.fill();
  c.fillStyle='#57e6a9'; c.font='700 36px monospace';
  c.fillText((s.keypad+'····').slice(0,4).split('').join(' '),x+w/2,y-4);
  const keys=['1','2','3','4','5','6','7','8','9','','0',''];
  keys.forEach((k,i)=>{ if(!k) return; const kx=x+22+(i%3)*74, ky=y+24+Math.floor(i/3)*66;
    c.fillStyle='#3a2d1a'; roundRect(c,kx,ky,62,54,10); c.fill();
    c.strokeStyle='#e8b93c'; c.lineWidth=2; roundRect(c,kx,ky,62,54,10); c.stroke();
    c.fillStyle='#f7f0d8'; c.font='700 30px Georgia,serif'; c.fillText(k,kx+31,ky+38); });
  c.textAlign='left';
}
export function keyAt(mx,my){ const {x,y}=KEYPAD; const keys=['1','2','3','4','5','6','7','8','9','','0',''];
  for(let i=0;i<12;i++){ if(!keys[i]) continue; const kx=x+22+(i%3)*74, ky=y+24+Math.floor(i/3)*66;
    if(mx>=kx&&mx<=kx+62&&my>=ky&&my<=ky+54) return keys[i]; } return null; }
