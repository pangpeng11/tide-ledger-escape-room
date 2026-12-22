// Pure reducer: every escape-room decision lives here, render only reads it.
// Time is spent only on consequential acts: turning the dial, typing
// digits, reading, and innocent clicks are free. Brute force is dear —
// a wrong code costs 3 minutes, wrong pressure 2, a wrong chain 2.
// Stall counts acts since the last milestone, so a stuck keeper can
// really earn a hint (hints cost 3 minutes).
import {KEYPAD_CODE,DIAL_TARGET,TOTAL_MINUTES,needleReading,chainOrderNow,inHoistBand,tideAt,TIDES,tideIndex}
  from './ledger-twelve-tides.js';
import {risePerAction,sluiceDelta} from './faults-leak-jam-gauge.js';

export function initialState(){
  return {water:32,minutes:TOTAL_MINUTES,actions:0,fails:0,stall:0,hints:0,sealWarned:false,sealSolved:false,
    keypad:'',gateOpen:false,dial:3,sluice:'shut',chainStep:0,chainPulled:[],
    escaped:false,drowned:false,
    inv:{oil:false,key:false,page:false,crank:false},
    faults:{leak:false,jam:true,gauge:true},oiled:false,pageRead:false,
    msg:'Locked in. Open the hatch \u2014 each act costs a minute.',focus:'room',shake:0};
}
function minute(s){
  s.minutes--;
  if(s.sluice==='drain') s.water-=sluiceDelta(s,'drain');
  else if(s.sluice==='flood') s.water+=sluiceDelta(s,'flood');
  else s.water+=risePerAction(s);
  // Overflow spillway: with the sluice not flooding, water spills at 92,
  // so one wrong final pull cannot drown a keeper who shut the sluice.
  // Leaving FLOOD running can still push the room to 100.
  const cap=s.sluice==='flood'?100:92;
  s.water=Math.max(0,Math.min(cap,s.water));
  if((s.water>=100||s.minutes<=0)&&!s.escaped) s.drowned=true;
}
function spend(s,cost){ for(let i=0;i<cost&&!s.drowned;i++) minute(s); return s; }
function refuse(s,msg){ s.msg=msg; s.shake=6; return s; }
function blunder(s,msg,cost){ s.fails++; s.shake=8; s.stall++; s.msg=msg;
  return spend(s,cost); }
function act(s,msg,cost=1){ s.stall++; s.msg=msg; return spend(s,cost); }
function milestone(s,msg,cost=1){ s.stall=0; s.msg=msg; return spend(s,cost); }

