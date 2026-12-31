// Take pictures of the dollhouse so you can look at it before showing anyone.
// Setup once, in a scratch folder: npm i three@0.160.0 playwright && npx playwright install chromium   (skip the second part if Chrome is already installed)
// Usage: node render.mjs <page folder> <out folder> [--size 1000x640] [--plan] <stop number>... [cam:STOP:x,y,z,lookx,looky,lookz]
//   node render.mjs ./house ./shots 0 1 2             pictures at stops 0-2, with captions
//   node render.mjs ./house ./shots --size 390x780 --plan 2   phone size, Planned
//   node render.mjs ./house ./shots cam:1:0,60,0.1,0,0,0      straight down, like a floor plan, with the layers as they are at stop 1
// Page errors and overlap warnings are printed.
import {chromium} from 'playwright';import fs from 'fs';import http from 'http';import path from 'path';import {createRequire} from 'module';
const three=path.join(path.dirname(createRequire(path.resolve('x.js')).resolve('three')),'..');
const a=process.argv.slice(2),dir=path.resolve(a.shift()),out=path.resolve(a.shift());fs.mkdirSync(out,{recursive:true});
let size=[1000,640],plan=false;const shots=[];while(a.length){const x=a.shift();if(x==='--size')size=a.shift().split('x').map(Number);else if(x==='--plan')plan=true;else shots.push(x)}
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),root=u.startsWith('/three/')?three:dir,f=path.join(root,u.startsWith('/three/')?u.slice(7):u==='/'?'index.html':u);
 if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(u==='/favicon.ico'?204:404);return r.end()}
 let b=fs.readFileSync(f);if(f.endsWith('index.html'))b=b.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/').replace(/<link[^>]*fonts[^>]*>/g,'');
 r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(b)});
await new Promise(ok=>srv.listen(0,ok));
const exe=['/usr/bin/google-chrome','/usr/bin/chromium','/opt/pw-browsers/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>fs.existsSync(f));
const br=await chromium.launch({executablePath:exe,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const p=await br.newPage({viewport:{width:size[0],height:size[1]},reducedMotion:'reduce'});
p.on('console',m=>['error','warning'].includes(m.type())&&!/GL Driver|GPU stall/.test(m.text())&&console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERROR',e.message));
try{await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>window.dollhouse,{timeout:60000});
 if(plan)await p.click('#kit input[value=plan]');
 for(const s of shots){const name=path.join(out,`${s.replace(/[^\w.-]+/g,'_')}${plan?'-planned':''}-${size[0]}.jpg`);
  if(s.startsWith('cam:')){const[,u,k]=s.split(':'),d=await p.evaluate(([u,k])=>window.dollhouse.shot(u,k),[+u,k.split(',').map(Number)]);fs.writeFileSync(name,Buffer.from(d.split(',')[1],'base64'))}
  else if(Number.isInteger(+s)){await p.evaluate(i=>window.dollhouse.visit(i),+s);await p.waitForTimeout(900);await p.screenshot({path:name,type:'jpeg',quality:88})}
  else{const d=await p.evaluate(u=>{window.dollhouse.at(u);return document.getElementById('c').toDataURL('image/jpeg',.88)},+s);fs.writeFileSync(name,Buffer.from(d.split(',')[1],'base64'))}
  console.log(name)}}finally{await br.close();srv.close()}
