// Solvability sweep: guided solution, fault paths, and seeded random keepers.
import {initialState,reduce} from '../game/src/state-reducer.js';
import {chainOrderNow,inHoistBand} from '../game/src/ledger-twelve-tides.js';
function pullFinal(s){
  // keeper reads clock + depth pillar: shut, wait/drain into the band,
  // then pull the next name coming first, recomputing as tides turn
  if(s.sluice!=='shut') s=reduce(s,{type:'sluice',mode:'shut'});
  let guard=0;
  while(!s.escaped&&!s.drowned&&guard++<20){
    if(!inHoistBand(s.water)){
      if(s.water<55){ if(s.sluice!=='flood') s=reduce(s,{type:'sluice',mode:'flood'});
        else s=reduce(s,{type:'wait'}); }
      else { if(s.sluice!=='drain') s=reduce(s,{type:'sluice',mode:'drain'});
        else s=reduce(s,{type:'wait'}); }
      continue;
    }
    if(s.sluice!=='shut') s=reduce(s,{type:'sluice',mode:'shut'});
    else s=reduce(s,{type:'chain',chain:chainOrderNow(s.minutes,s.chainPulled)[0]});
  }
  return s;
}
function preFinal(s){
  for(const d of '4173') s=reduce(s,{type:'key',digit:d});
  s=reduce(s,{type:'take-crank'});
  while(s.dial<7) s=reduce(s,{type:'dial',dir:1});
  s=reduce(s,{type:'sluice',mode:'drain'});
  while(s.water>25&&!s.drowned) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-oil'}); s=reduce(s,{type:'oil-chain'});
  s=reduce(s,{type:'sluice',mode:'flood'});
  while(s.water<70&&!s.drowned) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-key'});
  return s;
}
function guided(s){ const seq=[...'4173'].map(d=>({type:'key',digit:d}));
  seq.push({type:'take-crank'}); seq.forEach(a=>s=reduce(s,a));
  while(s.dial<7) s=reduce(s,{type:'dial',dir:1});
  s=reduce(s,{type:'sluice',mode:'drain'});
  while(s.water>25&&!s.drowned) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-oil'}); s=reduce(s,{type:'oil-chain'});
  s=reduce(s,{type:'sluice',mode:'flood'});
  while(s.water<70&&!s.drowned) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-key'});
  return pullFinal(s); }
const win=guided(initialState());
console.log('guided escaped',win.escaped,'minutes left',win.minutes,'fails',win.fails);
if(!win.escaped) process.exit(1);
// fault path: wrong pressure leaks, wrong code, wrong chain — still recoverable
let f=initialState(); f=reduce(f,{type:'sluice',mode:'drain'});
console.log('seal warns first, no leak yet',f.sealWarned,!f.faults.leak);
if(!f.sealWarned||f.faults.leak) process.exit(1);
f=reduce(f,{type:'sluice',mode:'drain'});
console.log('leak after second wrong pressure',f.faults.leak);
if(!f.faults.leak) process.exit(1);
f=guided(f); console.log('escaped despite leak',f.escaped,'minutes',f.minutes);
if(!f.escaped) process.exit(1);
// seeded random keepers who mostly follow clues: escape rate must be >0, no crashes
let seed=42; const rnd=()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; };
const pool=[{type:'wait'},{type:'dial',dir:1},{type:'dial',dir:-1},{type:'take-oil'},{type:'take-key'},
 {type:'oil-chain'},{type:'hint'},{type:'sluice',mode:'shut'}];
let escapes=0; const N=300;
for(let i=0;i<N;i++){ let s=initialState();
  for(let step=0;step<40&&!s.escaped&&!s.drowned;step++)
    s=reduce(s,rnd()<.55?guidedStep(s):pool[Math.floor(rnd()*pool.length)]);
  if(s.escaped) escapes++; }
function guidedStep(s){ if(!s.gateOpen) return {type:'key',digit:'4173'[s.keypad.length]};
  if(!s.inv.crank) return {type:'take-crank'};
  if(s.dial!==7) return {type:'dial',dir:s.dial<7?1:-1};
  if(!s.inv.oil) return s.water>25?(s.sluice==='drain'?{type:'wait'}:{type:'sluice',mode:'drain'}):{type:'take-oil'};
  if(!s.oiled) return {type:'oil-chain'};
  if(!s.inv.key) return s.water<70?(s.sluice==='flood'?{type:'wait'}:{type:'sluice',mode:'flood'}):{type:'take-key'};
  if(!inHoistBand(s.water)){
    if(s.water<55) return s.sluice==='flood'?{type:'wait'}:{type:'sluice',mode:'flood'};
    return s.sluice==='drain'?{type:'wait'}:{type:'sluice',mode:'drain'}; }
  if(s.sluice!=='shut') return {type:'sluice',mode:'shut'};
  return {type:'chain',chain:chainOrderNow(s.minutes,s.chainPulled)[0]}; }
