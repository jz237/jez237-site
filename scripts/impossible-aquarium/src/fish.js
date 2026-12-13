import {fins as surfaces,articulate,rayLight} from './fins.js';
import * as T from 'three';
import {v,unit,TAU,PI,meshData,mix,clamp,smooth,put,blendAlpha} from './base.js';
import {common,lens,marine} from './light.js';
import {iris} from './eyes.js';
import {nacre} from './scales.js';
import {anatomy,breathe} from './anatomy.js';

import {chain,flex,moveSection} from './spine.js';
import {strokes} from './pectorals.js';
import {plan,arcAt,muscle} from './profiles.js';
import {pigment} from './pigment.js';
const small=[
 [-.35,.023,-.022,.012],[-.257,.046,-.04,.022],[-.191,.106,-.089,.045],
 [-.093,.15,-.13,.064],[.065,.17,-.148,.078],[.18,.166,-.143,.073],
 [.31,.124,-.102,.062],[.408,.063,-.049,.044],[.482,.022,-.014,.021],[.499,.013,.001,.005]];
const lantern=[
 [-.332,.029,-.03,.014],[-.274,.047,-.044,.022],[-.191,.088,-.081,.041],[-.106,.139,-.118,.058],
 [.007,.177,-.143,.079],[.156,.179,-.147,.091],[.257,.159,-.124,.092],[.365,.125,-.092,.077],
 [.432,.063,-.062,.057],[.482,.021,-.022,.029],[.496,.009,-.011,.009]];
const dims=[
 null,null,null,null,
 [small,[.33,.041,.042]], [small,[.33,.042,.041]], [small,[.312,.055,.055]], null,[lantern,[.328,.052,.066]]];