export function reduce(state,action){
  const s=JSON.parse(JSON.stringify(state));
  if(s.escaped||s.drowned) return s;
  if(action.type!=='focus'&&action.type!=='read-table') s.actions++;
  switch(action.type){
    case 'focus':
      if(action.focus==='ledger'&&!s.inv.page)
        return refuse(s,'No page yet. The ledger is locked away.');
      s.focus=action.focus; if(action.focus==='ledger') s.pageRead=true;
      if(action.msg) s.msg=action.msg; return s;
    case 'read-table':
      s.msg='Low water, high water. The gate counts the rise.'; return s;
    case 'key': {
      if(s.gateOpen) return refuse(s,'The gate already stands open.');
      s.keypad=(s.keypad+action.digit).slice(-4);
      if(s.keypad.length<4){ s.stall++; s.msg='Brass keys click under your thumb.';
        return s; }
      if(s.keypad===KEYPAD_CODE){
        s.gateOpen=true; s.inv.page=true;
        return milestone(s,'Gate open: ledger page earned, crank behind the bars.');
      }
      s.keypad='';
      return blunder(s,'Wrong code. The gate drinks three minutes.',3);
    }
    case 'dial': {
      s.dial=Math.max(0,Math.min(10,s.dial+action.dir)); s.stall++;
      s.msg=`The cracked needle trembles at ${needleReading(s.dial)}.`;
      return s;
    }
    case 'sluice': {
      if(action.mode==='shut'){
        if(s.sluice==='shut') return refuse(s,'The sluice is already shut.');
        s.sluice='shut'; return act(s,'Sluice shut — but seep still creeps in, slow.');
      }
      if(s.sluice===action.mode)
        return refuse(s,'The sluice already runs that way.');
      if(s.dial===DIAL_TARGET){
        s.sluice=action.mode; s.sealSolved=true;
        return milestone(s,action.mode==='drain'
          ?'The seal sings. Water pulls away from the low shelf.'
          :'The seal sings. Water climbs toward the grate.');
      }
      if(Math.abs(s.dial-DIAL_TARGET)>=3&&!s.faults.leak){
        if(!s.sealWarned){ s.sealWarned=true;
          return blunder(s,'The seal groans a warning — pressure far wrong. Again and it bursts.',1); }
        s.faults.leak=true;
        return blunder(s,'The seal bursts! Water finds a new way in.',2);
      }
      return blunder(s,'The seal refuses. The glass is lying somehow.',2);
    }
    case 'take-oil':
      if(s.inv.oil) return refuse(s,'The oil can is already in your satchel.');
      if(s.water<=25){ s.inv.oil=true;
        return milestone(s,'Oil can taken — click it in the satchel to oil the chain.'); }
      return refuse(s,'The low shelf is still drowned. Nothing shows.');
    case 'take-key':
      if(s.inv.key) return refuse(s,'The brass key is already in your satchel.');
      if(s.water>=70){ s.inv.key=true;
        return milestone(s,'Brass key taken. Mind the brass band and the coming tide.'); }
      return refuse(s,s.water>=55
        ?'Something brass stirs below the surface, out of reach.'
        :'The grate is dark and deep. Nothing shows.');
    case 'take-crank':
      if(s.inv.crank) return refuse(s,'The crank is already in your satchel.');
      if(s.gateOpen){ s.inv.crank=true;
        return milestone(s,'Crank handle taken from behind the gate.'); }
      return refuse(s,'Locked behind the brass gate.');
    case 'oil-chain':
      if(s.oiled) return refuse(s,'The chain already moves freely.');
      if(s.inv.oil){ s.oiled=true; s.faults.jam=false;
        return milestone(s,'Oil drinks into the chain. It moves again.'); }
      return refuse(s,'The chain is jammed dry. It wants oil.');
    case 'chain': {
      // Earned: without the page the hoist will not answer at all, so
      // no permutation guessed blind can ever open it.
      if(!s.inv.page)
        return refuse(s,'The hoist answers a page you have not earned.');
      if(!s.oiled) return refuse(s,'The hoist chain will not move. Jammed.');
      if(!s.inv.key) return refuse(s,'The hoist lock wants a brass key first.');
      if(!s.inv.crank) return refuse(s,'No crank, no hoist.');
      if(!inHoistBand(s.water)){
        s.chainPulled=[]; s.chainStep=0;
        return blunder(s,'The hoist slips — water outside the brass band.',2);
      }
      const expected=chainOrderNow(s.minutes,s.chainPulled)[0];
      if(action.chain===expected){
        s.chainPulled.push(action.chain); s.chainStep=s.chainPulled.length;
        if(s.chainStep>=3){ s.escaped=true; s.stall=0;
          s.msg='The hatch rolls open to grey sea light.'; return spend(s,1); }
        return milestone(s,`The ${action.chain} chain takes the strain.`);
      }
      s.chainPulled=[]; s.chainStep=0;
      return blunder(s,'Wrong chain — pull the next name coming, wrapping round. Hoist resets.',2);
    }
    case 'hint': {
      if(s.stall<6&&!action.idle)
        return refuse(s,'The keeper waits. Keep reading the room.');
      s.hints++; s.stall=0; s.msg=hintFor(s); return spend(s,3);
    }
    case 'wait': {
      // Waiting is a decision: the sluice mode you leave running and
      // the tide you wait into both change the water and the order
      // the chains will answer in. The forecast is the price tag.
      s.stall++; spend(s,1);
      if(!s.drowned){
        const now=tideAt(s.minutes);
        const next=TIDES[Math.min(11,tideIndex(s.minutes)+1)];
        const dir=s.sluice==='drain'?'falls':s.sluice==='flood'?'climbs':'still creeps up (shut seeps)';
        s.msg=`${now.name}: water ${dir}. Next tide, ${next.name}.`;
      }
      return s;
    }
    default: return s;
  }
}
export function hintFor(s){
  if(!s.gateOpen) return 'Hint: low to high, count each rise.';
  if(!s.inv.crank) return 'Hint: take what the gate was guarding.';
  if(!s.sealSolved) return 'Hint: the anchor stamp on your page marks the seal tide — count to it, then trust rest over the needle.';
  if(!s.inv.oil) return 'Hint: drain until the low shelf stands clear.';
  if(!s.oiled) return 'Hint: a dry chain wants the oil can.';
  if(!s.inv.key) return 'Hint: what the grate hides, high water lifts.';
  return 'Hint: watch the clock, and mind the brass band.';
}
export function grade(s){
  if(!s.escaped) return '—';
  const score=s.minutes*3-s.hints*12-s.fails*4;
  return score>38?'S':score>24?'A':score>10?'B':'C';
}
