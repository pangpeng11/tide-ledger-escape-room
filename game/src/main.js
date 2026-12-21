// THE TIDE LEDGER — boot, input, deterministic screenshot presets.
import {initialState,reduce} from './state-reducer.js';
import {drawRoom} from './room-render.js';
import {keyAt} from './lock-keypad-gate.js';
import {CHAINS} from './lock-chain-hoist.js';
import {DIAL} from './lock-pressure-dial.js';
const canvas=document.getElementById('room'); const c=canvas.getContext('2d');
let s=initialState(); let audio=null;
function beep(f,d=.09){ try{ audio=audio||new (window.AudioContext||window.webkitAudioContext)();
  const o=audio.createOscillator(),g=audio.createGain(); o.frequency.value=f; o.type='sine';
  g.gain.setValueAtTime(.12,audio.currentTime); g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime+d);}catch(e){} }
function act(a){ const before=s; s=reduce(s,a);
  beep(s.fails>before.fails?140:s.escaped?880:520); draw(performance.now()); }
const q=new URLSearchParams(location.search); const shot=q.get('shot');
if(shot==='cover'){ s={...initialState(),water:46,minutes:47,keypad:'41',
  msg:'Drain for the oil. Flood for the key. Read the table.'}; }
if(shot==='keypad'){ s={...initialState(),water:52,minutes:39,dial:7,keypad:'417',
  msg:'Ringed numerals: 4 · 1 · 7 · 3 — one key to go.'}; }
if(shot==='ledger'){ s={...initialState(),water:64,minutes:28,gateOpen:true,dial:7,sluice:'flood',
  inv:{oil:true,key:false,page:true,crank:true},msg:'Flood: the brass key rises to the line.'}; }
if(shot==='escape'){ s={...initialState(),water:72,minutes:19,gateOpen:true,escaped:true,oiled:true,chainStep:3,
  inv:{oil:true,key:true,page:true,crank:true},msg:'Bell, ledger, key — open sea.'}; }
function draw(t){ c.save(); if(s.shake>0){ c.translate((Math.random()-.5)*s.shake,0); s.shake--; }
  drawRoom(c,s,shot?0:t); c.restore(); if(!shot) requestAnimationFrame(draw); }
draw(0);
canvas.addEventListener('click',e=>{ const r=canvas.getBoundingClientRect();
  const mx=(e.clientX-r.left)*1280/r.width, my=(e.clientY-r.top)*800/r.height;
  const k=keyAt(mx,my); if(k) return act({type:'key',digit:k});
  if(Math.hypot(mx-DIAL.x,my-DIAL.y)<DIAL.r+22) return act({type:'dial',dir:mx<DIAL.x?-1:1});
  if(mx>92&&mx<196&&my>640&&my<686) return act({type:'sluice',mode:'drain'});
  if(mx>212&&mx<316&&my>640&&my<686) return act({type:'sluice',mode:'flood'});
  if(mx>140&&mx<228&&my>694&&my<732) return act({type:'sluice',mode:'shut'});
  for(const ch of CHAINS) if(mx>ch.x-52&&mx<ch.x+52&&my>238&&my<292) return act({type:'chain',chain:ch.id});
  if(mx>392&&mx<572&&my>600&&my<662) return act({type:'take-oil'});
  if(mx>630&&mx<810&&my>550&&my<650) return act({type:'take-key'});
  if(mx>958&&mx<1252&&my>300&&my<392) return act({type:'take-crank'});
  if(mx>356&&mx<924&&my>694&&my<786){ if(s.inv.oil&&!s.oiled) return act({type:'oil-chain'});
    s={...s,focus:s.focus==='ledger'?'room':'ledger'}; return draw(performance.now()); }
  if(mx>36&&mx<336&&my>24&&my<276) return act({type:'focus',focus:'room',msg:'Ringed numerals, top to bottom: 4 · 1 · 7 · 3.'});
});
addEventListener('keydown',e=>{ if(/^[0-9]$/.test(e.key)) act({type:'key',digit:e.key});
  else if(e.key==='ArrowRight'||e.key==='ArrowUp') act({type:'dial',dir:1});
  else if(e.key==='ArrowLeft'||e.key==='ArrowDown') act({type:'dial',dir:-1});
  else if(e.key==='h'||e.key==='H') act({type:'hint'});
  else if(e.key==='r'||e.key==='R'){ s=initialState(); draw(performance.now()); }
  else if(e.key==='l'||e.key==='L'){ s={...s,focus:s.focus==='ledger'?'room':'ledger'}; draw(performance.now()); } });
window.__tideLedger={get state(){return s;},act};
