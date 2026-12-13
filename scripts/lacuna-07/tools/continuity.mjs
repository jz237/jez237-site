// Material continuity and memory checks. No window, camera or device APIs.
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {Pigment} from '../app/control.js'
import {ridgePoint} from '../app/maps.js'
import {memory,conduct} from '../app/director.js'
import {V} from '../app/core.js'
let largest=0
for(let i=0;i<35;i++){
 let a=ridgePoint(i,1),b=ridgePoint(i+1,0)
 largest=Math.max(largest,Math.hypot(a[0]-b[0],a[1]-b[1]))
}
assert(largest<1e-9)
const c={canvas:{width:2048,height:768},lines:[],clearRect(){this.lines=[]},moveTo(x,y){this.fluid.push([x,y])},lineTo(x,y){this.fluid.push([x,y])},beginPath(){this.fluid=[]},stroke(){this.lines.push([this.strokeStyle,this.fluid])}}
let ui=new Pigment({ctx:c,ink:{}}),m=memory()
let test=(f)=>{
  ui.render(m,conduct(f,f,m))
  return c.lines.filter(([col])=>col==='#000067').map(([,line])=>[line.length,line.at(-1)?.[1]])
}
let none=test(510);assert(none.length===1&&none[0][0]>70)
assert(m.paths.length===0&&m.wipePath.length===0&&m.history.length===0)
for(let j=0;j<8;j++)ui.add(m,V(.03*j-.12,.014*j-.044,.91),337+.08*j+(j>3?.65:0),!j)
const before=JSON.stringify(m.paths),during=[test(502.8),test(506)]
assert(during[0][0][0]===4&&during[1][0][0]===4)
const tail=[test(512.1),test(515),test(517.9)]
assert(tail[0][1][0]<tail[1][1][0]&&tail[1][1][0]<tail[2][1][0])
assert(tail.at(-1)[1][1]>iH(.94))
function iH(h){return (.5+.425*h)*c.canvas.height}
assert(JSON.stringify(m.paths)===before)
assert(!test(525).length)
let z=0
for(let i=0;i<25;i++)for(let j=0;j<196;j++){
  z+=.04;let p=V(.1,.1,.891)
  ui.rememberWipe(m,p,z);ui.add(m,p,z,j===0)
}
assert(m.wipePath.length===154&&m.paths.length===4&&m.paths.every(p=>p.length===154))
const out={maxWhorlSeparationInTexels:largest,noInputStoredAsGesture:false,pauseCounts:during.map(a=>a[0][0]),continuedStroke:tail.map(a=>a[1][0]),maxRememberedPaths:m.paths.length,maxPointsPerPath:m.wipePath.length}
console.log(out)
await writeFile('review/continuity.json',JSON.stringify(out,null,2))
