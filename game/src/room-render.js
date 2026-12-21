// One room in a single frame: stone chamber, three locks, clue, inventory.
import {drawTideClock,roundRect} from './tide-clock.js';
import {drawTideTable} from './clue-tide-table.js';
import {drawPressureDial} from './lock-pressure-dial.js';
import {drawKeypadGate} from './lock-keypad-gate.js';
import {drawChainHoist} from './lock-chain-hoist.js';
import {drawInventory} from './inventory-satchel.js';
import {drawWater} from './water-budget.js';
import {TIDES} from './ledger-twelve-tides.js';
import {grade as gradeOf} from './state-reducer.js';
export function drawRoom(c,s,t){
  const g=c.createLinearGradient(0,0,0,800);
  g.addColorStop(0,'#0d2b36'); g.addColorStop(.6,'#123a44'); g.addColorStop(1,'#07151c');
  c.fillStyle=g; c.fillRect(0,0,1280,800);
  // stone courses
  c.strokeStyle='rgba(160,210,205,.10)'; c.lineWidth=2;
  for(let y=60;y<800;y+=64){ c.beginPath(); c.moveTo(0,y); c.lineTo(1280,y); c.stroke(); }
  for(let x=40;x<1280;x+=128){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,800); c.stroke(); }
  // arched hatch glow behind hoist
  const hg=c.createRadialGradient(640,150,40,640,150,340);
  hg.addColorStop(0,s.escaped?'rgba(255,230,160,.55)':'rgba(120,200,205,.20)'); hg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=hg; c.fillRect(300,0,680,500);
  c.fillStyle='#f7f0d8'; c.font='700 34px Georgia,serif'; c.textAlign='center';
  c.fillText('THE TIDE LEDGER',640,368);
  c.font='20px Georgia,serif'; c.fillStyle='#9fd8d2';
   c.textAlign='left';
  drawWater(c,s,t);
  drawTideTable(c,s); drawTideClock(c,s); drawChainHoist(c,s);
  drawPressureDial(c,s); drawKeypadGate(c,s);
  // shelf + grate props
  c.fillStyle='#3a2d1a'; c.fillRect(392,648,180,14);
  c.globalAlpha=s.inv.oil?.25:1; c.fillStyle='#e8b93c'; roundRect(c,458,606,44,42,6); c.fill(); c.fillStyle='#2a2118'; c.font='700 17px Georgia,serif'; c.fillText('OIL',466,632); c.globalAlpha=1;
  c.fillStyle='#f7f0d8'; c.font='700 18px Georgia,serif'; 
  c.strokeStyle='#9db8ba'; c.lineWidth=4;
  for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(640+i*26,560); c.lineTo(640+i*26,640); c.stroke(); }
  c.globalAlpha=s.inv.key?.25:1; c.strokeStyle='#f2c14e'; c.lineWidth=7; c.beginPath(); c.arc(692,592,17,0,Math.PI*2); c.stroke(); c.beginPath(); c.moveTo(706,604); c.lineTo(738,636); c.moveTo(724,622); c.lineTo(740,614); c.stroke(); c.globalAlpha=1;
  c.fillStyle='#f7f0d8'; c.font='700 18px Georgia,serif'; 
  drawInventory(c,s);
  // one message line, big
  c.fillStyle='rgba(6,24,32,.88)'; roundRect(c,352,404,576,52,12); c.fill();
  c.strokeStyle='#3d5a60'; c.lineWidth=2; roundRect(c,352,404,576,52,12); c.stroke();
  c.fillStyle='#f7f0d8'; c.font='600 23px Georgia,serif'; c.textAlign='center';
  c.fillText(s.msg,640,438); c.textAlign='left';
  if(s.focus==='ledger') drawLedger(c,s);
  if(s.escaped||s.drowned) drawDebrief(c,s);
}
function drawLedger(c,s){
  c.fillStyle='rgba(4,16,22,.78)'; c.fillRect(0,0,1280,800);
  c.fillStyle='#f2e6c4'; roundRect(c,290,90,700,620,18); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=5; roundRect(c,290,90,700,620,18); c.stroke();
  c.fillStyle='#2a2118'; c.font='700 40px Georgia,serif'; c.textAlign='center';
  c.fillText('THE KEEPER\u2019S LEDGER',640,156);
  c.font='24px Georgia,serif';
  TIDES.forEach((name,i)=>{ const y=212+i*38;
    c.fillStyle=i<12-Math.floor(s.minutes/5)?'#8a6d2f':'#2a2118';
    c.fillText(`${i+1}.  ${name}`,640,y); });
  c.fillStyle='#7a1f1f'; c.font='700 30px Georgia,serif';
  c.fillText('hoist order: BELL · LEDGER · KEY',640,676); c.textAlign='left';
}
function drawDebrief(c,s){
  c.fillStyle='rgba(4,16,22,.72)'; c.fillRect(0,0,1280,800);
  c.fillStyle='#10262f'; roundRect(c,340,170,600,460,20); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=5; roundRect(c,340,170,600,460,20); c.stroke();
  c.textAlign='center'; c.fillStyle='#f4e3b2'; c.font='700 52px Georgia,serif';
  c.fillText(s.escaped?'YOU ESCAPED':'THE TIDE TOOK YOU',640,262);
  c.font='700 120px Georgia,serif'; c.fillStyle='#57e6a9';
  c.fillText(s.escaped?gradeOf(s):'✕',640,402);
  c.fillStyle='#f7f0d8'; c.font='26px Georgia,serif';
  c.fillText(`${s.minutes} minutes to spare · ${s.actions} actions · ${s.hints} hints`,640,478);
  c.fillText('press R to keep the chamber again',640,530); c.textAlign='left';
}
