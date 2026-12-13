import {T,V,PI,TAU,mesh,group,sin,cos,mix,bell,smooth,clamp,common,gate,wrap} from './core.js'
import {SEAM,BROW} from './rig.js'
import {Braid} from './water.js'
import {std} from './set.js'
import {eyeBatch} from './eyes.js'
const W=136,H=104
// Rotation of this material basis changes by row. The frequencies and
// transverse sample locations never change, including the duplicated seam.
const circle=new Float64Array((W+1)*14)
for(let j=0;j<=W;j++){
 const a=j/W*TAU
 ;[1,3,5,7,9,24,34].forEach((f,k)=>{circle[j*14+k*2]=sin(a*f);circle[j*14+k*2+1]=cos(a*f)})
}
function smoothCuff(geo){
 const xyz=geo.attributes.position.array,norm=geo.attributes.normal.array,pitch=3*(W+1)
 for(let j=0;j<=H;j++)for(let i=0;i<W;i++){
   const p=j*pitch+3*i
   const l=i?p-3:p+3*(W-1),r=p+3,d=j?p-pitch:p,u=j<H?p+pitch:p
   const x=xyz[u]-xyz[d],y=xyz[u+1]-xyz[d+1],z=xyz[u+2]-xyz[d+2]
   const a=xyz[r]-xyz[l],b=xyz[r+1]-xyz[l+1],c=xyz[r+2]-xyz[l+2]
   const nx=y*c-z*b,ny=z*a-x*c,nz=x*b-y*a,n=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-29)
   norm[p]=nx*n;norm[p+1]=ny*n;norm[p+2]=nz*n
   if(!i){const q=p+3*W;norm[q]=norm[p];norm[q+1]=norm[p+1];norm[q+2]=norm[p+2]}
 }
 geo.attributes.normal.needsUpdate=true
}
const membrane=u=>new T.ShaderMaterial({uniforms:{...u,materialLip:{value:.75}},side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:true,
 vertexShader:`
 varying vec3 P,N;varying vec2 st;
 void main(){P=position;st=uv;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
 `,fragmentShader:`
 ${common}
 varying vec3 P,N;varying vec2 st;
 uniform float stretch,unzip,materialLip;
 void main(){
  vec3 v=normalize(cameraPosition-P),n=normalize(N);
  if(dot(n,v)<0.)n=-n;
  vec3 m=texture2D(mapBio,st*vec2(.91,.59)).rgb;
  vec3 b=texture2D(mapBio,st*vec2(2.64,2.17)).rgb;
  vec3 h=texture2D(mapBio,st*vec2(9.01,6.17)).rgb;
  float q=noise(st*vec2(24.,9.)+.53*b.bg);
  float tendon=pow(.5+.5*cos(st.x*106.814+sin(st.y*6.)+1.6*q),5.);
  float bulge=.5+.5*cos(st.y*27.+9.*q+3.*m.b);
  float fibril=noise(st*vec2(186.,23.)+.8*b.gb);
  float ridge=.5+.5*cos(st.y*104.+3.*sin(65.*st.x)+q*6.);
  float vein=sat(1.5*m.r+.85*b.r+.54*h.r+.61*m.b);
  n=normalize(n+.11*(b.grb-.2)+.12*(h.gbg-.21)+.058*vec3(ridge,tendon,fibril));
  float wet=sat(dot(n,v)),lip=peak((1.-st.y-materialLip)*14.);
  float inner=smoothstep(materialLip-.007,materialLip+.094,1.-st.y);
  vec3 base=mix(vec3(.17,.019,.012),vec3(.46,.218,.154),.68*q+.3*bulge);
  base=mix(base,vec3(.79,.627,.439),sat(.43*tendon+.19*fibril+.14*b.g+.11*ridge+.28*stretch+.26*lip));
  base=mix(base,vec3(.082,.008,.004),vein*.9);
  base*=mix(vec3(1.),vec3(.51,.21,.17),inner);
  vec3 L=normalize(lamp-P);
  vec3 illum=vec3(.117,.134,.157)+vec3(.42,.5,.56)*white*sat(.38+.52*n.y)+vec3(1.,.781,.629)*lit*sat(.21+dot(n,L)*.75);
  vec3 c=base*illum*(.53+.41*bulge+.14*m.g+.13*fibril);
  c+=vec3(.23,.044,.008)*sat(dot(-L,v))*(.44+.4*stretch+.11*m.g);
  c+=vec3(.23,.038,.007)*vein*pulse;
  c+=glint(P,n,v,.061)*(.23+.34*(1.-wet))+.172*textureCube(env,reflect(-v,n)).rgb;
  c+=vec3(.151,.081,.048)*pow(1.-wet,2.);
  float alpha=.49+.12*inner+.15*bulge+.34*(1.-wet)+.28*vein+.15*tendon-.15*stretch;
  gl_FragColor=vec4(c,clamp(alpha,.29,.98));
 }`})
