// Pure reducer: every escape-room decision lives here, render only reads it.
// Stall counts actions since the last milestone; small clicks do not reset
// it, so a stuck keeper really can earn a hint (hints cost minutes).
import {KEYPAD_CODE,DIAL_TARGET,CHAIN_ORDER,TOTAL_MINUTES,needleReading}
  from './ledger-twelve-tides.js';
import {risePerAction,sluiceDelta} from './faults-leak-jam-gauge.js';

export function initialState(){
  return {water:42,minutes:TOTAL_MINUTES,actions:0,fails:0,stall:0,hints:0,
    keypad:'',gateOpen:false,dial:3,sluice:'shut',chainStep:0,
    escaped:false,drowned:false,
    inv:{oil:false,key:false,page:false,crank:false},
    faults:{leak:false,jam:true,gauge:true},oiled:false,
    msg:'The tide is coming in. Read the room.',focus:'room',shake:0};
}
function tick(s,cost=1){
  s.minutes-=cost; s.actions++; s.stall++;
  if(s.sluice==='drain') s.water-=sluiceDelta(s,'drain');
  else if(s.sluice==='flood') s.water+=sluiceDelta(s,'flood');
  else s.water+=risePerAction(s);
  s.water=Math.max(0,Math.min(100,s.water));
  if((s.water>=100||s.minutes<=0)&&!s.escaped) s.drowned=true;
  return s;
}
function fail(s,msg){ s.fails++; s.shake=8; s.msg=msg; return tick(s); }
function progress(s,msg){ s.msg=msg; return tick(s); }        // stall keeps counting
function milestone(s,msg){ s.stall=0; s.msg=msg; return tick(s); }

export function reduce(state,action){
  const s=JSON.parse(JSON.stringify(state));
  if(s.escaped||s.drowned) return s;
  switch(action.type){
    case 'focus':
      if(action.focus==='ledger'&&!s.inv.page){
        s.msg='No page yet. The ledger is locked away.'; return s;
      }
      s.focus=action.focus; if(action.msg) s.msg=action.msg; return s;
    case 'read-table':
      s.msg='Brass rings mark four numerals on the table.'; return s;
    case 'key': {
      if(s.gateOpen) return s;
      s.keypad=(s.keypad+action.digit).slice(-4);
      if(s.keypad.length<4) return progress(s,'Brass keys click under your thumb.');
      if(s.keypad===KEYPAD_CODE){
        s.gateOpen=true; s.inv.page=true;
        return milestone(s,'The gate sighs open. A ledger page, and the crank.');
      }
      s.keypad='';
      return fail(s,'Wrong code. The table rings know better.');
    }
    case 'dial': {
      s.dial=Math.max(0,Math.min(10,s.dial+action.dir));
      return progress(s,`The cracked needle trembles at ${needleReading(s.dial)}.`);
    }
    case 'sluice': {
      if(action.mode==='shut'){
        s.sluice='shut'; return progress(s,'Sluice shut. The room holds its breath.');
      }
      if(s.dial===DIAL_TARGET){
        s.sluice=action.mode;
        return milestone(s,action.mode==='drain'
          ?'The seal sings. Water pulls away from the low shelf.'
          :'The seal sings. Water climbs toward the grate.');
      }
      const far=Math.abs(s.dial-DIAL_TARGET)>=3;
      if(far) s.faults.leak=true;
      return fail(s,s.dial<DIAL_TARGET
        ?(far?'Far too weak — a seal bursts! The room leaks now.'
             :'The seal groans, hungry for more pressure.')
        :(far?'Far too strong — a seal bursts! The room leaks now.'
             :'The seal strains. Ease the pressure back.'));
    }
    case 'take-oil':
      if(s.water<=25&&!s.inv.oil){ s.inv.oil=true;
        return milestone(s,'Oil can taken from the low shelf.'); }
      return fail(s,s.water>25?'The low shelf is under water. Drain first.'
                               :'Already taken.');
    case 'take-key':
      if(s.water>=70&&!s.inv.key){ s.inv.key=true;
        return milestone(s,'The brass key floats into your hand.'); }
      return fail(s,s.water<70?'The key sleeps in the grate, below the waterline.'
                               :'Already taken.');
    case 'take-crank':
      if(s.gateOpen&&!s.inv.crank){ s.inv.crank=true;
        return milestone(s,'Crank handle taken from behind the gate.'); }
      return fail(s,'Locked behind the brass gate.');
    case 'oil-chain':
      if(s.inv.oil&&!s.oiled){ s.oiled=true; s.faults.jam=false;
        return milestone(s,'Oil drinks into the chain. It moves again.'); }
      return fail(s,s.inv.oil?'Already oiled.':'The chain is jammed dry. It wants oil.');
    case 'chain': {
      if(!s.oiled) return fail(s,'The hoist chain will not move. Jammed.');
      if(!s.inv.key) return fail(s,'The hoist lock wants the brass key first.');
      if(!s.inv.crank) return fail(s,'No crank, no hoist.');
      if(action.chain===CHAIN_ORDER[s.chainStep]){
        s.chainStep++;
        if(s.chainStep>=3){ s.escaped=true; s.stall=0;
          s.msg='The hatch rolls open to grey sea light.'; return tick(s); }
        return milestone(s,`The ${action.chain} chain takes the strain.`);
      }
      s.chainStep=0;
      return fail(s,'Wrong chain — the hoist resets. Read the marks on the page.');
    }
    case 'hint': {
      if(s.stall<6&&!action.idle){
        s.msg='The keeper waits. Keep reading the room.'; return s;
      }
      s.hints++; s.stall=0; s.msg=hintFor(s); return tick(s,3);
    }
    case 'wait': return progress(s,s.sluice==='flood'
      ?'Water climbs. Something brass stirs in the grate.'
      :s.sluice==='drain'?'Water pulls away from the low shelf.'
      :'You watch the water decide.');
    default: return s;
  }
}
// Hints point at the clue, never at the answer.
export function hintFor(s){
  if(!s.gateOpen) return 'Hint: brass rings, top to bottom.';
  if(!s.inv.crank) return 'Hint: take what the gate was guarding.';
  if(!s.inv.oil) return 'Hint: the page remembers where the needle sang.';
  if(!s.oiled) return 'Hint: a dry chain wants the oil can.';
  if(!s.inv.key) return 'Hint: what the grate holds, high water lifts.';
  return 'Hint: three marks, in the order their tides arrive.';
}
export function grade(s){
  if(!s.escaped) return '—';
  const score=s.minutes*3-s.hints*12-s.fails*4;
  return score>55?'S':score>35?'A':score>15?'B':'C';
}
