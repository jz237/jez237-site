import {T,V,group,PI,TAU,sin,cos,bell,seed,smooth,clamp,mix,common} from './core.js'
import {Braid} from './water.js'
import {Pool,dermis,sites} from './fauna.js'
import {foldRadius} from './tissue.js'
import {lining} from './siphon.js'
// A life history is expressed as an asymmetric filter, a string of
// communicating resonators and a photosensitive crest. The same organ is
// anchored to the parent material frame throughout its life.
export const roots=[[4.46,1.52],[3.31,.87],[sites[3].a,sites[3].b]]
const unit=V(1,0,0)
function veil(u){
 return new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:true,
 vertexShader:`
 varying vec3 P,N;varying vec2 st;
 void main(){
 P=position;N=normal;st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
 fragmentShader:`
 ${common}
 uniform vec4 peel;uniform float spectral,communication;
 varying vec3 P,N;varying vec2 st;
 void main(){
 if(peel.w<1.&&dot(peel.xyz,P)>peel.w)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-P);if(dot(n,v)<0.)n=-n;
 vec3 l=normalize(lamp-P);
 vec3 mat=texture2D(mapBio,st*vec2(.49,.84)).rgb;
 vec3 fine=texture2D(mapBio,st*vec2(4.6,3.)).rgb;
 n=normalize(n+(fine.bgr-.19)*.19);
 float c=pow(sat(.5+.5*cos(st.x*108.+st.y*6.+mat.g*1.96)),7.);
 float dark=sat(mat.r*2.+fine.r+.16*mat.b);
 vec3 pigment=mix(vec3(.69,.51,.26),vec3(.207,.32,.3),st.y);
 pigment=mix(pigment,vec3(.127,.023,.009),dark);
 float edge=1.-sat(dot(n,v));
 vec3 ir=.5+.5*cos(vec3(.36,2.39,4.61)+edge*10.+mat.g*2.1+st.x*2.);
 pigment*=.61+.32*c+.26*mat.g+.11*fine.g;
 float d=sat(.52+.51*dot(n,l));
 vec3 col=pigment*(.31+.21*white+.62*d*lit)+ir*edge*edge*.22+.26*glint(P,n,v,.043);
 col+=vec3(.16,.08,.021)*pow(sat(dot(-l,v)),2.)*(.51+.39*c);
 if(spectral>1.5)col+=vec3(.031,.83,.693)*(dark+.46*c);
 gl_FragColor=vec4(col,.44+.25*edge+.15*c+.19*dark);
 }`})
}
class Lace{
 constructor(g,mat,w,h){
  this.w=w;this.h=h;this.g=new T.PlaneGeometry(1,1,w,h)
  this.mesh=new T.Mesh(this.g,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=6;g.add(this.mesh)
  this.p=V()
 }
 fill(f){
  let {w,h,g,p}=this,q=g.attributes.position
  for(let y=0,i=0;y<=h;y++)for(let x=0;x<=w;x++,i++){
   f(p,x/w,y/h);q.setXYZ(i,p.x,p.y,p.z)
  }
  q.needsUpdate=true;g.computeVertexNormals()
 }
}
export class Anatomy{
 constructor(g,u,rig){
  this.rig=rig;this.u=u
  const branch=this.branch=group(g),ring=this.ring=group(g),crown=this.crown=group(g),mat=veil(u),blood=lining(u,true,.47),nerve=lining(u,true,.13)
  this.sieve=new Lace(branch,mat,96,26)
  this.reed=new Braid(branch,34,24,.0027,nerve)
  this.spine=new Braid(branch,7,85,.0033,blood)
  this.calls=new Braid(ring,21,31,.0079,nerve)
  this.mouth=new Braid(ring,21,27,.0024,blood)
  this.tongue=new Pool(ring,new T.SphereGeometry(1,19,12),dermis(u),70)
  this.gills=Array.from({length:5},()=>new Lace(crown,mat,55,23))
  this.fibers=new Braid(crown,65,24,.00162,nerve)
  this.pollen=new Pool(crown,new T.SphereGeometry(1,12,8),dermis(u),116)
  this.healing=group(g)
  this.stitches=new Braid(this.healing,6,36,.0021,nerve)
  this.granules=new Pool(this.healing,new T.SphereGeometry(1,9,6),dermis(u),412)
  this.target=[V(),V(),V()]
 }
 update(s){
  let [a,b,c]=s.traits||[0,0,0],rig=this.rig
  const visible=s.opacityBody>.93&&s.flatten<.08
  a=smooth(.09,.87,a);b=smooth(.071,.96,b);c=smooth(.08,.82,c)
  let gene=s.hue??.04
  const dna=s.genes||{lobes:3,hand:1,arch:.5,curl:.5,tuft:.5}
  const care=s.nurture??.5,uv=s.lightDose||0,phrase=s.songDepth||0
  const t=s.t
  const r=rig.basis(...roots[0],1.)
  this.target[0].copy(r.p).addScaledVector(r.z,.12*a)
  if(this.branch.visible=visible&&a>.008){
   const fn=(p,u,v)=>{
    const th=TAU*u,flow=th+t*.91-v*2.31
    // Broad radial filters develop after feeding. Repeated pressure
    // leaves a smaller, pleated aperture with a longer sheltered neck.
    const lobe=dna.lobes*th+gene*4+dna.hand*.7*v
    let fin=(.036+(.078+.046*gene+.082*care)*v*v)*(.82+(.3-.136*care)*cos(lobe)+.054*sin(21*th)+.041*sin(62*th+3*v))
    let x=fin*cos(th),y=fin*sin(th),z=.048+v*(.16-.064*care+.061*sin(lobe+th+t*.72)+.01*sin(14*th+flow))
    const gulp=(.022*s.beats[2]+.034*(s.feedCharge||0))*v
    p.copy(r.p).addScaledVector(r.x,x*a).addScaledVector(r.y,y*a)
      .addScaledVector(r.z,a*(z+gulp+.028*v*sin(flow)+.014*gene*cos(th*2))-.013)
   }
   this.sieve.fill(fn)
   this.reed.update((p,j,f)=>fn(p,j/34,f),(_,f)=>a*(.89-.66*f))
   this.spine.update((p,j,f)=>fn(p,f,.17+.133*j),(j,f)=>a*(.94-.091*j))
  }
  const e=rig.basis(...roots[1],1.)
  this.target[1].copy(e.p).addScaledVector(e.z,.075*b)
  if(this.ring.visible=visible&&b>.004){
    const fn=(p,i,f)=>{
     let a=3.782-.044*i,off=i*.72+gene*3.,rise=clamp(b*21-i)*.75+.24*b
     let pos=rig.at(a,.87+.16*sin(i*.57),.94,p)
     const wave=bell((s.communication||0),.95-.041*i,.17)*(s.communication||0)
     let h=.068+.029*phrase+.039*sin(i*(.21+.19*dna.arch)+gene*TAU)+.013*sin(t*3.-.23*i)+(.036+.026*phrase)*wave
     pos.addScaledVector(e.z,rise*f*h)
       .addScaledVector(e.y,rise*f*(.018+.015*sin(t*1.3+i)))
       .addScaledVector(e.x,rise*f*(.041*cos(off+.9*f)+.084*gene+.021*phrase*sin(.42*i)))
    }
    this.calls.update(fn,(i,f)=>b*(.66+.19*sin(37*f+i)+.44*f))
    this.mouth.update((p,i,f)=>{
      fn(p,i,1);const rad=.013*(.39+.24*sin(t*3.-i*.52)+.52*b)
      p.addScaledVector(e.x,b*rad*sin(f*TAU)).addScaledVector(e.y,b*rad*cos(f*TAU))
    },(i,f)=>b*(1.+.18*sin(23*f)))
    const q=V()
    for(let i=0;i<21;i++){
     fn(q,i,1)
     const k=.012*b
     this.tongue.add(q,e.x,e.y,e.z,k,k,k*.21,0x48170d)
     this.tongue.add(q.addScaledVector(e.z,-k*.91),e.x,e.y,e.z,k*1.14,k*1.17,k,0xc68c5c)
    }
    this.tongue.flush()
  }
  const d=rig.basis(...roots[2],1.),l=s.L.clone().sub(d.p).normalize()
  this.target[2].copy(d.p).addScaledVector(d.z,.129*c)
  if(this.crown.visible=visible&&c>.006){
   const grow=(p,k,u,v)=>{
     let angle=k*TAU/5+(u-.5)*(.92+.36*gene+.14*uv)+v*dna.hand*(.19+.84*dna.curl+.34*uv)
     let w=.003+v*(.097+.033*uv+(.042+.023*dna.tuft)*sin(u*PI)+.016*cos(u*PI*12.+k)-.012*cos(k*2.2))
     let h=v*(.112+.043*dna.arch+.057*sin(k+.7*t-2*v)+.018*sin(u*TAU*6)+.024*sin(5*u))-.012
     const r=w*c*(.91+.082*sin(t*1.2+k*.81)+.12*cos(8*u+v*1.3))
     p.copy(d.p).addScaledVector(d.x,cos(angle)*r).addScaledVector(d.y,sin(angle)*r)
      .addScaledVector(d.z,h*c).addScaledVector(l,.118*v*v*c)
   }
   for(let k=0;k<5;k++)this.gills[k].fill((p,u,v)=>grow(p,k,u,v))
   this.fibers.update((p,k,f)=>{
    grow(p,Math.floor(k/13),k%13/12,f)
    if(f===1)this.pollen.add(p,d.x,d.y,d.z,c*.0031,c*.0031,c*.0064,0xc58749)
   },(k,f)=>c*(1.15-.73*f))
   this.pollen.flush()
  }
  const wounds=s.wounds||[]
  if(this.healing.visible=visible&&wounds.length>0&&!s.dissection){
    const at=(p,k,f,off=0)=>{
      let mark=wounds[k]
      if(!mark){p.set(0,0,0);return}
      const a=mark.a+.147*(f-.5),b=mark.b+.033*sin(f*10-.88)+.009*sin(f*26)+off
      rig.at(a,b,foldRadius(a,b)+.011,p)
    }
    this.stitches.update(at,(k,f)=>wounds[k]?wounds[k].size*smooth(7,34,wounds[k].age)*sin(f*PI)*1.62:0)
    const rnd=seed(5691)
    for(let [j,q] of wounds.entries()){
      const line=smooth(6,33,q.age)
      const e=rig.basis(q.a,q.b,1),repair=clamp(q.size*1.97)
      for(let k=0;k<56;k++){
       let f=rnd(),d=(rnd()-.5)*.426*(1.-.87*line)*sin(f*PI)
       let r=repair*(.0006+.0031*rnd())*Math.sqrt(sin(f*PI))
       const p=V()
       at(p,j,f,d)
       this.granules.add(p,e.x,e.y,e.z,r*(1.+.73*line),r,r*(1.-.64*line),line>rnd()?0xd9bca1:k%4?0x601d1a:0x952a20)
      }
    }
    this.granules.flush()
  }
 }
}
