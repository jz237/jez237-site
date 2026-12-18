// Detect transverse, non-neighbour intersections on the actual indexed cuff.
// Segment/triangle crossings; touching, shared edges and coplanar contacts excluded.
import {T,V} from '../app/core.js'
import {Ribbon} from '../app/rig.js'
import {Cuff} from '../app/cuff.js'
import {conduct,memory} from '../app/director.js'
import {writeFile} from 'node:fs/promises'
const rig=new Ribbon(),cuff=new Cuff(new T.Group(),{mapBio:{value:null}},rig)
const g=cuff.sleeve.geometry,idx=g.index.array,p=g.attributes.position
const stride=g.parameters.widthSegments+1,height=g.parameters.heightSegments
const ray=new T.Ray(),o=V()
function cuts(a,b,triangle){
  ray.origin.copy(a);ray.direction.subVectors(b,a)
  const q=ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,o)
  if(!q)return false
  let k=o.sub(a).dot(ray.direction)/ray.direction.lengthSq()
  return k>1e-5&&k<.99999
}
function crosses(a,b){
 return cuts(a.a,a.b,b)||cuts(a.b,a.c,b)||cuts(a.c,a.a,b)||cuts(b.a,b.b,a)||cuts(b.b,b.c,a)||cuts(b.c,b.a,a)
}
function check(f,chord=[.52,.86]){
 let s=conduct(f,f,{...memory(),chord,learned:true});rig.update(s);cuff.update(s)
 if(!cuff.group.visible)return
 let points=Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i))
 let faces=[]
 for(let i=0;i<idx.length;i+=3){
  let a=points[idx[i]],b=points[idx[i+1]],c=points[idx[i+2]]
  faces.push({a,b,c,i:i/3,col:Math.floor(i/6)%(stride-1),row:Math.floor(i/6/(stride-1)),
   minX:Math.min(a.x,b.x,c.x),maxX:Math.max(a.x,b.x,c.x),minY:Math.min(a.y,b.y,c.y),maxY:Math.max(a.y,b.y,c.y),minZ:Math.min(a.z,b.z,c.z),maxZ:Math.max(a.z,b.z,c.z)})
 }
 const hist={},hits=new Set()
 faces.sort((a,b)=>a.minX-b.minX)
 for(let i=0;i<faces.length;i++){
  let A=faces[i]
  for(let j=i+1;j<faces.length;j++){
   let B=faces[j];if(A.maxX<B.minX)break
   if(A.maxZ<B.minZ||B.maxZ<A.minZ||A.maxY<B.minY||B.maxY<A.minY)continue
   let x=Math.abs(A.col-B.col),y=Math.abs(A.row-B.row)
   if(y<=1&&(x<=1||x>=stride-2))continue
   if(crosses(A,B)){
     hits.add(A.i);hits.add(B.i)
     let key=Math.floor(Math.min(A.row,B.row)/10)+'-'+Math.floor(Math.max(A.row,B.row)/10)
     hist[key]=(hist[key]||0)+1
   }
  }
 }
 let regions=Object.entries(hist).sort((a,b)=>b[1]-a[1]).slice(0,5)
 const out={f,chord,triangles:faces.length,involved:hits.size,regions}
 if(hits.size||process.argv.length>2)console.log(f,hits.size,'/',faces.length,regions.map(k=>k.join(':')).join(' '))
 return out
}
const chosen=process.argv.slice(2).map(Number)
const data=[]
if(chosen.length){for(let f of chosen)data.push(check(f))}
else for(let chord of [[.52,.86],[.18,.18],[1.9,2.05]]){
 const drop=conduct(360,360,{...memory(),chord,learned:true}).third
 for(let f of [354,357,361,365,369,372,378,383,386.4,389,393.8,397,399,410,412,417,420,422])data.push(check(f,chord))
 for(let i=-1;i<=21;i++)data.push(check(+(drop+i*.145).toFixed(4),chord))
}
console.log('Poses:',data.length,'affected:',data.filter(v=>v?.involved).length,'maximum:',Math.max(...data.map(v=>v?.involved||0)))
if(!chosen.length)await writeFile('review/fold.json',JSON.stringify(data,null,2))
if(!chosen.length&&data.some(row=>row?.involved))throw Error('Unexpected transverse contact on the rolling cuff')
