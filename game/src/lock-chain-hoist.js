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
  const hg=c.createLinearGradient(430,54,850,354);
  hg.addColorStop(0,s.escaped?'#4a6b50':'#33454e');
  hg.addColorStop(1,s.escaped?'#2c4a34':'#1a2a33');
  c.fillStyle=hg; roundRect(c,430,54,420,300,52); c.fill();
  // timber planks and iron bands: a door, not a panel
  c.save(); roundRect(c,430,54,420,300,52); c.clip();
  c.strokeStyle='rgba(10,20,26,.55)'; c.lineWidth=5;
  for(let i=1;i<5;i++){ c.beginPath();
    c.moveTo(430+i*84,54); c.lineTo(430+i*84,354); c.stroke(); }
  c.fillStyle='rgba(24,17,10,.85)';
  c.fillRect(430,120,420,26); c.fillRect(430,292,420,26);
  c.fillStyle='#c9a227';
  for(let i=0;i<6;i++) for(const by of [133,305]){
    c.beginPath(); c.arc(472+i*68,by,6,0,Math.PI*2); c.fill(); }
  c.restore();
  c.strokeStyle='#8a6d2f'; c.lineWidth=8; roundRect(c,430,54,420,300,52); c.stroke();
  if(s.escaped){ c.fillStyle='#f4e3b2'; c.font='700 30px Georgia,serif';
    c.textAlign='center'; c.fillText('HATCH OPEN',640,104); }
  CHAINS.forEach(ch=>{
    const done=CHAIN_ORDER.indexOf(ch.id)<s.chainStep;
    c.strokeStyle=done?'#57e6a9':'#c8d8da'; c.lineWidth=4;
    for(let ly=96;ly<236;ly+=22){
      c.beginPath(); c.ellipse(ch.x,ly,8,12,0,0,Math.PI*2); c.stroke(); }
    drawToken(c,ch.id,ch.x,272,done);
    // evidence engraved on the token itself: a tide name to match
    // against the ledger page's list, in arrival order
    c.fillStyle=done?'#57e6a9':'#e8d9a8'; c.font='700 18px Georgia,serif';
    c.textAlign='center';
    const words=CHAIN_TIDES[ch.id].toUpperCase().split(' ');
    c.fillText(words[0],ch.x,326); c.fillText(words[1],ch.x,348);
  });
  c.font='700 20px Georgia,serif';
  c.fillStyle=s.oiled?'#57e6a9':'#ff9d7a';
  c.fillText(s.oiled?'chain oiled':'chain jammed dry',640,386);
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
    if(mx>ch.x-56&&mx<ch.x+56&&my>220&&my<345) return ch.id;
  return null;
}