for(const kind of [0,1,2,3,7]){
 const {rows,eye}=plan(kind);dims[kind]=[rows,eye];
}
const cache=new Map();
function profile(rows,u){
  const x=clamp(u,0,.999999)*(rows.length-1), i=x|0,t=x-i;
  const A=rows[Math.max(0,i-1)],B=rows[i],C=rows[i+1],D=rows[Math.min(i+2,rows.length-1)];
  return B.map((b,j)=>b+t*.5*(C[j]-A[j]+t*(2*A[j]-5*b+4*C[j]-D[j]+t*(3*(b-C[j])+D[j]-A[j]))));
}
// The shrimp uses the same section, ventilating gill cover and swimming
// wave as the vertex program. The central body rides above the smooth
// flank. The feet also need the raised surface of the operculum.
const tables=new Map();
export const gillEdge=f=>arcAt(2,f);
export const ventY=y=>(y-plan(2).tissue.mid)/plan(2).tissue.span+.51;
export function flank(fish,x,y,foot=false){
 const rows=dims[fish.kind][0],s=fish.size;
 x/=s;y/=s;
 let lut=tables.get(rows);
 if(!lut){
    lut=Array.from({length:1025},(_,j)=>profile(rows,j/1024));
    tables.set(rows,lut);
 }
 let lo=0,hi=1024;
 while(lo+1<hi){
   const j=(lo+hi)>>1;
   if(lut[j][0]<x)lo=j;else hi=j;
 }
 const A=lut[lo],B=lut[hi],u=clamp((x-A[0])/(B[0]-A[0]),0,1);
 const a=mix(A[1],B[1],u),b=mix(A[2],B[2],u),r=mix(A[3],B[3],u);
 let z=muscle(fish.kind,x,y,a,b,r);
 const [ex,ey,er]=dims[fish.kind][1];
 z*=1.-.097*Math.exp(-(((x-ex)/(1.38*er))**2+((y-ey)/(1.31*er))**2));
 const U=fish.uniforms;
 if(foot&&fish.kind===2){
   const f=ventY(y);
   const line=gillEdge(f);
   const g=Math.max(0,Math.sin(PI*clamp(f,0,1))),edge=g**.62;
   z-=.0034*Math.exp(-(((x-line)/.018)**2))*edge;
   const e=U.time.value,v=U.variant.value;
   const phase=e*5.73+7.36*v+.526*Math.sin(1.687*e+11.12*v)+.24*Math.sin(e*.713+2);
   const breath=.5+.5*Math.sin(phase-1.93);
   const lift=(.0006+.0139*breath*breath*(2.2-1.2*breath))*g**.73;
   const widthAt=Math.max(.01,ex-.012-.013*edge-line);
   // The upper edge also travels a little towards the eye when it opens.
   const advance=lift*(.315+.17*breath*breath*(2.2-1.2*breath));
   const k=clamp((x-line-advance)/Math.max(.01,widthAt-advance),0,1);
   const width=(.0036+.0048*Math.exp(-(((k-.127)/.173)**2)))*(1.-smooth(.107,.91,k));
   const gill=width*edge-.0028*smooth(.55,.982,k)-.0014*(1.-edge)+lift*(1.-k)**2;
   z+=Math.max(0,gill)*smooth(-.001,.001,x-line-advance);
 }
 return s*moveSection(U.vertebrae.value,x,z,1);
}
export function makeModel(kind,light){
 const id=kind+':'+light;if(cache.has(id))return cache.get(id);
 const [rows,eye]=dims[kind];
 const lamp=kind===8;
 const chart=plan(kind),unwrap=chart?.unwrap(profile);
 const data=()=>({p:[],i:[],n:[],meta:[],st:[]});
 const body=data(),fin=data();
 function skin(d,X,Y,region,fn){
   let k=d.p.length/3;
   for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){
     let u=i/X,q=j/Y;let [p,n,r=u,w=q,side=0,uv]=fn(u,q);
     if(unwrap)d.st.push(...(uv||unwrap(p,region)));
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
   return v(x,y,z);
 }
 function widthAt(x,y){
   let a=0,b=1;for(let j=0;j<16;j++){
     let m=(a+b)/2;if(profile(rows,m)[0]<x)a=m;else b=m;
   }
   const [,t,d,w]=profile(rows,(a+b)*.5);let c=clamp(2*(y-d)/(t-d)-1,-1,1);
   return chart?muscle(kind,x,y,t,d,w):w*Math.sqrt(1-c*c)*(1+.12*c);
 }
 let optic;
 if(!light)optic=anatomy(kind,rows,eye,profile,skin,body);
 else{
   skin(body,lamp?25:10,lamp?16:8,0,(s,t)=>{
     let p=trunk(s,t),a=trunk(s+.0003,t).sub(trunk(s-.0003,t)),b=trunk(s,t+.0003).sub(trunk(s,t-.0003));
     return [p,b.cross(a).normalize()];
   });
   const [ex,ey,er]=eye;
   for(const side of [-1,1]){
     const z=widthAt(ex,ey);
     skin(body,lamp?16:7,lamp?9:4,1,(i,j)=>{
       const a=i*TAU,c=Math.cos(j*PI),s=Math.sin(j*PI);
       const n=v(s*Math.cos(a),c,s*Math.sin(a));
       const p=v(ex+er*1.07*n.x,ey+er*1.02*n.y,z*side+er*.543*n.z);
       return [p,v(n.x/1.07,n.y/1.02,n.z/.543).normalize(),n.x,n.y,side];
     });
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
   }
 }
 surfaces(kind,rows,light,profile,widthAt,skin,fin,body);
 const finish=d=>meshData(d.p,d.i,d.n,null,{feature:[d.meta,4],...(chart?{skinST:[d.st,2]}:{})});
 const model={body:finish(body),fin:finish(fin),optic};cache.set(id,model);return model;
}

