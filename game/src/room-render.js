// One room in a single frame: a stone lock-keeper's chamber with side
// walls and a plank floor, the great hatch as its subject. Text
// panels on the cover, honestly counted: the tide-table slab, the
// satchel lid, and the hatch inscription rail — three, no more.
// Everything else is a physical object carrying a
// short engraved inscription or a labelled button: hatch, chains,
// gate, gauge, clock. Water is drawn behind the objects and only its
// line crosses them, so no label is ever washed out.
import {drawTideClock,roundRect} from './tide-clock.js';
import {drawTideTable} from './clue-tide-table.js';
import {drawPressureDial} from './lock-pressure-dial.js';
import {drawKeypadGate} from './lock-keypad-gate.js';
import {drawChainHoist} from './lock-chain-hoist.js';
import {drawInventory} from './inventory-satchel.js';
import {drawWater,drawWaterline,drawDepthPillar,keyPos,oilPos} from './water-budget.js';
import {TIDES} from './ledger-twelve-tides.js';
import {grade as gradeOf} from './state-reducer.js';

export function drawRoom(c,s,t,muted=false){
  chamber(c,s);
  drawWater(c,s,t);          // behind every object: labels stay crisp
  drawTideTable(c,s);
  drawChainHoist(c,s);
  drawPressureDial(c,s);
  drawKeypadGate(c,s);
  drawTideClock(c,s);
  shelfAndGrate(c,s,t);
  drawWaterline(c,s,t);      // only the line crosses the room
  drawDepthPillar(c,s);
  floatingThings(c,s,t);
  drawInventory(c,s);
  actionButtons(c,s,muted);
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
  // stone columns framing the hatch, barrels and a crate on the
  // floor, pipes running into the sluice wall: a worked chamber
  c.fillStyle='#0f2c38';
  c.fillRect(344,40,30,580); c.fillRect(906,40,30,580);
  c.fillStyle='rgba(201,162,39,.35)';
  c.fillRect(344,40,30,10); c.fillRect(906,40,30,10);
  c.fillRect(344,610,30,10); c.fillRect(906,610,30,10);
  for(const bx of [52,116]){
    c.fillStyle='#3a2d1a'; roundRect(c,bx,556,54,72,10); c.fill();
    c.strokeStyle='#8a6d2f'; c.lineWidth=4;
    c.beginPath(); c.moveTo(bx,576); c.lineTo(bx+54,576);
    c.moveTo(bx,608); c.lineTo(bx+54,608); c.stroke();
  }
  c.strokeStyle='#24343c'; c.lineWidth=18;
  c.beginPath(); c.moveTo(374,120); c.lineTo(374,514); c.stroke();
  c.strokeStyle='rgba(201,162,39,.5)'; c.lineWidth=4;
  for(const py of [200,340,480]){ c.beginPath();
    c.moveTo(362,py); c.lineTo(386,py); c.stroke(); }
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
    const col=i<6?0:1, row=i%6, x=300+col*430, y=222+row*62;
    c.fillStyle='#2a2118'; c.textAlign='left'; c.font='700 34px Georgia,serif';
    c.fillText(`${i+1}.`,x,y);
    c.font='34px Georgia,serif'; c.fillText(tide.name,x+64,y);
    // the keeper's seal stamp beside the seventh tide, and only
    // there: which pressure the seal wants is read off the page's
    // own list, never spelled in a sentence
    if(i===6){
      c.strokeStyle='#7a1f1f'; c.lineWidth=4;
      c.beginPath(); c.arc(x+292,y-12,30,0,Math.PI*2); c.stroke();
      c.fillStyle='#7a1f1f'; c.font='700 36px Georgia,serif';
      c.textAlign='center'; c.fillText('\u2693',x+292,y-1);
      c.textAlign='left';
    }
  });
  // footer rebus, drawn not written: a cracked gauge, a clock with
  // an arrow to the nearest name, and the brass band. The keeper
  // reads the room from evidence, not from instructions.
  const fy=668;
  c.strokeStyle='#5a4632'; c.lineWidth=3; c.beginPath();
  c.moveTo(300,fy-34); c.lineTo(980,fy-34); c.stroke();
  // cracked gauge with needle low
  c.fillStyle='#e9dcbc'; c.beginPath(); c.arc(400,fy+18,34,0,Math.PI*2); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=4;
  c.beginPath(); c.arc(400,fy+18,34,0,Math.PI*2); c.stroke();
  c.strokeStyle='#a3271f'; c.lineWidth=5; c.beginPath();
  c.moveTo(400,fy+18); c.lineTo(378,fy+2); c.stroke();
  c.strokeStyle='rgba(40,60,70,.8)'; c.lineWidth=2; c.beginPath();
  c.moveTo(378,fy-8); c.lineTo(402,fy+12); c.lineTo(424,fy+2); c.stroke();
  // same red anchor as the stamp and the gauge plate: one mark, three homes
  c.strokeStyle='#7a1f1f'; c.lineWidth=3;
  c.beginPath(); c.arc(438,fy-16,17,0,Math.PI*2); c.stroke();
  c.fillStyle='#7a1f1f'; c.font='700 22px Georgia,serif'; c.textAlign='center';
  c.fillText('\u2693',438,fy-8); c.textAlign='left';
  // arrow gauge -> clock -> brass band
  c.strokeStyle='#5a4632'; c.lineWidth=4;
  for(const ax of [478,742]){
    c.beginPath(); c.moveTo(ax,fy+18); c.lineTo(ax+52,fy+18); c.stroke();
    c.beginPath(); c.moveTo(ax+52,fy+18); c.lineTo(ax+38,fy+8);
    c.moveTo(ax+52,fy+18); c.lineTo(ax+38,fy+28); c.stroke();
  }
  // clock with three name ticks, nearest ringed
  c.fillStyle='#f2e6c4'; c.beginPath(); c.arc(640,fy+18,36,0,Math.PI*2); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=4;
  c.beginPath(); c.arc(640,fy+18,36,0,Math.PI*2); c.stroke();
  c.strokeStyle='#2a2118'; c.lineWidth=4; c.beginPath();
  c.moveTo(640,fy+18); c.lineTo(640,fy-6);
  c.moveTo(640,fy+18); c.lineTo(658,fy+28); c.stroke();
  c.fillStyle='#7a1f1f';
  for(const a of [-.6,.7,2.2]){ c.beginPath();
    c.arc(640+Math.cos(a)*46,fy+18+Math.sin(a)*46,5,0,Math.PI*2); c.fill(); }
  c.strokeStyle='#7a1f1f'; c.lineWidth=3; c.beginPath();
  c.arc(640+Math.cos(-.6)*46,fy+18+Math.sin(-.6)*46,11,0,Math.PI*2); c.stroke();
  // brass band pillar
  c.fillStyle='#2a2118'; c.fillRect(838,fy-22,26,80);
  c.fillStyle='#c9a227'; c.fillRect(838,fy+2,26,34);
  c.fillStyle='#57e6a9'; c.fillRect(838,fy+12,26,14);
  c.textAlign='left';
}
function drawDebrief(c,s){
  if(!s.escaped){ c.fillStyle='rgba(4,16,22,.72)'; c.fillRect(0,0,1280,800); }
  // a band under the hatch: the open ladder above it stays visible
  c.fillStyle='#10262f'; roundRect(c,320,596,640,184,20); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5; roundRect(c,320,596,640,184,20); c.stroke();
  c.textAlign='center'; c.fillStyle='#f4e3b2'; c.font='700 44px Georgia,serif';
  c.fillText(s.escaped?'YOU ESCAPED':'THE TIDE TOOK YOU',640,652);
  c.font='700 84px Georgia,serif'; c.fillStyle='#57e6a9';
  c.fillText(s.escaped?gradeOf(s):'\u2715',430,750);
  c.fillStyle='#f7f0d8'; c.font='26px Georgia,serif'; c.textAlign='left';
  c.fillText(s.escaped
    ?`${s.minutes} minutes to spare`
    :s.minutes<=0?'out of minutes':`water at ${s.water}`,510,684);
  c.fillText(`${s.actions} actions \u00B7 ${s.hints} hints`,510,714);
  c.fillStyle='#2a2118'; roundRect(c,RESTART_BTN.x,RESTART_BTN.y,RESTART_BTN.w,RESTART_BTN.h,12); c.fill();
  c.strokeStyle='#f2c14e'; c.lineWidth=4;
  roundRect(c,RESTART_BTN.x,RESTART_BTN.y,RESTART_BTN.w,RESTART_BTN.h,12); c.stroke();
  c.fillStyle='#f7f0d8'; c.font='700 24px Georgia,serif'; c.textAlign='center';
  c.fillText('\u21BB KEEP AGAIN',RESTART_BTN.x+RESTART_BTN.w/2,RESTART_BTN.y+34);
  c.textAlign='left';
}

