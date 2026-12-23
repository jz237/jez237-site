import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {openBrowser,loader,evidence,dist,gpuName,project} from './browser.mjs'
import {serve} from './server.mjs'
import assert from 'node:assert/strict'
const id=readFileSync(resolve(dist,'index.html'),'utf8').match(/data-build="(\w+)"/)[1]
const site=serve(0)
const {browser,page,errors}=await openBrowser()
try{
  const bundle=await build({absWorkingDir:project,entryPoints:['test/caps.js'],bundle:true,write:false,loader})
  const url='http://127.0.0.1:'+site.address().port+'/'
  await page.route(url,route=>route.fulfill({status:200,contentType:'text/html',body:'<canvas></canvas>'}))
  await page.goto(url)
  const gpu=await gpuName(page),results=[]
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for(const small of [true,false]){
    const report=await page.evaluate(small=>checkCaps(small),small)
    results.push(report)
    console.log(JSON.stringify(report))
  }
  assert.deepEqual(errors,[])
  if(process.env.EVIDENCE){
    mkdirSync(evidence,{recursive:true})
    writeFileSync(resolve(evidence,'caps.json'),JSON.stringify({build:id,gpu,results},null,2))
  }
  for(const q of results){
    assert.equal(q.gl,0)
    assert.deepEqual(q.count,q.expected)
    assert.equal(q.bad,0)
    assert.equal(q.maxPower,0)
    assert.ok(q.maxAngle<.00002)
    assert.ok(q.compare.every(c=>c.plate.every(v=>Math.abs(1-v.ratio)<.008 && v.error<.015)))
  }
}finally{await browser.close();site.close()}
