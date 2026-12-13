import * as T from 'three';
import {v,unit,rng,TAU,PI,meshData,mix,clamp,sat,smooth,col,put,blendAlpha} from './base.js';
import {common,lens,marine} from './light.js';

// Cross sections from caudal peduncle toward snout, in body lengths.
// x, back line, belly line, half thickness.
const silver=[
 [-.319,.021,-.019,.011],[-.27,.029,-.022,.015],[-.215,.043,-.032,.022],
 [-.138,.068,-.054,.036],[-.035,.097,-.076,.055],[.055,.111,-.091,.063],
 [.143,.115,-.097,.066],[.239,.11,-.091,.062],[.319,.090,-.074,.056],
 [.382,.062,-.052,.045],[.443,.034,-.026,.028],[.484,.024,-.015,.016],[.497,.018,-.003,.003]];
const copper=[
 [-.347,.041,-.035,.011],[-.31,.048,-.048,.022],[-.269,.105,-.121,.032],
 [-.23,.172,-.169,.049],[-.144,.249,-.231,.057],[-.049,.299,-.256,.067],
 [.046,.317,-.257,.071],[.122,.299,-.237,.068],[.194,.251,-.21,.058],
 [.264,.184,-.162,.048],[.313,.113,-.122,.039],[.344,.053,-.097,.031],
 [.374,-.003,-.068,.022],[.409,-.017,-.056,.016],[.456,-.016,-.047,.013],[.483,-.009,-.04,.012],[.497,-.012,-.037,.01]];
const tang=[
 [-.35,.031,-.032,.011],[-.313,.051,-.05,.016],[-.274,.102,-.099,.029],
 [-.201,.171,-.15,.046],[-.084,.211,-.191,.06],[.041,.224,-.211,.07],
 [.174,.216,-.207,.075],[.293,.18,-.176,.064],[.369,.126,-.13,.056],
 [.424,.066,-.096,.033],[.465,.011,-.07,.021],[.493,-.024,-.053,.009]];
const perch=[
 [-.33,.031,-.029,.013],[-.217,.051,-.038,.023],[-.08,.077,-.061,.04],
 [.091,.101,-.079,.069],[.219,.118,-.091,.089],[.328,.117,-.092,.093],
 [.419,.092,-.07,.078],[.471,.056,-.043,.053],[.491,.037,-.024,.024]];
const small=[
 [-.35,.023,-.022,.012],[-.257,.046,-.04,.022],[-.191,.106,-.089,.045],
 [-.093,.15,-.13,.064],[.065,.17,-.148,.078],[.18,.166,-.143,.073],
 [.31,.124,-.102,.062],[.408,.063,-.049,.044],[.482,.022,-.014,.021],[.499,.013,.001,.005]];
const lantern=[
 [-.332,.029,-.03,.014],[-.274,.047,-.044,.022],[-.191,.088,-.081,.041],[-.106,.139,-.118,.058],
 [.007,.177,-.143,.079],[.156,.179,-.147,.091],[.257,.159,-.124,.092],[.365,.125,-.092,.077],
 [.432,.063,-.062,.057],[.482,.021,-.022,.029],[.496,.009,-.011,.009]];
const dims=[
 [silver,[.368,.021,.032]], [copper,[.312,.046,.029]], [tang,[.342,.069,.031]], [perch,[.344,.094,.036]],
 [small,[.33,.041,.042]], [small,[.33,.042,.041]], [small,[.312,.055,.055]], [tang,[.352,.056,.031]], [lantern,[.328,.052,.066]]];
