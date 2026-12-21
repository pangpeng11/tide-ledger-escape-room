// One water budget shared by all three locks: drain low, flood high.
// Floating things ride the surface: the key rises with the water, the
// oil can bobs on its tether when the shelf drowns.
export const WATER_FLOOR = 800, WATER_SPAN = 560;
export function waterTopY(water){ return WATER_FLOOR - (water/100)*WATER_SPAN; }
export function keyPos(s,t=0){
  // The key stirs in the grate, then rides the surface once the flood
  // is deep enough to lift it clear (reachable at water >= 70).
  const grateY = 618;
  if(s.water<55) return {x:720, y:grateY};
  const lift = Math.min(1,(s.water-55)/15);
  const surface = waterTopY(s.water) + 26 + Math.sin(t/600)*4;
  return {x:720, y:grateY + (surface-grateY)*lift};
}
export function oilPos(s,t=0){
  // Tethered to the low shelf: it bobs against its rope when drowned,
  // but only a drained shelf lets you take it.
  const shelfY = 622;
  const bob = s.water>25 ? Math.min(26,(s.water-25)*.7) + Math.sin(t/700+2)*3 : 0;
  return {x:470, y:shelfY-bob};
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
  // Depth marks carved on the centre pillar: brass ring = key height,
  // green notch = oil shelf height. No sentences, just marks to read.
  c.fillStyle='#e8b93c'; c.beginPath();
  c.arc(872, waterTopY(70), 10, 0, Math.PI*2); c.fill();
  c.fillStyle='#57e6a9'; c.fillRect(858, waterTopY(25)-4, 28, 8);
  c.strokeStyle='rgba(247,240,216,.5)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(872,waterTopY(100)); c.lineTo(872,waterTopY(0)); c.stroke();
}
