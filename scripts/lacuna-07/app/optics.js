import {T,V,U,setU,common} from './core.js'
import {spectra} from './spectra.js'
import {marks,whorl} from './maps.js'
// Ray/cylinder compositing. Opaque+membrane pass owns depth; glass is never alpha-sorted against tissue.
// Two intersections, with curvature offset attenuated for nearby contents and a separately parameterised print on each interface.
export class Optics{
 constructor(renderer,uni){
  this.renderer=renderer
  let target=this.target=new T.WebGLRenderTarget(8,8,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(8,8)})
  this.screen=new T.Scene();this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  let c=document.createElement('canvas');c.width=2048;c.height=768;this.ctx=c.getContext('2d')
  this.ink=new T.CanvasTexture(c);this.ink.wrapS=T.RepeatWrapping;this.ink.generateMipmaps=false;this.ink.minFilter=T.LinearFilter
  let uniforms=this.u={...uni,...U({annex:null,annexLevel:0,gateShift:0,sceneMap:target.texture,zMap:target.depthTexture,ridges:whorl(),dew:marks(),ink:this.ink,eye:V(),axes:new T.Matrix3(),size:new T.Vector2(8,8),imageScale:new T.Vector2(1,1),tanF:1.,near:.02,far:30,focus:2,aperture:1,smear:0,trace:0,wipe:0,fog:0,echo:0,contactAge:100,drawFog:0,last:0,grade:1,prints:1,small:0,inkFade:1,recoilAge:30,shiver:0,clearSpot:0})}
  this.screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
  varying vec2 st;
  uniform sampler2D sceneMap,zMap,ridges,dew,ink,annex;uniform float annexLevel,gateShift;
  uniform mat3 axes;uniform vec3 eye;uniform vec2 size,imageScale;
  uniform float tanF,near,far,focus,aperture,smear,trace,wipe,fog,echo,last,grade,prints,small,shiver,clearSpot,drawFog,contactAge,inkFade,filmSkin,recoilAge; uniform vec3 touchPoint;
  ${common}
  // The camera gate is the central part of a slightly wider exposure.
  // Glass at macro distance otherwise stretches the last pixel of the
  // sensor all the way to the margin. The soft top end is outside the gate.
  vec2 fieldUV(vec2 uv){
    vec2 p=(uv-.5)*imageScale;
    vec2 spill=max(vec2(0.),abs(p)-.478);
    return .5+sign(p)*(min(abs(p),vec2(.478))+spill*(.0215/(.0215+spill)));
  }
  float depth(vec2 uv){float d=texture2D(zMap,fieldUV(uv)).x;return near*far/(far-d*(far-near));}
  float cyl(vec2 o,vec2 d,float r,float signD){
   float b=dot(o,d),a=dot(d,d),q=b*b-a*(dot(o,o)-r*r);
   return q<0.?-1.:(-b+signD*sqrt(q))/max(a,.00001);
  }
  ${spectra}
  vec3 lens(vec2 uv,float z,float blur){
    vec3 col=texture2D(sceneMap,fieldUV(uv)).rgb;
    if(blur>.55){
     vec2 disk=vec2(1,0);float total=1.;
     for(int i=0;i<18;i++){
      if(small>.5 && i>7)break;
      disk=mat2(-.737,.675,-.675,-.737)*disk;
      vec2 q=uv+disk*(sqrt((float(i)+.5)/mix(18.,8.,small))*blur)/size;
      float d=depth(q);float ok=smoothstep(-.15,.01,d-z)+.12;
      col+=texture2D(sceneMap,fieldUV(q)).rgb*ok;total+=ok;
     }col/=total;
    }
    // Short-range contact occlusion, scaled in view space.
    if(small<.5&&blur<3.){
     float ao=0.;vec2 delta=vec2(clamp(.011/(z*tanF),.001,.027),0.);
     for(int i=0;i<7;i++){delta=mat2(.612,.79,-.79,.612)*delta;float v=z-depth(uv+delta*vec2(size.y/size.x,1.));ao+=smoothstep(.003,.023,v)*(1.-smoothstep(.044,.155,v));}col*=1.-ao*.054;
    }
    return col;
  }
  vec3 ridge(vec2 coord,float b){
    if(max(abs(coord.x-.5),abs(coord.y-.5))>.5)return vec3(0.);
    return texture2D(ridges,coord,b).rgb;
  }
  void main(){
    vec2 frame=st-vec2(.5,.5+gateShift),uv=st;float aspect=size.x/size.y;
    vec3 ray=axes*vec3(frame*vec2(aspect,1.)*tanF*2.,-1.);
    float z=depth(uv),t=cyl(eye.xz,ray.xz,.922,-1.),t2=cyl(eye.xz,ray.xz,.885,-1.),exitT=cyl(eye.xz,ray.xz,.922,1.);
    vec3 pos=eye+ray*t,back=eye+ray*t2,dir=normalize(ray);
    float glass=step(.0,t)*step(t,z)*step(abs(pos.y),1.006);
    vec2 chart=vec2(atan(pos.x,pos.z),pos.y);
    vec2 filmUV=chart*vec2(1./tau,.425)+.5;
    vec3 n=normalize(vec3(pos.x,0.,pos.z)+vec3(.00001));
    float nv=clamp(-dot(n,dir),.0,1.),edge=pow(1.-nv,3.);
    vec2 k=vec2(dot(n,axes[0])/aspect,dot(n,axes[1]));
    vec2 dUV=filmUV*vec2(3.,2.);
    vec3 dirt=texture2D(dew,dUV).rgb;
    float haze=texture2D(mapBio,filmUV*vec2(3.,2.)).g;
    float tide=peak((chart.y-.956+sin(chart.x*33.)*.002)*125.);
    float cloud=(1.-smoothstep(.05,.85,length((chart-vec2(.0,.06))*vec2(1.,1.4))))*fog;
    cloud=max(cloud,drawFog*.67*(1.-smoothstep(.74,.976,abs(pos.y))));
    cloud*=1.-clearSpot*peak(length((chart-vec2(-.29,.045))*vec2(4.8,6.)));
    vec3 paint=texture2D(ink,filmUV).rgb;
    float b1=abs(1./max(.01,t)-1./focus)*aperture,b2=abs(1./max(.01,t2)-1./focus)*aperture;
    float nearWet=1.-smoothstep(1.3,11.,b1);
    float dewPower=(.24+.5*cloud+.66*smoothstep(.52,1.,abs(chart.y)))*(.35+.65*nearWet);
    vec2 head=chart-vec2(0.,.04);
    vec2 co=head*vec2(12.5,10.2)+.5;
    vec2 ci=(vec2(atan(back.x,back.z),back.y-.04)-vec2(.0005,.0002))*vec2(12.1,10.2)+.5;
    vec3 imprint=ridge(co,clamp(log2(max(b1,.5))*.78,0.,6.));
    vec3 thread=ridge(ci,clamp(log2(max(b2,.5))*.72,0.,6.));
    float oily=imprint.x*smoothstep(wipe*1.25-.16,wipe*1.25-.07,co.x)*prints;
    float seq=thread.g/max(.018,thread.r);
    vec2 origin=vec2(atan(touchPoint.x,touchPoint.z),touchPoint.y);
    vec2 offset=chart-origin;offset.x=atan(sin(offset.x),cos(offset.x))*.91;
    float D=length(offset);
    float impulse=echo*(peak((D-contactAge*.734)*63.)+.42*peak((D-contactAge*.734+.074)*48.));
    // Surface compression changes the ray, not the exposed luminance.
    // Signed recoil must never subtract light or draw a dark graphic ring.
    float speed=recoilAge<0.?.27:.13+1.26*recoilAge;
    vec2 crater=head-vec2(.11,-.09);
    float pulseRing=peak((length(crater)-speed)*29.)*shiver;
    float laid=smoothstep(seq-.008,seq+.004,trace)*step(.001,trace);
    float inside=thread.x*laid*prints*(1.-last);
    float smearAmt=smear*peak(length((ci-.5)*2.5))*(.33+texture2D(mapBio,ci*.29).g);
    // The opposite station sees the reverse of the mark through the far inner wall.
    vec3 farPoint=eye+ray*cyl(eye.xz,ray.xz,.885,1.);
    vec2 farUV=vec2(atan(farPoint.x,farPoint.z),farPoint.y-.04)*vec2(12.1,10.2)+.5;
    float rear=0.;
    if(eye.z<0.&&exitT<z+.22&&trace>.82&&glass>.0){
      rear=(.27*ridge(farUV,.65).r+.067*peak(length((farUV-.5)*2.5)))*smear*(1.-last);
    }
    vec2 shift=vec2(texture2D(dew,dUV+vec2(.0005,0.)).x-dirt.x,texture2D(dew,dUV+vec2(0.,.001)).x-dirt.x);
    vec4 bead=texture2D(condensate,filmUV);
    vec2 beadNormal=clamp(bead.xy/max(.01,bead.a)-.5,vec2(-.49),vec2(.49))*bead.a;
    vec2 wet=shift*dewPower+beadNormal*(.27+.81*nearWet);
    // During the living-film beat the back wall must not refract the
    // nearer, translucent layer. Ease the interface in and out continuously.
    float sheet=cyl(eye.xz,ray.xz,.817,-1.);
    float coverage=step(.0,sheet)*glass*(1.-smoothstep(.936,.987,abs(eye.y+ray.y*sheet)))*smoothstep(.0,.995,filmSkin);
    z=mix(z,min(z,sheet),coverage);
    float filmThick=clamp((z-t)*length(ray),.0,max(.0,exitT-t)*length(ray));
    // Interior rays move less than background rays; for the rear interface the sign of the incidence angle reverses.
    float through=smoothstep(exitT-.01,exitT+.02,z);
    float refr=(.0025+.029*min(1.9,filmThick)+.027*through)*smoothstep(0.,.22,nv);
    vec2 displ=(k*refr+wet*.006+crater*.022*pulseRing+offset*.038*impulse+vec2(.0,.00194*shiver*sin(chart.x*15.+time*6.)))/max(.28,tanF*2.);
    if(glass>.0&&small<.5&&nv>.38&&z>t2&&t2>0.){
      vec2 delta=snell(pos,dir,n,z,aspect,through);
      float factor=.23*smoothstep(.38,.8,nv)*smoothstep(.01,.37,z-t2);
      displ+=factor*(delta-k*refr/max(.28,tanF*2.));
    }
    vec2 alt=uv+displ*glass;
    if(depth(alt)>t&&t>0.)uv=mix(uv,alt,smoothstep(.0,.055,z-t));
    z=depth(uv);z=mix(z,min(z,sheet),coverage);
    float blur=clamp(abs(1./z-1./focus)*aperture,.0,13.)*size.y/900.;
    vec3 color=lens(uv,z,blur);
    vec3 surface=eye+ray*z;
    if(small<.5&&abs(surface.y+1.5204)<.003&&length(surface.xz)>1.13&&glass<.5)
      color=floorRay(color,surface,dir,aspect);
    if(glass>.0)color*=mix(.052,1.,smoothstep(.14,.91,lit));
    if(glass>.0){
     float absorb=filmThick*(1.+edge*1.9);
     color=mix(vec3(.012,.033,.041),color,exp(-absorb*vec3(.29,.145,.126)));
     if(small<.5&&t2>0.&&z>t2&&exitT>t2)color+=shafts(back,eye+ray*min(z,exitT),filmThick,dir);
     vec3 nn=normalize(n+axes[0]*wet.x*.76+axes[1]*wet.y*.81);
     vec3 R=reflect(dir,nn);
     vec3 reflection=textureCube(env,vec3(-R.x,R.yz)).rgb;
     float f=.041+.68*edge;
     if(annexLevel>.001&&R.z>.1){
      vec2 bay=vec2(-R.x,R.y)/R.z*.82+.5;
      float feather=1.-smoothstep(.34,.5,max(abs(bay.x-.5),abs(bay.y-.5)));
      float amount=feather*annexLevel;
      reflection=mix(reflection,texture2D(annex,bay).rgb*1.78,amount);
      f+=amount*.73;
     }
     float bar=lightBar(pos,R,.088)*lit;
     float ghost=lightBar(back,reflect(dir,n),.067)*lit;
     float milk=cloud*(.18+.29*haze+.14*dirt.x)*(1.-paint.r)+tide*.22+smearAmt*.17+paint.g*.19;
     color=mix(color,vec3(.52,.63,.67)*(.34+.63*white+.30*lit),sat(milk));
     color+=rear*vec3(.28,.24,.18);
     color+=inside*vec3(.29,.234,.15)*(.77+lit*.52)*(.54+.46*thread.b);
     if(t2>.0&&z>t2-.003){
       // Branching pigment blooms under the inner surface, displaced by
       // the curvature of the second interface rather than by a HUD.
       vec2 skin=vec2(atan(back.x,back.z)/tau,.425*back.y)+.5;
       vec2 field=skin*vec2(12.,7.);
       vec3 fibers=texture2D(mapBio,field).rgb;
       float fleck=noise(field*83.+fibers.gb*.42);
       float stain=texture2D(ink,skin+(fibers.gb-.27)*vec2(.0016,.0034)).b*inkFade;
       float diffuse=stain*(.76+.34*fleck+.52*fibers.r);
       vec3 chroma=mix(vec3(.045,.005,.004),vec3(.235,.042,.017),fleck);
       color=mix(color,chroma,sat(diffuse*2.18));
       color+=vec3(.418,.314,.186)*smoothstep(.457,.955,diffuse)*(.32+.58*fleck+.24*fibers.g)*(.66+lit*.34);
       color+=vec3(.139,.043,.012)*sat(.86*stain+fibers.r)*stain*(1.-stain);
     }
     color=mix(color,reflection*(.28+.72*lit),f);
     color+=vec3(.86,.95,1.)*(bar*(.21+edge)+ghost*.048+pow(sat(R.y),24.)*.039+dirt.b*.073+dirt.r*dewPower*.093);
     // Menisci and broken sebaceous deposits. The micro-normal is derived
     // from the ridge field itself, and the glint moves when the bar moves.
     if(oily>.00001){
       vec2 stp=vec2(.00124,0.);
       float high=noise(co*629.+vec2(7.49,13.37));
       float grains=.52*noise(co*338.)+.48*high;
       float clear=noise(co*56.+.17*grains);
       float lower=noise(co*15.4+clear*.36);
       float grease=peak((co.x-.38+sin(co.y*3.)*.3)*3.7);
       vec2 tilt=vec2(ridge(co+stp,.18).r-ridge(co-stp,.18).r,ridge(co+stp.yx,.18).r-ridge(co-stp.yx,.18).r);
       float edgeLight=sat(length(tilt)*1.11);
       vec3 oilyN=normalize(nn+vec3(tilt,.0)*.48+.17*vec3(grains-.5,high-.5,.0));
       vec3 rayR=reflect(dir,oilyN);
       float streak=lightBar(pos,rayR,.17)+.74*pow(sat(dot(rayR,normalize(vec3(-1.,1.6,-.65)-pos))),17.);
       float pressure=smoothstep(.25,.65,.36*grains+.38*lower+.26*clear);
       float residue=oily*(.15+.93*pressure)*(.66+.68*grains);
       float sheen=sat(.41+dot(oilyN,normalize(lamp-pos)));
       vec3 lipid=mix(vec3(.073,.117,.145),vec3(.37,.293,.176),sat(.2+.51*grease+dot(-dir,oilyN)*.26));
       vec3 oil=lipid*(.42+.31*grains+.24*sheen)+vec3(.43,.59,.64)*(streak*.76+.31*edgeLight+.28*grease);
       oil+=vec3(.157,.195,.215)*pow(high,5.)*(.96+edgeLight);
       color=mix(color,oil,sat(residue));
       color+=vec3(.29,.32,.34)*pow(grains,8.)*oily;
     }
     color+=vec3(.12,.15,.15)*haze*(edge+cloud)*.35;
     float wear=peak((chart.y+.808)*8.5)*peak((chart.x-.58)*7.);
     color+=vec3(.24,.22,.18)*wear*(.051+texture2D(dew,filmUV*11.).g*.44);
     float run=texture2D(dew,filmUV*vec2(9.,.72)).r;
     color+=vec3(.06,.086,.09)*run*(.25+tide+abs(chart.y)*.41);
     color+=vec3(.009,.014,.014)*abs(pulseRing)*sat(bar+edge);
     float beadPeak=pow(sat(dirt.r),3.);
     float led=.3+.7*sat(dot(normalize(lamp-pos),nn));
     color+=vec3(.74,.891,.99)*led*beadPeak*nearWet*dewPower;
     color+=vec3(.052,.071,.074)*impulse+.079*echo*peak(D*18.)*(.17+haze);
     color+=vec3(.19,.154,.082)*paint.g*(.44+drawFog);
     color+=nearWet*bead.a*vec3(.45,.65,.77)*(.041+pow(sat(dot(nn,normalize(lamp-pos)+normalize(eye-pos))*.64),19.)*.68);
     color*=1.-bead.a*.13*nearWet;
     if(spill>.001){
       float line=.96-1.91*spill+.009*sin(19.*chart.x+time*3.)+.012*cos(8.*chart.x-time*1.1);
       float capillary=texture2D(dew,dUV*vec2(3.,1.)).r;
       line+=.0043*capillary+.0016*noise(chart*413.);
       float dry=smoothstep(line-.003,line+.002,chart.y);
       color=mix(color,color*vec3(1.18,1.05,.96)+vec3(.031,.015,.003),dry);
       color*=1.-.291*peak((chart.y-line+.005)*185.);
       color+=vec3(.29,.41,.44)*peak((chart.y-line)*444.)*(.14+.46*capillary+.47*bar+.32*noise(chart*243.));
     }

    }
    if(spectral>.5)color=instrument(color,surface,glass,step(length(surface.xz),.875)*step(abs(surface.y),.96),z);
    color*=1.+afterlight*vec3(.16,-.12,-.22);
    if(grade>.5){
      color*=1.-.38*dot(frame,frame);
      color=film(color*1.16);
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`})))
 }
 draw(scene,camera,params){
 const r=this.renderer,u=this.u,s=u.size.value;r.getDrawingBufferSize(s)
 // Fixed-size overscan, not a new render target on each focal change.
 // Keep the same texel pitch in the central frame, including on mobile.
 const max=r.capabilities.maxTextureSize,ratio=params.small?.036:.069
 const width=Math.min(max,s.x+2*Math.ceil(s.x*ratio)),height=Math.min(max,s.y+2*Math.ceil(s.y*ratio))
 if(width!==this.target.width||height!==this.target.height)this.target.setSize(width,height)
 const scale=u.imageScale.value.set(s.x/width,s.y/height)
 const projection=camera.projectionMatrix
 u.gateShift.value=-projection.elements[9]*.5
 projection.elements[0]*=scale.x;projection.elements[5]*=scale.y
 projection.elements[8]*=scale.x;projection.elements[9]*=scale.y
 camera.projectionMatrixInverse.copy(projection).invert()
 r.setRenderTarget(this.target);r.render(scene,camera);r.setRenderTarget(null)
 camera.updateProjectionMatrix()
 u.axes.value.setFromMatrix4(camera.matrixWorld);u.eye.value.copy(camera.position);setU(u,{near:camera.near,far:camera.far,tanF:Math.tan(camera.fov*Math.PI/360),...params})
 r.render(this.screen,this.cam)
 }
}
