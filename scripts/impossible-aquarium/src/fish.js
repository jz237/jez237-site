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
 [.264,.184,-.162,.048],[.313,.113,-.122,.039],[.348,.044,-.093,.03],
 [.378,-.017,-.066,.021],[.43,-.024,-.057,.014],[.497,-.024,-.053,.01]];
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
const dims=[
 [silver,[.368,.021,.032]], [copper,[.318,.039,.031]], [tang,[.342,.069,.032]], [perch,[.344,.094,.036]],
 [small,[.33,.041,.042]], [small,[.33,.042,.041]], [small,[.312,.055,.055]], [tang,[.352,.056,.031]]];
const cache=new Map();
function profile(rows,u){
  const x=clamp(u,0,.999999)*(rows.length-1), i=x|0,t=x-i;
  const A=rows[Math.max(0,i-1)],B=rows[i],C=rows[i+1],D=rows[Math.min(i+2,rows.length-1)];
  return B.map((b,j)=>b+t*.5*(C[j]-A[j]+t*(2*A[j]-5*b+4*C[j]-D[j]+t*(3*(b-C[j])+D[j]-A[j]))));
}
export function makeModel(kind,light){
 const id=kind+':'+light;if(cache.has(id))return cache.get(id);
 const [rows,eye]=dims[kind];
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
   return v(x,y,z);
 }
 function widthAt(x,y){
   let a=0,b=1;for(let j=0;j<16;j++){
     let m=(a+b)/2;if(profile(rows,m)[0]<x)a=m;else b=m;
   }
   const [,t,d,w]=profile(rows,(a+b)*.5);let c=clamp(2*(y-d)/(t-d)-1,-1,1);
   return w*Math.sqrt(1-c*c)*(1+.12*c);
 }
 skin(body,light?10:55,light?8:32,0,(s,t)=>{
   let p=trunk(s,t),a=trunk(s+.0003,t).sub(trunk(s-.0003,t)),b=trunk(s,t+.0003).sub(trunk(s,t-.0003));
   let n=b.cross(a).normalize();
   return [p,n];
 });
 function oval(x,y,z,w,h,b,region,side=1){
   skin(body,light?7:20,light?4:12,region,(i,j)=>{
     let a=i*TAU,c=Math.cos(j*PI),s=Math.sin(j*PI);
     let n=v(s*Math.cos(a),c,s*Math.sin(a));
     let p=v(x+w*n.x,y+h*n.y,z+b*n.z);
     return [p,v(n.x/w,n.y/h,n.z/b).normalize(),n.x,n.y,side];
   });
 }
 const [ex,ey,er]=eye;
 const isC=kind===1,isT=kind===2||kind===7;
 for(const side of [-1,1]){
   const z=widthAt(ex,ey);
   oval(ex,ey,side*z,er*1.11,er*1.07,er*.55,1,side);
   if(!light){
     const x=isC?.193:kind===0?.256:.218;
     const size=isC?.248:kind===0?.135:.21;
     skin(body,15,14,2,(u,f)=>{
       let a=x+(u-.09)*.070+sq(f-.51)*.091;
       let b=size*(f-.51)+(isC?-.025:.001);
       let c=widthAt(a,b)-.004+.008*(1.-u);
       return [v(a,b,c*side),v(.18,(f-.51)*1.43,side).normalize(),u,f,side];
     });
     const lip=rows.at(-1);
     oval(lip[0]-.017,(lip[1]+lip[2])*.5+side*.009,0,.022,.007,isC?.012:.017,3,side);
     oval(ex+.032,ey-.039,widthAt(ex+.032,ey-.039)*side,.004,.0035,.0027,4,side);
   }
 }
 // The tail is a fan of separate tapered rays, joined by thin tissue.
 const root=rows[0][0]+.017,tailH=isC?.155:isT?.161:kind===3?.08:kind===6?.23:.146;
 skin(fin,light?5:13,light?10:40,5,(u,j)=>{
   let t=j*2-1,h=Math.abs(t),fork=kind===0?.124:isC?-.019:isT?.056:kind===3?-.032:.091;
   let p=v(mix(root,-.51+fork*(1.-Math.pow(h,1.57))+.003*Math.cos(j*PI*41),u),
      mix((isC?.039:.022)*t,tailH*t,u),.011*Math.sin(u*3.1)*(1.-.29*h));
   return [p,v(.06,-.07*t,1).normalize(),j,u,0];
 });
 function sail(sign,xs){
   skin(fin,light?8:50,light?2:7,sign>0?6:7,(u,w)=>{
     const [x,y,a,b]=profile(xs,u);
     let spines=.003*Math.sin(u*66.*PI);
     let notch=isC&&sign>0?.043*Math.exp(-sq((u-.53)*44)):0;
     let p=v(mix(x,a,w),sign*mix(y,b-notch+spines,w),Math.sin(u*7.4+w*3.)*.006*w);
     return [p,v(0,.046*sign,1).normalize(),u,w,sign];
   });
 }
 if(isC){
   sail(1,[[.20,.235,.20,.252],[.134,.251,.142,.329],[.07,.262,.062,.36],[-.014,.25,-.036,.392],[-.107,.196,-.147,.407],[-.175,.12,-.238,.402],[-.227,.074,-.292,.371],[-.26,.039,-.319,.219],[-.308,.018,-.324,.035]]);
   sail(-1,[[.089,.223,.082,.251],[-.057,.214,-.1,.312],[-.148,.182,-.235,.329],[-.219,.093,-.325,.298],[-.28,.034,-.344,.199],[-.314,.016,-.318,.04]]);
 }else if(isT){
   sail(1,[[.255,.139,.253,.189],[.118,.182,.113,.262],[-.04,.15,-.132,.273],[-.161,.132,-.275,.217],[-.259,.069,-.318,.148],[-.3,.039,-.298,.046]]);
   sail(-1,[[.105,.176,.098,.218],[-.026,.163,-.061,.226],[-.17,.091,-.231,.206],[-.252,.048,-.334,.125],[-.295,.033,-.298,.034]]);
 }else{
   const k=kind>=4?1.42:1;
   sail(1,[[.155,.081*k,.146,.118*k],[.096,.085*k,kind===6?-.14:.027,(kind===6?.249:.168)*k],[.036,.081*k,-.03,.151*k],[-.04,.066*k,-.104,.113*k],[-.117,.042*k,-.174,.099*k],[-.208,.026*k,-.235,.044*k],[-.24,.026*k,-.24,.034*k]]);
   sail(-1,[[-.016,.056*k,-.029,.076*k],[-.081,.045*k,-.12,.103*k],[-.167,.025*k,-.218,.078*k],[-.211,.024*k,-.239,.034*k]]);
 }
 for(const side of [-1,1]){
   const h=isC?.156:kind===0?.209:.174;
   const z=widthAt(h,0);
   skin(fin,light?4:21,light?3:11,8,(u,w)=>{
    const span=(.11+.13*Math.sin(PI*(.14+.86*u)))*w;
    let y=(isC?-.06:-.019)+(.02+.14*w)*(u-.56);
    let p=v(h-span*.72,y,(z+.002+span*.45)*side);
    return [p,v(.39,.03,side).normalize(),u,w,side];
   });
   if(!light){
     let a=isC?.128:kind===0?.086:.114,k=isC?.209:isT?.184:kind===3?.068:.12;
     skin(fin,13,6,9,(u,w)=>{
       let L=(1.-u*.66)*w;
       let p=v(a-.154*L-u*.043,-k-(isC?.166:.068)*w+.024*u,side*(.019+.012*w));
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
   float sift=smoothstep(.38,.495,p.x)*(.6+.4*cos(time*2.36));
   p.y+=sift*.018*sign(p.y-.01);
 }
 if(feature.x==8.){
   float k=sin(t*1.074+side*.47);
   float reach=feature.z;
   float paddle=reach*(.036+.07*brake+.048*k);
   p.x+=paddle*.78;
   p.z+=paddle*side;
   p.y+=reach*.042*cos(t*1.074+side*.47);
   n.x+=.38*k;
 }else if(feature.x==2.){
   p.z+=side*(.003+.003*sin(time*6.1+speed))*(1.-feature.y)*sin(3.14159*feature.z);
 }else if(feature.x==3.){
   p.y+=.0034*side*(.5+.5*sin(time*6.1+speed));
 }else if(feature.x>=6.)p.z+=.006*sin(10.*p.x+t)*feature.z;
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

const colorFish=common+marine+`
uniform float finPhase,kind,variant,visibility;
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
float band(float f,float x,float width,float s){
 return 1.-smoothstep(width-s,width+s,abs(f-x));
}
vec3 skinColor(vec2 p,float part,float r,vec3 n,vec3 V){
 float x=p.x,y=p.y;
 float shade=1.-.26*smoothstep(.00,.135,y);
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
   if(part>4.5)c=mix(c,vec3(.36,.52,.63),.46);
 }else if(kind==1.){
   float a=x-.11*y+.16*y*y;
   c=mix(vec3(1.,1.08,.97),vec3(.55,.69,.65),smoothstep(.13,.32,y));
   float b=band(a,.312,.015,.003)+band(a,.195,.027,.004)+band(a,.041,.035,.003)+band(a,-.167,.053,.005);
   float edges=band(a,.312,.019,.002)+band(a,.195,.033,.003)+band(a,.041,.041,.003)+band(a,-.167,.059,.004);
   c=mix(c,vec3(.22,.09,.026),sat(edges));
   c=mix(c,mix(vec3(1.2,.21,.008),gold,.4+.42*sin(12.*y+1.)),sat(b));
   float yellow=smoothstep(.214,.28,abs(y)+max(0.,-x-.13)*.36)*smoothstep(.07,-.164,x);
   c=mix(c,gold,yellow);
   c=mix(c,gold,smoothstep(.154,.432,x)*smoothstep(.035,.124,x-.31));
   c=mix(c,black,band(x,-.315,.012,.003));
   float spot=length((p-vec2(-.195,.244))*vec2(1.07,.97));
   c=mix(c,vec3(.68,.93,1.09),1.-smoothstep(.051,.058,spot));
   c=mix(c,black,1.-smoothstep(.042,.046,spot));
   c=mix(c,vec3(.76,.42,.08),smoothstep(.405,.5,x));
   if(part==5.)c=mix(gold,vec3(.86,.83,.71),smoothstep(.01,.29,tag.z));
   if(part==8.)c=vec3(.65,.71,.69);
   if(part==6.||part==7.){
     c*=mix(vec3(1.13,.86,.57),vec3(1.),smoothstep(.02,.45,r));
     c=mix(c,vec3(.035,.075,.103),smoothstep(.91,.953,r));
     c=mix(c,vec3(.92,.78,.55),smoothstep(.967,.998,r));
   }
   if(part==9.)c=gold;
   if(part==6.||part==7.){
     c=mix(c,gold,.89*band(r,.929,.065,.012));
     c=mix(c,vec3(.87,1.,1.1),.72*band(r,.85,.016,.008));
   }
 }else if(kind==2.){
   c=mix(vec3(.022,.094,.79),vec3(.028,.32,1.25),smoothstep(-.11,.21,y));
   float a=.069+.055*sin(x*5.+1.4);
   float width=.031+smoothstep(.34,-.16,x)*.061;
   float mark=band(y,a,width,.006)*smoothstep(.392,.278,x);
   float hook=band(y,-.031+.44*sq(x+.031),.056,.006)*smoothstep(.087,.004,x);
   c=mix(c,black,sat(mark+hook));
   c=mix(c,vec3(.04,.29,1.26),1.-smoothstep(.068,.075,length((p-vec2(-.047,.054))*vec2(.47,1.25))));
   if(part==5.||x<-.208)c=mix(c,vec3(1.59,.97,.018),smoothstep(.218,.242,-x-abs(y)*1.53));
   if(part==8.)c=mix(black,gold,smoothstep(.65,.74,r));
   if(part==6.||part==7.)c=mix(c,black,.84*band(r,.8,.078,.017));
 }else if(kind==3.){
   c=mix(vec3(.9,.66,.32),vec3(.96,.93,.73),smoothstep(.083,-.036,y));
   float dotrow=length(vec2((fract(8.8*x+.26)-.5)*.109,y-.034*sin(x*21.)));
   c=mix(c,vec3(.61,.17,.014),1.-smoothstep(.021,.028,dotrow));
   c+=vec3(.056,.32,.61)*band(y,.063-.012*cos(38.*x),.005,.004);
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
 float part=tag.x,u=tag.y,r=tag.z;
 vec3 c=skinColor(p,part,r,n,V);
 float alpha=1.;
 float shimmer=.0;
 float f=dot(n,V);
 float rim=pow(1.-sat(f),2.);
 vec3 H=normalize(V+sun);
 vec3 sheen=vec3(.0);
 if(part<.5||part==2.){
   vec2 st=p*vec2(64.,77.);
   st.y-=.71*sin(6.3*p.x)+.23*st.x;
   float row=floor(st.y);
   st.x+=mod(row,2.)*.5;
   vec2 l=fract(st)-.5;
   float scale=length(vec2(l.x+.29*sq(l.y),l.y));
   float vis=(1.-smoothstep(.32,.93,length(fwidth(st))))*smoothstep(.36,.26,p.x);
   float lit=hash(floor(st));
   float ridges=band(scale,.42,.042,.044);
   c*=1.+(.19*(lit-.46)-.24*ridges+.1*l.y)*vis;
   shimmer=vis*pow(max(.0,sin(lit*4.+p.y*19.+8.*f)),12.)*smoothstep(.16,.55,l.x+.5);
   c+=vec3(.12,.28,.36)*shimmer*(1.-smoothstep(.25,.52,scale))*(kind==0.?1.34:.24);
   c+=vec3(.027,.079,.126)*rim;
   vec3 gloss=mix(vec3(.16,.39,.53),vec3(1.42,1.28,.93),sat(dot(n,H)));
   sheen=gloss*pow(sat(dot(n,H)),kind==0.?22.:50.)*(kind==0.?1.8:.38);
   if(part==2.){
     c*=.41+.59*smoothstep(.02,.095,u);
     c+=vec3(.114,.13,.159)*band(u,.137,.034,.02);
   }
 }else if(part==1.){
   vec2 at=vec2(u,r)+vec2(-.09+.057*sin(time*1.7+variant*6.),.059*cos(time*.94));
   float k=length(at);
   vec3 iris=kind==2.?vec3(.11,.32,.41):kind==0.?vec3(.65,.71,.46):vec3(1.,.56,.052);
   c=mix(vec3(.002,.005,.008),iris,smoothstep(.52,.57,k)*(1.-smoothstep(.72,.86,k)));
   c*=.81+.28*sin(atan(r,u)*51.)+.12*cos(atan(r,u)*37.);
   c*=1.-.83*smoothstep(.79,1.,k);
   c+=vec3(.068,.19,.23)*smoothstep(.16,.67,r);
   sheen=vec3(1.68,2.25,2.34)*peak(length(at-vec2(.27,.33))/.123)+vec3(.42,.69,.75)*pow(sat(dot(n,H)),27.);
 }else if(part==3.){c*=.67+.41*r;}
 else if(part==4.)c*=.17;
 else{
   float periods=part==5.?23.:part==8.?15.:35.;
   float wav=u*periods+.047*sin(r*11.+u*7.);
   float k=1.-smoothstep(.05,.132,abs(fract(wav)-.5));
   k*=1.-smoothstep(.24,.75,fwidth(wav));
   c*=.74+.43*k+.16*cos(6.283*wav);
   float dense=kind==0.?.25:kind==1.?.88:.81;
   if(part==8.||part==5.&&kind==1.)dense=.21;
   alpha=dense+.38*k+.136*(1.-r)+.14*rim;
   if(part==6.||part==7.)alpha+=.38*(1.-r);
   sheen+=vec3(.17,.22,.26)*k*rim;
 }
 vec3 E=illumination(P,n,1.,part>=5.?.72:.24);
 vec3 light=E*c+sheen*(.067+day);
 if(kind==0.&&part<.5)light+=vec3(.24,.35,.38)*sq(1.-abs(n.y))*(.11+day*.28);
 if(kind==3.)light+=c*vec3(.41,.27,.11)*day;
 if(kind==0.)light*=1.+reveal*vec3(1.87,1.52,1.41);
 light+=vec3(1.4,1.77,1.88)*schooling.y*max(.23,abs(n.z));
 if(kind==6.)light+=c*vec3(.067,.137,.211)*(1.-day);
 if(kind==1.)light+=c*vec3(.154,.129,.114)*smoothstep(452.,466.,film)*(1.-smoothstep(506.,519.,film))*(1.-day);
 if(kind==0.){
   light+=vec3(.015,.128,.21)*stars*(.14+.8*rim);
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
 return {body,fins,root,kind,size,uniforms,seed};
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
