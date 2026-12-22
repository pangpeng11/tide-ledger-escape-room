// Twelve named tides. Each tide pushes the water differently, so the clock
// is a mechanic, not a label: slack tides drain easily, late tides flood hard.
export const TIDES = [
  {name:'First Slack',  flow:-1}, {name:'Mud Breath',   flow:0},
  {name:'Gate Song',    flow:1},  {name:'Low Ledger',   flow:0},
  {name:'Brass Hour',   flow:1},  {name:'Chain Weather',flow:2},
  {name:'Sluice Prayer',flow:1},  {name:'Drowned Bell', flow:2},
  {name:'Oil Dark',     flow:1},  {name:'Key Water',    flow:2},
  {name:'Last Ledger',  flow:3},  {name:'Open Sea',     flow:3},
];
export const TOTAL_MINUTES = 32;
export function tideIndex(minutesLeft){
  const elapsed = TOTAL_MINUTES - minutesLeft;
  return Math.min(11, Math.max(0, Math.floor(elapsed / 3)));
}
export function tideAt(minutesLeft){ return TIDES[tideIndex(minutesLeft)]; }
export function tideName(minutesLeft){ return tideAt(minutesLeft).name; }

// Chain evidence is scattered on the objects themselves: each token is
// engraved with a tide name (LOW LEDGER, DROWNED BELL, KEY WATER). The
// ledger page only lists the twelve tides in arrival order; matching the
// engravings to that list is the player's deduction.
export const CHAIN_TIDES = { ledger:'Low Ledger', bell:'Drowned Bell', key:'Key Water' };
// The final lock is earned and live: the hoist answers the next named tide coming, counting the tide now and wrapping round past Open Sea from the tide on the clock right now, then
// the next. Waiting changes the order. It only bites while the water
// stands in the brass band on the depth pillar, so the keeper must
// choose a sluice mode and a tide to wait for — guessing a fixed
// permutation fails as the clock moves, and each wrong pull costs 2.
export const HOIST_BAND = {low:55, high:88};
export function chainOrderNow(minutesLeft, pulled=[]){
  const now = tideIndex(minutesLeft);
  return Object.keys(CHAIN_TIDES)
    .filter(id=>!pulled.includes(id))
    .sort((a,b)=>{
      const da=(TIDES.findIndex(t=>t.name===CHAIN_TIDES[a])-now+12)%12;
      const db=(TIDES.findIndex(t=>t.name===CHAIN_TIDES[b])-now+12)%12;
      return da-db;
    });
}
export function inHoistBand(water){
  return water>=HOIST_BAND.low && water<=HOIST_BAND.high;
}

// Tide table in plain sight, no rings and no marked digits: each row is
// low water then high water. The gate counts the rise — high minus low,
// row by row — so the code must be computed, never read off.
export const TIDE_TABLE = [
  {label:'Slack', low:3, high:7},
  {label:'Mud',   low:5, high:6},
  {label:'Gate',  low:2, high:9},
  {label:'Brass', low:4, high:7},
];
export const KEYPAD_CODE = TIDE_TABLE.map(r=>String(r.high-r.low)).join('');

// Cracked gauge: the needle truly reads GAUGE_OFFSET low. Nothing states
// the offset. REST 3 is engraved on the gauge face (true rest pressure)
// and the needle sits at 1, so the error is there to derive. The seal
// pressure lives only on the earned page — one clue, one home.
export const GAUGE_OFFSET = 2;
export const REST_PRESSURE = 3;
export const SEAL_PRESSURE = 7;
export const DIAL_TARGET = SEAL_PRESSURE;
export function needleReading(dial){ return Math.max(0, dial - GAUGE_OFFSET); }
