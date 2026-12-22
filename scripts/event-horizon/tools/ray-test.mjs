import {build} from 'esbuild'
import {openBrowser,loader,gpuName,project,evidence} from './browser.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const id=readFileSync(resolve(project,'../../demos/event-horizon/index.html'),'utf8').match(/data-build="(\w+)"/)[1]
mkdirSync(evidence,{recursive:true})
const {browser,page,errors}=await openBrowser()
try {
const bundle=await build({absWorkingDir:project,entryPoints:['test/gpu-check.js'],write:false,bundle:true,loader})
await page.setContent('<canvas></canvas>')
await page.addScriptTag({content:bundle.outputFiles[0].text})
const name=await gpuName(page)
console.log(id,name,browser.version())
const table=[]
for (const [a,r] of [[0,2],[0,6],...[30,10,6,3,2,1.6,1.2,.9,.8,.5,.42].map(r=>[.8,r])]){
  const row=await page.evaluate(([a,r,w])=>check(a,r,w),[a,r,+(process.argv[2]||1024)])
  if(!table.length)console.log(Object.keys(row).filter(k=>k!=='peakTest').join('  '))
  console.log(Object.values(row).filter(n=>typeof n!=='object').map(n=>typeof n==='number'?+n.toFixed(5):n).join('  '))
  console.log('peak',a,r,row.peakTest.g,row.peakTest.relative,row.peakTest.offset)
  table.push(row)
  if(errors.length)throw Error('Shader compilation failed')
}
writeFileSync(resolve(evidence,'gpu-physics.json'),JSON.stringify({build:id,gpu:name,browser:browser.version(),width:+(process.argv[2]||1024),trials:256,table},null,2))
const target=[42.1,24.2,7,17,24,35,42,46,51,null,57,63,65]
const frequency=[null,null,.80,.69,.63,.55,.50,.48,.44,null,.40,.37,.36]
for(const [i,q] of table.entries()){
  assert.equal(q.nan,0)
  assert.ok(q.peakTest.g>0&&q.peakTest.convergence<.02,'critical ray convergence')
  assert.ok(q.peakTest.relative<.001,'critical ray frequency')
  assert.equal(q.mismatch,0)
  if(target[i]!==null)assert.ok(Math.abs(q.radius-target[i])<(i<2?.1:1))
  if(frequency[i]!==null)assert.ok(Math.abs(q.behind-frequency[i])<.02)
}
}finally{await browser.close()}
