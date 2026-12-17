// Regenerate the small per-colony seed table from the full placement
// algorithm after changing the limestone or the growth rules.
import {build} from 'esbuild';
import fs from 'node:fs';
const {outputFiles:[{text}]}=await build({
 stdin:{contents:`
 import {Group} from 'three';
 import {geology} from './src/geology.js';
 import {plant} from './src/coral.js';
 import {lighting} from './src/light.js';
 export async function run(mobile){
    const w={mobile,land:new Group(),U:lighting(),packing:true,record:[]};
    const stone=await geology(w);
    plant(w,stone);
    return w.record;
 }
 `,resolveDir:process.cwd()},
 write:false,bundle:true,minify:true,platform:'node',format:'esm',
 loader:{'.gz':'base64'},define:{'location.search':'""'}});
const {run}=await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'));
const desk=await run(false),phone=await run(true);
console.log(desk.length,phone.length,JSON.stringify(desk)===JSON.stringify(phone));
const json=JSON.stringify(desk)===JSON.stringify(phone)?{both:desk}:{desk,phone};
const file='src/data/layout.json',content=JSON.stringify(json).replaceAll('],[','],\n[')+'\n';
if(process.argv.includes('--check')){
 if(fs.readFileSync(file,'utf8')!==content)throw Error('Regenerate with node art/layout.mjs');
}else fs.writeFileSync(file,content);