const swim=common+lens+strokes+flex+`
attribute vec4 feature;
#ifdef STUDY
attribute vec2 skinST;
varying vec2 stPlate;
#endif
uniform float finPhase,speed,kind,brake,bend;
#ifndef SWIM_BATCH
uniform float variant;
uniform vec3 optic;
varying vec3 eyeRay,bodyX,bodyY,skinN;
#endif
#ifdef SWIM_BATCH
 attribute vec3 schoolInfo;
#endif
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
void main(){
 local=position;tag=feature;
 #ifdef STUDY
 stPlate=skinST;
 #endif
 vec3 p=position,n=normal;
 float t=finPhase;
 schooling=vec3(0.);
 #ifdef SWIM_BATCH
  schooling=schoolInfo;t+=schoolInfo.x*46.+sin(time*1.46+schoolInfo.x*5.)*.38;
 #endif
 float h=smoothstep(-.26,.50,-p.x);
 float side=feature.w;
 #ifndef SWIM_BATCH
 `+breathe+`
 #endif
 `+articulate+`
 #ifdef SWIM_BATCH
 float s=sin(t+p.x*8.1);
 float wave=(.017+.077*speed)*s+.16*bend;
 p.z+=wave*h+.0057*sin(t+p.x*4.2);
 p.x+=wave*wave*h*.69;
 n.x+=n.z*h*(wave*1.59-(.017+.077*speed)*8.1*cos(t+p.x*8.1));
 P=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
 N=normalize(mat3(modelMatrix*instanceMatrix)*n);
 #else
 vertebral(p,n);
 P=(modelMatrix*vec4(p,1.)).xyz;
 N=normalize(mat3(modelMatrix)*n);
 vec3 eyeV=(cameraPosition-P)*mat3(modelMatrix);
 eyeV.z*=side;
 vec3 ex=normalize(vec3(optic.z,0.,-optic.x));
 eyeRay=vec3(dot(eyeV,ex),dot(eyeV,cross(optic,ex)),dot(eyeV,optic));
 bodyX=normalize(modelMatrix[0].xyz);
 bodyY=normalize(modelMatrix[1].xyz);
 skinN=n;
 #endif
 gl_Position=projectWet(P);
}`;

