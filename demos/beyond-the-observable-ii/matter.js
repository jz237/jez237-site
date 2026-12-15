// Units are local to each encounter. Stars follow orientation, never translation.
import * as THREE from '../the-birth-of-consciousness/vendor/three.module.js'
export const T=THREE
export const media='https://media.jez237.com/demos/beyond-the-observable-ii/media-018c30650b843c10/'
export const V=(...args)=>new T.Vector3(...args), C=c=>new T.Color(c), pi=Math.PI, tau=2*pi
export const {sin,cos,pow,abs,max,min,sqrt,exp,atan2,floor}=Math
export const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){x=sat((x-a)/(b-a));return x*x*(3-2*x)}
export function bump(a,b,c,d,t){return smooth(a,b,t)*smooth(d,c,t)}
// A short-lived packet of deterministic typed arrays can be prepared in
// a worker. Restore all affected random streams when replaying each entry,
// so a fallback build and an off-thread build generate identical geometry.
let loom
export function composeBuffers(packet,build){
 const before=loom
 loom={packet,read:packet.length>0,index:0,streams:[],nested:false}
 try{
   let w=build()
   if(loom.read&&loom.index!==packet.length)throw Error('Unused scene buffer')
   return w
 }finally{loom=before}
}
export function bake(name,factory){
 if(!loom||loom.nested)return factory()
 if(loom.read){
   const block=loom.packet[loom.index++]
   if(!block||block.name!==name||block.seeds.length!==loom.streams.length)throw Error('Scene buffer mismatch')
   block.seeds.forEach((v,i)=>loom.streams[i].restore(v))
   return block.data
 }
 loom.nested=true
 let data
 try{data=factory()}finally{loom.nested=false}
 loom.packet.push({name,data,seeds:loom.streams.map(x=>x.state())})
 return data
}
export function meshData(name,make){
 if(!loom||loom.nested)return make()
 let attrs=bake(name,()=>{
    const g=make(),a=[]
    for(let [key,attr] of Object.entries(g.attributes))a.push([key,attr.array,attr.itemSize])
    if(g.index)a.push(['index',g.index.array,1])
    return a
 })
 let g=new T.BufferGeometry()
 for(let [key,array,count] of attrs){
    let a=new T.BufferAttribute(array,count)
    if(key==='index')g.setIndex(a)
    else g.setAttribute(key,a)
 }
 return g
}
export function rng(seed){
 let i=seed>>>0
 const f=(x=1)=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return (i/4294967296)*x}
 f.pm=(x=1)=>2*f(x)-x
 if(loom&&!loom.nested){f.state=()=>i;f.restore=v=>i=v;loom.streams.push(f)}
 f.dir=()=>{let y=f.pm(),a=f(tau),r=sqrt(1-y*y);return V(cos(a)*r,y,sin(a)*r)}
 return f
}
export function place(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
export const group=(p,...xyz)=>place(p,new T.Group(),...xyz)
export function put(p,g,m,...xyz){return place(p,new T.Mesh(g,m),...xyz)}
export const sphere=(r=1,q=72)=>meshData('orb'+q,()=>new T.SphereGeometry(r,q,max(12,q>>1)))
export const box=(a=1,b=1,c=1)=>new T.BoxGeometry(a,b,c)
export const metal=(color,roughness=.58,metalness=.28,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
export const flat=(color,g=1,extra={})=>new T.MeshBasicMaterial({color:C(color).multiplyScalar(g),...extra})
export const addBlend={transparent:true,blending:T.AdditiveBlending,depthWrite:false}
export const over={transparent:true,depthWrite:false}
export function bar(parent,a,b,ra,mat,rb=ra,n=8){
 let o=put(parent,new T.CylinderGeometry(rb,ra,a.distanceTo(b),n),mat)
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 return o
}
export function tube(parent,points,r,mat,n=56,sides=6,closed=false){
 let curve=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)),closed)
 return put(parent,new T.TubeGeometry(curve,n,r,sides,closed),mat)
}
export function loop(p,r,t,m,n=128,arc=tau){return put(p,new T.TorusGeometry(r,t,7,n,arc),m)}
export function instances(p,g,m,n,fn){
 let obj=place(p,new T.InstancedMesh(g,m,n)),o=new T.Object3D()
 const attrs=bake('matrix'+n,()=>{
 for(let i=0;i<n;i++){
   o.position.set(0,0,0);o.scale.setScalar(1);o.rotation.set(0,0,0)
   const c=fn(o,i);o.updateMatrix();obj.setMatrixAt(i,o.matrix)
   if(c!==undefined)obj.setColorAt(i,c.isColor?c:C(c))
 }
 return [obj.instanceMatrix.array,obj.instanceColor?.array]
 })
 if(loom?.read){
   obj.instanceMatrix=new T.InstancedBufferAttribute(attrs[0],16)
   if(attrs[1])obj.instanceColor=new T.InstancedBufferAttribute(attrs[1],3)
 }
 return obj
}
// Time-keyed cubic Hermite interpolation. End tangents deliberately nonzero.
export function track(rows){
 const out=Array(rows[0].length-1).fill(0)
 return t=>{
   let i=0;while(i+2<rows.length&&t>rows[i+1][0])i++
   let a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)],span=c[0]-b[0]
   let u=max(-.18,min(1.14,(t-b[0])/span)),v=1-u
   for(let j=1;j<b.length;j++){
     let l=(c[j]-a[j])*span/(c[0]-a[0]),r=(d[j]-b[j])*span/(d[0]-b[0])
     out[j-1]=b[j]*v*v*(1+2*u)+c[j]*u*u*(1+2*v)+u*v*(v*l-u*r)
   }
   return out
 }
}
export function rail(w,rows){
 if([4,8,13,15,21,22,23,55].includes(w.id)){
  // Cartesian look-at interpolation can briefly reverse when a probe
  // passes within centimeters of the eye. Interpolate bearings instead.
  let prev
  const at=track(rows.map(([t,x,y,z,a,b,c,r,f])=>{
    let X=a-x,Y=b-y,Z=c-z,heading=atan2(X,-Z)
    if(prev!=null)heading=prev+atan2(sin(heading-prev),cos(heading-prev))
    prev=heading
    return [t,x,y,z,heading,atan2(Y,Math.hypot(X,Z)),Math.log(Math.hypot(X,Y,Z)),r,f]
  }))
  w.fly=u=>{
    const [x,y,z,a,b,d,r,f]=at(u),l=exp(d),h=l*cos(b)
    w.pose(x,y,z,x+h*sin(a),y+l*sin(b),z-h*cos(a),r,f)
  }
  return at
 }
 const at=track(rows);w.fly=u=>w.pose(...at(u));return at
}
export function curve(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n,i))}
const loader=new T.TextureLoader(), maps=new Map()
export const atlas=['stars','saturn','earth','night','clouds','wmap','jupiter']
export const textureFiles={10:['saturn'],2:['earth','night','clouds'],3:['earth','night','clouds'],4:['earth','night','clouds'],7:['jupiter'],8:['jupiter'],11:['saturn'],29:['wmap'],36:['jupiter'],45:['earth','night','clouds']}
export const reducedMaps=new Set()
export function request(name){
 const hit=maps.get(name)
 if(hit)return hit.promise
 // Always resolve to one complete level before building a scene. If an
 // expensive transfer is late, retain the cheap level throughout the shot.
 const rec={};maps.set(name,rec)
 rec.promise=new Promise((resolve,reject)=>{
  let settled=false
  function finish(tex,low){
    if(settled){tex.dispose();return}
    settled=true;clearTimeout(timer)
    tex.wrapS=T.RepeatWrapping;tex.anisotropy=4
    if(maps.get(name)!==rec){tex.dispose();resolve(null);return}
    if(low)reducedMaps.add(name);else reducedMaps.delete(name)
    rec.tex=tex;rec.ready=true;resolve(tex)
  }
  async function fallback(){
    if(settled||rec.restoring)return
    rec.restoring=true
    try{finish((await import('./recovery.js')).recovery(T,name),true)}
    catch(e){if(!settled){maps.delete(name);reject(e)}}
  }
  function fetchMap(again=false){
    if(settled)return
    let tex=loader.load(media+'maps/'+name+'.webp'+(again?'?retry=1':''),async img=>{
      // onload does not guarantee decoded pixels. Let the browser prepare
      // a large atlas in its decode queue, not on the first WebGL upload.
      if(typeof img.image?.decode==='function'){
        try{await img.image.decode()}catch{} // Older engines can still upload on load.
      }
      // Transfer-ready pixels avoid an expensive format conversion on the
      // rendering thread with some drivers. A bitmap does its own Y flip.
      if(!settled&&name!=='stars'&&globalThis.createImageBitmap){
        try{
          const plane=await createImageBitmap(img.image,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
          img.image=plane;img.flipY=false;img.needsUpdate=true
          img.addEventListener('dispose',()=>plane.close())
        }catch{} // The original decoded image is still a valid upload.
      }
      finish(img,false)
    },undefined,()=>{
      tex.dispose()
      if(!again)setTimeout(()=>fetchMap(true),410)
      else fallback()
    })
  }
  const timer=setTimeout(fallback,name==='stars'?2300:8500)
  fetchMap()
 })
 return rec.promise
}
export function texture(name){return maps.get(name)?.ready?maps.get(name).tex:noiseMap()}
export function retainTextures(ids){
 let names=new Set(['stars',...ids.flatMap(i=>textureFiles[i]||[])])
 for(const [name,r] of maps)if(!names.has(name)){
    r.tex?.dispose();maps.delete(name);reducedMaps.delete(name)
 }
}
export function warmTextures(i){return Promise.all(['stars',...(textureFiles[i]||[])].map(request))}
let noise
export function noiseMap(){
 if(!noise){
  const r=rng(9211),data=new Uint8Array(256*256*4)
  for(let i=0;i<65536;i++){data[i*4]=floor(r(256));data[i*4+2]=floor(r(256));data[i*4+3]=255}
  for(let y=0;y<256;y++)for(let x=0;x<256;x++)data[(x+y*256)*4+1]=data[4*(((x+37)&255)+256*((y+17)&255))]
  noise=new T.DataTexture(data,256,256,T.RGBAFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true
 }
 return noise
}
export const U=v=>({value:v})
export const globals={sheet:U(null),pixels:U(900),detail:U(1),gentle:U(0),comparison:U(0)}
export const math=`
uniform sampler2D sheet;
uniform float sec,age,k,variant,detail,pixels,gentle;
uniform vec3 sun;
#define PI 3.141592654
#define TAU 6.283185307
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float sp(float a,float b,float x){float q=sat((x-a)/(b-a));return q*q*(3.-2.*q);}
float gate(float a,float b,float c,float d,float x){return sp(a,b,x)*sp(d,c,x);}
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
mat2 rot(float t){float c=cos(t),s=sin(t);return mat2(c,-s,s,c);}
float n3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 v=texture2D(sheet,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.).rg;
 return mix(v.x,v.y,f.z);
}
float n2(vec2 p){vec2 f=fract(p);return texture2D(sheet,(floor(p)+f*f*(3.-2.*f)+.5)/256.).b;}
float fb(vec3 p){return .53*n3(p)+.27*n3(p*2.13+7.3)+.13*n3(p*4.26-4.2)+.07*n3(p*8.9);}
float f2(vec2 p){return .53*n2(p)+.27*n2(p*2.13+7.3)+.13*n2(p*4.26-4.2)+.07*n2(p*8.9);}
float spec(vec3 n,vec3 l,vec3 v,float s){return pow(max(0.,dot(normalize(v+l),n)),s);}
vec2 uvDir(vec3 rd){return vec2(atan(rd.z,-rd.x)/TAU+.5,asin(clamp(rd.y,-1.,1.))/PI+.5);}
`
export const vary=`varying vec3 p,wp,wn; varying vec2 tc; varying vec3 tint;`
export const vertex=(extra='',head='')=>vary+head+`
void main(){
 tc=uv;p=position;vec3 nn=normal;tint=vec3(1.);
 {`+extra+`}
 vec4 loc=vec4(p,1.);
 #ifdef USE_INSTANCING
  loc=instanceMatrix*loc;
  mat3 inst=mat3(instanceMatrix);
  nn=inst*(nn/max(vec3(1.e-10),vec3(dot(inst[0],inst[0]),dot(inst[1],inst[1]),dot(inst[2],inst[2]))));
 #endif
 #ifdef USE_INSTANCING_COLOR
  tint=instanceColor;
 #endif
 vec4 q=modelMatrix*loc;
 wp=q.xyz;wn=normalize((vec4(normalMatrix*nn,0.)*viewMatrix).xyz);
 gl_Position=projectionMatrix*viewMatrix*q;
}
`
export function shader(w,vs,fs,uniforms={},cfg={}){
 return new T.ShaderMaterial({uniforms:{...globals,...w.us,...uniforms},vertexShader:math+vs,fragmentShader:math+fs,...cfg})
}
export function surface(w,code,uniforms={},cfg={},deform='',header=''){
 return shader(w,vertex(deform,header.replaceAll("fwidth(r)","0.001")),vary+header+`
 void main(){
 vec3 N=normalize(wn),V=normalize(cameraPosition-wp),L=normalize(sun);
 float nd=dot(N,L),fres=1.-sat(abs(dot(N,V)));
 vec3 c=vec3(0.);float alpha=1.;
 `+code+`
 gl_FragColor=vec4(max(vec3(0.),c),alpha);
 }`,uniforms,cfg)
}
export function world(ctx){
 let scene=new T.Scene(),light=place(scene,new T.DirectionalLight(0xffebd4,2.9)),skyLight=place(scene,new T.HemisphereLight(0xaccfff,0x43375f,.52))
 let random=rng(ctx.seed),sun=V(.74,.33,-.55).normalize(),pos=V(),look=V(),steps=[],cleanup=[],camera=new T.PerspectiveCamera(52,1,.015,2600)
 globals.sheet.value=noiseMap()
 let w={...ctx,scene,camera,solids:[],random,light,skyLight,sun,pos,look,steps,cleanup,exposure:1,roll:0,fov:52,
 us:{sec:U(0),k:U(0),age:U(0),sun:U(sun),variant:U(ctx.variant||0)},
 pose(x,y,z,a,b,c,roll=0,fov=52){pos.set(x,y,z);look.set(a,b,c);w.roll=roll;w.fov=fov},
 fly:()=>w.pose(0,0,22,0,0,0),
 step(fn){steps.push(fn)},
 update(age,time){
  let u=age/w.duration
  w.us.age.value=age;w.us.k.value=u;w.us.sec.value=time
  w.fly(u,age,time)
  if(w.endless){
   let a=w.variant*5.2+.13, q=sin(pi*sat(u)),d=look.distanceTo(pos)
   const az=.26*sin(a)*q*w.freedom,tilt=.087*cos(a)*q*w.freedom
   if(w.orbitCenter){
     // Rotate the complete binocular frame, not just the eye around a focal
     // point on the ground. This preserves the precise altitude of a limb pass.
     const axis=V(0,1,0),right=V(1,0,0)
     for(let v of [pos,look])v.sub(w.orbitCenter).applyAxisAngle(axis,az).applyAxisAngle(right,tilt).add(w.orbitCenter)
   }else{
     let v=pos.clone().sub(look)
     v.applyAxisAngle(V(0,1,0),az)
     let dy=d*tilt
     if(w.waterline!=null)dy=Math.tanh(dy)*min(1.,.19*abs(pos.y-w.waterline))
     v.y+=dy
     pos.copy(look).add(v)
     if(w.clearance)pos.y+=w.clearance(age)
   }
   w.roll+=.06*q*sin(a);w.fov+=3*q*cos(a)
  }
  for(let f of steps)f(u,age,time)
  light.position.copy(sun).normalize().multiplyScalar(220)
 },
 freedom:1,
 dispose(){
  const objects=new Set()
  scene.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)objects.add(o.geometry);if(o.material)objects.add(o.material);if(o.isInstancedMesh)objects.add(o)})
  for(let o of objects)o.dispose()
  cleanup.forEach(f=>f());scene.clear()
 }}
 return w
}
// Narrow core, broad atmospheric halo, optional anamorphic spike. Occlusion via depth test.
export function gleam(w,parent,size,color=0xffe3ac,power=1,spike=.0,...xyz){
 const energy=U(power)
 let m=shader(w,`varying vec2 tex;uniform float radius;
 void main(){tex=uv*2.-1.;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=tex*radius*vec2(1.+SPIKE*1.8,1.);
 gl_Position=projectionMatrix*mv;}`,`varying vec2 tex;uniform vec3 hue;uniform float energy;
 void main(){vec2 a=tex*vec2(1.+SPIKE*1.8,1.);float r=length(a);
 float g=exp(-7.*r)*1.28+.042*sp(1.,.26,r)+exp(-r*r*780.)*2.5;
 g+=SPIKE*exp(-abs(tex.y)*120.)*sq(1.-abs(tex.x))*.65;
 gl_FragColor=vec4(hue*energy*g,1.);}`,{radius:U(size),hue:U(C(color)),energy},{...addBlend,defines:{SPIKE:Number(spike).toFixed(3)}})
 let o=put(parent,new T.PlaneGeometry(2,2),m,...xyz);o.energy=energy;o.frustumCulled=false;return o
}
export function beads(w,parent,n,make,{mode=0,gain=1,dynamic='',fragment='',u={},cfg={},order=2}={}){
 const g=new T.BufferGeometry()
 const [pts,cols,info]=bake('points'+n,()=>{
 const pts=new Float32Array(n*3),cols=new Float32Array(n*3),info=new Float32Array(n*3)
 for(let i=0;i<n;i++){
   let [x,y,z,size,tone,a=i/n,b=0]=make(i)
   pts.set([x,y,z],i*3);(tone.isColor?tone:C(tone)).toArray(cols,i*3);info.set([size,a,b],i*3)
 }
 return [pts,cols,info]
 })
 g.setAttribute('position',new T.BufferAttribute(pts,3));g.setAttribute('hue',new T.BufferAttribute(cols,3));g.setAttribute('att',new T.BufferAttribute(info,3))
 const m=shader(w,Object.keys(u).map(k=>"uniform float "+k+";").join("")+`
 attribute vec3 hue,att;uniform float gain;varying vec3 col,aux;
 void main(){vec3 a=position;aux=att;col=hue*gain;float radius=att.x;
 `+dynamic+`
 vec4 mv=modelViewMatrix*vec4(a,1.);
 gl_Position=projectionMatrix*mv;
 float sz=radius*projectionMatrix[1][1]*pixels/max(.01,-mv.z);
 gl_PointSize=clamp(sz,1.4,240.)`+(u.sheetScale?'*sheetScale':'')+`;
 col*=min(1.,pow(max(0.,sz)/1.4,1.55));if(mv.z>-.025)gl_Position=vec4(2.,2.,2.,1.);
 }`,`varying vec3 col,aux;
 void main(){vec2 v=gl_PointCoord-.5;float r=dot(v,v)*4.;if(r>1.)discard;
 float a=`+['exp(-r*5.)*.9+exp(-r*22.)*1.6','sq(1.-r)*.28','sp(1.,.35,r)','exp(-r*3.6)*.24+exp(-r*42.)*2.2'][mode]+`;
 vec3 c=col;`+fragment+`
 gl_FragColor=vec4(c*a,1.);}`,{gain:U(gain),...u},{...addBlend,...cfg})
 let p=place(parent,new T.Points(g,m));p.frustumCulled=false;p.renderOrder=order
 p.gain=m.uniforms.gain;return p
}
export function sky(w,{tilt=-.3,yaw=0,amount=.6,stars=1,hue=0x91b5f8,haze=.02}={}){
 let o=group(w.scene);o.rotation.set(.14,yaw,tilt,'ZXY')
 let m=shader(w,`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix*modelMatrix)*position,1.);gl_Position=p.xyww;}`,
 `varying vec3 d;uniform sampler2D sky;uniform float amount,fogK;uniform vec3 hue;
 void main(){vec3 v=normalize(d);
 vec3 c=texture2D(sky,uvDir(v)).rgb;
 float lane=exp(-abs(v.y+.15*v.x+.1)*3.);
 float n=fb(v*4.+variant);
 float dust=sp(.19,.68,n)*lane;
 vec3 faint=mix(hue,vec3(.64,.28,.15),sp(.47,.68,n));
 vec3 s=pow(c,vec3(2.))*vec3(.64,.79,1.02);
 gl_FragColor=vec4(vec3(.0007,.0011,.0026)+amount*s+faint*(.032+1.6*dust)*fogK,1.);
 }`,{sky:U(texture('stars')),hue:U(C(hue)),amount:U(amount),fogK:U(haze)},{side:T.BackSide,depthWrite:false})
 let globe=put(o,sphere(1,56),m);globe.frustumCulled=false;globe.renderOrder=-100
 const f=rng(721378),lights=[0x9dbaff,0xf7d0a3,0xd8e8ff,0x9bc4ff,0xf2e7e2,0x9caec9]
 const dots=beads(w,o,21500,i=>{
  let d=f.dir().multiplyScalar(1200),a=pow(f(),10),r=f()
  return [d.x,d.y,d.z,.64+r*.78+a*2.9,C(lights[floor(f(6))]).multiplyScalar((.052+.29*r*r+a*a*.53)),r,a]
 },{gain:stars,mode:3,order:-10,dynamic:'radius*=clamp(pow(860./pixels,.55),.5,1.6);'})
 dots.onBeforeRender=(_r,_s,c)=>{dots.position.copy(c.position).applyQuaternion(o.quaternion.clone().invert());dots.updateMatrixWorld()}
 o.globe=globe;o.dots=dots;o.dim=m.uniforms.amount;return o
}
export function dust(w,p,count,r,clr=0xa8cefa,power=.4){
 const f=w.random
 return beads(w,p,count,i=>[f.pm(r),f.pm(r),f.pm(r),r*(.0007+.002*f()),C(clr).multiplyScalar(f(power)),f(10),f(12)],{dynamic:'a.y+=.3*sin(.32*sec+att.z);a.x+=.22*sin(.2*sec+att.y);'})
}
