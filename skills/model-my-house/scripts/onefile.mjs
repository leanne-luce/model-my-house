// Pack the page's three files into one HTML file that opens with a double-click (it still needs the internet, for three.js and the fonts).
// Usage: node onefile.mjs <page folder> <out.html>      No setup needed.
import fs from 'fs';import path from 'path';
const [dir,out]=process.argv.slice(2),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const swap=(s,find,put,what)=>{if(!find.test(s))throw Error(`Couldn't find ${what}`);return s.replace(find,()=>put)};
const engine=read('engine.js').replace(/^export\s*\{[^}]*\};?/gm,'').replace(/^export /gm,'');
const house=swap(read('house.js'),/^import\s[^;]*?from\s*['"]\.\/engine\.js['"];?/m,'',"the engine.js import in house.js");
if(/^\s*import\s/m.test(house))throw Error('house.js should import only from ./engine.js');
const code=`${engine}\n{\n${house}\n}\n`.replace(/<\/script/gi,'<\\/script');
fs.writeFileSync(out,swap(read('index.html'),/<script type="module" src="house\.js"[^>]*><\/script>/,`<script type="module">\n${code}</script>`,'the house.js script tag in index.html'));
console.log(out);
