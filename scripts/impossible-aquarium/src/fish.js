import {fins as surfaces,articulate,rayLight} from './fins.js';
import * as T from 'three';
import {v,unit,TAU,PI,meshData,mix,clamp,smooth,put,blendAlpha} from './base.js';
import {common,lens,marine} from './light.js';
import {iris,makeEye} from './eyes.js';
import {markings,finsOfGuests} from './liveries.js';
import {nacre} from './scales.js';
import {restPose} from './bed-follow.js';
import {anatomy,breathe,seatTail} from './anatomy.js';

import {chain,flex,moveSection} from './spine.js';
import {finShade,veil} from './veils.js';
import {strokes} from './pectorals.js';
import {plan,arcAt,muscle} from './profiles.js';
import {pigment} from './pigment.js';
const dims=Array.from({length:11},(_,kind)=>{
 const {rows,eye}=plan(kind);return [rows,eye];
});
const cache=new Map();
export function receiveModels(stock,unpack){
 for(const [id,body,fin,optic] of stock){
   cache.set(id,{body:unpack(body),fin:unpack(fin),optic:optic?v().copy(optic):null});
 }
}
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
   const phase=e*5.73+(U.respiration?.value.x||0)+7.36*v+.526*Math.sin(1.687*e+11.12*v)+.24*Math.sin(e*.713+2);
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
 const close=light==='portrait';
 const id=kind+':'+light;if(cache.has(id))return cache.get(id);
 const [rows,eye]=dims[kind];
 const lamp=kind===8;
 const chart=plan(kind),unwrap=chart?.unwrap(profile);
 const data=()=>({p:[],i:[],n:[],meta:[],st:[]});
 const body=data(),fin=data();fin.mount=[];
 function skin(d,X,Y,region,fn){
   if(close){
     // Keep the jaw loops and their lining registered. Sample curved
     // features more sparsely than on the six largest fish.
     if(region===1){X=26;Y=10}
     if(region===11){X=26;Y=6}
     if(region===2){X=11;Y=16}
     if(region===14){X=4;Y=16}
     if(region===3)Y=5;
     if(region===4){X=7;Y=4}
     if(region===15){X=15;Y=5}
     if(region===8){X=21;Y=8}
     if(region===6||region===7){X=Math.max(24,Math.floor(X*.29));Y=8}
     if(region===9){X=14;Y=6}
     if(region===5){X=10;Y=26}
   }
   let k=d.p.length/3;
   for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){
     let u=i/X,q=j/Y;let [p,n,r=u,w=q,side=0,uv,base]=fn(u,q);
     if(d===fin)d.mount.push(base?.x||0,base?.y||0,base?.z||0);
     if(unwrap)d.st.push(...(uv||unwrap(p,region)));
     if(region===0){
       // The tail stock narrows into the caudal membrane along a bent
       // margin, with the shorter medial rays emerging first.
       const edge=seatTail(p,rows,kind);
       if(edge>.001&&kind!==1){
         const st=chart.bank(p.x,p.y);
         d.st[d.st.length-2]=mix(d.st.at(-2),st[0],edge);
         d.st[d.st.length-1]=mix(d.st.at(-1),st[1],edge);
       }
     }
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
   let z=muscle(kind,x,y,top,bot,width)*Math.sign(s);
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
 if(!light||close)optic=anatomy(kind,rows,eye,profile,skin,body,close);
 else{
   skin(body,kind===0?17:25,kind===0?12:16,0,(s,t)=>{
     let p=trunk(s,t),a=trunk(s+.0003,t).sub(trunk(s-.0003,t)),b=trunk(s,t+.0003).sub(trunk(s,t-.0003));
     return [p,b.cross(a).normalize()];
   });
   const eyeSkin=(d,x,y,region,sample)=>skin(d,kind===0?10:13,region===1?5:3,region,sample);
   optic=makeEye(eye,kind,widthAt,eyeSkin,body,(x,y)=>v(x,y,Math.max(.0001,widthAt(x,y)-.002)));
 }
 if(lamp){
   const [ex]=eye;
   for(const side of [-1,1]){
     // Set the dark bezel and the rotating light on the cheek just
     // below each eye. Each fish shows and hides both lights together.
     skin(body,close?36:18,close?14:8,10,(u,f)=>{
       const k=u*2-1,t=f*2-1;
       const x=ex-.009+k*.057,y=-.031+.0093*k*k+.0018*k+.0191*t*Math.sqrt(Math.max(0,1.-k*k));
       const z=widthAt(x,y)+.0028+.0072*(1.-k*k)*(1.-t*t);
       return [v(x,y,side*z),v(.22+.68*k,-.14+.65*t,side).normalize(),k,t,side];
     });
   }
 }
 surfaces(kind,rows,light===true,profile,widthAt,skin,fin,body);
 const finish=d=>{
   const attributes={feature:[d.meta,4]};
   if(kind===2||kind===7||kind===10){
     const uvw=new Float32Array(d.p.length);
     for(let j=0,k=0;j<uvw.length;j+=3,k+=2){
       uvw[j]=d.st[k];uvw[j+1]=d.st[k+1];
       uvw[j+2]=unwrap.clearance(d.p[j],d.p[j+1]);
     }
     attributes.skinST=[uvw,3];
   }else if(chart)attributes.skinST=[d.st,2];
   return meshData(d.p,d.i,d.n,null,attributes);
 };
 const model={body:finish(body),fin:finish(fin),optic};
 model.fin.setAttribute('mount',new T.Float32BufferAttribute(fin.mount,3));
 cache.set(id,model);return model;
}

