import { createRequire } from 'module';
const require=createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
import fs from 'fs';
const [,,out,wid,nw,dur]=process.argv;const FPS=30,N=Math.ceil(Number(dur)*FPS);
fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8765/render.html?lang='+(process.env.LANGV||'en')+(process.env.WS?'&merge_ws=1':''));await p.evaluate(()=>setup());
for(let i=Number(process.env.START||0)+Number(wid);i<Number(process.env.END||N);i+=Number(nw)){const d=await p.evaluate(t=>frameJPEG(t),i/FPS);fs.writeFileSync(`${out}/${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();console.log('worker',wid,'done');
