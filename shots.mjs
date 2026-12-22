// Screenshot capture from REAL play: mouse clicks and key presses drive
// the game to each moment; no preset states. ?still=1 only freezes the
// water shimmer so captures are deterministic.
import {createServer} from 'node:http';
import {createReadStream,existsSync,mkdirSync,statSync} from 'node:fs';
import {extname,join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
let pw; try{ pw=await import('playwright-core'); }
catch{ pw=await import('/home/hatch/workspace/makefun-flight-game/entry/node_modules/playwright-core/index.mjs'); }
const root=fileURLToPath(new URL('.',import.meta.url));
const game=resolve(root,'game');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer((req,res)=>{
  let p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(p.endsWith('/')) p+='index.html';
  const f=resolve(join(game,p));
  if(!f.startsWith(game+sep)||!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200,{'content-type':MIME[extname(f)]||'application/octet-stream'});
  createReadStream(f).pipe(res);
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const port=server.address().port;
const browser=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:800}});
let errors=0;
page.on('pageerror',e=>{errors++;console.error('PAGEERROR',e.message);});
page.on('console',m=>{ if(m.type()==='error'){errors++;console.error('CONSOLE',m.text());} });
mkdirSync(join(root,'screenshots'),{recursive:true});
const state=()=>page.evaluate(()=>window.__tideLedger.state);
const click=(x,y)=>page.mouse.click(x,y);
async function shot(name){
  await page.waitForTimeout(250);
  await page.screenshot({path:join(root,'screenshots',name),type:'jpeg',quality:88});
  const s=await state();
  console.log('shot',name,JSON.stringify({water:s.water,minutes:s.minutes,
    actions:s.actions,escaped:s.escaped,inv:s.inv}));
}

// --- behaviour checks on a fresh run ---
await page.goto(`http://127.0.0.1:${port}/index.html?still=1`);
await page.keyboard.press('l'); // ledger before earning the page
let s=await state();
console.log('ledger locked early:',s.focus==='room'&&!s.inv.page);
if(s.focus!=='room') process.exit(1);
// innocent clicks are free; brute force is dear
await click(262,622);                 // drowned shelf: nothing shows
await click(862,618);                 // dark grate: nothing shows
s=await state();
console.log('innocent clicks free:',s.minutes===32,'fails',s.fails);
if(s.minutes!==32) process.exit(1);
await page.keyboard.type('9999');     // wrong code
s=await state();
console.log('wrong code costs 3:',s.minutes===29);
if(s.minutes!==29) process.exit(1);
await page.goto(`http://127.0.0.1:${port}/index.html?still=1`);
// hint: six non-milestone actions, then the HINT disc must grant a paid hint
for(let i=0;i<6;i++) await page.keyboard.press(i%2?'ArrowLeft':'ArrowRight');
await click(108,731);                 // ? HINT button
s=await state();
console.log('hint after stall:',s.hints===1,'minutes',s.minutes);
if(s.hints!==1) process.exit(1);
// seal warns before it bursts; keyboard levers work
await page.goto(`http://127.0.0.1:${port}/index.html?still=1`);
await page.keyboard.press('z');        // DRAIN at wrong pressure
s=await state();
console.log('seal warning, no leak:',s.sealWarned,!s.faults.leak);
if(!s.sealWarned||s.faults.leak) process.exit(1);
// Ctrl+S must not pull the key chain; R needs a confirming second press
await page.keyboard.press('Control+s');
s=await state();
console.log('ctrl+s no chain:',s.chainStep===0&&s.actions===1);
if(s.chainStep!==0) process.exit(1);
await page.keyboard.press('r');
s=await state();
console.log('r asks first:',s.sealWarned===true);
if(!s.sealWarned) process.exit(1);
await page.keyboard.press('r');
s=await state();
console.log('second r restarts:',s.minutes===32&&!s.sealWarned);
if(s.minutes!==32||s.sealWarned) process.exit(1);
await page.keyboard.press('z');        // re-warn for the checks below
await page.keyboard.press('m');
const muted=await page.evaluate(()=>window.__tideLedger.muted);
console.log('mute toggles:',muted); if(!muted) process.exit(1);
await page.keyboard.press('m');
// single animation loop: frame rate must not grow after many actions
const frames=()=>page.evaluate(()=>new Promise(res=>{
  let n=0; const t0=performance.now();
  const step=()=>{ n++; if(performance.now()-t0<600) requestAnimationFrame(step); else res(n); };
  requestAnimationFrame(step);
}));
await frames(); await frames(); // warm up throttled CPU before measuring
const f1=await frames();
for(let i=0;i<20;i++) await page.keyboard.press(i%2?'ArrowLeft':'ArrowRight');
const f2=await frames();
console.log('frames/600ms before',f1,'after 20 actions',f2);
if(f2>f1*1.8+10) process.exit(1);

