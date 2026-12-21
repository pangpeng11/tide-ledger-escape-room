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
import {TIDES,CHAIN_MARKS} from './ledger-twelve-tides.js';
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
  messagePlaque(c,s);
  if(s.focus==='ledger'&&s.inv.page) drawLedger(c,s);
  if(s.escaped||s.drowned) drawDebrief(c,s);
}
function chamber(c,s){
  const g=c.createLinearGradient(0,0,0,800);
  g.addColorStop(0,'#16323e'); g.addColorStop(.62,'#123a44'); g.addColorStop(1,'#07151c');
  c.fillStyle=g; c.fillRect(0,0,1280,800);
  // stone courses, irregular
  c.strokeStyle='rgba(160,210,205,.10)'; c.lineWidth=2;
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
  c.fillText('THE TIDE LEDGER',640,44);
  c.font='19px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText('drain for the oil · flood for the key · read the room',640,382);
  c.textAlign='left';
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
  if(!s.inv.oil){
    const p=oilPos(s,t);
    c.fillStyle='#e8b93c'; roundRect(c,p.x-22,p.y-20,44,42,6); c.fill();
    c.fillStyle='#2a2118'; c.font='700 16px Georgia,serif'; c.textAlign='center';
    c.fillText('OIL',p.x,p.y+6); c.textAlign='left';
  }
  if(!s.inv.key){
    const p=keyPos(s,t);
    c.strokeStyle='#f2c14e'; c.lineWidth=8;
    c.beginPath(); c.arc(p.x-16,p.y-12,18,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(p.x-2,p.y); c.lineTo(p.x+34,p.y+30);
    c.moveTo(p.x+20,p.y+18); c.lineTo(p.x+38,p.y+10); c.stroke();
  }
}
function messagePlaque(c,s){
  c.fillStyle='rgba(6,24,32,.9)'; roundRect(c,330,638,620,50,12); c.fill();
  c.strokeStyle='#3d5a60'; c.lineWidth=2; roundRect(c,330,638,620,50,12); c.stroke();
  c.fillStyle='#f7f0d8'; c.textAlign='center';
  let size=24; c.font=`600 ${size}px Georgia,serif`;
  while(c.measureText(s.msg).width>584&&size>15){
    size-=1; c.font=`600 ${size}px Georgia,serif`;
  }
  c.fillText(s.msg,640,638+32); c.textAlign='left';
}
// The earned page: twelve tides, three chain marks beside their tides,
// and the keeper's note about the needle. The order is the player's work.
function drawLedger(c,s){
  c.fillStyle='rgba(4,16,22,.8)'; c.fillRect(0,0,1280,800);
  c.fillStyle='#f2e6c4'; roundRect(c,320,56,640,688,18); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=5; roundRect(c,320,56,640,688,18); c.stroke();
  c.fillStyle='#2a2118'; c.font='700 38px Georgia,serif'; c.textAlign='center';
  c.fillText('THE KEEPER\u2019S PAGE',640,118);
  c.font='23px Georgia,serif';
  const marks={}; for(const [id,idx] of Object.entries(CHAIN_MARKS)) marks[idx]=id;
  TIDES.forEach((tide,i)=>{
    const y=168+i*40;
    c.fillStyle='#2a2118'; c.textAlign='left';
    c.fillText(`${i+1}.  ${tide.name}`,420,y);
    if(marks[i]){
      c.fillStyle='#7a1f1f'; c.font='700 24px Georgia,serif'; c.textAlign='right';
      c.fillText('\u2693 '+marks[i].toUpperCase(),860,y);
      c.font='23px Georgia,serif';
    }
  });
  c.fillStyle='#7a1f1f'; c.font='italic 700 26px Georgia,serif'; c.textAlign='center';
  c.fillText('\u201CThe seal sang when the needle kissed five.\u201D',640,690);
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
  c.fillText(`${s.minutes} minutes to spare \u00B7 ${s.actions} actions \u00B7 ${s.hints} hints`,640,478);
  c.fillText('press R to keep the chamber again',640,530);
  c.textAlign='left';
}
