// Object-space emission and absorption. Back faces stay renderable from inside.
import {T,V,C,put,group,beads,gleam,U,shader,vertex,vary,over,addBlend,sphere,pi,tau,sin,cos,exp,abs,sqrt,pow,curve,tube,flat,min,max,smooth,sat,bump,rng,mix} from './matter.js'

export function vapor(w,parent,position,size,config={}){
 const {cold=0x2360ac,hot=0xff9664,weight=1,shine=1,style=0,steps=22,seed=0}=config
 const hd='varying vec3 eye;'
 const m=shader(w,vertex('eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;',hd),vary+hd+`
 uniform vec3 cold,hot;uniform float weight,shine,frequency,birth,style;
 float density(vec3 q){
  float r=dot(q,q);
  vec3 t=q*frequency+vec3(variant+birth,.012*sec,0.); if(style>.5&&style<1.5)t.y*=1.7;
  float s=n3(t+4.*birth);float n=fb(t+vec3(s,0.,-.4*s));
  float f=1.-r;
  if(style<.5){
    // Folded molecular cloud torn by a stellar nursery.
    f*=sp(.34,.7,n+.11*q.y);
    f*=sp(.09,.53,length(q-vec3(.19,-.04,.29))+.17*n);
  }else if(style<1.5){
    float y=q.y+.72;
    vec2 spine=q.xz+vec2(.085*sin(6.*q.y+birth*8.)+.32*q.y*q.y,.068*cos(12.*q.y+birth));
    float base=.39+.28*(.74-q.y)+.078*sin(10.*q.y+7.*birth);
    float d=length(spine*vec2(1.12,.95));
    float dust=fb(q*vec3(10.,24.,10.)+4.*birth+2.6*n);
    float rim=.58*n+.42*dust;
    f=sp(base+.09,base-.19,d+1.29*(rim-.46))*sp(1.,.77,r)*sp(.54,.36,q.y-.58*(.53-rim));
    f*=.21+2.35*sp(.29,.71,dust);
  }else if(style<2.5){
    float ridge=q.y-.28*sin(5.*q.x+q.z*3.+s)+.23*(n-.5);
    f=max(.0,f)*exp(-17.*abs(ridge))*n*3.;
  }else if(style<3.5){
    float f1=abs(length(q)-.62+.22*(n-.5));
    f=exp(-24.*f1)*(.21+.96*n);
  }else if(style<4.5){
    float d=length(q.xz);
    f=sp(1.,.62,r)*sp(.46,.11,d-q.y*.27+.15*(n-.5))*n;
  }else{
    f=sp(.28,.64,n)*sp(1.,.37,r);
  }
  return max(0.,f);
 }
 void main(){
   vec3 rd=normalize(p-eye);
   float b=dot(eye,rd),h=b*b-dot(eye,eye)+1.;
   if(h<=0.)discard;
   float start=max(0.,-b-sqrt(h)),finish=-b+sqrt(h);
   float count=clamp(floor(float(SAMPLES)*detail+.5),8.,float(SAMPLES));
   float stepSize=(finish-start)/count;
   float trans=1.;vec3 sum=vec3(0.);
   float d=start+stepSize*(.25+.49*hash(gl_FragCoord.xy));
   vec3 lightDir=vec3(.64,.67,.38);
   for(int i=0;i<SAMPLES;i++){
     if(float(i)>=count||trans<.026)break;
     vec3 q=eye+rd*d;
     float den=density(q);
     if(den>.003){
       float bright=sp(-.52,1.07,dot(q,lightDir)+.56*n3(q*5.+birth)-den*.46);
       float nf=n3(q*frequency*5.+1.12*birth);
       float edge=sp(.7,.16,den);
       vec3 albedo=mix(cold,hot,sp(.13,.92,bright+.65*(nf-.41)));
       float heat=.38+.97*bright+.53*edge+.32*nf;
       float light=1./(.18+6.*dot(q-vec3(.34,.2,-.03),q-vec3(.34,.2,-.03)));
       vec3 scattered=albedo*(.18*heat+.26*light+.09*nf*edge);
       scattered+=vec3(.73,.74,1.)*pow(bright,4.)*.053; if(style>.5&&style<1.5)scattered*=.17+1.8*edge+1.45*pow(bright,2.);
       float alpha=1.-exp(-den*stepSize*weight*4.);
       sum+=trans*alpha*scattered;
       trans*=1.-alpha;
     }
     d+=stepSize;
   }
   gl_FragColor=vec4(sum*shine,1.-trans);
 }`,{cold:U(C(cold)),hot:U(C(hot)),weight:U(weight),shine:U(shine),style:U(style),frequency:U(config.frequency??3.85),birth:U(seed)},{...over,defines:{SAMPLES:steps},premultipliedAlpha:true,side:T.BackSide})
 const o=put(parent,sphere(1,42),m,...position)
 if([15,16,17,18,19,20,23].includes(w.id)){
   // Composite behind solid bodies via the far-depth plane. Keep
   // their transmittance together when rendering a very dense screen.
   (w.cloudPass??=[]).push(o)
 }
 o.scale.set(...size);o.renderOrder=config.order??-3;o.fx=m.uniforms
 return o
}
// Logarithmic spiral arms split into dark dusty streamers, stellar knots and hot gas.
export function spiral(w,parent,R,at,opt={}){
 const f=rng(opt.seed??7112),o=group(parent,...at),arms=opt.arms??3
 o.rotation.set(...(opt.angle||[.45,-.3,-.25]))
 const hue=C(opt.color??0x79afff),warm=C(opt.warm??0xffc686),N=opt.count??41000
 let knots=Array.from({length:74},()=>[f()**.86,floorSafe(f(arms)),f.pm(.15)])
 function points(i,gas){
   let v=gas&&f()<.27?knots[i%74]:null
   let a=v?v[0]+f.pm(.041):f()**.87,arm=v?v[1]:floorSafe(f(arms)),dust=gas&&f()<.18
   let theta=tau*arm/arms+(opt.tight??5.1)*Math.log(.17+.91*a)+(v?v[2]:0)+(f.pm()+f.pm())*(.086+.073/(.22+a))+(f()<.17?f(tau):0)
   let x=R*a*cos(theta),y=R*a*sin(theta),z=R*f.pm()*(.019+.067*exp(-a*7.))*f()
   if(opt.tail){x+=R*opt.tail*a*a*(.7*cos(theta)+.33);y-=R*opt.tail*.74*a*a*sin(theta*1.4);z+=R*.17*a*a*sin(theta)}
   let c=warm.clone().lerp(hue,smooth(.055,.45,a)).lerp(C(0xf5fbff),f(.44))
   if(v&&gas&&i%3===2)c=C(0xf25483)
   let y0=pow(f(),5),s=gas?(v?.025:.038)+f(.09):.00096+.00375*y0
   c.multiplyScalar((gas?.022+.059*f():.16+1.72*y0)*(1.-.42*a))
   return [x,y,z,s*R,c,a,f()]
 }
 let gas=beads(w,o,Math.round(N*.26),i=>points(i,true),{mode:1,gain:opt.gas??1.15,order:-1})
 let stars=beads(w,o,N,i=>points(i,false),{mode:3,gain:opt.power??1.8,order:1})
 let core=gleam(w,o,R*.44,opt.warm??0xffbc7c,.56,.04);core.renderOrder=0
 let nucleus=gleam(w,o,R*.114,0xffedd6,1.1,.09)
 o.userData.gas=gas;o.userData.stars=stars;o.userData.core=core;o.userData.nucleus=nucleus
 let angle=o.rotation.z
 w.step((u,t,s)=>{o.rotation.z=angle+s*(opt.spin??.003)})
 return o
}
function floorSafe(n){return Math.floor(n)}

export function plume(w,par,pos,height,spread,color=0xfab07e,period=6,count=2900){
 let f=w.random,p=group(par,...pos)
 let dots=beads(w,p,count,i=>{
   let a=f(tau),r=spread*sqrt(f())
   return [r*cos(a),height*(.61+f(.43)),r*sin(a),height*(.004+f(.026)),C(color).multiplyScalar(.12+f(.32)),f(),f()]
 },{mode:1,dynamic:`
 float j=fract(sec*(.73+.43*att.z)/cycle+att.y);
 a.xz*=j*j*(.76+.42*att.y);a.y*=sin(j*2.56);
 radius*=.51+1.4*j;col*=pow(1.-j,1.26)*sp(.0,.09,j);
 `,u:{cycle:U(period)}})
 return p
}
export function vaporTest(w){
 vapor(w,w.scene,[0,0,0],[10,8,8],{style:0,hot:0xff8d57,weight:2.4})
 gleam(w,w.scene,6,0xffcc88,.68,.62,2,0,2);spiral(w,w.scene,7,[-4,2,-15])
 w.fly=(u,t)=>w.pose(-5+u*9,0,15-u*20,0,.2,-12,.08,55)
}
