import {build} from 'esbuild';
import {edges,stock,samples} from './bake.mjs';
import {gunzipSync} from 'node:zlib';
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const dest=process.argv[2]||'build';
const dev=process.argv.includes('--dev');
const hosted=process.argv.includes('--site');
const early=[],skins=[];
function asset(name,bytes,ext){
 const digest=createHash('sha256').update(bytes).digest('hex').slice(0,16);
 const file='load/'+name+'-'+digest+ext;
 mkdirSync(path.join(dest,'load'),{recursive:true});
 write(path.join(dest,file),bytes);
 return './'+file;
}
const split={name:'cache-reef',setup(ctx){
 ctx.onLoad({filter:/\.gz$|[/\\]skins[/\\].*\.webp$/},({path:file})=>{
   const {name,ext}=path.parse(file);
   const url=asset(name,read(file),ext==='.gz'?'.bin':ext);
   if(ext==='.gz')early.push(url);else skins.push(url);
   return {contents:'export default '+JSON.stringify(url),loader:'js'};
 });
}};
// Bake just the sampled anchor vertices, without shipping a second
// copy of the reef. Preserve decode()'s quantization and float rounding.
const layout=JSON.parse(read('src/data/layout.json','utf8')).both;
function anchors(){
 if(!layout)return 'null';
 const b=gunzipSync(read('src/data/stone.gz')),n=b.readUInt32LE(0);
 return JSON.stringify(layout.flatMap(([,i])=>{
   const row=i/3;
   return [0,1,2].map(k=>b.readInt16LE(8+2*(row+k*n))).concat(
     b.readInt8(8+6*n+row),b.readInt8(8+7*n+row));
 }));
}
// Ray broad phase for the static rock. Preserve triangle order and
// use the original quantized coordinates for bit-exact AABBs.
function bounds(){
 const b=gunzipSync(read('src/data/stone.gz')),n=b.readUInt32LE(0),m=b.readUInt32LE(4)*3;
 const offset=8+9*n,stride=288;
 const boxes=new Int16Array(Math.ceil(m/stride)*6);
 let vertex=0;
 for(let i=0;i<m;i++){
   const j=offset+i,base=6*Math.floor(i/stride);
   vertex+=b[j]|b[j+m]<<8|b[j+2*m]<<16|b[j+3*m]<<24;
   if(vertex<0||vertex>=n)throw Error('Bad stone index');
   for(let k=0;k<3;k++){
     const a=b.readInt16LE(8+2*(vertex+k*n)),q=base+k;
     if(i%stride===0||a<boxes[q])boxes[q]=a;
     if(i%stride===0||a>boxes[q+3])boxes[q+3]=a;
   }
 }
 return JSON.stringify(Buffer.from(boxes.buffer).toString('base64'));
}
const key=createHash('sha256');
for(const name of ['data/stone.gz','geology.js','lip.js','erosion.js','base.js'])key.update(read('src/'+name));
const MESH_REV=JSON.stringify(key.digest('hex').slice(0,18));
const beachKey=createHash('sha256');
for(const name of ['fragments','shells','foothold','tissue','wrack','scoop'])beachKey.update(read('src/'+name+'.js'));
beachKey.update(MESH_REV);
const BEACH_REV=JSON.stringify(beachKey.digest('hex').slice(0,18));
const residents=hosted?asset('stock',await stock(),'.bin'):'';
let bottom='';
const hits=hosted?asset('roots',await samples(bytes=>bottom=asset('bed',bytes,'.bin')),'.bin'):'';
const cuts=hosted?asset('edges',edges(),'.bin'):'';
// Derive the colony key from the tree-shaken construction code only.
// Pigment changes, animal rigs and tour edits do not invalidate it.
const plant=await build({stdin:{contents:"export {plant} from './src/coral.js';export {stoneQueries} from './src/geology.js';",resolveDir:process.cwd()},alias:{three:'three/src/Three.Core.js'},bundle:true,write:false,minify:true,format:'esm',target:'es2021',loader:{'.gz':'empty','.webp':'empty'}});
const colonyHash=createHash('sha256').update(plant.outputFiles[0].text).update(read('src/data/layout.json')).update(read('src/data/stone.gz')).digest('hex').slice(0,18);
const tiles=createHash('sha256');
for(const name of ['coquina','calcium','sclerites','ridges','base','fan-current'])tiles.update(read('src/'+name+'.js'));
const TILE_REV=JSON.stringify(tiles.digest('hex').slice(0,18));
const worker=await build({absWorkingDir:process.cwd(),define:{MESH_REV,TILE_REV},entryPoints:['src/nursery-worker.js'],alias:{three:'three/src/Three.Core.js'},bundle:true,write:false,minify:true,format:'iife',target:'es2021',loader:{'.gz':'empty','.webp':'empty'}});
const result=await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'], bundle:true, minify:!dev,
  target:'es2021', write:false, legalComments:'inline', format:'iife',
  loader:{'.bin':'base64','.webp':'dataurl','.woff2':'dataurl','.gz':'base64'},
  plugins:hosted?[split]:[],define:{REEF_ANCHORS:anchors(),REEF_BOXES:bounds(),MESH_REV,BEACH_REV,CORAL_REV:JSON.stringify(colonyHash),BAKED_STOCK:JSON.stringify(residents),BED_TABLE:JSON.stringify(bottom),HIT_TABLE:JSON.stringify(hits),EDGE_STREAM:JSON.stringify(cuts),DEV: JSON.stringify(dev),HOSTED_WORKER:JSON.stringify(hosted),REEF_WORKER:JSON.stringify(hosted?asset('nursery',worker.outputFiles[0].contents,'.js'):worker.outputFiles[0].text)}});
