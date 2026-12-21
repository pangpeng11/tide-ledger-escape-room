// Pure reducer: every escape-room decision lives here, render only reads it.
import {KEYPAD_CODE,DIAL_TARGET,CHAIN_ORDER} from './ledger-twelve-tides.js';
import {risePerAction} from './faults-leak-jam-gauge.js';
export function initialState(){
  return {water:38,minutes:60,actions:0,fails:0,stall:0,hints:0,
    keypad:'',gateOpen:false,dial:3,sluice:'shut',chainStep:0,escaped:false,drowned:false,
    inv:{oil:false,key:false,page:false,crank:false},
    faults:{leak:false,jam:true,gauge:true},oiled:false,msg:'The tide is coming in. Read the room.',focus:'room',shake:0};
}
function tick(s,cost=1){ s.minutes-=cost; s.actions++; s.stall++;
  if(s.sluice==='drain') s.water-=9; else if(s.sluice==='flood') s.water+=9; else s.water+=risePerAction(s);
  s.water=Math.max(0,Math.min(100,s.water));
  if(s.water>=100||s.minutes<=0){ if(!s.escaped) s.drowned=true; } return s; }
function fail(s,msg){ s.fails++; s.shake=8; s.msg=msg; return tick(s); }
function progress(s,msg){ s.stall=0; s.msg=msg; return tick(s); }
export function reduce(state,action){
  const s=JSON.parse(JSON.stringify(state)); if(s.escaped||s.drowned) return s;
  switch(action.type){
    case 'focus': s.focus=action.focus; s.msg=action.msg||s.msg; return s;
    case 'key': { if(s.gateOpen) return s; s.keypad=(s.keypad+action.digit).slice(-4);
      if(s.keypad.length<4) return progress(s,'Brass keys click under your thumb.');
      if(s.keypad===KEYPAD_CODE){ s.gateOpen=true; s.inv.page=true; return progress(s,'The gate sighs open. A ledger page: bell, ledger, key.'); }
      s.keypad=''; return fail(s,'Wrong code. The tide table knows — ringed numerals, top to bottom.'); }
    case 'dial': { s.dial=Math.max(0,Math.min(10,s.dial+action.dir));
      return progress(s,`Pressure dial at ${s.dial}. The cracked gauge trembles.`); }
    case 'sluice': { if(action.mode==='shut'){ s.sluice='shut'; return progress(s,'Sluice shut. The room holds its breath.'); }
      const trueP=s.dial; // player must compensate gauge offset themselves
      if(trueP===DIAL_TARGET){ s.sluice=action.mode; return progress(s,action.mode==='drain'?'The sluice drains — the low shelf emerges.':'The sluice floods — something brass floats up.'); }
      s.faults.leak=true; return fail(s,'Wrong pressure! A seal bursts — now every action lets in more water.'); }
    case 'take-oil': if(s.water<=25&&!s.inv.oil){ s.inv.oil=true; return progress(s,'Oil can taken from the low shelf.'); }
      return fail(s,s.water>25?'The low shelf is under water. Drain first.':'Already taken.');
    case 'take-key': if(s.water>=70&&!s.inv.key){ s.inv.key=true; return progress(s,'The brass key floats into your hand.'); }
      return fail(s,s.water<70?'The key sleeps in the grate. Flood the room to float it.':'Already taken.');
    case 'take-crank': if(s.gateOpen&&!s.inv.crank){ s.inv.crank=true; return progress(s,'Crank handle taken from behind the gate.'); }
      return fail(s,'Locked behind the brass gate.');
    case 'oil-chain': if(s.inv.oil&&!s.oiled){ s.oiled=true; s.faults.jam=false; return progress(s,'Oil drinks into the chain. It moves again.'); }
      return fail(s,s.inv.oil?'Already oiled.':'The chain is jammed dry. It wants oil.');
    case 'chain': { if(!s.oiled) return fail(s,'The hoist chain will not move. Jammed.');
      if(!s.inv.key) return fail(s,'The hoist lock wants the brass key first.');
      if(!s.inv.crank) return fail(s,'No crank, no hoist.');
      if(action.chain===CHAIN_ORDER[s.chainStep]){ s.chainStep++;
        if(s.chainStep>=3){ s.escaped=true; s.msg='Bell, ledger, key — the hatch rolls open to grey sea light.'; return tick(s); }
        return progress(s,`Chain ${action.chain} takes the strain. ${3-s.chainStep} to go.`); }
      s.chainStep=0; return fail(s,'Wrong chain — the hoist resets. The ledger page carved the order.'); }
    case 'hint': { if(s.stall<5) { s.msg='The keeper waits. You are not stalled yet.'; return s; }
      s.hints++; s.stall=0; s.msg=hintFor(s); return tick(s,3); }
    case 'wait': return progress(s,'You watch the water decide.');
    default: return s;
  }
}
export function hintFor(s){
  if(!s.gateOpen) return 'Hint: ringed numerals on the tide table, top to bottom, are the code.';
  if(!s.inv.oil) return 'Hint: true pressure is 7 — the gauge reads 2 low, so set 7, drain, take the oil.';
  if(!s.inv.key) return 'Hint: flood past the grate line and the brass key floats to you.';
  if(!s.oiled) return 'Hint: oil the jammed chain.';
  return 'Hint: pull bell, then ledger, then key — the order the page carved.';
}
export function grade(s){ if(!s.escaped) return '—';
  const score=s.minutes*2-s.hints*15-s.fails*5; return score>70?'S':score>45?'A':score>25?'B':'C'; }