const swim=common+lens+strokes+flex+`
attribute vec4 feature;
attribute vec3 skinST;
varying vec2 stPlate;
varying float webBase;
uniform float kind;
#ifndef SCHOOL
 uniform float variant,finPhase,speed,brake,bend,breed;
 uniform vec2 respiration;
 uniform vec4 nibble,scoop;
 `+restPose+`
#else
 attribute vec3 schoolInfo;
 attribute vec4 swimStroke;
 vec2 directionAt(float d,float phase,float turn,float amplitude){
   float along=min(1.,d*1.64);
   float primary=sin(phase-d*9.04);
   float fan=smoothstep(.442,.699,d);
   float angle=turn*along-amplitude*along*(.35+.65*along)*(primary*(1.-.52*fan)+.193*fan*cos(phase-5.76));
   // Limit the tightest escape bends without shortening a section.
   float over=max(abs(angle)-1.04,0.);
   angle-=sign(angle)*over*(1.-1./(1.+over*4.7));
   return vec2(cos(angle),sin(angle));
 }
#endif
 uniform vec3 optic;
 varying vec3 eyeRay,bodyX,bodyY,skinN;
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
void main(){
 local=position;tag=feature;
 stPlate=skinST.xy;webBase=skinST.z;
 vec3 p=position,n=normal;
 #ifdef SCHOOL
  mat4 space=modelMatrix*instanceMatrix;
  schooling=schoolInfo;
  float variant=schoolInfo.x,t=swimStroke.x;
  float speed=swimStroke.y,brake=swimStroke.z,bend=swimStroke.w;
  // One consistent build per animal on both mesh levels, including fins.
  vec2 build=vec2(1.+.073*(variant-.5),1.+.059*(fract(7.19*variant)-.5));
  p.yz*=build;n.yz/=build;
 #else
  mat4 space=modelMatrix;
  float t=finPhase;
  schooling=vec3(0.);
 #endif
 float side=feature.w;
 `+breathe+`
 `+articulate+finsOfGuests+`
 #ifdef SCHOOL
  // Integrate the tangent along the back. The fixed nodes approximate
  // the same inextensible curve at both tessellation levels. Fish of
  // different sizes and species have different stroke and recovery.
  if(p.x<.211){
    float phase=t+.397*variant;
    float d=.211-p.x;
    float scale=kind==0.?1.08:kind==8.?.893:kind==6.?.717:.921;
    float amplitude=(.126+.836*speed)*scale;
    float turn=.557*clamp(bend,-1.,1.);
    vec2 axis=directionAt(d,phase,turn,amplitude);
    vec2 ends=directionAt(.0694318*d,phase,turn,amplitude)+directionAt(.9305682*d,phase,turn,amplitude);
    vec2 mid=directionAt(.3300095*d,phase,turn,amplitude)+directionAt(.6699905*d,phase,turn,amplitude);
    vec2 center=vec2(.211,0.)-d*(ends*.1739274+mid*.3260726);
    p.xz=center+p.z*vec2(-axis.y,axis.x);
    n.xz=mat2(axis.x,axis.y,-axis.y,axis.x)*n.xz;
  }
 #else
  // The shortening side of a stroke thickens before the caudal peduncle.
  if(kind==1.||kind==2.||kind==7.||kind==10.){
    float flank=smoothstep(-.46,-.26,p.x)*(1.-smoothstep(.055,.27,p.x));
    float tension=flank*speed*sin(t+7.4*p.x-.87);
    p.z+=.074*abs(p.z)*tension;
    n.x-=.51*abs(p.z)*flank*speed*cos(t+7.4*p.x-.87)*n.z;
  }
  vertebral(p,n);
  if(kind==3.){
    // Keep the trailing web clear of the sloping gravel. The lower
    // caudal rays fold together first as the fan comes to rest.
    float slope=0.;
    p.y+=seated(position.x,slope);
    n.x-=slope*n.y;
    if(feature.x==5.)p.y+=.035*smoothstep(.01,.109,-p.y)*feature.z;
  }
 #endif
 P=(space*vec4(p,1.)).xyz;
 #ifndef SCHOOL
 if(kind==3.&&feature.x>=5.&&feature.x<=9.){
    float over=dot(below(position.x),vec4(P,1.));
    float press=.00046-over;
    P.y+=.5*(press+sqrt(press*press+.0000011));
 }
 #endif
 N=normalize(mat3(space)*n);
  vec3 eyeV=(cameraPosition-P)*mat3(space);
  eyeV.z*=side;
  vec3 ex=normalize(vec3(optic.z,0.,-optic.x));
  eyeRay=vec3(dot(eyeV,ex),dot(eyeV,cross(optic,ex)),dot(eyeV,optic));
  bodyX=normalize(space[0].xyz);
  bodyY=normalize(space[1].xyz);
  skinN=n;
 gl_Position=projectWet(P);
}`;

