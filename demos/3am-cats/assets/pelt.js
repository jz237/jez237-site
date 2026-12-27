import * as T from './three.module.min.js';
import {mesh,vec,step} from './shapes.js';
import {dress} from './skins.js';
import {underfur} from './pelage.js';
import {limbs} from './limbs.js';
import {nap} from './coat.js';
import {grooming} from './groom.js';
let atlas,dapple;
import {exchangeGLSL,radiation} from './exchange.js';
import {shadowsGLSL,shadeFields} from './shadows.js';
import {fitted} from './saddlery.js';
import {glowLevel,sensitivity} from './optics.js';

const skinVS=`
attribute float fibre,skyFactor,shaft;
uniform highp sampler2D brushed;
uniform vec4 wake;
uniform vec3 murmur;
${fitted}
varying vec3 pigment,n,point,bindAt,restNormal,grainT;
varying float strand,access,resting;
#ifdef trunk
 uniform mat4 paws[4],shin[4],bends[4],upper[4],neck;
 uniform mat4 relief[4];
 uniform vec4 softFeet;
 uniform vec3 vertical;
 uniform vec4 swing;
 uniform bool settled;
 uniform vec3 living;
 uniform float atRest;
#endif
void main(){
 vec3 p=position,N=normal,T;
 access=skyFactor;resting=0.;
 #ifdef trunk
   bool front=p.z>0.;
   int k=(p.x<0.?0:2)+(front?1:0);
   // Skin weights are in bind space. There is no left/right swap as
   // a paw passes beneath the belly, nor a switch from fore to hind.
   // In the tuck neither the foot nor the knee owns the centreline.
   // Bring all four weights to zero before a bone index can change.
   float low=1.-smoothstep(.074,.134,p.y);
   float outer=smoothstep(.009,.043-.017*low,abs(p.x));
   float bridge=smoothstep(.032,(front?.104:.108)-.023*low,abs(p.z));
   float leg=bridge*outer*(1.-smoothstep(front?.113:.118,front?.227:.236,p.y));
   float carpal=smoothstep(.027,front?.062:.048,p.y);
   float elbow=front?smoothstep(.092,.158,p.y):smoothstep(.059,.102,p.y+.14*(p.z+.175));
   float high=front?0.:smoothstep(.109,.181,p.y+.512*(p.z+.134));
   mat4 bone=paws[k]*(1.-carpal)+shin[k]*carpal;
   bone=bone*(1.-elbow)+bends[k]*elbow;
   bone=bone*(1.-high)+upper[k]*high;
   if(settled){leg=0.;resting=1.;}
   vec3 planted=(bone*vec4(p,1.)).xyz;
   if(softFeet[k]>.5&&p.y<.039){
     vec2 offset=p.xz-vec2(p.x<0.?-.060:.060,(front?.139:-.139)+.018);
     vec2 grid=clamp(offset/vec2(.016,.0192)+1.5,vec2(0.),vec2(2.999));
     ivec2 a=ivec2(grid);
     vec2 f=fract(grid);
     vec4 row=mix(relief[k][a.y],relief[k][a.y+1],f.y);
     float height=mix(row[a.x],row[a.x+1],f.x);
     planted+=vertical*height*(1.-smoothstep(.004,.039,p.y));
   }
   p=mix(p,planted,leg);
   N=mix(N,mat3(bone)*N,leg);
   float turn=joint(position);
   p=shoulders(p,position,neck,living,swing);
   if(atRest>.0){
     // With the elbows tucked, the chest spreads sideways and the
     // shortened flanks widen over each folded knee. Leave the sole
     // map, the shoulder joint and the throat under the collar intact.
     float h=smoothstep(.086,.181,position.y)*(1.-smoothstep(.226,.302,position.y));
     float loin=1.-smoothstep(.126,.216,abs(position.z+.022));
     float flank=atRest*h*loin;
     float haunch=exp(-211.*(position.z+.142)*(position.z+.142));
     p.x+=sign(position.x)*(.0118+.0077*haunch)*flank*smoothstep(.014,.057,abs(position.x));
     p.y+=.0087*atRest*haunch*smoothstep(.187,.269,position.y);
     // Fold the thigh over its pad. Keep the heel's volume out of
     // the body and round the through-line from croup to knee.
     float heel=atRest*smoothstep(.034,.103,position.y)*
       (1.-smoothstep(.186,.271,position.y))*smoothstep(.036,.071,abs(p.x));
     heel*=smoothstep(.048,.096,-p.z)*(1.-smoothstep(.159,.226,-p.z));
     p.x*=1.-.075*heel;
     p.z+=.012*heel;
     p.y-=heel*.034*smoothstep(.139,.186,p.y);
   }
   float pressure=collarZone(position);
   // Short coat crushed by the webbing. The two roots stay attached.
   p-=N*(.0019+.006*max(fibre,0.))*pressure;
   if(fibre>.0){
     float wave=sin(wake.x+47.*position.z+19.*position.y);
     float weight=smoothstep(.036,.207,position.y)*(1.-pressure);
     vec3 drift=vec3(wake.z, .58*wave*wake.y + wake.w,-.93*wake.y);
     p+=weight*fibre*.0038*(drift-.54*N*dot(drift,N));
     N+=weight*fibre*.11*drift;
   }
   float slope=smoothstep(.088,.239,position.y);
   T=vec3(position.x*.988,-.94+.759*slope,-slope-.012);
   T=mix(T,mat3(bone)*T,leg);
   T=mix(T,mat3(neck)*T,turn);
   N=mix(N,mat3(neck)*N,turn);
 #else
   float facial=smoothstep(.013,.076,p.z);
   vec2 lipMuscle=(p.xy-vec2(.002,-.035))*vec2(39.,106.);
   float feel=exp(-dot(lipMuscle,lipMuscle))*smoothstep(.048,.078,p.z);
   p.y+=feel*(.00066*murmur.x+.00121*murmur.y+.00049*murmur.z*sign(p.x));
   p.x+=feel*.00152*murmur.y*sign(p.x);
   p.z+=feel*(.00044*murmur.x+.00093*murmur.y);
   T=vec3(p.x*17.5,(smoothstep(-.025,.034,p.y)*1.8-.74)*(.473+facial),-.91);
   if(fibre>.0){
     float cheek=smoothstep(.025,.066,abs(p.x));
     p+=.00145*fibre*cheek*vec3(wake.z,wake.w+wake.y*sin(wake.x+p.x*23.),-wake.y);
   }
 #endif
 if(fibre>.0){
   int hIndex=int(shaft+.5);
   #ifndef trunk
     hIndex+=50176;
   #endif
   float touch=texelFetch(brushed,ivec2(hIndex&511,hIndex>>9),0).r;
   if(touch>.001){
     vec3 across=cross(N,normalize(T));
     float parting=sin(position.y*535.+92.*position.x+position.z*138.)+.31*sin(shaft*32.19);
     float weight=touch*fibre*(.68+.32*fibre);
     p+=weight*(.0038*parting*across-.0053*N+.0014*normalize(T));
     N+=weight*.73*parting*across;
   }
 }
 grainT=normalize(mat3(modelMatrix)*T);
 pigment=color*(fibre<0.?1.:.822+.283*fibre);
 strand=fibre;
 bindAt=position;restNormal=normal;
 #ifdef trunk
 if(settled){bindAt.y=dot(position.yz,vec2(.83919,.54383));bindAt.z=dot(position.yz,vec2(-.54383,.83919));}
 #endif
 point=(modelMatrix*vec4(p,1.)).xyz;
 n=normalize(mat3(modelMatrix)*N);
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`;
const skinFS=`
${exchangeGLSL}
uniform sampler2D nap,fibres;
#ifdef dapple
uniform sampler2D freckles;
#endif
${shadowsGLSL}
varying vec3 pigment,n,point,bindAt,restNormal,grainT;
varying float strand,access,resting;
// Marschner-style longitudinal lobes on a field of curved fibres.
// The highlight follows the tangent of a lock, not an isotropic sphere.
float glint(vec3 strandDir,vec3 L,vec3 V,float bend,float spread){
  float sl=dot(strandDir,normalize(L+V))+bend;
  return exp(-spread*sl*sl);
}
void main(){
 vec3 N=normalize(n);
 vec3 V=normalize(cameraPosition-point);
 vec3 p=bindAt;
 float blade=smoothstep(.0,.95,strand);
 vec3 m=abs(restNormal);m*=m;m*=m;m/=max(.01,m.x+m.y+m.z);
 vec3 q=p+.001*vec3(1.38*sin(p.z*84.+p.y*31.),1.86*sin(63.*p.z+p.x*83.),1.7*cos(38.*p.x+33.*p.y));
 vec2 A,B,C;
 #ifdef trunk
   float f=smoothstep(.108,.213,p.y);
   A=vec2(q.y-.201*q.z+.007*sin(16.*q.z+5.*q.y),-q.z);
   B=vec2(q.x-.0039*sin(47.*q.z+q.y*41.),-q.z+.22*q.y);
   C=vec2(q.x*(.948+.127*sin(25.*q.y+q.z*9.)),-q.y-.26*q.z);
 #else
   vec2 muzzle=vec2(abs(q.x)+.0003,1.05*q.y+.019);
   float forward=smoothstep(.023,.074,p.z);
   float mouth=forward*(1.-smoothstep(-.013,.005,p.y));
   // Project along the grain: radial over the nose, arched around the
   // orbit, swept towards the jowl, down the nape over the shoulders.
   vec2 orbital=vec2(abs(p.x)-.02655,p.y-.0074-.19*(abs(p.x)-.02655));
   float orbit=exp(-dot(orbital,orbital)*1462.);
   float roll=.0095*orbit*sign(orbital.y);
   A=vec2(q.y-.209*q.z-.0034*cos(65.*q.z)-roll,-q.z+.19*abs(q.x));
   B=vec2(q.x*(1.+q.z*4.67),-q.z+.42*q.y);
   C=vec2(atan(muzzle.y,muzzle.x)*.042+roll-.008*cos(29.*q.y),length(muzzle)-.31*q.z);
   C.x+=mix(.032,-.061,step(.0,p.x));
 #endif
 vec4 strands=texture2D(fibres,A*vec2(10.1,7.5))*m.x
              +texture2D(fibres,B*vec2(10.74,7.3))*m.y
              +texture2D(fibres,C*vec2(11.1,8.9))*m.z;
 #ifdef trunk
   if(f<.995){
     vec2 leg=vec2(.061*atan(q.z-(q.z<0.?-.139:.139),q.x-(q.x<0.?-.06:.06)),-q.y+.19*q.z);
     strands=mix(texture2D(fibres,leg*vec2(4.18,9.)),strands,f);
   }
 #else
   if(mouth>.001){
     vec2 pad=vec2(q.y-.23*abs(q.x)+3.2*q.x*q.x,abs(q.x)+.19*q.z);
     strands=mix(strands,texture2D(fibres,pad*vec2(14.5,14.8)),mouth*.74);
   }
 #endif
 strands-=.5;
 float detail=texture2D(nap,(A+B*.537+C*.63)*vec2(9.4,4.29)).r-.5;
 float coarse=texture2D(nap,(A*.78+B+C)*vec2(1.44,.512)).r-.5;
 float thread=strands.r+.52*strands.b+.21*detail;
 vec3 tangent=normalize(grainT-N*dot(grainT,N)+.001);
 vec3 sideways=cross(tangent,N);
 N=normalize(N+sideways*(.342*strands.g+.196*strands.a)+tangent*(.042+.132*strands.b));
 vec3 windowLight=point.x< -3.8?vec3(-7.98,1.91,-2.99):point.z>0.?vec3(3.65,1.8,3.11):vec3(.38,1.89,-5.472);
 vec3 L=normalize(windowLight-point);
 vec3 lamp=normalize(vec3(-.86,1.37,.78));
 vec3 hearth=vec3(3.108,.459,-2.55)-point;
 vec3 flame=normalize(hearth);
 float heat=embers*5.43/(2.91+dot(hearth,hearth));
 if(point.x< -3.79||point.z>0.)heat*=.043;
 // Test the actual posed silhouettes, including the ears and other
 // cats. Offset from the undercoat, not from a drifting fibre tip.
 float zone=point.x< -3.8?-1.:point.z>0.?1.:0.;
 float sun=1.;
 if(abs(zone-shadowRoom)<.1){
   vec3 toward=normalize(zone<0.?vec3(-6.41,6.7,-.44):zone>0.?vec3(6.45,6.8,.66):vec3(.85,6.7,-6.04));
   float shade=blocked(moonDepth,moonProj*vec4(point+.0049*N+.0037*toward,1.),.891*texels.x,.000136);
   sun=1.-.847*shade;
   if(zone==0.&&point.x<2.999){
     float shadow=blocked(fireDepth,fireProj*vec4(point+.0042*N+.0035*flame,1.),
       texels.y*(.86+.145*length(hearth)),.00066/max(.073,dot(hearth,hearth)));
     heat*=1.-.904*shadow;
   }
 }
 vec3 bulb=zone<0.?vec3(-6.15,2.085,-2.18):zone>0.?vec3(-3.12,1.18,1.55):vec3(1.81,1.16,-3.92);
 vec3 lampRay=bulb-point;
 float pool=3.41/(2.13+dot(lampRay,lampRay));
 vec3 S=normalize(lampRay);
 float reading=max(0.,dot(N,S)*.874+.126)*pool;
 float key=max(0.,dot(N,lamp)*.794+.206);
 float cool=max(.0,dot(L,N)*.819+.181)*sun;
 float orange=max(0.,dot(N,flame)*.947+.053);
 float silhouette=1.-clamp(abs(dot(N,V)),0.,1.);
 float rim=silhouette*silhouette;
 float airy=clamp(.04+.983*access,0.,1.);
 float crown=.092+.908*smoothstep(-.1,.71,N.y);
 vec3 light=vec3(.248,.295,.359)*(.64+.36*N.y)+vec3(1.196,.641,.347)*reading+
   vec3(.648,.608,.607)*key+vec3(.568,.783,1.169)*cool+vec3(1.847,.663,.243)*heat*orange;
 // One narrow pale specular band and one broader, pigment-coloured band.
 float bend=.082+.155*strands.b-.067*blade;
 float broad=glint(tangent,L,V,-bend,5.3);
 float silver=glint(tangent,L,V,bend,27.);
 float russet=glint(tangent,flame,V,bend,21.);
 float spec=pow(max(0.,dot(N,normalize(V+L))),13.);
 float warmSpec=pow(max(0.,dot(N,normalize(V+flame))),12.);
 float sheen=.753+.484*blade+.938*strands.r+.609*strands.g;
 float back=smoothstep(.02,.94,dot(L,-V));
 vec3 gloss=vec3(.071,.124,.211)*(
   (.561*spec+.092*broad+.176*silver)*cool*(.43+.57*crown)
   +rim*(.013+.593*cool+.189*back*crown*sun));
 gloss+=vec3(.332,.133,.047)*heat*(
     (.059*russet+.113*warmSpec)*orange+rim*(.421*orange+.162*smoothstep(.1,.8,dot(flame,-V))));
 gloss+=vec3(.026,.025,.026)*key*(.51*glint(tangent,lamp,V,bend,14.)+.26*rim);
 // Individual flyaways catch backlight before the dense undercoat.
 // A thin, warm edge from the lamp falls away quickly in the kitchen.
 float oppose=max(0.,dot(S,-V));
 float airyTips=(.218+.782*blade)*(.774+.419*thread+.116*strands.a);
 float fringe=pow(silhouette,3.8)*(.326+.99*airyTips);
 float pale=glint(tangent,S,V,-bend,12.);
 gloss+=vec3(.192,.111,.058)*(reading*(.19*pale+.392*fringe)+pool*.537*oppose*fringe);
 gloss+=vec3(.089,.169,.26)*fringe*sun*(.173+back*.956)*(.51+.49*crown);
 gloss+=vec3(.196,.061,.015)*fringe*heat*max(0.,dot(flame,-V));

 float lay=clamp(.914+thread*1.183+coarse*.362+blade*.228,.233,1.97);
 vec4 fill=indirectAt(point,N,embers);
 vec3 reflected=fill.rgb+dyedWool(point,N);
 light+=headlights(point,N)*vec3(.642,.522,.361);
 // First scattering at the cuticle is nearly neutral. Light emerging
 // after passing through a partly scattering core has a much wider,
 // coloured lobe. A real-time approximation, not a full path integral.
 float kappa=clamp(.532+.33*strands.b+.421*detail+.17*blade,.09,.918);
 float medulla=.014+.096*dot(pigment,vec3(.312,.549,.139));
 vec3 scatter=vec3(.0067,.0061,.0058)+pigment*.243;
 float retro=glint(tangent,L,V,-.171-.081*strands.a,3.74);
 vec3 source=vec3(.38,.52,.76)*sun*(.047+.81*retro*cool+.316*back*rim)+
             vec3(.752,.35,.177)*heat*(.14+.904*orange)*glint(tangent,flame,V,-.212,4.62)+
             vec3(.489,.314,.178)*(.61*reading+.139*key);
 gloss+=scatter*source*kappa*airy;
 gloss+=vec3(.59,.663,.768)*medulla*key*glint(tangent,lamp,V,.038+strands.g*.3,34.)*
     (.41+.89*blade)*(.621+.62*strands.b);
 vec3 basePigment=pigment;
 #ifdef dapple
 {
   // Registration follows material positions on the skull, never the
   // camera. Keep motion and room lighting out of the markings.
   vec2 uv=vec2(p.x+.072,.064-p.y)/vec2(.144,.120);
   vec2 warp=vec2(strands.g+.11*detail,strands.a-.421*thread)*.0047;
   vec4 roots=texture2D(freckles,uv+warp);
   float mask=smoothstep(.012,.053,p.z)*(1.-smoothstep(.051,.066,abs(p.x)));
   mask*=smoothstep(-.052,-.039,p.y)*(1.-smoothstep(.048,.063,p.y));
   mask*=smoothstep(.036,.629,restNormal.z);
   float depth=roots.b-.524;
   float yellow=clamp(roots.r*(.972+thread*.59)+depth*.163+.06*coarse,0.,1.);
   float cream=clamp(roots.g*(1.169+thread*.334)+depth*.163+.067*detail,0.,1.);
   float low=smoothstep(.07,.95,yellow);
   float strawHair=clamp(cream*cream*(.643+.553*roots.a),0.,1.);
   vec3 marmalade=mix(vec3(.312,.188,.114),vec3(.63,.415,.233),cream);
   vec3 flank=mix(vec3(.086,.085,.105),marmalade,low*.47+.53*yellow);
   flank=mix(flank,vec3(.776,.573,.354),strawHair);
   float busy=mask*(.649+.17*roots.a)*(1.-.419*blade);
   basePigment=mix(pigment,flank,busy);
   basePigment*=1.+mask*(.847*depth+.179*coarse+.225*thread);
   gloss*=1.+mask*(.712*depth+.159*roots.a+.37*detail);
 }
 #endif
 vec3 result=lay*(basePigment*light+gloss*sheen*airy);
 result*=mix(.436,1.04,fill.a);
 result+=(.013+.497*basePigment)*reflected*lay;
 #ifdef trunk
   result*=.553+.447*smoothstep(.002,.087,p.y);
   // Work in the original paw frame, not the leg's post-IK frame.
   // The edges of the digit pads only appear when a foot turns up.
   if(p.y<.041){
     float toeX=abs(p.x)-.060;
     float toeZ=p.z-(p.z<0.?-.139:.139);
     if(resting>.5){
       bool fore=abs(p.x)<.05;
       toeX=abs(p.x)-(fore?.034:.067);
       toeZ=p.z-(fore?.04:.001);
     }
     float digit=clamp(floor(toeX/.01126)+.5,-1.5,1.5);
     float middle=toeX-.01126*digit;
     float lead=toeZ-.029+.00567*abs(digit)+.00067*digit;
     float notch=abs(middle)/.00563;
     float crevice=exp(-12.*(notch-1.)*(notch-1.))*smoothstep(-.012,.003,lead);
     crevice*=1.-smoothstep(.029,.039,p.y);
     float crown=1.-smoothstep(.001,.0056,abs(middle));
     result*=1.-.58*crevice+.123*crown*smoothstep(.005,.026,toeZ);
     result+=vec3(.0038,.0043,.0056)*(.48+thread)*crown*(1.-crevice);
     vec2 little=vec2(middle-.065*lead*digit,lead+.001);
     vec2 big=vec2(toeX,toeZ-.0062);
     float rubber=length(little*vec2(196.,141.));
     float heart=length(big*vec2(84.,92.))-.084*cos(atan(big.x,big.y)*3.);
     float lobe=length(vec2(abs(big.x)-.008,big.y+.0047)*vec2(151.,121.));
     float contact=min(rubber,min(heart,lobe));
     float pad=1.-smoothstep(.91,1.08,contact);
     pad*=(1.-smoothstep(.003,.009,p.y))*smoothstep(.1,.71,-restNormal.y);
     vec3 leather=vec3(.045,.023,.028)*(.73+coarse*.43+detail*.49);
     float curve=max(0.,1.-contact*contact)*(.78+.2*clamp(lead*135.,-1.,1.));
     result=mix(result,leather*(light*.48+.56)+vec3(.014,.012,.013)*curve*curve,pad);
   }

   float throat=length((p-vec3(.0,.24,.215))*vec3(14.,25.,18.));
   result*=1.-.518*exp(-throat*throat);
   float depth=1.-smoothstep(.0,.045,abs(p.x));
   result*=1.-.39*(1.-f)*depth;
 #else
   vec2 socket=orbital/vec2(.019,.014);
   result*=1.-.358*exp(-.91*dot(socket,socket))*forward;
   // Rows of follicles bend round each cushion with the grain. Break
   // them up so the upper and lower rows cannot read as a regular grid.
   vec2 pad=vec2(abs(p.x)-.016,p.y+.0266);
   float cushion=dot(pad*vec2(56.,80.),pad*vec2(56.,80.));
   float padLight=exp(-.83*cushion)*mouth;
   float silky=max(.08,.537+thread+.634*coarse);
   result+=padLight*vec3(.0084,.0083,.0081)*silky;
   result*=1.-.31*exp(-11.*abs(cushion-1.472))*mouth*smoothstep(.013,.026,abs(p.x));
   vec2 parts=vec2(abs(p.x)+.0011*coarse,p.y+.208*abs(p.x)+.00096*detail)/vec2(.006,.00473);
   parts.x+=floor(parts.y)*.423+.114*sign(p.x);
   vec2 follicle=fract(parts)-.5;
   float roots=1.-smoothstep(.065,.226,length(follicle*vec2(1.,1.31)));
   result*=1.-.497*roots*padLight*smoothstep(.009,.015,abs(p.x));
   float bridge=exp(-224.*abs(p.x))*forward;
   result+=vec3(.0032,.0034,.0041)*bridge*silky*smoothstep(-.016,.011,p.y);
   // Short, upright hair on the nose and irregular pinpoints at
   // the lower lid break the smooth edge of the naked skin.
   float stop=exp(-dot(vec2(p.x,p.y+.012)*vec2(72.,119.),vec2(p.x,p.y+.012)*vec2(72.,119.)))*forward;
   vec2 pile=vec2(p.x-.053*p.y,p.y+.22*p.z);
   vec4 swatch=texture2D(fibres,pile*vec2(14.9,17.3));
   float velvet=dot(swatch-.5,vec4(.973,.341,.636,.162));
   result*=1.+stop*velvet*.58;
   result+=stop*vec3(.011,.0106,.011)*(.721+.66*velvet+.17*detail);
   float groove=1.-smoothstep(.00015,.0019,abs(p.x));
   result*=1.-.464*groove*(1.-smoothstep(-.027,-.023,p.y))*mouth*smoothstep(.074,.086,p.z);
   float lip=p.y+.0381+.2*abs(p.x)-11.*p.x*p.x;
   result*=1.-.47*exp(-937.*abs(lip))*smoothstep(.071,.08,p.z);
   result*=1.-.326*(1.-smoothstep(-.046,-.023,p.y))*smoothstep(.042,.074,p.z);
   // Short, finer undercoat beneath the muzzle. Coloured pile and
   // pale, isolated guard hairs, not a painted black smile.
   float chin=(1.-smoothstep(-.045,-.036,p.y))*smoothstep(.043,.074,p.z);
   float chinHair=texture2D(fibres,vec2(p.x+.074*p.z,p.y-.57*p.z)*vec2(16.3,9.6)).g;
   float chinSheen=clamp(.87+thread+.54*coarse,.19,1.32);
   result+=chin*vec3(.0131,.012,.0113)*chinSheen*(.67+.73*chinHair);
   result+=padLight*vec3(.0041,.0043,.0048)*chinSheen*step(.012,abs(p.x));
   float browFront=exp(-dot((orbital-vec2(.008,.014))*vec2(36.,72.),(orbital-vec2(.008,.014))*vec2(36.,72.)))*forward;
   result+=browFront*vec3(.0049,.0048,.0047)*max(.08,1.+.74*velvet+.89*thread);

   // Short, warmer fur turns out from under the eye, and cool tips
   // catch the grazing sky light along the bridge and the cheeks.
   float lower=1.-smoothstep(-.012,-.001,orbital.y);
   float arch=exp(-5.97*abs(dot(socket,socket)-.906))*forward;
   result+=arch*silky*(vec3(.007,.005,.004)+lower*vec3(.014,.011,.009));
   float ruff=smoothstep(.037,.065,abs(p.x))*(1.-smoothstep(-.018,.023,p.y));
   result+=ruff*(.34+.66*airy)*(.7+thread)*(.0037+.16*gloss);
 #endif
 result*=.256+.746*airy*airy;
 gl_FragColor=vec4(result*exposure,1.);
 #include <colorspace_fragment>
}`;
import {undercoat} from './brush.js';
export function mantle(id,hip,head,legs,props,reduced){
  const brush=undercoat(hip,props,reduced);
  const paws=Array.from({length:4},()=>new T.Matrix4());
  const shin=Array.from({length:4},()=>new T.Matrix4());
  const {bends,upper,solve}=limbs(legs,paws,shin);
  const swing=new T.Vector4(),neck=new T.Matrix4(),living=vec();
  const softFeet=new T.Vector4(),vertical=vec(),toLocal=new T.Matrix4();
  const relief=legs.map(l=>l.userData.relief=new T.Matrix4());
  const shader={vertexColors:true,side:T.DoubleSide,vertexShader:skinVS,fragmentShader:skinFS};
  const wake=new T.Vector4();
  if(!atlas)atlas=grooming();
  const fields={brushed:brush.field,murmur:{value:vec()},...shadeFields(),...radiation,fibres:{value:atlas},wake:{value:wake},nap:{value:nap},embers:glowLevel,exposure:sensitivity};
  const coat=mesh(hip,dress(id,false),new T.ShaderMaterial({...shader,defines:{trunk:1},uniforms:{...fields,
      relief:{value:relief},softFeet:{value:softFeet},vertical:{value:vertical},
      settled:{value:false},atRest:{value:0},paws:{value:paws},shin:{value:shin},bends:{value:bends},upper:{value:upper},swing:{value:swing},neck:{value:neck},living:{value:living}}}));
  const brindled=id==='taco';
  if(brindled&&!dapple){
    dapple=new T.DataTexture(underfur(),192,160,T.RGBAFormat);
    dapple.magFilter=T.LinearFilter;dapple.minFilter=T.LinearMipmapLinearFilter;
    dapple.generateMipmaps=true;dapple.anisotropy=2;dapple.needsUpdate=true;
  }
  const face=mesh(head,dress(id,true),new T.ShaderMaterial({...shader,
    ...(brindled?{defines:{dapple:1}}:{}),uniforms:brindled?{...fields,freckles:{value:dapple}}:fields}));
  coat.name='Mantle';face.name='Ruff';
  const seat=id==='cosmo'?mesh(hip,dress(id,false,true),coat.material):null;
  if(seat){seat.name='Folded haunches';seat.visible=false;seat.frustumCulled=false}
  // The legs still carry the same physical contact points for the glass.
  const bind=legs.map((_,i)=>new T.Matrix4().makeTranslation(i<2?.06:-.06,-.17,i%2?-.139:.139));
  const collar=new T.Matrix4().makeTranslation(-head.position.x,-head.position.y,-head.position.z);
  function settle(cycle,breath,flow,pace,seated){
    coat.visible=!seated;
    if(seat)seat.visible=seated;
    coat.material.uniforms.settled.value=seated;
    coat.material.uniforms.atRest.value=hip.parent.userData.nest||0;
    wake.copy(flow);
    softFeet.set(0,0,0,0);
    if(!seated&&legs.some(l=>l.userData.soft)){
      const m=toLocal.copy(hip.matrixWorld).invert().elements;
      vertical.set(m[4],m[5],m[6]);
      for(let i=0;i<4;i++)if(legs[i].userData.soft)softFeet.setComponent(i,1);
    }
    for(let i=0;i<4;i++){
      if(seated){swing.setComponent(i,0);continue}
      const b=legs[i];b.updateMatrix();shin[i].multiplyMatrices(b.matrix,bind[i]);
      const {sole,grip}=b.userData;
      const src=shin[i].elements,dst=paws[i].elements;
      for(let k=0;k<16;k++)dst[k]=src[k]+grip*(sole.elements[k]-src[k]);
      solve(i,breath,pace);
      swing.setComponent(i,Math.max(-1,Math.min(1,-b.rotation.x*1.85)));
    }
    neck.makeRotationFromQuaternion(head.quaternion).setPosition(head.position).multiply(collar);
    living.set(breath,cycle,Math.sin(11*cycle+breath));
  }
  brush.attach(coat,face,seat);
  settle.brush=brush.update;
  return settle;
}
