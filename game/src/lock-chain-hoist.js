// Lock 3 (final): three chains hang from the hatch beam, each carrying
// a carved token — bell, key, ledger. Pull them in the order their
// tides arrive, as marked on the ledger page.
import {roundRect} from './tide-clock.js';
import {CHAIN_ORDER} from './ledger-twelve-tides.js';
export const CHAINS=[
  {id:'bell',  x:540,label:'BELL'},
  {id:'key',   x:640,label:'KEY'},
  {id:'ledger',x:740,label:'LEDGER'},
];
export function drawChainHoist(c,s){
  // hatch door in the arch
  c.fillStyle=s.escaped?'#3d5a44':'#24343c';
  roundRect(c,452,64,376,252,90); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=7; roundRect(c,452,64,376,252,90); c.stroke();
  c.strokeStyle='rgba(180,200,205,.35)'; c.lineWidth=4;
  for(let i=0;i<4;i++){ c.beginPath();
    c.moveTo(500+i*92,86); c.lineTo(500+i*92,300); c.stroke(); }
  c.fillStyle='#f4e3b2'; c.font='700 25px Georgia,serif'; c.textAlign='center';
  c.fillText(s.escaped?'HATCH OPEN':'CHAIN HOIST',640,108);
  CHAINS.forEach(ch=>{
    const done=CHAIN_ORDER.indexOf(ch.id)<s.chainStep;
    c.strokeStyle=done?'#57e6a9':'#c8d8da'; c.lineWidth=5; c.setLineDash([9,7]);
    c.beginPath(); c.moveTo(ch.x,118); c.lineTo(ch.x,232); c.stroke();
    c.setLineDash([]);
    drawToken(c,ch.id,ch.x,262,done);
    c.fillStyle=done?'#57e6a9':'#f7f0d8'; c.font='700 20px Georgia,serif';
    c.fillText(ch.label,ch.x,322);
  });
  c.font='700 20px Georgia,serif';
  c.fillStyle=s.oiled?'#57e6a9':'#ff9d7a';
  c.fillText(s.oiled?'chain oiled':'chain jammed dry',640,352);
  c.textAlign='left';
}
function drawToken(c,id,x,y,done){
  c.strokeStyle=done?'#57e6a9':'#f2c14e'; c.fillStyle=done?'#57e6a9':'#f2c14e';
  c.lineWidth=5;
  if(id==='bell'){
    c.beginPath(); c.arc(x,y-8,20,Math.PI,0); c.lineTo(x+24,y+16);
    c.lineTo(x-24,y+16); c.closePath(); c.fill();
    c.beginPath(); c.arc(x,y+24,7,0,Math.PI*2); c.fill();
  }else if(id==='key'){
    c.beginPath(); c.arc(x-12,y-10,13,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(x-3,y-1); c.lineTo(x+22,y+20);
    c.moveTo(x+12,y+12); c.lineTo(x+24,y+5); c.stroke();
  }else{
    c.fillStyle='#f2e6c4'; roundRect(c,x-18,y-24,36,46,4); c.fill();
    c.strokeStyle='#8a6d2f'; c.lineWidth=3;
    [-12,0,12].forEach(dy=>{ c.beginPath();
      c.moveTo(x-11,y+dy); c.lineTo(x+11,y+dy); c.stroke(); });
  }
}
export function chainAt(mx,my){
  for(const ch of CHAINS)
    if(mx>ch.x-52&&mx<ch.x+52&&my>210&&my<330) return ch.id;
  return null;
}
