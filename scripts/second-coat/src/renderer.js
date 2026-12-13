import {T,V,tex,U,scene,cam,update,clamp,s,mix,group,board,shader,uniform,rng} from './stage.js'
export function renderer(canvas){
 let r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 r.info.autoReset=false
 const target=(w,h,float=false,mips=false)=>new T.WebGLRenderTarget(w,h,{type:float?T.HalfFloatType:T.UnsignedByteType,minFilter:mips?T.LinearMipMapLinearFilter:T.LinearFilter,generateMipmaps:mips})
 let hi=!!r.extensions.has('EXT_color_buffer_float')
 let screen=target(8,8,hi,true),mirror=target(8,8,hi,true),shadow=target(2048,2048)
 shadow.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType)
 const transmission=target(8,8,hi)
 let riverMap=target(8,8,hi,true);U.riverMap.value=riverMap.texture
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
  // Hardware edge coverage keeps spokes, ladder rungs, glass and fine feathers
  // stable in motion. Use a single sample on the light/mobile profile.
  const samples=quality&&hi&&r.capabilities.maxSamples>=4?4:0
  if(screen.samples!==samples){screen.dispose();screen.samples=samples}
  screen.setSize(width,height)
  transmission.setSize(width,height)
  windowMap.setSize(Math.round(width*.71),Math.round(height*.71));let k=q?.57:.35;mirror.setSize(Math.ceil(width*k),Math.ceil(height*k));riverMap.setSize(Math.ceil(width*k),Math.ceil(height*k))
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
   float afterglow=smoothstep(.04,.13,sun)*(1.-smoothstep(.17,.33,sun))*smoothstep(14.,37.,cameraPosition.y);
   sky+=vec3(.51,.142,.039)*afterglow*exp(-abs(dir.y-.056)*10.)*(.37+.63*max(dir.x,0.));
   gl_FragColor=vec4(sky,1.);
  }`
 }));sky.frustumCulled=false;sky.renderOrder=-99;scene.add(sky)
 const comp=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const post=new T.ShaderMaterial({
  uniforms:{...U,frame:{value:screen.texture},zMap:{value:screen.depthTexture},eyePoint:{value:cam.position},invVP:{value:new T.Matrix4()},bead:{value:V()},nearClip:{value:.025},hq:{value:1}},
  vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
  varying vec2 u;uniform sampler2D frame,zMap;uniform float time,sun,lens,power,clean,hq,nearClip,focusAmount,focusDist;uniform vec2 pixel,mouse;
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
  float zval(vec2 p){float ratio=nearClip/1400.;return nearClip/max(ratio,1.-textureLod(zMap,p,0.).r*(1.-ratio));}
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
  // Thin lens of a bead pinned to the mortar. Refract the rendered enamel
  // in wall coordinates so that both parallax and the angle of the work lamp survive a dolly.
  uniform mat4 invVP;
  uniform vec3 eyePoint,bead;
  float sq(float x){return x*x;}
  vec3 meniscus(vec3 c,vec2 wall,vec2 origin,vec2 radii,float scale){
    vec2 p=(wall-origin)/radii;
    if(abs(p.y)>1.23||abs(p.x)>1.38)return c;
    p.x+=.035*sin(p.y*5.+origin.y*910.)+.013*sin(p.y*18.);
    p.x*=1.+.33*max(p.y,0.)+.111*p.y;
    float a=length(p);
    float edge=1.-smoothstep(.92,1.025,a);
    c*=1.-.36*exp(-sq((a-1.017)/.095));
    if(edge<.001)return c;
    float height=sqrt(max(1.-a*a,.001));
    vec3 n=normalize(vec3(p.x,p.y*radii.x/radii.y,max(height,.01)));
    vec3 v=normalize(eyePoint-vec3(wall,-7.989));
    vec3 dir=reflect(-v,n);
    float f=.021+.979*pow(clamp(1.-abs(dot(v,n)),0.,1.),4.);
    float magnification=.34+.48*a*a;
    vec2 offset=(p*radii*magnification+v.xy*radii*.38);
    vec2 bend=vec2(offset.x/max(abs(dFdx(wall.x)),.000001),offset.y/max(abs(dFdy(wall.y)),.000001))*pixel;
    vec3 thru=at(clamp(u-bend,vec2(.002),vec2(.998)));
    float collar=pow(smoothstep(.71,1.,a),.7);
    vec3 glass=thru*(.91-.6*collar+.37*max(0.,-n.y));
    float soft=exp(-sq((p.y+.57)/.17)-sq((p.x-.19)/.54));
    glass+=vec3(.49,.25,.068)*soft;
    vec3 sky=mix(vec3(.006,.009,.01),vec3(.45,.62,.73),smoothstep(-.16,.22,dir.y));
    glass=mix(glass,sky,f);
    float window=exp(-pow(abs((dir.x+.589)*3.89),4.)-pow(abs((dir.y-.635)*6.4),4.))*smoothstep(.05,.35,dir.z);
    glass+=vec3(3.9,3.28,2.21)*window;
    glass+=vec3(1.3,1.8,2.42)*exp(-sq((p.x-.814)*21.)-sq((p.y+.147)*3.6));
    glass+=vec3(.27,.30,.31)*exp(-sq((a-.892)*31.))*max(0.,p.y*1.6-p.x);
    return mix(c,glass,edge*scale);
  }
  vec3 condensation(vec3 c){
   vec4 nearP=invVP*vec4(u*2.-1.,0.,1.);
   vec3 ray=nearP.xyz/nearP.w-eyePoint;
   vec2 w=eyePoint.xy+ray.xy*((-7.989-eyePoint.z)/ray.z);
   vec2 diff=w-bead.xy;
   float trail=exp(-sq((diff.x+.00018*sin(w.y*489.))/.00164))*smoothstep(.001,.004,diff.y)*(1.-smoothstep(.006,.016,diff.y));
   c*=1.-.111*trail*bead.z;
   float hold=.53+.47*bead.z;
   c=meniscus(c,w,bead.xy,vec2(.003,.00491+.00034*sin(time*3.6))*hold,bead.z);
   c=meniscus(c,w,vec2(.2468,6.828),vec2(.00164,.00198)*hold,bead.z);
   c=meniscus(c,w,vec2(.2452,6.825),vec2(.00068,.00074)*hold,bead.z);
   c=meniscus(c,w,vec2(.284,6.804),vec2(.00111,.00142)*hold,bead.z);
   c=meniscus(c,w,vec2(.276,6.84),vec2(.00231,.00262)*hold,bead.z);
   return c;
  }
  void main(){
    vec2 uv=u;
    if(lens>.5){
      float radius=length((u-mouse)/pixel)*max(pixel.x,pixel.y);
      if(radius<.2248)uv=mouse+(u-mouse)*(1.+.084*pow(radius/.225,4.))/max(1.,power);
    }
    vec3 rgb=fxaa(uv)*contactAO(uv);
    if(bead.z>.002)rgb=condensation(rgb);
    if(focusAmount>.001){
     float defocus=clamp(abs(1.-focusDist/zval(u))*2.35,0.,1.)*focusAmount;
     vec3 b=textureLod(frame,u,defocus*4.).rgb;
     rgb=mix(rgb,b,min(.94,defocus*2.1));
    }
    if(clean<.5){
     vec3 bloom=vec3(0.);
     for(int i=2;i<=6;i++){
      vec3 b=textureLod(frame,uv,float(i)).rgb;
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
      a*=1.-.32*smoothstep(.188,.225,d)*(1.-smoothstep(.225,.245,d));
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
   if(road.userData.over)road.userData.over.visible=e.flood>.15
   let day=e.sun
   U.skyColor.value.set(mix(.026,.67,day),mix(.068,.79,day),mix(.111,.91,day))
   if(day>.13&&day<.6)U.skyColor.value.addScaledVector(V(.6,.24,.05),Math.sin((day-.13)/.47*3.14))
   U.lightDir.value.set(-.77,.22+day*.69,.58).normalize()
   // Increase depth precision when well above the roofs. The macro lens
   // retains its 25 mm near focus for wet enamel, hands and individual fibres.
   let clip=.025+.152*s(8.8,15.1,cam.position.y)+.88*s(15.7,31.8,cam.position.y)
   post.uniforms.nearClip.value=clip
   if(cam.near!==clip){cam.near=clip;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld()
   const t=e.t,drop=post.uniforms.bead.value
   drop.z=0
   if(e.directed&&t>19.3&&t<24.33){
    // A bead swells on the rough enamel and runs down in two short slips.
    const f=.257*s(20.02,21.26,t)+.743*s(21.63,23.97,t)
    drop.set(.2637+.0014*Math.sin(f*6.13)+.00023*Math.sin(t*5.3),6.846-.082*f,s(19.3,20.13,t)*(1-s(23.37,24.33,t)))
    post.uniforms.invVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
   }
   let saveScene=[]
   function hide(...obs){for(let o of obs){if(o.visible){o.visible=false;saveScene.push(o)}}}
   function restore(){for(let o of saveScene)o.visible=true;saveScene=[]}
   const backStreet=e.directed&&t>=210&&t<280
   if(backStreet&&t>=252.32){
    // Come out of the match cut on the other side of the block, with low
    // evening sun just clearing the foundry parapet and striking the party wall.
    U.lightDir.value.set(-.713,.665-.079*s(256,280,t),-.397).normalize()
   }
   // Keep one full shadow map for the current city block. Move its orthographic
   // volume to the waterfront through the rise over Richmond, then into the alley.
   const harbor=backStreet?1:e.directed&&t>=535&&t<564?s(535,540,t)*(1-s(560,564,t)):!e.directed?s(-9,-28,cam.position.z):0
   U.waterfront.value=harbor
   const wide=backStreet?s(210,224,t)*(1-s(252,265,t)):harbor
   const close=backStreet?s(265,273,t):0
   const size=36+(25*wide-11*(1-wide)*s(252,265,t))*harbor-20*close
   const focus=V(4.33*close,harbor*(6+wide*3)-2.18*close,-harbor*(17+wide*28)-3.662*close)
   let key=[Math.round(100*harbor),Math.round(size*50),Math.floor(e.year),Math.round(day*200),Math.round(e.pull*20),e.lens].join(':')
   U.shadowOn.value=day>.085?1:0
   if(day>.085&&(backStreet||key!==shadowKey||frame%(quality?3:10)===0)){
    shadowKey=key;hide(sky,road,rain,water,...noShadow)
    if(size!==sunCam.right||harbor>0||sunCam.far!==150){
     sunCam.left=sunCam.bottom=-size;sunCam.right=sunCam.top=size
     sunCam.far=150+112*harbor;sunCam.updateProjectionMatrix()
    }
    sunCam.position.copy(U.lightDir.value).multiplyScalar(80+55*harbor).add(focus)
    sunCam.lookAt(focus);sunCam.updateMatrixWorld()
    U.shadowVP.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse)
    scene.overrideMaterial=depth;r.setRenderTarget(shadow);r.render(scene,sunCam);scene.overrideMaterial=null;restore()
   }
   let eyeDir=cam.getWorldDirection(V())
   const reflect=cam.position.z<8.06&&cam.position.z>-16&&eyeDir.z>-.15&&Math.abs(cam.position.x)<18&&cam.position.y<6
   U.reflectivity.value=reflect?e.directed&&e.t>=635&&e.t<642?.84:e.directed&&e.t>83&&e.t<95.1?.55+.291*s(90,93,e.t):.24:0
   if(reflect){
    let memory=e.directed&&e.t>=635&&e.t<642
    if(memory)update({...e,year:1926.4,sun:.59,wet:0,pull:1,door:1,tramX:e.tramX,futureTram:true})
    hide(road,rain,water,...noGlass)
    mirrorCam.copy(cam)
    let pos=cam.position.clone(),aim=cam.getWorldDirection(V())
    pos.z=16.114-pos.z;aim.z=-aim.z;mirrorCam.position.copy(pos);mirrorCam.lookAt(pos.add(aim))
    U.inGlass.value=1
    r.setRenderTarget(windowMap);r.render(scene,mirrorCam)
    restore();U.inGlass.value=0
    if(memory)update(e)
   }
   U.river.value=0
   const onLand=cam.position.z>-117
   if(cam.position.y>9.6&&eyeDir.z<.24&&cam.position.z<27){
    hide(road,rain,water,...noMirror,...noGlass)
    if(onLand)for(let o of scene.children)if(o!==sky&&!o.userData.channel&&o.visible){o.visible=false;saveScene.push(o)}
    mirrorCam.copy(cam)
    let eye=cam.position.clone(),aim=cam.getWorldDirection(V())
    eye.y=-2.3-eye.y;aim.y*=-1;mirrorCam.position.copy(eye);mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(eye.add(aim))
    U.inWater.value=2
    r.setRenderTarget(riverMap);r.render(scene,mirrorCam);restore()
    U.inWater.value=0
    U.river.value=1
   }
   const eye=cam.position
   const raised=eyeDir.y>Math.sin(cam.fov*Math.PI/360)
   const intoShop=eye.z>8.24&&eyeDir.z>.47&&eye.y<3.74&&e.flood<=.15
   const atBrick=eye.z< -4.2&&eye.z> -7.98&&eye.x>-1.7&&eye.x<8&&eye.y>3.84&&eyeDir.z<-.287
   const noStreet=raised||intoShop||atBrick||(eye.z< -56&&eyeDir.z<-.49)
   if((e.wet>.01||e.flood>0)&&!noStreet){
    hide(road,rain,water,...noMirror,...noGlass,...noPuddle)
    U.mirror.value=mirror.texture
    mirrorCam.copy(cam)
    let eye=cam.position.clone(),aim=cam.getWorldDirection(V())
    eye.y=2*(e.flood||0)-eye.y;aim.y*=-1;mirrorCam.position.copy(eye);mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(eye.add(aim))
    U.inWater.value=1
    r.setRenderTarget(mirror);r.render(scene,mirrorCam);restore()
    U.inWater.value=0
   }else U.mirror.value=null
   U.throughGlass.value=0
   if(e.directed&&t>=174&&t<195&&e.tube<.97){
    // Render the actual rear surface, including the stand-offs and the copper ties.
    hide(...noTubes)
    U.refracted.value=null
    r.setRenderTarget(transmission);r.render(scene,cam)
    restore()
    U.throughGlass.value=1;U.refracted.value=transmission.texture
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
export let noShadow=[],noMirror=[],noGlass=[],noTubes=[],noPuddle=[]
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
 const fragment=`uniform sampler2D asphalt,asphaltN,setts,settsN,mirror;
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
 // A parked print van shades a narrow dry strip. The wheel tracks disturb the water first.
 vec2 patchVan=abs(uv-vec2(10.9,-3.916));
 float shelter=van.z*(1.-smoothstep(2.13,2.61,patchVan.x))*(1.-smoothstep(.72,.98,patchVan.y));
 vec2 contactTyre=vec2(P.x-van.x,abs(P.z+3.916)-.794);
 float behind=clamp(contactTyre.x+1.82,0.,7.);
 float tyre=wet*min(1.,van.y*.33)*smoothstep(0.,.16,behind)*exp(-.55*behind);
 float cord=abs(contactTyre.y+.028*sin(16.*P.x+time*17.)*min(behind,1.));
 float wake=tyre*(1.-smoothstep(.064,.211,cord));
 float spray=tyre*exp(-pow((cord-.09-.12*behind)*15.,2.))*noise(uv*vec2(84.,131.)+time*6.);
 float rail=abs(abs(P.z-1.65)-.795);
 float bogie=smoothstep(4.3,3.4,abs(P.x-tramX))+.6*smoothstep(-6.3,-4.,P.x-tramX)*(1.-smoothstep(-4.,-1.,P.x-tramX));
 float displaced=wet*(1.-smoothstep(.005,.11,rail))*bogie;
 puddle*=1.-.955*shelter;
 puddle*=1.-.42*wake;

 float ripple=(noise(uv*14.+vec2(time*1.7,0.))-.5)*wet;
 vec2 dr=fract(uv*2.)-.5;
 float rip=sin(length(dr)*52.-time*16.)*(1.-smoothstep(.1,.5,length(dr)))*smoothstep(.6,1.,noise(floor(uv*2.)+floor(time*2.)));
 vec2 shift=n.xy*mix(.045,.006,puddle)+vec2(ripple*.008,rip*.015);
 shift+=vec2(ripple,rip)*(.04*spray+.023*displaced+.015*wake);
 float high=smoothstep(.01,.09,flood);
 vec2 current=vec2(noise(uv*vec2(6.,21.)+vec2(1.17*time,0.)),noise(uv*vec2(21.,4.)+vec2(0.,time*.88)))-.5;
 shift=mix(shift,current*vec2(.019,.055)+vec2(.012*ripple,.022*rip),high);
 puddle=mix(puddle,.938,high);
 n=normalize(vec3(n.x*.29,1.,n.y*.29));
 vec3 rgb=pow(al,vec3(2.2))*lightAt(n)*(.87+noise(uv*.2)*.33)*(1.-.62*wet*(1.-shelter));
 float paint=step(1964.,year)*smoothstep(.065,.04,v)*step(.35,fract(P.x/6.));
 rgb+=paint*vec3(.58,.41,.13)*lightAt(n);
 if(wet>.01||flood>0.){
 vec2 u=vec2(1.-gl_FragCoord.x*pixel.x,gl_FragCoord.y*pixel.y);
 vec3 refl=textureLod(mirror,clamp(u+shift,vec2(.002),vec2(.998)),mix(2.1,.18,puddle)).rgb;
 float angle=1.-abs(normalize(cameraPosition-P).y);
 float f=wet*(.085+.46*puddle+.32*pow(angle,4.))*(1.-.93*shelter);
 rgb+=refl*f;
 rgb+=vec3(.072,.092,.11)*(spray+.16*displaced)*(.49+wet*.51);
 if(flood>.012){
  float foam=(1.-smoothstep(0.,.06,abs(v-5.473+current.x*.028)))*smoothstep(.42,.76,noise(uv*58.+time*.61));
  vec3 tint=vec3(.024,.032,.031)*(1.3+.73*current.y);
  vec3 skyShine=vec3(.075,.128,.171)*pow(max(0.,current.x*1.32+current.y*.58),3.);
  rgb=mix(rgb,refl*(.44+.51*angle)+tint+skyShine+foam*.26+vec3(.068,.1,.12)*max(0.,rip),high);
 }
 }
 float coverage=1.;
 #ifdef OVERTOP
 // Shallow water breaks into a film over the tiled sill before receding
 // below it. The uneven edge travels diagonally across the doorstep.
 vec2 stepUV=mat2(-.707107,-.707107,.707107,-.707107)*(uv-vec2(-3.175,8.825));
 float inset=1.-smoothstep(1.02,1.135,abs(stepUV.x));
 float apron=inset*(1.-smoothstep(.303,.346,stepUV.y));
 float inside=smoothstep(9.28,9.76,uv.y)*smoothstep(-4.05,-3.69,uv.x)*(1.-smoothstep(7.62,8.,uv.x));
 float tile=max(apron,inside);
 float fleck=.022*noise(uv*11.2+current*1.12)+.013*noise(uv*24.2+current);
 float runout=.315+fleck+.072*clamp(.32-stepUV.y,0.,1.);
 float gap=smoothstep(runout,runout+.084,flood);
 coverage=mix(1.,gap,tile)*smoothstep(.15,.199,flood);
 rgb+=vec3(.035,.041,.039)*(4.*gap*(1.-gap))*tile*(.64+.36*noise(uv*194.));
 if(coverage<.001)discard;
 #endif
 gl_FragColor=vec4(fog(rgb),coverage);
 }`
 const vars={asphalt:tex.tar,asphaltN:tex['tar-n'],setts:tex.setts,settsN:tex['setts-n']}
 const mat=shader(fragment,vars)
 const shallow=shader(fragment,vars,{defines:{OVERTOP:1},transparent:true,forceSinglePass:true})
 let a=board(g,0,0,0,320,11,mat);a.rotation.x=-Math.PI/2
 // The lower street fills first. Once the curb is submerged it reaches the shop.
 const overtopping=group(g)
 for(const side of [-1,1])board(overtopping,0,0,12*side,117,13,shallow).rotation.x=-Math.PI/2
 g.userData.over=overtopping
 for(let x of [-14,-65,59]){
  for(let z of [-32,32])board(g,x,0,z,10,53,mat).rotation.x=-Math.PI/2
 }
}