// A swinging keeper's lamp over the hatch: the centre focus breathes.
// Still mode passes t=0 through drawRoom callers, keeping shots exact.
export const RESTART_BTN={x:510,y:716,w:250,h:50};
export const HINT_BTN={x:24,y:700,w:168,h:62},
  WAIT_BTN={x:1088,y:700,w:168,h:62},
  MUTE_BTN={x:24,y:632,w:168,h:56};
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
// Hint, wait and sound are big labelled brass buttons: glyph plus
// word, readable at thumbnail size, no hidden keys.
function actionButtons(c,s,muted){
  const btns=[[HINT_BTN,'? HINT'],[WAIT_BTN,'\u231B WAIT'],[MUTE_BTN,muted?'\u2715 MUTED':'\u266A SOUND']];
  for(const [b,label] of btns){
    c.fillStyle='#2a2118'; roundRect(c,b.x,b.y,b.w,b.h,14); c.fill();
    c.strokeStyle='#f2c14e'; c.lineWidth=4;
    roundRect(c,b.x,b.y,b.w,b.h,14); c.stroke();
    c.fillStyle='#f7f0d8'; c.font='700 28px Georgia,serif';
    c.textAlign='center'; c.fillText(label,b.x+b.w/2,b.y+b.h/2+10);
  }
  c.textAlign='left';
}
