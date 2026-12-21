// THE TIDE LEDGER — boot and input. One animation loop for the whole
// session; actions only change state. Hints unlock after real stall:
// six actions without a milestone, or 45 idle seconds. Press H.
import {initialState,reduce} from './state-reducer.js';
import {drawRoom,HINT_DISC,WAIT_DISC,MUTE_DISC} from './room-render.js';
import {keyAt,crankAt} from './lock-keypad-gate.js';
import {chainAt} from './lock-chain-hoist.js';
import {DIAL,LEVERS} from './lock-pressure-dial.js';
import {TABLE_BOX} from './clue-tide-table.js';
import {SATCHEL,slotAt} from './inventory-satchel.js';
import {keyPos,oilPos} from './water-budget.js';
import {CLOCK} from './tide-clock.js';

const canvas=document.getElementById('room');
const c=canvas.getContext('2d');
let s=initialState();
let audio=null, muted=false, lastProgressAt=performance.now(), lastMilestoneKey='';
function beep(f,d=.09){
  if(muted) return;
  try{
    audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    const o=audio.createOscillator(),g=audio.createGain();
    o.frequency.value=f; o.type='sine';
    g.gain.setValueAtTime(.12,audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime+d);
  }catch(e){}
}
function milestoneKey(st){
  return [st.gateOpen,st.inv.oil,st.inv.key,st.oiled,st.chainStep,st.escaped].join();
}
function act(a){
  const before=s; s=reduce(s,a);
  if(milestoneKey(s)!==lastMilestoneKey){
    lastMilestoneKey=milestoneKey(s); lastProgressAt=performance.now();
  }
  beep(s.fails>before.fails?140:s.escaped?880:520);
}
// ?still=1 freezes the water for deterministic capture; state still comes
// from real play, never from presets.
const still=new URLSearchParams(location.search).has('still');
let lastDrawn='';
function frame(t){
  // In still (capture) mode, redraw only when state actually changed,
  // so the page never saturates a throttled CPU between screenshots.
  const key=still?JSON.stringify(s):'';
  if(!still||key!==lastDrawn||s.shake>0){
    lastDrawn=key;
    c.save();
    if(s.shake>0){ c.translate(Math.sin(t/18)*s.shake*.6,0); s.shake--; }
    drawRoom(c,s,still?0:t);
    c.restore();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener('click',e=>{
  const r=canvas.getBoundingClientRect();
  const mx=(e.clientX-r.left)*1280/r.width, my=(e.clientY-r.top)*800/r.height;
  // The open page blocks the room: a click only closes it, never pulls
  // a chain or presses a key hidden behind the ledger.
  if(s.focus==='ledger') return act({type:'focus',focus:'room'});
  const k=keyAt(mx,my); if(k) return act({type:'key',digit:k});
  if(Math.hypot(mx-DIAL.x,my-DIAL.y)<DIAL.r+16)
    return act({type:'dial',dir:mx<DIAL.x?-1:1});
  for(const lv of LEVERS)
    if(mx>lv.x&&mx<lv.x+lv.w&&my>lv.y&&my<lv.y+lv.h)
      return act({type:'sluice',mode:lv.mode});
  // floating things first: at high water the key rides up into the
  // chain tokens' band, and its click must win there
  const oil=oilPos(s), key=keyPos(s);
  if(!s.inv.key&&s.water>=55&&Math.abs(mx-key.x)<72&&Math.abs(my-key.y)<64)
    return act({type:'take-key'});
  if(!s.inv.oil&&s.water<=25&&Math.abs(mx-oil.x)<60&&Math.abs(my-oil.y)<56)
    return act({type:'take-oil'});
  if(Math.hypot(mx-HINT_DISC.x,my-HINT_DISC.y)<HINT_DISC.r+8)
    return act({type:'hint',idle:performance.now()-lastProgressAt>45000});
  if(Math.hypot(mx-MUTE_DISC.x,my-MUTE_DISC.y)<MUTE_DISC.r+8){ muted=!muted; return; }
  if(Math.hypot(mx-WAIT_DISC.x,my-WAIT_DISC.y)<WAIT_DISC.r+8)
    return act({type:'wait'});
  const chain=chainAt(mx,my); if(chain) return act({type:'chain',chain});
  if(crankAt(mx,my)) return act({type:'take-crank'});
  if(mx>TABLE_BOX.x&&mx<TABLE_BOX.x+TABLE_BOX.w&&my>TABLE_BOX.y&&my<TABLE_BOX.y+TABLE_BOX.h)
    return act({type:'read-table'});
  if(Math.hypot(mx-CLOCK.x,my-CLOCK.y)<CLOCK.r+10) return act({type:'wait'});
  if(mx>SATCHEL.x&&mx<SATCHEL.x+SATCHEL.w&&my>SATCHEL.y&&my<SATCHEL.y+SATCHEL.h){
    const slot=slotAt(mx,my);
    if(slot==='oil'&&s.inv.oil&&!s.oiled) return act({type:'oil-chain'});
    if(slot==='page') return act({type:'focus',focus:'ledger'});
    if(slot==='oil'&&!s.inv.oil) return act({type:'focus',focus:'room',
      msg:'Empty hook. The oil can waits on the low shelf.'});
    return act({type:'focus',focus:'room',
      msg:'Satchel: click the oil to oil the chain, the page to read it.'});
  }
});
addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(key==='m'){ muted=!muted; return; }
  if(key==='r'){ s=initialState(); lastProgressAt=performance.now(); return; }
  if(s.focus==='ledger'){ if(key==='l') act({type:'focus',focus:'room'}); return; }
  if(/^[0-9]$/.test(e.key)) act({type:'key',digit:e.key});
  else if(e.key==='ArrowRight'||e.key==='ArrowUp') act({type:'dial',dir:1});
  else if(e.key==='ArrowLeft'||e.key==='ArrowDown') act({type:'dial',dir:-1});
  else if(key==='z') act({type:'sluice',mode:'drain'});
  else if(key==='x') act({type:'sluice',mode:'shut'});
  else if(key==='c') act({type:'sluice',mode:'flood'});
  else if(key==='a') act({type:'chain',chain:'bell'});
  else if(key==='s') act({type:'chain',chain:'key'});
  else if(key==='d') act({type:'chain',chain:'ledger'});
  else if(key==='o') act({type:'oil-chain'});
  else if(e.key===' '||e.key==='Enter'){ e.preventDefault();
    if(s.gateOpen&&!s.inv.crank) act({type:'take-crank'});
    else if(!s.inv.oil&&s.water<=25) act({type:'take-oil'});
    else if(!s.inv.key&&s.water>=70) act({type:'take-key'});
    else if(s.inv.oil&&!s.oiled) act({type:'oil-chain'});
    else act({type:'wait'}); }
  else if(key==='h')
    act({type:'hint',idle:performance.now()-lastProgressAt>45000});
  else if(key==='w') act({type:'wait'});
  else if(key==='l') act({type:'focus',focus:'ledger'});
});
window.__tideLedger={get state(){return s;},get muted(){return muted;},act};