// --- the real playthrough that becomes the screenshots ---
await page.goto(`http://127.0.0.1:${port}/index.html?still=1`);
await shot('1-cover.jpg');            // cover: locked hatch subject, premise
                                      // on the satchel lid, named empty slots
await click(180,150);                 // read the tide table: count the rises
await page.keyboard.type('4173');     // gate opens, page earned
await page.keyboard.press(' ');       // space: take the crank
for(let i=0;i<4;i++) await click(294,420); // dial + arrow: needle 1 -> 5
s=await state();
console.log('needle check dial',s.dial,'crank',s.inv.crank);
await click(84,541);                  // \u2193 DRAIN button
for(let i=0;i<6&&(await state()).water>25;i++) await page.keyboard.press('w');
await page.keyboard.press(' ');       // space: take the oil
await click(437,738);                 // satchel oil slot: oil the chain
await page.keyboard.press('l');       // open the earned ledger page
await click(760,300);                 // click behind the page: blocked
s=await state();
console.log('ledger blocks clicks:',s.focus==='room'&&s.chainStep===0);
if(s.chainStep!==0) process.exit(1);
await page.keyboard.press('l');       // reopen the page for its shot
await shot('2-ledger.jpg');           // twelve tides, big two-column page
await page.keyboard.press('l');       // back to the room
await page.keyboard.press('c');       // FLOOD lever by keyboard
for(let i=0;i<8&&(await state()).water<72;i++) await page.keyboard.press('w');
s=await state();
const keyY=800-(s.water/100)*560+26;
await shot('3-flood.jpg');            // brass key riding the surface
await click(862,keyY);                // take the floating key
// final lock, played as a keeper: read clock + brass band, choose
// sluice/wait to stand in the band, pull nearest named tide first
const TIDE_IDX={ledger:3,bell:7,key:9};
const KEY_FOR={bell:'a',key:'s',ledger:'d'};
for(let step=0;step<16;step++){
  s=await state(); if(s.escaped||s.drowned) break;
  const now=Math.min(11,Math.floor((32-s.minutes)/3));
  const left=['bell','key','ledger'].filter(c=>!s.chainPulled.includes(c));
  left.sort((a,b)=>((TIDE_IDX[a]-now+12)%12)-((TIDE_IDX[b]-now+12)%12));
  if(s.water>84){ await page.keyboard.press(s.sluice==='drain'?'w':'z'); }
  else if(s.water<58){ await page.keyboard.press(s.sluice==='flood'?'w':'c'); }
  else if(s.sluice!=='shut'){ await page.keyboard.press('x'); }
  else { await page.keyboard.press(KEY_FOR[left[0]]); }
}
s=await state();
console.log('final lock played',JSON.stringify({escaped:s.escaped,
  minutes:s.minutes,water:s.water,pulled:s.chainPulled}));
await shot('4-escape.jpg');           // debrief with real action count
s=await state(); if(!s.escaped||s.actions===0) process.exit(1);
await click(635,741);                 // KEEP AGAIN button on end screen
s=await state();
console.log('restart click resets:',!s.escaped&&s.minutes===32);
if(s.escaped||s.minutes!==32) process.exit(1);
s=await state();
console.log('playtest after restart-click check',JSON.stringify({escaped:s.escaped,minutes:s.minutes,
  water:s.water,fails:s.fails,actions:s.actions,hints:s.hints}),'errors',errors);
await browser.close(); server.close();
for(const n of ['1-cover.jpg','2-ledger.jpg','3-flood.jpg','4-escape.jpg']){
  const b=statSync(join(root,'screenshots',n)).size;
  console.log(n,b,'bytes');
  if(b>262144) process.exit(1);
}
if(errors) process.exit(1);
console.log('SHOTS+PLAYTEST PASS');
