// Clue hidden in plain sight: low water and high water for four tides.
// No rings, no marked digit — the gate counts each rise (high minus
// low), so the code is computed by the keeper, never read off.
import {roundRect} from './tide-clock.js';
import {TIDE_TABLE} from './ledger-twelve-tides.js';
export const TABLE_BOX = {x:36,y:28,w:300,h:262};
export function drawTideTable(c,s){
  const {x,y,w,h}=TABLE_BOX;
  // numerals carved into a stone slab on the wall: one text surface.
  // The small keypad glyph beside the title is the same mark engraved
  // over the gate keypad — clue and lock visibly belong together.
  c.fillStyle='rgba(16,38,48,.72)'; roundRect(c,x,y,w,h,6); c.fill();
  c.strokeStyle='rgba(138,109,47,.65)'; c.lineWidth=3;
  roundRect(c,x,y,w,h,6); c.stroke();
  c.fillStyle='#f2c14e';
  for(let r=0;r<3;r++) for(let q=0;q<3;q++)
    c.fillRect(x+22+q*13,y+24+r*13,9,9);
  c.fillStyle='#f4e3b2'; c.font='700 30px Georgia,serif'; c.textAlign='center';
  c.fillText('TIDE TABLE', x+w/2+20, y+40);
  c.font='700 23px Georgia,serif'; c.fillStyle='#9fd8d2';
  c.fillText('\u2193 LOW', x+166, y+74);
  c.fillText('\u2191 HIGH', x+256, y+74);
  TIDE_TABLE.forEach((row,i)=>{
    const ry=y+122+i*44;
    c.fillStyle='#9fd8d2'; c.font='700 24px Georgia,serif'; c.textAlign='left';
    c.fillText(row.label, x+24, ry);
    c.fillStyle='#f7f0d8'; c.font='700 44px Georgia,serif'; c.textAlign='center';
    c.fillText(String(row.low), x+166, ry);
    c.fillText(String(row.high), x+256, ry);
    c.strokeStyle='rgba(159,216,210,.35)'; c.lineWidth=2;
    c.beginPath(); c.moveTo(x+196,ry-12); c.lineTo(x+222,ry-12); c.stroke();
    c.beginPath(); c.moveTo(x+222,ry-12); c.lineTo(x+214,ry-18);
    c.moveTo(x+222,ry-12); c.lineTo(x+214,ry-6); c.stroke();
  });
  c.textAlign='left';
}