mkdirSync(dest,{recursive:true});
let css=read('src/style.css','utf8').replace(/url\((@fontsource[^)]+)\)/g,(_,name)=>{
  const buf=read('node_modules/'+name);
  if(hosted){
   const file=path.basename(name);
   write(path.join(dest,file),buf);
   return 'url('+file+')';
  }
  return 'url(data:font/woff2;base64,'+buf.toString('base64')+')';
});
const notices=['THREE-LICENSE.txt','DM-Sans-OFL.txt','Newsreader-OFL.txt'].map(file=>read('references/'+file,'utf8')).join('\n');
let html=read('src/index.html','utf8').replace('</body>',()=>'<!--\n'+notices.replaceAll('--','—')+'\n-->\n</body>').replace('/*CSS*/',()=>css);
for(const name of ['wide','tall']){
 const buffer=read('src/data/open-'+name+'.webp');
 const image=hosted?asset('open-'+name,buffer,'.webp'):'data:image/webp;base64,'+buffer.toString('base64');
 html=html.replace('OPEN_'+name,image);
}
if(hosted){
 const code=result.outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,x=>x.replaceAll('\t','  '));
 const js=asset('reef',code,'.js');
 const preload=['<link rel="preload" as="script" href="'+js+'" fetchpriority="high">',...early.sort().map(url=>'<link rel="preload" as="fetch" crossorigin href="'+url+'">')];
 // On eligible desktops the exact seabed is on the critical path.
 // Fetch it during script transfer with the same mode as inflate().
 preload.push('<script>(()=>{const n=navigator.connection;if(!(n?.saveData||n?.effectiveType&&n.effectiveType!=="4g"||matchMedia("(pointer: coarse)").matches||location.search.includes("procedural"))){const l=document.createElement("link");l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.href='+JSON.stringify(bottom)+';document.head.append(l)}})()</script>');
 // Discover the texture transfers while the main script is in flight.
 // Keep the decoder's fetch mode and allow the mesh payloads to lead.
 preload.push('<script>(()=>{const view=new URLSearchParams(location.search).get("view"),first=({tiny:["foliosa","micromussa","encrusted"],endless:["anthias","regal","limestone"],night:["lantern","limestone"]})[view]||["silver","aragonite"];for(const url of '+JSON.stringify(skins.sort())+'){const l=document.createElement("link");l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.fetchPriority=first.includes(url.split("/").pop().split("-")[0])?"auto":"low";l.href=url;document.head.append(l)}})()</script>');
 html=html.replace('</head>',()=>preload.join('\n')+'\n</head>').replace('<script>/*JS*/</script>',()=>'<script defer src="'+js+'" onerror="document.body.dataset.error=1;document.getElementById(\'reload\').onclick=()=>location.reload();document.getElementById(\'notice\').textContent=\'Could not load the reef. Reload to try again.\'"></script>');
}else html=html.replace('/*JS*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
write(path.join(dest,'index.html'),html.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,x=>x.replaceAll('\t','  ')));
if(hosted && path.resolve(dest)===path.resolve('../../demos/impossible-aquarium')){
 const {retainBundles}=await import('../retain_demo_bundles.mjs');
 retainBundles('impossible-aquarium',dest);
}
console.log('Built',dest,(Buffer.byteLength(html)/1048576).toFixed(2),'MB');
