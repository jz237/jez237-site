import {v,mix,TAU,PI,smooth} from './base.js';
const sq=x=>x*x;
const sinRidge=(u,w,n)=>Math.cos(TAU*n*u)*w*(1-w);
export function fins(kind,rows,light,profile,widthAt,skin,fin,body){
 const isC=kind===1,isT=kind===2||kind===7,lamp=kind===8;
 // The tail is a fan of separate tapered rays, joined by thin tissue.
 const root=rows[0][0]+.017,tailH=isC?.118:isT?.148:kind===3?.086:kind===6?.23:.146;
 const tailRays=isC?17:kind===3?16:19;
 skin(fin,light?5:22,light?10:tailRays*5,5,(u,j)=>{
   const t=j*2-1,h=Math.abs(t),fork=kind===0?.103:isC?-.019:kind===7?.015:isT?.047:kind===3?-.042:.091;
   const back=(isC?-.476:kind===3?-.473:-.51)+fork*(1.-Math.pow(h,1.74));
   const scallop=.00269*Math.cos(j*TAU*tailRays)+.0031*Math.sin(j*15);
   const anchor=(isC?.039:kind===3?.026:.022)*t;
   const end=tailH*t*(1.-.048*sq(h));
   const p=v(mix(root,back+scallop,u),mix(anchor,end,u)-.034*u*(1.-u)*t,
       .011*Math.sin(u*3.1)*(1.-.29*h)+.0047*Math.sin(6.45*j)*u*u);
   return [p,v(.06,-.07*t,1).normalize(),j,u,tailRays];
 });
 function sail(sign,xs,rays=sign>0?(isC?36:32):26){
   skin(fin,lamp?18:light?8:rays*4,lamp?5:light?2:14,sign>0?6:7,(u,w)=>{
     const [x,y,a,b]=profile(xs,u);
     const spines=-(isC?.0035:.00228)*Math.cos(u*rays*TAU)*(1.-.64*u)*(.73+.27*Math.cos(u*71.))+.0019*Math.sin(u*32);
     const notch=isC&&sign>0?.049*Math.exp(-sq((u-.53)*41)):0;
     const sweep=smooth(.03,.62,u)*(.007+.003*Math.sin(17.*u))*4.*w*(1.-w);
     const z=(Math.sin(7.4*u+w*3.)*.006+.00082*Math.cos(u*rays*TAU))*w;
     const p=v(mix(x,a,w)+sweep,sign*mix(y,b-notch+spines,w),z);
     return [p,v(0,.046*sign,1).normalize(),u,w,rays];
   });
 }
 if(isC){
   sail(1,[[.20,.235,.20,.252],[.134,.251,.142,.329],[.07,.262,.062,.36],[-.014,.25,-.036,.392],[-.107,.196,-.147,.407],[-.175,.12,-.227,.398],[-.227,.074,-.289,.343],[-.26,.039,-.312,.196],[-.308,.018,-.324,.035]]);
   sail(-1,[[.089,.223,.082,.251],[-.057,.214,-.1,.312],[-.148,.182,-.235,.329],[-.219,.093,-.301,.277],[-.28,.034,-.324,.159],[-.314,.016,-.318,.04]]);
 }else if(kind===7){
   sail(1,[[.259,.154,.245,.184],[.181,.201,.172,.291],[.12,.201,.065,.355],[.059,.201,-.072,.392],[-.046,.182,-.188,.371],[-.157,.146,-.287,.299],[-.229,.086,-.341,.172],[-.294,.042,-.325,.054]],33);
   sail(-1,[[.111,.185,.095,.217],[.02,.181,-.085,.342],[-.137,.126,-.244,.293],[-.251,.07,-.351,.149],[-.291,.034,-.336,.046]],28);
 }else if(kind===3&&!light){
   sail(1,[[.189,.102,.17,.136],[.144,.092,.152,.206],[.084,.086,.106,.187],[.046,.075,.041,.156],[.019,.079,.003,.113],[.013,.079,.015,.094]],6);
   sail(1,[[.003,.073,-.012,.121],[-.045,.069,-.087,.147],[-.138,.05,-.215,.113],[-.219,.031,-.251,.079],[-.253,.021,-.257,.048]],14);
   sail(-1,[[-.011,.056,-.053,.091],[-.091,.043,-.129,.111],[-.21,.022,-.256,.079],[-.237,.02,-.251,.049]],13);
 }else if(kind===0&&!light){
   sail(1,[[.058,.085,.032,.125],[.027,.079,-.024,.167],[.011,.078,-.043,.134],[-.014,.076,-.064,.108],[-.046,.074,-.061,.091]],6);
   sail(1,[[-.08,.067,-.096,.103],[-.119,.052,-.159,.115],[-.169,.038,-.206,.087],[-.208,.029,-.235,.059],[-.234,.026,-.241,.037]],13);
   sail(-1,[[.011,.069,-.016,.089],[-.059,.048,-.096,.103],[-.123,.043,-.191,.085],[-.195,.026,-.243,.056],[-.233,.018,-.242,.031]],18);
 }else if(isT){
   sail(1,[[.255,.139,.253,.189],[.118,.182,.113,.262],[-.04,.15,-.132,.273],[-.161,.132,-.275,.217],[-.259,.069,-.318,.148],[-.3,.039,-.298,.046]]);
   sail(-1,[[.105,.176,.098,.218],[-.026,.163,-.061,.226],[-.17,.091,-.231,.206],[-.252,.048,-.334,.125],[-.295,.033,-.298,.034]]);
 }else if(lamp){
   sail(1,[[.164,.16,.155,.18],[.144,.163,.08,.25],[.096,.16,.041,.239],[.058,.161,.011,.189]]);
   sail(1,[[.009,.159,.0,.18],[-.034,.151,-.096,.213],[-.119,.109,-.18,.163],[-.183,.081,-.237,.123],[-.235,.059,-.256,.077]]);
   sail(-1,[[-.038,.116,-.081,.141],[-.103,.084,-.179,.179],[-.174,.061,-.224,.123],[-.212,.05,-.247,.089]]);
 }else{
   const k=kind>=4?1.42:1;
   sail(1,[[.155,.081*k,.146,.118*k],[.096,.085*k,kind===6?-.14:.027,(kind===6?.249:.168)*k],[.036,.081*k,-.03,.151*k],[-.04,.066*k,-.104,.113*k],[-.117,.042*k,-.174,.099*k],[-.208,.026*k,-.235,.044*k],[-.24,.026*k,-.24,.034*k]]);
   sail(-1,[[-.016,.056*k,-.029,.076*k],[-.081,.045*k,-.12,.103*k],[-.167,.025*k,-.218,.078*k],[-.211,.024*k,-.239,.034*k]]);
 }
 for(const side of [-1,1]){
   const h=isC?.151:kind===0?.207:kind===3?.172:.182;
   const yRoot=isC?-.046:kind===3?-.027:-.017;
   const z=widthAt(h-.009,yRoot);
   const rays=kind===3?16:isT?15:14;
   if(!light){
     // The rays spring from a short, fleshy insertion behind the gill
     // cover. Its outer surface falls back under the surrounding scales.
     const root=(u,j)=>{
       const a=u*TAU;
       const y=yRoot-.003+j*Math.sin(a)*.035;
       const x=h-.01+.013*j*Math.cos(a)-.44*(y-yRoot);
       const height=widthAt(x,y)+.00426*(1-j*j)-.0024*j;
       return v(x,y,height*side);
     };
     skin(body,27,10,15,(u,f)=>{
       const a=root(u+.001,f).sub(root(u-.001,f));
       const b=root(u,f+.001).sub(root(u,f-.001));
       const n=b.cross(a).normalize().multiplyScalar(side);
       if(f<.01)n.set(.08,-.06,side).normalize();
       return [root(u,f),n,u,f,side];
     });
   }
   skin(fin,light?4:rays*5,light?3:22,8,(u,w)=>{
    const finger=Math.pow(Math.sin(PI*(.025+.913*u)),.65);
    const spread=(.072+.162*finger+.058*u-.0037*Math.cos(TAU*rays*u))*(kind===0?.79:kind===3?.83:1);
    const span=spread*w;
    const fan=(isT?.145:kind===0?.08:kind===3?.103:.122);
    const y=yRoot+(.041+fan*w)*(u-.58)-w*w*.017+.013*w*(1.-w)*finger;
    const lateral=z+(light?-.003:.0002)+span*(.311+.096*finger)+.0022*sinRidge(u,w,rays);
    const p=v(h-span*.851-.018*u+.016*w*w*u,y,lateral*side);
    return [p,v(.42+.182*Math.sin(w*2.),-.26+.39*u,side).normalize(),u,w,side];
   });
   if(!light){
     let a=isC?.128:kind===0?.077:.114,k=isC?.196:isT?.179:kind===3?.061:.078;
     skin(fin,29,11,9,(u,w)=>{
       let L=(1.-u*.66)*w;
       let p=v(a-.146*L-u*.043,-k-(isC?.144:kind===0?.054:kind===3?.049:.082)*L+.014*u,side*(.013+.027*w));
       return [p,v(.09,-.13,side).normalize(),u,w,side];
     });
   }
 }
}
// Hold the attachment still. Spread and cup the pectorals for braking,
// twist them on the recovery stroke and delay the tips behind the base.
export const articulate=/*glsl*/`
 if(feature.x==8.){
   float reach=feature.z,u=feature.y;
   float pivot=kind==1.?.151:kind==0.?.207:kind==3.?.172:.182;
   float phase=t*1.047+side*(.27+.43*brake)-reach*(.68+.45*u);
   float spread=.035+(.38+.046*side)*brake+(.192+.15*brake)*sin(phase);
   float cup=.14*(u-.52)*cos(phase-.31)+.092*sin(phase+u*2.31)*reach;
   float angle=spread+cup;
   float ca=cos(angle),sa=sin(angle);
   float arm=max(0.,pivot-.018*u-p.x);
   float rise=.424*arm;
   p.x+=arm*(1.-ca)+rise*sa;
   p.z+=side*(arm*sa+rise*(ca-1.));
   float flex=cos(phase-.27);
   p.y+=arm*(.217*flex+.097*sin(phase+2.6*u));
   p.y+=reach*(u-.56)*(.018*brake-.026*speed+.017*flex);
   float nx=ca*n.x+sa*side*n.z;
   n.z=ca*n.z-sa*side*n.x;
   n.x=nx;n.y+=.19*flex+.13*sin(phase+u*3.12);
 }else if(feature.x==5.){
   float k=t+p.x*7.9,edge=feature.z*feature.z;
   p.z+=edge*(.019*cos(k)+.006*sin(k+2.71*feature.y));
   p.y*=1.+feature.z*(.047*sin(t-.57)+.108*brake-.052*speed);
   n.x+=.142*cos(k);n.y-=.087*sin(k+2.71*feature.y)*edge;
 }else if(feature.x>=6.&&feature.x<10.){
   float k=10.*p.x+t;
   float trailing=feature.z*(.59+.41*feature.z);
   float signFin=feature.x==7.?-1.:1.;
   p.z+=(.009*sin(k)+.002*sin(22.*p.x+1.35*t))*trailing;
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
 float count=part==8.?(kind==3.?16.:kind==2.||kind==7.?15.:14.):part==9.?7.:tag.w;
 float coord=u*count;
 float pixel=clamp(fwidth(coord),.002,2.);
 float family=floor(coord),seed=hash(vec2(family,part+kind));
 float spread=fract(coord)-.5;
 float s=sin(3.14159265*r);
 float bend=(.057*sin(8.7*u+5.2*r)+.027*sin(24.*u-.17+14.*r))*s;
 float track=spread+bend+.016*salt.z;
 float bone=part==8.?.47:part==5.?.538:part==9.?.633:.649;
 bone+=.15*(seed-.5);
 // A few rays at the front of each sail are uninterrupted spines.
 float fork=(part==6.||part==7.?smoothstep(.216,.366,u):1.)*smoothstep(bone,bone+.302,r);
 float split=.216*fork;
 float gap=abs(track)-split;
 float taper=mix(.106,.024,smoothstep(.029,.94,r))*(1.-.31*fork);
 float aa=.7*pixel+.008;
 float core=ribMask(gap,taper,aa);
 float path=r*mix(15.,38.,seed)+.19*sin(u*11.)+2.1*seed;
 float joint=.48*ribMask(fract(path)-.5,.051,.054)*(1.-smoothstep(.14,.74,fwidth(path)))*smoothstep(.18,.47,r);
 float clear=1.-smoothstep(.19,.948,pixel);
 float vein=mix(mix(.169,.072,r),core*(1.-joint),clear);
 float flare=ribMask(gap,taper*.33,aa)*clear;
 float ridges=(.47+.23*seed)*vein+.24*flare;
 vec3 raw=cross(dFdx(P),dFdy(P));
 vec3 geo=raw*inversesqrt(max(dot(raw,raw),1.e-30));
 geo=dot(n,geo)<0.?-geo:geo;
 float fold=sin(6.2831853*track)*clear;
 n=normalize(mix(n,geo,.54)+vec3(.049*fold,.036*fold,.011*s));
 if(dot(n,V)<.0)n=-n;
 float rim=sq(1.-sat(dot(n,V)));
 float edge=band(r,.98,.012,.019);
 float fibre=.064*cos(6.2831853*(path*.87+spread*.1))*clear*(1.-smoothstep(.19,.69,fwidth(path)));
 float onEdge=smoothstep(.846,.99,r);
 float color=.952+.146*salt.z+fibre+(.431-.217*onEdge)*ridges-.038*fold;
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
 float transmit=pow(sat(dot(-V,sun)),4.);
 float light=pow(sat(dot(n,H)),46.);
 sheen=vec3(.39,.64,.748)*(light*(.186+.527*ridges)+(.053+.254*transmit)*vein*(.49+rim));
 sheen+=vec3(.171,.273,.381)*edge*rim;
}
`;
