// Load the production geometry, collision fields and the animal simulation in Node.
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
const {outputFiles:[{text}]}=await build({
 stdin:{contents:`
 import * as T from 'three';
 import {v,key,mix} from './src/base.js';
 import {geology} from './src/geology.js';
 import {plant} from './src/coral.js';
 import {lighting} from './src/light.js';
 import {residents,clearOfReef} from './src/life.js';
 import {drifting,daylight} from './src/film.js';
 const w={mobile:process.env.PHONE==='1',U:lighting(),land:new T.Group(),fauna:new T.Group(),roam:0};
 w.reef=await geology(w);w.plants=plant(w,w.reef);
 ${process.argv[2].endsWith('art/colonies.js')?'':`
 import {reefLife as readGarden,grow as plantGarden} from './src/garden.js';
 w.U.coats={value:{}};
 w.garden=plantGarden(w,await readGarden());`}
 w.life=residents(w);
 import {partnership as partners} from './src/hosts.js';
 import {benthos as ledgeLife} from './src/benthos.js';
 if(w.garden){w.hosts=partners(w);w.benthos=ledgeLife(w)}
 const r=w.reef,L=w.life,d=p=>r.distance(p.x,p.y,p.z),gap=p=>r.sandGap(p.x,p.y,p.z);
 const round=x=>+x.toFixed(3),pt=p=>p.toArray().map(round);
 `+readFileSync(process.argv[2],'utf8'),resolveDir:process.cwd()},write:false,bundle:true,minify:true,platform:'node',format:'esm',
 loader:{'.gz':'base64'},define:{'location.search':'""'}});
await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'));
