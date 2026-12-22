import {build} from 'esbuild'
import {openBrowser,loader,gpuName,project,evidence} from './browser.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const {browser,page,errors}=await openBrowser()
try {
const bundle=await build({absWorkingDir:project,entryPoints:['test/gpu-check.js'],write:false,bundle:true,loader})
await page.setContent('<canvas></canvas>')
await page.addScriptTag({content:bundle.outputFiles[0].text})
const name=await gpuName(page)
console.log(name,browser.version())
const table=[]
for (const [a,r] of [[0,2],[0,6],...[30,10,6,3,2,1.6,1.2,.9,.8,.5,.42].map(r=>[.8,r])]){
  const row=await page.evaluate(([a,r,w])=>check(a,r,w),[a,r,+(process.argv[2]||1024)])
  console.log(Object.values(row).map(n=>typeof n==='number'?+n.toFixed(5):n).join('  '))
  table.push(row)
  if(errors.length)throw Error('Shader compilation failed')
}
writeFileSync(resolve(evidence,'gpu-physics.json'),JSON.stringify({gpu:name,browser:browser.version(),table},null,2))
}finally{await browser.close()}
