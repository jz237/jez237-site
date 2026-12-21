// Forward materials, in metres. Surface lighting is evaluated in linear
// space. Capture targets hold the same display encoding as the main pass.
export const vertex = /* glsl */ `
attribute vec4 aStyle;
varying vec4 vStyle;
varying vec3 vP, vN,vAnchor,vAxis;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 vP=p.xyz/p.w;
 vec3 dw=vec3(m[0].w,m[1].w,m[2].w);
 mat3 J=mat3(m)-outerProduct(vP,dw);
 vN=transpose(inverse(J))*normal;
 vAnchor=position;vAxis=normal;vStyle=aStyle;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;
export const common = /* glsl */ `
uniform vec4 uCut,uCut2;
uniform vec3 uSun,uBall;
uniform mat3 uBallInv;
uniform float uTime,uWorld,uQuality,uReach,uExposure,uDust,uDoor;
#ifdef WING
uniform vec4 uWing;
uniform mat4 uToCase;
#endif
uniform sampler2D uStrata,uGrit,uMirror;
uniform samplerCube uEnv,uLens;
uniform mat4 uMirrorVP,uShadowVP;
uniform highp sampler2DShadow uSunDepth;
uniform float uTexel,uHasShadow,uHasEnv,uHasMirror;
uniform vec4 uDrop[4];
uniform float uTrace;
uniform vec3 uSource;
const float PI=3.14159265;
const vec3 sunColor=vec3(1.,.806,.56);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
vec2 hash2(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);
}
vec3 display(vec3 col){
 col=max(col*uExposure,0.);
 // Soft roll-off on the alabaster, without clamping metal highlights.
 col=col*(1.885*col+.125)/(col*(1.87*col+.55)+.149);
 return pow(clamp(col,0.,1.),vec3(.465));
}
vec3 daylight(vec3 ray){
 float sky=smoothstep(-.21,.42,ray.y);
 vec3 base=mix(vec3(.54,.424,.298),vec3(.39,.63,.86),sky);
 float s=max(0.,dot(uSun,ray));
 return base*(.56+1.45*pow(max(0.,1.-abs(ray.y)),4.))+sunColor*(1.74*pow(s,8.)+22.*pow(s,320.));
}
float sunShadow(vec3 p,vec3 n){
 if(uHasShadow<.5)return 1.;
 vec4 q=uShadowVP*vec4(p+n*max(.006,min(.018,uTexel*26.)),1.);
 vec3 s=q.xyz/q.w*.5+.5;
 if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
 s.z-=.000068+uTexel*.18*(1.-sat(dot(n,uSun)));
 float sum=0.;
 vec2 d=vec2(.802,.597);
 float rad=uTexel*(uQuality>1.5?2.9:1.94);
 for(int i=0;i<8;i++){
  sum+=texture(uSunDepth,vec3(s.xy+d*rad*sqrt((float(i)+.5)/8.),s.z));
  d=mat2(-.737,.675,-.675,-.737)*d;
 }
 return sum*.125;
}
vec3 atmosphere(vec3 color,vec3 ray,float dist){
 vec3 air=mix(vec3(.271,.30,.341),vec3(.754,.57,.392),pow(sat(dot(ray,uSun)),4.));
 float f=1.-exp(-dist*uDust);
 return mix(color,air,f);
}
vec3 reflected(vec3 p,vec3 R,float rough){
 vec3 c=daylight(R)*(.12+.12*max(R.y,0.));
 if(uHasEnv>.5){
  vec3 e=textureLod(uEnv,R,rough*5.5).rgb;
  c=e*e*(.19+1.4*e*e*e)+c*.105;
 }
 // A family of bright clerestory panels reflected at grazing angles.
 float slit=1.-smoothstep(.36,.49,abs(fract((R.z+.01*p.z)/(abs(R.x)+.16)*3.)-.5));
 c+=vec3(.94,.851,.657)*.203*slit*smoothstep(.33,.47,R.y)*(1.-smoothstep(.7,.8,R.y));
 return c;
}
bool outside(vec3 p){return dot(uCut,vec4(p,1.))<-.0005||dot(uCut2,vec4(p,1.))<-.0005;}
vec2 ripples(vec2 p){
 vec2 g=vec2(0.);
 for(int j=0;j<4;j++){
  vec4 w=uDrop[j];
  float age=w.z;
  if(age<0.||age>8.)continue;
  vec2 off=p-w.xy;
  float r=length(off)+.0001,x=r-age*1.24;
  float a=exp(-age*.38)*smoothstep(0.,.033,age)*(1.-smoothstep(6.,8.,age));
  float train=exp(-sq((x+.112)/(.15+age*.084)))*sin(x*32.-age*3.8)
   +.51*exp(-sq((x+.43)/(.18+age*.092)))*sin(x*43.+.7);
  g+=off/r*(w.w*a*.082*train/(.82+r*.62));
 }
 return g;
}
`;
export const stone =
  /* glsl */ `
varying vec3 vP,vN,vAnchor,vAxis;
varying vec4 vStyle;
` +
  common +
  /* glsl */ `
