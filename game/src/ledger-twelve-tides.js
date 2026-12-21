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
export const TOTAL_MINUTES = 45;
export function tideIndex(minutesLeft){
  const elapsed = TOTAL_MINUTES - minutesLeft;
  return Math.min(11, Math.max(0, Math.floor(elapsed / 4)));
}
export function tideAt(minutesLeft){ return TIDES[tideIndex(minutesLeft)]; }
export function tideName(minutesLeft){ return tideAt(minutesLeft).name; }

// The keeper marked three chains beside three tides on the ledger page.
// The hoist order is the order those tides arrive in — deduce it, don't copy it.
export const CHAIN_MARKS = { ledger:3, bell:7, key:9 }; // tide indices
export const CHAIN_ORDER = Object.keys(CHAIN_MARKS)
  .sort((a,b)=>CHAIN_MARKS[a]-CHAIN_MARKS[b]);

// Tide table in plain sight: brass rings mark one numeral per row.
// The keypad code is those numerals top to bottom; it is printed nowhere else.
export const TIDE_TABLE = [
  {label:'Slack', nums:['4','9'], ringed:0},
  {label:'Mud',   nums:['2','1'], ringed:1},
  {label:'Gate',  nums:['7','5'], ringed:0},
  {label:'Brass', nums:['3','8'], ringed:0},
];
export const KEYPAD_CODE = TIDE_TABLE.map(r=>r.nums[r.ringed]).join('');

// Cracked gauge: the needle truly reads GAUGE_OFFSET low. The ledger page
// remembers the needle reading at which the seal sang; the keeper must
// turn the dial until the needle shows that reading again.
export const GAUGE_OFFSET = 2;
export const NEEDLE_SANG = 5;
export const DIAL_TARGET = NEEDLE_SANG + GAUGE_OFFSET;
export function needleReading(dial){ return Math.max(0, dial - GAUGE_OFFSET); }
