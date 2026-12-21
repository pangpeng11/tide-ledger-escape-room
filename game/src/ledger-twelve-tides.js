// Twelve named tides: progression the keeper reads, not a parametric matrix.
export const TIDES = [
  'First Slack','Mud Breath','Gate Song','Low Ledger','Brass Hour','Chain Weather',
  'Sluice Prayer','Drowned Bell','Oil Dark','Key Water','Last Ledger','Open Sea'];
export const CHAIN_ORDER = ['bell','ledger','key']; // carved order on the ledger page
export const KEYPAD_CODE = '4173'; // tide-table numerals ringed in brass, in plain sight
export const DIAL_TARGET = 7;      // true pressure; cracked gauge reads 2 low
export const GAUGE_OFFSET = 2;
export function tideName(minutesLeft){ const i=Math.min(11,Math.max(0,11-Math.floor(minutesLeft/5))); return TIDES[i]; }
