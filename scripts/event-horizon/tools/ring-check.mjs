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
  const spinSweep=process.argv[3]==='--spins'
  const rotated=process.argv[3]==='--rotated'
  // The smaller detector uses a native first pass. The others use the
  // player's coarser first pass, including on an odd-sized canvas.
  const cases=rotated?[
    {r:24,w:1920,h:1080,camera:{yaw:.038,pitch:-.019,roll:-.074,fov:22}},
    {r:8,w:1920,h:1080,camera:{yaw:-.019,pitch:.024,roll:-.1,fov:62}},
    {r:24,w:1365,h:767,camera:{yaw:-.013,pitch:.009,roll:.11,fov:24}},
    {r:8,w:923,h:483,stride:1,camera:{yaw:-.013,pitch:.009,roll:.11,fov:71}}
  ]:spinSweep?[
    ...[0,.5,.9,.95].map(spin=>({r:8,w:1280,h:720,spin,tapCount:1})),
    {r:8,w:1280,h:720,spin:.99},{r:24,w:1440,h:810,spin:.99}
  ]:process.argv[3]?JSON.parse(process.argv[3]):[{r:24,w},{r:8,w}]
  const rows=[],offsets=[]
  for(const config of cases){
    const trial=await page.evaluate(c=>ringCheck(c),config)
    for(const row of trial){
      const valid=row.checks.filter(q=>q.err)
      const pct=(field,p)=>valid.map(q=>q.err[field]).sort((a,b)=>a-b)[Math.floor(p*valid.length)]
      row.summary={n:row.checks.length,found:valid.length,medPosition:pct('position',.5),worstPosition:pct('position',.99999),
        medDelay:pct('delay',.5),medG:pct('g',.5),worstDelay:pct('delay',.99999),worstG:pct('g',.99999)}
      console.log(row.spin,row.r,row.layer,row.tap,row.count,row.missed,row.absent.length,JSON.stringify(row.summary))
      ;(row.tap?offsets:rows).push(row)
    }
  }
  const paired=[]
  if(!process.argv[3] && w===2048){
    // Frozen detector coordinates and previous GPU positions.
    // Compare both builds to the same refined Cartesian reference.
    const original=JSON.parse(readFileSync(resolve(project,'test/ring-baseline.json')))
    for(const {r,layer,positions} of original.samples){
      const row=rows.find(q=>q.layer===layer&&q.r===r)
      const comparisons=positions.map(([x,y,px,py])=>{
        const hit=row.checks.find(p=>p.x===x&&p.y===y)
        assert.ok(hit?.err,'Lost previous hit at '+[x,y])
        const [u,v]=hit.ref
        const before=Math.hypot(u-px,v-py)/Math.hypot(u,v)
        return {x,y,before,after:hit.err.position}
      })
      const worst=comparisons.reduce((a,b)=>a.before>b.before?a:b)
      const afterMax=Math.max(...comparisons.map(p=>p.after))
      paired.push({build:original.build,r,layer,n:positions.length,worst,afterMax})
      assert.ok(afterMax<worst.before*.05)
    }
  }
  if(process.env.EVIDENCE){
    mkdirSync(evidence,{recursive:true})
    const output=rotated?'ring-rotated.json':spinSweep?'ring-spins.json':'rings.json'
    writeFileSync(resolve(evidence,output),
      JSON.stringify({build:id,gpu,browser:browser.version(),w:spinSweep||rotated?undefined:w,rows,offsets,paired},null,2))
  }
  assert.deepEqual(errors,[])
  const all=[...rows,...offsets]
  assert.ok(rows.some(row=>row.layer===5 && row.count>0))
  for(const row of all){
    assert.equal(row.invalid,0)
    assert.equal(row.absent.length,0)
    assert.equal(row.missed,0)
    if(!row.count)continue
    const q=row.summary
    assert.equal(q.found,q.n)
    if(row.layer===5)assert.ok(row.checks.every(p=>p.convergence))
    assert.ok(q.medPosition<.0001 && q.worstPosition<.001 && q.medG<.0001,
      JSON.stringify({spin:row.spin,r:row.r,layer:row.layer,tap:row.tap,...q}))
  }
}finally{await browser.close()}
