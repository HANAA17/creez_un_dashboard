import { createRequire } from 'module';
const require=createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
import fs from 'fs';
const times=process.argv[3].split(',').map(Number);const out=process.argv[2];
fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text())});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8765/render.html?lang='+(process.env.LANGV||'en')+(process.env.WS?'&merge_ws=1':''));
await p.evaluate(()=>setup());
for(const t of times){const s=Date.now();const d=await p.evaluate(t=>frameJPEG(t),t);fs.writeFileSync(`${out}/f_${String(t).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log(t,Date.now()-s,'ms')}
await b.close();
