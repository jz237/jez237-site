import {T,V,pi,sin,cos,sat,mix,max,min,smooth,globals,U,noiseMap} from './matter.js'
import {crossings,lens} from './passages.js'

const screenVS='varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
const glow=`
uniform sampler2D img;uniform vec2 size;uniform float threshold;varying vec2 uv0;
void main(){
 vec3 sum=vec3(0.);vec2 r=vec2(1.,1.);
 for(int i=0;i<4;i++){
  vec3 c=texture2D(img,uv0+size*r).rgb;
  float lum=max(c.r,max(c.g,c.b));sum+=c*smoothstep(threshold,threshold+.36,lum);
  r=vec2(r.y,-r.x);
 }
 gl_FragColor=vec4(sum*.25,1.);
}`
const finish=`
uniform sampler2D img,wide,closeGlow;
uniform vec2 texel;uniform float light,soften,quiet;
varying vec2 uv0;
vec3 curve(vec3 x){
 x=max(x-.00055,vec3(0.));
 vec3 a=(x*(2.34*x+.085))/(x*(2.25*x+.71)+.166);
 return pow(clamp(a,0.,1.),vec3(.465));
}
void main(){
 vec3 c=texture2D(img,uv0).rgb;
 vec2 q=uv0-.5;
 // Four taps in each glow buffer. Keep a narrow core in front of the larger PSF.
 vec3 bloom=vec3(0.);vec2 v=vec2(.72,.37);
 for(int i=0;i<4;i++){
   bloom+=.03*texture2D(closeGlow,uv0+v*texel*3.).rgb;
   bloom+=.045*texture2D(wide,uv0+v*texel*15.).rgb;
   v=vec2(v.y,-v.x);
 }
 c+=bloom*(1.-quiet*.43);
 float gray=dot(c,vec3(.3,.6,.1));
 c=mix(c,vec3(gray),smoothstep(1.55,9.,gray)*.65);
 vec3 film=curve(c*(1.12-.84*dot(q,q))*light);
 film=mix(film,film*(.957-.126*smoothstep(.65,1.,max(film.r,max(film.g,film.b)))),quiet);
 float grain=fract(52.982*fract(.06711056*gl_FragCoord.x+.00583715*gl_FragCoord.y));
 gl_FragColor=vec4(film*vec3(.997,1.,1.)+vec3(.003,.005,.009)+(grain-.5)*.006,1.);
}`

