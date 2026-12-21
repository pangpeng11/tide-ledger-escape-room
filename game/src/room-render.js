// One room in a single frame: a stone lock-keeper's chamber with side
// walls and a plank floor. Three text surfaces, honestly counted:
// tide table carving, rules beam, satchel lid. Everything else is a
// physical object with engravings: hatch, chains, gate, gauge, clock.
import {drawTideClock,roundRect} from './tide-clock.js';
import {drawTideTable} from './clue-tide-table.js';
import {drawPressureDial} from './lock-pressure-dial.js';
import {drawKeypadGate} from './lock-keypad-gate.js';
import {drawChainHoist} from './lock-chain-hoist.js';
import {drawInventory} from './inventory-satchel.js';
import {drawWater,drawDepthPillar,keyPos,oilPos} from './water-budget.js';
import {TIDES} from './ledger-twelve-tides.js';
import {grade as gradeOf} from './state-reducer.js';

export function drawRoom(c,s,t){
  chamber(c,s);
  drawTideTable(c,s);
  drawChainHoist(c,s);
  drawPressureDial(c,s);
  drawKeypadGate(c,s);
  drawTideClock(c,s);
  shelfAndGrate(c,s,t);
  drawWater(c,s,t);
  drawDepthPillar(c,s);
  floatingThings(c,s,t);
  drawInventory(c,s);
  hintWaitDiscs(c,s);
  if(s.focus==='ledger'&&s.inv.page) drawLedger(c,s);
  if(s.escaped||s.drowned) drawDebrief(c,s);
}
function chamber(c,s){
  // back wall
  const g=c.createLinearGradient(0,0,0,800);
  g.addColorStop(0,'#1a3a46'); g.addColorStop(.62,'#123a44'); g.addColorStop(1,'#0a2029');
  c.fillStyle=g; c.fillRect(120,40,1040,580);
  c.strokeStyle='rgba(160,210,205,.07)'; c.lineWidth=2;
  for(let y=96;y<620;y+=58){ c.beginPath(); c.moveTo(120,y); c.lineTo(1160,y); c.stroke(); }
  for(let row=0;row<10;row++) for(let x=120+(row%2)*70;x<1160;x+=140){
    c.beginPath(); c.moveTo(x,row*58+96); c.lineTo(x,row*58+154); c.stroke();
  }
  // side walls in perspective: the chamber has depth, not a backdrop
  c.fillStyle='#0d2833';
  c.beginPath(); c.moveTo(0,0); c.lineTo(120,40); c.lineTo(120,620);
  c.lineTo(0,800); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(1280,0); c.lineTo(1160,40); c.lineTo(1160,620);
  c.lineTo(1280,800); c.closePath(); c.fill();
  c.strokeStyle='rgba(160,210,205,.12)';
  for(let i=1;i<5;i++){ const y=i*150;
    c.beginPath(); c.moveTo(0,y); c.lineTo(120,40+i*116); c.stroke();
    c.beginPath(); c.moveTo(1280,y); c.lineTo(1160,40+i*116); c.stroke(); }
  // ceiling beams converging
  c.strokeStyle='rgba(24,17,10,.9)'; c.lineWidth=16;
  for(const bx of [240,640,1040]){ c.beginPath();
    c.moveTo(bx,40); c.lineTo(bx+(bx-640)*.35,0); c.stroke(); }
  // floor: planks converging to the back wall, wet sheen
  const fg=c.createLinearGradient(0,620,0,800);
  fg.addColorStop(0,'#10262f'); fg.addColorStop(1,'#050f14');
  c.fillStyle=fg; c.beginPath();
  c.moveTo(120,620); c.lineTo(1160,620); c.lineTo(1280,800);
  c.lineTo(0,800); c.closePath(); c.fill();
  c.strokeStyle='rgba(160,210,205,.16)'; c.lineWidth=3;
  for(let i=0;i<=8;i++){ const bx=120+i*130;
    c.beginPath(); c.moveTo(bx,620); c.lineTo(bx+(bx-640)*.28,800); c.stroke(); }
  for(const fy of [652,692,740]){ c.beginPath();
    c.moveTo(120-(fy-620)*.66,fy); c.lineTo(1160+(fy-620)*.66,fy); c.stroke(); }
  if(s.escaped){ // hatch light spills across the floor
    c.fillStyle='rgba(255,240,190,.20)'; c.beginPath();
    c.moveTo(500,620); c.lineTo(780,620); c.lineTo(980,800);
    c.lineTo(300,800); c.closePath(); c.fill();
  }
  // great arch over the hatch
  c.strokeStyle='rgba(201,162,39,.5)'; c.lineWidth=10;
  c.beginPath(); c.arc(640,316,268,Math.PI,0); c.stroke();
  const hg=c.createRadialGradient(640,180,30,640,180,360);
  hg.addColorStop(0,s.escaped?'rgba(255,230,160,.65)':'rgba(120,200,205,.18)');
  hg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=hg; c.fillRect(280,0,720,540);
  lampAndDrips(c,s);
}
function shelfAndGrate(c,s,t){
  // low shelf left of the satchel (oil), floor grate under the depth
  // pillar (key) — neither hides behind the satchel or the chains
  c.fillStyle='#3a2d1a'; c.fillRect(176,640,172,14);
  c.fillRect(190,654,14,40); c.fillRect(320,654,14,40);
  c.strokeStyle='#9db8ba'; c.lineWidth=5;
  for(let i=0;i<6;i++){ c.beginPath();
    c.moveTo(802+i*24,566); c.lineTo(802+i*24,652); c.stroke(); }
  c.strokeStyle='#5a7a80'; c.lineWidth=4;
  c.strokeRect(790,560,144,98);
}
function floatingThings(c,s,t){
  // Hidden until conditions reveal them: the oil can shows only once
  // the shelf emerges, the key only once high water stirs the grate.
  if(!s.inv.oil&&s.water<=25){
    const p=oilPos(s,t);
    c.fillStyle='#e8a33c'; roundRect(c,p.x-22,p.y-20,44,42,6); c.fill();
    c.fillRect(p.x-7,p.y-30,14,11);
    c.fillStyle='rgba(42,33,24,.85)'; c.fillRect(p.x-22,p.y-2,44,7);
  }
  if(!s.inv.key&&s.water>=55){
    const p=keyPos(s,t);
    c.strokeStyle='#f2c14e'; c.lineWidth=8;
    c.beginPath(); c.arc(p.x-16,p.y-12,18,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(p.x-2,p.y); c.lineTo(p.x+34,p.y+30);
    c.moveTo(p.x+20,p.y+18); c.lineTo(p.x+38,p.y+10); c.stroke();
  }
}
// The earned page: twelve tides in arrival order, no chain marks.
// Matching the engraved tide names to this list is the player's work.
function drawLedger(c,s){
  c.fillStyle='rgba(4,16,22,.86)'; c.fillRect(0,0,1280,800);
  c.fillStyle='#f2e6c4'; roundRect(c,190,44,900,712,18); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=5; roundRect(c,190,44,900,712,18); c.stroke();
  c.fillStyle='#2a2118'; c.font='700 46px Georgia,serif'; c.textAlign='center';
  c.fillText('THE KEEPER\u2019S PAGE',640,116);
  c.font='700 25px Georgia,serif'; c.fillStyle='#5a4632';
  c.fillText('the twelve tides, in the order they arrive',640,156);
  TIDES.forEach((tide,i)=>{
    const col=i<6?0:1, row=i%6, x=300+col*430, y=232+row*68;
    c.fillStyle='#2a2118'; c.textAlign='left'; c.font='700 34px Georgia,serif';
    c.fillText(`${i+1}.`,x,y);
    c.font='34px Georgia,serif'; c.fillText(tide.name,x+64,y);
  });
  c.fillStyle='#7a1f1f'; c.font='italic 700 30px Georgia,serif'; c.textAlign='center';
  c.fillText('The seal holds at seven true. The glass lies.',640,662);
  c.fillStyle='#2a2118'; c.font='italic 700 28px Georgia,serif';
  c.fillText('Chains: nearest named tide first, water in the brass band.',640,706);
  c.textAlign='left';
}
function drawDebrief(c,s){
  if(!s.escaped){ c.fillStyle='rgba(4,16,22,.72)'; c.fillRect(0,0,1280,800); }
  c.fillStyle='#10262f'; roundRect(c,290,512,700,224,20); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5; roundRect(c,290,512,700,224,20); c.stroke();
  c.textAlign='center'; c.fillStyle='#f4e3b2'; c.font='700 44px Georgia,serif';
  c.fillText(s.escaped?'YOU ESCAPED':'THE TIDE TOOK YOU',640,578);
  c.font='700 84px Georgia,serif'; c.fillStyle='#57e6a9';
  c.fillText(s.escaped?gradeOf(s):'\u2715',430,682);
  c.fillStyle='#f7f0d8'; c.font='26px Georgia,serif'; c.textAlign='left';
  c.fillText(s.escaped
    ?`${s.minutes} minutes to spare`
    :s.minutes<=0?'out of minutes':`water at ${s.water}`,510,634);
  c.fillText(`${s.actions} actions \u00B7 ${s.hints} hints`,510,670);
  c.font='22px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText('press R to keep the chamber again',510,704);
  c.textAlign='left';
}

// A swinging keeper's lamp over the hatch: the centre focus breathes.
// Still mode passes t=0 through drawRoom callers, keeping shots exact.
export const HINT_DISC={x:96,y:720,r:34}, WAIT_DISC={x:1184,y:720,r:34},
  MUTE_DISC={x:1184,y:636,r:30};
function lampAndDrips(c,s){
  const sway=Math.sin((s.actions||0)*.7)*10;
  const lx=640+sway, ly=92;
  const cone=c.createLinearGradient(lx,ly,640,560);
  cone.addColorStop(0,'rgba(255,214,130,.34)');
  cone.addColorStop(1,'rgba(255,214,130,0)');
  c.fillStyle=cone; c.beginPath();
  c.moveTo(lx,ly); c.lineTo(430,560); c.lineTo(850,560); c.closePath(); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=4;
  c.beginPath(); c.moveTo(640,0); c.lineTo(lx,ly-16); c.stroke();
  c.fillStyle='#f2c14e'; c.beginPath(); c.arc(lx,ly,15,0,Math.PI*2); c.fill();
  c.fillStyle='#fff3cf'; c.beginPath(); c.arc(lx,ly,7,0,Math.PI*2); c.fill();
  c.fillStyle='rgba(180,235,240,.75)';
  for(let i=0;i<7;i++){ const dx=452+i*62, dy=120+((s.actions*37+i*83)%300);
    c.beginPath(); c.arc(dx,dy,2.6,0,Math.PI*2); c.fill(); }
}
// Hint and wait are brass discs on the floor, labelled on screen and
// clickable — no hidden keys.
function hintWaitDiscs(c,s){
  // brass discs with glyphs only; the rules beam names H, W and M
  for(const [d,glyph] of [[HINT_DISC,'?'],[MUTE_DISC,'\u266A'],[WAIT_DISC,'\u231B']]){
    c.fillStyle='#2a2118'; c.beginPath(); c.arc(d.x,d.y,d.r,0,Math.PI*2); c.fill();
    c.strokeStyle='#c9a227'; c.lineWidth=3;
    c.beginPath(); c.arc(d.x,d.y,d.r,0,Math.PI*2); c.stroke();
    c.fillStyle='#f4e3b2'; c.font='700 30px Georgia,serif'; c.textAlign='center';
    c.fillText(glyph,d.x,d.y+11);
  }
  c.textAlign='left';
}
