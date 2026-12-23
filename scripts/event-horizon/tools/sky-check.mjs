import {build} from 'esbuild'
import {openBrowser,loader,gpuName,project,evidence} from './browser.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const id=readFileSync(resolve(project,'../../demos/event-horizon/index.html'),'utf8').match(/data-build="(\w+)"/)[1]
const {browser,page,errors}=await openBrowser()
try {
 const bundle=await build({absWorkingDir:project,entryPoints:['test/sky-check.js'],write:false,bundle:true,loader})
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const gpu=await gpuName(page)
 const table=await page.evaluate(()=>skyCheck())
 assert.deepEqual(errors,[])
 const stats=items=>{
   const a=items.map(i=>i.seconds).sort((x,y)=>x-y)
   return {n:a.length,median:a[Math.floor(a.length/2)],p95:a[Math.floor(.95*a.length)],max:a.at(-1)}
 }
 const summary={all:stats(table),sources:stats(table.filter(x=>x.index<5)),convergence:Math.max(...table.map(x=>x.convergence))}
 console.log(id,gpu,summary)
 console.log(table.toSorted((a,b)=>b.seconds-a.seconds).slice(0,3))
 if(process.env.EVIDENCE){
   mkdirSync(evidence,{recursive:true})
   writeFileSync(resolve(evidence,'sky-time.json'),JSON.stringify({build:id,gpu,browser:browser.version(),summary,table},null,2))
 }
 assert.ok(table.length>=120 && summary.sources.n>=42)
 assert.ok(summary.convergence<1e-4 && summary.sources.p95<.12 && summary.all.p95<1.5)
}finally{await browser.close()}
