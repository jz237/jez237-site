import {build} from 'esbuild'
import {openBrowser,loader,gpuName,project,evidence} from './browser.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const id=readFileSync(resolve(project,'../../demos/event-horizon/index.html'),'utf8').match(/data-build="(\w+)"/)[1]
const {browser,page,errors}=await openBrowser()
try {
 const bundle=await build({absWorkingDir:project,entryPoints:['test/ring-check.js'],write:false,bundle:true,loader})
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const gpu=await gpuName(page), w=Number(process.argv[2]||2048)
 const rows=[]
 for(const r of [24,8]){
   const trial=await page.evaluate(([r,w])=>ringCheck(r,w),[r,w])
   for(const row of trial){
     const valid=row.checks.filter(q=>q.err)
     const pct=(field,p)=>valid.map(q=>q.err[field]).sort((a,b)=>a-b)[Math.floor(p*valid.length)]
     row.summary={n:row.checks.length,found:valid.length,medPosition:pct('position',.5),worstPosition:pct('position',.999),
       medDelay:pct('delay',.5),medG:pct('g',.5)}
     console.log(r,row.layer,row.count,row.summary)
     rows.push(row)
   }
 }
 if(process.env.EVIDENCE){
   mkdirSync(evidence,{recursive:true})
   writeFileSync(resolve(evidence,'rings.json'),JSON.stringify({build:id,gpu,browser:browser.version(),w,rows},null,2))
 }
 assert.deepEqual(errors,[])
 assert.ok(rows.every(row=>!row.invalid))
 assert.ok(rows.some(row=>row.layer===5 && row.count>0))
 assert.ok(rows.every(row=>row.summary.found>=.9*row.summary.n &&
   row.summary.medPosition<(row.layer===4?.004:.025) && row.summary.medG<.01))
}finally{await browser.close()}
