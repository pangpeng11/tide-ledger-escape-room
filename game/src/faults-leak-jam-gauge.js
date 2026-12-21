// Faults that change decisions: leak speeds the rise, jam needs oil, gauge lies by two.
export const FAULTS = {
  leak:{name:'Sluice leak',note:'every action lets in +2 water'},
  jam:{name:'Jammed hoist chain',note:'oil the chain before it will move'},
  gauge:{name:'Cracked gauge',note:'the needle reads 2 low — trust the ledger, not the glass'},
};
export function risePerAction(state){ return state.faults.leak ? 3 : 1; }
