// Faults that change decisions: a burst seal leaks, the hoist chain is
// jammed dry, and the cracked gauge needle reads low (see ledger module).
import {tideAt} from './ledger-twelve-tides.js';
export const FAULTS = {
  leak:{name:'Burst seal', note:'every action lets in more water'},
  jam:{name:'Jammed hoist chain', note:'oil the chain before it will move'},
  gauge:{name:'Cracked gauge', note:'the needle reads low — trust the page, not the glass'},
};
// Water gained per action with the sluice shut: base seep + tide push + leak.
export function risePerAction(state){
  return 2 + tideAt(state.minutes).flow + (state.faults.leak ? 1 : 0);
}
// Sluice strength this tide: slack water drains fast, a pushing tide
// fights the drain and helps the flood.
export function sluiceDelta(state, mode){
  const flow = tideAt(state.minutes).flow;
  return mode==='drain' ? 8 - flow : 8 + flow;
}
