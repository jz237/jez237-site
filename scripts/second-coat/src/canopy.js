import {T,V,group,box,rod,orb,bake,rng,s,mix,clamp,vert,tau,shader,animate,dated} from './stage.js'
import {finishes} from './industrial.js'

// One branch hierarchy per crown. Leaves are attached to short shoots in
// pairs or alternately. Bent outlines also cast their actual shadows.
const Y=V(0,1,0),radial=(a,r=1,y=0)=>V(Math.cos(a)*r,y,Math.sin(a)*r)
const cache=[],color=c=>new T.Color(c)
let bark,foliage,reed
function materials(){
 if(bark)return
 const air=vert.replace('attribute vec3 tint;',`attribute vec3 tint;
 uniform float time;`).replace('P=p.xyz;',`
  // Large, slow crown response. A smaller gust moves out to each leaf tip.
  float hold=smoothstep(1.2,5.,position.y);
  float wave=.056*sin(1.47*time+.62*p.x+.52*p.z+.053*p.y)+.022*cos(time*2.74+.81*p.z);
  p.xz+=vec2(.88,.437)*(hold*wave);
  // TIPS
  P=p.xyz;`)
 bark=shader(`
 void main(){
  vec3 n=normalize(N);
  vec2 q=vec2(st.x+.049*noise(st*vec2(15.,1.7)),st.y+.04*noise(st*16.));
  float grain=noise(q*vec2(40.,6.))*.64+noise(q*vec2(88.,18.))*.36;
  float ridge=.71+smoothstep(.18,.79,grain)*.53;
  vec3 al=C*(ridge+.34*noise(st*128.));
  al=mix(al,al*vec3(.741,.914,.618),.84*smoothstep(.41,.94,noise(st*7.)));
  gl_FragColor=vec4(fog(al*(lightAt(n)+.039)),1.);
 }`,{},{vertexShader:air})
 const leafVertex=air.replace('// TIPS',`
  float gust=.005*sin(time*6.73+5.47*p.x+4.72*p.z)+.008*sin(time*4.49+p.y*11.38+p.x*2.2);
  p.xyz+=gust*vec3(.52,.75,.91)*uv.y*uv.y;`)
 foliage=shader(`
 void main(){
  vec3 n=normalize(N);
  vec2 q=st;
  float x=abs(q.x);
  float rib=1.-smoothstep(.002,.039+fwidth(x)*.55,x);
  float side=abs(fract(q.y*7.-x*1.48+.71*x*x)-.5);
  float lines=.13*(1.-smoothstep(.0,.085+fwidth(q.y)*4.,side))+.182*rib;
  float fades=1.-smoothstep(1.8,9.,distance(cameraPosition,P));
  float shade=.78+.16*q.y+.1*x;
  vec3 al=C*(shade+.126*noise(P.xz*13.4)+lines*fades);
  float transmission=max(0.,dot(-n,lightDir))*.52;
  float broad=.19+.24*clamp(n.y,0.,1.);
  vec3 lit=lightAt(gl_FrontFacing?n:-n)*.7+vec3(.94,1.,.75)*(broad+transmission)*sun;
  float gloss=pow(max(dot(reflect(normalize(P-cameraPosition),n),lightDir),0.),17.);
  vec3 c=al*(lit+.025)+vec3(.089,.092,.063)*gloss*sun;
  gl_FragColor=vec4(fog(c),1.);
 }`,{},{vertexShader:leafVertex})
 reed=shader(`
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  float stripe=.81+.36*st.y-.181*abs(st.x)+.084*noise(st*vec2(12.,4.));
  vec3 al=C*stripe*(.306+.74*smoothstep(.0,.57,st.y));
  vec3 lit=lightAt(n)*.65+vec3(.42,.43,.256)*sun;
  gl_FragColor=vec4(fog(al*(lit+.023)),1.);
 }`,{},{vertexShader:leafVertex})
}
class Batch{
 p=[];n=[];uv=[];c=[];tri=[]
 add(a,n,u,v,c,shade=1){
  this.p.push(a.x,a.y,a.z);this.n.push(n.x,n.y,n.z)
  this.uv.push(u,v);this.c.push(c.r*shade,c.g*shade,c.b*shade)
  return this.p.length/3-1
 }
 geo(){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  geometry.setAttribute('tint',new T.Float32BufferAttribute(this.c,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  geometry.setIndex(this.tri)
  geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.104
  return geometry
 }
 // Rings follow the centre line, including the elbow in the main trunk.
 tube(points,radii,tone,sides){
  let right,run=0
  for(let j=0;j<points.length;j++){
   let p=points[j],prev=points[Math.max(0,j-1)],next=points[Math.min(points.length-1,j+1)]
   let dir=next.clone().sub(prev).normalize()
   if(!right)right=Math.abs(dir.z)<.93?V(0,0,1):V(1,0,0)
   let left=dir.clone().cross(right).normalize()
   right=left.clone().cross(dir).normalize()
   run+=p.distanceTo(prev)
   for(let k=0;k<=sides;k++){
    let a=k*tau/sides,r=radii[j]
    let n=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(left,Math.sin(a))
    let q=p.clone().addScaledVector(n,r*(1+.048*Math.cos(5*a+run*.391)))
    let i=this.add(q,n,k/sides,run,tone)
    if(j&&k)this.tri.push(i-sides-2,i-sides-1,i,i-sides-2,i,i-1)
   }
  }
 }
}
function crown(seed){
 const wood=new Batch(),green=new Batch(),r=rng(603+seed*573)
 const trunk=color(seed%2?0x615345:0x514237),twigs=color(0x574632)
 const tones=(seed%2?[0x405f2d,0x4a6830,0x658332,0x74843e,0x92a150]:[0x314b24,0x4a622c,0x617938,0x808a3d,0x82924e]).map(color)
 function leaflet(start,axis,length,width,ao){
  let tangent=axis.clone().cross(Y).normalize()
  if(tangent.lengthSq()<.1)tangent.set(1,0,0)
  tangent.applyAxisAngle(axis,(r()-.5)*1.39)
  let normal=tangent.clone().cross(axis).normalize()
  let bend=(.032+.23*r())*length
  let tint=tones[Math.floor(r()*4.96)]
  let mid=start.clone().addScaledVector(axis,length*.46).addScaledVector(Y,bend)
  let i=green.add(start,normal,0,0,tint,ao*.75)
  for(let k of [-1,1]){
   let d=tangent.clone().multiplyScalar(k*width)
   let n=normal.clone().addScaledVector(tangent,k*.25).normalize()
   let one=start.clone().lerp(mid,.61).addScaledVector(d,.87).addScaledVector(normal,-width*.182)
   let two=mid.clone().addScaledVector(axis,.102*length).addScaledVector(d,.987).addScaledVector(normal,-width*.22)
   let three=start.clone().addScaledVector(axis,length*.778).addScaledVector(Y,bend*.59).addScaledVector(d,.563)
   green.add(one,n,k,.28,tint,ao);green.add(two,n,k,.56,tint,ao);green.add(three,n,k,.777,tint,ao*1.064)
  }
  green.add(mid,normal,0,.46,tint,ao)
  green.add(start.clone().addScaledVector(axis,length),normal,0,1,tint,ao*1.11)
  for(let j of [0,1,7,1,2,7,2,3,7,3,8,7,0,7,4,4,7,5,5,7,6,6,7,8])green.tri.push(i+j)
 }
 function spray(p,ang,amount){
  let dir=radial(ang,.78,.074+.927*r()).normalize()
  let end=p.clone().addScaledVector(dir,(.248+.296*r())*amount)
  wood.tube([p,end],[.0054,.00143],twigs,3)
  let leaves=seed%2?13:11
  for(let i=0;i<leaves;i++){
   let t=(i+r()*.66)/leaves
   let a=ang+(i%2?1:-1)*(.369+r()*1.37)
   let a1=radial(a,1,(r()-.62)*1.23+.28*t).normalize()
   let l=(.135+r()*.099)*amount*(1.-.26*t)
   let base=p.clone().lerp(end,t)
   leaflet(base,a1,l,l*(seed%2?.256:.342),.56+.395*s(2.9,6.65,base.y)+.143*r())
  }
 }
 const points=[V(0,-.079,0),V(.016,.166,.014),V(.056,1.18,-.021),V(-.036,2.164,.012),V(.059,2.817,-.02),V(.07,3.658,.13),V(.178,4.714,-.008),V(-.158,5.499,.198),V(.018,6.227,.174)]
 const rads=[.192,.156,.134,.114,.105,.087,.063,.044,.012]
 wood.tube(points,rads,trunk,11)
 for(let i=0;i<7;i++){
  const ang=i*2.4
  wood.tube([points[1],radial(ang,.21,.018),radial(ang+.058,.33,-.019)],[.072,.041,.013],trunk,6)
 }
 for(let j=0;j<18;j++){
  const u=(j+.4)/18,t=2.693+u*5.097
  const p=points[Math.floor(t)].clone().lerp(points[Math.ceil(t)],t%1)
  const a=j*2.399+r()*.671
  const radius=(1.739+.33*r())*(1.-s(.52,1.173,u)*.816)
  const delta=radial(a,radius,1.004+.75*r()-.987*u)
  const anchor=p.clone().addScaledVector(delta,.36).addScaledVector(Y,.164)
  const p1=p.clone().addScaledVector(delta,.691).addScaledVector(radial(a+1.571),.133)
  const end=p.clone().add(delta)
  wood.tube([p,anchor,p1,end],[.058-.034*u,.04-.014*u,.021,.0077],trunk,7)
  for(let j=0;j<6;j++){
   const base=j<3?anchor.clone().lerp(p1,j*.432):p1.clone().lerp(end,(j-3)*.5)
   const a0=a+(j%2?-1:1)*(.83+r()*1.096)
   const extension=radial(a0,.24+r()*.438,.289+r()*.545-.157*u)
   const tip=base.clone().add(extension)
   const knot=base.clone().lerp(tip,.627).addScaledVector(radial(a0+.91),.072)
   wood.tube([base,knot,tip],[.019,.01,.0045],twigs,5)
   for(let q=0;q<6;q++){
    let b=q<2?base.clone().lerp(knot,.46+q*.52):knot.clone().lerp(tip,(q-1)*.25)
    spray(b,a0+(q%2?-1:1)*(.11+r()*1.749),.876+r()*.346)
   }
  }
 }
 green.tri.reverse()
 return [wood.geo(),green.geo()]
}
export function tree(parent,x,z,height,start,i){
 materials()
 const root=group(parent,x,start<2002?.14:.367,z,2.71*i)
 const [trunk,leaves]=cache[i%4]??=crown(i%4)
 root.add(new T.Mesh(trunk,bark),new T.Mesh(leaves,foliage))
 animate(e=>{
  const u=s(start,start+38,e.year)
  root.visible=e.year>=start
  const scale=height/6.91*(.343+.657*u)
  root.scale.set(scale*(.844+.163*u),scale,scale*.877)
 })
 if(start<2002){
  const bed=dated(group(parent,x,.154,z),start)
  const {zinc}=finishes()
  rod(bed,[0,0,0],[0,.009,0],.508,0x31291e,zinc,.508,28)
  for(let j=0;j<35;j++){
   let a=j*tau/35
   rod(bed,radial(a,.246,.012).toArray(),radial(a,.514,.012).toArray(),.013,0x48443d,zinc,.021,5)
  }
  for(let rad of [.239,.394,.507]){
   for(let j=0;j<24;j++)rod(bed,radial(j*tau/24,rad,.014).toArray(),radial((j+1)*tau/24,rad,.014).toArray(),.013,0x4d4942,zinc,.013,5)
  }
  bake(bed)
  return
 }
 const planter=dated(group(parent,x,0,z),start),{zinc,tar}=finishes()
 box(planter,0,.245,0,3.21,.246,1.219,0xc7bdac,'cement')
 box(planter,0,.365,0,3.099,.044,1.118,0x392f26,tar)
 for(let k of [-1,1]){
  box(planter,0,.38,.58*k,3.222,.07,.073,0x85786b,'cement')
  box(planter,1.565*k,.38,0,.078,.07,1.231,0x85786b,'cement')
 }
 for(let j=0;j<4;j++){
  let a=j*tau/4+.785,xx=.369*Math.cos(a),zz=.369*Math.sin(a)
  rod(planter,[xx,.31,zz],[xx,1.272,zz],.014,0x343b35,zinc)
  for(let y of [.586,1.252])rod(planter,[xx,y,zz],[-zz,y,xx],.013,0x3e443c,zinc)
 }
 bake(planter)
 meadow(planter,0,.387,0,2.91,.912,36,179*i+2)
}

export function meadow(parent,x,y,z,w,d,count,seed=179){
 materials()
 const r=rng(seed+712),sprigs=new Batch()
 const palette=[0x576129,0x616639,0x5b7936,0x748840,0x909353,0x3f5a2e,0xa49754].map(color)
 for(let j=0;j<count;j++){
  let patch=V(x+(r()-.5)*w,y-.007,z+(r()-.5)*d)
  let h=.254+r()*.417
  for(let k=0;k<46;k++){
   const a=r()*tau,ray=radial(a),tangent=radial(a+1.571)
   const p=patch.clone().addScaledVector(ray,r()*.086)
   let side=.107+r()*.41,wide=.004+r()*.014
   let l=h*(.64+r()*.521),curve=.262+r()*.37,tint=palette[Math.floor(r()*palette.length)]
   for(let i=0;i<=5;i++){
    let f=i/5
    let q=p.clone().addScaledVector(ray,side*l*f*(.5+1.41*f))
    q.y+=l*(1.51*f-curve*1.81*f*f)
    let span=wide*(1.-f*f)
    let n=ray.clone().multiplyScalar(-1).addScaledVector(Y,.153+f).normalize()
    let idx=sprigs.add(q.clone().addScaledVector(tangent,-span),n,-1,f,tint)
    sprigs.add(q.addScaledVector(tangent,span),n,1,f,tint)
    if(i)sprigs.tri.push(idx-2,idx-1,idx+1,idx-2,idx+1,idx)
   }
   if(k<4&&j%3!==2){
    let r1=p.clone().addScaledVector(ray,.124).addScaledVector(Y,h*1.058)
    let r2=r1.clone().addScaledVector(ray,.089).addScaledVector(Y,.165)
    sprigs.tube([p,r1],[.0027,.0019],tint,3)
    sprigs.tube([r1,r1.clone().lerp(r2,.463),r2],[.005,.013,.0006],color(k%2?0xc6af74:0xaa814b),4)
   }
  }
 }
 parent.add(new T.Mesh(sprigs.geo(),reed))
}

// The old projecting sign bracket supports a terracotta bowl years later.
export function hangingGarden(parent,x,y,z){
 materials()
 const plant=group(parent,x,y,z),r=rng(4127),{zinc}=finishes()
 const bowl=shader(`
 void main(){
  vec3 n=normalize(N);
  float p=noise(st*vec2(108.,63.))*.73+.27*noise(st*vec2(9.,18.));
  vec3 c=C*(.65+.67*p);
  c=mix(c,vec3(.286,.234,.191),.67*smoothstep(.74,.89,p));
  gl_FragColor=vec4(fog(c*lightAt(n)),1.);
 }`)
 const ring=(p,q,a,b,c,m=bowl)=>rod(plant,[0,p,0],[0,q,0],a,c,m,b,26)
 ring(-.27,-.236,.135,.148,0x8d492a)
 ring(-.236,-.036,.146,.213,0xb86c41)
 ring(-.054,-.041,.21,.213,0x743821)
 ring(-.036,-.004,.226,.227,0xae5734)
 ring(-.004,.001,.206,.206,0x31271b)
 ring(.42,.497,.011,.014,0x393939,zinc)
 for(let j=0;j<3;j++){
  let a=j*tau/3
  rod(plant,radial(a,.213,-.037).toArray(),[0,.449,0],.004,0x564f41,zinc)
 }
 const flowers=new Batch(),leaves=new Batch(),vine=new Batch()
 const green=color(0x415427)
 function leaf(parent,base,axis,normal,len,w,tint){
  let right=axis.clone().cross(normal).normalize()
  normal=right.clone().cross(axis).normalize()
  let p=base.clone().addScaledVector(axis,len*.54)
  let q=parent.add(p,normal,0,.5,tint)
  for(let k=0;k<=9;k++){
   let a=k*tau/9,d=Math.cos(a),f=Math.sin(a)
   let v=base.clone().addScaledVector(axis,len*(.5+.5*d)).addScaledVector(right,w*f)
   v.addScaledVector(normal,len*(.16*f*f+.069*Math.cos(4*a)))
   let n=normal.clone().addScaledVector(right,-.49*f).addScaledVector(axis,-.3*d).normalize()
   let m=parent.add(v,n,f,.5+.5*d,tint,.76+.41*r())
   if(k)parent.tri.push(q,m,m-1)
  }
 }
 for(let j=0;j<33;j++){
  const a=j*2.399,h=.168+r()*.264,long=j%4===1
  let start=radial(a,.137*r(),0)
  let knot=radial(a,.191,long?.102:h*.44)
  let tip=radial(a,.188+r()*.204,long?-.218-r()*.317:h*.718)
  vine.tube([start,knot,tip],[.0046,.004,.0023],green,4)
  for(let i=0;i<10;i++){
   let p=i<3?start.clone().lerp(knot,i/3):knot.clone().lerp(tip,(i-2)*.125)
   let dir=radial(a+(i%2?1:-1)*(.929+r()*.846),1,r()-.517-(long?.415:0)).normalize()
   let n=Y.clone().addScaledVector(radial(a),.71)
   let l=.061+r()*.055
   leaf(leaves,p,dir,n,l,l*.433,color([0x314f23,0x405f2f,0x697932,0x70833a][i%4]))
  }
  if(j%3!==1)continue
  for(let m=0;m<6;m++){
   let axis=radial(r()*tau,.64,r()*.813+.04).normalize()
   let center=tip.clone().addScaledVector(axis,.024)
   let u=axis.clone().cross(Y).normalize(),v=axis.clone().cross(u)
   for(let k=0;k<5;k++){
    let rot=k*tau/5
    let a=u.clone().multiplyScalar(Math.sin(rot)).addScaledVector(v,Math.cos(rot)).addScaledVector(axis,.39).normalize()
    leaf(flowers,center,a,axis,.024,.011,color(k%2?0xcb5034:0xa92d1b))
   }
  }
 }
 bake(plant)
 plant.add(new T.Mesh(vine.geo(),bark),new T.Mesh(leaves.geo(),foliage),new T.Mesh(flowers.geo(),foliage))
}
