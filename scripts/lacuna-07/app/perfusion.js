import {T,V,TAU,PI,mesh,group,sin,cos,bell,clamp,smooth,mix,seed} from './core.js'
import {Braid} from './water.js'
import {std,basic} from './set.js'
// The pericardial nets lie on the same pleated source triangles as the scan.
// Their roots run into the existing main vessels rather than ending in air.
function surfacePoint(geo,u,v){
 let {widthSegments:w,heightSegments:h}=geo.parameters
 let p=geo.attributes.position,x=((u%1+1)%1)*w,y=(1-clamp(v,.002,.998))*h,i=Math.floor(x),j=Math.floor(y)
 let ix=j*(w+1)+i
 let a=V().fromBufferAttribute(p,ix),b=V().fromBufferAttribute(p,ix+1)
 let c=V().fromBufferAttribute(p,ix+w+1),d=V().fromBufferAttribute(p,ix+w+2)
 return a.lerp(b,x-i).lerp(c.lerp(d,x-i),y-j)
}
export class Perfusion{
 constructor(g,rig,centers,hearts,paths){
  this.rig=rig;this.hearts=hearts;this.paths=paths
  const rand=seed(5519),steps=34
  this.list=[];this.links=new Braid(g,42,steps,.0016,std(0x732914,.079,.283))
  this.lymph=new T.InstancedMesh(new T.SphereGeometry(1,9,7),std(0x491d09,.12,.23),42)
  this.lymph.frustumCulled=false;g.add(this.lymph)
  this.M=new T.Matrix4()
  for(let k=0;k<42;k++){
   let i=k%3,idx=Math.floor(k/3),a=centers[i][0]
   let far=idx%2===0?-1:1,fork=rand()*.145,dir=rand()-.5
   let seed=rand(),spread=idx/14+.045*sin(k*7)
   let path=paths[idx%2+1],root=path((a+far*(.22+rand()*.23))/TAU)
   let bed=Array.from({length:steps+1},(_,j)=>{
    let f=j/steps,h=clamp((f-.205)/.795)
    let v=far>0?.88-.791*h:.133+.81*h
    let u=spread+.21*dir*sin(h*PI)+.028*cos(15*h+7*i+2*k)+.01*sin(h*35+k)
    return surfacePoint(hearts[i].geometry,u,v).multiplyScalar(1.008)
   })
   this.list.push({i,root,bed,start:V(),seed})
  }
 }
 update(s){
  const {list,hearts,rig,M}=this
  this.lymph.visible=this.links.obj.visible=s.opacityBody>.33
  if(!this.lymph.visible)return
  for(let q of list)rig.at(...q.root,q.start)
  this.links.update((p,k,f)=>{
   let {i,root,bed,start}=list[k]
   p.copy(bed[Math.round(f*34)]).applyMatrix4(hearts[i].matrixWorld)
   if(f<.233){
    let q=1.-smooth(0,.233,f)
    p.lerp(start,q);p.y+=.012*sin(q*PI)*sin(3*k)
   }
  },(k,f)=>.21+(.57+.37*cos(k*7))*(1.-.93*f)+.31*bell(f,.126,.114))
  for(let [k,q] of list.entries()){
   let h=(q.seed+s.t*.27+.048*s.beats[q.i])%1*33
   let j=Math.floor(h),p=V().lerpVectors(q.bed[j],q.bed[j+1],h-j).applyMatrix4(hearts[q.i].matrixWorld)
   let r=(.0008+.0014*q.seed)*smooth(0,2,h)*(1.-smooth(30,33,h))
   this.lymph.setMatrixAt(k,M.makeScale(r,r*1.73,r).setPosition(p))
  }
  this.lymph.instanceMatrix.needsUpdate=true
 }
}
