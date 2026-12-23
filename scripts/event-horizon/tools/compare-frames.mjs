// Compare matching full-resolution captures, including rare outliers.
// node tools/compare-frames.mjs previous-evidence-folder [views] [check]
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {readdirSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'
import {evidence} from './browser.mjs'
const [old,...dirs]=process.argv.slice(2)
assert.ok(old,'Expected the reference capture folder')
assert.notEqual(resolve(old),resolve(evidence))
if(!dirs.length)dirs.push('views')
const result={count:0,values:0,changed:0,over:0,peak:0,sum:0,frames:{}}
const decode=file=>sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true})
for(const dir of dirs){
  const list=root=>readdirSync(resolve(root,dir)).filter(f=>f.endsWith('.png')).sort()
  const frames=list(evidence)
  assert.ok(frames.length>0)
  assert.deepEqual(frames,list(old))
  for(const file of frames){
    const name=dir+'/'+file
    const [{info,data:a},{info:other,data:b}]=await Promise.all([old,evidence].map(root=>decode(resolve(root,name))))
    const {width,height,channels}=info
    assert.equal(channels,3)
    assert.equal(width,other.width)
    assert.equal(height,other.height)
    assert.equal(a.length,b.length)
    let peak=0,pos=0,sum=0,changed=0,over=0
    for(let i=0;i<a.length;i++){
      const d=Math.abs(a[i]-b[i])
      if(d>peak){pos=i;peak=d}
      if(d)changed++
      if(d>5)over++
      sum+=d
    }
    const mean=sum/a.length
    const xy=peak?[Math.floor(pos/3)%width,Math.floor(pos/(3*width))]:null
    result.frames[name]={width,height,changed,over,mean,peak,xy}
    result.count++
    result.values+=a.length
    result.sum+=sum
    result.peak=Math.max(peak,result.peak)
    result.changed+=changed
    result.over+=over
    console.log(name,mean.toFixed(6),'peak',peak,'at',xy,'above 5',over)
  }
}
result.mean=result.sum/result.values
result.exactPercent=100*(1-result.changed/result.values)
writeFileSync(resolve(evidence,'startup-images.json'),JSON.stringify(result,null,2)+'\n')
console.log(result.count,'frames',result.exactPercent.toFixed(6)+'% exact, mean',result.mean.toFixed(6),'peak',result.peak)
for(const [key,x] of Object.entries(result.frames))assert.ok(x.mean<.01&&x.over/(3*x.width*x.height)<.0001,key)
