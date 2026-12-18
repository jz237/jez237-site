import {build} from 'esbuild'
import {readFile,writeFile,readdir} from 'node:fs/promises'
const read=path=>readFile(path,'utf-8'),url=async(p,type)=>'data:'+type+';base64,'+(await readFile(p)).toString('base64')
const s=await build({entryPoints:['app/main.js'],write:false,bundle:true,format:'iife',minify:true,target:'es2021',legalComments:'inline'})
let css=await read('app/style.css'),html=await read('index.html'),audio={}
for(let f of ['mono','serif'])css=css.replace('../assets/'+f+'.ttf',await url('assets/'+f+'.ttf','font/ttf'))
for(let f of (await readdir('audio')).sort())if(f.endsWith('.mp3'))audio[f.split('.')[0]]=await url('audio/'+f,'audio/mpeg')
let bundle='window.__clips='+JSON.stringify(audio)+';'+s.outputFiles[0].text
let licenses=await Promise.all(['node_modules/three/LICENSE','assets/instrumentserif-OFL.txt','assets/ibmplexmono-OFL.txt'].map(read))
html=html.replace(/<script type="importmap">.*?<\/script>/,'').replace('<link rel="stylesheet" href="app/style.css">',()=>'<style>'+css+'</style>').replace('<script type="module" src="app/main.js"></script>',()=>'<script>'+bundle.replace(/<\/script/gi,'<\\/script')+'</script>')
html+='\n<!--\n'+licenses.join('\n').replaceAll('--','—')+'\n-->\n'
// Canonicalize only leading shader indentation and line endings. Keep
// asset bytes, code, license language and all significant spaces intact.
html=html.replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,x=>x.replaceAll('\t','  '))
await writeFile('Lacuna.html',html)
console.log('Standalone build:',html.length,'characters')
