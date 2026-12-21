// Lock 3 (final): three chains hang from the hatch beam, each carrying
// a carved token — bell, key, ledger. Pull them in the order their
// tides arrive, as marked on the ledger page.
import {roundRect} from './tide-clock.js';
import {CHAIN_TIDES,inHoistBand} from './ledger-twelve-tides.js';
export const CHAINS=[
  {id:'bell',  x:520},
  {id:'key',   x:640},
  {id:'ledger',x:760},
];
export function drawChainHoist(c,s){
  // hatch door in the arch
  const hg=c.createLinearGradient(405,52,875,392);
  hg.addColorStop(0,s.escaped?'#fff3cf':'#33454e');
  hg.addColorStop(.55,s.escaped?'#cfe8d8':'#24363f');
  hg.addColorStop(1,s.escaped?'#7fb8a4':'#1a2a33');
  c.fillStyle=hg; roundRect(c,405,52,470,340,56); c.fill();
  if(s.escaped){
    // sea light pours through the open hatch, ladder up into it
    c.save(); roundRect(c,405,52,470,340,56); c.clip();
    c.fillStyle='rgba(255,240,190,.55)';
    c.beginPath(); c.moveTo(560,52); c.lineTo(720,52);
    c.lineTo(900,392); c.lineTo(380,392); c.closePath(); c.fill();
    c.strokeStyle='#3a2d1a'; c.lineWidth=9;
    c.beginPath(); c.moveTo(612,392); c.lineTo(612,80);
    c.moveTo(668,392); c.lineTo(668,80); c.stroke();
    c.lineWidth=7;
    for(let ry=120;ry<380;ry+=44){ c.beginPath();
      c.moveTo(612,ry); c.lineTo(668,ry); c.stroke(); }
    // doors swung wide against the frame
    c.fillStyle='rgba(26,42,51,.92)';
    c.beginPath(); c.moveTo(405,52); c.lineTo(478,86);
    c.lineTo(478,358); c.lineTo(405,392); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(875,52); c.lineTo(802,86);
    c.lineTo(802,358); c.lineTo(875,392); c.closePath(); c.fill();
    c.restore();
  }
  // timber planks and iron bands: a door, not a panel
  c.save(); roundRect(c,405,52,470,340,56); c.clip();
  if(!s.escaped){
  c.strokeStyle='rgba(10,20,26,.55)'; c.lineWidth=5;
  for(let i=1;i<5;i++){ c.beginPath();
    c.moveTo(405+i*94,52); c.lineTo(405+i*94,392); c.stroke(); }
  c.fillStyle='rgba(24,17,10,.85)';
  c.fillRect(405,124,470,28); c.fillRect(405,322,470,28);
  c.fillStyle='#c9a227';
  for(let i=0;i<6;i++) for(const by of [138]){
    c.beginPath(); c.arc(452+i*76,by,6,0,Math.PI*2); c.fill(); }
  }
  c.restore();
  c.strokeStyle='#8a6d2f'; c.lineWidth=8; roundRect(c,405,52,470,340,56); c.stroke();

  CHAINS.forEach(ch=>{
    const done=(s.chainPulled||[]).includes(ch.id);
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
  // Rules beam under the hatch: the second text surface in the room.
  // Action-time and shortcuts are stated in the game, not the README.
  c.fillStyle='#2a2118'; roundRect(c,405,404,470,58,8); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=3; roundRect(c,405,404,470,58,8); c.stroke();
  c.fillStyle='#f4e3b2'; c.font='700 21px Georgia,serif'; c.textAlign='center';
  c.fillText('EVERY ACT COSTS A MINUTE',640,428);
  c.font='600 19px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText('Z X C sluice \u00B7 A S D chains \u00B7 H hint \u00B7 W wait \u00B7 L page',640,452);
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
