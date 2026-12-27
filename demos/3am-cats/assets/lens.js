// A photographic display pass. The room, animated fur and transparent
// refractions are drawn once, at the current adaptive drawing-buffer size.
// The browser HUD stays separate; neither text nor input is filtered.
import * as T from './three.module.min.js';
import {curvature} from './sensor.js';
import {rodWeight} from './optics.js';
import {vec,step,clamp,damp} from './shapes.js';

// Chrome's WebGL 2 requires a single-sample READ framebuffer for a
// texture copy. The r180 render target already owns a resolved colour
// attachment: resolve just the visible glass/heat rectangle into it,
// leaving the live depth and sample buffers in place for the next draw.
export function copySight(renderer,texture,corner){
  const frame=renderer.getRenderTarget();
  if(!frame?.samples){renderer.copyFramebufferToTexture(texture,corner);return}
  const props=renderer.properties.get(frame);
  const read=props.__webglMultisampledFramebuffer,draw=props.__webglFramebuffer;
  if(!read||!draw){renderer.copyFramebufferToTexture(texture,corner);return}
  const gl=renderer.getContext(),x=corner.x,y=corner.y;
  const a=x+texture.image.width,b=y+texture.image.height;
  // Return both bindings to exactly the values seen by Three. Changing
  // only READ/DRAW for the duration of the copy leaves its cache valid.
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,read);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,draw);
  try{
    gl.blitFramebuffer(x,y,a,b,x,y,a,b,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,draw);
    renderer.copyFramebufferToTexture(texture,corner);
  }finally{
    gl.bindFramebuffer(gl.FRAMEBUFFER,read);
  }
}

const vs=`
varying vec2 uv0;
void main(){
  uv0=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`;