const cache=new Map();
function profile(rows,u){
  const x=clamp(u,0,.999999)*(rows.length-1), i=x|0,t=x-i;
  const A=rows[Math.max(0,i-1)],B=rows[i],C=rows[i+1],D=rows[Math.min(i+2,rows.length-1)];
  return B.map((b,j)=>b+t*.5*(C[j]-A[j]+t*(2*A[j]-5*b+4*C[j]-D[j]+t*(3*(b-C[j])+D[j]-A[j]))));
}
// Height of the flank at a point in fish-local space. The cleaner uses the
// same body section and swimming wave as the vertex program.
export function flank(fish,x,y){
 const rows=dims[fish.kind][0],s=fish.size;
 x/=s;y/=s;
 let lo=0,hi=1;
 for(let n=0;n<12;n++){
   const u=(hi+lo)/2;
   if(profile(rows,u)[0]<x)lo=u;else hi=u;
 }
 const [,a,b,r]=profile(rows,(lo+hi)*.5);
 let c=clamp(2*(y-b)/(a-b)-1,-1,1);
 let z=r*Math.sqrt(1-c*c)*(1+.12*c);
 z*=1.+.028*Math.sin((y-.028)*34)*smooth(.33,-.01,x);
 const U=fish.uniforms,t=U.finPhase.value;
 const wave=(.017+.077*U.speed.value)*Math.sin(t+x*8.1)+.16*U.bend.value;
 return s*(z+wave*smooth(-.26,.50,-x)+.0057*Math.sin(t+x*4.2));
}
export function makeModel(kind,light){
 const id=kind+':'+light;if(cache.has(id))return cache.get(id);
 const [rows,eye]=dims[kind];
 const isC=kind===1,isT=kind===2||kind===7,lamp=kind===8;
 const data=()=>({p:[],i:[],n:[],meta:[]});
 const body=data(),fin=data();
 function skin(d,X,Y,region,fn){
   let k=d.p.length/3;
   for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){
     let u=i/X,q=j/Y;let [p,n,r=u,w=q,side=0]=fn(u,q);
     d.p.push(p.x,p.y,p.z);d.n.push(n.x,n.y,n.z);d.meta.push(region,r,w,side);
     if(i&&j){
      const idx=k+j*(X+1)+i;
      d.i.push(idx-X-2,idx-X-1,idx,idx-X-2,idx,idx-1);
     }
   }
 }
 function trunk(u,w){
   let [x,top,bot,width]=profile(rows,u);
   let a=w*TAU,c=Math.cos(a),s=Math.sin(a);
   let y=mix(bot,top,.5+.5*c);
   let z=width*s*(1+.12*c);
   if(!light){
     // Narrow the caudal stalk and sink the mouth into the short premaxilla.
     let taper=smooth(.92,1,u);
     y=mix(y,(top+bot)*.5,taper*.51);
     z*=1.-taper*.36;
     z*=1.+.028*Math.sin((y-.028)*34)*smooth(.33,-.01,x);
     z*=1.-.12*Math.exp(-sq((y-eye[1])/(1.42*eye[2]))-sq((x-eye[0])/(1.48*eye[2])));
     if(isC)z*=1.-.075*Math.exp(-sq((x-.18)*27))*smooth(.19,.074,Math.abs(y));
   }
   return v(x,y,z);
 }
 function widthAt(x,y){
   let a=0,b=1;for(let j=0;j<16;j++){
     let m=(a+b)/2;if(profile(rows,m)[0]<x)a=m;else b=m;
   }
   const [,t,d,w]=profile(rows,(a+b)*.5);let c=clamp(2*(y-d)/(t-d)-1,-1,1);
   return w*Math.sqrt(1-c*c)*(1+.12*c);
 }
 skin(body,lamp?25:light?10:81,lamp?16:light?8:48,0,(s,t)=>{
   let p=trunk(s,t),a=trunk(s+.0003,t).sub(trunk(s-.0003,t)),b=trunk(s,t+.0003).sub(trunk(s,t-.0003));
   let n=b.cross(a).normalize();
   return [p,n];
 });
 function oval(x,y,z,w,h,b,region,side=1){
   skin(body,lamp?16:light?7:20,lamp?9:light?4:12,region,(i,j)=>{
     let a=i*TAU,c=Math.cos(j*PI),s=Math.sin(j*PI);
     let n=v(s*Math.cos(a),c,s*Math.sin(a));
     let p=v(x+w*n.x,y+h*n.y,z+b*n.z);
     return [p,v(n.x/w,n.y/h,n.z/b).normalize(),n.x,n.y,side];
   });
 }
 const [ex,ey,er]=eye;
 for(const side of [-1,1]){
   const z=widthAt(ex,ey);
   oval(ex,ey,side*z*(light?1:.904),er*1.07,er*1.02,er*.543,1,side);
   if(lamp){
     // The subocular organ follows the cheek and tapers toward the snout.
     // A small dark rim masks it when this individual changes course.
     skin(body,16,6,10,(u,f)=>{
       const k=u*2-1,t=f*2-1;
       const x=ex-.007+k*.058,y=-.039+.007*k*k+.007*k+.023*t*Math.sqrt(Math.max(0,1.-k*k));
       const z=widthAt(x,y)+.004+.012*(1.-k*k)*(1.-t*t);
       return [v(x,y,side*z),v(.22+.68*k,-.14+.65*t,side).normalize(),k,t,side];
     });
   }
   if(!light){
     const x=isC?.177:kind===0?.247:.218;
     const size=isC?.253:kind===0?.132:.211;
     skin(body,16,26,2,(u,f)=>{
       let a=x+u*.086+sq(f-.55)*.156;
       let b=size*(f-.55)+(isC?-.018:-.005);
       let c=widthAt(a,b)-.0042+.0105*(1.-u)*Math.pow(Math.sin(PI*f),.52);
       let dx=(widthAt(a-.001,b)-widthAt(a+.001,b))*500,dy=(widthAt(a,b-.001)-widthAt(a,b+.001))*500;
       return [v(a,b,c*side),v(dx+.124*(1-u),dy,side).normalize(),u,f,side];
     });
     const lip=rows.at(-1), lipY=(lip[1]+lip[2])*.5;
     if(kind!==0)oval(lip[0]-.012+(side>0?.001:0),lipY+side*(isC?.0061:.0051),0,isC?.016:.017,isC?.0064:.0054,isC?.0108:.0115,3,side);
     oval(ex+.037,ey-.016,widthAt(ex+.037,ey-.016)*side,.0037,.0027,.0027,4,side);
   }
 }
 // The tail is a fan of separate tapered rays, joined by thin tissue.
 const root=rows[0][0]+.017,tailH=isC?.118:isT?.148:kind===3?.08:kind===6?.23:.146;
 skin(fin,light?5:18,light?10:64,5,(u,j)=>{
   let t=j*2-1,h=Math.abs(t),fork=kind===0?.124:isC?-.019:isT?.047:kind===3?-.032:.091;
   let p=v(mix(root,(isC?-.476:-.51)+fork*(1.-Math.pow(h,1.72))+.0028*Math.cos(j*PI*42)+.0035*Math.sin(j*15),u),
      mix((isC?.039:.022)*t,tailH*t*(1.-.049*sq(h)),u),.011*Math.sin(u*3.1)*(1.-.29*h));
   return [p,v(.06,-.07*t,1).normalize(),j,u,0];
 });
 function sail(sign,xs){
   skin(fin,lamp?18:light?8:92,lamp?5:light?2:12,sign>0?6:7,(u,w)=>{
     const [x,y,a,b]=profile(xs,u);
     let spines=(isC?.0058:.0028)*Math.sin(u*63.*PI+.8)*(1.-.64*u)+.0016*Math.sin(u*32);
     let notch=isC&&sign>0?.049*Math.exp(-sq((u-.53)*41)):0;
     let p=v(mix(x,a,w),sign*mix(y,b-notch+spines,w),Math.sin(u*7.4+w*3.)*.006*w);
     return [p,v(0,.046*sign,1).normalize(),u,w,sign];
   });
 }
 if(isC){
   sail(1,[[.20,.235,.20,.252],[.134,.251,.142,.329],[.07,.262,.062,.36],[-.014,.25,-.036,.392],[-.107,.196,-.147,.407],[-.175,.12,-.227,.398],[-.227,.074,-.289,.343],[-.26,.039,-.312,.196],[-.308,.018,-.324,.035]]);
   sail(-1,[[.089,.223,.082,.251],[-.057,.214,-.1,.312],[-.148,.182,-.235,.329],[-.219,.093,-.301,.277],[-.28,.034,-.324,.159],[-.314,.016,-.318,.04]]);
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
   const h=isC?.159:kind===0?.209:.194;
   const z=widthAt(h,0);
   skin(fin,light?4:31,light?3:14,8,(u,w)=>{
    const span=(.086+.163*Math.pow(Math.sin(PI*(.033+.93*u)),.57)+.038*u-.004*Math.cos(PI*u*28))*w;
    let y=(isC?-.052:-.019)+(.034+(isT?.149:.127)*w)*(u-.57)-w*w*.016;
    let p=v(h-span*.79-.018*u,y,(z-.002+span*(.316+.08*Math.sin(u*PI)))*side);
    return [p,v(.41+.218*Math.sin(w*2.),-.26+.42*u,side).normalize(),u,w,side];
   });
   if(!light){
     let a=isC?.128:kind===0?.086:.114,k=isC?.209:isT?.184:kind===3?.068:.12;
     skin(fin,13,6,9,(u,w)=>{
       let L=(1.-u*.66)*w;
       let p=v(a-.154*L-u*.043,-k-(isC?.149:.073)*L+.014*u,side*(.014+.019*w));
       return [p,v(.09,-.13,side).normalize(),u,w,side];
     });
   }
 }
 const finish=d=>meshData(d.p,d.i,d.n,null,{feature:[d.meta,4]});
 const model={body:finish(body),fin:finish(fin)};cache.set(id,model);return model;
}
const sq=x=>x*x;