const colorFish=common+'\n#define SWIMMER\n'+marine+`
uniform float finPhase,kind,variant,visibility;
#ifdef STUDY
uniform sampler2D study;
#endif
#ifdef CLIENT
uniform vec4 cleaning[24];
float cover(vec3 point,vec3 a,vec3 b,float radius){
 vec3 ax=b-a,d=point-a;
 d-=ax*sat(dot(d,ax)/max(.000001,dot(ax,ax)));
 return radius*radius/(.58*radius*radius+dot(d,d));
}
float clientShade(vec3 p){
 vec3 delta=p-cleaning[0].xyz;
 if(cleaning[0].w<.001||dot(delta,delta)>.0081)return 1.;
 // The broad body and raised abdomen remove some skylight. The narrow,
 // moving feet and pincers shade the last millimetres of the approach.
 float body=cover(p,cleaning[0].xyz,cleaning[1].xyz,.0148);
 body+=.49*cover(p,cleaning[1].xyz,cleaning[2].xyz,.00791);
 float dark=0.;
 for(int i=4;i<24;i+=2){
    vec4 a=cleaning[i],b=cleaning[i+1];
    dark+=cover(p,a.xyz,b.xyz,a.w);
 }
 float shadow=1.-exp(-1.419*body-1.239*dark);
 return 1.-cleaning[0].w*.91*shadow;
}
#endif
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
float band(float f,float x,float width,float s){
 return 1.-smoothstep(width-s,width+s,abs(f-x));
}
`+nacre+rayLight+iris+pigment+`
vec3 skinColor(vec2 p,float part,float r,vec3 n,vec3 V){
 float x=p.x,y=p.y;
 float shade=1.-.207*smoothstep(.00,.135,y);
 vec3 milk=vec3(1.05,1.02,.82);
 vec3 gold=vec3(1.33,.383,.008);
 vec3 black=vec3(.006,.012,.021);
 vec3 c=milk;
 if(kind==0.){
   c=mix(vec3(.24,.39,.51),vec3(.76,.94,.99),smoothstep(-.07,-.008,y));
   c=mix(c,vec3(.056,.18,.225),smoothstep(.013,.092,y));
   c=mix(c,vec3(.76,.68,.38),.72*band(y,.025+.018*sin(x*5.7),.005,.004));
   c+=vec3(.16,.17,.22)*band(y,.014+.015*sin(x*4.6),.004,.002);
   c+=vec3(.27,.25,.15)*sq(sin(dot(n,V)*6.+x*15.))*.56;
   c*=1.-.51*band(y,.047,.014,.008)*band(x,.207,.015,.008);
   #ifndef SWIM_BATCH
    if(part<=3.){
      float back=.056+.025*sin(6.44*x+.93);
      float dorsal=smoothstep(back-.068,back+.028,y);
      float lane=.018+.015*sin(5.7*x+.02)-.008*cos(x*11.);
      float aft=1.-smoothstep(.183,.294,x);
      float gloss=.5+.5*sin(dot(V,n)*15.7+8.71*x-.24);
      c=mix(c,mix(vec3(.023,.077,.098),vec3(.091,.217,.205),gloss),dorsal*.917);
      c*=1.-.63*band(y,lane+.016,.0027,.0026)*aft;
      c=mix(c,mix(vec3(.621,.779,.881),vec3(1.24,1.079,.793),gloss),band(y,lane,.009,.005)*aft);
      c+=vec3(.052,.111,.153)*band(y,lane-.015,.003,.003)*aft;
      c*=1.-.29*band(y,lane-.019,.003,.002)*aft;
      float motes=texture2D(stone,p*3.17).b;
      c*=1.-.628*smoothstep(.67,.787,motes)*dorsal*aft;
    }
   #endif
   #ifdef SWIM_BATCH
    c*=1.-.87*band(y,.003+.151*(x-.444),.002,.0021)*smoothstep(.423,.462,x);
   #endif
   if(part>4.5)c=mix(c,vec3(.36,.52,.63),.46);
 }else if(kind==1.){
   float a=x-.154*y+.205*y*y+.006*sin(12.*x+5.*y)+.012*sin(6.*y-9.*x);
   c=mix(vec3(.84,.951,.904),vec3(.682,.827,.776),smoothstep(.099,.326,y));
   float b=band(a,.304,.017,.003)+band(a,.185,.027,.004)+band(a,.028,.035,.003)+band(a,-.157,.053,.005);
   float edges=band(a,.304,.021,.003)+band(a,.185,.033,.003)+band(a,.028,.041,.003)+band(a,-.157,.059,.004);
   c=mix(c,vec3(.245,.13,.042),sat(edges));
   c=mix(c,mix(vec3(1.08,.172,.006),gold,.36+.438*sin(12.*y+1.)),sat(b));
   float yellow=smoothstep(.182,.294,abs(y)+max(0.,-x-.115)*.41)*(1.-smoothstep(-.187,.095,x));
   c=mix(c,gold,yellow);
   c=mix(c,vec3(1.31,.59,.023),smoothstep(.342,.449,x));
   c=mix(c,black,band(x,-.315,.012,.003));
   float spot=length((p-vec2(-.222,.282))*vec2(1.087,1.134));

   c=mix(c,vec3(.62,.172,.038),smoothstep(.459,.506,x));
   if(part==5.)c=mix(vec3(.649,.493,.162),vec3(.397,.556,.618),smoothstep(.01,.19,tag.z));
   if(part==8.)c=vec3(.338,.471,.438);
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
   c=mix(c,vec3(.48,.748,.926),1.-smoothstep(.054,.059,spot));
   c=mix(c,black,1.-smoothstep(.043,.046,spot));
 }else if(kind==2.){
   c=mix(vec3(.018,.105,.76),vec3(.027,.29,1.28),smoothstep(-.11,.21,y));
   float a=.069+.055*sin(x*5.+1.4);
   float width=.027+(1.-smoothstep(-.16,.34,x))*.069;
   float mark=band(y,a,width,.006)*(1.-smoothstep(.299,.382,x));
   float hook=band(y,-.031+.44*sq(x+.031),.056,.006)*(1.-smoothstep(.004,.087,x));
   c=mix(c,black,sat(mark+hook));
   c=mix(c,vec3(.04,.29,1.26),1.-smoothstep(.068,.075,length((p-vec2(-.047,.054))*vec2(.47,1.25))));
   float stripe=band(y,a,width+.0037,.0037)*(1.-mark);
   c+=vec3(.012,.084,.162)*stripe*(1.-smoothstep(.201,.331,x));
   if(part==5.||x<-.188){
     float tail=-x-abs(y)*1.38;
     c=mix(c,black,part==5.?1.:.61);
     c=mix(c,vec3(1.386,.739,.007),smoothstep(.218,.229,tail));
     c+=vec3(.094,.179,.241)*band(tail,.205,.0037,.0031);
     if(part==5.)c*=1.-.536*smoothstep(.921,1.,r);
   }
   if(part<2.5)c*=1.-.237*band(y,.012+.021*sin(4.5*x+1.6),.013,.019);
   if(part==8.)c=mix(vec3(.08,.14,.34),vec3(1.25,.83,.032),smoothstep(.68,.89,r));
   if(part==6.||part==7.)c=mix(c,black,.84*band(r,.8,.078,.017));
   c=mix(c,vec3(.16,.64,1.31),.191*band(y,.007+.123*x-.21*sq(x),.0019,.002)*(1.-smoothstep(.21,.39,x)));
 }else if(kind==3.){
   c=mix(vec3(.764,.481,.21),vec3(.86,.824,.68),1.-smoothstep(-.036,.083,y));
   float dotrow=length(vec2((fract(8.8*x+.26)-.5)*.109,y-.034*sin(x*21.)));
   c=mix(c,vec3(.61,.17,.014),1.-smoothstep(.021,.028,dotrow));
   c+=vec3(.041,.219,.382)*band(y,.065-.012*cos(38.*x),.003,.003);
   float tooth=length(vec2(.122*(fract(7.6*x+.5)-.5),y+.026-.012*sin(15.*x)));
   c=mix(c,vec3(.327,.121,.008),.86*(1.-smoothstep(.002,.0074,tooth)));
   c=mix(c,vec3(.59,.183,.027),.73*band(y,.054,.023,.017)*(1.-smoothstep(.023,.047,abs(fract(6.46*x+.147)-.5))));
   c+=vec3(.03,.064,.21)*band(length((p-vec2(.353,.098))*vec2(1.,.87)),.036,.004,.003);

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
   c=mix(vec3(1.132,.464,.003),vec3(1.29,.823,.019),smoothstep(-.18,.06,y));
   float seam=.009+.016*sin(7.*x+1.91)-.019*x;
   c+=vec3(.052,.086,.058)*band(y,seam,.008,.008)*(1.-smoothstep(.113,.31,x));
   c*=1.-.132*band(y,.061-.223*abs(x),.021,.033);
   float blade=length((p-vec2(-.29,-.002))*vec2(.278,1.));
   c=mix(c,vec3(.34,.128,.006),1.-smoothstep(.011,.016,blade));
   c=mix(c,vec3(1.09,1.06,.804),1.-smoothstep(.009,.011,blade));
   if(part>=5.)c=mix(c,vec3(1.159,.656,.012),.47);
   if(part==5.)c+=vec3(.146,.179,.127)*smoothstep(.43,.99,r);
   if(part==6.||part==7.)c+=vec3(.123,.097,.171)*band(r,.921,.019,.009);
 }
 return c*shade;
}
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 vec2 p=local.xy;
 float part=floor(tag.x+.5),u=tag.y,r=tag.z;
 // Pigment follows the rows of scales. Low-frequency variation remains at distance.
 vec2 surfaceP=p+abs(local.z)*vec2(.617,-.143)*smoothstep(.263,.497,p.x);
 vec3 seedling=texture2D(stone,surfaceP*.86+vec2(variant,kind*.435)).rgb-.5;
 vec3 salt=texture2D(stone,surfaceP*4.5+vec2(variant,kind*.637)).rgb-.5;
 #if !defined(SWIM_BATCH) && !defined(IS_FIN)
  seedling=detail(local,1.218);
  salt=detail(local,5.97);
 #endif
 vec2 wobble=(.0061*seedling.xy+.0019*salt.yz);
 vec3 c=skinColor(p+wobble,part>=11.?0.:part,r,n,V);
 #ifdef STUDY
 vec3 tint=studyAt(part);
 c=pigmentAt(c,tint,part,u,r);
 c*=1.+.097*seedling.z+.049*salt.y+.108*salt.z;
 #else
 c*=1.+.19*seedling.z+.083*salt.y+.23*salt.z;
 #endif
 float alpha=1.;
 float shimmer=.0;
 float f=dot(n,V);
 float rim=pow(1.-sat(f),2.);
 vec3 H=normalize(V+sun);
 vec3 sheen=vec3(.0);
 if(part<.5||part==2.||part==3.){
   #ifdef SWIM_BATCH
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
   c+=vec3(.027,.079,.126)*rim;
   vec3 gloss=mix(vec3(.16,.39,.53),vec3(1.42,1.28,.93),sat(dot(n,H)));
   float coat=sat(dot(n,H)-.035*seedling.r+.026*salt.z+.011*vis*(lit-.53));
   sheen=gloss*pow(coat,kind==0.?24.:51.)*(kind==0.?1.54:kind==2.?.275:.36);
   #else
   #ifdef STUDY
   shimmer=enamel(c,n,sheen,V,H,p,tint,salt,seedling);
   f=sat(dot(n,V));rim=sq(1.-f);
   #else
   shimmer=rowGleam(c,n,V,H,p,wobble,seedling,salt);
   cheeks(c,p,salt,seedling,part);
   f=sat(dot(n,V));rim=sq(1.-f);
   vec3 gloss=mix(vec3(.146,.271,.351),vec3(1.19,1.167,1.011),sat(dot(n,H)));
   float coat=sat(dot(n,H)-.022*seedling.r+.017*salt.z+.013*shimmer);
   sheen=gloss*pow(coat,kind==0.?32.:57.)*(kind==0.?1.23:kind==2.?.322:.284);
   sheen+=vec3(.098,.147,.161)*shimmer*(.52+.48*f);
   if(kind==1.||kind==7.||kind==2.){
     float sail=smoothstep(.099,.23,abs(p.y))*(1.-smoothstep(.128,.271,p.x));
     vec3 flank=cross(bodyX,bodyY);
     if(dot(V,flank)<0.)flank=-flank;
     float bevel=sail*(1.-smoothstep(.001,.029,abs(local.z)));
     n=normalize(mix(n,flank,bevel*.856));
     sheen*=1.-bevel*.603;
   }
   c+=vec3(.023,.051,.063)*rim;
   #endif
   #endif
   sheen+=vec3(.018,.035,.062)*sq(rim)*(.68+.21*sin(71.*p.x+14.*f));
   if(part==2.){
     float margin=sin(PI*r);
     float ridge=band(u,.047,.018,.031)*margin;
     float inner=band(u,.238+.168*r,.072,.129)*margin;
     c*=1.-(.724*band(u,.0,.013,.029)+.106*inner)*margin;
     c+=vec3(.014,.017,.022)*(ridge+.13*band(u,.173,.014,.026))*margin;
     c+=vec3(.034,.017,.001)*inner*sat(c.r);
     c*=1.+.031*margin*sin(68.*u-7.96*r+salt.b);
     sheen+=vec3(.047,.054,.061)*ridge*pow(sat(f),2.);
   }else{
     float power=part==3.?1.:u;
     float seam=power*(1.-smoothstep(.013,.174,r));
     if(kind==3.||kind==1.){
       float tone=.16+.176*salt.r;
       vec3 gum=kind==3.?vec3(.521,.208,.097):vec3(.782,.283,.071);
       c=mix(c,gum,power*(.38+tone)*(1.-smoothstep(.297,.889,r)));
     }
     c=mix(c,vec3(.091,.039,.018),.731*seam);
     c+=vec3(.046,.051,.035)*band(r,.271,.055,.173)*power;
     sheen+=vec3(.24,.281,.306)*band(r,.42,.116,.142)*pow(sat(dot(n,H)),14.)*power;
   }
 }else if(part==1.){
   #ifndef SWIM_BATCH
    #ifdef STUDY
    cornea(c,sheen,n,V);
    #endif
   #else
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
   #endif
 }else if(part==11.){
   float brow=.5+.5*sin(6.2831853*r);
   float seam=band(u,.151+.047*salt.x,.062,.087);
   c*=.572+.428*smoothstep(.079,.523,u);
   c*=1.-.34*seam;
   float lip=band(u,.297,.044,.104)*(.16+.86*brow);
   c+=vec3(.039,.039,.029)*lip;
   c*=1.+.31*salt.z+.197*seedling.y;
   sheen=vec3(.223,.267,.279)*(.213+.369*lip)*pow(sat(dot(n,H)),47.);
 }else if(part==15.){
   float comb=.73+.26*cos(12.*sin(6.2831853*u)*r+.31);
   float border=band(r,.52,.115,.216);
   c*=.802-.173*border+.126*comb;
   if(kind==2.)c=mix(c,vec3(.025,.076,.184),border*.64);
   if(kind==1.||kind==7.)c=mix(c,vec3(.875,.32,.026),border*.428);
   #ifndef SWIM_BATCH
   vec3 plane=normalize(cross(bodyX,bodyY));
   n=normalize(mix(n,dot(plane,n)>0.?plane:-plane,.54));
   sheen=vec3(.081,.088,.109)*pow(sat(dot(n,H)),31.);
   #endif
 }else if(part==12.){
   c=mix(vec3(.094,.021,.013),vec3(.002,.002,.001),smoothstep(.0,.39,r));
 }else if(part==14.){
   float lamella=pow(sat(sin(338.*r+.66*u+.246*salt.x)),3.);
   c=mix(vec3(.191,.036,.023),vec3(.012,.004,.005),smoothstep(.064,.495,u));
   c*=.71+.411*lamella+.41*seedling.b;
   sheen=vec3(.128,.133,.158)*band(u,.022,.01,.028);
 }else if(part==4.){
   c*=.159+.846*smoothstep(.194,.55,r);
   sheen=vec3(.22,.25,.27)*pow(sat(dot(n,H)),18.)*smoothstep(.21,.53,r);
 }else if(part==10.)c=vec3(.012,.031,.043);
 else{
   #ifndef SWIM_BATCH
    filaments(part,u,r,V,H,salt,n,c,alpha,sheen);
    if(kind==1.&&part==6.){
      float badge=(1.-smoothstep(.071,.081,length(p-vec2(-.226,.213))))*(1.-smoothstep(.217,.481,lum(tint)));
      alpha=mix(alpha,1.,badge);sheen*=1.-.811*badge;
      c=mix(c,c*.161,badge);
    }
   #else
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
   #endif
 }
 vec3 E=illumination(P,n,1.,part==8.||part==5.?.66:part>4.&&part<10.?.391:.247);
 #if !defined(SWIM_BATCH)
  // The polished flank keeps its hue under a narrow moving caustic.
  float beam=lum(E);
  E/=1.+(kind==1.?.55:kind==7.?.47:.327)*max(0.,beam-.619);
 #endif
 vec3 light=E*c+sheen*(.067+day);
 if(part==14.||part==12.)light*=.579;
 if(kind==0.&&part==0.)light+=vec3(.066,.088,.094)*sq(1.-abs(n.y))*(.013+day*.243);
 if(kind==3.)light+=c*vec3(.225,.152,.078)*day;
 #if !defined(SWIM_BATCH) && defined(STUDY)
 if(kind==0.&&part!=1.)light*=1.+day*vec3(.17,.21,.32);
 if(kind==2.&&part!=1.){
   float coral=sat(tint.b-tint.r);
   light+=day*c*vec3(.026,.104,.137)*(.249+coral*.751);
 }
 #endif
 if(kind==0.)light*=1.+reveal*vec3(1.84,1.93,1.87);
 // The backs go dark before the sun catches a moving line of flanks.
 #ifdef SWIM_BATCH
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
 #ifdef CLIENT
 light*=clientShade(P);
 #endif
 vec4 finalColor=oceanColor(light,P);
 #ifdef IS_FIN
 finalColor.a=clamp(alpha*visibility,.0,1.);
 #endif
 gl_FragColor=finalColor;
}`;
export function buildFish(group,U,kind,size,seed=0,light=false){
 const geo=makeModel(kind,light);
 const uniforms={...U,optic:unit(geo.optic||v(0,0,1)),kind:unit(kind),variant:unit(seed),effort:unit(.3),vertebrae:unit(chain()),finBeat:unit(seed*TAU+1.72),care:unit(0),finPhase:unit(seed*TAU),speed:unit(.42),bend:unit(0),brake:unit(.22),visibility:unit(1)};
 const maps=U.coats?.value;
 const style=maps?.[kind]?{STUDY:1}:{};
 uniforms.study=unit(maps?.[kind]||null);
 if(plan(kind))uniforms.socket=unit(v(...plan(kind).eye));
 const shader={uniforms,vertexShader:swim,fragmentShader:colorFish,side:T.DoubleSide,defines:style};
 const root=new T.Group();group.add(root);
 if(kind===2)uniforms.cleaning=unit(Array.from({length:24},()=>new T.Vector4(0,0,0,0)));
 const body=put(root,geo.body,new T.ShaderMaterial(kind===2?{...shader,defines:{...style,CLIENT:1}}:shader),'Flank');
 const fins=put(root,geo.fin,new T.ShaderMaterial({...blendAlpha({...shader,defines:{...style,IS_FIN:1},forceSinglePass:true}),depthWrite:kind===1||kind===2||kind===7}),'Fins');
 root.scale.setScalar(size);
 // Alpha of the HDR target is the distance through water. A membrane
 // must transmit the light shafts behind it. Use a separate weighted
 // distance pass for transparent webs so they can never cut a dark
 // silhouette out of a bright background.
 const edge=new T.Group();
 edge.name='Optical paths';root.add(edge);
 for(const thin of [true,false]){
   if(!thin&&(kind===0||kind===3))continue;
   const weight=thin?(kind===2?.67:kind===7?.42:.223):1.;
   const distanceMat=new T.ShaderMaterial({...shader,
     fragmentShader:`varying vec3 P;varying vec4 tag;uniform float kind;
     void main(){
       bool clear=kind==0.||kind==3.||tag.x==8.||kind==1.&&tag.x==5.;
       if(clear!=${thin})discard;
       gl_FragColor=vec4(.0,.0,.0,distance(P,cameraPosition));
     }`,
     transparent:true,forceSinglePass:true,depthWrite:false,blending:T.CustomBlending,
     blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendAlpha:weight,
     blendSrcAlpha:T.ConstantAlphaFactor,blendDstAlpha:T.OneMinusConstantAlphaFactor});
   const path=put(edge,geo.fin,distanceMat,thin?'Transmitted beam':'Fin focus');
   path.renderOrder=thin?2:1;
 }
 return {body,fins,edge,root,kind,size,uniforms,seed};
}

