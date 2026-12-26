import {build} from 'esbuild'
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
const dev=process.argv.includes('--qa')
const locate=createRequire(import.meta.url).resolve
const root=pkg=>pkg==='three'?dirname(dirname(locate(pkg))):dirname(locate(pkg))
const read=path=>readFileSync(path,'utf8').replaceAll('\r\n','\n')
const base=resolve('build')
const art=existsSync('assets/graphics')?'assets/graphics':'../../demos/level-one-forever/art'
const sound=existsSync('assets/sound')?'assets/sound':'../../demos/level-one-forever/sound'
mkdirSync(join(base,'art'),{recursive:true})
const copy=(from,to)=>copyFileSync(from,join(base,to))
const compile=async(file)=>build({entryPoints:['source/'+file+'.js'],format:'esm',bundle:true,treeShaking:true,minify:!dev,write:false,plugins:[{name:'glsl',setup(api){api.onLoad({filter:/\.glsl$/},a=>({contents:read(a.path),loader:'text'}))}}],supported:{'template-literal':false},target:['chrome105','safari16','firefox105'],define:{'import.meta.env.DEV':String(dev)},legalComments:'inline'})
const [result,studio]=await Promise.all([compile('main'),compile('studio')])
const js=result.outputFiles[0].contents,worker=studio.outputFiles[0].contents
if(!dev&&result.outputFiles[0].text.includes('window.playtest'))throw new Error('Test bridge in production bundle')
const css=read('source/tide.css')
const hash=createHash('sha256').update(js).update(worker).update(css).digest('hex').slice(0,10)
writeFileSync(join(base,'adventure.js'),js)
writeFileSync(join(base,'studio.js'),worker)
writeFileSync(join(base,'tide.css'),css)
writeFileSync(join(base,'keeper.svg'),read('source/keeper.svg'))
mkdirSync(join(base,'sound'),{recursive:true})
for(let file of readdirSync(sound))if(/\.(?:mp3|wav)$/.test(file))copy(join(sound,file),'sound/'+file)
for(let file of readdirSync(art))if(file.endsWith('.webp'))copy(join(art,file),'art/'+file)
for(let [name,style,key] of [['silkscreen','400','pixel'],['ibm-plex-mono','500','mono'],['space-grotesk','600','space']]){
  copy(join(root('@fontsource/'+name),'files',name+'-latin-'+style+'-normal.woff2'),'art/'+key+'.woff2')
}
const notices=['three','@fontsource/silkscreen','@fontsource/space-grotesk','@fontsource/ibm-plex-mono'].map(pkg=>pkg+'\n'+read(join(root(pkg),'LICENSE'))).join('\n\n')
writeFileSync(join(base,'licenses.txt'),notices.replace(/[ \t]+$/gm,'').trimEnd()+'\n')
let html=read('source/index.html').replace('adventure.js','adventure.js?v='+hash).replace('tide.css','tide.css?v='+hash)
writeFileSync(join(base,'index.html'),html)
console.log(hash,js.length,dev?'QA':'release')
