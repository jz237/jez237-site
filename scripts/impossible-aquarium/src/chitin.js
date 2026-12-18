// Two cuticles. The skunk cleaner has a strongly scattering white dorsal
// stripe, thin pigment along the shell and granular tissue underneath it.
// The much smaller glass animal lets us see its internal anatomy.
import {reflections} from './eyes.js';
// Estimate coverage of a cylindrical antenna on the sensor. Reconstruct
// the perpendicular to its projected centreline from either derivative,
// then integrate a soft pixel filter over the physical width.
export const hair=/*glsl*/`
 varying vec3 hairline;
 float filamentCover(){
   vec2 dx=dFdx(hairline.xy),dy=dFdy(hairline.xy);
   vec2 along=dot(dx,dx)>dot(dy,dy)?dx:dy;
   vec2 axis=vec2(-along.y,along.x)*inversesqrt(max(.0000001,dot(along,along)));
   float d=abs(dot(gl_FragCoord.xy-hairline.xy,axis));
   float r=hairline.z;
   return smoothstep(-.779,.779,d+r)-smoothstep(-.779,.779,d-r);
 }
`;
export const chitin=hair+reflections+/*glsl*/`
varying vec3 baseC,N,P,local;
varying vec4 meta;
uniform float glass,busy,gleam;
uniform sampler2D pigmentMap;
#ifdef SHEATH
uniform mat4 invP;
uniform sampler2D throughReef;
uniform float throughGain;
// Use both radii of this cross section of the shield. The path through
// the clear tissue is short. For the small deflection we use the view-
// plane component of the surface normal and the local chord length.
vec4 refracted(vec4 pigment,vec3 n,float view){
   vec2 size=vec2(textureSize(throughReef,0));
   vec2 uv=gl_FragCoord.xy/size;
   float d=distance(cameraPosition,P);
   float span=mix(meta.z,meta.w,baseC.y*baseC.y);
   float chord=.070*span*sqrt(view);
   vec2 slope=(viewMatrix*vec4(n,0.)).xy;
   vec2 proj=vec2(size.y/size.x,1.)/max(.001,invP[1][1]);
   vec2 travel=-slope*.021*proj*chord/max(.012,d);
   vec2 px=1./size;
   vec2 q=clamp(uv+travel,px,1.-px);
   vec4 field=texture2D(throughReef,q);
   float behind=smoothstep(-.0001,.0007,field.a-d);
   float ratio=throughGain*behind*(.661+.229*view);
   vec3 wall=field.rgb*exp(-chord*vec3(21.,11.,13.));
   float w=(1.-pigment.a)*ratio;
   return vec4((pigment.rgb*pigment.a+wall*w)/max(.0001,w+pigment.a),w+pigment.a);
}
#endif

vec2 grains(vec2 uv){
 // A sparse field of chromatophores. The individual branchlets are
 // visible only near the camera, where a spot covers several samples.
 float fade=1.-smoothstep(.26,.85,max(fwidth(uv.x),fwidth(uv.y)));
 vec2 cell=floor(uv);
 float chance=hash(cell);
 vec2 jitter=vec2(hash(cell+2.34),hash(cell-5.17))-.5;
 vec2 p=fract(uv)-.5-.48*jitter;
 float d=length(p);
 float a=atan(p.y,p.x+.000001);
 float r=.102+.088*chance+.041*cos(7.*a+4.*chance)+.021*sin(a*13.);
 float v=(1.-smoothstep(r*.54,r+.027,d))*fade;
 return vec2(v*smoothstep(.678,.92,chance),v*(1.-smoothstep(.068,.218,chance)));
}
// Space the lenses in staggered rings, shortening each ring as it
// approaches the pole. Coordinates and optics stay fixed to the eye.
vec4 lenses(float row,float angle,float y,float width){
 float n=max(1.,floor(.5+width*1.73205*sin(PI*row/width)));
 float a=angle*n+.5*mod(row,2.);
 float j=floor(a+.5);
 float x=(a-j)*1.154701;
 vec2 d=vec2(x,y-row);
 return vec4(d,hash(vec2(row,mod(j,n))),dot(d,d));
}
vec3 facet(vec3 V,vec3 n,vec3 H,vec4 grit,float rim){
 // Ommatidia seen along the eye axis appear as a darker, travelling
 // pseudopupil. For the light moving across them use the true normal.
 float ndv=sat(dot(V,n));
 // A staggered mosaic follows the cuticle in body space. Fade the
 // seams before one facet becomes smaller than a screen pixel.
 vec3 pivot=vec3(.342,glass>.5?.058029:.069,.066*sign(local.z));
 vec3 sphere=normalize((local-pivot)/vec3(.0198,.0196,.0181));
 float width=64.;
 float y=acos(clamp(sphere.y,-1.,1.))*width/PI;
 float longitude=atan(sphere.x,sphere.z+1.e-6)*.5/PI;
 float band=min(width-1.,floor(y));
 vec4 a=lenses(band,longitude,y,width);
 vec4 b=lenses(band+1.,longitude,y,width);
 vec4 nearest=a.w<=b.w?a:b;
 vec2 sampleP=nearest.xy;
 float cell=nearest.z;
 float pitch=length(fwidth(sphere))*(width/PI);
 float lens=1.-smoothstep(.43,1.43,pitch);
 float seam=smoothstep(.362,.591,sqrt(nearest.w))*lens;
 float pit=mix(.48,cell,lens);
 float angle=1.-ndv;
 float warm=smoothstep(.036,.639,angle+.067*(pit-.5));
 vec3 tint=mix(vec3(.004,.0026,.0033),vec3(.132,.05,.017),warm);
 vec3 mosaic=mix(vec3(.104,.052,.027),vec3(.236,.14,.061),grit.r);
 vec3 c=tint*(.488+.771*pit)+mosaic*(.036+.201*warm)*pit;
 c*=1.-.462*seam;
 float blur=length(fwidth(n));
 vec3 micro=normalize(n+.021*lens*vec3(sampleP.x,sampleP.y,cell-.5));
 vec3 seen=tearFilm(P,V,micro,blur);
 vec3 ray=reflect(-V,micro);
 vec3 up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
 vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
 vec3 bounce=normalize(V+up*.437-right*.319);
 float spot=pow(sat(dot(micro,bounce)),mix(337.,57.,sat(blur)));
 float skylight=pow(sat(dot(micro,H)),107.);
 float fill=smoothstep(.19,.97,ray.y);
 float pulse=glass>.5?smoothstep(.0,1.,gleam):.0;
 vec3 light=.023*vec3(.327,.827,1.)*fill;
 light+=seen*(.861+.816*pulse);
 light+=vec3(.71,.902,1.)*(spot*(.521+.814*pulse)+skylight*(.054+.129*pulse));
 light+=vec3(.513,.479,.438)*rim*(.048+.091*pit);
 return (c+light)*(.076+.935*day);
}
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 n=faceforward(n,-V,n);
 float part=floor(meta.x+.5);
 float view=sat(dot(V,n)),rim=sq(1.-view);
 float a=1.;
 vec3 H=normalize(V+sun);
 vec3 c=baseC;
 float tissue=.53,ao=.926,shine=.51,edge=.051;
 float h=meta.y;
 vec2 st=vec2(local.x-.487*local.z,local.y+.237*local.x+.45*local.z);
 vec4 shell=texture2D(stone,st*1.42);
 vec4 grit=texture2D(stone,st*5.53+.328);
 vec2 freckles=grains(st*287.);
 float scattering=.0;
 float fine=.073;
 if(part==0.){
   float plate=baseC.x,back=baseC.y;
   float ridge=smoothstep(.49,.965,back);
   float hem=smoothstep(.328,.874,-back);
   float lip=1.-smoothstep(.024,.097,h);
   float fold=smoothstep(.636,.961,h)*(1.-step(5.5,plate));
   float spot=abs(local.z);
   float stripe=.0187+.00113*sin(26.38*local.x+.32*shell.b)+.0029*(grit.b-.5);
   stripe*=.489+.502*smoothstep(-.44,-.193,local.x);
   stripe*=1.-smoothstep(.264,.374,local.x);
   float white=(1.-smoothstep(stripe-.0011,stripe+.0012,spot))*ridge;
   float flesh=1.-smoothstep(.021,.563,back);
   if(glass<.5){
     vec2 uv=meta.zw;
     vec3 dye=texture2D(pigmentMap,uv).rgb;
     vec3 tones=dye*dye;
     vec2 dp=1./vec2(textureSize(pigmentMap,0));
     vec2 slope=vec2(lum(texture2D(pigmentMap,uv+vec2(dp.x,0.)).rgb)-lum(dye),
                     lum(dye)-lum(texture2D(pigmentMap,uv+vec2(0.,dp.y)).rgb));
     n=normalize(n+vec3(-slope*.186,0.)*flesh);
     c=tones*vec3(1.287,1.012,.783);
     // The red-violet margin turns deep carmine under the clear test.
     vec3 red=mix(vec3(.579,.005,.002),vec3(1.13,.025,.006),.29+.52*shell.g+.19*grit.b);
     c=mix(c,red,.79*ridge);
     c+=vec3(.117,.053,.004)*flesh*(.33+.67*shell.g);
     c+=vec3(.247,.19,.03)*freckles.x*(.31+.69*flesh);
     c=mix(c,vec3(1.41,1.584,1.361)*(.818+.23*grit.g),white);
     c*=1.-.208*fold;
     c+=vec3(.158,.108,.066)*lip*(.39+.61*flesh);
     c*=.918+.142*grit.b;
     tissue=.31+.48*flesh;
     scattering=.263*white+.131*flesh;
     shine=.397-.172*white+.38*lip;
     ao=.963-.271*hem;
     fine=.054;
   }else{
     // The narrow raised seams, not a stack of solid lobes, catch
     // the light. The branching organs behind the shield are separate.
     vec2 disk=vec2(local.x+.112,local.y-.025);
     float dot1=1.-smoothstep(.012,.0144,length(disk*vec2(.73,1.15)));
     float frost=dot1*smoothstep(.0,.31,back);
     frost+=.83*freckles.x+.21*freckles.y;
     c=mix(vec3(.539,.621,.502),vec3(1.25,1.33,1.40),frost);
     a=.019+.216*rim+.036*lip+.018*fold+.387*frost+.013*gleam;
     a*=gl_FrontFacing?1.:.49;
     edge=.338;shine=.939;
     tissue=.718;fine=.038;
   }
 }else if(part==9.){
   float index=floor(meta.w+.5),f=(meta.w-index)/.47;
   float seam=smoothstep(.73,.99,abs(f));
   vec2 uv=vec2(h-.745,f*.19);
   float spot=1.-smoothstep(.106,.132,length(uv)+.036*(grit.b-.5));
   float pearl=abs(index)<.5?1.-smoothstep(.0,.219,h):spot;
   float blade=cos(f*23.7+.793*shell.g);
   c=mix(vec3(.896,.017,.003),vec3(.887,.336,.089),.7*seam);
   c=mix(c,vec3(1.41,1.53,1.32),pearl);
   c*=.81+.376*grit.r+.073*blade;
   c+=vec3(.521,.42,.37)*freckles.x;
   shine=.38;tissue=.743;
   if(glass>.5){
     float annulus=(1.-smoothstep(.112,.132,length(uv)));
     c=mix(vec3(.047,.064,.114),vec3(.97,.379,.038),annulus);
     c=mix(c,vec3(.737,.78,.91),seam);
     a=.106+.589*(1.-smoothstep(.146,.161,length(uv)))+.36*seam;
   }
 }else if(part==1.||part==2.||part==8.||part==11.||part==13.){
   float muscle=pow(view,5.);
   float joint=1.-smoothstep(.01,.137,min(h,1.-h));
   float branch=fract(69.*h+.21*meta.w);
   float light=smoothstep(.83,1.,branch);
   vec3 grain=vec3(.31,.184,.061)*(.412+.587*shell.r);
   float ivory=part==1.?smoothstep(.59,.821,c.g):.0;
   if(part==2.||part==11.){
     float vane=abs(meta.z);
     float rib=1.-smoothstep(.0,.156,vane);
     c=vec3(.78,.433,.174)*(1.-.21*light);
     a=.136+.231*rim+.28*joint+.192*rib+.148*freckles.x;
     c+=rib*grain;
   }else{
     c=mix(vec3(.56,.256,.028),vec3(.99,.617,.243),muscle);
     c=mix(c,baseC,.115+.11*muscle+.517*joint);
     c+=grain*freckles.x;
     c=mix(c,vec3(1.319,1.29,1.13),ivory);
     a=.383+.336*rim+.143*joint+.092*muscle+.244*ivory;
   }
   c*=.847+.234*grit.b-.21*light;
   c+=vec3(.34,.29,.211)*joint;
   if(glass>.5){
     float band=1.-smoothstep(.016,.044,abs(h-.459-.035*meta.w));
     c=mix(vec3(.53,.73,.627),vec3(.153,.108,.636),band);
     a=.052+.191*rim+.076*joint+.311*band;
   }
   a*=gl_FrontFacing?1.:.67;
   shine=.84;edge=.163;tissue=.867;
 }else if(part==3.){
   float base=1.-smoothstep(.018,.052,h);
   c=mix(vec3(1.12,1.15,1.046),vec3(.997,.017,.009),base);
   c*=.861+.166*shell.g+.096*sin(500.*h+meta.w);
   if(glass>.5){
     c=vec3(.851,.876,.827);a=.203+.342*rim;
   }
   tissue=.866;shine=.143;scattering=.44;
 }else if(part==7.||part==14.){
   c*=.732+.418*grit.g+.074*freckles.x;
   tissue=.711;edge=.106;
   if(glass>.5){c=vec3(.615,.661,.558);a=.068+.144*rim;}
 }else if(part==12.){
   c*=.722+.377*grit.b;
   a=.452+.117*rim;shine=.155;
 }
 n=normalize(n+fine*(grit.gbr-.5));
 float spec=pow(sat(dot(n,H)),230.);
 float damp=.37+.63*shell.r;
 float reflectance=.0106+.411*pow(1.-view,4.);
 vec3 R=reflect(-V,n);
 float window=smoothstep(.226,.627,R.y);
 vec3 sheen=vec3(.44,.611,.741)*(.26+window)*reflectance;
 sheen+=vec3(.99,1.,.988)*spec*.45*shine*damp*(.381+.69*grit.b);
 sheen+=vec3(.401,.507,.559)*(rim*edge+.018*window);
 vec3 fill=illumination(P,n,ao,tissue);
 vec3 lit=c*(fill+vec3(.711,.387,.14)*day*.213+day*scattering)+sheen*(.06+.94*day);
 if(part==5.)lit=facet(V,n,H,grit,rim);
 gl_FragColor=oceanColor(lit,P);
 #ifdef THIN
   gl_FragColor.a=sat(a+.284*spec+.079*window*rim);
   if(part==3.)gl_FragColor.a*=filamentCover()*(gl_FrontFacing?1.:.106);
   #ifdef SHEATH
     if(part==0.&&throughGain>0.&&gl_FrontFacing)gl_FragColor=refracted(gl_FragColor,n,view);
   #endif
 #endif
}`;