// Single connected material sheet with a rolling lip and a second, returning wall.
// The leading edge unfolds towards the front pane, arrests, then crosses the
// stationary anchor into the water behind it. No geometry swaps or frame masks.
export class Cuff{
 constructor(scene,u,rig){
  this.rig=rig;const g=this.group=group(scene)
  let geo=new T.PlaneGeometry(1,1,W,H)
  geo.attributes.position.setUsage(T.DynamicDrawUsage);geo.attributes.normal.setUsage(T.DynamicDrawUsage)
  const sleeve=this.sleeve=mesh(g,geo,membrane(u))
  sleeve.frustumCulled=false;sleeve.renderOrder=6
  this.strands=new Braid(g,44,34,.0021,std(0xdbb292,.077,.236,{transparent:true,opacity:.83}))
  this.strands.obj.renderOrder=7
  this.veins=new Braid(g,29,48,.00271,std(0x943f2d,.09,.235))
  this.roots=Array.from({length:44},()=>V())
  this.port=eyeBatch(g,u,17,26)
  this.dense=mesh(g,new T.SphereGeometry(1,53,36),std(0x862c18,.116,.24,{emissive:0x361000,bumpMap:u.mapBio.value,bumpScale:.004}))
  this.m=new T.Matrix4()
 }
 update(s){
   const {f,t,heave,ev,third}=s,g=this.group
   const emerge=gate(352,378,410,424,f)
   g.visible=emerge>.0002&&!s.hideCuff&&s.incident==null
   if(!g.visible)return
   const rig=this.rig,geo=this.sleeve.geometry,pts=geo.attributes.position
   const p=rig.at(SEAM,BROW,1.017)
   const flip=smooth(third+.13,third+2.76,f)
   const nose=V(-.014+.062*flip,-.041+.094*heave,.559-.093*heave-1.102*flip)
   const fold=.782-.224*flip-.038*heave
   this.sleeve.material.uniforms.materialLip.value=fold
   // One ruled sweep for both walls. Use the same transverse material field
   // at equal longitudinal distance, not independent waving sheets. The radial
   // ordering is preserved as the material coordinate crosses the rolled lip.
   const axis=nose.clone().sub(p),length=axis.length()
   axis.normalize()
   const X=V(axis.z,0,-axis.x).normalize(),Y=V().crossVectors(axis,X)
   const bend=V(-.056,-.089+.031*heave,-.064)
   bend.addScaledVector(axis,-bend.dot(axis))
   const center=V(),free=V(),lipSpan=.082+.015*flip
   const throat=fold-lipSpan,turn=fold+lipSpan
   const carriage=(out,d)=>{
     out.copy(p).addScaledVector(axis,d*length*emerge)
     out.addScaledVector(bend,sin(PI*d)*emerge)
     out.addScaledVector(X,emerge*.019*sin(PI*d*2)*(.42+heave))
     return out
   }
   const strain=(1.-.34*flip+.092*heave)
   for(let j=0;j<=H;j++){
     const v=j/H
     let d,wall
     if(v<throat){
       d=.888*v/throat;wall=1
     }else if(v<turn){
       const angle=(v-throat)/(2*lipSpan)*PI
       d=.888+.112*sin(angle)
       wall=.696+.304*cos(angle)
     }else{
       const q=(v-turn)/(1.-turn)
       d=.888-.616*q;wall=.392-.118*smooth(.22,1,q)
     }
     carriage(center,d)
     const ruff=bell(d,.759,.151),lip=bell(d,.899,.094)
     const radius=(.029+.118*smooth(.0,.59,d)+.013*ruff+.016*lip)*wall*emerge*strain
     const stretch=1.17+.044*cos(4.2*d+ev*1.2)
     const shift=.58*sin(PI*d+ev*.9)+.082*sin(t*.87+d*5.)
     const s1=sin(shift),c1=cos(shift)
     const b3=shift*3+d*6.+t*.67,b5=shift*5+d*8.-t*.84,b7=shift*7+5.*d,b9=shift*9+d*19.
     const b24=shift*24+1.57*cos(8.*d),b34=shift*34+7.*d
     const c3=cos(b3)*.127,s3=sin(b3)*.127,c5=cos(b5)*.058,s5=sin(b5)*.058
     const c7=cos(b7)*.067,s7=sin(b7)*.067,c9=cos(b9)*.023,s9=sin(b9)*.023
     const c24=cos(b24)*.033,s24=sin(b24)*.033,c34=cos(b34)*.013,s34=sin(b34)*.013
     const ox=center.x*X.x+center.z*X.z,oy=center.x*Y.x+center.y*Y.y+center.z*Y.z
     for(let i=0;i<=W;i++){
       const k=14*i
       const u=circle[k+1]*c1-circle[k]*s1,v=circle[k]*c1+circle[k+1]*s1
       const rib=circle[k+6]*c7+circle[k+7]*s7+circle[k+10]*c24+circle[k+11]*s24+circle[k+13]*c34-circle[k+12]*s34
       const motion=circle[k+2]*c3+circle[k+3]*s3+circle[k+5]*c5-circle[k+4]*s5
       const r=radius*(1.+rib+motion+circle[k+8]*c9+circle[k+9]*s9)
       const rx=r*u,ry=r*stretch*v,tx=ox+rx,ty=oy+ry
       // Axial shear is a function of transverse position, so two samples at
       // the same transverse coordinates cannot reverse their depth order.
       let ripple=emerge*(.009*sin(18*tx+12*ty+t*.61)+.006*cos(16*ty-13*tx+t*.77))
       free.copy(X).multiplyScalar(rx).addScaledVector(Y,ry).addScaledVector(axis,ripple)
       pts.setXYZ(j*(W+1)+i,center.x+free.x,center.y+free.y,center.z+free.z)
     }
   }
   pts.needsUpdate=true;smoothCuff(geo)
   const get=(out,x,y)=>{
    let a=((x%1+1)%1)*W,i=Math.floor(a),b=clamp(y)*H,j=Math.min(H-1,Math.floor(b)),d=a-i,l=b-j,z=j*(W+1)+i
    const arr=pts.array
    for(let k=0;k<3;k++){
      let n=z*3+k,m=n+(W+1)*3
      out.setComponent(k,mix(mix(arr[n],arr[n+3],d),mix(arr[m],arr[m+3],d),l))
    }
    return out
   }
   for(let i=0;i<44;i++)rig.at(SEAM+.45*sin(i*TAU/44),BROW+1.05*cos(i*TAU/44),1.01,this.roots[i])
   this.strands.update((pt,i,v)=>{
    get(pt,i/44,.31+.37*(.5+.5*sin(i*39.7))).lerp(this.roots[i],v)
    pt.y-=.034*(1.-.68*heave)*sin(v*PI)*cos(i*3.4+v*3+s.t*.73)
   },(i,v)=>emerge*(.45+.79*v+.19*cos(13*i+v*5)))
   this.veins.update((pt,i,v)=>{
     const y=.024+v*(.59+.245*sin(i*22.8))
     get(pt,i/29+.014*sin(v*11.+i*.913)+.067*sin(v*3.3+i),y)
   },(i,v)=>emerge*(.71+.23*cos(i*3))*(1.-.82*v))
   carriage(this.dense.position,.693+.031*s.beats[2])
   this.dense.scale.set(.032,.039+.006*s.beats[1],length*.128).multiplyScalar(emerge*strain)
   this.dense.quaternion.setFromRotationMatrix(this.m.makeBasis(X,Y,axis))
   let e=V(),dx=V(),dy=V(),norm=V(),m=this.m
   for(let i=0;i<17;i++){
    let a=i*.381966,y=.317+.384*((i*.618)%1)
    get(e,a,y);get(dx,a+.002,y).sub(e).normalize();get(dy,a,y+.002).sub(e).normalize()
    norm.crossVectors(dx,dy).normalize();dy.crossVectors(norm,dx).normalize()
    let r=(.009+.0058*sin(i*53.)+.004*(i%3===0))*emerge*strain
    r*=1.-.67*smooth(throat,turn,y)
    m.makeBasis(dx,dy,norm).scale(V(r,r*.86,r)).setPosition(e)
    this.port.put(i,m,smooth(372+i*.47,375+i*.48,f)*(1.-.61*heave)*(1.-.95*bell(y,fold,.073))*(1.-bell((t+i*.31)%5.3,.36,.12)),(i*.731)%1,1,.53)
   }
   this.port.done()
 }
}