export class Pace{
 constructor(){this.mode='auto';this.scale=1;this.cadence=16.67;this.cost=[];this.reset()}
 reset(){this.frames=0;this.bad=0;this.good=0;this.dt=[];this.last=0;this.quiet=10;this.dual=false}
 preset(q){this.mode=q;this.scale=q==='auto'?1:q==='low'?.62:1;this.reset()}
 sample(ms,active){
  let dt=ms-this.last;this.last=ms
  if(!active||this.mode!=='auto'||!dt||dt>275){this.dt=[];return}
  if(this.quiet-->0)return
  this.dt.push(dt)
  // A composited flight may be over by the time two long sample
  // windows elapse. Only fast-track a drop if this is a sustained
  // sub-30 stretch, not a single shader compilation or resize.
  if(this.scale>.48&&this.dt.length>=12){
    let slow=0
    for(let i=this.dt.length-12;i<this.dt.length;i++)if(this.dt[i]>37.8)slow++
    if(slow>=5){
       this.scale=max(.48,this.scale-(slow>=9?.145:.085))
       this.dt=[];this.good=this.bad=0;this.quiet=7;this.frames=min(9,this.frames+1)
       return
    }
  }
  if(this.dt.length<42)return
  let d=this.dt.sort((a,b)=>a-b),mid=d[20],p=d[35],goal=max(this.cadence,16.67)
  this.dt=[]
  let slow=(mid>goal*1.26||p>goal*1.65),fast=p<goal*1.13
  this.bad=slow?this.bad+1:0;this.good=fast?this.good+1:0
  if(this.bad>=2&&this.scale>.48){this.scale=max(.48,this.scale-(mid>37?.16:.105));this.bad=this.good=0;this.quiet=20;this.frames=min(this.frames+1,9)}
  if(!this.dual&&this.good>=5+this.frames&&this.scale<1){this.scale=min(1,this.scale+.055);this.good=0;this.quiet=26}
 }
}
export class Engine{
 constructor(el){
  this.canvas=el
  const r=this.r=new T.WebGLRenderer({canvas:el,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false})
  this.hdr=r.extensions.has('EXT_color_buffer_float')
  r.setPixelRatio(1);r.info.autoReset=false
  this.pace=new Pace()
  this.targets=[]
  const make=(depthBuffer=true)=>{
    let t=new T.WebGLRenderTarget(8,8,{depthBuffer,type:this.hdr?T.HalfFloatType:T.UnsignedByteType})
    this.targets.push(t);return t
  }
  this.a=make();this.b=make();this.c=make(false);this.small=make(false);this.blurry=make(false);this.cloud=make(false);this.gas=make(false)
  this.preview=make();this.preview.setSize(128,72)
  const post=this.post=new T.Scene(),tri=new T.BufferGeometry()
  tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  this.mesh=new T.Mesh(tri);this.mesh.frustumCulled=false;post.add(this.mesh);this.camera=new T.Camera()
  const mat=(fs,u)=>new T.ShaderMaterial({vertexShader:screenVS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false})
  const input={origin:U(this.a.texture),dest:U(this.b.texture),phase:U(0),season:U(0),aspect:U(1),sheet:U(noiseMap()),evA:U(1),evB:U(1),gentle:globals.gentle,pixels:globals.pixels,sweep:U(0)}
  this.lenses=crossings.map((_,i)=>mat(lens(i),input))
  this.staged=new Map()
  this.restored=()=>{this.staged.clear();this.warmed=new WeakSet()}
  el.addEventListener('webglcontextrestored',this.restored)
  this.blur=mat(glow,{img:U(null),size:U(new T.Vector2()),threshold:U(.38)})
  this.end=mat(finish,{img:U(null),closeGlow:U(this.small.texture),wide:U(this.blurry.texture),texel:U(new T.Vector2()),light:U(1),soften:U(1),quiet:globals.gentle})
  const combine=new T.ShaderMaterial({
    uniforms:{vapor:{value:this.cloud.texture}},
    vertexShader:screenVS.replace('position.xy,0.,1.','position.xy,1.,1.'),
    fragmentShader:'varying vec2 uv0;uniform sampler2D vapor;void main(){gl_FragColor=texture2D(vapor,uv0);}',
    premultipliedAlpha:true,transparent:true,depthWrite:false
  })
  this.layer=new T.Mesh(tri,combine);this.layer.renderOrder=-3;this.layer.frustumCulled=false
  const gas=new T.ShaderMaterial({
    uniforms:{fogField:U(this.gas.texture)},vertexShader:combine.vertexShader,
    fragmentShader:'varying vec2 uv0;uniform sampler2D fogField;void main(){gl_FragColor=vec4(texture2D(fogField,uv0).rgb,1.);}',
    blending:T.AdditiveBlending,transparent:true,depthWrite:false
  })
  this.gasLayer=new T.Mesh(tri,gas);this.gasLayer.renderOrder=1;this.gasLayer.frustumCulled=false
  this.view={turn:0,pitch:0,zoom:0,look:0,nod:0}
  this.size();this.warmed=new WeakSet()
 }
 size(){
  let width=max(1,this.canvas.clientWidth),height=max(1,this.canvas.clientHeight),p=this.pace
  let limit=p.mode==='4k'?3840:p.mode==='low'?1500:1920
  let dpi=min(p.mode==='4k'?max(devicePixelRatio,2):min(devicePixelRatio,1.66),limit/max(width,height),Math.sqrt(limit*limit*.5625/(width*height)))
  let x=max(2,Math.round(width*dpi*p.scale/2)*2),y=max(2,Math.round(height*dpi*p.scale/2)*2)
  this.aspect=width/height
  if(this.x===x&&this.y===y)return
  this.x=x;this.y=y;globals.pixels.value=y;globals.detail.value=p.mode==='4k'?1.25:p.scale
  this.r.setSize(x,y,false)
  for(const t of [this.a,this.b,this.c])t.setSize(x,y)
  // Integrate the soft plume at up to 1.48MP. Stars, front sheets,
  // nearby debris and resolved shock edges still draw at output size.
  // When two destinations are live, the projected gas can be the
  // entire budget on an integrated GPU. Its low frequencies tolerate
  // a smaller target. Do not lower the angular detail of the stars.
  const density=p.mode==='auto'?.7+.3*smooth(.48,.78,p.scale):p.mode==='low'?.74:1
  const down=min(density,Math.sqrt(1620*912/(x*y)))
  this.nurseryLayer=down<.94
  this.cloud.setSize(Math.round(x*down),Math.round(y*down))
  let sheet=min(p.mode==='low'?.39:.48,1200/max(x,y))
  this.gas.setSize(max(2,Math.round(x*sheet)),max(2,Math.round(y*sheet)))
  this.small.setSize(max(2,x>>2),max(2,y>>2));this.blurry.setSize(max(2,x>>4),max(2,y>>4))
  this.end.uniforms.texel.value.set(1/x,1/y)
 }
 cameraFor(w,view=this.view){
  const cam=w.camera,aspect=this.aspect
  const dist=w.pos.distanceTo(w.look)
  if(dist<.001)w.look.z-=.02
  const a=w.pos.clone().sub(w.look),up=V(0,1,0)
  const right=up.clone().cross(a).normalize()
  let f=globals.gentle.value
  const limit=Math.max(-1.52,Math.min(1.52,Math.asin(a.y/max(.001,dist))))
  a.applyAxisAngle(right,-max(-1.53-limit,min(1.53-limit,view.pitch))).applyAxisAngle(up,view.turn)
  a.multiplyScalar(Math.exp(view.zoom>0?view.zoom:max(view.zoom*.46,-.92)))
  cam.position.copy(w.look).add(a)
  if(view.zoom||view.turn||view.pitch){
   if(w.waterline!=null){
     let y=w.waterline
     if(w.pos.y>y)cam.position.y=max(cam.position.y,min(w.pos.y,y+.67))
     else cam.position.y=min(cam.position.y,max(w.pos.y,y-.54))
   }
   if(w.terrain){
     let rise=w.terrain(cam.position.x,cam.position.z)
     if(Number.isFinite(rise))cam.position.y=max(cam.position.y,rise+.36)
   }
   for(const [body,r] of w.solids){
     if(!body.visible)continue
     const cp=body.getWorldPosition(V()),h=cam.position.distanceTo(cp)
     let floor=min(cp.distanceTo(w.pos),r*body.getWorldScale(V()).x*1.015+.025)
     if(h<floor){
       const d=cam.position.clone().sub(cp)
       if(h<.001)d.copy(a)
       cam.position.copy(cp).add(d.setLength(floor))
     }
   }
  }
  cam.up.set(0,1,0);cam.lookAt(w.look)
  if(view.look)cam.rotateY(view.look)
  if(view.nod)cam.rotateX(view.nod)
  cam.rotateZ(w.roll*(1.-.82*f))
  // Gentle motion uses a wider lens and a short inertial recovery. A
  // manual turn always has immediate authority, as do seeks and rejoins.
  if(f&&!view.pitch&&!view.turn&&!view.look&&!view.nod&&!view.zoom){
    const dt=w.us.age.value-w.lastBearingAt
    if(w.lastBearing&&dt>0&&dt<.17)cam.quaternion.slerp(w.lastBearing,Math.exp(-dt*5.9))
    if(!w.lastBearing)w.lastBearing=cam.quaternion.clone()
    else w.lastBearing.copy(cam.quaternion)
    w.lastBearingAt=w.us.age.value
  }else w.lastBearingAt=undefined
  cam.aspect=aspect;cam.fov=min(104,w.fov+max(0,1.46-aspect)*30+6.4*f)*Math.exp(min(0,view.zoom)*.41)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  w.preRender?.(cam)
  return cam
 }
 compileView(scene,camera){
   // The radiance passes run in linear offscreen targets, not the
   // display color space. Compile the very variant the first draw uses.
   // Never leave a scratch target bound across an asynchronous wait.
   const r=this.r,target=r.getRenderTarget()
   try{
     r.setRenderTarget(this.preview)
     return r.compileAsync(scene,camera)
   }finally{r.setRenderTarget(target)}
 }
 stageLens(i){
   const m=this.lenses[i],r=this.r
   if(!m||this.staged.has(i))return this.staged.get(i)
   // The driver can still defer its shader translation until first use.
   // Issue a real tiny draw too, without borrowing either live scene.
   const scratch=new T.Scene(),mesh=new T.Mesh(this.mesh.geometry,m)
   mesh.frustumCulled=false;scratch.add(mesh)
   const setup=this.compileView(scratch,this.camera).then(()=>{
     if(r.getContext().isContextLost())return
     const target=r.getRenderTarget(),u=m.uniforms,phase=u.phase.value
     try{
       u.origin.value=u.dest.value=u.sheet.value;u.phase.value=.49
       r.setRenderTarget(this.preview);r.render(scratch,this.camera)
     }finally{
       r.setRenderTarget(target);u.origin.value=this.a.texture;u.dest.value=this.b.texture;u.phase.value=phase
     }
   })
   this.staged.set(i,setup)
   return setup
 }
 async prime(w){
  if(this.warmed.has(w))return
  this.warmed.add(w)
  w.update(0,0)
  let camera=this.cameraFor(w,{turn:0,pitch:0,zoom:0,look:0})
  if(w.cloudPass)w.scene.add(this.layer)
  if(w.gasPass)w.scene.add(this.gasLayer)
  const ready=this.compileView(w.scene,camera)
  if(w.gasPass)w.scene.remove(this.gasLayer)
  if(w.cloudPass)w.scene.remove(this.layer)
  // The pilot can skip or look back at any time. Warm these two paths
  // together with the encounter's authored exit, in parallel with it.
  await Promise.all([ready,this.stageLens(3),this.stageLens(0),this.stageLens(w.lane)])
 }
 preflight(w){
   // Touch each sampler and drawing buffer before the scene becomes visible.
   const r=this.r
   if(r.getContext().isContextLost())return
   // Don't borrow either a live bloom target or the full screen's point
   // scale. The upload pass needs independent depth, even at thumbnail size.
   const t=r.getRenderTarget(),high=globals.pixels.value
   try{
     globals.pixels.value=this.preview.height
     r.setRenderTarget(this.preview);r.render(w.scene,w.camera)
   }finally{r.setRenderTarget(t);globals.pixels.value=high}
 }
 pass(mat,target){
  this.mesh.material=mat;this.r.setRenderTarget(target);this.r.render(this.post,this.camera)
 }
 renderWorld(w,target){
  const cam=this.cameraFor(w),r=this.r,volumes=this.nurseryLayer&&w.cloudPass
  const plumes=w.gasPass
  if(!volumes&&!plumes){r.setRenderTarget(target);r.render(w.scene,cam);return}
  const alpha=r.getClearAlpha()
  // Extinction and emission are different operations. Composite the
  // absorbing medium behind the star field, then add the soft radiance
  // above the galactic disk, with the foreground dust lane over both.
  const collect=(list,buffer,layer,num)=>{
   for(const o of list){
     o.layers.set(num)
     if(num===2)o.material.uniforms.sheetScale.value=buffer.height/this.y
   }
   cam.layers.set(num);r.setRenderTarget(buffer);r.render(w.scene,cam)
   if(num===2)for(const o of list)o.material.uniforms.sheetScale.value=1
   w.scene.add(layer)
  }
  r.setClearAlpha(0)
  if(volumes)collect(volumes,this.cloud,this.layer,1)
  if(plumes)collect(plumes,this.gas,this.gasLayer,2)
  cam.layers.set(0);r.setClearAlpha(alpha)
  r.setRenderTarget(target);r.render(w.scene,cam)
  if(volumes){w.scene.remove(this.layer);for(const o of volumes)o.layers.set(0)}
  if(plumes){w.scene.remove(this.gasLayer);for(const o of plumes)o.layers.set(0)}
 }
 draw(w,next,phase=0,lane=0,season=.5){
  let r=this.r;r.info.reset();this.pace.dual=!!next&&phase>0;this.size()
  this.renderWorld(w,this.a)
  let pic=this.a,light=w.exposure
  if(next&&phase>0){
   this.renderWorld(next,this.b)
   let m=this.lenses[lane],u=m.uniforms
   u.sweep.value=sin(this.view.turn+this.view.look);u.aspect.value=this.aspect;u.phase.value=phase;u.season.value=season
   u.evA.value=w.exposure;u.evB.value=next.exposure
   this.pass(m,this.c);pic=this.c;light=1
  }
  let b=this.blur.uniforms;b.size.value.set(1/this.x,1/this.y)
  b.img.value=pic.texture;b.threshold.value=.36/light;this.pass(this.blur,this.small)
  b.img.value=this.small.texture;b.threshold.value=-.37;b.size.value.multiplyScalar(4);this.pass(this.blur,this.blurry)
  this.end.uniforms.img.value=pic.texture;this.end.uniforms.light.value=light;this.pass(this.end,null)
 }
 dispose(){this.canvas.removeEventListener('webglcontextrestored',this.restored);this.targets.forEach(t=>t.dispose());this.mesh.geometry.dispose();for(let m of [this.end,...this.lenses,this.blur,this.layer.material,this.gasLayer.material])m.dispose();this.r.dispose()}
}
