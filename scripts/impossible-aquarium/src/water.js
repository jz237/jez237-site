import * as T from 'three';
import {v,put,unit,clamp,PI,gate,floorY} from './base.js';
import {common,lens,marine} from './light.js';

export function reservoir(U){
  let count=0;
  function strike(normal,power,t=U.pulseTime.value){
    const P=U.pulses.value,A=U.impulses.value;
    for(let j=7;j>0;j--){P[j].copy(P[j-1]);A[j]=A[j-1]}
    P[0].set(normal.x,normal.y,normal.z,t);
    A[0]=clamp(power,.008,.23);count=Math.min(count+1,8);U.pulseCount.value=count;
  }
  function update(t){
    U.pulseTime.value=t;
    while(count>0&&t-U.pulses.value[count-1].w>11.3)count--;
    U.pulseCount.value=count;
  }
  return {strike,update,clear(){count=0;U.pulseCount.value=0}};
}

// Project a dense mesh of refracted light rays onto a receiving plane.
// A folded patch contributes more than once thanks to additive blending.
export function photonMap(U,mobile){
 const N=mobile?176:314,S=mobile?512:1024;
 const target=new T.WebGLRenderTarget(S,S,{type:T.HalfFloatType,depthBuffer:false,format:T.RGBAFormat});
 const scene=new T.Scene(),camera=new T.Camera();
 const mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,
  depthTest:false,depthWrite:false,vertexShader:common+`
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
    vec3 rn=normalize(normal+.29*g+.013*vec3(l.x,0.,l.y)+.70*ripple(normal));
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
 return {render(renderer){
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(scene,camera);
 },dispose(){target.dispose()}};
}

const environment=/*glsl*/`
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
 vertexShader:`varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:common+environment+`
 varying vec3 wp;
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
   float path=max(.0001,ball(origin,ray).x+ball(origin,ray).y);
   vec3 exitPoint=origin+path*ray;
   vec3 nx=normalize(exitPoint);
   vec3 rf=swell(exitPoint)*1.4+ripple(nx);
   vec3 normal=normalize(nx+rf);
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
 const shell=put(scene,new T.SphereGeometry(6,192,128),m,'Far meniscus');shell.renderOrder=-5;shell.frustumCulled=false;
 return shell;
}

