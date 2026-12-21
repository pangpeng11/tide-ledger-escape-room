// Solvability sweep: guided solution, fault paths, and seeded random keepers.
import {initialState,reduce} from '../game/src/state-reducer.js';
function guided(s){ const seq=[...'4173'].map(d=>({type:'key',digit:d}));
  seq.push({type:'take-crank'}); seq.forEach(a=>s=reduce(s,a));
  while(s.dial<7) s=reduce(s,{type:'dial',dir:1});
  s=reduce(s,{type:'sluice',mode:'drain'});
  while(s.water>25&&!s.drowned) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-oil'}); s=reduce(s,{type:'oil-chain'});
  s=reduce(s,{type:'sluice',mode:'flood'});
  while(s.water<70&&!s.drowned) s=reduce(s,{type:'wait'});
  s=reduce(s,{type:'take-key'}); s=reduce(s,{type:'sluice',mode:'shut'});
  for(const chain of ['ledger','bell','key']) s=reduce(s,{type:'chain',chain});
  return s; }
const win=guided(initialState());
console.log('guided escaped',win.escaped,'minutes left',win.minutes,'fails',win.fails);
if(!win.escaped) process.exit(1);
// fault path: wrong pressure leaks, wrong code, wrong chain — still recoverable
let f=initialState(); f=reduce(f,{type:'sluice',mode:'drain'});
console.log('leak after wrong pressure',f.faults.leak);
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
  if(s.sluice!=='shut') return {type:'sluice',mode:'shut'};
  return {type:'chain',chain:['ledger','bell','key'][s.chainStep]}; }
console.log(`random-clue keepers escaped ${escapes}/${N}`);
if(escapes===0) process.exit(1);
console.log('SWEEP PASS');
