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
export const HATCH={x:380,y:34,w:520,h:478};
export function drawChainHoist(c,s){
  const {x,y,w,h}=HATCH;
  // The hatch is the room's subject: a great arched timber door in a
  // stone arch, chains hanging on its face, nothing covering it.
  c.strokeStyle='#5a4632'; c.lineWidth=22;
  c.beginPath(); c.arc(640,y+150,272,Math.PI,0); c.stroke();
  c.strokeStyle='rgba(201,162,39,.75)'; c.lineWidth=5;
  c.beginPath(); c.arc(640,y+150,286,Math.PI,0); c.stroke();
  const hg=c.createLinearGradient(x,y,x+w,y+h);
  hg.addColorStop(0,s.escaped?'#fff3cf':'#3a4f5a');
  hg.addColorStop(.55,s.escaped?'#cfe8d8':'#263a44');
  hg.addColorStop(1,s.escaped?'#7fb8a4':'#182830');
  c.fillStyle=hg; roundRect(c,x,y,w,h,64); c.fill();
  c.save(); roundRect(c,x,y,w,h,64); c.clip();
  if(s.escaped){
    // sea light pours through the open hatch; the ladder stands in
    // the middle of it, wide and unhidden, chains gone slack above
    c.fillStyle='rgba(255,240,190,.6)';
    c.beginPath(); c.moveTo(545,y); c.lineTo(735,y);
    c.lineTo(930,y+h); c.lineTo(350,y+h); c.closePath(); c.fill();
    c.fillStyle='rgba(26,42,51,.94)';
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+86,y+44);
    c.lineTo(x+86,y+h-44); c.lineTo(x,y+h); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x+w,y); c.lineTo(x+w-86,y+44);
    c.lineTo(x+w-86,y+h-44); c.lineTo(x+w,y+h); c.closePath(); c.fill();
    c.strokeStyle='#2a2118'; c.lineWidth=13;
    c.beginPath(); c.moveTo(598,y+h); c.lineTo(598,y+56);
    c.moveTo(682,y+h); c.lineTo(682,y+56); c.stroke();
    c.lineWidth=10;
    for(let ry=y+104;ry<y+h-16;ry+=46){ c.beginPath();
      c.moveTo(598,ry); c.lineTo(682,ry); c.stroke(); }
  }else{
    // timber planks, iron bands, hinges and rivets: a door, not a panel
    c.strokeStyle='rgba(10,20,26,.6)'; c.lineWidth=5;
    for(let i=1;i<6;i++){ c.beginPath();
      c.moveTo(x+i*(w/6),y); c.lineTo(x+i*(w/6),y+h); c.stroke(); }
    c.fillStyle='rgba(24,17,10,.88)';
    c.fillRect(x,y+104,w,30); c.fillRect(x,y+h-118,w,30);
    c.fillStyle='#c9a227';
    for(let i=0;i<7;i++) for(const by of [y+119,y+h-103]){
      c.beginPath(); c.arc(x+44+i*72,by,6,0,Math.PI*2); c.fill(); }
    c.fillStyle='#101d24';
    for(const hy of [y+150,y+h-190]){
      c.fillRect(x+6,hy,64,22); c.fillRect(x+w-70,hy,64,22); }
    // porthole of grey sea light high in the door
    const pg=c.createRadialGradient(640,y+72,6,640,y+72,44);
    pg.addColorStop(0,'rgba(220,245,240,.9)');
    pg.addColorStop(1,'rgba(120,180,190,.25)');
    c.fillStyle=pg; c.beginPath(); c.arc(640,y+72,34,0,Math.PI*2); c.fill();
    c.strokeStyle='#8a6d2f'; c.lineWidth=7;
    c.beginPath(); c.arc(640,y+72,34,0,Math.PI*2); c.stroke();
  }
  c.restore();
  c.strokeStyle='#8a6d2f'; c.lineWidth=9; roundRect(c,x,y,w,h,64); c.stroke();

  if(!s.escaped) CHAINS.forEach(ch=>{
    const done=(s.chainPulled||[]).includes(ch.id);
    c.strokeStyle=done?'#57e6a9':'#c8d8da'; c.lineWidth=4;
    for(let ly=y+128;ly<y+272;ly+=22){
      c.beginPath(); c.ellipse(ch.x,ly,8,12,0,0,Math.PI*2); c.stroke(); }
    drawToken(c,ch.id,ch.x,y+306,done);
    // evidence engraved on the token itself: a tide name to match
    // against the ledger page's list, in arrival order
    c.fillStyle=done?'#57e6a9':'#e8d9a8'; c.font='700 26px Georgia,serif';
    c.textAlign='center';
    const words=CHAIN_TIDES[ch.id].toUpperCase().split(' ');
    c.fillText(words[0],ch.x,y+366); c.fillText(words[1],ch.x,y+397);
  });
  // progress medallions on the arch: gate, seal, hoist — big filled
  // discs as each lock falls, hollow while it still holds
  const locks=[s.gateOpen,s.sealSolved,s.escaped];
  locks.forEach((done,i)=>{
    const mx=560+i*80, my=y+24;
    c.fillStyle=done?'#57e6a9':'#182830';
    c.beginPath(); c.arc(mx,my,23,0,Math.PI*2); c.fill();
    c.strokeStyle='#f2c14e'; c.lineWidth=4;
    c.beginPath(); c.arc(mx,my,23,0,Math.PI*2); c.stroke();
    c.fillStyle=done?'#10262f':'#e8d9a8';
    c.font='700 24px Georgia,serif'; c.textAlign='center';
    c.fillText(done?'\u2713':String(i+1),mx,my+9);
  });
  if(!s.escaped){
    // inscription carved in the hatch's bottom rail, carrying the
    // clock glyph: it points at the tide clock and the brass band,
    // and states the operation without naming any order
    c.strokeStyle='#e8d9a8'; c.lineWidth=3;
    c.beginPath(); c.arc(478,y+h-42,15,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(478,y+h-42); c.lineTo(478,y+h-53);
    c.moveTo(478,y+h-42); c.lineTo(487,y+h-37); c.stroke();
    c.fillStyle='#e8d9a8'; c.font='700 25px Georgia,serif'; c.textAlign='center';
    c.fillText('NEXT NAME COMING',648,y+h-33);
    // wrap arrow: the order wraps round past the last tide
    c.strokeStyle='#e8d9a8'; c.lineWidth=4;
    c.beginPath(); c.arc(806,y+h-42,13,-.4,4.4); c.stroke();
    c.fillStyle='#e8d9a8'; c.beginPath();
    c.moveTo(819,y+h-48); c.lineTo(806,y+h-58); c.lineTo(804,y+h-42);
    c.closePath(); c.fill();
    c.fillStyle='#c9a227'; c.fillRect(836,y+h-58,14,34);
    c.fillStyle='#57e6a9'; c.fillRect(836,y+h-46,14,12);
  }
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
    if(mx>ch.x-58&&mx<ch.x+58&&my>250&&my<450) return ch.id;
  return null;
}