const swim=common+lens+`
attribute vec4 feature;
uniform float finPhase,speed,kind,brake,bend;
#ifdef USE_INSTANCING
 attribute vec3 schoolInfo;
#endif
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
void main(){
 local=position;tag=feature;
 vec3 p=position,n=normal;
 float t=finPhase;
 schooling=vec3(0.);
 #ifdef USE_INSTANCING
  schooling=schoolInfo;t+=schoolInfo.x*46.+sin(time*1.46+schoolInfo.x*5.)*.38;
 #endif
 float h=smoothstep(-.26,.50,-p.x);
 float side=feature.w;
 if(kind==3.&&p.x>.415&&feature.x<4.){
   float sift=smoothstep(.36,.495,p.x)*(.16+.84*pow(.5+.5*cos(time*2.36),2.));
   p.y+=sift*.026*sign(p.y-.01);
 }
 if(feature.x==8.){
   float k=sin(t*1.074+side*.47);
   float reach=feature.z;
   float paddle=reach*(.011+.052*brake+.036*k)+.016*reach*reach*sin(t*1.074+side*.47-2.3);
   p.x+=paddle*.73;
   p.z+=paddle*side;
   p.y+=reach*.048*cos(t*1.074+side*.47-reach*.67)+reach*.011*sin(feature.y*3.+t*1.22);
   n.x+=.38*k;
 }else if(feature.x==2.){
   p.z+=side*(.0025+.0025*sin(time*6.1+speed))*(1.-feature.y)*sin(3.14159*feature.z);
 }else if(feature.x==3.){
   p.y+=.0021*side*(.5+.5*sin(time*6.1+speed));
 }else if(feature.x==5.){
   p.z+=.021*feature.z*feature.z*cos(t+p.x*7.9);
   p.y*=1.+.087*feature.z*sin(t-.57);
   n.x+=.11*cos(t+p.x*7.9);
 }else if(feature.x>=6.&&feature.x<10.){
   p.z+=(.009*sin(10.*p.x+t)+.002*sin(22.*p.x+1.35*t))*feature.z;
   n.x+=.097*cos(10.*p.x+t)*feature.z;
 }
 float s=sin(t+p.x*8.1);
 float wave=(.017+.077*speed)*s+.16*bend;
 p.z+=wave*h+.0057*sin(t+p.x*4.2);
 p.x+=wave*wave*h*.69;
 n.x+=n.z*h*(wave*1.59-(.017+.077*speed)*8.1*cos(t+p.x*8.1));
 #ifdef USE_INSTANCING
 P=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
 N=normalize(mat3(modelMatrix*instanceMatrix)*n);
 #else
 P=(modelMatrix*vec4(p,1.)).xyz;
 N=normalize(mat3(modelMatrix)*n);
 #endif
 gl_Position=projectWet(P);
}`;

