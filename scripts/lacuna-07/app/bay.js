import {T,V,PI,TAU,U,sin,cos,mesh,group,pipe,seed,gate,smooth,mix,bell,clamp,surface,common} from './core.js'
import {std,basic,ring,box,drum,ball,batch,around} from './set.js'
import {lining} from './lining.js'
import {eyeBatch} from './eyes.js'
import {Braid} from './water.js'
const silhouette=[[0,1],[.111,.966],[.147,.837],[.11,.69],[.107,.62],[.275,.55],[.334,.431],[.37,.226],[.412,-.063],[.388,-.178],[.351,-.13],[.302,.049],[.24,.29],[.208,.07],[.248,-.146],[.206,-.49],[.181,-.78],[.23,-.93],[.119,-.963],[.086,-.88],[.019,-.217],[0,-.179]]
const outline=new T.CatmullRomCurve3([...silhouette,...silhouette.slice(1,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>V(x,y,0)),true)
import {printmaker} from './printmaker.js'
import {impression} from './impression.js'
export class Bay{
 constructor(g,u,well,print){
 let {dark,brushed,bronze,paint,gasket,ceramic,nickel,black,tubeLight}=well.m
 this.arch=group(g);this.arch.userData.inCube=true
 let frame=group(this.arch,0,-.098,5.13)
 // Aperture behind a real partition, not an image plane.
 let rim=group(frame,0,0,0)
 for(let i=0;i<3;i++){
   let t=mesh(rim,new T.TorusGeometry(1.316+i*.054,.036,12,140),[brushed,gasket,paint][i],0,0,-.059+i*.024)
   t.scale.x=1.132
 }
 for(let j of [-1,1]){
  box(frame,paint,1.965*j,.28,.11,.79,3.62,.2)
  box(frame,dark,1.592*j,.28,-.037,.087,3.6,.14,.012)
  box(frame,brushed,1.64*j,.17,-.152,.029,2.56,.069)
  box(frame,tubeLight,1.71*j,.33,-.079,.024,1.48,.012)
  box(frame,paint,0,1.708*j,.054,3.14,.646,.189)
 }
 this.backdrop=box(frame,black,0,0,1.59,4,4,.1)
 box(frame,dark,0,-1.354,-.324,3.56,.121,.907)
 // A flexible shutter behind the glazed ring. Keep the entire deformed
 // envelope behind the glass, including the edge rolls at intermediate stops.
 const doorMat=this.doorMat=std(0x405054,.5,.36,{map:well.m.brushed.map,bumpMap:well.m.brushed.map,bumpScale:.003})
 this.lipMat=std(0x956a52,.23,.273,{map:u.mapBio.value,bumpMap:u.mapBio.value,bumpScale:.0034})
 this.edge=new Braid(g,4,96,.021,this.lipMat)
 this.edge.obj.userData.inCube=true
 const clamp=group(frame)
 for(let j=0;j<64;j++){
   const a=j*TAU/64+.044
   const b=group(clamp,1.132*1.391*sin(a),1.391*cos(a),-.089)
   b.rotation.z=-a
   for(let [r,z,h,mat,n] of [[.023,0,.018,gasket,16],[.016,-.01,.021,nickel,6],[.005,-.021,.002,dark,6]]){
     let bolt=drum(b,mat,0,0,z,r,h,n);bolt.rotation.x=PI/2
   }
 }
 batch(clamp)
 this.shutters=[]
 for(let side of [-1,1]){
  let geo=new T.PlaneGeometry(1,1,96,24)
  let lid=mesh(g,geo,doorMat);lid.frustumCulled=false;doorMat.side=T.DoubleSide
  lid.userData.inCube=true;this.shutters.push({side,geo})
 }
 const wet=std(0x93b9b8,.13,.33,{transparent:true,opacity:.02,bumpMap:well.m.brushed.map,bumpScale:.003,depthWrite:false})
 this.steam=mesh(g,new T.CircleGeometry(1.309,88),wet,0,-.098,4.925);this.steam.userData.inCube=true;this.steam.rotation.y=PI;this.steam.scale.x=1.128
 this.hollow=group(g,0,-.233,5.15);this.hollow.userData.inCube=true
 this.mould=impression(this.hollow,u,print)
 this.rails=[]
 for(let side of [-1,1]){
  let g=group(this.arch,side*1.258,0,3.65)
  for(let z of [-.679,.679]){drum(g,dark,0,-.973,z,.035,1.033,32);drum(g,nickel,0,-1.48,z,.095,.072,28)}
  let hinge=group(g,0,-.605,-.69),arm=group(hinge,0,.605,.69);let hook=mesh(arm,pipe([V(0,-.605,-.69),V(0,-.439,-.843),V(-.073*side,-.373,-.684),V(-.083*side,-.38,.47),V(0,-.44,.755),V(0,-.68,.69)],.046,18,100),nickel)
  this.rails.push(hinge)
  let hp=hook.geometry.attributes.position,path=hook.geometry.parameters.path
  for(let i=85;i<=100;i++){
   let q=path.getPointAt(i/100),taper=1.-.982*smooth(85,100,i)
   for(let j=0;j<=18;j++){
    let k=i*19+j,q0=V().fromBufferAttribute(hp,k)
    q0.lerp(q,1.-taper);hp.setXYZ(k,...q0)
   }
  }
  hook.geometry.computeVertexNormals()
  for(let z of [-.68,.68]){drum(g,gasket,0,-.402,z,.036,.016,26);drum(g,brushed,0,-.415,z,.051,.013,26)}
  ball(arm,nickel,0,-.605,-.69,.051,.061,.049)
  for(let j=0;j<6;j++){
   let path=hook.geometry.parameters.path,u=.388+j*.041,band=mesh(arm,new T.TorusGeometry(.046,.003,8,32),bronze)
   band.position.copy(path.getPointAt(u));band.quaternion.setFromUnitVectors(V(0,0,1),path.getTangentAt(u))
  }
  // Small telescoping seats keep both pivots engaged as the rail reveals its curve.
  for(let z of [-.68,.68])drum(g,nickel,0,-.647,z,.048,.495,22)
  batch(arm)
 }
 this.cables=new Braid(g,13,56,.018,well.m.gasket)
 // Repaired isolation sleeve on the bundle.
 this.tape=mesh(g,new T.CylinderGeometry(.073,.075,.167,48),ceramic,1.92,.77,3.03)
 this.tape.rotation.x=1.08
 this.seals=[]
 around(g,15,4.866,(s,i,a)=>{
  if(i<2||i>13)return
  let rubber=mesh(s,pipe([V(0,-1.46,0),V(.02,-.91,0),V(.08,.61,.035),V(0,1.62,0)],.052,10),gasket)
  let cord=mesh(s,pipe([V(-.08,-1.39,0),V(-.063,-.91,0),V(-.028,.61,.065),V(-.068,1.62,0)],.016,8),bronze)
  this.seals.push([rubber,cord])
 })
 this.drain=group(g,0,-1.504,2.208)
 for(let [r,m] of [[.353,dark],[.299,brushed],[.269,gasket],[.231,nickel]])ring(this.drain,m,r,0,.021,80)
 drum(this.drain,black,0,-.004,0,.219,.022)
 this.drainEye=eyeBatch(this.drain,u,1,112,1)
 this.drainLip=group(this.drain)
 const drainFascia=std(0x773b2b,.087,.336,{bumpMap:u.mapBio.value,bumpScale:.004})
 ball(this.drainLip,drainFascia,0,.005,0,.218,.067,.216)
 ring(this.drainLip,drainFascia,.186,.008,.028,94)
 around(this.drainLip,26,.197,(p,j)=>{ball(p,drainFascia,0,.022,0,.015,.016+.011*cos(2.71*j),.013)})
 batch(this.drainLip)
 around(this.drain,18,.281,(b,i)=>{drum(b,dark,0,.016,0,.008,.024,6)})

 this.drainSlats=group(this.drain)
 for(let i=-5;i<=5;i++)box(this.drainSlats,brushed,i*.04,.023,0,.015,.014,.436*Math.sqrt(1.-(i*.04/.22)**2))
 this.lining=lining(g,u)
 this.bayLight=new T.PointLight(0xffebb8,0,5);this.bayLight.position.set(-.76,.71,3.92);g.add(this.bayLight)
 this.outline=mesh(g,pipe(Array.from({length:120},(_,j)=>{let p=outline.getPoint(j/120);return V(p.x,-1.512,3.54+p.y)}),.008,6,200,true),new T.MeshBasicMaterial({color:0xc79169,transparent:true,opacity:0,depthWrite:false}))
 this.finger=printmaker(g,u,print)
 this.mist=mesh(g,new T.CircleGeometry(.67,70),std(0x9fb7b2,.1,.58,{transparent:true,opacity:.0,depthWrite:false,map:print}),0,.09,1.077)
 }
 update(s){
  let {t,f,change,beats,relief}=s,open=s.gate
  if(open>0||this.last!==open){
   const seal=(q,w,side,p)=>{
     const bottom=Math.pow(Math.max(0,1.-q*q),.62)*open
     const fold=sin(w*19+2*t+.34*side+.55*sin(q*7))*open
     const flex=open*(.008*sin(q*28+side*2*t)+.007*sin(q*4.3-t)+.003*sin(q*44-3*t))*bottom
     return p.set(q*1.659,-.1+side*((1.344*bottom+flex)*(1-w)+w*1.587),5.099-.014*cos(q*PI)-.009*fold-.0043*cos(66.*w))
   }
   const p=V()
   for(let {side,geo} of this.shutters){
    let pos=geo.attributes.position
    for(let i=0;i<pos.count;i++){
     seal(i%97/48-1,Math.floor(i/97)/24,side,p)
     pos.setXYZ(i,p.x,p.y,p.z)
    }
    pos.needsUpdate=true;geo.computeVertexNormals()
   }
   this.edge.update((p,k,v)=>{
     const side=k%2?1:-1
     seal(v*2-1,k<2?0:.039,side,p)
     p.y+=side*(.011+.005*open);p.z-=.006
   },(k,v)=>k>=2?.31:.744+.4*open+.072*sin(46*v-3*t)*open)
   this.lipMat.color.setRGB(.055+.45*change,.064+.102*change,.078+.026*change)
  }
  const nursery=s.after?.a>=225&&s.incident==null
  this.backdrop.visible=!nursery
  this.last=open;this.hollow.visible=!nursery&&open>.01
  this.steam.material.opacity=.012+.2*smooth(92,126,f)*(1-open)
  if(this.hollow.visible)this.mould.update(s)
  this.bayLight.intensity=open*1.56+.11
  this.cables.update((p,k,v)=>{
   let side=k%2?1:-1,w=k/13
   p.set(side*(1.47+.44*sin(v*PI)+.14*w),1.62-1.02*sin(PI*v)*(1.-.63*change)+.16*w+.008*sin(t*.81+v*4+k),1.69+3.34*v)
  })
  this.tape.position.y=.71+.63*change+.008*sin(t*.81)
  this.seals.forEach(([a,b],i)=>{
   let h=(.006+.053*change)*sin(t*1.61-i*.67)+beats[i%3]*.037*change
   a.position.z=-.04-h;b.position.z=-.041-h
   a.scale.x=1+h*3
  })
  this.rails.forEach((o,i)=>{o.rotation.x=change*-.219*(1.+.14*sin(t*1.78+i))})
  let M=new T.Matrix4(),q=new T.Quaternion()
  let look=smooth(.22,.73,change)
  this.drainLip.position.y=-.158+.135*look;this.drainSlats.scale.x=1.+look;this.drainSlats.position.y=-.158*look
  this.drainEye.put(0,M.makeRotationX(-PI/2).scale(V(.194,.178,.161)).setPosition(0,look*.119-.101,0),look*(1-relief),.14,1,.7);this.drainEye.done()
  this.lining.update(s)
  this.outline.material.opacity=smooth(508,520,f)*(.31-.20*smooth(547,554,f))
  this.finger.update(s)
  this.mist.material.opacity=s.refuse*.075
 }
}