export const screenVertex=`varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function quad(uniforms,fragment){
 const scene=new T.Scene(),cam=new T.Camera();
 const mat=new T.ShaderMaterial({uniforms,vertexShader:screenVertex,fragmentShader:fragment,depthTest:false,depthWrite:false});
 put(scene,new T.PlaneGeometry(2,2),mat).frustumCulled=false;
 return (r,dest)=>{r.setRenderTarget(dest);r.render(scene,cam)};
}
export function waterLens(U){
 return quad(U,common+environment+`
 varying vec2 tc;
 uniform mat4 invP,wCam;
 uniform sampler2D frame,dryFrame;
 uniform float splitEye;
 uniform vec2 eyeSize;
 uniform float shotFocus,aperture,low;
 vec3 look(vec2 uv){
   vec4 e=invP*vec4(uv*2.-1.,1.,1.);
   return normalize(mat3(wCam)*e.xyz);
 }
 vec3 volume(vec3 start,vec3 direction,float l){
   // Integrate light through suspended matter. Project along the same
   // inclined sun direction used by the fish and stone surfaces.
   float sum=0.,c=0.;
   vec2 d=sunPlane(start+l*direction)-sunPlane(start);
   vec2 origin=sunPlane(start);
   float dice=.5+.42*(hash(gl_FragCoord.xy)-.5);
   int steps=(low>.5)?5:10;
   float count=float(steps);
   for(int j=0;j<10;++j){
     if(j>=steps)break;
     float u=(float(j)+dice)/count;
     vec2 q=origin+u*d;
     float m=smoothstep(-.3,1.8,4.4-abs(q.x-.55*q.y-.8));
     float n=noise3(q*vec2(.13,.055)+vec2(.007,.003)*time).g;
     n+=.14*sin(dot(q,vec2(6.51,2.38))+time*.5);
     float f=smoothstep(.38,.79,n);
     float w=sat(.5+(start.y+l*direction.y*u)*.105);
     sum+=m*f*f*(.22+1.25*w);
     c+=m*(.28+.72*w)*min(2.3,texture2D(pool,q/17.+.5).r);
   }
   float lobe=pow(max(.0,dot(sun,direction)),4.);
   return (1.58*sum+.046*c)/count*vec3(.29,.58,.61)*skylightTint()*(1.-exp(-l*.26))*(.36+.94*lobe)*(day+.129*moon);
 }
 void main(){
   vec3 o=wCam[3].xyz;
   vec3 ray=look(tc);
   vec2 hit=ball(o,ray);
   vec4 raw=texture2D(frame,tc);
   float start=max(.0,hit.x-hit.y),end=hit.x+hit.y;
   float h=length(o)-R;
   float through=hit.y*step(.0,end);
   if(through<=.001||raw.a<start-.044||uMono>.5){gl_FragColor=raw;return;}
   vec3 entry=o+start*ray,n=normalize(entry+.00001);
   float edge=hit.y/R;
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
   vec3 def=1.4*swell(entry)+ripple(n);
   float crest=smoothstep(.56,.96,n.y)*ext;
   def+=swell(2.6*entry+.21)*crest*1.74;
   vec3 normal=normalize(n+def);
   float ndot=max(.0,-dot(ray,normal));
   vec3 inner=refract(ray,normal,1./waterIndex);
   float ct=sqrt(max(0.,1.-(1.-ndot*ndot)/sq(waterIndex)));
   float F=fresnel(ndot,ct,1./waterIndex);
   vec2 warp=vec2(dot(def,wCam[0].xyz),dot(def,wCam[1].xyz));
   vec2 shape=vec2(eyeSize.y/eyeSize.x,1.);
   float s=smoothstep(.0,.41,edge)*ext;
   warp*=shape*min(.46,3.3/(start+.1))*(.28+.52*(1.-edge))*s;
   float meniscus=peak(port/.0088);
   float lip=peak((port+.001)/.0024);
   vec2 axial=normalize(slope+vec2(.0,.0001))*shape;
   vec2 streak=axial*(.081*meniscus-.061*lip)*tanh(port*430.)
      +.021*meniscus*shape*vec2(sin(tc.x*16.+time),cos(tc.x*11.3-time));
   float power=peak(h/.068);
   vec2 focusUV=(tc-.5)*(1.-.183*power*ext)+.5;
   vec4 c=texture2D(frame,clamp(focusUV+warp+streak,.001,.999));
   if(accent>.001){
     // A second image blooms as the long flank of the wave traverses the fish.
     vec2 u=tc+warp;
     float phase=1.-abs(1.-2.*clamp((film-2.6)/3.31,.0,1.));
     float shift=.248*phase+.014*accent*sin(u.y*8.);
     vec2 echo=vec2(.5+(u.x-.5)*(.99-.23*accent)-shift*shape.x,u.y);
     vec3 img=texture2D(frame,echo).rgb;
     c.rgb=mix(c.rgb,img,.34*accent)+.29*accent*max(img,c.rgb);
   }
   vec3 r=reflect(ray,normal);
   vec3 reflected=fetchRoom(entry,r)*(1.-.962*reveal);
   float key=pow(sat(dot(r,sun)),512.);
   vec3 spec=vec3(1.0,.79,.52)*skylightTint()*(key*8.+pow(sat(dot(r,sun)),79.)*.33)*(day+.142*moon);
   float l=min(max(.0,c.a-start),end-start);
   vec3 haze=volume(entry,mix(ray,inner,ext),l);
   c.rgb+=haze*(1.-.924*reveal);
   float plen=caustic(entry+def*.32);
   c.rgb+=vec3(.065,.35,.385)*day*crest*crest*(.09+max(.0,plen-.69)*.24);
   float weight=clamp(F*(1.+.5*(1.-edge)),.0,1.)*ext;
   c.rgb=mix(c.rgb,reflected,weight)+ext*spec;
   // Thin band of low roughness folds just inside the grazing ray.
   c.rgb+=vec3(.08,.16,.17)*weight*(.2+.8*day)*max(0.,1.+normal.y)*(1.-.94*reveal);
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
   gl_FragColor=c;
 }`);
}
