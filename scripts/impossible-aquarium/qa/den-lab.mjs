import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
let s=process.argv[2]||'qa/anatomy-path.js';
const {outputFiles:[{text}]}=await build({stdin:{contents:`
 import * as T from 'three';
 import {v,key,mix} from './src/base.js';
 import {geology} from './src/geology.js';
 import {lighting} from './src/light.js';
 import {octopus} from './src/octopus.js';
 import {toWorld,unpackDen} from './src/lair.js';
 const w={mobile:process.env.MOBILE==='1',U:lighting(),land:new T.Group(),fauna:new T.Group(),camera:new T.PerspectiveCamera(44,1,.013,115)};
 w.reef=await geology(w);
 const o=octopus(w,await unpackDen()),arms=o.arms.stages;
 const p=o.viewpoint(1.63);
 w.camera.position.copy(p.pos);w.camera.lookAt(p.aim);w.camera.updateMatrixWorld();
 const g=p=>o.local.gap(p.x,p.y,p.z),pt=p=>p.toArray().map(t=>Math.round(t*1000));
 `+readFileSync(s,'utf8'),resolveDir:process.cwd()},write:false,bundle:true,minify:true,platform:'node',format:'esm',
loader:{'.gz':'base64'},define:{'location.search':'""'}});
await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'));
