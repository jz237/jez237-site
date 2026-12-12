import {build} from 'esbuild';
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const dest=process.argv[2]||'build';
const dev=process.argv.includes('--dev');
const result=await build({entryPoints:['src/main.js'], bundle:true, minify:!dev,
  target:'es2021', write:false, legalComments:'inline', format:'iife',
  loader:{'.bin':'base64','.webp':'dataurl','.woff2':'dataurl','.gz':'base64'},
  define:{DEV: JSON.stringify(dev)}});
let css=read('src/style.css','utf8').replace(/url\((@fontsource[^)]+)\)/g,(_,name)=>'url(data:font/woff2;base64,'+read('node_modules/'+name).toString('base64')+')');
const notices=['THREE-LICENSE.txt','DM-Sans-OFL.txt','Newsreader-OFL.txt'].map(file=>read('references/'+file,'utf8')).join('\n');
const html=read('src/index.html','utf8').replace('</body>',()=>'<!--\n'+notices.replaceAll('--','—')+'\n-->\n</body>').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
mkdirSync(dest,{recursive:true});
write(path.join(dest,'index.html'),html.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,x=>x.replaceAll('\t','  ')));
console.log('Built',dest,(Buffer.byteLength(html)/1048576).toFixed(2),'MB');