const optics=`
varying vec2 uv0;
uniform sampler2D image,surface;
uniform vec2 pixel,projection,planes;
uniform vec4 lens;
uniform float samples;
float distanceOf(vec2 uv){
  float z=texture2D(surface,uv).r;
  return 1./mix(planes.x,planes.y,1.-z);
}
vec3 posAt(vec2 uv){
  float d=distanceOf(uv);
  return vec3((uv*2.-1.)*projection,-1.)*d;
}
// Thin lens in reciprocal metres. A finite band around the subject
// keeps both eyes and whisker pads sharp, even in a three-quarter view.
float radius(float d){
  float diopters=1./max(.18,d)-lens.x;
  return clamp((abs(diopters)-lens.y)*lens.z,0.,lens.w);
}
float luma(vec3 c){return dot(c,vec3(.234,.675,.091));}
`;
const depthPass=optics+`
// Local horizon visibility from the same depth as the render. A
// distant wall can't darken a nearer whisker, and a planar floor
// can't occlude itself. The two rings have a fixed, stable pattern.
float cover(vec2 st,vec3 center,vec3 N){
  vec3 d=posAt(st)-center;
  float dist=length(d);
  return max(.0,dot(d,N)/(.0001+dist)-.135)*(1.-smoothstep(.024,.198,dist));
}
void main(){
  vec3 P=posAt(uv0);
  float depth=-P.z;
  vec3 dx=dFdx(P),dy=dFdy(P);
  vec3 N=normalize(cross(dx,dy)+vec3(0.,0.,.0000000001));
  float footprint=depth*pixel.y*projection.y*2.;
  float slope=max(length(dx),length(dy))/max(.00001,footprint);
  float weight=(1.-smoothstep(3.4,8.4,slope))*(1.-smoothstep(5.,10.,depth));
  float occupation=0.;
  if(weight>.002){
    vec2 r=pixel*clamp(.055/footprint,3.51,44.);
    vec2 dir=vec2(.951,.309);
    for(int j=0;j<5;j++){
      occupation+=cover(uv0+dir*r*.342,P,N);
      occupation+=cover(uv0-dir*r*1.26,P,N);
      dir=mat2(.309017,.951057,-.951057,.309017)*dir;
    }
  }
  float ao=1.-min(.313,occupation*.108*weight)*smoothstep(.173,1.25,depth);
  vec3 iris=texture2D(image,uv0).rgb;
  float r=radius(depth);
  if(r>1.14){
    // Sample the pupil disc, not an axis-aligned blur. A foreground
    // silhouette rejects background taps at the near edge and vice versa.
    vec2 dir=vec2(.8137,.5813);
    vec3 sum=iris*.91;
    float total=.91;
    for(int k=0;k<16;k++){
      float a=sqrt((float(k)+.667)/16.);
      vec2 t=uv0+dir*pixel*(r*a);
      float d=distanceOf(t);
      float safe=smoothstep(-.15,-.02,d-depth);
      float guard=smoothstep(.8,3.,radius(d));
      float w=guard*mix(1.,safe,.789*smoothstep(1.6,3.,r))+.009;
      vec3 c=texture2D(image,t).rgb;
      w*=1.+1.35*smoothstep(.51,.904,luma(c));
      sum+=w*c;total+=w;
      dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
    }
    iris=sum/total;
  }
  gl_FragColor=vec4(iris,ao);
}`;
const sourcePass=optics+`
vec3 luminous(vec2 at){
  vec3 v=texture2D(image,at).rgb;
  float l=.37*luma(v)+.63*max(max(v.r,v.g),v.b);
  return v*v*smoothstep(.419,.906,l);
}
void main(){
  vec3 s=vec3(0.);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)
    s+=luminous(uv0+pixel*vec2(float(x),float(y))*2.);
  gl_FragColor=vec4(s/9.,1.);
}`;
const haze=`
varying vec2 uv0;
uniform sampler2D source;
uniform vec2 pixel;
void main(){
  vec3 c=texture2D(source,uv0).rgb*.77;
  vec2 v=vec2(1.,0.);
  for(int i=0;i<14;i++){
    float r=(float(i)+1.)*1.91;
    c+=texture2D(source,uv0+pixel*r*v).rgb;
    v=mat2(-.737369,.67549,-.67549,-.737369)*v;
  }
  gl_FragColor=vec4(c/14.77,1.);
}`;
const finish=optics+`
uniform sampler2D soft,halo,source;
uniform mat4 lastCamera;
uniform float shutter,rodWeight,nightIR,irTick;
${curvature}
vec2 coord;
// Reprojection is only a velocity estimate: integrate the current frame,
// never a stale history colour. Reject taps on a different depth layer.
vec3 expose(vec3 centre,float z,float blur){
  if(shutter<=.0)return centre;
  vec4 prev=lastCamera*vec4(posAt(coord),1.);
  vec2 drift=(.5*prev.xy/max(.015,prev.w)+.5-coord)*shutter/pixel;
  float span=length(drift);
  if(span<.49||prev.w<.0)return centre;
  drift*=min(1.,4.65/span);
  vec3 flux=centre*centre*1.25;float sum=1.25;
  for(int i=0;i<4;i++){
    vec2 uv=coord+drift*pixel*((float(i)-1.5)*.314);
    float d=distanceOf(uv);
    float edge=1.-smoothstep(.016+.017*z,.051+.098*z,abs(z-d));
    vec3 c=mix(texture2D(image,uv).rgb,texture2D(soft,uv).rgb,blur);
    flux+=edge*c*c;sum+=edge;
  }
  return mix(centre,sqrt(flux/sum),smoothstep(.49,1.63,span)*.866);
}
vec3 antialias(vec3 center){
  vec2 e=vec2(pixel.x,0.),u=vec2(0.,pixel.y);
  vec3 a=texture2D(image,coord-e).rgb,b=texture2D(image,coord+e).rgb;
  vec3 c=texture2D(image,coord-u).rgb,d=texture2D(image,coord+u).rgb;
  float v=luma(center);
  float x=luma(a),y=luma(b),z=luma(c),w=luma(d);
  float hi=max(v,max(max(x,y),max(z,w))),lo=min(v,min(min(x,y),min(z,w)));
  float range=hi-lo;
  if(range<max(.038,.085*hi))return center;
  vec2 gradient=vec2(z-w,y-x);
  float strong=max(.01,max(abs(gradient.x),abs(gradient.y)));
  vec2 tangent=pixel*gradient/strong*.689;
  vec3 along=.5*(texture2D(image,coord+tangent).rgb+texture2D(image,coord-tangent).rgb);
  float kink=abs((x+y+z+w)*.25-v)/range;
  return mix(mix(center,along,.684),(a+b+c+d)*.25,.289*clamp(kink*2.-.33,0.,1.));
}
void main(){
  coord=.5+.5*plateRay(2.*uv0-1.);
  float d=distanceOf(coord),r=radius(d);
  vec3 c=texture2D(image,coord).rgb;
  vec4 defocus=texture2D(soft,coord);
  // Resolve thin strokes from full precision colour at the near limit.
  if(samples<1.&&r<3.13)c=antialias(c);
  c=mix(c,defocus.rgb,smoothstep(.618,3.14,r));
  c=expose(c,d,smoothstep(.618,3.14,r));
  c*=defocus.a;
  vec3 glow=texture2D(halo,coord).rgb;
  glow+=.47*texture2D(source,coord).rgb;
  // Gentle highlight shoulder and cool scotopic shadows. The grain is
  // locked to the sensor, so it never crawls when motion is disabled.
  float y=luma(c);
  c=mix(vec3(y),c,.913+.078*smoothstep(.138,.65,y));
  c*=.9+.188*smoothstep(.217,.701,y);
  // Blue-green vision opens gradually in the shadows. Preserve the
  // black point, avoid lifting a flat black patch to a grey rectangle.
  float dark=1.-smoothstep(.063,.342,y);
  float rods=dot(c,vec3(.082,.589,.329));
  float detail=sqrt(max(.0,rods))-.93*rods;
  c=mix(c,c*(.69+.16*rodWeight),dark*(1.-.89*rodWeight));
  c+=vec3(.104,.137,.167)*detail*dark*rodWeight;
  c=mix(c,vec3(luma(c))*.976+vec3(.0,.001,.004),rodWeight*dark*.183);
  c+=vec3(.002,.004,.009)*(1.-smoothstep(.067,.461,y));
  c+=glow*vec3(.264,.212,.211)*(1.-.47*c);
  c+=vec3(.012,.008,.0)*smoothstep(.6,1.,y);
  vec2 field=coord*2.-1.;
  c*=1.-.181*smoothstep(.31,1.97,dot(field,field));
  vec3 excess=max(c-.814,0.);
  c=min(c,vec3(.814))+excess/(1.+excess*3.19);
  float dust=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  c+=(dust-.5)*.0068;
  if(nightIR>.5){
    // A small near-IR sensor. Compress the lamp, preserve texture in the
    // blacks and add a restrained, stationary vignette around the lens.
    float av=max(.0,dot(c,vec3(.375,.455,.17)));
    float f=dot(field,field);
    float hotspot=.114*exp(-1.64*f);
    float signal=pow(av,.738)*(1.49+hotspot);
    signal=signal/(.881+.601*signal);
    float flecks=fract(52.982*fract(dot(gl_FragCoord.xy+irTick,vec2(.06711056,.00583715))));
    float row=sin(3.14159265*gl_FragCoord.y);
    signal=signal*(1.-.187*smoothstep(.6,2.,f))+.012*row+(.03+.022*av)*(flecks-.5);
    c=signal*vec3(.756,1.053,.902)+vec3(.007,.021,.017);
    c=mix(c,vec3(signal),smoothstep(.52,.93,signal)*.83);
  }
  gl_FragColor=vec4(c,1.);
}`;

