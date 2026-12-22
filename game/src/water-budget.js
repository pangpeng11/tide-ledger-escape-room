// One water budget shared by all three locks: drain low, flood high.
// Floating things ride the surface: the key rises with the water, the
// oil can bobs on its tether when the shelf drowns.
export const WATER_FLOOR = 800, WATER_SPAN = 560;
export function waterTopY(water){ return WATER_FLOOR - (water/100)*WATER_SPAN; }
export function keyPos(s,t=0){
  // The key stirs in the grate, then rides the surface once the flood
  // is deep enough to lift it clear (reachable at water >= 70).
  const grateY = 618;
  if(s.water<55) return {x:862, y:grateY};
  const lift = Math.min(1,(s.water-55)/15);
  const surface = waterTopY(s.water) + 26 + Math.sin(t/600)*4;
  return {x:862, y:grateY + (surface-grateY)*lift};
}
export function oilPos(s,t=0){
  // Tethered to the low shelf: it bobs against its rope when drowned,
  // but only a drained shelf lets you take it.
  const shelfY = 622;
  const bob = s.water>25 ? Math.min(26,(s.water-25)*.7) + Math.sin(t/700+2)*3 : 0;
  return {x:262, y:shelfY-bob};
}
export function drawWater(c,s,t){
  const top = waterTopY(s.water);
  const g = c.createLinearGradient(0,top,0,800);
  g.addColorStop(0,'rgba(64,190,200,.42)'); g.addColorStop(1,'rgba(8,60,86,.82)');
  c.fillStyle=g; c.beginPath(); c.moveTo(0,800);
  for(let x=0;x<=1280;x+=32) c.lineTo(x, top+Math.sin(x/90+t/700)*5);
  c.lineTo(1280,800); c.closePath(); c.fill();
  c.strokeStyle='rgba(190,248,242,.95)'; c.lineWidth=3; c.beginPath();
  for(let x=0;x<=1280;x+=32){ const y=top+Math.sin(x/90+t/700)*5;
    x?c.lineTo(x,y):c.moveTo(x,y); }
  c.stroke();
}
// Depth pillar on the hatch frame, drawn over the water so it never
// hides: the brass band is where the hoist bites, the pointer is the
// water now, ticks mark the oil shelf and the key height.
import {HOIST_BAND,inHoistBand} from './ledger-twelve-tides.js';
export function drawDepthPillar(c,s){
  const x=922, top=waterTopY(100), bot=waterTopY(0);
  c.fillStyle='rgba(24,17,10,.92)'; c.fillRect(x-13,top-14,26,bot-top+28);
  c.strokeStyle='#8a6d2f'; c.lineWidth=3; c.strokeRect(x-13,top-14,26,bot-top+28);
  const bandTop=waterTopY(HOIST_BAND.high), bandBot=waterTopY(HOIST_BAND.low);
  c.fillStyle=inHoistBand(s.water)?'#57e6a9':'#c9a227';
  c.fillRect(x-13,bandTop,26,bandBot-bandTop);
  // margin warning: the top of the band (80-88) is hatched amber, and
  // standing in it raises a red warning triangle beside the pillar —
  // the keeper sees the edge before the hoist slips past it
  const warnTop=waterTopY(88), warnBot=waterTopY(80);
  c.save(); c.beginPath(); c.rect(x-13,warnTop,26,warnBot-warnTop); c.clip();
  c.strokeStyle='rgba(163,39,31,.85)'; c.lineWidth=4;
  for(let hy=warnTop-20;hy<warnBot+20;hy+=12){
    c.beginPath(); c.moveTo(x-16,hy); c.lineTo(x+16,hy+16); c.stroke(); }
  c.restore();
  if(s.water>=80){
    c.fillStyle='#a3271f'; c.beginPath();
    c.moveTo(x+34,warnTop-6); c.lineTo(x+58,warnTop+34); c.lineTo(x+10,warnTop+34);
    c.closePath(); c.fill();
    c.fillStyle='#fff3cf'; c.font='700 26px Georgia,serif'; c.textAlign='center';
    c.fillText('!',x+34,warnTop+28); c.textAlign='left';
  }
  c.fillStyle='#2a2118'; c.font='700 15px Georgia,serif'; c.textAlign='center';
  c.fillText(String(HOIST_BAND.high),x,bandTop+20);
  c.fillText(String(HOIST_BAND.low),x,bandBot-10);
  for(const mark of [25,70]){
    const y=waterTopY(mark);
    c.strokeStyle='#f7f0d8'; c.lineWidth=3;
    c.beginPath(); c.moveTo(x-20,y); c.lineTo(x+20,y); c.stroke();
    // the shelf and key heights, labelled on the pillar itself
    c.fillStyle='#f7f0d8'; c.font='700 16px Georgia,serif';
    c.textAlign='center'; c.fillText(String(mark),x,y-8);
  }
  const py=waterTopY(s.water);
  c.fillStyle='#fff3cf'; c.beginPath();
  c.moveTo(x-18,py); c.lineTo(x-38,py-11); c.lineTo(x-38,py+11);
  c.closePath(); c.fill();
  c.textAlign='left';
}

// The waterline itself, redrawn over the room's objects with only a
// whisper of tint: the level stays visible at flood height while
// every label and inscription stays crisp and unwashable.
export function drawWaterline(c,s,t){
  const top=waterTopY(s.water);
  c.fillStyle='rgba(64,190,200,.10)'; c.fillRect(0,top,1280,800-top);
  c.strokeStyle='rgba(220,252,248,.95)'; c.lineWidth=3; c.beginPath();
  for(let x=0;x<=1280;x+=32){ const y=top+Math.sin(x/90+t/700)*5;
    x?c.lineTo(x,y):c.moveTo(x,y); }
  c.stroke();
  c.fillStyle='rgba(220,252,248,.8)';
  for(let x=24;x<1280;x+=96){
    c.beginPath(); c.arc(x,top+Math.sin(x/90+t/700)*5-3,3,0,Math.PI*2); c.fill(); }
}