const colorFish=common+'\n#define SWIMMER\n'+marine+`
uniform float finPhase,kind,variant,visibility;
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
float band(float f,float x,float width,float s){
 return 1.-smoothstep(width-s,width+s,abs(f-x));
}
vec3 skinColor(vec2 p,float part,float r,vec3 n,vec3 V){
 float x=p.x,y=p.y;
 float shade=1.-.163*smoothstep(.00,.135,y);
 vec3 milk=vec3(1.05,1.02,.82);
 vec3 gold=vec3(1.54,.47,.012);
 vec3 black=vec3(.006,.012,.021);
 vec3 c=milk;
 if(kind==0.){
   c=mix(vec3(.24,.39,.51),vec3(.76,.94,.99),smoothstep(-.07,-.008,y));
   c=mix(c,vec3(.056,.18,.225),smoothstep(.013,.092,y));
   c=mix(c,vec3(.76,.68,.38),.72*band(y,.025+.018*sin(x*5.7),.005,.004));
   c+=vec3(.16,.17,.22)*band(y,.014+.015*sin(x*4.6),.004,.002);
   c+=vec3(.27,.25,.15)*sq(sin(dot(n,V)*6.+x*15.))*.56;
   c*=1.-.51*band(y,.047,.014,.008)*band(x,.207,.015,.008);
   c*=1.-.87*band(y,.003+.151*(x-.444),.002,.0021)*smoothstep(.423,.462,x);
   if(part>4.5)c=mix(c,vec3(.36,.52,.63),.46);
 }else if(kind==1.){
   float a=x-.154*y+.205*y*y+.006*sin(12.*x+5.*y)+.012*sin(6.*y-9.*x);
   c=mix(vec3(1.,1.08,.97),vec3(.78,.89,.81),smoothstep(.13,.32,y));
   float b=band(a,.304,.017,.003)+band(a,.185,.027,.004)+band(a,.028,.035,.003)+band(a,-.157,.053,.005);
   float edges=band(a,.304,.021,.003)+band(a,.185,.033,.003)+band(a,.028,.041,.003)+band(a,-.157,.059,.004);
   c=mix(c,vec3(.245,.13,.042),sat(edges));
   c=mix(c,mix(vec3(1.2,.21,.008),gold,.4+.42*sin(12.*y+1.)),sat(b));
   float yellow=smoothstep(.182,.294,abs(y)+max(0.,-x-.115)*.41)*(1.-smoothstep(-.187,.095,x));
   c=mix(c,gold,yellow);
   c=mix(c,vec3(1.31,.59,.023),smoothstep(.342,.449,x));
   c=mix(c,black,band(x,-.315,.012,.003));
   float spot=length((p-vec2(-.192,.254))*vec2(1.07,.97));
   c=mix(c,vec3(.68,.93,1.09),1.-smoothstep(.051,.058,spot));
   c=mix(c,black,1.-smoothstep(.042,.046,spot));
   c=mix(c,vec3(.62,.172,.038),smoothstep(.459,.506,x));
   if(part==5.)c=mix(vec3(.8,.72,.44),vec3(.78,.87,.98),smoothstep(.01,.19,tag.z));
   if(part==8.)c=vec3(.65,.71,.69);
   if(part==6.||part==7.){
     c=mix(c,gold,smoothstep(.39,.87,r)*.37);
     c=mix(c,vec3(.035,.075,.103),smoothstep(.91,.953,r));
     c=mix(c,vec3(.92,.78,.55),smoothstep(.967,.998,r));
   }
   if(part==9.)c=gold;
   if(part==6.||part==7.){
     c=mix(c,gold,.89*band(r,.929,.065,.012));
     c=mix(c,vec3(.87,1.,1.1),.72*band(r,.85,.016,.008));
   }
 }else if(kind==2.){
   c=mix(vec3(.018,.105,.76),vec3(.027,.29,1.28),smoothstep(-.11,.21,y));
   float a=.069+.055*sin(x*5.+1.4);
   float width=.031+smoothstep(.34,-.16,x)*.061;
   float mark=band(y,a,width,.006)*smoothstep(.392,.278,x);
   float hook=band(y,-.031+.44*sq(x+.031),.056,.006)*smoothstep(.087,.004,x);
   c=mix(c,black,sat(mark+hook));
   c=mix(c,vec3(.04,.29,1.26),1.-smoothstep(.068,.075,length((p-vec2(-.047,.054))*vec2(.47,1.25))));
   if(part==5.||x<-.208)c=mix(c,vec3(1.59,.97,.018),smoothstep(.218,.242,-x-abs(y)*1.53));
   if(part==8.)c=mix(vec3(.08,.14,.34),vec3(1.25,.83,.032),smoothstep(.68,.89,r));
   if(part==6.||part==7.)c=mix(c,black,.84*band(r,.8,.078,.017));
   c=mix(c,vec3(.16,.64,1.31),.19*band(y,.007+.123*x-.21*sq(x),.0019,.002)*smoothstep(.39,.21,x));
 }else if(kind==3.){
   c=mix(vec3(.764,.481,.21),vec3(.86,.824,.68),1.-smoothstep(-.036,.083,y));
   float dotrow=length(vec2((fract(8.8*x+.26)-.5)*.109,y-.034*sin(x*21.)));
   c=mix(c,vec3(.61,.17,.014),1.-smoothstep(.021,.028,dotrow));
   c+=vec3(.041,.219,.382)*band(y,.065-.012*cos(38.*x),.003,.003);
   float tooth=length(vec2(.122*(fract(7.6*x+.5)-.5),y+.026-.012*sin(15.*x)));
   c=mix(c,vec3(.327,.121,.008),.86*(1.-smoothstep(.002,.0074,tooth)));
   c=mix(c,vec3(.59,.183,.027),.73*band(y,.054,.023,.017)*(1.-smoothstep(.023,.047,abs(fract(6.46*x+.147)-.5))));
   c+=vec3(.03,.064,.21)*band(length((p-vec2(.353,.098))*vec2(1.,.87)),.036,.004,.003);
   c*=1.-.86*band(y,.006+.24*(x-.437),.0028,.003)*smoothstep(.407,.448,x);
 }else if(kind==4.){
   c=mix(vec3(1.36,.47,.024),vec3(1.11,.036,.084),smoothstep(-.16,.146,y));
   c=mix(c,vec3(.84,.092,.34),variant*.56);
   c=mix(c,vec3(.86,.11,.48),band(y,.42*x-.105,.011,.009)*smoothstep(.09,.2,x));
   if(part==5.)c=mix(c,vec3(1.24,.67,.023),.59);
 }else if(kind==5.){
   c=mix(vec3(.19,.73,.74),vec3(.025,.31,.54),smoothstep(-.034,.08,y));
   c+=vec3(.17,.33,.45)*band(y,.027,.022,.017);
   if(part>=5.)c*=vec3(.45,.94,1.2);
 }else if(kind==6.){
   c=vec3(.69,.71,.68);
   float bands=band(x,.307,.029,.004)+band(x,.102,.047,.006)+band(x,-.201,.059,.006);
   if(part>=5.)bands+=.86;
   c=mix(c,black,sat(bands));
   c+=.72*peak(12.*length(fract(p*vec2(21.,16.)+.5)-.5));
 }else if(kind==8.){
   c=mix(vec3(.129,.158,.171),vec3(.021,.031,.051),smoothstep(-.14,.093,y));
   c+=vec3(.042,.097,.132)*band(y,.022+.041*cos(7.*x),.004,.003);
   c+=vec3(.076,.112,.132)*band(y,.006+.19*(x-.461),.003,.004)*smoothstep(.36,.446,x);
   if(part>=5.)c+=vec3(.061,.117,.167)*(.27+smoothstep(.74,1.,r));
 }else{
   c=mix(vec3(1.38,.63,.008),vec3(1.48,.99,.091),smoothstep(-.18,.06,y));
   c+=vec3(.09,.19,.41)*band(y,.008,.013,.005);
   if(part>=5.)c=mix(c,gold,.47);
 }
 return c*shade;
}
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 vec2 p=local.xy;
 float part=floor(tag.x+.5),u=tag.y,r=tag.z;
 // Pigment follows the rows of scales. Low-frequency variation remains at distance.
 vec3 seedling=texture2D(stone,p*.86+vec2(variant,kind*.435)).rgb-.5;
 vec3 salt=texture2D(stone,p*4.5+vec2(variant,kind*.637)).rgb-.5;
 vec2 wobble=(.0049*seedling.xy+.0021*salt.yz);
 vec3 c=skinColor(p+wobble,part,r,n,V);
 c*=1.+.19*seedling.z+.083*salt.y+.23*salt.z;
 float alpha=1.;
 float shimmer=.0;
 float f=dot(n,V);
 float rim=pow(1.-sat(f),2.);
 vec3 H=normalize(V+sun);
 vec3 sheen=vec3(.0);
 if(part<.5||part==2.){
   vec2 st=(p+.69*wobble)*(kind==2.?vec2(116.,129.):kind==0.?vec2(59.,79.):vec2(78.,86.));
   st.y-=.81*sin(6.3*p.x)+.163*st.x;
   float vis=(1.-smoothstep(.32,.94,length(fwidth(st))))*(1.-smoothstep(.207,.358,p.x));
   float row=floor(st.y);
   st.x+=mod(row,2.)*.5;
   vec2 l=fract(st)-.5;
   // Overlapping posterior margins with a crescent of exposed nacre.
   float scale=l.x+.72*sq(l.y);
   float groove=band(scale,-.269,.042,.056);
   float glint=band(scale,-.166,.069,.071);
   float lit=hash(floor(st));
   float intensity=kind==2.?.84:1.;
   c*=1.+(.26*(lit-.46)-.2*groove+.133*glint+.148*l.y)*vis*intensity;
   shimmer=vis*pow(max(.0,sin(lit*4.+p.y*19.+8.*f)),12.)*smoothstep(.16,.55,l.x+.5);
   c+=vec3(.166,.272,.342)*shimmer*(1.-smoothstep(.24,.48,abs(l.y)))*(kind==0.?1.22:kind==2.?.25:.385);
   vec3 patina=cos(vec3(1.18,2.47,4.27)+12.04*f+24.84*p.y+seedling.x*1.67)*.5+.5;
   c+=vec3(.069,.084,.118)*patina*(.71*rim+.26+.24*seedling.r);
   float cheek=smoothstep(.195,.321,p.x);
   float pores=texture2D(stone,p*1.63).a;
   c*=1.+(pores-.5)*(.32-.08*vis);
   if(kind==2.||kind==1.){
     vec2 eye=kind==1.?vec2(.312,.046):vec2(.342,.069);
     vec2 d=p-eye;float ring=length(d);
     c*=1.-.64*(1.-smoothstep(.027,.041,ring));
     c+=vec3(.21,.25,.23)*band(ring,.033,.0017,.0026)*sat(d.y*23.+.37);
     c*=1.-.26*band(ring,.038,.001,.0017)*sat(-d.y*23.+.38);
     float muscle=sin(175.*ring+4.*atan(d.y,d.x)+salt.r);
     c*=1.+.069*cheek*muscle;
     vec2 lips=kind==1.?vec2(.494,-.025):vec2(.484,-.039);
     float seam=band(p.y,lips.y+.112*(lips.x-p.x)-2.*sq(lips.x-p.x),.0021,.0023);
     c*=1.-.933*seam*smoothstep(lips.x-.046,lips.x-.015,p.x);
     if(kind==2.)c+=vec3(.008,.084,.224)*cheek*sat(.69-4.3*p.y);
   }
   c+=vec3(.027,.079,.126)*rim;
   vec3 gloss=mix(vec3(.16,.39,.53),vec3(1.42,1.28,.93),sat(dot(n,H)));
   float coat=sat(dot(n,H)-.035*seedling.r+.026*salt.z+.011*vis*(lit-.53));
   sheen=gloss*pow(coat,kind==0.?24.:51.)*(kind==0.?1.54:kind==2.?.275:.36);
   sheen+=vec3(.05,.106,.16)*sq(rim)*(.78+.22*sin(71.*p.x+14.*f));
   if(part==2.){
     c*=.31+.69*smoothstep(.014,.076,u);
     c+=vec3(.117,.164,.181)*band(u,.124,.025,.042)*sin(PI*r);
   }
 }else if(part==1.){
   vec2 at=vec2(u,r)+vec2(-.068+.039*sin(time*.52+variant*6.)+.041*tanh(6.*sin(time*.72+variant*3.)),.052*cos(time*.94));
   float k=length(at);if(kind==8.)k*=.879;
   vec3 iris=kind==8.?vec3(.138,.275,.26):kind==2.?vec3(.11,.32,.41):kind==0.?vec3(.65,.71,.46):vec3(1.,.56,.052);
   float angle=atan(at.y,at.x);
   float grain=texture2D(stone,vec2(.246*angle,k*.38)).g-.5;
   float irisK=k+.021*grain;
   c=mix(vec3(.002,.005,.008),iris,smoothstep(.521,.563,irisK)*(1.-smoothstep(.719,.917,irisK)));
   c*=.666+.113*sin(angle*64.+7.1*k)+.103*cos(angle*37.-k*6.)+.78*grain;
   c+=vec3(.21,.29,.33)*band(k,.586,.022,.015)*(.44+grain);
   c*=1.-.83*smoothstep(.79,1.,k);
   c+=vec3(.067,.159,.238)*peak(length(at-vec2(-.21,-.36))/.29);
   c+=vec3(.32,.43,.5)*band(k,.899,.016,.025)*sat(r+.38);
   c+=vec3(.068,.19,.23)*smoothstep(.16,.67,r);
   vec2 window=at-vec2(.211,.335);
   sheen=vec3(1.86,2.24,2.34)*peak(length(window*vec2(.89,1.39))/.104)+vec3(.4,.68,.77)*pow(sat(dot(n,H)),30.);
   sheen+=vec3(.43,.77,1.04)*peak(length(window+vec2(.21,-.03))/.059);
   sheen+=vec3(.066,.12,.159)*peak((at.y-.672+at.x*at.x*.7)/.063);
 }else if(part==3.){c*=.65+.34*r*tag.w;c=mix(c,vec3(.29,.087,.018),kind==1.?.096:.01);}
 else if(part==4.)c*=.17;
 else if(part==10.)c=vec3(.012,.031,.043);
 else{
   float periods=part==5.?20.:part==8.?14.:part==9.?7.:32.;
   float wav=u*periods+.025*sin(r*11.+u*7.)+.061*sin(14.2*u-1.6*r)+.027*salt.x;
   float k=1.-smoothstep(.05,.132,abs(fract(wav)-.5));
   k*=1.-smoothstep(.24,.75,fwidth(wav));
   float silk=1.-smoothstep(.19,.72,fwidth(wav));
   float fork=band(abs(fract(wav)-.5),.16,.031,.084)*smoothstep(.61,.97,r)*silk;
   float rib=.43*k+.17*fork+.093*silk*cos(6.283*wav);
   c*=.94+rib*(.32+.86*r)-.11*silk;
   c*=1.+.063*sin(r*135.+3.*u)*silk;
   c+=vec3(.064,.091,.139)*sat(rib+.08);
   c+=vec3(.084,.136,.18)*band(r,.97,.009,.019);
   float dense=kind==0.?.25:kind==1.?.88:.81;
   if(part==8.||part==5.&&kind==1.)dense=kind==2.?.265:.108;
   alpha=dense+.32*k+.12*fork+.19*(1.-r)+.067*rim;
   if(part==8.)alpha*=.74+.26*sin(PI*u);
   if(part==5.&&kind==1.)alpha*=1.-.4*smoothstep(.9,.993,r);
   if(part==6.||part==7.)alpha+=.38*(1.-r);
   sheen+=vec3(.17,.22,.26)*k*rim;
 }
 vec3 E=illumination(P,n,1.,part==8.||part==5.?.66:part>4.?.391:.247);
 vec3 light=E*c+sheen*(.067+day);
 if(kind==0.&&part<.5)light+=vec3(.24,.35,.38)*sq(1.-abs(n.y))*(.11+day*.28);
 if(kind==3.)light+=c*vec3(.225,.152,.078)*day;
 if(kind==0.)light*=1.+reveal*vec3(1.87,1.52,1.41);
 // The backs go dark before the sun catches a moving line of flanks.
 #ifdef USE_INSTANCING
 if(kind==0.){
   float wave=smoothstep(342.2,345.27,film)*(1.-smoothstep(350.,354.2,film));
   light*=1.-.839*wave*(1.-schooling.y);
   light+=vec3(6.43,5.81,4.32)*schooling.y*(.29+.62*f+.88*pow(sat(dot(n,H)),4.));
 }
 #endif
 if(kind==0.&&schooling.z>.0){
   // A cool backlight from the glowing boundary rolls along the lateral line.
   float side=band(p.y,.026+.011*sin(17.*p.x),.009,.007);
   float coat=.031+rim*.41+.21*side+.31*pow(abs(n.y),5.);
   light+=vec3(.27,1.04,1.48)*schooling.z*coat*(part>=5.?.49:1.);
 }
 if(kind==8.){
   vec3 glowColor=vec3(.204,1.58,1.41);
   float open=schooling.z;
   vec2 org=(p-vec2(.33,-.036))*vec2(10.,21.);
   float bounce=exp(-dot(org,org));
   light+=vec3(.005,.013,.028)*(.19+rim*1.6)+sheen*.157;
   light+=open*glowColor*bounce*(.072+.109*rim);
   if(part==10.){
     float a=1.-smoothstep(-.14,.18,r+1.22-2.42*open);
     a*=(1.-smoothstep(.73,1.,abs(r)))*(1.-smoothstep(.86,1.,abs(u)));
     light+=glowColor*(1.17-.36*u*u+.21*salt.z-.18*r+.079*sin(67.*u+salt.y*2.))*a;
   }
   if(part==1.)light+=glowColor*open*.234*peak(length(vec2(u,r+.71))/.27);
 }
 if(kind==6.)light+=c*vec3(.067,.137,.211)*(1.-day);
 if(kind==1.)light+=c*vec3(.154,.129,.114)*smoothstep(452.,466.,film)*(1.-smoothstep(506.,519.,film))*(1.-day);
 if(kind==0.){
   light+=vec3(.019,.136,.263)*stars*(.21+1.09*rim);
   light+=c*vec3(.091,.134,.177)*smoothstep(438.,443.,film)*(1.-smoothstep(451.,465.,film));
 }
 light*=1.-.29*schooling.x;
 vec4 finalColor=oceanColor(light,P);
 #ifdef IS_FIN
 finalColor.a=clamp(alpha*visibility,.0,1.);
 #endif
 gl_FragColor=finalColor;
}`;
export function buildFish(group,U,kind,size,seed=0,light=false){
 const geo=makeModel(kind,light);
 const uniforms={...U,kind:unit(kind),variant:unit(seed),finPhase:unit(seed*TAU),speed:unit(.42),bend:unit(0),brake:unit(.22),visibility:unit(1)};
 const shader={uniforms,vertexShader:swim,fragmentShader:colorFish,side:T.DoubleSide};
 const root=new T.Group();group.add(root);
 const body=put(root,geo.body,new T.ShaderMaterial(shader),'Flank');
 const fins=put(root,geo.fin,new T.ShaderMaterial(blendAlpha({...shader,defines:{IS_FIN:1},forceSinglePass:true})),'Fins');
 root.scale.setScalar(size);
 // Alpha of the scene target carries focal distance. A separate alpha-only pass
 // keeps a transparent fin in focus with its owner, even when the reef is far behind.
 const distanceMat=new T.ShaderMaterial({...shader,fragmentShader:`varying vec3 P;void main(){gl_FragColor=vec4(.0,.0,.0,distance(P,cameraPosition));}`,
   transparent:true,forceSinglePass:true,depthWrite:false,blending:T.CustomBlending,
   blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor});
 const edge=put(root,geo.fin,distanceMat,'Fin focus');edge.renderOrder=1;
 return {body,fins,edge,root,kind,size,uniforms,seed};
}

export function fishBatch(group,U,kind,count){
 const model=makeModel(kind,true);
 const uniforms={...U,kind:unit(kind),variant:unit(.17),finPhase:unit(0),speed:unit(.58),bend:unit(0),brake:unit(.13),visibility:unit(1)};
 const shader={uniforms,vertexShader:swim,fragmentShader:colorFish,side:T.DoubleSide};
 const info=new T.InstancedBufferAttribute(new Float32Array(count*3),3);
 const a=model.body.clone(),b=model.fin.clone();a.setAttribute('schoolInfo',info);b.setAttribute('schoolInfo',info);
 const body=new T.InstancedMesh(a,new T.ShaderMaterial(shader),count);
 const fins=new T.InstancedMesh(b,new T.ShaderMaterial(blendAlpha({...shader,defines:{IS_FIN:1},forceSinglePass:true})),count);
 body.frustumCulled=fins.frustumCulled=false;
 fins.instanceMatrix=body.instanceMatrix;body.instanceMatrix.setUsage(T.DynamicDrawUsage);info.setUsage(T.DynamicDrawUsage);
 group.add(body,fins);
 return {body,fins,info,uniforms};
}
