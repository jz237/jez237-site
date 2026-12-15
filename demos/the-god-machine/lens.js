import {passages} from './passages.js?v=60'
import {wetLens} from './tides.js?v=60'
import {opticsSource} from './optics.js?v=60'
import * as T from './vendor/three.module.js'
// Depth-dependent aperture, soft highlight scatter and peripheral falloff.
export function optics(renderer){
 const ext=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{type:ext?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1),samples:2})
 const second=target.clone()
 const screen=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let u={settle:{value:1},beacon:{value:new T.Vector3()},moment:{value:0},lensSize:{value:new T.Vector2()},enhanced:{value:0},future:{value:second.texture},blend:{value:0},which:{value:0},color:{value:target.texture},depth:{value:target.depthTexture},focus:{value:10},near:{value:0},far:{value:250},pixel:{value:new T.Vector2()},blur:{value:1}}
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 v;uniform sampler2D color,depth,future;uniform float blend,which,enhanced,settle;uniform float focus,near,far,blur;uniform vec2 pixel;
 ${opticsSource}
 ${wetLens}
 ${passages}
 void main(){
 float z=near*far/(far-texture2D(depth,v).r*(far-near));
 float coc=blur*smoothstep(.094,.82,abs(focus/z-1.))*(4.1+enhanced*2.6);
 vec3 c=texture2D(color,v).rgb;vec3 bloom=vec3(0.);
 float shade=0.;
 vec2 a=vec2(1.,0.);
 for(int i=0;i<12;i++){
 a=mat2(-.737,.676,-.676,-.737)*a;
 float f=(float(i)+.5)/12.;
 float zd=near*far/(far-texture2D(depth,v+pixel*a*(2.+f*9.)).r*(far-near));
 float dz=(z-zd)/z;
 shade+=smoothstep(.002,.012,dz)*(1.-smoothstep(.022,.14,dz));
 c+=texture2D(color,v+pixel*a*coc*sqrt(f)).rgb;
 bloom+=max(vec3(0.),min(vec3(8.),texture2D(color,v+pixel*a*f*17.).rgb)-1.2);
 }
 vec2 q=v-.5;
 vec3 hdr=c/13.*(1.-.043*shade)+bloom*.013;
 if(enhanced>.5&&z<far*.94)hdr=mirrors(hdr,v,z);
 if(beacon.z>.025)hdr+=shafts(v);
 if(moment>142.&&moment<184.)hdr=waterGlass(hdr,v);
 // The last incoming sample used no outgoing depth. Succeed it with
 // exactly the same image, then rack the new lens into focus.
 if(settle<1.)hdr=mix(texture2D(color,v).rgb,hdr,settle);
 if(blend>0.)hdr=transit(hdr,v,which,blend);
 if(moment>=610.12)hdr=vec3(0.);
 gl_FragColor=vec4(hdr*(1.-.86*dot(q,q)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})))
 const post=(scene,camera,focus,amount,next,m=0,index=0)=>{
 let w=renderer.domElement.width,h=renderer.domElement.height
 u.moment.value=post.clock??-1;u.settle.value=post.settle??1
 let d=2*Math.tan(camera.fov*Math.PI/360)
 u.lensSize.value.set(d*camera.aspect,d)
 let b=u.beacon.value,time=u.moment.value
 if(time<19){
  const k=T.MathUtils.smoothstep(time,2.6,4.48)*(1-T.MathUtils.smoothstep(time,7.35,9))
  b.set(2,13,-27).lerp(new T.Vector3(1.38+4.6*(time-3.55)/4,-.43,.31),k).project(camera)
  let q=b.z>1||b.z< -1?0:(1-T.MathUtils.smoothstep(time,17.,19.))
  b.set(b.x*.5+.5,b.y*.5+.5,q*(.78+1.3*k))
 }else b.set(.5,.5,0)
 u.enhanced.value=post.ultra?1:0;u.blend.value=Math.max(0,m);u.which.value=index;u.far.value=camera.far
 scene.userData.prepare?.(renderer,camera,post.ultra)
 if(next){next.scene.userData.prepare?.(renderer,next.camera,post.ultra);second.setSize(w,h);renderer.setRenderTarget(second);renderer.render(next.scene,next.camera)}
 target.setSize(w,h);u.pixel.value.set(1/w,1/h);u.near.value=camera.near;u.focus.value=focus;u.blur.value=amount
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(screen,cam)
 }
 const pending=new WeakMap()
 post.preheat=(scene,camera)=>{
  let queue=pending.get(scene)
  if(!queue){
   queue=[];pending.set(scene,queue)
   const seen=new Set()
   scene.traverse(o=>{
    if(!o.material||!o.geometry)return
    const key=[o.material.id,!!o.geometry.attributes.color,!!o.isInstancedMesh,!!o.instanceColor].join(':')
    if(!seen.has(key)){seen.add(key);queue.push(o)}
   })
  }
  const next=queue.pop()
  if(!next)return
  const old=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target)
   renderer.compileAsync(next,camera,scene).catch(()=>{})
  }finally{renderer.setRenderTarget(old)}
 }
 post.quality=extreme=>{
  let n=extreme?4:2
  for(let rt of [target,second])if(rt.samples!==n){rt.dispose();rt.samples=n}
 }
 return post
}
