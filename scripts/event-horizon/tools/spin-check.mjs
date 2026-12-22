import {solveFall,lookup} from '../src/tables.js'
import {spread} from '../src/lantern-paths.js'
import {makeFall} from '../src/kerr.js'
import assert from 'node:assert/strict'
const start=Date.now(),trouble=[]
const low=Number(process.argv[2]??0),high=Number(process.argv[3]??99)
let worst=0
for(let i=low;i<=high;i++){
  const a=i/100
  try{
    const f=makeFall(a),r=solveFall(a,true)
    assert.ok(r.flat().every(Number.isFinite),'Bad number')
    const x=spread(lookup(r,0).lamps)
    assert.ok(x<.05,'Crossing: '+x)
    assert.ok(Math.abs(f.atRadius(Math.max(.05,f.marks.inner)).tau-r.at(-1)[0])<1e-7)
    if(x>worst)worst=x
  }catch(e){
    console.error('spin',a,e.message)
    trouble.push(a)
  }
}
console.log({count:high-low+1,failed:trouble,worstDegrees:worst,seconds:(Date.now()-start)*.001})
if(trouble.length)process.exitCode=1
