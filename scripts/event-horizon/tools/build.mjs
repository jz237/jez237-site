import {build} from 'esbuild'
import {resolve} from 'node:path'
import {copyFileSync,readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync} from 'node:fs'
import {loader,project,dist} from './browser.mjs'
import {createHash} from 'node:crypto'
import {packData} from './pack-data.mjs'
const path=p=>resolve(project,p)
mkdirSync(dist,{recursive:true})
const worker=await build({absWorkingDir:project,entryPoints:['src/stellar-worker.js'],bundle:true,
  format:'esm',target:['es2022'],minify:true,legalComments:'none',write:false})
const physics=worker.outputFiles[0].contents
const projector=(await build({absWorkingDir:project,entryPoints:['src/projector-worker.js'],bundle:true,
  format:'iife',target:['es2022'],minify:true,legalComments:'none',write:false})).outputFiles[0].contents
const result=await build({absWorkingDir:project,entryPoints:['src/main.js'],bundle:true,format:'esm',target:['es2022'],minify:true,
  legalComments:'none',loader,write:false})
// Normalize whitespace in Three's embedded shader strings.
const code=Buffer.from(result.outputFiles[0].text.replace(/^[ \t]+/gm,'').replace(/[ \t]+$/gm,''))
const digest=createHash('sha256')
for(const p of [...readdirSync(path('assets')).sort().map(x=>'assets/'+x),'src/index.html','src/style.css']) {
  digest.update(readFileSync(path(p)))
}
const flight=packData(path('assets'))
const id=digest.update(flight).update(physics).update(projector).update(code).digest('hex').slice(0,12)
for(const key of readdirSync(path('assets')))copyFileSync(path('assets/'+key),resolve(dist,key))
writeFileSync(resolve(dist,'flight.bin'),flight)
writeFileSync(resolve(dist,'stellar.js'),physics)
writeFileSync(resolve(dist,'projector.js'),projector)
writeFileSync(resolve(dist,'fall.js'),code)
writeFileSync(resolve(dist,'fall.css'),readFileSync(path('src/style.css')))
writeFileSync(resolve(dist,'index.html'),readFileSync(path('src/index.html'),'utf8').replaceAll('BUILD_ID',id))
console.log('Built Event Horizon',id,(code.length/1024).toFixed(0),'KiB')
