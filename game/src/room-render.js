// One room in a single frame: a stone lock-keeper's chamber. Three text
// panels at most — tide table, message plaque, satchel. Everything else
// is a physical object: hatch, chains, gate, sluice gauge, shelf, grate.
import {drawTideClock,roundRect} from './tide-clock.js';
import {drawTideTable} from './clue-tide-table.js';
import {drawPressureDial} from './lock-pressure-dial.js';
import {drawKeypadGate} from './lock-keypad-gate.js';
import {drawChainHoist} from './lock-chain-hoist.js';
import {drawInventory} from './inventory-satchel.js';
import {drawWater,keyPos,oilPos} from './water-budget.js';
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
  floatingThings(c,s,t);
  drawInventory(c,s);
  hintWaitDiscs(c,s);
  if(s.focus==='ledger'&&s.inv.page) drawLedger(c,s);
  if(s.escaped||s.drowned) drawDebrief(c,s);
}
function chamber(c,s){
  const g=c.createLinearGradient(0,0,0,800);
  g.addColorStop(0,'#16323e'); g.addColorStop(.62,'#123a44'); g.addColorStop(1,'#07151c');
  c.fillStyle=g; c.fillRect(0,0,1280,800);
  // stone courses, irregular
  c.strokeStyle='rgba(160,210,205,.06)'; c.lineWidth=2;
  for(let y=56;y<720;y+=58){ c.beginPath(); c.moveTo(0,y); c.lineTo(1280,y); c.stroke(); }
  for(let row=0;row<12;row++) for(let x=(row%2)*70;x<1280;x+=140){
    c.beginPath(); c.moveTo(x,row*58+56); c.lineTo(x,row*58+114); c.stroke();
  }
  // great arch over the hatch
  c.strokeStyle='rgba(201,162,39,.5)'; c.lineWidth=10;
  c.beginPath(); c.arc(640,316,268,Math.PI,0); c.stroke();
  const hg=c.createRadialGradient(640,180,30,640,180,360);
  hg.addColorStop(0,s.escaped?'rgba(255,230,160,.6)':'rgba(120,200,205,.18)');
  hg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=hg; c.fillRect(280,0,720,540);
  // title carved on the beam
  c.fillStyle='#f7f0d8'; c.font='700 36px Georgia,serif'; c.textAlign='center';
  c.fillText('THE TIDE LEDGER',640,40);
  c.textAlign='left';
  lampAndDrips(c,s);
  // floor
  c.fillStyle='rgba(6,18,24,.85)'; c.fillRect(0,692,1280,108);
  c.strokeStyle='rgba(160,210,205,.18)';
  for(let x=0;x<=1280;x+=160){ c.beginPath(); c.moveTo(x,692); c.lineTo(x-60,800); c.stroke(); }
}
function shelfAndGrate(c,s,t){
  // low shelf (oil) and floor grate (key)
  c.fillStyle='#3a2d1a'; c.fillRect(392,640,176,14);
  c.fillRect(404,654,14,40); c.fillRect(542,654,14,40);
  c.strokeStyle='#9db8ba'; c.lineWidth=5;
  for(let i=0;i<7;i++){ c.beginPath();
    c.moveTo(648+i*24,566); c.lineTo(648+i*24,652); c.stroke(); }
  c.strokeStyle='#5a7a80'; c.lineWidth=4;
  c.strokeRect(636,560,168,98);
}
function floatingThings(c,s,t){
  // Hidden until conditions reveal them: the oil can shows only once
  // the shelf emerges, the key only once high water stirs the grate.
  if(!s.inv.oil&&s.water<=25){
    const p=oilPos(s,t);
    c.fillStyle='#e8b93c'; roundRect(c,p.x-22,p.y-20,44,42,6); c.fill();
    c.fillStyle='#2a2118'; c.font='700 16px Georgia,serif'; c.textAlign='center';
    c.fillText('OIL',p.x,p.y+6); c.textAlign='left';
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
  c.fillStyle='#7a1f1f'; c.font='italic 700 32px Georgia,serif'; c.textAlign='center';
  c.fillText('\u201CThe seal holds at seven. The glass lies.\u201D',640,694);
  c.textAlign='left';
}
function drawDebrief(c,s){
  c.fillStyle='rgba(4,16,22,.72)'; c.fillRect(0,0,1280,800);
  c.fillStyle='#10262f'; roundRect(c,340,170,600,460,20); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5; roundRect(c,340,170,600,460,20); c.stroke();
  c.textAlign='center'; c.fillStyle='#f4e3b2'; c.font='700 52px Georgia,serif';
  c.fillText(s.escaped?'YOU ESCAPED':'THE TIDE TOOK YOU',640,262);
  c.font='700 120px Georgia,serif'; c.fillStyle='#57e6a9';
  c.fillText(s.escaped?gradeOf(s):'\u2715',640,402);
  c.fillStyle='#f7f0d8'; c.font='26px Georgia,serif';
  c.fillText(s.escaped
    ?`${s.minutes} minutes to spare \u00B7 ${s.actions} actions \u00B7 ${s.hints} hints`
    :s.minutes<=0?`out of minutes \u00B7 ${s.actions} actions \u00B7 ${s.hints} hints`
    :`water at ${s.water} \u00B7 ${s.minutes} minutes left \u00B7 ${s.actions} actions`,640,478);
  c.fillText('press R to keep the chamber again',640,530);
  c.textAlign='left';
}

// A swinging keeper's lamp over the hatch: the centre focus breathes.
// Still mode passes t=0 through drawRoom callers, keeping shots exact.
export const HINT_DISC={x:96,y:748,r:34}, WAIT_DISC={x:1184,y:748,r:34},
  MUTE_DISC={x:1096,y:748,r:34};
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
  for(const [d,label] of [[HINT_DISC,'H HINT'],[MUTE_DISC,'M MUTE'],[WAIT_DISC,'W WAIT']]){
    c.fillStyle='#2a2118'; c.beginPath(); c.arc(d.x,d.y,d.r,0,Math.PI*2); c.fill();
    c.strokeStyle='#c9a227'; c.lineWidth=3;
    c.beginPath(); c.arc(d.x,d.y,d.r,0,Math.PI*2); c.stroke();
    c.fillStyle='#f4e3b2'; c.font='700 15px Georgia,serif'; c.textAlign='center';
    c.fillText(label,d.x,d.y+6);
  }
  c.textAlign='left';
}
