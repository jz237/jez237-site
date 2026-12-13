import {T,V,PI,TAU,sin,cos,mix,smooth,clamp,mesh,common,seed,bell,gate} from './core.js'
import {Braid} from './water.js'
// One continuous outer skin rolls in over the lip and descends to
// the buried lens. Material coordinates do not slide as the neck extends.
export function lining(u,stem=false,red=0){
 return new T.ShaderMaterial({uniforms:{...u,darkness:{value:red}},side:T.DoubleSide,
 vertexShader:`
 varying vec3 n0,p;
 varying vec2 st;
 void main(){
  p=position;n0=normal;st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 ${common}
 varying vec3 n0,p;
 varying vec2 st;
 uniform float darkness;
 void main(){
  vec3 v=normalize(cameraPosition-p);
  vec3 n=normalize(n0);
  if(dot(n,v)<0.)n=-n;
  vec2 q=${stem?'vec2(p.x+p.y*.48,p.z-p.y*.64)*.961':'st'};
  vec3 mass=texture2D(mapBio,q*vec2(1.46,1.037)).rgb;
  vec3 nano=texture2D(mapBio,q*vec2(7.6,6.)).rgb;
  vec3 fine=texture2D(mapBio,q*vec2(27.,32.)).rgb;
  vec3 l=normalize(lamp-p);
  vec2 warp=q*vec2(159.,26.)+.74*nano.gb+mass.gb*1.45;
  float knot=noise(warp);
  float fold=pow(sat(.51+.49*sin(q.x*147.+q.y*14.+knot*2.+mass.g*7.)),4.);
  float pin=peak((knot-.45)*16.);
  float vessel=sat(mass.r*1.11+.83*nano.r+.36*fine.r);
  float lacuna=pow(sat(.47+.51*cos(q.y*90.+2.*knot+4.*mass.g+2.*nano.g)),3.);
  float scar=noise(q*vec2(31.,14.)+.48*mass.gb);
  vec3 fat=mix(vec3(.157,.037,.026),vec3(.56,.324,.144),sat(.132+.83*scar+.214*fold));
  fat=mix(fat,vec3(.092,.009,.004),sat(vessel+.232*mass.b+.135*pin));
  fat=mix(fat,vec3(.072,.008,.005),darkness);
  fat*=.76+.33*mass.g+.31*nano.g+.082*fold+.083*fine.g-.151*lacuna;
  vec3 N=normalize(n+.16*(nano.gbr-vec3(.21,.09,.04))+.111*(mass.grb-.16)+vec3(.04,.113,-.06)*fold);
  float grazing=pow(1.-sat(dot(v,N)),2.);
  float key=sat(dot(N,l)*.56+.44);
  float back=pow(sat(dot(-v,l)),4.);
  float core=${stem?'1.':'.47+.53*(1.-smoothstep(.71,.955,st.y))'};
  float root=smoothstep(-1.526,-1.256,p.y);
  vec3 refl=textureCube(env,vec3(-1.,1.,1.)*reflect(-v,N)).rgb;
  vec3 c=fat*(vec3(.073,.098,.107)+(.1+.61*key)*(.49+.61*lit)+vec3(.165,.047,.008)*back);
  c+=vec3(.033,.006,.001)*peak((p.y+.855+.32*sin(time*1.44))*16.)*(1.-darkness);
  vec3 highlight=glint(p,N,v,.071);
  c+=highlight*(.12+.42*grazing+.13*pin+.14*scar)+refl*(.046+.21*grazing);
  c+=vec3(.33,.47,.51)*pow(sat(dot(normalize(vec3(.51,.82,-.23)+v),N)),48.)*(.28+.47*scar);
  c*=core*(.46+.54*root);
  gl_FragColor=vec4(c,1.);
 }`})
}
const wave=(a,u,t)=>.022*sin(3*a-2.3*u+.29*t)+.014*sin(7*a+6*u)+.009*cos(13*a+11*u+.67*t)+.0031*sin(a*31-u*7)
export class Siphon{
 constructor(group,u){
  const w=this.w=148,h=this.h=94,g=this.body=new T.PlaneGeometry(1,1,w,h)
  this.outer=mesh(group,g,lining(u));this.outer.frustumCulled=false
  this.vein=new Braid(group,31,39,.005,lining(u,true,.84))
  this.collar=new Braid(group,13,72,.0038,lining(u,true,.17))
  this.fringe=new Braid(group,122,16,.00155,lining(u,true,.24))
  this.off=V();this.axis=V();this.dir=V();this.half=V()
  this.base=V(.0,-1.514,2.208)
  this.rand=seed(53)
  this.seed=Array.from({length:155},()=>this.rand())
  this.films=new Braid(group,41,20,.002,lining(u,true,.43))
  this.bud=new Braid(group,20,81,.013,lining(u,true,.17))
  this.buddy=new Braid(group,39,26,.002,lining(u,true,.32))
  this.core=V()
 }
 point(p,a,v){
   const {height:H,time:t,neck,amount}=this
   let k=smooth(.45,.823,v),ang=a+.18*sin(9*v+2*a+t*.57)+.31*v
   let f=v/.815
   let lip=smooth(.56,.798,v),roll=smooth(.749,.924,v)
   const rise=mix(f,1.,lip)-.35*smooth(.806,1.,v)
   let side=.167-.092*sin(3.42*rise+.41*sin(2*a+.7*t))+.033*sin(6*rise+2*a+.54*t)
   side=mix(side,.202+.021*neck,lip)-.152*roll
   const lift=lip*(.009*sin(5*a+t)+.024*cos(2*a-1.1*t)+.011*sin(11*a+v*5))
   const pulse=bell(v,.467+.335*sin(t*1.84),.13)
   const radius=amount*(Math.max(.047,side+wave(ang,v,t)*(.91-.39*roll)+.016*pulse))
   let Y=(H*rise+lift*amount)+.0065*sin(ang*4.+v*17.+t)
   let X=.062*sin(t*.87-.9*rise)*rise+.064*rise*rise
   let Z=.048*cos(t*.64+rise*2.)*rise-.037*rise*rise
   // Top plane cants inward to face the observer.
   const tilt=.643*k
   p.set(X+radius*cos(ang),-1.516+Y+sin(tilt)*radius*sin(ang),2.208+Z+cos(tilt)*radius*sin(ang))
   return p
 }
 update(s,height,bud){
  let {w,h,body:g}=this
  const t=this.time=s.life;this.height=height;this.amount=s.root;this.neck=.42*s.beats[1]+.16*sin(t*1.29)
  const p=this.off
  for(let j=0;j<=h;j++){
   let v=j/h
   for(let i=0;i<=w;i++){
    const a=i*TAU/w
    this.point(p,a,v)
    g.attributes.position.setXYZ(j*(w+1)+i,p.x,p.y,p.z)
   }
  }
  g.attributes.position.needsUpdate=true;g.computeVertexNormals()
  const n=g.attributes.normal
  for(let j=0;j<=h;j++){
   let i=j*(w+1)
   p.fromBufferAttribute(n,i).add(this.half.fromBufferAttribute(n,i+w)).normalize()
   n.setXYZ(i,p.x,p.y,p.z);n.setXYZ(i+w,p.x,p.y,p.z)
  }
  this.vein.update((p,i,f)=>{
    let a=i*2.4+.068*sin(21*f+i)+.148*sin(i+f*7)
    this.point(p,a,f*(.514+.35*this.seed[i]))
  },(k,f)=>this.amount*(.42+.76*this.seed[k])*(1.-.83*f))
  this.collar.update((p,i,f)=>this.point(p,f*TAU,.614+.019*i+.026*sin(f*TAU*3+i)),(k,f)=>this.amount*(.64+.42*sin(32*f+k)))
  const ctr=this.core.set(0,0,0)
  for(let k=0;k<12;k++)ctr.add(this.point(p,k*TAU/12,.791))
  ctr.multiplyScalar(1/12)
  this.fringe.update((p,i,f)=>{
    const a=i*2.399,k=this.seed[i],v=.705+.108*k
    this.point(p,a,v)
    let h=f*(.064+.132*k)*this.amount,swirl=.33*sin(2*t+i*.31-f*2.8)
    p.x+=h*cos(a+swirl)*.84;p.z+=h*sin(a+swirl)*.84;p.y+=h*(.43+.63*k-f*.93+.21*sin(t*1.31-a*2))
  },(i,f)=>this.amount*(1.-.92*f)*(.51+.71*this.seed[i]))
  this.films.update((p,i,f)=>{
    let a=i*TAU/41+rip(i)
    this.point(p,a,.876).lerp(this.point(this.half,a+.46+.65*this.seed[i],.835),f)
    p.y+=this.amount*(.042+.012*sin(i+t))*sin(f*PI)
  },(i,f)=>this.amount*(.23+.68*(Math.abs(.5-f)*2)**4))
  this.bud.obj.visible=this.buddy.obj.visible=bud>.003
  if(this.bud.obj.visible){
    const center=(p,a,rho,turn)=>{
     let x=cos(a),y=sin(a),r=(.196+.031*cos(2*a+t*.47)+.013*sin(a*3.))*.82
     let bump=rho*(.044+.017*cos(a*3.+t*.54))*sin(turn)
     p.copy(ctr);p.x+=bud*(x*(r+bump)-.026*y)
     p.y+=bud*(.267+1.32*y*(r+bump));p.z+=bud*(.076*sin(2*a+.41*t)+rho*.052*cos(turn))
    }
    this.bud.update((p,i,f)=>center(p,f*TAU,1,i*TAU/20+f*TAU+.18*sin(f*TAU*6)),(i,f)=>bud*(.75+.24*cos(f*PI*8+i)))
    this.buddy.update((p,i,f)=>center(p,i*.16+f*.24,1+f*.91,i*.091+f*3.6+t*.32),(i,f)=>bud*(1-.83*f))
  }
  return ctr
 }
}
function rip(i){return .055*sin(i*471.1)}