const colorFish=common+'\n#define SWIMMER\n'+marine+`
uniform float finPhase,kind,visibility,stock;
varying float webBase;
#ifdef SCHOOL
#define variant (schooling.x)
#else
uniform float variant;
uniform vec4 nibble,scoop;
`+restPose+`
#endif
uniform sampler2D study;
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
`+nacre+iris+pigment+rayLight+veil+`
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 vec2 p=local.xy;
 float part=floor(tag.x+.5),u=tag.y,r=tag.z;
 // Pigment follows the rows of scales. Low-frequency variation remains at distance.
 vec2 surfaceP=p+abs(local.z)*vec2(.617,-.143)*smoothstep(.263,.497,p.x);
 vec3 seedling=texture2D(stone,surfaceP*.86+vec2(variant,kind*.435)).rgb-.5;
 vec3 salt=texture2D(stone,surfaceP*4.5+vec2(variant,kind*.637)).rgb-.5;
 #ifndef IS_FIN
  seedling=detail(local,1.218);
  salt=detail(local,5.97);
 #endif
 vec3 tint=studyAt(part);
 vec3 c=pigmentAt(tint,part,u,r);
 c*=1.+.097*seedling.z+.049*salt.y+.108*salt.z;
 float alpha=1.;
 float f=dot(n,V);
 float rim=pow(1.-sat(f),2.);
 vec3 H=normalize(V+sun);
 vec3 sheen=vec3(.0);
 #ifndef IS_FIN
 if(part<.5||part==2.||part==3.){
   enamel(c,n,sheen,V,H,p,tint,salt,seedling);
   if(kind==2.||kind==7.)overlap(c,n,sheen,V,H,salt,seedling);
   #ifndef SCHOOL
   else if(kind!=3.&&part==0.){
     vec3 plate=c,glaze=vec3(0.),tilted=n;
     overlap(plate,tilted,glaze,V,H,salt,seedling);
     n=normalize(mix(n,tilted,.54));
     c=mix(c,plate,.52);
     vec3 pearlTint=.73+.27*cos(vec3(1.1,3.,5.6)+7.*sat(dot(n,V))+1.8*salt.r);
     sheen+=glaze*pearlTint*(kind==10.?.43:.89);
   }
   #endif
   f=sat(dot(n,V));rim=sq(1.-f);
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
     if(kind==3.||kind==1.||kind==9.){
       float tone=.16+.176*salt.r;
       vec3 gum=kind==3.?vec3(.657,.37,.282):vec3(.782,.283,.071);
       c=mix(c,gum,power*(.38+tone)*(1.-smoothstep(.297,.889,r)));
     }
     if(kind==9.){
       float skin=power*(1.-smoothstep(.418,.821,r));
       c=mix(c,vec3(.947,.193,.074)*(.818+.223*salt.y),skin*.817);
       c+=vec3(.037,.061,.073)*band(r,.347,.08,.213)*skin;
     }
     if(kind==7.||kind==2.||kind==10.){
       vec3 lip=kind==10.?vec3(.127,.078,.082):kind==7.?vec3(1.03,.621,.217):vec3(.144,.11,.163);
       float flesh=power*(1.-smoothstep(.154,.571,r));
       c=mix(c,lip*(.831+.529*salt.r),.707*flesh);
       c+=vec3(.118,.066,.034)*band(r,.163,.091,.16)*power;
     }
     c=mix(c,vec3(.091,.039,.018),.731*seam);
     c+=vec3(.046,.051,.035)*band(r,.271,.055,.173)*power;
     sheen+=vec3(.24,.281,.306)*band(r,.42,.116,.142)*pow(sat(dot(n,H)),14.)*power;
   }
 }else if(part==1.){
    cornea(c,sheen,n,V);
 }else if(part==11.){
   vec3 cheek=c,gleam=vec3(.0),skull=n;
   if(kind==3.||kind==2.||kind==7.||kind==10.)enamel(cheek,skull,gleam,V,H,p,tint,salt,seedling);
   if(kind==2.||kind==7.)overlap(cheek,skull,gleam,V,H,salt,seedling);
   float brow=.5+.5*sin(6.2831853*r);
   float seam=band(u,.151+.047*salt.x,.062,.087);
   c*=.572+.428*smoothstep(.079,.523,u);
   c*=1.-.34*seam;
   float lip=band(u,.297,.044,.104)*(.16+.86*brow);
   c+=vec3(.039,.039,.029)*lip;
   c*=1.+.31*salt.z+.197*seedling.y;
   sheen=vec3(.223,.267,.279)*(.213+.369*lip)*pow(sat(dot(n,H)),47.);
   if(kind==3.||kind==2.||kind==7.||kind==10.){
     float blend=kind==3.?smoothstep(.113,.671,u):smoothstep(.026,.539,u);
     sheen=mix(sheen,gleam,blend);
     c=mix(c,cheek,blend);
     n=normalize(mix(n,skull,blend));
   }
 }else if(part==15.){
   vec3 muscle=c,backlight=vec3(.0),shoulder=n;
   float comb=.73+.26*cos(12.*sin(6.2831853*u)*r+.31);
   float border=band(r,.52,.115,.216);
   c*=.802-.173*border+.126*comb;
   if(kind==2.)c=mix(c,vec3(.025,.076,.184),border*.64);
   if(kind==9.){
     float pads=1.-smoothstep(.27,.937,r);
     c=mix(muscle,c,.184);
     c=mix(c,vec3(.758,.131,.036)*(.73+.38*comb),pads*.716);
   }
   if(kind==1.||kind==7.)c=mix(c,vec3(.875,.32,.026),border*.428);
   vec3 plane=normalize(cross(bodyX,bodyY));
   n=normalize(mix(n,dot(plane,n)>0.?plane:-plane,.54));
   sheen=vec3(.081,.088,.109)*pow(sat(dot(n,H)),31.);
   if(kind==2.||kind==7.){
     enamel(muscle,shoulder,backlight,V,H,p,tint,salt,seedling);
     overlap(muscle,shoulder,backlight,V,H,salt,seedling);
     float collar=1.-smoothstep(.16,.84,r);
     c=mix(muscle,c,collar*.39);
     n=normalize(mix(shoulder,n,collar*.53));
     sheen=mix(backlight,sheen,collar*.437);
   }
 }else if(part==12.){
   c=mix(vec3(.094,.021,.013),vec3(.002,.002,.001),smoothstep(.0,.39,r));
   if(kind==3.){
     float fold=(.5+.5*sin(221.*local.z+11.*tag.w+salt.z));
     float arch=smoothstep(.486,.499,p.x)*smoothstep(.27,.951,r);
     float seam=1.-smoothstep(.264,.931,r);
     float tongue=peak((tag.w+.486+.21*fold)*3.84)*smoothstep(.471,.493,p.x);
     vec3 lip=vec3(.311,.106,.067)*(.719+.421*fold+.34*salt.z);
     c=mix(vec3(.031,.006,.005),lip,seam*.81);
     c*=.864+.38*salt.r-.311*arch;
     c+=vec3(.086,.036,.018)*tongue;
     sheen=vec3(.056,.061,.069)*peak((r-.083-.041*fold)*29.)*fold;
   }else if(kind==1.||kind==7.||kind==2.||kind==9.){
     // The edge turns under the lip into a darker, moist oral fold.
     // The same rings form the back of both lips as the jaw opens.
     float folds=.5+.5*sin(971.*local.z+22.*tag.w+3.*salt.b);
     float margin=1.-smoothstep(.018,.691,r);
     float lit=smoothstep(.461,.498,p.x);
     float pad=peak((tag.w+.524-.084*folds)*3.712)*lit;
     vec3 rimCol=kind==2.?vec3(.191,.076,.085):vec3(.61,.221,.082);
     vec3 throat=vec3(.061,.009,.006)+.019*vec3(1.,.36,.21)*folds;
     c=mix(throat,rimCol*(.741+.623*salt.x+.18*folds),margin*(.34+.66*lit));
     c+=vec3(.135,.034,.019)*pad;
     float wet=peak((r-.113-.017*folds)*13.7);
     sheen=vec3(.094,.087,.067)*wet*(.538+.462*folds)*lit;
   }
 }else if(part==16.){
   float flute=2.*r-1.+.091-.126*u;
   float grain=.866+.271*seedling.b+.143*salt.r-.18*(1.-smoothstep(.0,.63,u));
   float stripe=peak((flute-.127)/.184);
   float slit=peak((flute+.13)/.102);
   vec3 sheath=kind==10.?vec3(1.07,1.02,.883):kind==7.?vec3(1.227,1.109,.823):vec3(1.332,.749,.017);
   c=mix(c,sheath*grain,(1.-smoothstep(.359,.96,abs(flute)))*.728);
   c*=1.-.476*slit+.119*stripe;
   sheen=vec3(.761,.809,.736)*stripe*(.084+.687*pow(sat(dot(n,H)),48.));
 }else if(part==14.){
   float lamella=pow(sat(sin(338.*r+.66*u+.246*salt.x)),3.);
   c=mix(vec3(.191,.036,.023),vec3(.012,.004,.005),smoothstep(.064,.495,u));
   c*=.71+.411*lamella+.41*seedling.b;
   sheen=vec3(.128,.133,.158)*band(u,.022,.01,.028);
 }else if(part==4.){
   c*=.159+.846*smoothstep(.194,.55,r);
   sheen=vec3(.22,.25,.27)*pow(sat(dot(n,H)),18.)*smoothstep(.21,.53,r);
 }else if(part==10.)c=vec3(.012,.031,.043);
 #else
 {
    filaments(part,u,r,V,H,salt,n,c,alpha,sheen);
    if(kind==1.&&part==6.){
      float badge=(1.-smoothstep(.071,.081,length(p-vec2(-.226,.213))))*(1.-smoothstep(.217,.481,lum(tint)));
      alpha=mix(alpha,1.,badge);sheen*=1.-.811*badge;
      c=mix(c,c*.161,badge);
    }
 }
 #endif
 vec3 E=illumination(P,n,1.,part==8.||part==5.?.66:part>4.&&part<10.?.391:.247);
  // The polished flank keeps its hue under a narrow moving caustic.
  float beam=lum(E);
  E/=1.+(kind==1.?.55:kind==7.?.47:.327)*max(0.,beam-.619);
 #ifdef SCHOOL
 float tone=variant-.5;
 c*=vec3(1.+.105*tone,1.+.049*tone,1.-.083*tone);
 #endif
 vec3 light=E*c+sheen*(.067+day);
 if(part==14.||part==12.)light*=.579;
 if(kind==0.&&part==0.)light+=vec3(.066,.088,.094)*sq(1.-abs(n.y))*(.013+day*.243);
 if(kind==9.){
   float gold=smoothstep(.031,.512,c.r-c.g);
   vec3 fill=mix(vec3(.162,.169,.155),vec3(.269,.167,.103),gold);
   light+=day*fill*c;
   light+=day*vec3(.014,.043,.051)*c*rim;
   if(part==1.)light+=day*vec3(.031,.016,.004)*pow(sat(r),.42);
 }
 if(kind==3.){
   // Gravel colours the shadow under the throat. The contact line
   // itself is measured against the bed after the fins have flexed.
   float bounce=.46+.54*sat(.5-.5*n.y);
   light+=c*vec3(.164,.141,.108)*day*bounce;
   if(part==0.||part==2.||part==3.){
     float gleam=pow(sat(dot(n,H)),22.);
     float roll=smoothstep(.21,.91,n.y);
     light+=day*(vec3(.042,.071,.087)*gleam+vec3(.015,.019,.027)*roll)*(.56+salt.y);
   }
 }
 if(kind==10.){
   // Prussian reflections at grazing angles, muted violet toward the
   // belly. Keep detail in the black on a tour through the blue water.
   float roll=sat(.534+.57*dot(n,bodyY));
   vec3 soft=mix(vec3(.0054,.004,.0065),vec3(.0023,.0074,.011),roll);
   light+=day*(.16*c+soft+.043*rim*vec3(.37,.683,.937));
 }
 if((kind==2.||kind==7.)&&(part==0.||part==6.||part==7.)){
   // Taper the thickness of the muscle into the median fins. Across
   // their junction both materials use the same irradiance and pigment.
   float front=mix(.129,kind==2.?.268:.221,step(.0,p.y));
   float reach=smoothstep(-.323,-.247,p.x)*(1.-smoothstep(front-.053,front+.057,p.x));
   float root=reach*(1.-smoothstep(.001,webBase<0.?.028:.044,abs(webBase)));
   if(root>.001){
     vec3 normal=normalize(cross(bodyX,bodyY));
     normal=dot(normal,V)>.0?normal:-normal;
     vec3 fall=normalize(normal+.108*bodyY*sign(p.y));
     vec3 web=illumination(P,fall,1.,.441);
     web/=1.+(kind==7.?.47:.327)*max(.0,lum(web)-.619);
     vec3 tissue=decodeStudy(tint);
     float fibre=.5+.5*cos(291.*p.x-179.*abs(p.y)+.473*salt.r);
     if(kind==7.){
       float rootGold=smoothstep(.041,.4,tint.r-tint.b);
       tissue=mix(vec3(1.281,.763,.008),tissue*vec3(1.164,1.043,.767),rootGold*.798);
       tissue+=vec3(.117,.064,.009)*sat(.51+.37*fibre+.219*seedling.z);
     }else{
       tissue+=vec3(.013,.032,.087)*smoothstep(.037,.54,c.b-c.r);
     }
     vec3 seam=web*tissue*(.959+.06*fibre+.154*salt.x);
     seam+=day*(kind==2.?vec3(.005,.009,.021):vec3(.089,.061,.008));
     light=mix(light,seam,root*.909);
     alpha=mix(alpha,.986,root);
   }
 }
 if(kind==0.&&part!=1.)light*=1.+day*vec3(.17,.21,.32);
 if(kind==2.&&part!=1.){
   float coral=sat(tint.b-tint.r);
   light+=day*c*vec3(.026,.104,.137)*(.249+coral*.751);
 }
 if(kind==0.)light*=1.+reveal*vec3(1.84,1.93,1.87);
 // The backs go dark before the sun catches a moving line of flanks.
 #ifdef SCHOOL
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
   vec3 glowColor=vec3(.293,1.084,.971);
   float open=schooling.z;
   vec2 org=(p-vec2(.371,-.031))*vec2(12.1,25.4);
   float bounce=exp(-dot(org,org));
   float beam=coneLight(P);
   float key=.22+.78*beam+.68*day;
   if(part==0.||part==15.||part==11.){
     // Absorb most blue light in the dark skin. Individual scales pick
     // up narrow highlights at grazing angles across the shoulder.
     vec2 tile=p*vec2(56.,68.);
     tile.x+=.51*floor(tile.y);
     vec2 cell=fract(tile)-.5;
     float aa=1.-smoothstep(.2,.94,length(fwidth(tile)));
     float glint=peak((cell.x+.27-.76*cell.y*cell.y)*9.)*aa;
     float sheenLine=peak((p.y-.055-.041*sin(6.5*p.x)-.036*sin(time*2.19+schooling.x*6.+p.x*4.76))/.047);
     float shine=.5+.5*salt.r;
     light*=vec3(.59,.61,.65);
     light+=vec3(.036,.069,.083)*key*(.073+rim*.62+glint*shine*(.39+.94*sheenLine))*(.59+seedling.y);
     light+=open*glowColor*bounce*(.061+.044*rim);
   }
   if(part==10.){
     // A recessed aperture. During rotation a curved dark rim moves
     // over a stippled, milky reflector, leaving a narrow glint.
     float edge=max(abs(u),abs(r));
     float aperture=(1.-smoothstep(.76,.986,abs(r)))*(1.-smoothstep(.76,1.,abs(u)));
     float gate=1.-smoothstep(-.119,.136,r+1.22-2.47*open+.094*u*u);
     float lens=sqrt(sat((1.-u*u)*(1.-r*r)));
     float fibres=.91+.13*salt.g+.048*cos(84.*u+3.*r+salt.r);
     float depth=.54+.36*lens-.099*r;
     light=vec3(.004,.009,.011)*key*(.49+edge);
     light+=vec3(.046,.073,.096)*key*peak((edge-.87)*15.);
     light+=mix(glowColor,vec3(.69,1.11,.975),.67*lens)*depth*gate*aperture*fibres;
     light+=vec3(.061,.11,.12)*key*peak((r-.39+.35*u*u)*8.)*aperture;
   }
   if(part==1.){
     light*=.65;
     light+=glowColor*open*.124*peak(length(vec2(u,r+.706))/.225);
     light+=vec3(.17,.197,.228)*key*pow(sat(dot(n,normalize(V+vec3(.36,.81,.23)))),116.);
   }
   if(part>=5.&&part<=9.){
     float margin=smoothstep(.861,1.,r);
     light*=vec3(.51,.58,.67);
     light+=vec3(.023,.069,.117)*key*margin*(.45+.77*rim);
   }
 }
 if(kind>=4.&&(part==0.||part==5.)){
   float w=1.-smoothstep(.021,.067,abs(p.x-stock));
   vec3 coat=decodeStudy(tint);
   if(kind==4.)coat=mix(coat,vec3(1.23,.27-.112*variant,.041+.058*variant),.224);
   if(kind==5.)coat*=vec3(.866,.923,.948);
   vec3 flood=illumination(P,normalize(V+vec3(0.,.107,.0)),.987,.321);
   flood=.612*flood+.388*vec3(.876,.979,1.04)*day;
   light=mix(light,coat*flood,w*.987);
   if(part==5.)alpha=mix(alpha,.984,w);
 }
 if(kind<4.&&(part==0.||part==5.)){
   // One thin, pigmented sheath covers both the last ring of muscle
   // and the bases of the caudal rays. Carry it over the curved seam.
   float h=(p.y-(kind==0.?.0055:kind==1.?.002:-.002))/(kind==0.?.032:kind==1.?.05:.059);
   float dist=p.x-stock;
   float d=dist+.013*(1.-min(1.,h*h));
   float wave=sin(26.7*h/(1.+max(0.,-dist)*12.6)+d*2.9+.34*salt.g);
   float inlay=d+.0023*wave+.0014*salt.z;
   float base=1.-smoothstep(.008,.047,abs(inlay));
   float slit=smoothstep(-.041,-.006,inlay);
   vec3 coat=decodeStudy(tint);
   vec3 flatN=normalize(cross(bodyX,bodyY));
   if(dot(flatN,V)<0.)flatN*=-1.;
   vec3 flood=illumination(P,normalize(flatN+bodyY*(.31*h+.035*wave)),1.,.368);
   flood/=1.+.413*max(0.,lum(flood)-.619);
   float knuckle=sin(21.3*h+.94*sin(73.*d));
   float ray=(.5+.5*wave);
   float opacity=.987;
   if(kind==1.){
     float ink=1.-smoothstep(-.004,.003,-dist-.018-.008*h*h+.0019*wave);
     vec3 black=vec3(.007,.012,.016);
     vec3 warm=vec3(.44,.325,.133)*(.636+.424*ray);
     float fork=1.-smoothstep(.013,.029,dist+.006*h*h);
     coat=mix(coat,mix(warm,black,ink),fork);
     opacity=.247+.616*ink+.114*ray+.232*slit;
   }
   if(kind==2.){
     float yt=1.-smoothstep(.519,.592,abs(h-.057)+dist*7.71+.038*salt.x);
     vec3 yellow=vec3(1.282,.841,.011);
     coat=mix(coat,mix(vec3(.008,.013,.017),yellow,yt),.069+.109*base);
     coat*=1.024+.071*ray+.044*salt.r;
   }
   if(kind==0.){
     coat=mix(vec3(.113,.175,.198),coat,slit);
     coat*=vec3(.817,.952,1.09);
     opacity=.38+.45*slit+.149*ray;
     flood+=vec3(.067,.146,.226)*day;
   }
   if(kind==3.)opacity=.57+.357*slit+.091*ray;
   vec3 wrap=coat*flood*(.951+.051*knuckle+.041*wave+.11*salt.z);
   light=mix(light,wrap,base*.964);
   if(part==5.)alpha=mix(alpha,min(1.,opacity),base);
 }
 if(kind==6.)light+=c*vec3(.067,.137,.211)*(1.-day);
 if(kind==1.)light+=c*vec3(.154,.129,.114)*smoothstep(452.,466.,film)*(1.-smoothstep(506.,519.,film))*(1.-day);
 if(kind==0.){
   light+=vec3(.019,.136,.263)*stars*(.21+1.09*rim);
   light+=c*vec3(.091,.134,.177)*smoothstep(438.,443.,film)*(1.-smoothstep(451.,465.,film));
 }
 #ifndef SCHOOL
 if(kind==3.){
   vec4 plane=below(local.x);
   float lift=max(0.,dot(plane,vec4(P,1.)))/length(plane.xyz);
   float pool=smoothstep(.0003,.0147,lift),occlude=smoothstep(.0027,.033,lift);
   light*=mix(vec3(.253,.204,.163),vec3(1.),.68*pool+.32*occlude);
   #ifdef IS_FIN
   alpha*=.35+.65*smoothstep(-.00011,.0031,lift);
   if(part==8.){
      float web=smoothstep(.07,.363,r);
      light*=vec3(.827,.761,.707)*(1.-.091*web);
      alpha*=1.-.116*web;
   }
   #endif
 }
 #endif
 #ifdef IS_FIN
   alpha*=1.-.24*smoothstep(.76,1.,tag.y)*(1.-.45*rim);
 #endif
 light*=1.-.29*schooling.x;
 #if !defined(IS_FIN) && !defined(SCHOOL)
 if(part==0.||part==2.||part==15.)light*=filteredLight(local);
 #endif
 #ifdef CLIENT
 light*=clientShade(P);
 #endif
 vec4 finalColor=oceanColor(light,P);
 #ifdef IS_FIN
 finalColor.a=clamp(alpha*visibility,.0,1.);
 #endif
 gl_FragColor=finalColor;
}`;
const guestColor=common+'\n#define SWIMMER\n'+marine+`
 uniform float kind,visibility,variant;
 uniform vec4 nibble,scoop;
 uniform sampler2D study;
 varying vec3 P,N,local;
 varying vec4 tag;
 float band(float f,float x,float width,float s){return 1.-smoothstep(width-s,width+s,abs(f-x));}
`+nacre+iris+markings+`
void main(){
 vec3 V=normalize(cameraPosition-P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 vec3 H=normalize(V+sun);
 vec3 grain=detail(local,5.82),mottle=detail(local,1.47);
 float part=floor(tag.x+.5);
 vec3 c=markings(part,grain,n,V);
 vec3 sheen=vec3(.034,.047,.066)*pow(sat(dot(n,H)),47.);
 float alpha=1.;
 if(part==1.)cornea(c,sheen,n,V);
 else if(part==0.||part==2.||part==11.){
   overlap(c,n,sheen,V,H,grain,mottle);
   c*=.921+.118*sat(n.y+.52)+.093*mottle.g;
   if(part==2.)c*=.61+.39*smoothstep(.0,.118,tag.y);
   sheen+=vec3(.031,.073,.086)*sq(1.-sat(dot(n,V)));
 }
 #ifdef IS_FIN
 alpha=(part==8.?.48:part==9.?.74:.958)-.26*smoothstep(.84,1.,tag.z);
 #endif
 vec3 E=illumination(P,n,.94,.21);
 vec3 lit=c*(E+.097*day)+sheen*(.079+day);
 vec4 res=oceanColor(lit,P);
 #ifdef IS_FIN
 res.a=alpha;
 #endif
 gl_FragColor=res;
}`;
// The instanced schools use just five species. Fold impossible species
// tests before the driver translates the fragment program. Leave every
// per-pixel calculation for the species actually present unchanged.
const clientColor=colorFish.replace(/\bkind([!=]=)(\d+)\.(?!\d)/g,
 (_,comparison,id)=>String((comparison==='==')===(Number(id)===2)));
