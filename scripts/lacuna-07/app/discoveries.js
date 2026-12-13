import {T,V,sin,cos,TAU,PI,smooth,clamp,mix,group,mesh,bell,gate} from './core.js'
import {Braid} from './water.js'
import {eyeBatch} from './eyes.js'
import {std,basic} from './set.js'
// Tentative palps unfold only after the operator has stood still. A second sensory vocabulary is
// committed to the cuff by successive performances of the same rhythm.
export class Discoveries{
 constructor(g,u,rig){
  this.rig=rig
  this.buds=group(g)
  this.stalk=new Braid(this.buds,11,22,.00185,std(0xb28b68,.23,.24,{emissive:0x190a03}))
  this.lenses=eyeBatch(this.buds,u,5,19)
  this.knots=new T.InstancedMesh(new T.SphereGeometry(1,18,12),std(0xc67244,.34,.21,{emissive:0x552207}),9)
  this.knots.frustumCulled=false;g.add(this.knots)
  this.nodes=new T.InstancedMesh(new T.SphereGeometry(1,13,10),basic(0xffce85,1.3),43)
  this.nodes.frustumCulled=false;g.add(this.nodes)
 }
 update(s,m){
  let growth=s.still*(1-s.flatten),t=s.t,M=new T.Matrix4()
  let e=this.rig.basis(2.48,2.78,1.04)
  this.buds.visible=growth>.03
  if(this.buds.visible){
   const tip=(p,k,v)=>{
    let f=(k-5)/5
    p.copy(e.p).addScaledVector(e.x,f*(.027+.118*v*v*growth)+v*.019*sin(5*v+k*.31+t))
     .addScaledVector(e.y,(-.12+.068*sin(k*2.3))*growth*v)
     .addScaledVector(e.z,growth*v*(.174+.023*sin(t*1.7-k*.53))+v*.026)
   }
   this.stalk.update(tip,(k,v)=>growth*(1.-.65*v))
   for(let i=0;i<5;i++){
    let p=V();tip(p,i*2+1,1)
    let size=growth*(.012+.004*sin(3*i))
    M.makeBasis(e.x,e.y,e.z).scale(V(size,size,size)).setPosition(p)
    this.lenses.put(i,M,smooth(.47,.97,growth),i/5,1,.71)
   }
   this.lenses.done()
  }
  this.knots.visible=!!m.pattern&&s.flatten<.2
  if(this.knots.visible){
   for(let i=0;i<9;i++){
    let a=1.11+i*.088,b=1.1+.41*sin(i*1.93),size=.009+.008*s.beats[i%3]
    M.makeScale(size,size*.73,size).setPosition(this.rig.at(a,b,1.037));this.knots.setMatrixAt(i,M)
   }
   this.knots.instanceMatrix.needsUpdate=true
  }
  let l=m.backlit||0
  this.nodes.visible=l>.03&&s.flatten<.2
  if(this.nodes.visible){
   for(let i=0;i<43;i++){
    let a=i*TAU/43,b=2.64+.41*sin(3*a)
    let r=(.003+.005*bell(Math.atan2(sin(a-t*1.4),cos(a-t*1.4)),0,.46))*l
    this.nodes.setMatrixAt(i,M.makeScale(r,r*1.3,r).setPosition(this.rig.at(a,b,1.061)))
   }
   this.nodes.instanceMatrix.needsUpdate=true
  }
 }
}
