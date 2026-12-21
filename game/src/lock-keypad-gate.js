// Lock 1: the brass gate itself, bars and all, with the keypad riveted
// to its door. Behind the bars: the crank and the ledger page.
import {roundRect} from './tide-clock.js';
export const GATE = {x:952,y:196,w:292,h:500};
export const KEYPAD = {x:1006,y:420,w:184,h:252};
const KEYS=['1','2','3','4','5','6','7','8','9','','0',''];
export function drawKeypadGate(c,s){
  const {x,y,w,h}=GATE;
  c.fillStyle=s.gateOpen?'#14301f':'#1c2b33'; roundRect(c,x,y,w,h,14); c.fill();
  c.strokeStyle='#8a6d2f'; c.lineWidth=6; roundRect(c,x,y,w,h,14); c.stroke();
  // gate bars
  c.strokeStyle=s.gateOpen?'rgba(120,200,160,.35)':'rgba(180,200,205,.55)';
  c.lineWidth=7;
  for(let i=0;i<6;i++){ const bx=x+34+i*46;
    c.beginPath(); c.moveTo(bx,y+16); c.lineTo(bx,y+116); c.stroke(); }
  c.fillStyle='#f4e3b2'; c.font='700 27px Georgia,serif'; c.textAlign='center';
  if(s.gateOpen) c.fillText('GATE OPEN',x+w/2,y+74);
  // crank hanging behind the bars until taken
  if(!s.inv.crank){
    c.globalAlpha=s.gateOpen?1:.45;
    c.strokeStyle='#f2c14e'; c.lineWidth=7;
    c.beginPath(); c.arc(x+w/2,y+66,24,0,Math.PI*2); c.stroke();
    c.beginPath(); c.moveTo(x+w/2+17,y+49); c.lineTo(x+w/2+42,y+25); c.stroke();
    c.fillStyle='#f2c14e'; c.beginPath(); c.arc(x+w/2+46,y+21,9,0,Math.PI*2); c.fill();
    c.globalAlpha=1;
  }
  // inscription riveted over the keypad, carrying the tide-table
  // keypad glyph: it names the clue and the operation, never the code
  c.fillStyle='#f2c14e';
  for(let r=0;r<3;r++) for(let q=0;q<3;q++)
    c.fillRect(x+24+q*13,y+126+r*13,9,9);
  c.fillStyle='#e8d9a8'; c.font='700 24px Georgia,serif'; c.textAlign='center';
  c.fillText('COUNT EACH RISE',x+w/2+30,y+154);
  // keypad plate
  const k=KEYPAD;
  c.fillStyle='#2a2118'; roundRect(c,k.x-12,k.y-64,k.w+24,k.h+84,14); c.fill();
  c.strokeStyle='#c9a227'; c.lineWidth=4; roundRect(c,k.x-12,k.y-64,k.w+24,k.h+84,14); c.stroke();
  c.fillStyle='#07151c'; roundRect(c,k.x+14,k.y-50,k.w-28,42,8); c.fill();
  c.fillStyle='#57e6a9'; c.font='700 34px monospace';
  c.fillText(s.gateOpen?'O P E N':(s.keypad+'····').slice(0,4).split('').join(' '),k.x+k.w/2,k.y-18);
  KEYS.forEach((key,i)=>{ if(!key) return;
    const kx=k.x+8+(i%3)*60, ky=k.y+8+Math.floor(i/3)*60;
    c.fillStyle='#3a2d1a'; roundRect(c,kx,ky,52,50,9); c.fill();
    c.strokeStyle='#e8b93c'; c.lineWidth=2; roundRect(c,kx,ky,52,50,9); c.stroke();
    c.fillStyle='#f7f0d8'; c.font='700 28px Georgia,serif';
    c.fillText(key,kx+26,ky+35);
  });
  c.textAlign='left';
}
export function keyAt(mx,my){
  const k=KEYPAD;
  for(let i=0;i<12;i++){ if(!KEYS[i]) continue;
    const kx=k.x+8+(i%3)*60, ky=k.y+8+Math.floor(i/3)*60;
    if(mx>=kx&&mx<=kx+52&&my>=ky&&my<=ky+50) return KEYS[i];
  }
  return null;
}
export function crankAt(mx,my){
  return mx>GATE.x&&mx<GATE.x+GATE.w&&my>GATE.y&&my<GATE.y+160;
}
