import * as T from 'three';
import {v,put,unit,clamp,PI,gate,floorY} from './base.js';
import {common} from './light.js';
import {surfaceField,surfaceVertex,readBoundary} from './surface.js';
import {breaking} from './crests.js';
import {suspended} from './shafts.js';

export function reservoir(U){
  let count=0;
  // The pressure field holds the last eight touches. A spray already in
  // flight needs its full lifetime, even if another sweep fills the buffer.
  const releases=[];
  U.ejections=unit(releases);
  const records=Array.from({length:8},()=>({point:v(),strength:0,t:-Infinity}));
  function age(t){
    for(let i=releases.length-1;i>=0;i--){
      if(t-releases[i].t>=2.681||t<releases[i].t-.001)releases.splice(i,1);
    }
  }
  function strike(normal,power,t=U.pulseTime.value){
    const P=U.pulses.value,A=U.impulses.value;
    for(let j=7;j>0;j--){P[j].copy(P[j-1]);A[j]=A[j-1]}
    P[0].set(normal.x,normal.y,normal.z,t);
    A[0]=clamp(power,.008,.23);count=Math.min(count+1,8);U.pulseCount.value=count;
    if(power<.128||normal.y<-.896||U.pulseTime.value-t>2.681)return;
    age(U.pulseTime.value);
    // Neighbouring touches feed one release until the point has recoiled.
    if(breaking(normal,t)||releases.some(s=>Math.abs(s.t-t)<.337||s.point.dot(normal)>.9971&&Math.abs(s.t-t)<1.54))return;
    const site=records.find(r=>!releases.includes(r));
    if(site){
      site.t=t;site.point.copy(normal).normalize();site.strength=A[0];
      releases.push(site);
    }
  }
  function update(t){
    U.pulseTime.value=t;age(t);
    while(count>0&&t-U.pulses.value[count-1].w>11.3)count--;
    U.pulseCount.value=count;
  }
  return {strike,update,clear(){count=releases.length=0;U.pulseCount.value=0}};
}

// Allocate the first level before drawing. Build the smaller levels
// after the renderer has drawn the first image.
export function mipTarget(renderer,target){
 const texture=target.texture;
 texture.generateMipmaps=false;
 renderer.initRenderTarget(target);
 texture.generateMipmaps=true;
 return target;
}

// Project a dense mesh of refracted light rays onto a receiving plane.
// A folded patch contributes more than once thanks to additive blending.
export function photonMap(U,mobile,renderer){
 const N=mobile?176:314,S=mobile?512:1024;
 const target=new T.WebGLRenderTarget(S,S,{type:T.HalfFloatType,depthBuffer:false,format:T.RGBAFormat});
 target.texture.minFilter=T.LinearMipmapLinearFilter;
 mipTarget(renderer,target);
 const scene=new T.Scene(),camera=new T.Camera();
 const mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,
  depthTest:false,depthWrite:false,vertexShader:common+surfaceField+`
  varying vec2 emitter;
  varying float fall;
  void main(){
    vec2 st=position.xy*17.;
    vec3 o=vec3(st.x,-3.8,st.y);
    vec2 b=ball(o,sun);
    vec3 hit=o+(b.x+b.y)*sun;
    vec3 normal=normalize(hit);
    float t=time*.49;
    vec3 pp=vec3(st.x,hit.y,st.y);
    vec3 g=swell(pp*.83)+.55*swell(pp*1.32+1.3);
    vec2 e=vec2(.75*st.x+.66*st.y,-.66*st.x+.75*st.y);
    vec2 l=vec2(sin(4.04*st.x+.82*t+1.37*sin(st.y*3.53+t)),sin(3.84*st.y-1.05*t+1.1*sin(st.x*2.7-.6*t)));
    l+=vec2(.75,.66)*sin(dot(st,vec2(5.05,4.47))-.7*t+sin(e.x*1.11+.81*t));
    l+=vec2(-.68,.72)*sin(dot(st,vec2(-3.83,6.56))+.92*t+sin(e.y*2.-.6*t));
    l+=vec2(.15,.54)*cos(2.4*st.x+t*1.62+8.7*st.y);
    vec3 cap=waterNormal(normal,tideAt(normal));
    vec3 rn=normalize(mix(normal,cap,.167)+.29*g+.013*vec3(l.x,0.,l.y)+.38*ripple(normal));
    vec3 a=refract(-sun,normal,1./waterIndex);
    vec3 ray=refract(-sun,rn,1./waterIndex);
    vec2 shift=(ray.xz-a.xz)*mix(13.,25.,clamp(abs(hit.y+3.8)*.125,0.,1.));
    emitter=uv;
    fall=smoothstep(.2,2.,b.y);
    gl_Position=vec4(position.xy*2.+shift*(2./17.)*fall,0.,1.);
  }`,fragmentShader:`
    varying vec2 emitter;
    varying float fall;
    void main(){
      vec2 du=dFdx(emitter),dv=dFdy(emitter);
      float concentration=abs(du.x*dv.y-du.y*dv.x)*${S*S}.;
      gl_FragColor=vec4(mix(.43,min(concentration,5.1),fall),.0,.0,1.);
    }`});
 const g=put(scene,new T.PlaneGeometry(1,1,N,N),mat);g.frustumCulled=false;
 U.pool.value=target.texture;
 return {compile(renderer){renderer.compile(scene,camera)},render(renderer){
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(scene,camera);
 },dispose(){target.dispose()}};
}

