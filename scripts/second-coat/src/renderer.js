import {T,V,tex,U,scene,cam,update,clamp,s,mix,group,board,shader,uniform,rng} from './stage.js'
export function renderer(canvas){
 let r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 r.info.autoReset=false
 const target=(w,h,float=false,mips=false)=>new T.WebGLRenderTarget(w,h,{type:float?T.HalfFloatType:T.UnsignedByteType,minFilter:mips?T.LinearMipMapLinearFilter:T.LinearFilter,generateMipmaps:mips})
 let hi=!!r.extensions.has('EXT_color_buffer_float')
 let screen=target(8,8,hi,true),mirror=target(8,8,hi,true),shadow=target(2048,2048)
 shadow.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType)
 let windowMap=target(8,8,hi,true); U.windowMap.value=windowMap.texture;screen.depthTexture=new T.DepthTexture(8,8,T.UnsignedIntType);U.shadowTex.value=shadow.depthTexture;U.mirror.value=mirror.texture
 let mirrorCam=new T.PerspectiveCamera(),sunCam=new T.OrthographicCamera(-36,36,36,-36,1,150)
 const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
 let width=0,height=0,quality=true
 function resize(q=quality){
  quality=q
  let d=Math.min(devicePixelRatio,2,Math.sqrt((quality?2850000:980000)/(innerWidth*innerHeight)))
  if(!q)d*=.85
  width=Math.round(innerWidth*d);height=Math.round(innerHeight*d)
  r.setSize(width,height,false);cam.aspect=width/height;cam.updateProjectionMatrix()
  screen.setSize(width,height)
  windowMap.setSize(Math.round(width*.71),Math.round(height*.71));let k=q?.57:.35;mirror.setSize(Math.ceil(width*k),Math.ceil(height*k))
  U.pixel.value.set(1/width,1/height)
 }
 resize()
 let sky=new T.Mesh(new T.SphereGeometry(920,40,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{...U,day:{value:tex.day},evening:{value:tex.sky}},
  vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);}`,
  fragmentShader:`varying vec3 p;uniform sampler2D day,evening;uniform float sun,wet;uniform vec3 skyColor;
  void main(){
   vec3 dir=normalize(p);
   vec2 uv=vec2(.5+atan(dir.z,dir.x)/6.283185,.5+asin(dir.y)/3.14159);
   vec3 a=texture2D(day,uv).rgb,b=texture2D(evening,uv+vec2(.23,.004)).rgb;
   vec3 dusk=pow(b,vec3(2.2))*mix(vec3(.074,.16,.26),vec3(1.35,.96,.74),smoothstep(.0,.35,sun));
   vec3 sky=mix(dusk,pow(a,vec3(2.2))*1.68,smoothstep(.25,.8,sun));
   sky=mix(sky,skyColor,smoothstep(.15,-.03,dir.y)*.86);
   gl_FragColor=vec4(sky,1.);
  }`
 }));sky.frustumCulled=false;sky.renderOrder=-99;scene.add(sky)
 const comp=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const post=new T.ShaderMaterial({
  uniforms:{...U,frame:{value:screen.texture},zMap:{value:screen.depthTexture},wide:{value:1},hq:{value:1}},
  vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
  varying vec2 u;uniform sampler2D frame,zMap;uniform float time,sun,lens,clean,hq,focusAmount,focusDist;uniform vec2 pixel,mouse;
  vec3 at(vec2 p){return textureLod(frame,p,0.).rgb;}
  float luma(vec3 q){return dot(q,vec3(.299,.587,.114));}
  vec3 fxaa(vec2 p){
   vec3 c=at(p);
   vec3 a=at(p+pixel*vec2(-1,-1)),b=at(p+pixel*vec2(1,-1)),d=at(p+pixel*vec2(-1,1)),e=at(p+pixel);
   float la=luma(a),lb=luma(b),ld=luma(d),le=luma(e);
   vec2 v=vec2(-la-lb+ld+le,la-lb+ld-le);
   float span=min(abs(v.x),abs(v.y))+.03125*(la+lb+ld+le)+.0078;
   v=clamp(v/span,vec2(-5.),vec2(5.))*pixel;
   vec3 taps=(at(p-v*.18)+at(p+v*.18))*.5;
   return mix(c,taps,clamp(length(v/pixel)*.32,0.,.83));
  }
  float zval(vec2 p){return .025/max(.00001786,1.-textureLod(zMap,p,0.).r*.99998214);}
  float contactAO(vec2 p){
   float z=zval(p);
   if(z>92.)return 1.;
   vec2 radius=pixel*clamp(.16/(pixel.y*z),2.,42.);
   float amount=0.;
   for(int i=0;i<6;i++){
    float a=float(i)*2.4;
    vec2 off=vec2(cos(a),sin(a))*radius*(.12+.14*float(i));
    vec2 dz=vec2(z-zval(p+off),z-zval(p-off));
    float falloff=.38+z*.004;
    dz=clamp(dz/falloff,-1.,1.);
    amount+=clamp((dz.x+dz.y-.032)*2.3,0.,1.)*(1.-smoothstep(.57,1.9,length(dz)));
   }
   return 1.-.09*amount;
  }
  void main(){
    vec3 rgb=fxaa(u)*contactAO(u);
    if(focusAmount>.001){
     float defocus=clamp(abs(1.-focusDist/zval(u))*2.35,0.,1.)*focusAmount;
     vec3 b=textureLod(frame,u,defocus*4.).rgb;
     rgb=mix(rgb,b,min(.94,defocus*2.1));
    }
    if(clean<.5){
     vec3 bloom=vec3(0.);
     for(int i=2;i<=6;i++){
      vec3 b=textureLod(frame,u,float(i)).rgb;
      bloom+=max(b-vec3(.32+sun*.52),vec3(0.))*.095;
     }
     rgb+=bloom;
     vec2 q=(u-.5);
     rgb*=(1.-.72*dot(q,q))*(1.17-.12*sun);
     rgb=rgb*vec3(1.04,1.,.975);
    }
    rgb=max(vec3(0.),rgb);
    vec3 a=(rgb*(2.51*rgb+.03))/(rgb*(2.43*rgb+.59)+.14);
    a=pow(clamp(a,0.,1.),vec3(.4545));
    if(clean<.5){
     a+=vec3(.009,.018,.028)*(1.-a.r);
     a+=(fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*19.),vec2(.06711056,.00583715))))-.5)*.024;
    }
    if(lens>.5){
      float d=length((u-mouse)/pixel)*max(pixel.x,pixel.y);
      a*=1.-smoothstep(.223,.226,d)*.4;
      if(abs(d-.225)<.002)a=vec3(.88,.73,.45);
      if(abs(d-.232)<.001)a=vec3(.97,.87,.63);
    }
    gl_FragColor=vec4(a,1.);
  }`
 })
 comp.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
 let road=group(),water=group(),rain=makeRain()
 let shadowKey='',frame=0
 function draw(e,side=0,seam=.5){
   if(side<=0){r.info.reset();frame++}
   update(e)
   road.position.y=e.flood||0
   let day=e.sun
   U.skyColor.value.set(mix(.026,.67,day),mix(.068,.79,day),mix(.111,.91,day))
   if(day>.13&&day<.6)U.skyColor.value.addScaledVector(V(.6,.24,.05),Math.sin((day-.13)/.47*3.14))
   U.lightDir.value.set(-.77,.22+day*.69,.58).normalize()
   cam.updateMatrixWorld()
   let saveScene=[]
   function hide(...obs){for(let o of obs){if(o.visible){o.visible=false;saveScene.push(o)}}}
   function restore(){for(let o of saveScene)o.visible=true;saveScene=[]}
   let key=[Math.floor(e.year),Math.round(day*200),Math.round(e.pull*20),e.lens].join(':')
   U.shadowOn.value=day>.085?1:0
   if(day>.085&&(key!==shadowKey||frame%(quality?3:10)===0)){
    shadowKey=key;hide(sky,road,rain,water,...noShadow)
    sunCam.position.copy(U.lightDir.value).multiplyScalar(80);sunCam.lookAt(0,0,0);sunCam.updateMatrixWorld()
    U.shadowVP.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse)
    scene.overrideMaterial=depth;r.setRenderTarget(shadow);r.render(scene,sunCam);scene.overrideMaterial=null;restore()
   }
   let eyeDir=cam.getWorldDirection(V())
   const reflect=cam.position.z<8.06&&cam.position.z>-16&&eyeDir.z>-.15&&Math.abs(cam.position.x)<18&&cam.position.y<6
   U.reflectivity.value=reflect?e.directed&&e.t>=635&&e.t<642?.84:e.directed&&e.t>83&&e.t<96?.62:.24:0
   if(reflect){
    let memory=e.directed&&e.t>=635&&e.t<642
    if(memory)update({...e,year:1926.4,sun:.59,wet:0,pull:1,door:1,tramX:-40})
    hide(road,rain,water,...noGlass)
    mirrorCam.copy(cam)
    let pos=cam.position.clone(),aim=cam.getWorldDirection(V())
    pos.z=16.114-pos.z;aim.z=-aim.z;mirrorCam.position.copy(pos);mirrorCam.lookAt(pos.add(aim))
    U.inGlass.value=1
    r.setRenderTarget(windowMap);r.render(scene,mirrorCam)
    restore();U.inGlass.value=0
    if(memory)update(e)
   }
   if(e.wet>.01||e.flood>0){
    hide(road,rain,water,...noMirror,...noGlass)
    mirrorCam.copy(cam)
    let eye=cam.position.clone(),aim=cam.getWorldDirection(V())
    eye.y=2*(e.flood||0)-eye.y;aim.y*=-1;mirrorCam.position.copy(eye);mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(eye.add(aim))
    r.setRenderTarget(mirror);r.render(scene,mirrorCam);restore()
   }
   r.setRenderTarget(screen);r.render(scene,cam)
   r.setRenderTarget(null)
   if(side!==0){
    let split=Math.round(width*seam)
    r.setScissor(side>0?split:0,0,side>0?width-split:split,height);r.setScissorTest(true)
   }
   r.render(comp,ortho);r.setScissorTest(false)
 }
 return {r,resize,draw,road,water,info:()=>({draws:r.info.render.calls,triangles:r.info.render.triangles,geometries:r.info.memory.geometries,textures:r.info.memory.textures,width,height,hi})}
}
export let noShadow=[],noMirror=[],noGlass=[]
function makeRain(){
 let a=[],rand=rng(43)
 for(let i=0;i<14500;i++){let p=[rand(),rand(),rand()];a.push(...p,0,...p,1)}
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,4))
 let rain=new T.LineSegments(geo,new T.RawShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,
  vertexShader:`precision highp float;attribute vec4 position;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 cameraPosition;uniform float time,wet,sun; varying float op;
  void main(){
   vec3 q=(fract(position.xyz+vec3(time*.036,-time*(.52+position.x*.24),time*.01)-cameraPosition/vec3(32.,16.,32.))-.5)*vec3(32.,16.,32.);
   q+=position.w*vec3(-.018,.09+.11*position.x,0.);
   vec3 p=q+cameraPosition;
   op=.135*wet*(1.-sun*.6)*position.w*smoothstep(.1,1.8,length(q))*(1.-smoothstep(8.,16.,length(q)));
   if((p.x>-4.&&p.x<8.&&p.z>6.3&&p.z<17.&&p.y<4.)||p.y<0.)op=0.;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:`precision highp float;varying float op;void main(){gl_FragColor=vec4(.56,.74,.9,op);}`
 }))
 rain.frustumCulled=false;scene.add(rain);return rain
}
export function pavement(g){
 let mat=shader(`uniform sampler2D asphalt,asphaltN,setts,settsN,mirror;
 void main(){
 vec2 uv=P.xz;
 float early=1.-smoothstep(1945.,1968.,year);
 vec2 cob=uv/1.25;
 vec3 al=mix(texture2D(asphalt,uv/4.8).rgb,texture2D(setts,cob).rgb*.78,early);
 vec3 n=mix(texture2D(asphaltN,uv/4.8).xyz,texture2D(settsN,cob).xyz,early)*2.-1.;
 vec2 q=uv+vec2(tramX,0.);
 float d=length(cameraPosition-P);
 float v=abs(P.z);
 float low=noise(uv*.8)+noise(uv*2.4)*.32+.22*smoothstep(2.,5.,v);
 float puddle=smoothstep(.78,1.06,low)*wet;
 float ripple=(noise(uv*14.+vec2(time*1.7,0.))-.5)*wet;
 vec2 dr=fract(uv*2.)-.5;
 float rip=sin(length(dr)*52.-time*16.)*(1.-smoothstep(.1,.5,length(dr)))*smoothstep(.6,1.,noise(floor(uv*2.)+floor(time*2.)));
 vec2 shift=n.xy*mix(.045,.006,puddle)+vec2(ripple*.008,rip*.015);
 n=normalize(vec3(n.x*.29,1.,n.y*.29));
 vec3 rgb=pow(al,vec3(2.2))*lightAt(n)*(.87+noise(uv*.2)*.33)*(1.-.62*wet);
 float paint=step(1964.,year)*smoothstep(.065,.04,v)*step(.35,fract(P.x/6.));
 rgb+=paint*vec3(.58,.41,.13)*lightAt(n);
 if(wet>.01||flood>0.){
 vec2 u=vec2(1.-gl_FragCoord.x*pixel.x,gl_FragCoord.y*pixel.y);
 vec3 refl=textureLod(mirror,clamp(u+shift,vec2(.002),vec2(.998)),mix(2.1,.18,puddle)).rgb;
 float angle=1.-abs(normalize(cameraPosition-P).y);
 float f=wet*(.085+.46*puddle+.32*pow(angle,4.));
 rgb+=refl*f;
 if(flood>.012)rgb=mix(rgb,refl*.77+vec3(.035,.06,.056),smoothstep(.012,.09,flood));
 }
 gl_FragColor=vec4(fog(rgb),1.);
 }`,{asphalt:tex.tar,asphaltN:tex['tar-n'],setts:tex.setts,settsN:tex['setts-n']})
 let a=board(g,0,0,0,320,11,mat);a.rotation.x=-Math.PI/2
 for(let x of [-14,-65,59]){
  for(let z of [-32,32])board(g,x,0,z,10,53,mat).rotation.x=-Math.PI/2
 }
}
