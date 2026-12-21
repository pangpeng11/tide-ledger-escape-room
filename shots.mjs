// Deterministic screenshot capture: serve game/, render each preset at 1280x800.
import {createServer} from 'node:http';
import {createReadStream,existsSync,mkdirSync,statSync} from 'node:fs';
import {extname,join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
let pw; try{ pw=await import('playwright-core'); }
catch{ pw=await import('/home/hatch/workspace/makefun-flight-game/entry/node_modules/playwright-core/index.mjs'); }
const root=fileURLToPath(new URL('.',import.meta.url)); const game=resolve(root,'game');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer((req,res)=>{ let p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(p.endsWith('/')) p+='index.html'; const f=resolve(join(game,p));
  if(!f.startsWith(game+sep)||!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200,{'content-type':MIME[extname(f)]||'application/octet-stream'});
  createReadStream(f).pipe(res); });
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const port=server.address().port;
const browser=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:800}});
let errors=0; page.on('pageerror',e=>{errors++;console.error('PAGEERROR',e.message);});
page.on('console',m=>{ if(m.type()==='error'){errors++;console.error('CONSOLE',m.text());} });
mkdirSync(join(root,'screenshots'),{recursive:true});
const plan=[['1-cover.jpg','cover'],['2-keypad.jpg','keypad'],['3-flood.jpg','ledger'],['4-escape.jpg','escape']];
for(const [name,shot] of plan){
  await page.goto(`http://127.0.0.1:${port}/index.html?shot=${shot}`);
  await page.waitForTimeout(350);
  await page.screenshot({path:join(root,'screenshots',name),type:'jpeg',quality:88});
  console.log('shot',name); }
// playtest: full solution through real input API
await page.goto(`http://127.0.0.1:${port}/index.html`);
const result=await page.evaluate(()=>{ const g=window.__tideLedger;
  const seq=[...'4173'].map(d=>({type:'key',digit:d}));
  seq.push({type:'take-crank'},{type:'dial',dir:1},{type:'dial',dir:1},{type:'dial',dir:1},{type:'dial',dir:1},
    {type:'sluice',mode:'drain'});
  seq.forEach(a=>g.act(a));
  while(g.state.water>25) g.act({type:'wait'});
  [{type:'take-oil'},{type:'oil-chain'},{type:'sluice',mode:'flood'}].forEach(a=>g.act(a));
  while(g.state.water<70) g.act({type:'wait'});
  [{type:'take-key'},{type:'sluice',mode:'shut'},{type:'chain',chain:'bell'},{type:'chain',chain:'ledger'},{type:'chain',chain:'key'}]
    .forEach(a=>g.act(a));
  const s=g.state;
  return {escaped:s.escaped,minutes:s.minutes,water:s.water,fails:s.fails}; });
console.log('playtest',JSON.stringify(result),'errors',errors);
await browser.close(); server.close();
if(errors||!result.escaped) process.exit(1);