// The house shaders deliver display-referred colour (also used in local
// framebuffer copies by heat and water). Convert Three's linear material
// lighting once, not twice, even when the destination is a render texture.
const converted=new WeakSet();
function displaySpace(scene){
  // Reflection cameras share material objects with the primary camera.
  // Install this *before* their first draw, not while the second camera
  // is building its list. Cover late-created actors just once as well.
  const seen=converted;
  scene.traverse(o=>{
    const m=o.material;
    if(!m||seen.has(m)||m.isShaderMaterial&&!m.fragmentShader.includes('#include <colorspace_fragment>'))return;
    seen.add(m);
    const old=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.onBeforeCompile=function(s,renderer){
      old.call(this,s,renderer);
      s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>','gl_FragColor=sRGBTransferOETF(gl_FragColor);');
    };
    m.customProgramCacheKey=()=>key+'-plate';m.needsUpdate=true;
  });
}
// Whiskers can cover a tenth of a pixel. If a transparent ribbon writes
// to the depth buffer, it punches a pinhole through the focus blur at each
// such pixel. Resolve them against the opaque eye/room depth instead.
function finer(scene,frame,lens,planes){
  const hairs=new T.Scene(),proxies=[];
  scene.traverse(o=>{
    if(!o.isMesh||!o.userData.filament)return;
    const m=o.material;
    m.uniforms.filmDepth={value:frame.depthTexture};
    m.uniforms.optics={value:lens};m.uniforms.clipRange={value:planes};
    m.defines={OVER_PLATE:1};m.depthWrite=false;m.depthTest=false;
    const copy=new T.Mesh(o.geometry,m);
    copy.matrixAutoUpdate=false;copy.frustumCulled=false;
    copy.onBeforeRender=o.onBeforeRender;
    hairs.add(copy);proxies.push([o,copy]);
    o.layers.disableAll();
  });
  return (r,camera)=>{
    let any=false;
    for(const [o,copy]of proxies){
      let cursor=o;
      while(cursor&&cursor.visible)cursor=cursor.parent;
      copy.visible=!cursor;
      if(copy.visible){copy.matrix.copy(o.matrixWorld);any=true}
    }
    if(!any)return;
    const clear=r.autoClear;r.autoClear=false;
    try{r.render(hairs,camera)}finally{r.autoClear=clear}
  }
}
export function cameraLens(renderer,scene,cast,small){
  const size=new T.Vector2(),pixel=new T.Vector2(),projection=new T.Vector2(),planes=new T.Vector2();
  const lens=new T.Vector4(),position=vec();
  const target=(depthBuffer=false)=>new T.WebGLRenderTarget(1,1,{depthBuffer,stencilBuffer:false,generateMipmaps:false});
  const source=target(),soft=target(),halo=target(),frame=target(true);
  const gl=renderer.getContext();
  const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA8,gl.SAMPLES);
  const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES);
  frame.samples=!small&&samples.includes(4)&&supported.includes(4)?4:0;
  frame.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  frame.depthTexture.magFilter=frame.depthTexture.minFilter=T.NearestFilter;
  const quad=new T.BufferGeometry();
  quad.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const lastCamera=new T.Matrix4(),previous=new T.Matrix4(),eye=vec(),direction=new T.Quaternion();
  const motion=scene.userData.capture={diopters:0,iris:0,shutter:0,rods:0,cut:true,blur:0};
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const uniforms={nightIR:{value:0},irTick:{value:0},lastCamera:{value:lastCamera},rodWeight,shutter:{value:0},samples:{value:frame.samples},image:{value:frame.texture},surface:{value:frame.depthTexture},
    soft:{value:soft.texture},source:{value:source.texture},halo:{value:halo.texture},
    planes:{value:planes},pixel:{value:pixel},projection:{value:projection},lens:{value:lens}};
  const pipeline=[depthPass,sourcePass,haze,finish].map((fragmentShader,i)=>{
    const material=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader,
      depthWrite:false,depthTest:false,blending:T.NoBlending,toneMapped:false});
    const m=new T.Mesh(quad,material);m.frustumCulled=false;
    return {m,buffer:[soft,source,halo,null][i]};
  });
  displaySpace(scene);
  const drawWhiskers=finer(scene,frame,lens,planes);
  const actors=Object.values(cast),mouse=scene.getObjectByName('House mouse');
  const brow=mouse?.getObjectByName('Mouse head');
  let focal=0,iris=0,mode='',initiated=false,active=false;
  function focus(c,resized){
    const pv=c.projectionMatrix.elements;
    projection.set(1/pv[0],1/pv[5]);planes.set(1/c.far,1/c.near);
    const name=scene.userData.view||'detail';
    uniforms.nightIR.value=scene.userData.infrared||0;
    uniforms.irTick.value=scene.userData.irTick||0;
    const opening=name==='asleep',study=name==='detail';
    let best=-1,near=3,head=0,n=0;
    for(const cat of actors)if(cat.root.visible){
      position.set(0,.005,.064).applyMatrix4(cat.skull.matrixWorld).applyMatrix4(c.matrixWorldInverse);
      const d=-position.z;
      if(d<.152||d>3.19)continue;
      const x=position.x/(d*projection.x),y=position.y/(d*projection.y);
      if(Math.abs(x)>1.025||Math.abs(y)>1.029)continue;
      const weight=(1.-step(.139,study||opening?1.25:.795,Math.hypot(x,y)))*(1.-step(1.19,2.013,d));
      if(weight>best){near=d;best=weight}
      head+=1/d;n++;
    }
    let distance=1/2.4,aperture=.00045,limit=2.1;
    if(opening&&n){distance=head/n;aperture=.0146;limit=9.55}
    else if(study&&n){distance=1/near;aperture=.0127-.0083*step(.62,1.88,near);limit=8.76}
    else if(name==='cats'){
      // Focus on the moving eyes, not a plane a fixed distance from
      // the floor. Allow enough depth for both the stolen oat and ears.
      let range=.604;
      if(mouse?.visible&&brow){
        position.set(0,.003,.024).applyMatrix4(brow.matrixWorld).applyMatrix4(c.matrixWorldInverse);
        range=clamp(-position.z,.286,1.38);
      }
      distance=1/range;aperture=.0071;limit=6.4;
    }
    else if(name==='human'){distance=1/1.91;aperture=.0018;limit=3}
    else if(best>.01){
      distance=1/near;aperture=.00045+.00567*best;limit=5.63;
    }
    const dt=scene.userData.frameTime;
    const travel=c.position.distanceTo(eye),turn=c.quaternion.angleTo(direction);
    const cut=mode!==name||!dt||dt>.083||resized||study||travel>.286||turn>.223;
    let apertureTime=0;
    if(cut){focal=distance;iris=aperture}
    else{
      const rack=distance-focal;
      const rate=rack>0?8.74:6.58;
      focal=damp(focal,distance,rate/(1.+.146*Math.abs(rack)),dt);
      iris=damp(iris,aperture,aperture>iris?4.71:8.23,dt);
      if(!reduced&&!opening&&(turn>.00024||travel>.00027))
        apertureTime=clamp((.0048+.0024*rodWeight.value)/dt,.0,.613);
    }
    if(apertureTime>0)lastCamera.multiplyMatrices(previous,c.matrixWorld);
    uniforms.shutter.value=apertureTime;
    previous.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    direction.copy(c.quaternion);eye.copy(c.position);
    motion.diopters=focal;motion.iris=iris;motion.shutter=apertureTime;
    motion.rods=rodWeight.value;motion.cut=cut;motion.blur=apertureTime*dt;
    mode=name;
    const band=opening?.117:.086+.068*focal*focal;
    lens.set(focal,band,iris*size.y,Math.min(limit,size.y*.0167));
  }
  function begin(r,camera,output){
    if(output||r!==renderer)return;
    if(!initiated){displaySpace(scene);initiated=true}
    r.getDrawingBufferSize(size);
    const resized=frame.width!==size.x||frame.height!==size.y;
    if(resized){
      const w=size.x,h=size.y;
      frame.setSize(w,h);
      const half=small?2.37:2;
      soft.setSize(Math.ceil(w/half),Math.ceil(h/half));
      source.setSize(Math.ceil(w/6),Math.ceil(h/6));
      halo.setSize(Math.ceil(w/13),Math.ceil(h/13));
      pixel.set(1/w,1/h);
    }
    focus(camera,resized);
    active=true;r.setRenderTarget(frame);
  }
  // Keep the scene's public lifecycle intact. Offscreen window reflections
  // and depth-only passes cannot re-enter the lens or see a partial plate.
  scene.onBeforeRender=function(r,s,c,output){
    T.Scene.prototype.onBeforeRender.call(this,r,s,c,output);
    begin(r,c,output);
  };
  scene.onAfterRender=function(r,s,c,output){
    if(active){
      active=false;
      const saved=r.info.autoReset;
      r.info.autoReset=false;
      try{
        for(const {m,buffer}of pipeline){
          r.setRenderTarget(buffer);
          r.render(m,camera);
        }
        drawWhiskers(r,c);
      }finally{r.setRenderTarget(null);r.info.autoReset=saved}
    }
    T.Scene.prototype.onAfterRender.call(this,r,s,c,r.getRenderTarget());
  };
}
