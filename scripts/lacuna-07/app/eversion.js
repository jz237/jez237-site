import {T,V,PI,TAU,mesh,sin,cos,seed,smooth,bell,mix,clamp,wrap,common} from './core.js'
import {eyeBatch} from './eyes.js'
import {Replica} from './replica.js'
import {Cuff} from './cuff.js'
export class Eversion{
 constructor(g,u,rig){
  this.cuff=new Cuff(g,u,rig)
  this.sleeve=this.cuff.sleeve
  this.model=new Replica(g,u,rig);this.replica=this.model.graft
 }
 update(s){this.cuff.update(s);this.model.update(s)}
}
// The film and the limbus share one set of coordinates in the unrolled tank.
// Sculpt a continuous saddle between each pair of sockets, not isolated rims.
// Build once; material waves and pressure are evaluated in the vertex shader.
const baseAt=(r)=>.842-r*.325
function socketFilm(sites){
 const w=476,h=164,g=new T.CylinderGeometry(.792,.792,1.962,w,h,true)
 const p=g.attributes.position,mask=new Float32Array(p.count),arcs=new Float32Array(p.count)
 for(let k=0;k<=w;k++){
  let a=k/w*TAU
  let close=sites.map(q=>[q,.825*wrap(a-q.a)]).filter(([q,x])=>Math.abs(x)<3.3*q.r)
  for(let i=0;i<=h;i++){
    let j=i*(w+1)+k,y=p.getY(j),d=4,arc=0,site=null
    for(let [q,x] of close){
     let dy=(y-q.y)/(.79+.24*q.j),s=Math.sqrt(x*x+dy*dy)/q.r
     if(s<d){d=s;arc=Math.atan2(dy,x);site=q}
    }
    let rise=.0032*sin(37*a+6*y+sin(13*y))+.0029*sin(59*y+4*sin(7*a+5*y))
    let radius=.798+rise+.0041*cos(29*a+2*sin(y*14))
    if(d<3.19){
      let influence=1.-smooth(1.02,2.81,d),r=site.r
      let collar=-.216*r+.128*r*bell(d,1.22,.31)+.029*r*cos(13*arc+4*d)*bell(d,1.45,.47)
      radius=mix(radius,baseAt(r)+collar,influence)
      mask[j]=1.-d/3.19
      arcs[j]=sin(9*arc+2*d)*bell(d,1.61,.61)
    }
    p.setXYZ(j,radius*sin(a),y,radius*cos(a))
  }
 }
 g.setAttribute('socket',new T.BufferAttribute(mask,1));g.setAttribute('crease',new T.BufferAttribute(arcs,1))
 g.computeVertexNormals()
 const N=g.attributes.normal
 for(let i=0;i<=h;i++){
  let j=i*(w+1),a=V().fromBufferAttribute(N,j).add(V().fromBufferAttribute(N,j+w)).normalize()
  N.setXYZ(j,a.x,a.y,a.z);N.setXYZ(j+w,a.x,a.y,a.z)
 }
 return g
}
export class CylinderColony{
 constructor(scene,u,eyes){
 this.eyes=eyes
 let n=this.n=284,rng=seed(240)
 this.near=eyeBatch(scene,u,12,87,2)
 this.wall=eyeBatch(scene,u,n-12,32,2)
 this.sites=[]
 // Poisson packing on an unrolled cylinder, with an explicit exclusion radius for each wet lid.
 const put=(a,y,r,j)=>this.sites.push({a,y,r,j})
 put(.084,.011,.081,.266);put(-.175,.127,.053,.136);put(.311,.086,.073,.227)
 put(-.161,-.118,.061,.75);put(.08,-.258,.058,.12)
 while(this.sites.length<n){
   let i=this.sites.length,ok=false,r=.031+.052*rng()
   for(let tries=0;tries<240&&!ok;tries++){
     let a=(rng()-.5)*(i<19?1.18:TAU),y=(rng()-.5)*(i<19?.73:1.72)
     if(tries>25)r*=.975
     if(this.sites.every(q=>Math.hypot(.815*Math.atan2(sin(q.a-a),cos(q.a-a)),q.y-y)>1.545*(q.r+r))){put(a,y,r,rng());ok=true}
   }
   if(!ok)put(PI*(2*rng()-1),.904,.006,rng())
 }
 this.skin=mesh(scene,socketFilm(this.sites),new T.ShaderMaterial({uniforms:u,side:T.FrontSide,transparent:true,depthWrite:false,forceSinglePass:true,vertexShader:`
 attribute float socket,crease;
 varying vec2 st;varying vec3 P,N;varying float rim,rugose;
 uniform float filmSkin,time,pulse;
 void main(){
  st=uv;rim=socket;rugose=crease;
  float a=atan(position.x,position.z);
  float peristalsis=.0037*sin(time*1.7+4.*a+2.*position.y)+.0029*pulse;
  P=position;
  P.xz=normalize(position.xz)*mix(.792,length(position.xz)+peristalsis*(1.-smoothstep(.12,.56,socket)),filmSkin);
  N=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:`
 ${common}
 varying vec2 st;varying vec3 P,N;varying float rim,rugose;uniform float filmSkin;
 void main(){
 vec3 v=normalize(cameraPosition-P),n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec2 coord=st*vec2(3.,2.)+vec2(.021*sin(8.*P.y),.026*cos(63.*st.x))+.03*rim;
 vec3 tex=texture2D(mapBio,coord).rgb;
 vec3 f=texture2D(mapBio,coord*5.).rgb;
 float pores=noise(coord*vec2(155.,124.)+.43*f.bg);
 float ligature=noise(coord*vec2(14.,42.)+.74*tex.gb);
 float ring=peak(16.*(rim-.607));
 float folds=.5+.5*sin(102.*rim+5.9*ligature+1.78*rugose+.95*f.b);
 float crush=smoothstep(.19,.62,rim);
 vec3 base=mix(vec3(.344,.204,.117),vec3(.295,.098,.044),crush);
 base=mix(base,vec3(.098,.012,.009),sat(tex.r+f.r*.46+f.b+.25*pores+.18*ring));
 base*=.30+.49*tex.g+.22*pores+.26*ligature+.12*folds+.093*rugose-.235*ring;
 n=normalize(n+.112*(f.gbr-.27)+.082*(tex.bgr-.25)+vec3(.045*folds,.043*pores,-.011*rugose));
 vec3 L=normalize(lamp-P);
 float attenuation=1.-.51*smoothstep(.53,.71,rim);
 vec3 color=base*(vec3(.32,.42,.49)*(.82+.53*white)+vec3(.96,.83,.71)*(.19+lit*(.13+.71*sat(dot(L,n)))))*attenuation;
 color+=glint(P,n,v,.063)*(.081+.166*folds+.092*pores);
 color+=vec3(.102,.035,.019)*ring*(.9+.4*rugose);
 float fresnel=1.-sat(dot(n,v));
 color+=vec3(.084,.074,.06)*fresnel*fresnel;
 if(flatMode>.5)color=vec3(.17+.31*sat(dot(n,L)));
 float wake=peak((atan(P.x,P.z)-1.028)*3.81)*peak((P.y-.123)*1.73);
 float front=filmSkin+(.79-.79*filmSkin)*wake*smoothstep(.012,.108,filmSkin);
 gl_FragColor=vec4(color,front*sat(.94+.12*tex.r+.12*tex.b+.166*f.g+.17*crush+.14*fresnel));
 }`}))
 this.M=new T.Matrix4()
 this.skin.renderOrder=9
 }
 update(s){
  const fade=s.filmSkin
  this.near.inst.visible=this.wall.inst.visible=this.skin.visible=fade>.002
  if(!this.skin.visible)return
  let m=this.M
  this.sites.forEach(({a,y,r,j},i)=>{
   // The first movement is confined to the grazing edge, followed by a
   // fast recruitment front. All sites keep their identity as lenses turn.
   let edge=bell(wrap(a-.998),0,.329)*bell(y,.104,.581)
   let arrival=481.38-1.592*edge+.26*j
   let phase=s.f<485?smooth(arrival,arrival+.38+j*.22,s.f):clamp(fade*1.23-.18*j,.0001,1)
   phase=Math.max(.0001,phase*(.31+.69*smooth(480.93,481.95,s.f)))
   let q=r*phase*(1.+.037*sin(4*a+s.t*1.41))
   let d=mix(.793,baseAt(r),fade+edge*(1.-fade))
   m.makeRotationY(a).scale(V(q,q*(.79+.24*j),q)).setPosition(d*sin(a),y,d*cos(a))
   const set=i<12?this.near:this.wall
   set.put(i<12?i:i-12,m,phase*(1.-s.relief)*(1.-bell((s.t+j*8)%6.6,1,.16)),j,1.-.92*smooth(498.8,499.96,s.f),clamp(.93-.59*s.lit*Math.max(0,sin(a)*s.L.x+cos(a)*s.L.z)+.06*cos(j*94.+s.t*.47)))
  })
  this.near.done();this.wall.done()
 }
}