// final-lock headroom: wrong first pull at high water, sluice shut,
// must not drown the keeper; the right order still escapes after it
let h=guidedHeadroom();
function guidedHeadroom(){ let s=initialState();
  for(const d of '4173') s=reduce(s,{type:'key',digit:d});
  s=reduce(s,{type:'take-crank'});
  while(s.dial<7) s=reduce(s,{type:'dial',dir:1});
  s=reduce(s,{type:'sluice',mode:'drain'});
  while(s.water>25) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-oil'}); s=reduce(s,{type:'oil-chain'});
  s=reduce(s,{type:'sluice',mode:'flood'});
  while(s.water<80) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-key'}); s=reduce(s,{type:'sluice',mode:'shut'});
  const wrong=['bell','key','ledger'].find(c=>c!==chainOrderNow(s.minutes,[])[0]);
  s=reduce(s,{type:'chain',chain:wrong}); // wrong first pull, costs 2 (fair)
  console.log('wrong final pull survived',!s.drowned,'water',s.water);
  if(s.drowned) process.exit(1);
  return pullFinal(s); }
console.log('escaped after wrong final pull',h.escaped,'minutes',h.minutes);
if(!h.escaped) process.exit(1);
console.log(`random-clue keepers escaped ${escapes}/${N}`);
if(escapes===0) process.exit(1);
// guesser without the page: every permutation refused, never escapes
{
  let base=preFinal(initialState()); base.inv.page=false;
  const perms=[['bell','key','ledger'],['bell','ledger','key'],['key','bell','ledger'],
    ['key','ledger','bell'],['ledger','bell','key'],['ledger','key','bell']];
  let escaped=0;
  for(const perm of perms){ let s=JSON.parse(JSON.stringify(base));
    s=reduce(s,{type:'sluice',mode:'shut'});
    for(const chain of perm) s=reduce(s,{type:'chain',chain});
    if(s.escaped) escaped++; }
  console.log('no-page guesser escaped',escaped,'/ 6 permutations');
  if(escaped!==0) process.exit(1);
}
// guesser with the page but random order, ignoring tide and band:
// wrong pulls cost 2 and the order moves, so blind guessing must fail
{
  let gseed=7; const grnd=()=>{ gseed=(gseed*1103515245+12345)%2147483648; return gseed/2147483648; };
  let escaped=0; const GN=300;
  for(let i=0;i<GN;i++){ let s=preFinal(initialState());
    s=reduce(s,{type:'sluice',mode:'shut'});
    for(let step=0;step<12&&!s.escaped&&!s.drowned;step++){
      const left=['bell','key','ledger'].filter(c=>!s.chainPulled.includes(c));
      s=reduce(s,{type:'chain',chain:left[Math.floor(grnd()*left.length)]});
    }
    if(s.escaped) escaped++; }
  console.log('random-order guesser escaped',escaped,'/',GN);
  if(escaped>GN*0.12) process.exit(1);
}
// waiting is a decision: the chain order turns with the tide clock,
// and a wait reports the forecast the keeper is choosing between
{
  const early=chainOrderNow(32,[]).join(',');
  const late=chainOrderNow(14,[]).join(',');
  let s=preFinal(initialState()); s=reduce(s,{type:'sluice',mode:'shut'});
  s=reduce(s,{type:'wait'});
  console.log('chain order early',early,'late',late,'wait forecast:',s.msg);
  if(early===late||!/Next tide/.test(s.msg)) process.exit(1);
}
// key pickup threshold is one rule for click and Space alike:
// the key stirs from 55 but can only be taken at water >= 70
{
  let s=preFinal(initialState()); // key already taken in preFinal; rebuild state
  s=initialState(); s.water=69;
  const refused=reduce(s,{type:'take-key'});
  s.water=70;
  const taken=reduce(s,{type:'take-key'});
  console.log('key threshold 69 refused',!refused.inv.key,'70 taken',taken.inv.key);
  if(refused.inv.key||!taken.inv.key) process.exit(1);
}
console.log('SWEEP PASS');

// v7 fairness: hint points at the anchor stamp, wrong chain costs 2,
// shut sluice still seeps (water rises, explained in the message)
{
  let s=initialState(); for(const d of '4173') s=reduce(s,{type:'key',digit:d});
  s=reduce(s,{type:'take-crank'}); s.stall=6;
  const hinted=reduce(s,{type:'hint'});
  console.log('seal hint points at anchor stamp',/anchor stamp/.test(hinted.msg));
  if(!/anchor stamp/.test(hinted.msg)) process.exit(1);
  let w=preFinal(initialState()); w=reduce(w,{type:'sluice',mode:'shut'});
  const before=w.minutes;
  const wrong=['bell','key','ledger'].find(c=>c!==chainOrderNow(w.minutes,[])[0]);
  w=reduce(w,{type:'chain',chain:wrong});
  console.log('wrong chain fair cost',before-w.minutes===2,'msg wraps',/next name coming, wrapping/.test(w.msg));
  if(before-w.minutes!==2||!/next name coming, wrapping/.test(w.msg)) process.exit(1);
  let sh=initialState(); sh.sluice='flood';
  sh=reduce(sh,{type:'sluice',mode:'shut'});
  const w0=sh.water; sh=reduce(sh,{type:'wait'});
  console.log('shut still seeps',sh.water>w0,/seeps/.test(sh.msg));
  if(!(sh.water>w0)||!/seeps/.test(sh.msg)) process.exit(1);
}
console.log('V7 FAIRNESS PASS');
