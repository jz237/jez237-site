import {meter} from './iris-meter.js?v=70'
import {reel} from './director.js?v=70'
import {passages} from './passages.js?v=70'
import {wetLens} from './tides.js?v=70'
import {opticsSource} from './optics.js?v=70'
import * as T from './vendor/three.module.js'
// Depth-dependent aperture, soft highlight scatter and peripheral falloff.
export function optics(renderer){
 const ext=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{type:ext?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1),samples:2})
 const second=target.clone()
 const screen=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let stamp=-Infinity
 let u={black:{value:0},inside:{value:0},aerial:{value:null},fresh:{value:0},settle:{value:1},beacon:{value:new T.Vector3()},moment:{value:0},lensSize:{value:new T.Vector2()},enhanced:{value:0},future:{value:second.texture},blend:{value:0},which:{value:0},color:{value:target.texture},depth:{value:target.depthTexture},focus:{value:10},near:{value:0},far:{value:250},pixel:{value:new T.Vector2()},blur:{value:1}}
 const photograph=meter(renderer,u,cam)
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 v;
 uniform sampler2D mean;
 uniform mat4 reproject;
 uniform vec4 exposure;
 uniform vec2 fault;
 uniform sampler2D color,depth,future,aerial;uniform float black,inside,fresh,blend,which,enhanced,settle;uniform float focus,near,far,blur;uniform vec2 pixel;
 ${opticsSource}
 ${wetLens}
 ${passages}
 void main(){
 float surface=texture2D(depth,v).r;
 float z=near*far/(far-surface*(far-near));
 vec2 stop=texture2D(mean,vec2(.5)).rg;
 float aim=exp2(24.*(stop.r+stop.g/255.)-9.);
 float coc=blur*smoothstep(.094,.82,abs(aim/z-1.))*(4.1+enhanced*2.6);
 // Shutter follows the previous optical axis at the depth of this pixel.
 vec4 before=reproject*vec4(vec3(v,surface)*2.-1.,1.);
 vec2 sweep=(before.xy/max(.001,before.w)*.5+.5-v)*exposure.x;
 sweep*=min(1.,(6.+enhanced*3.5)/max(.001,length(sweep/pixel)));
 if(before.w<.001)sweep=vec2(0.);
 // The lost second arrives at the near wall before the far wall. Its thin
 // band of stressed glass catches the light and releases the view again.
 vec2 sampleAt=v;float fringe=0.;
 if(fault.x>-.86&&fault.x<2.86&&inside<.5){
  float path=(v.x-.5)*fault.y+(v.y-.5)*.224;
  path+=.081*log2(clamp(z/max(.05,aim),.4,2.55))+.074*sin(v.y*4.2+fault.x);
  float q=path+.465-.669*fault.x;
  fringe=exp(-38.*abs(q))*smoothstep(-.86,-.22,fault.x)*(1.-smoothstep(1.41,2.86,fault.x));
  sampleAt+=vec2(fault.y,.27)*pixel*(3.2*fringe*sin(59.*q));
 }

 vec3 c=texture2D(color,sampleAt).rgb;vec3 bloom=vec3(0.);
 float shade=0.;
 vec2 a=vec2(1.,0.);
 for(int i=0;i<12;i++){
 a=mat2(-.737,.676,-.676,-.737)*a;
 float f=(float(i)+.5)/12.;
 float zd=near*far/(far-texture2D(depth,v+pixel*a*(2.+f*9.)).r*(far-near));
 float dz=(z-zd)/z;
 shade+=smoothstep(.002,.012,dz)*(1.-smoothstep(.022,.14,dz));
 vec2 pos=sampleAt+pixel*a*coc*sqrt(f);
 // Paired taps through the centre keep the exposure centred on the frame.
 float gate=1.-smoothstep(.036,.38,abs(dz));
 c+=texture2D(color,pos+sweep*(f-.5)*gate).rgb;
 bloom+=max(vec3(0.),min(vec3(8.),texture2D(color,v+pixel*a*f*17.).rgb)-1.2);
 }
 vec2 q=v-.5;
 vec3 hdr=c/13.*(1.-.043*shade)+bloom*.013;
 hdr+=vec3(.144,.060,.013)*fringe*(.23+length(hdr)+.041*shade);
 if(enhanced>.5&&z<far*.94)hdr=mirrors(hdr,v,z);
 if(beacon.z>.025)hdr+=shafts(v);
 if(inside<.5&&moment>142.&&moment<184.)hdr=waterGlass(hdr,v);
 // The last incoming sample used no outgoing depth. Succeed it with
 // exactly the same image, then rack the new lens into focus.
 if(settle<1.)hdr=mix(texture2D(color,v).rgb,hdr,settle);
 if(blend>0.)hdr=transit(hdr,v,which,blend);
 if(black>.5)hdr=vec3(0.);
 gl_FragColor=vec4(hdr*(1.-.86*dot(q,q)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 // Use the last completed low-resolution light field, not a second canvas.
 // Suppress stale samples at cuts, in deep shadow and on moving silhouettes.
 if(fresh>0.&&black<.5){
  vec4 light=texture2D(aerial,vec2(v.x,1.-v.y));
  vec3 f=gl_FragColor.rgb;
  float diff=abs(dot(f,vec3(.22,.71,.07))-light.a);
  float stable=1.-smoothstep(.05,.27,diff);
  vec3 energy=light.rgb*light.rgb*(.25*fresh*stable);
  gl_FragColor.rgb=sqrt(max(vec3(0.),f*f+energy*(1.-f*f)));
 }
 }`})))
 const post=(scene,camera,focus,amount,next,m=0,index=0)=>{
 let w=renderer.domElement.width,h=renderer.domElement.height
 u.moment.value=reel.base;u.settle.value=post.settle??1
 u.black.value=reel.base>=reel.finalBeat+.12?1:0;u.inside.value=reel.piece&&reel.weight>=1?1:0
 post.look={scene,camera,focus}
 if(post.splice){next=post.splice;m=reel.weight;index=next.piece.gate;if(m>.55)post.look=next}
 u.fresh.value=post.ultra&&u.aerial.value?1-T.MathUtils.smoothstep(Math.abs(stamp-post.clock),.048,.16):0
 let d=2*Math.tan(camera.fov*Math.PI/360)
 u.lensSize.value.set(d*camera.aspect,d)
 let b=u.beacon.value,time=u.moment.value
 if(time<19&&!u.inside.value){
  const k=T.MathUtils.smoothstep(time,2.6,4.48)*(1-T.MathUtils.smoothstep(time,7.35,9))
  b.set(2,13,-27).lerp(new T.Vector3(1.38+4.6*(time-3.55)/4,-.43,.31),k).project(camera)
  let q=b.z>1||b.z< -1?0:(1-T.MathUtils.smoothstep(time,17.,19.))
  b.set(b.x*.5+.5,b.y*.5+.5,q*(.78+1.3*k))
 }else b.set(.5,.5,0)
 u.enhanced.value=post.ultra?1:0;u.blend.value=Math.max(0,m);u.which.value=index;u.far.value=camera.far
 const rehearsal=scene.userData.preroll?.()
 if(rehearsal)post.preheat(scene,camera,target,rehearsal)
 scene.userData.prepare?.(renderer,camera,post.ultra)
 if(next){next.scene.userData.prepare?.(renderer,next.camera,post.ultra);second.setSize(w,h);renderer.setRenderTarget(second);renderer.render(next.scene,next.camera)}
 target.setSize(w,h);u.pixel.value.set(1/w,1/h);u.near.value=camera.near;u.focus.value=focus;u.blur.value=amount
 renderer.setRenderTarget(target);renderer.render(scene,camera);photograph(scene,camera,focus);renderer.setRenderTarget(null);renderer.render(screen,cam)
 }
 post.clearLight=()=>{
  u.aerial.value?.dispose();u.aerial.value=null;stamp=-Infinity
 }
 post.receiveLight=(pixels,w,h,time)=>{
  if(!post.ultra||Math.abs(time-post.clock)>.16)return
  let tex=u.aerial.value
  if(!tex||tex.image.width!==w||tex.image.height!==h){
   post.clearLight()
   u.aerial.value=tex=new T.DataTexture(new Uint8Array(w*h*4),w,h)
   tex.magFilter=tex.minFilter=T.LinearFilter
  }
  tex.image.data.set(pixels);tex.needsUpdate=true;stamp=time
 }
 const pending=new WeakMap()
 post.preheat=(scene,camera,pass=target,actor=null)=>{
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
  const next=actor||queue.pop()
  if(!next)return
  const old=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(pass)
   renderer.compileAsync(next,camera,scene).catch(()=>{})
   return true
  }finally{renderer.setRenderTarget(old)}
 }
 post.quality=extreme=>{
  let n=extreme?4:2
  for(let rt of [target,second])if(rt.samples!==n){rt.dispose();rt.samples=n}
 }
 return post
}