export const environment=/*glsl*/`
uniform samplerCube room,garden;
vec3 fetchRoom(vec3 origin,vec3 d){
 // A local, box-corrected probe. Use the actual exit point, not just the
 // camera vector, for the rays that make a second trip through the surface.
 vec3 span=vec3(19.,15.095,23.);
 vec3 e=origin-vec3(0.,8.905,0.);
 vec3 at=(sign(d)*span-e)/(d+vec3(.000001));
 vec3 samplePoint=origin+d*min(at.x,min(at.z,at.y));
 vec3 c=textureCube(room,normalize(samplePoint)).rgb;
 return c*skylightTint()*mix(vec3(.013,.03,.087)+stars*vec3(.03,.055,.105),vec3(1.),day);
}
float fresnel(float ci,float ct,float eta){
 float a=(eta*ci-ct)/(eta*ci+ct+.00001);
 float b=(eta*ct-ci)/(eta*ct+ci+.00001);
 return 0.5*(a*a+b*b);
}
`;

export function horizon(U,scene){
 const m=new T.ShaderMaterial({uniforms:U,depthWrite:true,side:T.BackSide,
 vertexShader:surfaceVertex,
 fragmentShader:common+environment+`
 varying vec3 wp,wn;
 uniform float portGap;
 void main(){
   vec3 o=cameraPosition,d=normalize(wp-o);
   vec2 ab=ball(o,d);
   vec3 origin=o, ray=d;
   float start=max(0.,ab.x-ab.y),dist=length(o);
   origin=o+d*start;
   if(start>.00001){
     vec3 n=normalize(origin);
     ray=refract(d,n,1./mix(1.,waterIndex,smoothstep(0.,.66,dist-R)));
   }
   float outside=smoothstep(.01,.71,portGap);
   float path=mix(distance(wp,o),max(.0001,ball(origin,ray).x+ball(origin,ray).y),outside);
   vec3 exitPoint=mix(wp,origin+path*ray,outside);
   vec3 nx=normalize(exitPoint);
   vec3 rf=swell(exitPoint)*1.196+ripple(nx)*.64;
   vec3 normal=normalize(nx+rf+(normalize(wn)-normalize(wp))*mix(.81,.244,outside));
   float ci=abs(dot(ray,normal));
   float ct2=1.-sq(waterIndex)*(1.-ci*ci);
   float F=fresnel(ci,sqrt(max(.0,ct2)),waterIndex);
   F=mix(1.,F,smoothstep(-.008,.024,ct2));
   vec3 refl=reflect(ray,-normal);
   vec3 refra=waterIndex*ray+(sqrt(max(0.,ct2))-waterIndex*dot(ray,normal))*normal;
   vec3 outColor=fetchRoom(exitPoint,normalize(refra));
   vec3 witness=normalize(exitPoint+refl*max(3.,-2.*dot(refl,exitPoint)));
   vec3 probe=witness-.29*nx;
   // Parallax-correct the reflected ray against a shallow reef envelope.
   // Beyond the rim of Snell's window the ray remains in the water.
   float nearSurface=1.-smoothstep(5.93,6.08,dist);
   float aft=smoothstep(4.18,5.26,dist)*nearSurface;
   float surfacePath=max(.2,-2.*dot(refl,exitPoint));
   float schoolPlane=clamp((-1.63-exitPoint.y)/min(-.012,refl.y),.18,1.*surfacePath);
   vec3 wall=exitPoint+refl*schoolPlane;
   vec3 fix=mix(probe,wall-vec3(.0,.46,.0),smoothstep(.04,.36,-refl.y)*aft*.71);
   vec3 internal=textureCube(garden,normalize(fix)).rgb;
   float height=sat(.43+.51*mix(nx.y,normalize(origin).y,smoothstep(6.,9.,dist)*.66));
   float beam=pow(max(.0,dot(normalize(refra),sun)),14.);
   float ca=caustic(exitPoint);
   vec3 ambient=mix(vec3(.0009,.012,.032),vec3(.011,.185,.244),pow(height,1.58));
   ambient+=vec3(.002,.017,.046)*(.5+.5*sin(1.2*nx.x-1.67*nx.z));
   ambient+=vec3(.014,.038,.046)*ca*pow(height,4.);
   ambient+=beam*vec3(.28,.52,.47)*skylightTint();
   ambient*=mix(vec3(1.),vec3(2.21,.83,.58),amber);
   vec3 hue=mix(vec3(.009,.019,.057)+vec3(.014,.056,.111)*stars,vec3(1.),day);
   // In the shallow pocket a grazing ray can meet the surface more
   // than once. Shade the open part of that reflection with the length
   // of its second chord, the overhead light and moving caustics.
   float pocket=smoothstep(3.47,4.92,-origin.y)*aft*(1.-.86*reveal);
   if(pocket>.001){
     vec3 rebound=exitPoint+surfacePath*refl;
     float up=sat(.45+.096*rebound.y);
     vec3 pattern=noise3(rebound.xz*.228+time*vec2(.0047,-.0031));
     float crest=caustic(rebound);
     float shine=pow(sat(dot(sun,refl)),6.);
     float wash=smoothstep(.24,.756,.65*pattern.g+.33*pattern.b);
     float open=1.-smoothstep(.015,.097,length(internal-vec3(.018,.13,.227)));
     vec3 abyss=mix(vec3(.001,.009,.027),vec3(.009,.137,.189),up*up);
     abyss+=vec3(.001,.046,.091)*wash*(.14+.86*up);
     abyss+=vec3(.08,.177,.158)*shine*(.3+.41*wash+.19*crest);
     abyss+=vec3(.002,.015,.024)*crest*up;
     internal=mix(internal,mix(internal*.706,abyss,open),pocket);
   }
   internal=(internal+.18*ambient)*hue;
   float snell=smoothstep(.12,.61,F);
   float arc=peak(ct2*7.41);
   internal*=1.+aft*(.68+.41*arc);
   outColor+=aft*vec3(.003,.004,.006)*hue;
   outColor+=aft*outColor*(1.-smoothstep(.13,.5,lum(outColor)))*1.24;
   outColor+=aft*arc*vec3(.086,.117,.09)*hue;
   outColor+=aft*vec3(.026,.043,.052)*sat(nx.y+.2)*hue;
   outColor=outColor*(1.28+.41*exp(-path*.44));
   // The eye adapts to the panels of sky visible inside Snell's window.
   outColor*=mix(.033+.231*moon,1.,smoothstep(.0,.44,day))/(1.+.46*max(0.,lum(outColor)-.47));
   float mist=1.-exp(-.29*path);
   vec3 c=mix(outColor,internal,F)*exp(-vec3(.32,.153,.125)*path);
   c+=ambient*hue*mist*(1.-.42*F)*(1.-.39*snell*aft);
   c+=vec3(.001,.004,.014)*(1.-F)*(.5+height)*hue;
   // A view out through the water loses contrast at the interface.
   // Only transmitted light sees the gallery. Preserve internal reflection.
   vec3 veil=(vec3(.031,.117,.182)+.97*ambient)*hue;
   vec3 gallery=mix(outColor,vec3(lum(outColor)),.48);
   vec3 filtered=mix(gallery,veil,.77);
   c=mix(c,filtered,immersed*(1.-F)*.88);
   c+=vec3(.001,.006,.011)*stars;
   c+=vec3(.015,.15,.19)*flash*ca;
   if(glow>.0001){
     // A broad, dim aureole behind the individual points of living light.
     float az=atan(nx.z,nx.x)-time*.009;
     float r=acos(clamp(nx.y,-1.,1.));
     vec2 coord=nx.xz*.64+.04*nx.y+rf.xz*.31;
     float n=noise3(coord+time*.0018).g;
     float thread=az-(r*4.85+.56*sin(4.91*r))+.51*sin(3.*az-2.*r)+.71*n;
     float lane=pow(.5+.5*cos(3.*thread),5.);
     float br=(.05+lane*.61+.114*n)*(.19+.81*max(.0,nx.y+.19));
     float crest=1.+2.2*peak((film-523.7-1.81*r)*.41);
     c+=glow*vec3(.014,.311,.482)*br*crest*(.17+n+.66*n*n);
   }
   gl_FragColor=vec4(mix(c,vec3(lum(c)),uMono)*(1.-.962*reveal),distance(o,wp));
 }`});
 const shell=put(scene,new T.SphereGeometry(6,U.low.value?304:512,U.low.value?176:304),m,'Far meniscus');// Resolve the distant water after opaque animals and rock so that
 // early depth testing can reject hidden reflections.
 shell.renderOrder=10;shell.frustumCulled=false;
 return shell;
}

