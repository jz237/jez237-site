import {T,V,TAU,PI,seed,clamp,smooth,mix,sin,cos,bell,gate,wrap,common} from './core.js'
import {foldRadius} from './tissue.js'
import {Braid} from './water.js'
import {std} from './set.js'
// Instanced articulated fauna. Positions are recomputed in the same moving
// frame as the mesh, rather than scrolling a surface map across it.
const geo=(n=12)=>new T.SphereGeometry(1,n,n*.67|0)
function corpuscles(){
 const g=geo(14),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i)
  p.setY(i,p.getY(i)*(.29+1.56*(x*x+z*z)))
 }
 g.computeVertexNormals();return g
}
export function dermis(u,alpha=1){
 return new T.ShaderMaterial({uniforms:u,transparent:alpha<1,depthWrite:true,vertexShader:`
 varying vec3 P,N,hue,A;
 void main(){
  mat3 b=mat3(instanceMatrix);
  vec3 n=normal/max(vec3(1e-15),vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])));
  N=normalize(b*n);P=(instanceMatrix*vec4(position,1.)).xyz;
  A=position;hue=instanceColor;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:`
 ${common}
 varying vec3 P,N,hue,A;
 uniform float spectral;uniform vec4 peel;
 void main(){
   if(peel.w<1.&&dot(P,peel.xyz)>peel.w)discard;
   vec3 n=normalize(N),v=normalize(cameraPosition-P),l=normalize(lamp-P);
   vec2 chart=A.xy*vec2(3.1,1.6)+A.z*.12;
   vec3 pores=texture2D(mapBio,chart*.59).rgb;
   float gill=pow(sat(.5+.5*sin(A.y*48.+pores.g*2.+A.z*2.)),5.);
   float rim=pow(1.-sat(dot(n,v)),2.);
   float key=sat(dot(l,n)*.54+.46);
   float through=pow(sat(dot(-v,l)),3.)*(.35+.47*rim);
   vec3 base=hue*(.67+.27*gill+.32*pores.g-.46*pores.r);
   vec3 ref=textureCube(env,reflect(-v,n)*vec3(-1.,1.,1.)).rgb;
   vec3 color=base*(.19+white*.24+.13*n.y+lit*(.61*key+.4*through))+
     vec3(.35,.18,.092)*through*lit+ref*(.046+.29*rim)+glint(P,n,v,.041)*(.35+.27*rim);
   color+=(.03+.13*rim)*vec3(.56,.84,.82)*(.45+gill);
   if(spectral>1.5)color+=vec3(.016,.76,.54)*(.41+gill*.34+pores.r)*sat(hue.g*3.3);
   if(flatMode>.5)color=vec3(.15+key*.5);
   gl_FragColor=vec4(color,${alpha.toFixed(3)});
 }`})
}
export class Pool{
 constructor(parent,shape,mat,n,order=3){
  let obj=this.obj=new T.InstancedMesh(shape,mat,n);obj.frustumCulled=false;obj.renderOrder=order;parent.add(obj)
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);this.i=0;this.M=new T.Matrix4();this.c=new T.Color()
 }
 add(p,x,y,z,w,h,d,col){
   if(w<.000003||h<.000003||d<.000003)return
   this.M.makeBasis(x,y,z).scale(_scale.set(w,h,d)).setPosition(p)
   this.obj.setMatrixAt(this.i,this.M)
   this.obj.setColorAt(this.i++,this.c.setHex(col))
 }
 segment(a,b,w,d,up,col){
   _axis.subVectors(b,a);let len=_axis.length()
   if(len<.000001)return
   _axis.multiplyScalar(1/len)
   _side.crossVectors(_axis,up).normalize();_up.crossVectors(_side,_axis).normalize()
   this.add(_mid.lerpVectors(a,b,.5),_side,_axis,_up,w,len*.548,d,col)
 }
 flush(){
  const o=this.obj
  if(this.i>o.instanceMatrix.count)throw Error('Instance pool exceeded: '+this.i+' of '+o.instanceMatrix.count)
  o.count=this.i;o.visible=!!this.i;o.instanceMatrix.needsUpdate=true
  if(o.instanceColor)o.instanceColor.needsUpdate=true
  this.i=0
 }
}
const _axis=V(),_side=V(),_up=V(),_mid=V(),_scale=V()
const x=V(1,0,0),y=V(0,1,0),z=V(0,0,1)
export const sites=[
 {a:2.17,b:2.026,name:'Mantle',sample:0},
 {a:3.03,b:1.676,name:'Vessel',sample:1},
 {a:5.445,b:1.812,name:'Colony',sample:2},
 {a:1.09,b:2.176,name:'Crown',sample:3}
]
export class Fauna{
 constructor(g,u,rig,vessels){
  this.rig=rig;this.vessels=vessels;this.u=u
  const mat=dermis(u),coat=dermis(u,.721)
  this.orbs=new Pool(g,geo(16),mat,935,3)
  this.gel=new Pool(g,geo(20),coat,80,7)
  this.cells=new Pool(g,corpuscles(),mat,455,3)
  this.parts=new Pool(g,geo(8),mat,1280)
  const rnd=seed(728233)
  this.tracks=Array.from({length:420},(_,i)=>({f:(Math.floor(i/7)+rnd()*.63)/60,j:i%7,speed:.028+(i%7)*.0016,scale:.00147+rnd()*.00207,phase:rnd()*TAU}))
  this.worms=Array.from({length:18},(_,i)=>({a:i?rnd()*TAU:sites[2].a,b:i?rnd()*TAU:sites[2].b,phase:rnd()*TAU,d:i?.22+.29*rnd():1}))
  this.tube=new Braid(g,24,13,.0017,std(0xd9b383,.132,.292))
  this.tube.obj.renderOrder=3
  this.p=V();this.q=V();this.D=V();this.C=V();this.B=V()
  this.pins=Array.from({length:4},()=>V())
 }
 update(s){
  const {rig,orbs,parts,gel,cells,tracks,p,q,D,C,B,tube}=this,t=s.t
  const present=s.opacityBody>.6&&s.flatten<.46
  const lab=s.experiment||false
  tube.obj.visible=present
  if(present){
   const g=s.traits||[0,0,0],gain=s.traits?1:0
   for(const item of tracks){
    let f=(item.f+t*item.speed+.0016*sin(s.cycle*TAU/s.period+item.j*.7))%1
    const path=this.vessels[item.j],a=path(f)
    rig.at(a[0],a[1],a[2]+.041,p);rig.at(...path(f+.00061),q)
    D.subVectors(q,p);rig.at(a[0],a[1],0,B);B.subVectors(p,B).normalize()
    C.crossVectors(D,B).normalize();D.crossVectors(B,C).normalize()
    const angle=item.phase+t*.68,r=item.scale
    q.copy(C).multiplyScalar(cos(angle)).addScaledVector(B,sin(angle))
    B.crossVectors(q,D).normalize()
    cells.add(p,q,D,B,r,r*.58,r*1.24,item.j%3?0xaf4522:0xd79a42)
   }
   // Feeding lice: overlapping shell plates, anchoring hooks, moving mouthparts.
   for(let j=0;j<this.worms.length;j++){
    const w=this.worms[j],jig=t*.88+w.phase
    const awake=lab&&s.pinSite===2&&j===0
    let emergence=j?(.65+.35*sin(jig*.19)):Math.max(awake?.96:0,gate(2,9,18,23,(t+10)%32))
    if(emergence<.014)continue
    let d=w.d*(.93+.15*(s.hue||0))*(awake?1.18:1)
    const a=w.a+(awake?.007:.029)*d*sin(jig*.24),b=w.b+(awake?.016:.063)*d*cos(jig*.33)
    const e=rig.basis(a,b,foldRadius(a,b)-.059*d*(1-emergence)+(awake?.029:0.))
    const local=(u,v,h)=>e.p.clone().addScaledVector(e.x,d*u).addScaledVector(e.y,d*v).addScaledVector(e.z,d*h*emergence)
    if(!j)this.parasite=e
    for(let k=0;k<10;k++){
     let f=k/9,r=(.002+.0057*Math.pow(sin(PI*f),.61)),yy=(f-.44)*.037
     let lateral=.0022*sin(f*5.+jig*2.1)*f,h=.002+.0055*sin(f*PI)+.0024*f*sin(jig*2.8-f*6)
     orbs.add(local(lateral,yy,h),e.x,e.y,e.z,r,.0039,r*.73,k%2?0x664135:0x986348)
     orbs.add(local(lateral,yy,h+r*.7),e.x,e.y,e.z,.00073,.00255,.00054,0xd8bb7a)
     if(k>0&&k<9)for(let side of [-1,1]){
      let gait=jig*4.57-1.26*k+side*1.56
      let base=local(lateral+side*r*.51,yy,h),knuckle=local(lateral+side*r*1.65,yy+.002*cos(gait),h+.0006)
      let tip=local(lateral+side*r*2.22,yy-.004+.0021*sin(gait),.00026+.003*clamp(cos(gait)))
      parts.segment(base,knuckle,.00087,.00079,e.z,0xcb9b65)
      parts.segment(knuckle,tip,.00057,.00063,e.z,0x613121)
     }
    }
    for(let side of [-1,1]){
     let a=local(side*.0019,.019,.004),b=local(side*(.007+.003*sin(jig*3)),.027,.011),c=local(side*(.006+.003*sin(jig*4)),.033,.005)
     parts.segment(a,b,.00093,.00094,e.z,0xb16a47);parts.segment(b,c,.00056,.00052,e.z,0xe1bc8a)
    }
   }
   if(s.feedCharge>.001){
    for(let j=0;j<127;j++){
      let a=j*2.4,f=clamp(s.feeding*1.57-j*.0042)
      let goal=rig.at(4.46,1.52,1.264)
      let b=V(.174*cos(a),.902,.419+.133*sin(a)).lerp(goal,f)
      b.x+=.22*sin(f*PI)*sin(a+4*f);b.z+=.21*sin(f*PI)*cos(a+6*f)
      let r=.0063*gate(0,.11,.86,1,f)
      parts.add(b,x,y,z,r,r*1.25,r,0xf3c882)
    }
   }
   // Sessile filter animals, also carried into a fluid slide by the sampler.
   for(let i=0;i<72;i++){
    let a=sites[0].a+.083*cos(i*2.39)*Math.sqrt(i/72),b=sites[0].b+.24*sin(i*2.39)*Math.sqrt(i/72)
    let e=rig.basis(a,b,foldRadius(a,b)),k=.0009+.00165*(.5+.5*cos(i*893.34))
    let h=k*(1.26+.71*sin(2*t+i*3.47)-.47*s.startle)
    let c=e.p.addScaledVector(e.z,h*.73)
    orbs.add(c,e.x,e.y,e.z,k,k,h,0xad8e62)
    c.addScaledVector(e.z,h*.9)
    parts.add(c,e.x,e.y,e.z,.62*k,.63*k,.19*k,0x401d0c)
    for(let j=0;j<4;j++){
      let r=j*PI*.5+i,tuft=c.clone().addScaledVector(e.x,k*(cos(r)+.61*sin(3*t+i))).addScaledVector(e.y,k*sin(r)).addScaledVector(e.z,k*1.89)
      parts.segment(c,tuft,k*.073,k*.087,e.y,0xffebab)
    }
   }
   // Three separately acquired morphologies: a pump, a resonant chain,
   // and a fan that banks toward incident light.
   const pump=rig.basis(4.46,1.52,1.),fan=rig.basis(sites[3].a,sites[3].b,1.)
   this.fan=fan
   const gain1=clamp(.11+g[0]+.11*sin(t*.72)+.43*(s.chorus||0))
   let H=(.034+.16*gain1)*gain
   const tip=pump.p.clone().addScaledVector(pump.z,H)
   let r=.013+.038*gain1+.012*s.beats[2]
   for(let k=0;k<3;k++){
    let b=tip.clone().addScaledVector(pump.y,(k-1)*r*1.21).addScaledVector(pump.x,.013*sin(t*.82+k))
    let w=r*(k===1?1:.69)
    gel.add(b,pump.x,pump.y,pump.z,w,w*.94,w*1.54,0xe4ac71)
    orbs.add(b,pump.x,pump.y,pump.z,w*.64,w*.62,w*.97,0x7e2816)
    parts.segment(pump.p,b,w*.53,w*.46,pump.x,0xa86444)
   }
   for(let i=0;i<16;i++){
    let a=3.66-.051*i
    const e=rig.basis(a,.87+.16*sin(i*.57),.99)
    let f=clamp(1.+g[1]*15-i)
    if(f<=0)break
    let opening=.5+.5*sin(t*4.-i*.62)
    let w=f*(.014+.005*opening+.004*(s.communication||0))
    let top=e.p.clone().addScaledVector(e.z,w*(1.2+.81*opening))
    parts.segment(e.p,top,w*.67,w*.57,e.y,0xc69c66)
    orbs.add(top,e.x,e.y,e.z,w,w*.76,w*.52,0xa7643c)
    top.addScaledVector(e.z,w*.48)
    orbs.add(top,e.x,e.y,e.z,w*(.19+.38*opening),w*.46,w*.22,0x341b14)
   }
   const aGain=.24+g[2]*.9+.39*(s.chorus||0)
   const beam=s.L.clone().sub(fan.p).normalize()
   tube.update((out,k,f)=>{
     let l=TAU*k/24,spread=.012+.071*f*f,turn=l+.65*f+.14*sin(t*1.3+l*3-f)
     out.copy(fan.p).addScaledVector(fan.x,aGain*spread*cos(turn)).addScaledVector(fan.y,aGain*spread*sin(turn))
      .addScaledVector(fan.z,aGain*f*(.116+.026*sin(l*6.+t*.89)))
      .addScaledVector(beam,.047*f*f*aGain)
     if(f===1)orbs.add(out,fan.x,fan.y,fan.z,.0024,.0029,.006,0xf0af65)
   },(k,f)=>.51+.63*aGain*(1-f))
  }
  for(let pool of [gel,cells,parts,orbs])pool.flush()
 }
}
