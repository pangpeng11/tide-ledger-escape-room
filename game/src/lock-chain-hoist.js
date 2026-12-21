// Lock 3 (final): chain hoist. Order bell-ledger-key rewards reading the page.
import {roundRect} from './tide-clock.js';
export const CHAINS=[{id:'bell',x:520,label:'BELL'},{id:'ledger',x:640,label:'LEDGER'},{id:'key',x:760,label:'KEY'}];
export function drawChainHoist(c,s){
  c.fillStyle='#10262f'; roundRect(c,452,20,376,86,14); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=4; roundRect(c,452,20,376,86,14); c.stroke();
  c.fillStyle='#f4e3b2'; c.font='700 24px Georgia,serif'; c.textAlign='center';
  c.fillText(s.escaped?'HATCH OPEN':'CHAIN HOIST — FINAL LOCK',640,52);
  CHAINS.forEach((ch,i)=>{ const done=s.chainStep>i;
    c.strokeStyle=done?'#57e6a9':'#9db8ba'; c.lineWidth=5; c.setLineDash([8,7]);
    c.beginPath(); c.moveTo(ch.x,106); c.lineTo(ch.x,238); c.stroke(); c.setLineDash([]);
    c.fillStyle=done?'#1d6b4f':'#17333d'; roundRect(c,ch.x-52,238,104,54,12); c.fill();
    c.strokeStyle=done?'#57e6a9':'#e8b93c'; c.lineWidth=3; roundRect(c,ch.x-52,238,104,54,12); c.stroke();
    c.fillStyle='#f7f0d8'; c.font='700 21px Georgia,serif'; c.fillText(ch.label,ch.x,272); });
  c.font='19px Georgia,serif'; c.fillStyle=s.oiled?'#57e6a9':'#ff9d7a';
  c.fillText(s.oiled?'chain oiled':'chain jammed — wants oil',640,322); c.textAlign='left';
}
