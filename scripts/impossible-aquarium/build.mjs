import {build} from 'esbuild';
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
const worker=await build({entryPoints:['src/nursery-worker.js'],alias:{three:'three/src/Three.Core.js'},bundle:true,write:false,minify:true,format:'iife',target:'es2021',loader:{'.gz':'empty','.webp':'empty'}});
const result=await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'], bundle:true, minify:!dev,
  target:'es2021', write:false, legalComments:'inline', format:'iife',
  loader:{'.bin':'base64','.webp':'dataurl','.woff2':'dataurl','.gz':'base64'},
  plugins:hosted?[split]:[],define:{DEV: JSON.stringify(dev),REEF_WORKER:JSON.stringify(worker.outputFiles[0].text)}});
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
if(hosted){
 const code=result.outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,x=>x.replaceAll('\t','  '));
 const js=asset('reef',code,'.js');
 const preload=['<link rel="preload" as="script" href="'+js+'" fetchpriority="high">',...early.sort().map(url=>'<link rel="preload" as="fetch" crossorigin href="'+url+'">')];
 // Discover the texture transfers while the main script is in flight.
 // Keep the decoder's fetch mode and allow the mesh payloads to lead.
 for(const url of skins.sort())preload.push('<link rel="preload" as="fetch" crossorigin fetchpriority="low" href="'+url+'">');
 html=html.replace('</head>',()=>preload.join('\n')+'\n</head>').replace('<script>/*JS*/</script>',()=>'<script defer src="'+js+'" onerror="document.body.dataset.error=1;document.getElementById(\'reload\').onclick=()=>location.reload();document.getElementById(\'notice\').textContent=\'Could not load the reef. Reload to try again.\'"></script>');
}else html=html.replace('/*JS*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
write(path.join(dest,'index.html'),html.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,x=>x.replaceAll('\t','  ')));
console.log('Built',dest,(Buffer.byteLength(html)/1048576).toFixed(2),'MB');
