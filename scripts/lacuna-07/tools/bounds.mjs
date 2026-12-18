import {T,V,cos,sin,PI} from '../app/core.js'
import {Ribbon} from '../app/rig.js'
import {conduct,memory} from '../app/director.js'
import {flesh} from '../app/tissue.js'
const g=new T.Group(),rig=new Ribbon(),p=V()
flesh(g,{})
let hist=g.children.map(o=>({n:o.geometry.attributes.position.count,layer:o.renderOrder,r:0,y:0,out:0}))
for(let f of [12,42,56,69,78,129,148,187,225,261,271,321,349,360,372,381,386,393,400,403.5,405.4,408,414,432,446,453,460,466,469,470,471,506,512,515,517,526,565,601,615]){
 let m=memory();if(f%2===0)m.attention=1
 let s=conduct(f,f,m)
 rig.update(s)
 for(let [k,obj] of g.children.entries()){
  let a=obj.geometry.attributes.position,q=obj.geometry.attributes.tags
  for(let i=0;i<a.count;i+=7){
   let A=a.getX(i),b=a.getY(i),r=a.getZ(i),free=q.getY(i)
   let drift=sin(4*A-s.t*1.45+free*2)+.39*sin(A*7+s.t*.67-free*4)
   b+=free*.092*drift;r+=free*.056*sin(A*5+s.t*1.1+free)
   rig.at(A,b,r,p)
   let d=Math.hypot(p.x,p.z),h=Math.abs(p.y),w=hist[k]
   if(!isFinite(d+h))throw Error('Nonfinite')
   if(d>w.r){w.r=d;w.at=f}if(h>w.y){w.y=h;w.atY=f}
   if(d>.883||h>.99)w.out++
  }
 }
}
console.log(hist)
