// One water budget shared by all three locks: drain low, flood high.
export function drawWater(c,s,t){
  const top=800-(s.water/100)*560;
  const g=c.createLinearGradient(0,top,0,800);
  g.addColorStop(0,'rgba(64,190,200,.55)'); g.addColorStop(1,'rgba(8,60,86,.88)');
  c.fillStyle=g; c.beginPath(); c.moveTo(0,800);
  for(let x=0;x<=1280;x+=32) c.lineTo(x,top+Math.sin(x/90+t/700)*5);
  c.lineTo(1280,800); c.closePath(); c.fill();
  c.strokeStyle='rgba(180,245,240,.9)'; c.lineWidth=3; c.beginPath();
  for(let x=0;x<=1280;x+=32){ const y=top+Math.sin(x/90+t/700)*5; x?c.lineTo(x,y):c.moveTo(x,y); } c.stroke();
  // grate line + low shelf line: the two decision heights
  c.strokeStyle='#e8b93c'; c.setLineDash([12,9]); c.lineWidth=3;
  c.beginPath(); c.moveTo(348,800-0.70*560); c.lineTo(932,800-0.70*560); c.stroke();
  c.strokeStyle='#57e6a9'; c.beginPath(); c.moveTo(348,800-0.25*560); c.lineTo(932,800-0.25*560); c.stroke();
  c.setLineDash([]); c.font='700 20px Georgia,serif';
  c.fillStyle='#e8b93c'; c.fillText('KEY FLOATS ABOVE THIS LINE',478,800-0.70*560-14);
  c.fillStyle='#57e6a9'; c.fillText('OIL SHELF BELOW THIS LINE',478,800-0.25*560+32);
  c.fillStyle='#f7f0d8'; c.font='700 40px Georgia,serif';
  c.fillText(`WATER ${s.water}`,36,764);
}
