// Lock 3 (final): three chains hang from the hatch beam, each carrying
// a carved token — bell, key, ledger. Pull them in the order their
// tides arrive, as marked on the ledger page.
import {roundRect} from './tide-clock.js';
import {CHAIN_ORDER,CHAIN_TIDES} from './ledger-twelve-tides.js';
export const CHAINS=[
  {id:'bell',  x:520},
  {id:'key',   x:640},
  {id:'ledger',x:760},
];
export function drawChainHoist(c,s){
  // hatch door in the arch
  const hg=c.createLinearGradient(405,52,875,392);
  hg.addColorStop(0,s.escaped?'#4a6b50':'#33454e');
  hg.addColorStop(1,s.escaped?'#2c4a34':'#1a2a33');
  c.fillStyle=hg; roundRect(c,405,52,470,340,56); c.fill();
  // timber planks and iron bands: a door, not a panel
  c.save(); roundRect(c,405,52,470,340,56); c.clip();
  c.strokeStyle='rgba(10,20,26,.55)'; c.lineWidth=5;
  for(let i=1;i<5;i++){ c.beginPath();
    c.moveTo(405+i*94,52); c.lineTo(405+i*94,392); c.stroke(); }
  c.fillStyle='rgba(24,17,10,.85)';
  c.fillRect(405,124,470,28); c.fillRect(405,322,470,28);
  c.fillStyle='#c9a227';
  for(let i=0;i<6;i++) for(const by of [138]){
    c.beginPath(); c.arc(452+i*76,by,6,0,Math.PI*2); c.fill(); }
  c.restore();
  c.strokeStyle='#8a6d2f'; c.lineWidth=8; roundRect(c,405,52,470,340,56); c.stroke();
  if(s.escaped){ c.fillStyle='#f4e3b2'; c.font='700 30px Georgia,serif';
    c.textAlign='center'; c.fillText('HATCH OPEN',640,104); }
  CHAINS.forEach(ch=>{
    const done=CHAIN_ORDER.indexOf(ch.id)<s.chainStep;
    c.strokeStyle=done?'#57e6a9':'#c8d8da'; c.lineWidth=4;
    for(let ly=92;ly<248;ly+=22){
      c.beginPath(); c.ellipse(ch.x,ly,8,12,0,0,Math.PI*2); c.stroke(); }
    drawToken(c,ch.id,ch.x,282,done);
    // evidence engraved on the token itself: a tide name to match
    // against the ledger page's list, in arrival order
    c.fillStyle=done?'#57e6a9':'#e8d9a8'; c.font='700 25px Georgia,serif';
    c.textAlign='center';
    const words=CHAIN_TIDES[ch.id].toUpperCase().split(' ');
    c.fillText(words[0],ch.x,342); c.fillText(words[1],ch.x,372);
  });
  // the rule, carved in the beam under the hatch, free to read:
  // the third text surface in the room, and the last
  c.fillStyle='#2a2118'; roundRect(c,415,404,450,44,8); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=3; roundRect(c,415,404,450,44,8); c.stroke();
  c.fillStyle='#f4e3b2'; c.font='700 25px Georgia,serif'; c.textAlign='center';
  c.fillText('CHAINS ANSWER IN TIDE ORDER',640,434);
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
    if(mx>ch.x-58&&mx<ch.x+58&&my>230&&my<392) return ch.id;
  return null;
}