export const screenVertex=`varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function quad(uniforms,fragment){
 const scene=new T.Scene(),cam=new T.Camera();
 const mat=new T.ShaderMaterial({uniforms,vertexShader:screenVertex,fragmentShader:fragment,depthTest:false,depthWrite:false});
 put(scene,new T.PlaneGeometry(2,2),mat).frustumCulled=false;
 const draw=(r,dest)=>{r.setRenderTarget(dest);r.render(scene,cam)};
 draw.compile=r=>r.compile(scene,cam);
 return draw;
}
export function waterLens(U){
 return quad(U,common+environment+readBoundary+`
 varying vec2 tc;
 uniform mat4 invP,wCam;
 uniform sampler2D frame,dryFrame,entryMap;
 uniform float portGap;
 uniform float splitEye;
 uniform vec2 eyeSize;
 uniform float shotFocus,aperture,low;
 vec3 look(vec2 uv){
   vec4 e=invP*vec4(uv*2.-1.,1.,1.);
   return normalize(mat3(wCam)*e.xyz);
 }
`+suspended+`
 void main(){
   vec3 o=wCam[3].xyz;
   vec3 ray=look(tc);
   vec2 hit=ball(o,ray);
   vec4 raw=texture2D(frame,tc);
   float start=max(.0,hit.x-hit.y),end=hit.x+hit.y;
   float h=portGap;
   vec4 water=h<-.169?vec4(.0):texture2D(entryMap,tc);
   float coverage=waterFootprint(water);
   bool front=water.a>.021;
   if(uMono>.5){gl_FragColor=raw;return;}
   // The direct underwater view has no front interface. Retain the
   // light column and the far surface already rendered into frame.
   if(h<-.169&&splitEye<.5){
     float clearRay=smoothstep(-.52,-.08,raw.a-end);
     raw.rgb+=volume(o,ray,clamp(raw.a,0.,max(0.,end)))*(1.-.924*reveal)*mix(.094,.66,clearRay);
     gl_FragColor=raw;return;
   }
   // Reflected light and fine ripples use derivatives shared by a 2 by 2
   // pixel quad. A dry neighbour must still supply its slope at a moving
   // edge. Skip only quads that miss the water on all four rays.
   bool uncovered=h>.057&&!front;
   if(uncovered){
      ivec2 a=ivec2(gl_FragCoord.xy)&ivec2(-2);
      ivec2 b=min(a+1,textureSize(entryMap,0)-1);
      float d=max(texelFetch(entryMap,a,0).a,texelFetch(entryMap,b,0).a);
      d=max(d,texelFetch(entryMap,ivec2(b.x,a.y),0).a);
      d=max(d,texelFetch(entryMap,ivec2(a.x,b.y),0).a);
      if(d<=.021){gl_FragColor=raw;return;}
   }
   float nearT=max(.0,hit.x+(.52-water.a)/.066);
   start=front&&h>0.?nearT:.0;
   uncovered=uncovered||raw.a<start-.042;
   vec3 entry=o+start*ray,n=normalize(entry+.00001);
   float edge=front?sat(-dot(ray,n)):sat(hit.y/R);
   if(h>.0&&front)end=max(end,start+2.*edge*length(entry));
   // A real split view samples a finite entrance pupil. Estimate its intersection
   // with the local tangent plane, then bend it by the propagating wave.
   vec2 uvLens=(tc-.5)*vec2(eyeSize.x/eyeSize.y,1.);
   vec3 centre=normalize(o+vec3(.0001));
   float crossing=1.-smoothstep(.072,.143,abs(h));
   float motion=0.;
   vec2 slope=vec2(.126,.808);
   if(crossing>.0){
     vec3 surface=normalize(centre*R+.132*(wCam[0].xyz*uvLens.x+wCam[1].xyz*uvLens.y));
     vec3 refNormal=surface+ripple(surface)+swell(surface*R)*1.61;
     slope+=vec2(dot(refNormal,wCam[0].xyz),dot(refNormal,wCam[1].xyz))*.81;
     motion=.0069*sin(uvLens.x*5.7+time*2.72)+.0034*cos(11.37*uvLens.y+9.47*uvLens.x-time*2.1);
     motion+=.016*dot(refNormal-centre,wCam[1].xyz);
   }
   float port=h+crossing*(.096*dot(slope,uvLens)+motion);
   float ext=smoothstep(-.005,.004,port);
   vec3 waveN=front?normalize(2.*water.rgb-1.):n;
   vec3 lift=(waveN-n)*smoothstep(.003,.123,h);
   vec3 def=1.27*swell(entry)+.67*ripple(n)+lift;
   float crest=smoothstep(.56,.96,n.y)*ext;
   def+=swell(2.6*entry+.21)*crest*1.74;
   // Short capillary waves ride over the longer displacement. Their
   // changing slopes split a single skylight reflection into small facets.
   float grazing=smoothstep(.098,.52,h)*(1.-smoothstep(.076,.81,edge));
   vec3 skitter=vec3(.0);
   if(grazing+crest>.013){
      vec3 ferry=entry+vec3(.152,-.087,.091)*sin(time*.79+dot(entry,vec3(.73,1.31,-.86)));
      float q=dot(ferry,vec3(4.24,11.58,-1.32))+time*2.85;
      float t=dot(ferry,vec3(15.61,-5.26,6.77))-time*3.73;
      float m=dot(ferry,vec3(-5.48,3.12,12.33))+time*2.45;
      skitter=vec3(.021,.058,-.006)*cos(q+.53*sin(t))
              +vec3(.052,-.016,.021)*sin(t+.37*cos(m))
              +vec3(-.022,.012,.049)*cos(m+.42*sin(q));
      skitter+=swell(ferry*3.13-time*.13)*1.56;
      skitter-=n*dot(n,skitter);
      def+=skitter*(grazing+.336*crest);
   }
   vec3 normal=normalize(n+def);
   float ndot=max(.0,-dot(ray,normal));
   vec3 inner=refract(ray,normal,1./waterIndex);
   float ct=sqrt(max(0.,1.-(1.-ndot*ndot)/sq(waterIndex)));
   float F=fresnel(ndot,ct,1./waterIndex);
   vec3 bend=def-lift*(.73*smoothstep(.03,.844,edge)+.094)-skitter*.613*grazing;
   vec2 warp=vec2(dot(bend,wCam[0].xyz),dot(bend,wCam[1].xyz));
   vec2 shape=vec2(eyeSize.y/eyeSize.x,1.);
   float s=smoothstep(.0,.41,edge)*ext;
   warp*=shape*min(.46,3.3/(start+.1))*(.28+.52*(1.-edge))*s;
   float meniscus=peak(port/.0088);
   float lip=peak((port+.001)/.0024);
   vec2 axial=normalize(slope+vec2(.0,.0001))*shape;
   // On some WebGL backends tanh is lowered to a quotient of
   // exponentials. Metres away from the interface that can become
   // infinity over infinity, even when the envelope has faded to zero.
   vec2 streak=axial*(.081*meniscus-.061*lip)*tanh(clamp(port*430.,-9.,9.))
      +.021*meniscus*shape*vec2(sin(tc.x*16.+time),cos(tc.x*11.3-time));
   float power=peak(h/.068);
   vec2 focusUV=(tc-.5)*(1.-.183*power*ext)+.5;
   vec2 site=focusUV+warp+streak;
   if(edge<.67&&h>.146&&texture2D(entryMap,clamp(site,.001,.999)).a<.021)
     site=focusUV-.611*warp;
   vec4 c=texture2D(frame,clamp(site,.001,.999));
   float doubleImage=accent*smoothstep(.07,.48,h);
   if(doubleImage>.001){
     // A second image blooms as the long flank of the wave traverses the fish.
     vec2 u=tc+warp;
     float phase=1.-abs(1.-2.*clamp((film-2.6)/3.31,.0,1.));
     float shift=.248*phase+.014*accent*sin(u.y*8.);
     vec2 echo=vec2(.5+(u.x-.5)*(.99-.23*accent)-shift*shape.x,u.y);
     vec3 img=texture2D(frame,echo).rgb;
     c.rgb=mix(c.rgb,img,.34*doubleImage)+.29*doubleImage*max(img,c.rgb);
   }
   vec3 r=reflect(ray,normal);
   vec3 reflected=fetchRoom(entry,r)*(1.-.962*reveal);
   float key=pow(sat(dot(r,sun)),512.);
   vec3 spec=vec3(1.0,.79,.52)*skylightTint()*(key*8.+pow(sat(dot(r,sun)),79.)*.33)*(day+.142*moon);
   float l=min(max(.0,c.a-start),end-start);
   vec3 haze=volume(entry,mix(ray,inner,ext),l);
   // Keep the beams visible against open water. The depth of the
   // first fish or rock cuts them off before they can wash it out.
   float openWater=smoothstep(-.52,-.08,c.a-end);
   float beams=mix(.094,.66,openWater);
   c.rgb+=haze*(1.-.924*reveal)*mix(1.,beams,immersed);
   float plen=caustic(entry+def*.32);
   c.rgb+=vec3(.065,.35,.385)*day*crest*crest*(.09+max(.0,plen-.69)*.24);
   float weight=clamp(F*(1.+.21*(1.-edge)),.0,1.)*ext;
   c.rgb=mix(c.rgb,reflected,weight)+ext*spec;
   // Glancing light crosses a short chord through a crest and catches
   // the next fold. Broken highlights depend on the actual local slope.
   if(grazing>.017){
      vec3 glance=reflect(ray,normalize(normal-.651*skitter));
      vec3 lower=fetchRoom(entry,glance);
      float rim=peak((ndot-.238)*8.42)*smoothstep(.12,.674,fwidth(ndot)*3.+length(skitter)*3.47);
      float pinch=peak((ndot-.088)*18.4)*smoothstep(.0,.71,normal.y+.414);
      float wet=smoothstep(.048,.216,length(lift));
      float glint=.32*rim+.25*pinch;
      vec3 scatter=vec3(.044,.260,.333)*(.471+.66*wet)*(.331+.53*plen);
      c.rgb+=grazing*(glint*(scatter+lower*.76+vec3(.11,.116,.117))+scatter*.112*wet)*(.31*moon+day)*(1.-reveal);
   }
   // Thin band of low roughness folds just inside the grazing ray.
   c.rgb+=vec3(.028,.068,.072)*weight*(.2+.8*day)*max(0.,1.+normal.y)*(1.-.94*reveal);
   if(crossing>.0){
     vec3 folds=texture2D(frame,clamp(focusUV-.83*streak,.001,.999)).rgb;
     vec3 edgeLight=textureCube(garden,normalize(reflect(ray,normal)+vec3(.0,-.29,.0))).rgb;
     c.rgb*=mix(vec3(.98,1.03,1.11),vec3(1.095,.99,.927),ext)*power+(1.-power);
     c.rgb=mix(c.rgb,mix(folds,edgeLight*day,.57),meniscus*.78);
     c.rgb+=vec3(.173,.272,.292)*peak((port-.0036)/.00061)*(.24+.74*sat(.38+swell(entry).x*33.+motion*42.))*day;
     c.rgb*=1.-.42*lip;
   }
   if(splitEye>.5){
     // Sweep the horizon through the finite aperture. The signed clearance
     // at each ray's closest approach determines which portion sees air.
     // Match the changing slope and the disturbance at the port.
     float up=dot(centre,ray);
     float miss=(R+h)*sqrt(max(0.,1.-sq(min(0.,up))))-R;
     float split=1.-smoothstep(.054,.068,abs(h));
     float lift=.011+.020*smoothstep(-.04,.205,up)+clamp((port-h)*.36,-.0035,.015);
     float arc=miss+lift;
     float width=.008+.016*smoothstep(.068,.382,up);
     float cut=smoothstep(-width,width-.003,arc);
     vec4 dry=texture2D(dryFrame,tc);
     float w=cut*split;
     vec3 light=mix(sqrt(max(c.rgb,vec3(0.))),sqrt(max(dry.rgb,vec3(0.))),w);
     c=vec4(light*light,mix(c.a,dry.a,w));
   }
   if(!front&&h>.008)c=mix(c,raw,smoothstep(.008,.057,h));
   if(coverage<.99&&h>.083){
     // The displaced surface can cover a fraction of this ray. Its
     // projected normal leads to air just beyond the moving edge.
     vec2 normal2=vec2(dot(waveN,wCam[0].xyz),dot(waveN,wCam[1].xyz));
     vec2 outward=normal2*inversesqrt(max(1.e-6,dot(normal2,normal2)));
     vec4 roomSample=texture2D(frame,tc+outward*1.19/eyeSize);
     c.rgb=mix(roomSample.rgb,c.rgb,coverage);
     if(coverage<.49)c.a=roomSample.a;
   }
   gl_FragColor=uncovered?raw:c;
 }`);
}
