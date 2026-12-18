import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'
import {alloy} from './forges.js'
import {atlas} from './atlas.js'
export function between(w){
 let s=w.scene,f=w.random
 sky(w,{amount:.29,haze:.025,stars:.79,tilt:-.16})
 air(w,0x101838,0x885549,.53,.23)
 const moon=planet(w,s,16,'ice',-14,44,-88,{air:0xfdbf99,fill:.08,rim:1.61})
 w.sun.set(.96,.21,-.51).normalize()
 let city=group(s)
 const housing=surface(w,`
   vec2 cells=tc*floor(vec2(7.,27.)+tint.rb*6.);
   vec2 xy=fract(cells);
   vec2 id=floor(cells);
   float n=hash(id+tint.rg*239.);
   float t=abs(cos(sec*.119+5.*n));
   float panes=gate(.12,.17,.78,.84,xy.x)*gate(.21,.24,.74,.78,xy.y);
   float home=step(.41,n+.13*t);
   float value=home*panes;
   vec3 bulbs=mix(vec3(.057,.37,.69),vec3(1.17,.49,.15),sp(.39,.62,n));
   c=vec3(.011,.019,.031)*(.41+abs(nd)+.72*tint.g)+vec3(.081,.042,.026)*pow(fres,3.);
   c+=bulbs*value*(.04+.89*pow(n,3.))*tint;
   c+=vec3(.11,.21,.33)*exp(-min(tc.x,1.-tc.x)*111.);
   float cloud=sp(26.,122.,length(cameraPosition-wp));c=mix(c,vec3(.073,.043,.064),cloud);
   c*=.83+.12*sin(66.*tc.y+.54*sec);
 `,{}, {},'p.y*=.022+.978*wave;','uniform float wave;')
 let grow=U(1)
 housing.uniforms.wave=grow
 instances(city,box(),housing,1056,(o,i)=>{
   let x=f.pm(73),z=f.pm(77)
   if(abs(x)<7.6)x+=Math.sign(x)*9.81
   let h=13+f(35)
   o.position.set(x,-21+h*.5,z);o.rotation.y=(i%2?.032:-.032)*Math.sign(x)
   o.scale.set(1.38+f(3.2),h,2+f(3.89))
   return C(0x658cbf).lerp(C(0xffdaab),f())
 })
 const hero=group(s,5.27,.37,-1)
 const concrete=alloy(w,0x484450,0x6f8cba)
 let b=put(hero,box(3,29,9.6),concrete,1.49,-1,0)
 // Shallow interior mapping. The back wall, hanging lamps, figures,
 // furniture and the glass sit at different depths along the actual ray.
 let windows=surface(w,`
   vec2 grid=tc*vec2(4.,10.),id=floor(grid),q=fract(grid);
   float sd=hash(id*1.36+6.1),rr=hash(id.yx+51.1);
   bool nearRoom=id.y==5.&&id.x>=1.&&id.x<=2.;
   float story=nearRoom?3.-id.x:floor(hash(id)*4.);
   float aa=clamp(length(fwidth(grid))*.46,.0013,.021);
   vec2 dir=-vec2(V.z*.8936,V.y)/max(.11,abs(V.x));
   float frame=rmBox(q,vec2(.5,.495),vec2(.464,.415),aa*1.53);
   vec2 ray=(.5+.499*sign(dir)-q)/mix(dir,vec2(.00001),lessThan(abs(dir),vec2(.00001)));
   float depth=min(min(ray.x,ray.y),.53);
   depth=max(0.,depth);
   vec2 back=q+dir*depth;
   float side=sp(.51,.48,depth);
   float time=sec*(.7+rr*.29)+sd*44.;
   float level=(nearRoom?1.:sp(.062,.33,sd))*(.89+.045*cos(time*.29));
   vec3 color=mix(vec3(.24,.39,.59),vec3(1.,.51,.217),sp(.21,.61,sd));
   if(nearRoom)color=id.x==2.?vec3(1.,.412,.149):vec3(1.,.639,.303);
   float right=mod(id.y+id.x,3.);
   bool flip=right==2.;
   if(flip){back.x=1.-back.x;dir.x=-dir.x;q.x=1.-q.x;}
   vec2 lamp=q+.305*dir;
   float lx=story<1.?.37:.62+.07*cos(rr*6.);
   float ly=.681+.06*sin(sd*86.);
   float reach=length((back-vec2(lx,ly))*vec2(1.1,.98));
   float shade=.29+.62*exp(-reach*2.5)+.12*back.y;
   shade*=1.-.62*side;
   shade*=.55+.45*sp(.0,.19,min(back.y,1.-back.y));
   shade*=1.-.21*sp(.84,.99,abs(back.x-.5)*2.);
   vec3 lit=color*level*shade+vec3(.008,.015,.031);
   // Recessed bookcase and stacked, uneven spines.
   float books=rmBox(back,vec2(.19,.425),vec2(.144,.258),aa);
   vec2 shelf=back*vec2(32.,10.);float b=hash(floor(shelf)+sd);
   float spines=sp(.06,.15,fract(shelf.y))*sp(.59+b*.38,.48+b*.38,fract(shelf.y));
   spines*=sp(.03,.14,fract(shelf.x));
   float molding=rmBox(back,vec2(.194,.452),vec2(.152,.269),aa);
   if(story==1.||story==3.)lit*=1.-.84*molding+(.19+.33*b)*books*spines;
   else{
     vec2 canvas=vec2(.268,.558);
     lit*=1.-.86*rmBox(back,canvas,vec2(.125,.158),aa)+.43*rmBox(back,canvas,vec2(.11,.14),aa);
     lit+=color*.23*rmOval(back,vec2(.305,.59),vec2(.043,.05),aa)*level;
   }
   float cable=rmLine(lamp,vec2(lx,ly),vec2(lx,1.),.0023,aa);
   float lampshade=rmBox(lamp,vec2(lx,ly+.023),vec2(.049+clamp(ly+.064-lamp.y,0.,.084)*.42,.047),aa);
   float bulb=rmOval(lamp,vec2(lx,ly-.018),vec2(.074,.019),aa);
   float glow=exp(-16.*length(lamp-vec2(lx,ly-.025)));
   lit*=1.-.81*max(cable,lampshade)*sp(.3,.31,depth);
   lit+=(vec3(1.25,.809,.335)*bulb+color*1.61*glow)*level*sp(.294,.307,depth);
   vec2 person=q+dir*.202;
   float people=0.;
   float par=sin(time*.43);
   // A reader lifting a book, someone pouring from a pot, a child
   // being lifted and a cat walking up to a windowsill.
   if(story==0.){
     float x=.48+.22*sin(.39*time);
     people=inhabitant(person,vec2(x,.318),1.05,.026*par,.38+.048*cos(time*.7),1.,aa,0.);
     float pot=rmOval(person,vec2(x+.208,.36),vec2(.041,.04),aa);
     people=max(people,pot);
     float cup=rmBox(person,vec2(.663,.302),vec2(.023,.031),aa);
     people=max(people,cup);
   }else if(story==1.){
     people=inhabitant(person,vec2(.353,.303),.98,.027+.017*par,.388+.036*par,1.,aa,1.);
     float book=max(rmLine(person,vec2(.504,.367),vec2(.574,.476+.04*par),.011,aa),
                  rmLine(person,vec2(.504,.367),vec2(.608,.436+.051*par),.009,aa));
     float chair=rmLine(person,vec2(.238,.416),vec2(.302,.163),.021,aa);
     people=max(people,max(book,chair));
   }else if(story==2.){
     float lift=.51+.076*sin(time*1.44);
     people=inhabitant(person,vec2(.594,.352),1.09,-.009,.51+.053*sin(time*1.44),-1.,aa,1.);
     people=max(people,inhabitant(person,vec2(.429,lift),.525,.012,lift+.06,1.,aa,0.));
     people=max(people,rmLine(person,vec2(.428,lift-.021),vec2(.383,lift-.092),.015,aa));
   }else{
     people=inhabitant(person,vec2(.769,.295),.879,.014*par,.304-.053*par,-1.,aa,0.);
   }
   lit=mix(lit,vec3(.011,.009,.019)+color*(.013+.022*person.x),sp(.194,.211,depth)*people);
   vec2 front=q+.121*dir;
   float stuff=rmBox(front,vec2(.494,.117),vec2(.5,.034),aa);
   if(story<2.){
     stuff=max(stuff,rmBox(front,vec2(.678,.276),vec2(.266,.015),aa));
     stuff=max(stuff,rmBox(front,vec2(.825,.207),vec2(.017,.079),aa));
     float bottle=rmBox(front,vec2(.778,.328),vec2(.021,.038),aa);
     stuff=max(stuff,max(bottle,rmLine(front,vec2(.778,.318),vec2(.778,.396),.009,aa)));
   }else{
     float cat=.315+.064*sin(.76*time);
     vec2 pet=front-vec2(cat,.199);
     float a=rmOval(pet,vec2(0.,0.),vec2(.064,.059),aa);
     a=max(a,rmOval(pet,vec2(.04,.049),vec2(.035,.037),aa));
     a=max(a,rmLine(pet,vec2(.025,.062),vec2(.018,.089),.008,aa));
     a=max(a,rmLine(pet,vec2(.054,.062),vec2(.068,.087),.008,aa));
     a=max(a,rmLine(pet,vec2(-.045,-.005),vec2(-.139,.031+.021*sin(time*1.76)),.009,aa));
     stuff=max(stuff,a);
   }
   vec2 fern=front-vec2(story<2.?.136:.862,.146);
   float leaves=rmBox(fern,vec2(0.,.048),vec2(.045+.2*fern.y,.046),aa);
   for(int i=0;i<6;i++){
     float j=float(i),h=.064+.27*hash(vec2(j,rr));
     vec2 v=rot((j-2.5)*.49+.16*par)*(fern-vec2(0.,.093));
     leaves=max(leaves,rmOval(v,vec2(0.,h*.5),vec2(.012+.002*j,h*.5),aa));
   }
   stuff=max(stuff,leaves);
   lit=mix(lit,vec3(.008,.005,.012)+color*.008,stuff*sp(.115,.122,depth));
   // Diffuse drapes and a faint reflection slide in the foreground.
   float cx=q.x+.028*dir.x;
   float folds=.44+.254*sin(86.*cx+rr)+.062*sin(172.*cx);
   float curtain=sp(.105+.055*rr,.09,cx)+sp(.883,.92,cx);
   lit*=1.-sat(curtain*folds);
   lit+=vec3(.041,.093,.19)*(.16+.41*pow(fres,2.))*(.67+.52*cos(32.*V.z+sec*.12));
   lit+=vec3(.081,.11,.151)*exp(-28.*abs(.65*V.z+.67*V.y-.27))*sp(.1,.44,depth);
   c=mix(vec3(.021,.017,.023)*(.47+.26*cos(92.*q.y)),lit,frame);
   c+=vec3(.29,.12,.045)*rmBox(q,vec2(.5,.937),vec2(.468,.004),aa);
   c+=vec3(.072,.11,.18)*sp(.009,.0,abs(q.x-.034));
 `,{},{side:T.DoubleSide},'',`
 float rmBox(vec2 p,vec2 o,vec2 r,float aa){
   vec2 d=abs(p-o)-r;return sp(aa,-aa,max(d.x,d.y));
 }
 float rmOval(vec2 p,vec2 o,vec2 r,float aa){
    return sp(aa,-aa,(length((p-o)/r)-1.)*min(r.x,r.y));
 }
 float rmLine(vec2 p,vec2 a,vec2 b,float r,float aa){
   vec2 d=b-a;float t=sat(dot(p-a,d)/max(dot(d,d),.0000001));
   return sp(r+aa,r-aa,length(p-a-d*t));
 }
 float inhabitant(vec2 p,vec2 hip,float scale,float lean,float lift,float dir,float aa,float hair){
    vec2 shoulder=hip+vec2(lean,.161*scale);
    vec2 head=shoulder+vec2(.018*dir,.084)*scale;
    vec2 elbow=shoulder+vec2(.056*dir,-.103)*scale;
    vec2 wrist=vec2(hip.x+.169*dir*scale,lift);
    if(lift>shoulder.y)elbow+=vec2(.016*dir,.089)*scale;
    float body=rmLine(p,hip,shoulder,.057*scale,aa);
    body=max(body,rmLine(p,hip,hip-vec2(lean*.84,.148*scale),.048*scale,aa));
    body=max(body,rmLine(p,shoulder,head,.026*scale,aa));
    body=max(body,rmOval(p,head,vec2(.043,.058)*scale,aa));
    body=max(body,rmOval(p,head+vec2(.039*dir,.0)*scale,vec2(.013,.012)*scale,aa));
    body=max(body,rmOval(p,head+vec2(-.031*dir,.012)*scale,vec2(.029,.042)*scale,aa));
    if(hair>.5)body=max(body,rmOval(p,head+vec2(-.057*dir,.033)*scale,vec2(.026,.028)*scale,aa));
    body=max(body,rmLine(p,shoulder,elbow,.024*scale,aa));
    body=max(body,rmLine(p,elbow,wrist,.015*scale,aa));
    body=max(body,rmOval(p,wrist,vec2(.018,.021)*scale,aa));
    return body;
 }
 `)
 let view=put(hero,new T.PlaneGeometry(9.4,21),windows,-.036,0,0);view.rotation.y=-pi*.5
 let planes=beads(w,city,5840,i=>{
   let x=f.pm(8.4),y=f.pm(9)-4,z=f.pm(65)
   return [x,y,z,.027+f(.079),C(i%4?0xff7a48:0x27bde4).multiplyScalar(.54+f(.71)),x<0?-1:1,f()]
 },{dynamic:'a.z=mod(a.z+sec*2.1*att.y+65.,130.)-65.;a.x+=2.3*sin(a.z*.132);'})
 let glow=vapor(w,s,[1,-7,-9],[66,7,41],{style:2,steps:11,cold:0x422159,hot:0xc85432,shine:1.03})
 rail(w,[[0,-13,24,42,4,6,-8,-.13,51],[.13,0,18,26,-6,-3,1,.13,58],[.29,-2,6,15,3,4,-4,.21,63],[.42,1,3,5,5,2,-1,-.06,56],[.53,2.89,1,1,5.24,1.4,-.19,-.12,47],[.63,2.36,.31,-2.31,5.6,.96,-2.46,-.09,51],[.72,-.3,3,-9,1,5,-18,.18,62],[.9,0,11,-35,1,9,-44,.21,59],[1,2,18,-49,2,7,-61,.09,52]])
 w.freedom=.19
 w.step((u,t,e)=>{
   const r=bump(.003,.21,.74,.902,u)
   grow.value=max(.003,r)
   city.position.y=(1-r)*-24
   hero.position.y=-27*(1-r)+.37
   planes.gain.value=r;glow.fx.weight.value=.36+.84*r
 })
}
export function choir(w){
 const s=w.scene,f=w.random
 sky(w,{amount:.097,haze:.007,stars:.46,tilt:.43})
 const data=w.route?.length?w.route:Array.from({length:55},(_,i)=>i+1)
 const singers=data.map((id,i)=>{
   const phi=i/data.length*5.25+.69
   let z=4*sin(phi*3)+f.pm(1.26),r=14+f.pm(1.17)
   return {v:V(r*cos(phi),r*sin(phi),z),tone:C([0x76d4ff,0xffbe72,0xec8778,0x8986eb,0x9ef6d6][floor((id-1)/12)]),
    when:(.057+.651*(i/data.length)),size:.28+.009*(atlas[id-1].duration-38)}
 })
 const glow=beads(w,s,singers.length,i=>{
    let a=singers[i];return [...a.v.toArray(),a.size*5.9,a.tone,a.when,a.size]
 },{mode:3,dynamic:'float h=k-att.y;col*=sp(.0,.031,h)*(.36+1.76*exp(-sq((h-.022)*21.)));radius*=.71+.38*sp(.0,.03,h);'})
 let bodies=surface(w,`
  float d=k-tint.g;
  float n=fb(p*5.+.13*sec);
  float live=sp(.0,.026,d);
  vec3 fire=mix(vec3(.97,.29,.13),vec3(.09,.42,.89),tint.r);
  c=mix(vec3(.013,.016,.029)*(.45+n+fres),fire*(.51+1.14*n),live);
  c+=vec3(.086,.066,.053)*fres*fres;
 `)
 instances(s,sphere(1,28),bodies,singers.length,(o,i)=>{
    let a=singers[i];o.position.copy(a.v);o.scale.setScalar(a.size)
    return new T.Color(a.tone.b,a.when,a.tone.r)
 })
 dust(w,s,6100,39,0x9bc6f9,.28)
 const spine=track([[0,1.5,4.4,.19,50],[.28,2.3,9.2,.24,54],[.53,5.8,18,.1,59],[.68,4.94,28,-.13,55],[.81,.71,37,-.12,52],[1,0,43,.14,47]])
 w.fly=k=>{
   let [lead,z,roll,angle]=spine(k),q=sat((k-.057)/.651),a=q*5.25+.69
   let r=14*(1.-smooth(.25,.8,k)),h=r+lead
   w.pose(h*cos(a),h*sin(a),z+4*sin(3*a)*smooth(.62,.32,k),r*cos(a+.11),r*sin(a+.11),1.7*sin(3*a),roll,angle)
 }
}
export function edge(w){
 let s=w.scene,f=w.random
 sky(w,{amount:.73,haze:.056,stars:1.19,tilt:-.44,yaw:1.3,hue:0x456fa1})
 const slats=group(s)
 let glass=surface(w,`
   vec3 a=reflect(-V,N);
   float t=fb(vec3(2.*p.xy,sec*.07));
   float edge=min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y));
   vec3 c0=texture2D(map,uvDir(normalize(a+.09*t))).rgb;
   c=1.33*c0*c0+vec3(.039,.073,.17)*(.77+t)*(.38+fres);
   c+=mix(vec3(.34,.76,1.02),vec3(.95,.52,.34),tint.r)*exp(-edge*91.);
   alpha=.64+.25*tint.b;
 `,{map:U(texture('stars'))},{...over,side:T.DoubleSide},`
    vec3 loc0=(instanceMatrix*vec4(p,1.)).xyz;
    float a=sp(.06,.61,k+.006*loc0.z);
    float sideMove=sign(loc0.x);
    loc0.x+=sideMove*(2.+7.*a)*a+1.6*a*sin(.28*loc0.z+sec*.12);
    loc0.z+=a*5.*sin(.12*loc0.y+sideMove*.74);
    p=(inverse(instanceMatrix)*vec4(loc0,1.)).xyz;
 `,'uniform sampler2D map;')
 instances(slats,new T.PlaneGeometry(1,1,7,18),glass,256,(o,j)=>{
    let x=(.72+f()**2*58)*(j%2?-1:1),z=11-f(42)
    o.position.set(x,f.pm(13),z)
    o.rotation.set(f.pm(.7),f.pm(.67),f.pm(.16))
    o.scale.set(f(3)+.66,6+f(27),1)
    return C(0xffcab7).lerp(C(0x69f0ff),f())
 })
 let water=sea(w,{y:6.8,shine:0x7bd6ff,zenith:0x7ad6e9,skyline:0x194164,water:0x148090,life:.31,swell:.44})
 w.sun.set(.27,.58,-1.).normalize()
 let surfaceGlow=gleam(w,s,16,0x4ee6ff,1.27,.27,3,6.5,-42)
 const rays=Array.from({length:6},(_,i)=>manta(w,s,.84+f(1.72),f(tau),i%3?0x7bdfff:0xf8cb84))
 const rise=beads(w,s,9700,i=>[f.pm(29),f.pm(21),-34+f.pm(20),.03+f(.092),C(0x75ddfe).multiplyScalar(.04+f(.59)),f(),f()],{dynamic:'a.y=mod(a.y+sec*(.42+att.y*.51),24.)-17.;'})
 rail(w,[[0,1,1,28,-3,2,1,-.03,48],[.19,-.4,4.13,14,3,.4,-5,-.14,52],[.39,1.6,1,1,-1,0,-16,.14,56],[.54,-1.2,-1,-15,1,.2,-29,.2,65],[.7,0,-5,-32,3,5,-44,-.18,60],[.84,3,-3,-39,1,7,-46,-.31,61],[1,1,1,-48,3,8,-50,-.19,57]])
 w.freedom=.31
 w.step((u,t,e)=>{
    slats.rotation.z=-.1+.51*smooth(.19,.72,u)
    let q=smooth(.33,.83,u)
    for(let [i,o] of rays.entries()){
     o.position.set(-11+3.8*i+4.2*sin(.132*e+.34*i),3+sin(.45*e+i),-44-.16*e+4*cos(i))
     o.fx.opacity.value=q*.71;o.children[0].gain.value=q
    }
    rise.gain.value=q
 })
}
export function reply(w){
 let s=w.scene,f=w.random
 let sky1=sky(w,{haze:.009,amount:.19,stars:.37,tilt:.34})
 let field=group(s)
 let aurora=vapor(w,s,[6,4,-28],[36,23,24],{style:2,weight:1.69,hot:0x75729d,cold:0x14234a,shine:.58,seed:7.8})
 let trace=echo(w,field,0x6ff6fb)
 trace.scale.setScalar(6.3)
 const path=group(field)
 const ring=sentinel(w,path,[0,0,0],9.8,0xffc67e)
 const points=beads(w,path,10360,i=>{
   let t=f(),a=.74+t*4.936,r=9.8+f.pm(.22)*f()+.073*cos(21.*a)
   return [cos(a)*r,sin(a)*r,f.pm(.73),.017+f(.096),C(i%5?0xf0b98a:0x65dbfc).multiplyScalar(f(.81)),t,f()]
 },{dynamic:'a.xy+=.19*sin(11.*att.y+sec*.31+vec2(1.,2.));col*=.31+.46*pow(.5+.5*cos(att.y*14.-sec*.74),4.);'})
 let reached=U(0)
 const bridge=beads(w,path,5135,i=>{
   let q=f(),a=.74-q*(tau-4.936),r=9.8+f.pm(.27)*f()
   return [cos(a)*r,sin(a)*r,f.pm(.43),.021+f(.111),C(i%6?0x8ad6ff:0xffce72).multiplyScalar(.13+f(.62)),q,f()]
 },{u:{answer:reached},dynamic:'col*=sp(.07,.16,answer-att.y);a.z+=att.z*2.*(1.-sp(.0,1.,answer));'})
 let flares=[-.36,.08,.52].map(a=>gleam(w,path,3,0xffd293,0,.27,9.8*cos(a),9.8*sin(a),1.31))
 const halo=gleam(w,path,24,0x69bdff,.0,.16,0,0,-.7)
 const sun=gleam(w,path,2.1,0x7ccfff,.0,.063,0,0,1.9)
 rail(w,[[0,4,6,32,0,0,-2,-.14,49],[.19,1.6,.4,24,.4,1,2,.08,54],[.35,4.1,-1,19,6,0,0,.091,49],[.48,6,-.6,18,6.2,-.3,0,.04,46],[.56,6.14,-.57,17.6,6.4,-.11,0,.041,46],[.65,3,-1,22,2.2,-.6,0,.17,52],[.77,0,1,26,0,0,0,.061,54],[1,-1,2,12,0,0,0,-.13,62]])
 w.step((k,t,e)=>{
   trace.rotation.z=.16*sin(e*.15);trace.scale.setScalar(5.77-.75*bump(.38,.49,.58,.77,k))
   const q=1-w.cross/w.duration,a=k/q
   const manual=Number.isFinite(w.answerBeat)
   const beat=manual?w.answerBeat:100
   reached.value=1.21*(manual?smooth(0,2.84,beat):smooth(.69,.855,a))
   for(let i=0;i<3;i++){
     let t=[.42,.5,.727][i]
     flares[i].energy.value=(i===2&&manual?bump(.07,.39,1.76,4.5,beat):bump(t-.01,t+.021,t+.057,t+.17,a))*2.1
   }
   halo.energy.value=(manual?bump(0,1.6,3.4,8.7,beat):bump(.69,.78,.84,.985,a))*.83
   sun.energy.value=(manual?bump(.16,.57,1.29,6.,beat):bump(.718,.75,.84,.99,a))*1.06
   sky1.dots.gain.value=.31+.39*smooth(.67,.88,a)
   aurora.fx.weight.value=1.7-.97*smooth(.4,.56,a)
 })
 w.preRender=cam=>{
   let k=w.us.k.value,r=cam.position.distanceTo(w.pos)
   path.rotation.y=.25*sin(.06*w.us.sec.value)+.11*sin(.12*r)
   let choice=sat(r/2.5)*bump(.41,.498,.55,.65,k)
   if(!Number.isFinite(w.answerBeat))reached.value+=.29*choice
   trace.position.x=-.61+choice*.58
 }
}
