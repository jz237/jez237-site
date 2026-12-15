import {T,V,tau,cos,sin,rng,shader,smooth} from './atelier.js?v=70'
import {builders} from './builders.js?v=70'
// Six views of the actual later set, rendered into a shared, GPU-resident atlas.
// Draw one tile at a time on approach. No photographs or movie textures.
function ages(scene,u,gl){
 const size=gl.capabilities.maxTextureSize>=1920?640:384,h=Math.floor(size*.8)
 const atlas=new T.WebGLRenderTarget(3*size,2*h,{type:gl.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:false})
 u.vault={value:atlas.texture}
 let count=0,city=null,build=null,cu,stamp=-1,batches=null,warmed=0
 const camera=new T.PerspectiveCamera(48,size/h,.022,210)
 function free(){
  if(!city)return
  const dd=new Set()
  city.traverse(o=>{
   if(o.isInstancedMesh)dd.add(o)
   if(o.geometry&&!o.userData.shared)dd.add(o.geometry)
   if(o.material&&!o.userData.original)dd.add(o.material)
  })
  for(const o of dd)o.dispose()
  city=null;build=null
 }
 function next(renderer,warm=false){
  if(count===6)return false
  if(!city){
   city=new T.Scene();city.environment=scene.environment;city.background=new T.Color(0x06072a)
   const key=new T.DirectionalLight(0xffe9cb,2);key.position.set(-5,7,3);city.add(key)
   cu={height:{value:h},gaze:{value:new V()},t:{value:0}}
   build=builders(city,cu)
   return true
  }
  if(build.step){build.step();return true}
  // Compiling every city material together can starve an entire displayed
  // frame. On the approach, queue just one variant with the atlas format.
  if(warm&&warm(city,camera,atlas))return true
  if(warm&&count===0){
   // First-use VAOs and buffers for the full ceremonial set are also
   // expensive. Upload small groups to a postage-stamp scissor. Keep all
   // lights and materials identical to the actual exposure.
   if(!batches){
    batches=[]
    city.traverse(o=>{if(o.geometry&&o.material)batches.push([o,o.layers.mask])})
   }
   if(warmed<batches.length){
    const end=warmed+18
    for(let k=0;k<batches.length;k++)if(k<warmed||k>=end)batches[k][0].layers.mask=0
    try{expose(renderer,0,4.63,true)}
    finally{for(const [o,mask] of batches)o.layers.mask=mask}
    warmed=end;return true
   }
   batches=null
  }
  expose(renderer,count,[4.63,11.38,6.21,16.8,43.26,31.2][count])
  count++;return true
 }
 function expose(renderer,index,t,upload=false){
  cu.t.value=t
  let pose=build(t,t,t,size/h)
  if(index===0)pose=[.11,2.25,27,0,3.2,5,0]
  if(index===3)pose=[17,13.66,20,2,5.6,3,-.09]
  if(index===4)pose=[3.8,2.77,20.,0,3.3,0,0]
  if(index===5)pose=[.1,5.5,12,0,8.1,0,0]
  camera.position.fromArray(pose);camera.lookAt(new V().fromArray(pose,3));camera.rotateZ(pose[6]);camera.updateMatrixWorld()
  atlas.viewport.set(index%3*size,Math.floor(index/3)*h,size,h)
  if(upload)atlas.scissor.set(0,0,8,8);else atlas.scissor.copy(atlas.viewport)
  atlas.scissorTest=true
  const old=renderer.getRenderTarget()
  try{renderer.setRenderTarget(atlas);renderer.render(city,camera)}
  finally{renderer.setRenderTarget(old)}
 }
 // The sea has stopped but the city inside the water has not. Only the
 // approaching lens changes its tile. The other five retain their last frame.
 scene.userData.warm=(r,preheat)=>next(r,preheat)
 const sweep=[[16,26.72,0,4.63,6.15],[27,35.45,2,6.21,7.65],[35.6,43.72,3,16.8,26.3],
              [43.8,48.66,5,31.2,35.9],[48.71,55.6,4,43.26,49.83]]
 scene.userData.prepare=renderer=>{
  while(next(renderer)){/* A direct seek also works before pre-roll. */}
  let t=u.t.value,k=Math.floor(30*t)
  if(stamp===k)return
  stamp=k
  for(let [a,b,i,start,end] of sweep)if(t>=a&&t<b){
   expose(renderer,i,start+(end-start)*smooth(t,a,b))
   break
  }
 }
 scene.userData.dispose=()=>{free();atlas.dispose()}
}
const beadsVS=`
 attribute vec4 trajectory;
 attribute vec2 epoch;
 varying vec3 N,V,E;varying vec4 orb;varying float eraTime;
 uniform float tide;
 void main(){
  vec4 q=instanceMatrix*vec4(0.,0.,0.,1.);
  float f=trajectory.w;
  float size=instanceMatrix[0].x;
  float h=clamp(tide-15.5,-6.,5.);
  vec3 c=q.xyz+trajectory.xyz*h;
  c.y-=h*h*(.17+.09*f);
  float b=ramp(5.,15.,tide+1.85*f)*ramp(-.26,.48,c.y)*ramp(20.08,17.,tide);
  vec3 dir=c-cameraPosition;
  float d=length(dir);
  b*=ramp(.68,1.38,d/(size+.0001));
  size*=max(.000001,b);
  orb=vec4(epoch.x,step(1.,epoch.y),f,b);
  eraTime=fract(epoch.y);
  vec3 bend=vec3(.97+.044*sin(f*51.),1.+.117*f,1.);
  float tail=.12*pow(max(0.,position.y),5.)*(1.+sin(f*77.));
  vec3 pt=(position+vec3(0.,tail,0.))*bend;
  vec3 world=c+size*pt;
  E=normalize(cameraPosition-world);N=normalize(normal/bend);
  V=normalize(mat3(viewMatrix)*N);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
const beadsFS=`
 uniform sampler2D vault;
 varying vec4 orb;varying float eraTime;varying vec3 N,V,E;
 void main(){
  if(orb.a<.005)discard;
  vec3 e=normalize(E),n=normalize(N),v=normalize(V);
  float rho=max(.0,dot(n,e)),f=1.-rho;
  vec3 bounce=reflect(-e,n),incident=refract(-e,n,.752);
  float fresnel=.021+.979*pow(f,5.);
  vec3 p=normalize(mix(bounce,incident,.075));
  vec2 xy=v.xy*(.42+.19*pow(f,1.7));
  xy+=vec2(.13*e.x,-.07*e.y)+.015*sin(orb.z*11.+v.xy*6.);
  float rot=.62*(orb.z-.5);
  xy=rot2d(rot)*xy;
  vec2 cell=vec2(mod(orb.x,3.),floor(orb.x/3.));
  vec2 q=clamp(.5+xy,.009,.991);
  vec2 uv=(cell+q)/vec2(3.,2.);
  float split=ramp(.25,.72,length(xy))*.0023;
  vec3 era=texture2D(vault,uv).rgb;
  if(orb.y>.5){
   era.r=texture2D(vault,uv+xy*split).r;
   era.b=texture2D(vault,uv-xy*split).b;
  }
  if(orb.y<.5){
   // Each small drop is a different instant, not the same six paintings:
   // an astronomical phase, strata of lights and a changing building line.
   float minute=eraTime*6.2831853;
   float day=.5+.5*cos(minute);
   float lot=floor(q.x*34.);
   float rise=hash(vec3(lot,orb.x,.113));
   float blade=step(q.y,.146+.29*rise*smoothstep(0.,.6,eraTime));
   float lamp=step(.54,hash(vec3(lot,floor(q.y*40.),floor(eraTime*250.))));
   lamp*=blade*step(.37,fract(q.x*34.))*step(.51,fract(q.y*40.));
   era*=mix(vec3(.18,.26,.49),vec3(1.13,1.,.92),day)*(1.-.47*blade);
   era+=vec3(1.,.426,.106)*lamp*(1.-day)*.87;
   vec2 sol=q-vec2(.49+.36*sin(minute),.46+.31*day);
   era+=vec3(.57,.307,.09)*exp(-135.*dot(sol,sol));
  }
  vec3 sheen=mix(vec3(.032,.131,.19),vec3(.14,.47,.53),smoothstep(-.74,.05,bounce.y));
  sheen=mix(sheen,vec3(1.,.517,.31),exp(-4.8*abs(p.y)));
  float a=atan(v.y,v.x+.00001);
  vec3 col=era*mix(vec3(.73,.96,1.04),vec3(1.27,1.19,1.05),orb.y);
  col=col/(1.+.035*col);
  float thin=1.-smoothstep(.165,.88,f);
  col=mix(sheen*(.64+.18*cos(13.*a)),col,thin*.94);
  vec3 sol=normalize(vec3(-.75,.46,-.29));
  float strip=pow(sat(dot(bounce,sol)),33.);
  float pin=pow(sat(dot(bounce,sol)),393.);
  vec3 band=vec3(1.31,.8,.46)*strip+vec3(5.2,3.3,2.9)*pin;
  float bow=pow(sat(1.-abs(p.y-.48-.13*p.x)),41.)*ramp(-.38,.5,p.z);
  float rim=exp(-45.*abs(f-.42))+.57*exp(-21.*abs(f-.85));
  float caustic=exp(-7.*length(v.xy-vec2(.267,-.69)));
  col+=band+vec3(.64,1.,1.21)*(bow*(.23+f)+rim*(.13+.65*sat(sin(a*2.1)))+caustic*.63);
  col+=vec3(.13,.47,.62)*fresnel;
  col*=mix(vec3(.64,.88,1.),vec3(1.),orb.y);
  gl_FragColor=vec4(col,1.);
`.replace('rot2d(rot)','mat2(cos(rot),sin(rot),-sin(rot),cos(rot))')
export function memories(scene,u,renderer){
 ages(scene,u,renderer)
 const rnd=rng(10181)
 function make(n,high){
  const shape=new T.SphereGeometry(1,high?64:10,high?40:6)
  const paths=new Float32Array(n*4),era=new Float32Array(n*2)
  shape.setAttribute('trajectory',new T.InstancedBufferAttribute(paths,4))
  shape.setAttribute('epoch',new T.InstancedBufferAttribute(era,2))
  const droplets=new T.InstancedMesh(shape,shader(u,beadsVS,beadsFS),n)
  scene.add(droplets);droplets.frustumCulled=false
  let i=0,stub=new T.Object3D()
  return (x,y,z,r,j,vx,vy,vz)=>{
   stub.position.set(x,y,z);stub.scale.setScalar(r);stub.updateMatrix()
   droplets.setMatrixAt(i,stub.matrix)
   paths.set([vx,vy,vz,rnd()],4*i);era.set([j,(high?1:0)+((i*1543+173)%n+.5)/n],2*i);i++
  }
 }
 const hero=[[-1.27,3.05,6.56,.56,0],[1.42,3.82,2.15,.49,2],[-1.7,2.77,-1.31,.48,3],[-11.2,3.5,-1.76,.56,4],
 [-7,3.02,-2.74,.35,5],[-9,3,.3,.211,1],[3.71,3.1,3.7,.345,5],[-4.91,3.89,.3,.245,4],[-2,4.56,5.15,.19,1],[1.03,2.14,4.97,.134,3]]
 const lens=make(hero.length,true)
 for(let a of hero)lens(...a,(rnd()-.5)*1.2,.19+rnd()*.41,.51+rnd()*.37)
 const scatter=make(5800,false)
 for(let i=0;i<5800;i++){
  const cluster=i%58,a=cluster*.74,k=rnd(),w=rnd()
  let x=(cluster/58-.5)*44+(rnd()-.5)*2.8+sin(k*3.9),y=4.8+.97*sin(a*2.1)+sin(k*2.2)*3.8-3.92*k*k+(rnd()-.5)*1.2
  let z=2.75+sin(a)*1.67+k*(1.2+w*4.84)+(rnd()-.5)*.571
  if(i%4===0){x=-16+rnd()*22;z=rnd()*5-3.51;y=.6+rnd()*5.36}
  let radius=.003+.021*rnd()**4+.106*rnd()**21
  if(i%4===0)radius*=.74
  for(const [a,b,c,s] of hero)if((a-x)**2+(b-y)**2+(c-z)**2<(s*1.6+.23)**2)radius*=.05
  scatter(x,y,z,radius,i%6,(w-.5)*1.23,.16+sin(k*4.)*.89,.31+rnd()*1.12)
 }
}