export function fishBatch(group,U,kind,count){
 const model=makeModel(kind,true);
 const uniforms={...U,kind:unit(kind),variant:unit(.17),finPhase:unit(0),speed:unit(.58),bend:unit(0),brake:unit(.13),visibility:unit(1)};
 const maps=U.coats?.value;
 const style=maps?.[kind]?{STUDY:1}:{};
 uniforms.study=unit(maps?.[kind]||null);
 if(plan(kind))uniforms.socket=unit(v(...plan(kind).eye));
 const shader={uniforms,vertexShader:swim,fragmentShader:colorFish,side:T.DoubleSide,defines:style};
 const info=new T.InstancedBufferAttribute(new Float32Array(count*3),3);
 const a=model.body.clone(),b=model.fin.clone();a.setAttribute('schoolInfo',info);b.setAttribute('schoolInfo',info);
 // Three supplies its instancing flag only to the vertex stage. Share
 // one explicit flag so the fragment stage can light the rolling flash.
 const body=new T.InstancedMesh(a,new T.ShaderMaterial({...shader,defines:{...style,SWIM_BATCH:1}}),count);
 const fins=new T.InstancedMesh(b,new T.ShaderMaterial(blendAlpha({...shader,defines:{...style,SWIM_BATCH:1,IS_FIN:1},forceSinglePass:true})),count);
 body.frustumCulled=fins.frustumCulled=false;
 fins.instanceMatrix=body.instanceMatrix;body.instanceMatrix.setUsage(T.DynamicDrawUsage);info.setUsage(T.DynamicDrawUsage);
 group.add(body,fins);
 return {body,fins,info,uniforms};
}