uniform float uLod;
uniform float uLamp;
uniform vec3 uRake,uTarget;
uniform mat4 uRakingVP;
uniform highp sampler2DShadow uRakingDepth;
uniform highp sampler2DShadow uGnomon;
uniform mat4 uGnomonVP;
uniform highp sampler3D uField;
uniform vec3 uMapMin,uMapSize,uCell;
uniform float uBaked;
vec3 radiance(vec3 p,vec3 n){
 vec3 cell=uMapSize*uCell;
 vec3 coords=clamp((p+n*cell*.592-uMapMin)/uMapSize,0.,1.)*(1.-uCell)+.5*uCell;
 vec3 pos=texture(uField,vec3(coords.xy,coords.z*.5)).rgb;
 vec3 neg=texture(uField,vec3(coords.xy,coords.z*.5+.5)).rgb;
 vec3 weight=n*n;vec3 l=mix(neg,pos,step(vec3(0.),n));
 float energy=dot(weight,l*l)*1.497;
 float sky=dot(vec3(.17,.67,.16),pos*pos);
 vec3 hue=mix(vec3(1.06,.82,.624),vec3(.81,.952,1.09),smoothstep(.06,.56,sky));
 return hue*(.018+energy*.815);
}
vec3 relief(vec3 n,vec3 P,float height){
 vec3 dpdx=dFdx(P),dpdy=dFdy(P);
 vec3 a=cross(dpdy,n),b=cross(n,dpdx);
 float d=dot(dpdx,a);
 vec3 perturb=sign(d)*(dFdx(height)*a+dFdy(height)*b)/max(abs(d),1.e-11);
 return normalize(n-clamp(perturb,-.29,.29));
}
vec3 ambient(vec3 p,vec3 n){
 float top=.5+.5*n.y;
 float height=.58+.42*smoothstep(0.,7.5,p.y);
 vec3 cool=vec3(.32,.375,.422),warm=vec3(.38,.282,.19);
 float sky=.2+.52*top;
 float bounce=.52-.2*n.y;
 if(uWorld==0.){
  float inner=1.-smoothstep(4.8,13.6,length(p.xz*vec2(1.,.73)));
  sky*=.56+.67*inner+.18*abs(n.x);
  float glow=exp(-sq(length((p.xz-vec2(.48,-3.87))*vec2(.13,.15))));
  sky+=glow*(.46+.32*top);
  bounce+=.23*inner+.18*max(0.,n.x);
  float west=smoothstep(6.,11.5,p.y)*max(0.,-n.x);
  sky+=.74*west;
 }else if(uWorld==1.){
  sky*=.69+.76*exp(-sq(.13*p.x))+.12*cos(p.z*.61);
  bounce+=.23*(1.-smoothstep(0.,25.,p.z));
 }else if(uWorld==2.){
  sky*=1.02-.5*smoothstep(3.,10.,length(p.xz));
 }else if(uWorld==3.){sky*=1.03;bounce+=.04;cool=vec3(.14,.22,.275);warm=vec3(.274,.176,.105);}
 else sky*=1.17;
 vec3 base=height*(cool*sky+warm*bounce);
 if(uBaked>.5)return .037*base+radiance(p,n);
 return base*.55;
}
void main(){
 if(outside(vP))discard;
 #ifdef WING
 if(dot(vec4(vP,1.),uWing)<-.000012)discard;
 #endif
 vec3 v=vP-cameraPosition;
 float dist=max(length(v),.0001);
 v/=dist;
 vec3 N=normalize(vN);
 if(dot(N,v)>.001)N=-N;
 // A skin follows its lathe or panel, not the walls behind it.
 vec3 P=vAnchor;
 #ifdef WING
 P.x=abs(P.x)+.324;P.y+=.283;
 #endif
 vec3 an=abs(vAxis),T=an.x>an.z?vec3(0.,0.,1.):vec3(1.,0.,0.);
 vec2 uv=an.y>max(an.x,an.z)?P.xz:vec2(dot(P,T),P.y);
 float k=floor(vStyle.x+.5),seed=vStyle.y;
 float rock=k==1.||k==7.||k==10.||k==12.?1.:0.;
 // +32 is a silversmith's batch. Quietly retire details between
 // sixteen and a few screen samples, separately for every virtual eye.
 if(k>31.5){
  k-=32.;
  float d=dist/uLod;
  if(d>.59){
   float rank=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   if(smoothstep(.59,1.,d)>rank)discard;
  }
 }
 bool metal=k==21.||k==2.||k==3.||k==6.||k==11.||k==17.||k==18.;
 vec2 u=uv*(rock>.5?.273:.396)+vec2(.38,.61)*seed;
 vec3 stone=texture2D(uStrata,u).rgb;
 if(rock>.5&&an.x>.006&&an.z>.006){
  vec3 m=pow(an,vec3(4.));m/=dot(m,vec3(1.));
  vec2 off=vec2(.38,.61)*seed;
  stone=texture2D(uStrata,P.zy*.273+off).rgb*m.x+texture2D(uStrata,P.xy*.273+off).rgb*m.z+texture2D(uStrata,P.xz*.273+off).rgb*m.y;
 }
 vec3 grain=texture2D(uGrit,uv*2.3+seed*.26).rgb;
 float modulate=stone.b-.5,voids=sat((.73-grain.r)*1.8);
 float close=1.-smoothstep(.5,2.5,dist);
 vec3 micro=texture2D(uGrit,uv*14.+vec2(.31,.29)).rgb;
 float grit=(grain.g-.5)+(micro.b-.5)*close*.48;
 float h=(stone.r*.00135+grit*.00012-voids*.00047);
 vec3 albedo=vec3(.659,.558,.424);
 float r=.665,metallic=0.,spec=.035;
 vec3 emission=vec3(0.);
 if(k==5.)albedo=vec3(.858,.79,.652);
 if(k==0.||k==5.){
  albedo*=.935+(stone.r-.5)*.382+modulate*.17+.094*grit-.4*voids+seed*.101;
  albedo+=vec3(.04,.017,-.02)*(stone.b-.5);
  r+=modulate*.23;
 }else if(rock>.5){
  vec3 base=k==10.?vec3(.131,.143,.143):k==12.?vec3(.017,.134,.14):k==7.?vec3(.016,.019,.02):vec3(.029,.039,.043);
  float veining=stone.g;
  float vein=pow(max(0.,(veining-.225)*1.4),1.57);
  albedo=base*(.81+veining*1.06+modulate*.91+grit*.28)+vec3(.43,.44,.398)*vein*(k==7.?.94:.69);
  h=(grit*.000026+veining*.000173);
  if(k==7.&&dist<3.1){
   vec2 layer=vec2(P.x+.728*P.z,P.y-.53*P.x);
   vec3 fineVein=texture2D(uStrata,layer*1.35+seed*.2).rgb;
   float chill=1.-smoothstep(.683,3.,dist);
   float seam=pow(sat((fineVein.g-.263)*1.72),2.18);
   float glint=smoothstep(.813,.976,grain.b+.226*(micro.b-.42));
   float w=(.1+veining*1.32)*chill;
   albedo+=w*(vec3(.21,.202,.179)*seam+vec3(.266,.201,.08)*glint+vec3(.012,.014,.019)*sat((fineVein.b-.39)*1.57));
   h+=w*(.000038*seam+.000023*glint);
  }
  r=k==10.?.59:k==7.?.247:.297;
  spec=k==10.?.032:.060;
 }else if(metal){
  metallic=1.;r=k==6.?.39:k==2.?.26:.19;
  albedo=k==6.?vec3(.412,.215,.079):k==2.?vec3(.782,.425,.127):vec3(1.,.65,.192);
  float patina=stone.b*grain.r;
  albedo*=.74+.28*patina+.14*grit;
  float line=(vStyle.w>0.&&k!=11.?vStyle.w:length(uv*vec2(.95,1.4)+vec2(seed*.31,.65)))*16104.;
  if(dist<.6){
   float h0=fract(uv.x*67.32+uv.y*24.31);
   float scratch=(1.-smoothstep(.013,.05,min(h0,1.-h0)))*smoothstep(.25,.76,grain.b+stone.b-.39);
   albedo*=1.-scratch*.154*close;
  }
  float turning=sin(line)*(1.-smoothstep(.4,3.,fwidth(line)));
  r+=.13*(.48-patina)+.026*turning+.083*grit;
  h=grit*.000021+stone.r*.000123+turning*.0000018;
  if(k==3.)emission=vec3(.169,.053,.004);
  if(k==11.){
   float tip=exp(-sq((vStyle.w-uTrace)*58.));
   emission=vec3(1.,.509,.099)*(.22+tip*3.81);
  }
 }else if(k==4.){albedo=vec3(.049,.039,.03);r=.83;h=0.;}
 else if(k==8.){albedo=vec3(.62,.49,.22);emission=vec3(3.69,2.53,1.35);h=0.;}
 else if(k==9.){
  albedo=vec3(.032,.186,.204);r=.147;spec=.24;h=0.;
  float mu=sat(dot(-v,N));
  vec3 through=reflected(vP,refract(v,N,.662),.073);
  emission=(.183+through*.936)*vec3(.067,.521,.548)*(.54+mu);
 }
 if(k==16.){
  // Fractured calcite has rough grains under the honed pale rind.
  float q=micro.b+.46*grit-.54;
  albedo=mix(vec3(.551,.438,.298),vec3(.94,.881,.784),sat(.74+q*1.72+modulate*.88));
  albedo*=1.-.49*voids-.093*sat((.51-grain.g)*8.);
  h=stone.r*.00096+grit*.00039-voids*.00081;
  r=.662+.252*grit;
 }
 if(k==17.){
  // Gold leaf set over a dark bole.  The pinholes thin out on a
  // burnished crest and gather in the recesses at either cut edge.
  float side=abs(vStyle.w),lip=smoothstep(.63,.955,side);
  vec2 au=vec2(P.x-.74*P.z,P.y+.184*P.x);
  vec3 foil=texture2D(uStrata,au*13.385+vec2(.44,.119)).rgb;
  float dents=texture2D(uGrit,au*.86+seed).r;
  float flake=smoothstep(.32,.67,foil.b+.26*grit);
  float pinhole=sat((.633-dents)*2.49)*(.312+.539*lip+.157*flake);
  albedo=mix(vec3(.785,.334,.076),vec3(.994,.751,.29),sat(.38+grit*1.15+.484*flake));
  albedo=mix(albedo,vec3(.14,.056,.013),pinhole);
  float inner=smoothstep(.02,.29,1.-side);
  float highlight=pow(sat((foil.g-.194)*1.5),2.);
  emission=vec3(.156,.052,.007)*(.494+.847*grit+.241*flake+.27*inner)*(1.-pinhole);
  emission+=vec3(.22,.145,.056)*highlight;
  r=.205+.12*grit+.05*lip+.13*pinhole;
  h=foil.b*.000123+grit*.000091-pinhole*.000173+highlight*.000067;
 }
 if(k==14.){
  float rim=smoothstep(.19,.95,vStyle.w+.14*grit);
  albedo=mix(vec3(.133,.074,.044),vec3(.566,.414,.263),rim);
  float fleck=pow(sat((grain.b-.413)*1.71),3.);
  albedo*=.844+grit*.57+fleck*.77+grain.g*.241;
  albedo+=vec3(.24,.204,.171)*pow(sat((stone.b-.398)*2.4),2.);
  h=grit*.000211+stone.r*.00134-voids*.00027;
  r=.434+grit*.193;
 }
 if(k==18.){
  // Lathe feed and burnishing. Suppress the high frequencies before
  // they alias; the wide, slightly irregular bands survive at arm's length.
  float phase=vStyle.w*11984.+.74*stone.b+.117*sin(vAnchor.y*637.);
  float y=vAnchor.y;
  float visibility=1.-smoothstep(.81,3.95,fwidth(phase));
  float ridges=visibility*sin(phase);
  float feed=sin(phase*.26)*(1.-smoothstep(.81,3.3,fwidth(phase*.26)));
  vec2 uv2=vec2(atan(vAnchor.x,vAnchor.z)*.065,y);
  vec3 swarf=texture2D(uGrit,uv2*vec2(1.19,9.38)).rgb;
  float pin=pow(sat((.685-swarf.r)*2.54),1.47);
  float temper=texture2D(uStrata,uv2*vec2(2.19,1.61)).r;
  float wear=1.-smoothstep(.0005,.0112,min(abs(y-.039),min(abs(y+.025),abs(y+.068))));
  albedo=vec3(.805,.493,.182)*(.792+.157*temper+.16*grit+.04*feed+.041*ridges);
  albedo=mix(albedo,vec3(.061,.129,.104),sat(pin*.55+wear*(.28+grit*.267)));
  h=stone.r*.000086+grit*.000029+feed*.0000139+ridges*.0000062;
  r=.242+grit*.091+.041*feed+.032*ridges+.18*wear+.074*pin;
 }
 if(k==19.){
  vec3 R=reflect(v,N),tr=refract(v,N,.668);
  vec3 env=reflected(vP,R,.02);
  float depth=pow(sat(-dot(v,N)),1.67);
  float flow=texture2D(uStrata,vAnchor.xy*14.76+tr.xy*.204).g;
  float glint=pow(sat(dot(R,normalize(vec3(-.47,.751,.574)))),164.);
  float fleck=smoothstep(.714,.833,micro.g+.37*grit);
  vec3 body=mix(vec3(.002,.021,.035),vec3(.019,.249,.299),depth*(.555+flow));
  body+=vec3(.72,.355,.071)*fleck*.46;
  vec3 col=body+.41*env+vec3(4.14,3.79,3.08)*glint;
  gl_FragColor=vec4(display(col),1.);return;
 }
 if(k==15.){
  // Refract into the same two nested cuts used by the mesh in mark().
  // Trace in die coordinates: there is no screen texture here that can
  // fall off the edge of the screen or feed back through a reflection.
  vec3 R=reflect(v,N),tr=refract(v,N,.75019);
  vec3 reflectedRoom=reflected(vP,R,.023);
  vec2 drift=mat2(.82364,.56712,-.56712,.82364)*tr.xz/max(.085,-tr.y);
  vec2 p=vStyle.yw;float h=vStyle.z;
  vec2 hit=p+drift*h;
  float y=0.;
  for(int i=0;i<6;i++){
   float a=dot(abs(hit),vec2(1.));
   y=min(0.,max(-1.76,max((a-19.6)*.598,(14.1-a)*.658)));
   if(a<14.1)y=-.424+.39*smoothstep(10.8,11.9,a)-.7*exp(-sq((a-11.51)*2.6));
   hit=mix(hit,p+drift*(h-y),.49);
  }
  float diamond=dot(abs(hit),vec2(1.));
  float black=1.-smoothstep(10.55,10.82,diamond);
  float groove=smoothstep(13.94,14.46,diamond)*(1.-smoothstep(18.51,19.47,diamond));
  float glint=exp(-sq((diamond-11.07)*2.13))+exp(-sq((diamond-19.2)*2.52));
  vec3 warm=mix(vec3(.286,.134,.039),vec3(.008,.009,.009),black);
  warm*=1.-.751*groove;warm+=vec3(.665,.358,.061)*glint;
  float outOfCone=smoothstep(-.454,-.112,tr.y);
  vec3 light=mix(warm,vec3(.017,.04,.054),outOfCone);
  float rim=1.-sat(-dot(v,N)),F=.023+.976*pow(rim,4.67);
  float bottom=1.-smoothstep(.02,1.68,h);
  vec3 col=mix(light*vec3(.72,.884,.952),reflectedRoom*2.2,.108+.846*F);
  col+=vec3(.098,.164,.191)*pow(rim,1.72)+vec3(.014,.049,.068)*bottom;
  col+=vec3(.92,.97,1.)*pow(sat(dot(R,normalize(vec3(-.42,.846,.213)))),163.)*4.7;
  col+=vec3(1.,.967,.897)*pow(sat(dot(R,normalize(vec3(.49,.53,.75)))),327.)*1.32;
  col+=vec3(.78,.882,.968)*(.52*pow(1.-abs(R.y-.117)*.778,41.));
  gl_FragColor=vec4(display(col),1.);return;
 }
 if(k==21.){
  // Concentric cutter marks are in the screw's frame, not the room's.
  float line=length(vStyle.yw)*41178.+.34*micro.g;
  float ring=sin(line)*(1.-smoothstep(.5,3.,fwidth(line)));
  float wear=smoothstep(.21,.773,micro.r-.44*grit);
  metallic=1.;albedo=vec3(.861,.484,.164)*(.719+.156*wear+.056*ring+.143*grit);
  h=ring*.00000287+grit*.0000187;
  r=.316+.104*grit+.044*ring;
 }
 if(k==22.){
  // Honey-coloured inclusions are separate geometry. These are the
  // smoky, split crystals between them, with internal cleavage bands.
  float band=dot(P,vec3(2761.,3538.,1361.))+.152*grain.b;
  float layers=sin(band)*(1.-smoothstep(.57,3.,fwidth(band)));
  float sh=pow(sat(.63+seed*.36),4.);
  vec3 reflectance=reflected(vP,reflect(v,N),.115);
  albedo=mix(vec3(.062,.118,.136),vec3(.419,.456,.41),sh)*(.96+.258*layers+.23*grit);
  emission=vec3(.027,.052,.071)*(.32+.631*sh)+reflectance*vec3(.2,.283,.35);
  h=grit*.0000034+layers*.000016;
  r=.183+.086*seed;spec=.158;
 }
 if(k==23.){
  // Growth bands and conchoidal drift inside the broken shell.
  float a=vStyle.y,x=vStyle.w;
  vec2 polar=vec2(cos(a),sin(a))*x;
  vec3 strata=texture2D(uStrata,.143*polar+vec2(.31,.46)).rgb;
  vec3 mineral=texture2D(uGrit,.49*polar).rgb;
  float rad=x+.039*(strata.b-.461)+.0026*sin(a*15.)+.0033*(mineral.g-.5);
  float rind=smoothstep(.82,.946,rad);
  float seam=exp(-sq((rad-.825)*87.))+.71*exp(-sq((rad-.762)*216.))
             +.45*exp(-sq((rad-.783)*144.))+.53*exp(-sq((rad-.957)*330.));
  float lines=sin(rad*169.+1.78*strata.b)*.31+.69*cos(rad*67.+1.2*sin(29.*rad));
  vec3 warm=mix(vec3(.038,.022,.019),vec3(.584,.415,.243),smoothstep(.48,.68,rad));
  vec3 interior=mix(warm,vec3(.103,.051,.029),rind);
  albedo=interior*(.74+.31*strata.b+.152*lines+.241*grit)+vec3(.497,.491,.387)*seam;
  albedo+=vec3(.078,.113,.113)*smoothstep(.58,.832,rad)*(.5+.5*sin(82.*rad+seed));
  h=.00027*strata.b+.000031*lines+.000083*seam+.000122*grit;
  r=.343+.083*grit;spec=.042;
 }
 if(k==20.){
  // Trace both dielectric interfaces. In air a ray through a spherical
  // drop meets the far surface at n - 2 dot(n,t) t in radius units.
  vec3 I=v,R=reflect(v,N),T=refract(I,N,.75019);
  vec3 n2=normalize(N-2.*dot(N,T)*T);
  vec3 ray=refract(T,-n2,1.333);
  float incidence=sat(dot(-I,N)),edge=1.-incidence;
  float F=.021+.95*pow(edge,4.61);
  float source=1.-smoothstep(.72,5.15,abs(vP.y));
  vec3 C=textureLod(uEnv,ray,.29).rgb;
  vec3 specular=textureLod(uEnv,R,.3).rgb;
  if(uWorld==0.&&source>0.){
   vec3 l=textureLod(uLens,ray,.22).rgb;
   vec3 shift=.0042*edge*N;
   l.r=textureLod(uLens,ray+shift,.24).r;
   l.b=textureLod(uLens,ray-shift,.24).b;
   C=mix(C,l,source);
   specular=mix(specular,textureLod(uLens,R,.34).rgb,source);
  }
  float inner=pow(sat(dot(n2,normalize(uSun+vec3(.53,-.146,.035)))),18.);
  float line=pow(1.-abs(dot(R,normalize(vec3(-.509,.195,.732)))),84.);
  vec3 Tbody=C*C*vec3(.69,.91,.945)+vec3(.004,.019,.022);
  vec3 c=mix(Tbody,specular*specular*1.59+vec3(.049,.074,.086),sat(.045+1.53*F));
  c+=vec3(.058,.104,.123)*pow(edge,2.31);
  c+=vec3(.835,.929,.965)*(.427*line+.131*inner);
  c+=vec3(2.5,2.2,1.69)*pow(sat(dot(R,normalize(vec3(-.47,.818,.49)))),70.);
  c+=sunColor*(pow(sat(dot(uSun,R)),205.)*11.+pow(sat(dot(ray,uSun)),97.)*.885);
  gl_FragColor=vec4(display(c),1.);return;
 }
 if(k==13.&&uWorld==3.){
  vec2 anchor=vAnchor.xz+vec2(12.32,0.);
  vec2 x=anchor-vec2(.48,-3.87);float d=length(x);
  float t=uTime-501.7,ring=exp(-sq((d-t*1.22+.125)/.415))*sin((d-1.32*t)*24.);
  vec2 wave=.051*ring*x/(.01+d)+(texture2D(uStrata,anchor*.224).rg-.5)*.022;
  vec3 n=normalize(N+vec3(wave.x,0.,wave.y));
  vec3 R=reflect(v,n);
  vec3 c=reflected(vP,R,.041);
  float f=pow(1.-sat(dot(-v,n)),3.);
  vec3 p=vec3(.013,.142,.17)+.071*vec3(.13,.42,.571)*sat(N.y);
  p+=vec3(.024,.085,.09)*abs(ring);
  gl_FragColor=vec4(display(mix(p,c,.37+.58*f)),1.);return;
 }
 if(k==13.){
  vec3 R=reflect(v,N);
  float f=pow(1.-sat(dot(-v,N)),3.);
  vec3 env=reflected(vP,R,.03),refr=reflected(vP,-normalize(refract(v,N,.741)),.065);
  vec3 caustic=vec3(1.,.96,.84)*pow(max(0.,dot(-N,normalize(uSun-v))),10.)*1.6;
  vec3 c=mix(refr*.72+vec3(.04,.1,.118),env*2.2,f*.86+.14)+caustic;
  c+=sunColor*(pow(sat(dot(uSun,R)),178.)*6.+pow(sat(dot(uSun,R)),8.)*.48);
  gl_FragColor=vec4(display(c),1.);return;
 }
 vec3 n=relief(N,vP,h*(1.-smoothstep(6.,28.,dist)));
 #ifdef WING
 // A single local light field for these split solids. The soft blue
 // clerestory changes continuously to a warm transom as the doors turn.
 vec3 cp=(uToCase*vec4(vP,1.)).xyz;
 vec3 I=mat3(uToCase)*v,cn=normalize(mat3(uToCase)*n);
 vec3 r0=reflect(I,cn);
 float face=sat(dot(cn,-I));
 float brass=metal?.92:.012;
 float upper=smoothstep(.016,.68,r0.y+.083);
 float skylight=(1.-smoothstep(.155,.42,abs(r0.y-.347)))*(.34+.66*smoothstep(.14,.35,abs(fract(r0.x*4.34)-.55)));
 float inside=1.-smoothstep(-.81,.218,cp.z);
 float glint=pow(sat(dot(r0,normalize(vec3(-.86,.683,-.11)))),94.);
 float soft=pow(sat(dot(r0,normalize(vec3(.71,.469,.32)))),22.);
 vec3 illum=mix(vec3(.227,.228,.228),vec3(.512,.464,.387),inside);
 vec3 env=mix(vec3(.025,.024,.023),vec3(.154,.196,.257),upper);
 env+=vec3(.971,.884,.721)*(.54*skylight+5.*glint+1.8*soft);
 env+=vec3(.645,.412,.233)*(.167+.6*inside)*(1.-smoothstep(.03,.071,abs(r0.y+.213)));
 vec3 fr=mix(vec3(.061),albedo,brass);
 fr+=(1.-fr)*pow(1.-face,5.);
 vec3 raw=albedo*illum*(metal?.741:1.09)+fr*env*(.789+.279*inside);
 float contact=(.69+.31*smoothstep(0.,.183,.921-abs(cp.x)))*(.72+.28*smoothstep(0.,.225,min(cp.y,2.68-cp.y)));
 gl_FragColor=vec4(display(raw*contact),1.);return;
 #endif
 vec3 R=reflect(v,n);
 float mu=sat(dot(n,-v)),ns=sat(dot(n,uSun));
 float occ=vStyle.z;
 float shade=ns>.0?sunShadow(vP,N):0.;
 vec3 indirect=ambient(vP,n);
 // Fine contact and bounce immediately above the water line.
 if(uWorld==0.){
  float nearPool=(1.-smoothstep(3.39,4.46,abs(vP.x)))*(1.-smoothstep(5.02,6.09,abs(vP.z)));
  float x=dot(vP,vec3(1.1,.39,-.57)),z=dot(vP,vec3(.45,.59,1.11));
  float wave=sin(x*9.+sin(z*8.+uTime*.6073745797)+uTime*.4921828491)+sin(z*7.5+sin(x*11.-uTime*.3665191429));
  indirect+=vec3(.079,.139,.146)*nearPool*(1.-smoothstep(.51,2.6,vP.y))*(1.-abs(n.y))*(.38+1.08*pow(1.-abs(wave)*.5,6.));
 }
 if(uWorld==1.){
  // The brass slit behind the cabinet projects a long rhomboid onto the nave.
  float z=36.96-vP.z;
  float line=(1.-smoothstep(.014,.047+z*.00086,abs(vP.x-(.032+.085*smoothstep(241.,271.,uTime))*z+.66)-.012*z))*smoothstep(.2,1.,z)*(1.-smoothstep(69.,87.,z));
  indirect+=sunColor*(line*2.46*sat(n.y)*uDoor);
 }
 if(uWorld==3.){
  float falloff=length(vP-uSource);
  indirect+=vec3(1.,.546,.21)*.138/(.072+falloff*falloff*3.7)*smoothstep(.001,.04,uTrace)*(1.-smoothstep(.96,.999,uTrace));
 }
 vec3 color=albedo*indirect*(metal?.44:1.);
 if(metal||rock>.5||r<.38){
  vec3 env=reflected(vP,R,r);
  if(uHasMirror>.5&&abs(vP.y)<.018&&n.y>.979){
   vec4 q=uMirrorVP*vec4(vP,1.);
   vec2 s=q.xy/q.w*.5+.5;
   vec3 m=textureLod(uMirror,s+n.xz*.055,2.3+r*3.).rgb;
   env=m*m*(.38+.93*m*m);
  }
  vec3 f=mix(vec3(spec),albedo,metallic);
  f+= (1.-f)*pow(1.-mu,5.);
  color+=env*f*(1.-r*.54)*(metal?1.14:.65);
 }
 if(k==17.){
  // Long bright clerestory and its pale floor return in the convex metal.
  float band=1.-smoothstep(.048,.168,abs(R.y+.19-.171*R.x));
  float lights=smoothstep(.046,.18,abs(fract(R.x*2.6+.08*R.z)-.5));
  float rim=1.-smoothstep(.015,.049,abs(R.y-.257));
  color+=albedo*(.608*lights*band+.245*band+.63*rim)*(.68+.55*grit);
 }
 vec3 hn=normalize(uSun-v);
 float ndh=sat(dot(hn,n)),alpha=max(.023,r*r);
 float lobe=sq(alpha)/(3.14159*sq(1.+(sq(alpha)-1.)*ndh*ndh));
 vec3 f0=mix(vec3(spec),albedo,metallic);
 float geometry=1./(4.*max(.073,mix(mu,1.,alpha*.5))*max(.076,mix(ns,1.,alpha*.5)));
 vec3 direct=albedo*(1.-metallic)*ns+f0*min(13.,lobe*geometry*ns);
 color+=direct*sunColor*shade*2.33;
 if(uLamp>.5){
  float d=length(vP-uTarget);
  if(d<1.14){
   vec3 L=uRake;
   vec3 q=(uRakingVP*vec4(vP+N*.0013,1.)).xyz*.5+.5;
   float vis=0.;
   for(int j=-1;j<=1;++j)for(int i=-1;i<=1;++i)vis+=texture(uRakingDepth,q+vec3(float(i)*.00045,float(j)*.00045,-.00032));
   float incidence=sat(dot(n,L)),m=sat(dot(normalize(L-v),n));
   float lobe=sq(alpha)/(PI*sq(1.+(sq(alpha)-1.)*m*m));
   vec3 glint=f0*min(7.,lobe/(4.*max(mu,.07)*max(incidence,.06)));
   float light=2.84*(1.-smoothstep(.41,1.14,d));
   color+=vec3(1.,.902,.734)*(light*vis/9.)*incidence*(glint+albedo*mix(1.,.25,metallic));
  }
 }
 float bd=length(vP-uBall);
 occ*=1.-.62*(1.-smoothstep(.069,.299,bd));
 if(uWorld==2.&&vP.y<1.04){
  vec3 q=(uGnomonVP*vec4(vP,1.)).xyz*.5+.5;
  if(all(lessThan(abs(q.xy-.5),vec2(.5)))){
   float a=0.;
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)a+=texture(uGnomon,q+vec3(float(i),float(j),0.)*.00069);
   float window=1.-smoothstep(5.03,6.18,length(vP.xz));
   color=(color+albedo*window*.69)*(.092+.908*a/9.);
  }
 }
 color*=occ;
 color+=emission;
 gl_FragColor=vec4(display(atmosphere(color,v,dist)),1.);
}
`;
// Height and slope share the same radial packets. Height is evaluated
// on real triangles; the higher-frequency normal is evaluated per pixel.
export const waterVertex = /* glsl */ `
uniform vec4 uDrop[4];
varying vec3 vP,vN;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 float delta=0.;
 for(int i=0;i<4;i++){
  vec4 w=uDrop[i];float age=w.z;
  if(age<0.||age>8.)continue;
  float r=length(p.xz-w.xy)+.0001,x=r-1.24*age;
  float a=exp(-age*.38)*smoothstep(0.,.033,age)*(1.-smoothstep(6.,8.,age));
  float m=(x+.112)/(.15+age*.084),n=(x+.43)/(.18+age*.092);
  delta+=w.w*a*.082*(exp(-m*m)*cos(x*32.-age*3.8)/32.
    +.51*exp(-n*n)*cos(x*43.+.7)/43.)/(.82+r*.62);
 }
 vec2 edge=vec2(3.352,5.064)-abs(p.xz);
 p.y+=delta+.0027*exp(-max(0.,min(edge.x,edge.y))*92.);
 vP=p;vN=vec3(0.,1.,0.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;
export const water =
  /* glsl */ `
varying vec3 vP,vN;
` +
  common +
  /* glsl */ `
void main(){
 if(outside(vP))discard;
 vec3 v=vP-cameraPosition;float d=length(v);v/=d;
 vec2 p=vP.xz;
 vec3 map=texture2D(uStrata,p*.141+vec2(4.,-7.)*(uTime/600.)).rgb;
 vec2 g=ripples(p);
 vec2 edge=vec2(3.352,5.064)-abs(p);
 vec2 rim=sign(p)*exp(-max(vec2(0.),edge)*141.);
 g+=rim*.21;
 g+=(map.rg-vec2(.54,.24))*.026+
    .00163*vec2(sin(p.x*14.+uTime*1.4032447186+cos(p.y*9.)),cos(p.y*17.+uTime*.5235987756+sin(p.x*16.)));
 vec3 N=normalize(vec3(g.x,1.,g.y));
 vec3 R=reflect(v,N);
 float f=.072+.91*pow(1.-sat(dot(-v,N)),3.4);
 vec3 env=reflected(vP,R,.03);
 vec4 q=uMirrorVP*vec4(vP,1.);
 vec2 uv=q.xy/q.w*.5+.5;
 vec2 off=g*min(.59,.26+1./(d+.01));
 vec3 mirrored=texture2D(uMirror,clamp(uv+off,vec2(.002),vec2(.998))).rgb;
 float shadow=sunShadow(vP,N);
 // Refract through the moving surface, then intersect the same four
 // submerged treads and wall returns as in the model. The near and far
 // lips separate as a visitor lowers the eye.
 vec3 down=refract(v,N,.7502);
 float travel=(-.545-vP.y)/min(-.018,down.y);
 vec2 limits=(sign(down.xz)*vec2(3.362,5.075)-p)/(down.xz+vec2(.000001));
 float toSide=min(limits.x,limits.y);
 bool wall=toSide>0.&&toSide<travel;
 if(wall)travel=toSide;
 vec3 mineral=vec3(.013,.083,.092);
 if(wall)mineral=vec3(.022,.046,.058);
 float cut=0.;
 for(int j=0;j<4;j++){
  float top=-.144-.086*float(j),z=-4.974+float(j)*.175;
  vec3 c=vec3(0.,top-.054,z),r=vec3(1.37,.054,.182);
  vec3 a=(c-r-vP)/(down+vec3(1.e-6)),b=(c+r-vP)/(down+vec3(1.e-6));
  vec3 lo=min(a,b),hi=max(a,b);
  float near=max(lo.x,max(lo.y,lo.z)),far=min(hi.x,min(hi.y,hi.z));
  if(near>=0.&&near<travel&&far>=near){
   travel=near;wall=false;
   mineral=j==0?vec3(.42,.445,.39):vec3(.112,.181,.185);
   if(near!=lo.y)mineral*=.537;
   cut=1.;
  }
 }
 vec3 bed=vP+down*travel;
 vec2 floorUV=bed.xz;
 vec3 grit=texture2D(uStrata,floorUV*.317).rgb;
 vec2 seams=abs(fract(floorUV/vec2(1.694,1.281)+.5)-.5);
 float joint=1.-smoothstep(.001,.005,min(seams.x,seams.y));
 mineral*=.825+.361*grit.r+.279*grit.g;
 if(cut<.5&&!wall)mineral*=1.-.339*joint;
 float facet=sin(14.*floorUV.x+2.3*sin(6.*floorUV.y+uTime*.7749261879))+cos(12.*floorUV.y+2.8*sin(floorUV.x*4.-uTime*.4607669225));
 float vein=pow(1.-abs(facet)*.5,6.);
 float brine=sin(21.*floorUV.y+sin(floorUV.x*9.+uTime*.7330382858)*3.03)+cos(17.*floorUV.x+floorUV.y*3.1+sin(floorUV.y*8.-uTime*.858701992)*2.4);
 vein+=.47*pow(1.-abs(brine)*.5,9.);
 vec3 scatter=vec3(.01,.058,.073);
 vec3 transmission=exp(-travel*vec3(1.31,.572,.532));
 vec3 bottom=mix(scatter,mineral*(.307+shadow*1.46),transmission);
 bottom+=vec3(.035,.086,.082)*max(.04,shadow)*vein;
 // The brass body sinks, it does not float on the reflecting surface.
 // Intersect the refracted ray with the very same world-space sphere
 // and transform the hit normal back into its marked local frame.
 if(uBall.y<-.002&&abs(uBall.x)<3.52){
  vec3 ray=refract(v,N,.7502),d=vP-uBall;
  float b=dot(ray,d),h=b*b-dot(d,d)+.013225;
  bottom*=1.-.73*exp(-dot(floorUV-uBall.xz,floorUV-uBall.xz)*53.);
  if(h>0.&&b<0.){
   float t=-b-sqrt(h);
   if(t>=0.){
    vec3 normal=normalize(d+t*ray),q=uBallInv*normal;
    float l=abs(q.y),rings=1.-smoothstep(.016,.037,min(abs(l-.27),abs(l-.20)));
    vec3 brass=mix(vec3(.762,.419,.108),vec3(.024,.027,.022),rings);
    float az=atan(q.x,q.z),ax=abs(fract(az*(3./PI)+.5)-.5)*1.047;
    float r=length(vec2(q.y,ax));
    brass=mix(brass,vec3(.031,.061,.07),1.-smoothstep(.113,.167,r));
    brass=mix(brass,abs(az)<.43?vec3(.812,.834,.713):vec3(.04,.292,.321),1.-smoothstep(.056,.084,r));
    float glint=pow(sat(dot(normal,normalize(uSun-ray))),49.);
    vec3 col=brass*(.129+sat(dot(normal,uSun))*.986+max(.0,normal.y)*.195)+glint*sunColor*2.4;
    bottom=mix(col,vec3(.015,.107,.119),1.-exp(-t*.516));
   }
  }
 }
 vec3 mirrorColor=uHasMirror>.5?mirrored:display(env*1.4);
 vec3 refraction=display(bottom);
 float h=pow(sat(dot(uSun,R)),750.)*shadow;
 vec3 outColor=mix(refraction,mirrorColor,.21+.775*f)+vec3(.94,.8,.58)*h;
 outColor+=vec3(.045,.092,.103)*min(1.,length(g)*6.);
 outColor+=vec3(.22,.189,.136)*max(abs(rim.x),abs(rim.y));
 gl_FragColor=vec4(outColor,1.);
}
`;
// Rasterise a cropped screen rectangle rather than a projected plane.
// A per-vertex z clamp fails when some of the corners have negative w.
// Recover the signed aperture hit per pixel, then write the true plane
// depth. A marble surface in front still occludes the distal image.
export const portalVertex = /* glsl */ `
uniform vec4 uBox;
uniform mat3 uRay;
varying vec3 vRay;
varying vec2 vST;
void main(){
 vec2 uv=position.xy*uBox.zw+uBox.xy;
 vRay=uRay*vec3(uv,1.);
 vST=position.xy*.5+.5;
 gl_Position=vec4(uv,0.,1.);
}
`;
export const portalFrag = /* glsl */ `
uniform sampler2D uView;
uniform vec4 uClipA,uClipB,uSize,uStorage;
uniform float uPrepared;
uniform vec3 uEye;
varying vec3 vRay;
varying vec2 vST;
void main(){
 if(vRay.z>=-.0000002)discard;
 float dist=-max(.0000001,uEye.z)/vRay.z;
 vec2 p=uEye.xy+dist*vRay.xy;
 if(abs(p.x)>uSize.x||p.y<0.||p.y>uSize.y)discard;
 vec4 loc=vec4(p,0.,1.);
 if(dot(uClipA,loc)<-.0005||dot(uClipB,loc)<-.0005)discard;
 gl_FragDepth=clamp(uSize.z+uSize.w/dist,0.000012,1.);
 // A pooled target can be larger than this frame's image. The half-
 // texel guard is essential at glancing angles (stale pixels beyond UV).
 vec2 uv=clamp(vST*uStorage.xy,uStorage.zw,uStorage.xy-uStorage.zw);
 gl_FragColor=vec4(texture2D(uView,uv).rgb,uPrepared*.48);
}
`;
export const skyVertex = /* glsl */ `
varying vec3 dir;
void main(){
 dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position=p.xyww;
}
`;
export const skyFrag =
  /* glsl */ `
varying vec3 dir;
uniform sampler2D uCirrus;
` +
  common +
  /* glsl */ `
void main(){
 vec3 ray=normalize(dir);
 vec2 skyUv=vec2(.5+atan(ray.x,-ray.z)*.159154943,.5+asin(clamp(ray.y,-1.,1.))*.318309886);
 vec3 dome=texture2D(uCirrus,skyUv).rgb;
 if(uWorld==6.){
  vec3 blue=mix(vec3(.873,.79,.642),vec3(.319,.612,.762),smoothstep(.019,.82,ray.y));
  float cloud=smoothstep(.44,.93,dome.r)*.51;
  vec3 field=mix(blue,vec3(.966,.911,.777),cloud);
  float s=sat(dot(ray,uSun));
  gl_FragColor=vec4(field+vec3(.335,.231,.143)*pow(s,19.),1.);return;
 }
 if(uWorld==3.){
  vec3 c=clamp((dome-.434)*1.195+.449,0.,1.);
  c*=vec3(1.007,.991,.982);
  float s=sat(dot(ray,normalize(vec3(-.286,.165,-1.))));
  c+=vec3(.38,.192,.071)*pow(s,126.)+vec3(.16,.205,.29)*pow(s,1901.);
  gl_FragColor=vec4(c,1.);return;
 }
 vec3 col=daylight(ray);
 col*=.55+.64*(dome*dome);
 col+=max(dome-.65,0.)*mix(.7,2.,pow(1.-abs(ray.y),5.));
 gl_FragColor=vec4(display(col),1.);
}
`;
