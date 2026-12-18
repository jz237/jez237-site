// Separate the orbit from the optical camera: inside the shell clearance,
// keep the lens outside the metal and switch to optical magnification.
import {frame} from './guard.js?v=6';
import * as T from 'three';
export function lens(renderer,small){
 const eye=new T.PerspectiveCamera(),res=new T.Vector2();
 const post=!small&&renderer.extensions.has('EXT_color_buffer_float');
 const target=post?new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(1,1)}):null;
 const quad=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const aim=new T.Vector3(),offset=new T.Vector3();
 const source=new T.Vector3();
 const uniforms={ports:{value:[new T.Vector3(),new T.Vector3()]},clock:{value:0},intensity:{value:0},spectrum:{value:0},size:{value:res},depth:{value:target?.depthTexture},image:{value:target?.texture},projection:{value:new T.Vector3()}};
 if(post)quad.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform sampler2D image,depth;
 uniform vec2 size;
 uniform vec3 projection,ports[2];uniform float clock,intensity,spectrum;
 varying vec2 st;
 float linearZ(vec2 p){
  float z=texture2D(depth,p).r;
  return projection.x*projection.y/(projection.y-z*(projection.y-projection.x));
 }
 vec3 delta(vec2 ofs,float z,float scale){
  float d=linearZ(st+ofs/size);
  return vec3(ofs*d*scale,z-d);
 }
 float cavity(float z){
  float scale=projection.z/size.y;
  vec3 l=delta(vec2(-1,0),z,scale),r=delta(vec2(1,0),z,scale);
  vec3 b=delta(vec2(0,-1),z,scale),t=delta(vec2(0,1),z,scale);
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?-l:r,abs(b.z)<abs(t.z)?-b:t));
  float radius=clamp(.183/(scale*z),8.,62.);
  float angle=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  vec2 dir=vec2(cos(angle),sin(angle));
  float amount=0.;
  for(int j=0;j<18;j++){
   float f=(float(j)+.5)/18.;
   vec3 v=delta(round(dir*(1.5+f*f*radius)),z,scale);
   float len=max(.00001,length(v));
   amount+=max(dot(n,v)/len-.091,0.)*(1.-smoothstep(0.,min(.435,radius*scale*z*3.),len));
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  return max(.265,1.-2.71*amount/18.);
 }
 void main(){
  vec2 uv=st;
  for(int i=0;i<2;i++){
   vec2 dp=(st-ports[i].xy)*vec2(size.x/size.y,1.);
   float w=ports[i].z;
   if(w>0.&&dp.y>0.){
    float mask=exp(-dot(dp*vec2(2.,.64),dp)/(w*w)) * smoothstep(0.,.2*w,dp.y);
    uv.x+=.0037*mask*intensity*sin(dp.y*307.-clock*14.+sin(dp.x*187.+clock*6.));
   }
  }
  vec3 rgb=texture2D(image,uv).rgb;
  if(spectrum>.5){
   float lum=dot(rgb,vec3(.21,.72,.07));
   if(max(abs(rgb.r-rgb.b),abs(rgb.g-rgb.b))<.14)rgb=mix(rgb,vec3(.1,.23,.42)*lum,.76);
  }
  float d=linearZ(st);
  if(d<18.)rgb*=mix(cavity(d),1.,smoothstep(9.,18.,d));
  rgb*=1.-.42*dot(st-.5,st-.5);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})));
 function render(scene,camera,orbit,focus,world,act){
  eye.copy(camera,false);
  const dist=orbit.getDistance(),min=[2.83,1.17,1.2,.61,.54][focus]??.34;
  if(!act.walk&&!act.cinema&&dist<min){
   eye.position.sub(orbit.target).setLength(min).add(orbit.target);
   eye.zoom=min/dist;
  }
  if(!act.walk&&!act.cinema&&focus===0){
   const margin=(act.rear*5.57+act.step*1.86+.55*act.grip+act.chase*3.63)*T.MathUtils.smoothstep(dist,5,9);
   const arm=eye.position.sub(orbit.target);
   arm.setLength(arm.length()*(1+.78*act.spread)+margin);
   if(act.chase>0){
    arm.y+=act.chase*5.77*T.MathUtils.smoothstep(dist,4,9);
    arm.applyAxisAngle(camera.up,-.43*act.bank*act.chase);
   }
   arm.add(orbit.target);
   if(act.chase>0)eye.lookAt(orbit.target);
   // A short close encounter only in the untouched, directed wide view.
   if(act.push>0){
    const look=orbit.target.clone().lerp(act.pounce,act.push);
    const face=act.pounce.clone().addScaledVector(new T.Vector3(-.58*act.bank,.039,.813),Math.max(2.71,2/camera.aspect));
    eye.position.lerp(face,act.push);eye.lookAt(look);
   }
   const weight=act.slam*Math.sin(act.age*56)*.042+.011*act.move*Math.sin(act.phase*12.566);
   eye.position.y+=weight*T.MathUtils.smoothstep(dist,5,9);
  }
  if(act.name==='breach'&&(act.cinema||focus===0&&act.trackFight))frame(eye,act,aim,offset,act.cinema);
  eye.near=act.walk?.025:Math.max(.012,Math.min(.38,(eye.position.length()-5)*.045));eye.updateProjectionMatrix();
  eye.updateMatrixWorld();
  const distance=act.walk?4:eye.position.length();
  scene.fog.near=Math.max(distance-1.7,2);scene.fog.far=scene.fog.near+act.visibility;
  world.cutaway(eye.position);
  if(!post){renderer.render(scene,eye);return;}
  uniforms.clock.value=act.t;uniforms.intensity.value=act.heat+act.vent;
  uniforms.spectrum.value=act.spectrum==='Steel'?0:1;
  for(let i=0;i<2;i++){
   const p=source.copy(act.vents[i]).applyMatrix4(eye.matrixWorldInverse),z=-p.z;
   p.applyMatrix4(eye.projectionMatrix);
   uniforms.ports.value[i].set(.5+.5*p.x,.5+.5*p.y,z>.1?Math.min(.29,.69/z):0);
  }
  renderer.getDrawingBufferSize(res);
  if(target.width!==res.x||target.height!==res.y)target.setSize(res.x,res.y);
  uniforms.projection.value.set(eye.near,eye.far,2/eye.projectionMatrix.elements[5]);
  renderer.setRenderTarget(target);renderer.render(scene,eye);
  renderer.setRenderTarget(null);renderer.render(quad,flat);
 }
 return {eye,render};
}