const schoolColor=colorFish.replace(/\bkind([!=]=)(1|2|3|7|9|10)\.(?!\d)/g,
 (_,comparison)=>comparison==='=='?'false':'true');
export function buildFish(group,U,kind,size,seed=0,light=false,breed=0){
 const geo=makeModel(kind,light);
 const uniforms={...U,fixation:unit(v()),respiration:unit(new T.Vector2()),scull:unit(new T.Vector2()),breed:unit(breed),nibble:unit(new T.Vector4()),fanReach:unit(0),optic:unit(geo.optic||v(0,0,1)),kind:unit(kind),variant:unit(seed),effort:unit(.3),vertebrae:unit(chain()),finBeat:unit(seed*TAU+1.72),care:unit(0),finPhase:unit(seed*TAU),speed:unit(.42),bend:unit(0),tailLag:unit(0),brake:unit(.22),visibility:unit(1)};
 uniforms.stock=unit(plan(kind).rows[0][0]);
 const maps=U.coats?.value;
 uniforms.study=unit(maps?.[kind]||null);
 if(plan(kind))uniforms.socket=unit(v(...plan(kind).eye));
 const shader={uniforms,vertexShader:swim,fragmentShader:breed?guestColor:colorFish,side:T.DoubleSide};
 const root=new T.Group();group.add(root);
 if(kind===2)uniforms.cleaning=unit(Array.from({length:24},()=>new T.Vector4(0,0,0,0)));
 const body=put(root,geo.body,new T.ShaderMaterial(kind===2?{...shader,fragmentShader:clientColor,defines:{CLIENT:1}}:shader),'Flank');
 finShade(body,geo.fin,uniforms);
 const fins=put(root,geo.fin,new T.ShaderMaterial({...blendAlpha({...shader,defines:{IS_FIN:1},forceSinglePass:true}),depthWrite:kind===1||kind===2||kind===7||kind===10||kind===9}),'Fins');
 root.scale.setScalar(size);
 // Alpha of the HDR target is the distance through water. A membrane
 // must transmit the light shafts behind it. Use a separate weighted
 // distance pass for transparent webs so they can never cut a dark
 // silhouette out of a bright background.
 const edge=new T.Group();
 edge.name='Optical paths';root.add(edge);
 for(const thin of [true,false]){
   if(!thin&&(kind===0||kind===3))continue;
   const weight=thin?(kind===2?.67:kind===3?.681:kind===7?.42:kind===10?.693:.223):1.;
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

// Keep a stable pose for every school member, even while a different
// camera (waterline, mirror, postcard) draws the group. Select a mesh
// using the main lens. Visible fine anatomy has its own instanced pair.
export function fishBatch(group,U,kind,count){
 const info=new T.InstancedBufferAttribute(new Float32Array(count*3),3);
 const stroke=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
 const matrices=new Float32Array(count*16);
 const model=makeModel(kind,'portrait'),chart=plan(kind);
 const uniforms={...U,kind:unit(kind),visibility:unit(1),finPhase:unit(0),stock:unit(chart.rows[0][0]),
   study:unit(U.coats?.value[kind]||null),socket:unit(v(...chart.eye)),optic:unit(model.optic)};
 function layer(geometry,near){
   const schoolInfo=info.clone(),swimStroke=stroke.clone();
   swimStroke.setUsage(T.DynamicDrawUsage);schoolInfo.setUsage(T.DynamicDrawUsage);
   const flags={SCHOOL:1};
   const shader={uniforms,vertexShader:swim,fragmentShader:schoolColor,side:T.DoubleSide,defines:flags};
   function set(source,material){
     const g=source.clone();
     g.setAttribute('schoolInfo',schoolInfo);g.setAttribute('swimStroke',swimStroke);
     const mesh=new T.InstancedMesh(g,new T.ShaderMaterial(material),count);
     mesh.frustumCulled=false;
     mesh.count=0;
     group.add(mesh);
     return mesh;
   }
   const body=set(geometry.body,shader);
   const fins=set(geometry.fin,{...blendAlpha({...shader,defines:{...flags,IS_FIN:1},forceSinglePass:true}),depthWrite:kind!==0});
   body.instanceMatrix.setUsage(T.DynamicDrawUsage);
   fins.instanceMatrix=body.instanceMatrix;
   // Resolve the depth of a dorsal fin in the same plane as the
   // fish it belongs to. Very clear pectorals carry only a little weight.
   const paths=set(geometry.fin,{...shader,fragmentShader:`
       varying vec3 P; varying vec4 tag;
       void main(){
        if(tag.x==8.)discard;
        gl_FragColor=vec4(0.,0.,0.,length(cameraPosition-P));
       }`,transparent:true,forceSinglePass:true,depthWrite:false,blending:T.CustomBlending,
       blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendAlpha:kind===0?.253:kind===5?.738:1.,
       blendSrcAlpha:T.ConstantAlphaFactor,blendDstAlpha:T.OneMinusConstantAlphaFactor});
   paths.instanceMatrix=body.instanceMatrix;paths.renderOrder=2;
   function add(i){
     const k=body.count++;
     const dst=body.instanceMatrix.array;
     for(let j=0;j<16;j++)dst[k*16+j]=matrices[i*16+j];
     schoolInfo.copyAt(k,info,i);
     swimStroke.copyAt(k,stroke,i);
   }
   function finish(){
     const n=body.count;
     fins.count=n;
     paths.count=n;
     if(n>0){
       swimStroke.needsUpdate=true;schoolInfo.needsUpdate=true;
       body.instanceMatrix.needsUpdate=true;
     }
   }
   return {body,fins,paths,add,finish};
 }
 const broad=layer(makeModel(kind,true),false),close=layer(model,true);
 const {body,fins}=broad,order=Array.from({length:count},(_,i)=>i),distance=new Float32Array(count);
 const backToFront=(a,b)=>distance[b]-distance[a];
 // One buffer upload serves both passes. Store the visible fish first
 // in transparent draw order, then append the off-screen shadow casters.
 const bound=new T.Sphere(),extra=new Int32Array(count);
 let visibleBroad=0,visibleClose=0;
 function trim(){
   broad.body.count=broad.fins.count=broad.paths.count=visibleBroad;
   close.body.count=close.fins.count=close.paths.count=visibleClose;
 }
 function select(camera,minimum=2,frustum=null,cast=true){
   let hidden=0;
   body.count=close.body.count=0;
   if(body.visible){
     const magnification=camera.projectionMatrix.elements[5];
     const window=(U.low.value>.5?2.03:3.76)*magnification;
     for(let i=0;i<count;i++){
       const a=i*16,dx=matrices[a+12]-camera.position.x,dy=matrices[a+13]-camera.position.y,dz=matrices[a+14]-camera.position.z;
       distance[i]=dx*dx+dy*dy+dz*dz;
     }
     order.sort(backToFront);
     // Keep the two nearest neighbours in fine detail. The first
     // change from an empty batch to a single instanced draw could
     // otherwise interrupt a close shot on some graphics drivers.
     let rank=count;
     for(const i of order){
       const a=i*16;
       const extent=matrices[a]**2+matrices[a+1]**2+matrices[a+2]**2;
       const layer=--rank<minimum||distance[i]<extent*window*window?close:broad;
       if(frustum){
         bound.center.fromArray(matrices,a+12);
         bound.radius=Math.sqrt(extent)*1.18+.012;
         if(!frustum.intersectsSphere(bound)){
           if(cast)extra[hidden++]=layer===broad?i:~i;
           continue;
         }
       }
       layer.add(i);
     }
   }
   visibleBroad=body.count;visibleClose=close.body.count;
   for(let j=0;j<hidden;j++){
     const i=extra[j];
     if(i<0)close.add(~i);else broad.add(i);
   }
   broad.finish();close.finish();
 }
 return {body,fins,info,stroke,uniforms,select,trim,close,matrices,paths:broad.paths};
}
export {swim,guestColor,colorFish,clientColor,schoolColor};
