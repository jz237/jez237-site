// Check combinations of the seven controls against the measured editor space.
// The light paths depend on time and launch azimuth. Screen sizes affect only
// their projection, so reuse the solutions when switching viewport.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {dist,evidence,project} from './browser.mjs'
import {Voyage} from '../src/course.js'
import {decodeTable} from '../src/tables.js'
import {DEG,toDir,dot,cross,scale,plus} from '../src/kerr.js'

const read=(name,width=52)=>{
  const b=readFileSync(resolve(project,'assets',name+'.f64'))
  return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),width)
}

function projected(camera,lamps,w,h){
  const {yaw,pitch,roll,fov}=camera
  const forward=toDir(yaw,pitch),east=[Math.cos(yaw),0,-Math.sin(yaw)]
  const up=cross(forward,east),x=plus(scale(east,Math.cos(roll)),up,Math.sin(roll)),y=cross(forward,x)
  const k=h/2/Math.tan(.5*fov*DEG)
  return lamps.map(({d})=>[w/2+k*dot(x,d)/dot(forward,d),h/2-k*dot(y,d)/dot(forward,d)])
}


const layout=JSON.parse(readFileSync(resolve(evidence,'screens/layout.json')))
const build=readFileSync(resolve(dist,'index.html'),'utf8').match(/data-build="(\w+)"/)[1]
assert.equal(layout.build,build,'Run the layout test on this build first')
const report={
 build,cases:0,visible:0,hidden:0,minimum:[],errors:[],
 description:'Each launch at −5°, 0° and +5°. Image centres sampled every five seconds and projected inside the approximate viewing area from the measured control edges. Light paths are reused across screen sizes.',
 minG:Infinity,largest:0,smallest:Infinity
}

// layout.mjs rounds control edges to CSS pixels. Reserve the angle ruler
// where trial-controls.js displays it. Leave a margin for rounding error.
const views=layout.report.filter(s=>s.name==='align').map(({width:w,height:h,boxes})=>{
 const strip=boxes.find(([id])=>id.includes('SPREAD'))
 const editor=boxes.find(([id])=>id.includes('Reset all')&&id.includes('Replay'))
 assert(strip&&editor,'Expected instrument strip and launch editor at '+w+' × '+h)
 const top=strip[2]+strip[4],b=editor[2]
 const font=w<=700||h<=560?14:Math.min(23,Math.max(15,.0112*w))
 const bottom=b-(b-top>236 ? .72*font*3.15 : 0)
 const cutout={top,bottom,center:(bottom+top)/h*.5,room:(bottom-top)/h}
 const margin={w,h,pixels:Infinity}
 report.minimum.push(margin)
 return {w,h,cutout,margin}
})
assert(views.length>0)
const v=new Voyage(read('geodesics'),{approach:read('approach'),station:read('station',59)})
v.start('alignment')
const a=v.test,solve=a.solve.bind(a),cache=new Map()
a.solve=(q,t)=>{
  if(!cache.has(t))cache.set(t,solve(q,t))
  return cache.get(t)
}
const count=3**7,[begin,end]=v.range
report.times=Array.from({length:13},(_,i)=>begin+(end-begin)*i/12)
for(let c=0;c<count;c++){
  cache.clear()
  for(let i=0,n=c;i<7;i++,n=Math.floor(n/3))a.adjust(i,5*((n%3)-1))
  const lenses=new Map()
  for(const t of report.times){
    v.seek(t)
    for(const {w,h,cutout,margin} of views){
      v.aspect=w/h
      v.cutout=cutout
      const s=a.view(v)
      if(t===begin)lenses.set(cutout,s.camera.fov)
      assert.equal(lenses.get(cutout),s.camera.fov)
      if(t===420){
        report.largest=Math.max(report.largest,s.angle)
        report.smallest=Math.min(report.smallest,s.angle)
      }
      assert.equal(s.lamps.length,7)
      const pts=projected(s.camera,s.lamps,w,h)
      for(const [i,[x,y]] of pts.entries()){
        const p=Math.min(x,w-x,y-cutout.top,cutout.bottom-y),l=s.lamps[i]
        assert(l.g>0&&l.em<s.F.t)
        report.minG=Math.min(report.minG,l.g)
        if(p<margin.pixels)Object.assign(margin,{pixels:p,angles:[...a.delta],lamp:i+1,t})
        if(p>0)report.visible++
        else{
          report.hidden++
          if(report.errors.length<10)report.errors.push({w,h,t,i,x,y,angles:[...a.delta]})
        }
      }
    }
  }
  report.cases++
}
const minimum=Math.min(...report.minimum.map(q=>q.pixels))
report.pass=report.visible===7*views.length*report.times.length*count&&report.hidden===0&&minimum>2
writeFileSync(resolve(evidence,'mixed-launches.json'),JSON.stringify(report,null,2))
console.log('Launch combinations',count,'projected centres',report.visible,'clipped',report.hidden,'minimum margin',minimum.toFixed(2))
assert(report.pass)
