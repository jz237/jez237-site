import {plan} from './profiles.js';
import {paired} from './pectorals.js';
import {webs} from './webs.js';
export function fins(kind,rows,light,profile,widthAt,skin,fin,body){
 const chart=plan(kind);
 webs(kind,light,skin,fin,profile);
 paired(kind,chart,profile,widthAt,skin,fin,body,light);
}
// Hold the attachment still. Spread and cup the pectorals for braking,
// twist them on the recovery stroke and delay the tips behind the base.
export const articulate=/*glsl*/`
 if(feature.x==8.){
   #ifndef SCHOOL
   row(p,n,feature,side,brake,speed,bend,kind);
   #else
   float reach=feature.z,u=feature.y;
   float pivot=mount.x;
   float phase=time*(kind==0.?9.36:kind==6.?11.27:14.81)+variant*87.+.427*sin(time*2.666+variant*35.)+side*(.17+.337*brake+.31*bend)-reach*(.86+.51*u);
   float spread=.019+(.293+.031*side)*brake+(.146+.232*brake)*sin(phase)+.136*side*bend;
   float cup=.14*(u-.52)*cos(phase-.31)+.092*sin(phase+u*2.31)*reach;
   float angle=max(-.251,spread+cup);
   float ca=cos(angle),sa=sin(angle);
   float arm=max(0.,pivot-p.x);
   float rise=(p.z-mount.z)*side;
   p.x+=arm*(1.-ca)+rise*sa;
   p.z+=side*(arm*sa+rise*(ca-1.));
   float flex=cos(phase-.27);
   p.y+=arm*(.217*flex+.097*sin(phase+2.6*u));
   p.y+=reach*(u-.56)*(.018*brake-.026*speed+.017*flex);
   float nx=ca*n.x+sa*side*n.z;
   n.z=ca*n.z-sa*side*n.x;
   n.x=nx;n.y+=.19*flex+.13*sin(phase+u*3.12);
   #endif
 }else if(feature.x==5.){
   float edge=feature.z*feature.z;
   float k=t+p.x*7.9-.238*edge-.155*edge*abs(feature.y-.5);
   #ifdef SCHOOL
   float kick=.314+.872*speed;
   #else
   float kick=.174+.964*effort;
   #endif
   p.z+=kick*edge*(.0194*cos(k)+.0058*sin(k+2.71*feature.y));
   p.y*=1.+feature.z*(.047*sin(t-.57)+.108*brake-.052*speed);
   n.x+=.169*kick*cos(k);n.y-=.095*kick*sin(k+2.71*feature.y)*edge;
 }else if(feature.x>=6.&&feature.x<10.){
   float k=9.68*p.x+t-.46*feature.z;
   float trailing=feature.z*(.59+.41*feature.z);
   float signFin=feature.x==7.?-1.:1.;
   p.z+=(.0114*sin(k)+.0025*sin(22.*p.x+2.*t+.19*time))*trailing;
   p.y+=signFin*.0055*(brake-.52)*trailing;
   if(feature.x==9.)p.z+=trailing*side*(.017*brake+.0081*cos(k-.6));
   n.x+=.097*cos(k)*trailing;
 }
`;
// Thin tissue between paired, tapering rays. Distal forks, segment
// joints and ripples are filtered away before they become subpixel.
export const rayLight=/*glsl*/`
float ribMask(float d,float w,float aa){
 return 1.-smoothstep(max(0.,w-aa),w+aa,abs(d));
}
void filaments(float part,float u,float r,vec3 V,vec3 H,vec3 salt,inout vec3 n,
 inout vec3 c,inout float alpha,inout vec3 sheen){
 float count=part==8.?(kind==3.?17.:kind==6.?14.:kind==0.||kind==7.||kind==10.||kind==5.||kind==9.?16.:15.):part==9.?7.:tag.w;
 float coord=u*count+.5;
 float pixel=clamp(fwidth(coord),.002,2.);
 float family=floor(coord),seed=hash(vec2(family,part+kind));
 float spread=fract(coord)-.5;
 float s=sin(3.14159265*r);
 float bend=(.051*sin(8.7*u+5.2*r)+.025*sin(24.*u-.17+14.*r)+.027*sin(u*39.+5.43*r))*s;
 float track=spread+bend+.016*salt.z;
 float bone=part==8.?.47:part==5.?.538:part==9.?.633:.649;
 bone+=.15*(seed-.5);
 // A few rays at the front of each sail are uninterrupted spines.
 float fork=(part==6.||part==7.?smoothstep(.216,.366,u):1.)*smoothstep(bone,bone+.302,r);
 float split=(.23+.091*(seed-.5))*fork;
 float sliver=smoothstep(.812,.984,r)*fork*.092;
 float gap=abs(abs(track)-split)-sliver;
 // The two halves of a ray meet around a fine darker line. The
 // spacing in that line closes towards the forks and their tips.
 float paired=(1.-smoothstep(.216,.292,r))*.038;
 gap=abs(gap)-paired;
 float taper=mix(.088,.027,smoothstep(.029,.94,r))*(1.-.27*fork)*mix(.72,1.25,seed);
 float aa=.7*pixel+.008;
 float core=ribMask(gap,taper,aa);
 float path=(r+.152*r*r)*mix(15.,33.,seed)+.19*sin(u*11.)+2.1*seed;
 float joint=.639*ribMask(fract(path)-.5,.047,.068)*(1.-smoothstep(.14,.74,fwidth(path)))*smoothstep(.18,.47,r);
 float clear=1.-smoothstep(.19,.948,pixel);
 float vein=mix(mix(.169,.072,r),core*(1.-joint),clear);
 float flare=ribMask(gap,taper*.37,aa)*clear;
 float webbing=sin(6.2831853*(coord*3.+.183*s+sin(u*37.1)*.054));
 float filigree=(1.-smoothstep(.051,.392,pixel))*smoothstep(.0,.27,r);
 float ridges=(.47+.23*seed)*vein+.24*flare;
 // The study already supplies the bands formed by calcified sail rays.
 // Avoid crossing them with a second, differently phased set of rays.
 float cartilage=(kind==2.||kind==7.||kind==10.||kind==1.&&part!=5.)&&part!=8.&&part!=9.?.193:1.;
 vein*=cartilage;
 ridges*=cartilage;
 vec3 raw=cross(dFdx(P),dFdy(P));
 vec3 geo=raw*inversesqrt(max(dot(raw,raw),1.e-30));
 geo=dot(n,geo)<0.?-geo:geo;
 float fold=sin(6.2831853*track)*clear;
 vec3 direct=normalize(bodyY+.436*bodyX);
 n=normalize(mix(n,geo,.47)+direct*(.061*fold+.018*filigree*webbing));
 if(dot(n,V)<.0)n=-n;
 float rim=sq(1.-sat(dot(n,V)));
 float edge=band(r,.98,.012,.019);
 float fibre=.064*cos(6.2831853*(path*.87+spread*.1))*clear*(1.-smoothstep(.19,.69,fwidth(path)));
 float onEdge=smoothstep(.846,.99,r);
 vec2 uv=vec2(r*4.61,u*3.717)+vec2(variant+kind*.23,part*.943);
 vec3 fibers=texture2D(stone,uv*vec2(.783,1.94)).rgb-.5;
 float membrane=dot(fibers,vec3(.34,.16,.51));
 float color=.955+.146*salt.z+fibre+(.431-.217*onEdge)*ridges-.038*fold;
 color+=filigree*(.059*webbing+.138*membrane);
 float plane=1.-smoothstep(.023,.49,r);
 c*=1.-.192*plane;
 float pigment=mix(.802,.483,smoothstep(.48,1.,r));
 float thin=0.;
 if(kind==0.||kind==3.)thin=1.;
 if(part==8.||part==5.&&kind==1.)thin=1.;
 if(thin>.0){
   pigment=.103+.125*(1.-r)+.048*rim;
   if(kind==3.)pigment+=.167;
   if(kind==2.)pigment+=.035+.251*smoothstep(.626,.872,r);
   if(kind==0.)pigment+=.114;
   if(part==8.){
     pigment*=kind==3.?.59:.472;
     if(kind==0.||kind==1.)c=mix(c,vec3(.364,.528,.613),.724);
     c=mix(c,vec3(.214,.302,.27),.582*plane);
     pigment+=plane*.089;
   }
   if(kind==7.)c=mix(c,vec3(.924,.879,.306),.38+.264*r);
 }else{
   if(part==5.)pigment=mix(.914,.619,r);
   if(part==9.)pigment+=.118;
   if(kind==1.){
     pigment+=.184+.161*edge;
     if(part==6.||part==7.)pigment+=.135*(1.-smoothstep(.65,.917,r));
   }
   if(kind==7.)pigment=.878-.231*r;
 }
 c*=color;
 float threads=.092*sat(ridges)+.105*edge;
 c+=mix(vec3(.354,.546,.688),vec3(.88,.801,.572),sat(c.x-c.z))*threads;
 float wisp=.69+.31*sin(PI*u);
 float strength=mix(.266,.322,thin);
 if(part==8.||part==5.&&kind==1.)strength=mix(.121,.309,rim+.203);
 alpha=clamp(pigment+strength*(.64+.43*seed)*vein+.039*edge+.048*rim+.033*salt.z,.037,1.);
 alpha*=1.-smoothstep(.961,1.019,r)*(.41+.38*thin)*(1.-.74*vein);
 if(part==8.)alpha*=wisp;
 if(kind==0.){
   if(part==5.)alpha*=1.19;
   if(part==8.)alpha+=.035+.046*plane;
 }
 if(part==8.){
   // Pigment follows individual rays into the transparent membrane.
   // Faint capillaries run along the leading side of the larger rays.
   float root=smoothstep(.0,.166,r);
   float along=1.-smoothstep(.31,.931,r);
   float leader=smoothstep(.87,.993,u);
   float capillary=peak((gap-.119*along-.021*membrane)*35.)*clear*along;
   float rays=peak((r-.17-.871*(u-.46)*(u-.46))*9.)*(.48+.52*vein);
   float flesh=(1.-root)*(.638+.281*vein)+.22*rays;
   float depth=sat(.736+membrane*.783+.282*salt.r);
   c=mix(c,decodeStudy(texture2D(study,stPlate).rgb),sat(.596*flesh));
   c*=.924+.114*depth+.084*clear*fold;
   if(kind==2.){
     float trail=r+.052*(u-.74)-.147*sq(u-.72)+.054*(seed-.5)*clear+.023*salt.x+.024*membrane;
     float gold=smoothstep(.778,.847,trail)*smoothstep(.067,.679,u);
     gold=max(gold,.57*vein*smoothstep(.612,.937,trail)*smoothstep(.258,.722,u));
     float glint=(.16+.184*depth)*vein;
     float trim=peak((trail-.776)*17.)*smoothstep(.179,.72,u);
     vec3 cobalt=vec3(.016,.046,.212)*(.533+.768*depth);
     vec3 yellow=vec3(1.549,.871,.019)*(.726+.632*depth);
     vec3 shaft=mix(vec3(.081,.193,.627),vec3(.052,.084,.147),trim);
     c=mix(cobalt+shaft*glint,yellow,gold);
     c*=.81+.19*root+.097*webbing*filigree+.216*vein-.407*trim;
     c+=vec3(.015,.036,.112)*leader*depth;
     alpha=.183+.19*depth+.249*vein+.434*gold+.194*trim+.14*leader;
     alpha*=.64+.36*smoothstep(.0,.367,u);
     alpha+=.136*rays+.084*rim;
   }else{
     float warm=(kind==0.||kind==6.||kind==8.)?.093:kind==7.?.236:.427;
     float blood=warm*capillary*depth;
     c=mix(c,vec3(.641,.296,.073),blood);
     c+=vec3(.106,.144,.148)*(leader+(.76+.36*depth)*vein);
     alpha=alpha*(1.038+.48*membrane)+.117*vein+.191*flesh+.087*blood;
     if(kind==7.){
       vec3 lemon=vec3(1.393,.837,.015)*(.722+.316*depth);
       c=mix(c,lemon,.63-.337*r);
       c*=.949+.194*vein+.064*depth;
       alpha*=.721+.201*depth+.184*leader;
       alpha+=.076*flesh+.026*filigree;
     }
     if(kind==1.){
       float hinge=peak((u-.568)*2.69)*plane;
       c=mix(c,vec3(.485,.332,.174),.294*hinge);
       c*=vec3(.859,.863,.891);
       alpha*=.48+.23*hinge+.22*vein;
     }
   }
   alpha*=.311+.689*smoothstep(.004,.121,r);
   alpha*=1.-smoothstep(.933,1.02,r)*(.329+.474*(1.-vein));
   alpha*=.91+.09*root;
 }
 if(part>=5.&&part<=7.&&thin<.5){
   float width=kind==2.?.934:kind==1.?.831:kind==7.?.72:.46;
   float lip=smoothstep(width,.993,r);
   float pigment=min(1.,.97+.16*plane+.059*vein);
   alpha=mix(pigment,.496+.39*vein,lip);
   if(kind==2.)alpha=max(alpha,.884);
   if(kind==7.)alpha=mix(alpha,.764+.191*vein,.411);
   c*=1.+.15*plane;
   if(kind==1.)c*=vec3(1.121,.878,.675);
 }
 if(kind==4.&&part!=8.){
   alpha=mix(alpha,.979-.274*r+.128*vein,.79);
   c*=vec3(1.141,.997,.831);
 }
 if(kind==5.&&part!=8.)alpha=mix(alpha,.209+.561*vein+.394*(1.-r),.901);
 if(kind==6.){
   float pearl=smoothstep(.19,.76,lum(c));
   if(part==8.)alpha*=.573;
   else{
     alpha=clamp(.55+.42*vein+.461*pearl+.204*(1.-r),.0,1.);
     if(part==6.&&tag.w<1.5){
       alpha=.921;
       c=mix(vec3(.014,.016,.021),vec3(.626,.666,.756),smoothstep(.437,.869,u));
     }
     if(part==5.)alpha*=.513+.487*smoothstep(.08,.249,abs(u-.5));
   }
 }
 if(kind==9.){
   if(part==8.){
     // Soft orange pigment is concentrated at the shoulder and the
     // proximal portion of each ray. Gaps between the forks stay clear.
     float base=1.-smoothstep(.062,.53,r);
     float pec=smoothstep(.018,.226,r);
     float tinge=.623+.363*seed+.237*membrane+.136*salt.x;
     vec3 shade=mix(vec3(.403,.038,.007),vec3(1.513,.164,.012),pec)*tinge;
     c=mix(shade,vec3(1.381,.341,.028),.237*vein+.121*edge);
     c*=.717+.473*vein+.083*webbing;
     alpha=(.211+.37*base+.302*vein+.087*smoothstep(.846,.997,u)+.082*salt.z)
       *(.877+.33*membrane)*(.675+.325*smoothstep(.0,.183,r));
     alpha*=1.-smoothstep(.89,1.02,r)*(.922-.492*vein);
   }else if(part==5.||part==6.){
     alpha=mix(.947,.503+.368*vein,r*r);
     c*=vec3(1.208,1.107,.773);
   }else alpha=.926+.057*vein;
 }
 if(kind==3.){
   // Clusters of ochre pigment sit along the fin rays. The web between
   // them shows the reef behind it, particularly at the transparent tips.
   float dotted=smoothstep(.062,.199,c.r-c.b);
   float edgeFade=1.-smoothstep(.918,1.018,r)*(.71-.42*vein);
   alpha=(part==8.?.191:part==5.?.481:.424)+.267*vein+.294*dotted+.046*rim+.122*(1.-r);
   alpha*=edgeFade*(.94+.14*membrane);
   float fleck=peak((fract(4.76*r+.26*sin(3.73*family)+.13*seed)-.51)*5.8)*vein*filigree;
   c*=part==5.?vec3(.747,.697,.679):vec3(.901,.84,.781);
   c+=vec3(.122,.13,.111)*vein;
   c=mix(c,vec3(.411,.127,.019),.739*fleck);
   float bend=sin(1.217*family)+.49*cos(family*3.217);
   float spots=peak((fract(3.806*r+.171*bend+.24*u)-.5)*5.64);
   float line=smoothstep(.143,.43,r)*(1.-smoothstep(.859,.964,r));
   float ocelli=line*spots*sat(vein*1.27+.16*membrane)*(part==8.?.19:.696);
   c=mix(c,vec3(.61,.174,.028),ocelli);alpha+=.134*ocelli;
   c+=vec3(.041,.131,.169)*smoothstep(.81,.984,r)*vein;
 }
 if(kind==10.){
   float tip=smoothstep(.72,.998,r);
   c*=vec3(.731,.784,.852);
   c+=vec3(.002,.003,.005)*vein;
   if(part==8.){
     alpha=(.587+.208*vein+.118*(1.-r))*(1.-.492*tip);
     c=mix(vec3(.013,.018,.024),c,.524);
   }else alpha=.991-tip*(.215-.18*vein);
 }
 if(kind==8.&&part!=8.)alpha=mix(.79,.095+.53*vein,r)*(.91+.09*vein);
 if(part==9.){
   alpha*=.83;
   if(kind==1.){
     float wear=smoothstep(.44,.991,r)*(.677+.281*salt.x+.366*membrane);
     float silver=band(u+.102*membrane+.021*sin(5.2*r),.63,.111,.104);
     float along=peak((r-.45)*4.);
     float notch=band(u-.135*r,.033,.092,.246);
     float dusty=sat(.45+.827*salt.r+.834*membrane+.155*webbing*filigree);
     c*=vec3(.932,.644,.352)*(.729+.397*dusty+.18*vein);
     c+=vec3(.201,.199,.114)*(vein+.29*fold)*(.4+dusty)*r;
     c=mix(c,vec3(.642,.571,.409),silver*along*dusty*.487+.114*notch);
     alpha*=.94-.44*wear+.182*vein+.224*(dusty-.5);
   }
 }
 if(kind==1.&&part==5.)alpha+=.054+.067*vein;
 if(part==5.){
   float trunk=(1.-smoothstep(.119,.473,r+.177*sq(2.*u-1.)))*(.82+.177*membrane);
   float basal=trunk*(.694+.306*vein);
   alpha+=basal*(1.-alpha)*(.217+.237*vein);
   if(kind==1.){
     c=mix(c,vec3(.934,.817,.587),.44*trunk);
     c+=vec3(.073,.086,.059)*vein;
   }
   c*=1.-.116*basal;
 }
 float transmit=pow(sat(dot(-V,sun)),4.);
 float light=pow(sat(dot(n,H)),46.);
 sheen=vec3(.39,.64,.748)*(light*(.149+.422*ridges)+(.053+.214*transmit)*vein*(.44+rim));
 sheen+=vec3(.142,.217,.272)*edge*rim;
 // Small splits in the translucent web between supporting rays.
 float nick=smoothstep(.825+.056*fract(variant*8.7),.996,r)*smoothstep(.612,.87,membrane+.41*salt.r)*(1.-sat(vein));
 alpha*=1.-.73*nick;
 sheen*=1.-.68*nick;
 if(kind==10.)sheen*=.326;
 if(part==8.){
   float stitch=.031*filigree*sat(webbing);
   sheen*=kind==7.?.493+.216*(1.-r):.734+.342*(1.-r);
   sheen+=mix(vec3(.049,.086,.147),vec3(.236,.173,.087),smoothstep(.36,.79,c.r))*(.221*vein+stitch);
 }
}
`;
