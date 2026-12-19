import * as T from 'three';
import {v,up,forward,col,rng,put,unit,gate,smooth,key,blendAlpha} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {common,marine,lens} from './light.js';
import {clinic} from './current.js';
import {flank} from './fish.js';
import {stepping,sweep} from './cleaning.js';
import {carapace,appendages,abdomen} from './exoskeleton.js';
import {spongeTube} from './sponges.js';
import {chitin,hair} from './chitin.js';
import {grip} from './hold.js';

function animal(w,glass=false){
 const shell=new MeshBatch(),eyes=new MeshBatch(),feelers=new MeshBatch(),clear=new MeshBatch();
 carapace(shell,clear,glass);
 appendages(shell,clear,eyes,feelers,glass);
 const root=new T.Group();w.fauna.add(root);root.scale.setScalar(glass?.035:.096);
 const tail=abdomen(glass);
 const uniforms={...w.U,pleon:unit(tail.rows),glass:unit(glass?1:0),busy:unit(0),gleam:unit(0),signal:unit(0),
   pigmentMap:unit(w.U.coats?.value.lysmata||w.U.stone.value)};
 const vertexShader=common+lens+`
 attribute vec4 life;
 attribute vec3 aCol;
 varying vec3 baseC,N,P,local;
 varying vec4 meta;
 varying vec3 hairline;
 uniform float busy,glass,signal;
 uniform vec2 eyeSize;
 uniform vec4 pleon[6];
 void main(){
   vec3 p=position,n=normal;
   baseC=aCol;meta=life;local=position;
   float s=life.w,t=time*(glass>.5?1.21:1.);
   if(life.x==1.){
     float k=smoothstep(.0,.16,-p.y);
     float a=t*(glass>.5?6.3:11.42)+7.23*s+busy*1.47*sin(5.15*t);
     float amp=glass>.5?.024:.014+.013*busy;
     p.x+=k*amp*sin(a);
     p.z+=k*(glass>.5?.029:.017)*sin(s*13.+t*4.98);
     p.y+=k*max(.0,cos(a))*(.032+busy*.027);
   }else if(life.x==2.){
     float wave=t*13.83+1.379*s+.767*sin(t*1.834);
     float k=life.y*life.y;
     p.z+=.0075*k*sin(wave-.39*life.y);
     float pluck=busy*smoothstep(.11,.93,cos(3.7*t+2.*s));
     p.x+=k*(.013*sin(wave)+.028*pluck);
     p.z-=k*sign(s)*.008*pluck;
     p.y+=.024*k*cos(wave);
   }else if(life.x==3.){
     float h=life.y;
     float k=h*h;
     float turn=.73*sin(1.18*t+1.274*s)+.27*sin(2.367*t-1.8*s);
     float probe=smoothstep(.52,.967,sin(t*1.31+2.74*s))/(1.+signal);
     float reach=k*probe*(.42+.58*busy);
     p.x+=.062*reach;
     p.z-=sign(s)*.094*reach;
     p.y+=reach*(.054*sin(11.71*t-3.1*h)-.087);
     float flow=t*2.49-4.39*h+s;
     float pitch=1.73*t+.69*s+.32*sin(.81*t+3.41*s);
     float dance=signal*sin(7.96*t+6.78*s-h*3.6);
     float span=glass>.5?.53:abs(s)>1.53?.57:1.;
     p.z+=span*(h*(.173*turn+.15*dance)+k*(.217*sin(flow)+.037*cos(flow*1.98)));
     p.y+=span*(h*(.179*cos(pitch)+.087*dance)+k*(.098*sin(flow+.24)+.066*cos(flow*.612)));
     p.x-=span*k*(.071*sin(pitch)+.048*sin(2.4*s+3.67*t));
   }
   if(life.x==5.||life.x==14.){
     // Eyes on movable peduncles make small independent scans.
     float side=sign(p.z);
     float arm=life.x==5.?1.:life.y;
     vec3 base=vec3(.305,.043*(glass>.5?.841:1.),side*.018);
     float az=arm*(.049*sin(t*.814+side*1.61)+.057*tanh(3.32*cos(1.297*t-2.11*side)));
     float el=arm*(.059*sin(2.14*t+.794*side)+.051*cos(2.41*t+.17*side));
     mat2 sweep=mat2(cos(az),sin(az),-sin(az),cos(az));
     mat2 rise=mat2(cos(el),sin(el),-sin(el),cos(el));
     p-=base;
     p.xz=sweep*p.xz;p.yz=rise*p.yz;
     p+=base;n.xz=sweep*n.xz;n.yz=rise*n.yz;
   }
   if(life.x!=8.&&life.x!=1.&&p.x<.09){
     float x=p.x;
     if(life.x==2.)x=.039-.096*floor(s+.5);
     if(life.x==9.||(life.x==13.&&p.x<-.372))x=-.465;
     vec4 joint=vec4(0.,0.,1.,0.);
     joint=mix(joint,pleon[0],1.-smoothstep(.061,.087,x));
     joint=mix(joint,pleon[1],1.-smoothstep(-.033,-.005,x));
     joint=mix(joint,pleon[2],1.-smoothstep(-.134,-.106,x));
     joint=mix(joint,pleon[3],1.-smoothstep(-.235,-.209,x));
     joint=mix(joint,pleon[4],1.-smoothstep(-.338,-.314,x));
     joint=mix(joint,pleon[5],1.-smoothstep(-.409,-.385,x));
     mat2 hinge=mat2(joint.z,joint.w,-joint.w,joint.z);
     p.xy=hinge*p.xy+joint.xy;n.xy=hinge*n.xy;
   }
   hairline=vec3(0.,0.,-1.);
   if(life.x==3.){
     // Widen subpixel hairs just enough to resolve both edges, and
     // preserve their energy with proportional coverage in the fragment.
     vec3 point=(modelMatrix*vec4(p,1.)).xyz;
     float pixel=distance(point,cameraPosition)/(max(1.,eyeSize.y)*projectionMatrix[1][1]*length(modelMatrix[0].xyz));
     vec3 middle=(modelMatrix*vec4(p-normal*life.z,1.)).xyz;
     vec4 clip=projectWet(middle);
     float depth=max(1.e-5,clip.w);
     hairline=vec3((.5+.5*clip.xy/depth)*eyeSize,
       .5*life.z*eyeSize.y*projectionMatrix[1][1]*length(modelMatrix[0].xyz)/depth);
     float r=life.z+min(.0137,2.017*pixel);
     p+=normal*(r-life.z);
   }
   N=normalize(mat3(modelMatrix)*n);
   P=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectWet(P);
 }`;
 const fragmentShader=common+marine+chitin;
 const opts={uniforms,vertexShader,fragmentShader,side:T.DoubleSide};
 const mat=new T.ShaderMaterial(opts);
 const thin=new T.ShaderMaterial(blendAlpha({...opts,defines:{THIN:1},forceSinglePass:true}));
 const bodyMat=glass?new T.ShaderMaterial(blendAlpha({...opts,defines:{THIN:1,SHEATH:1},
   uniforms:{...uniforms,throughReef:unit(null),throughGain:unit(0)},forceSinglePass:true})):mat;
 // Alpha on the optical target contains focus distance. A faint subject
 // over a distant flower needs to stay legible at a wide aperture.
 const outer=put(root,shell.make(),bodyMat,'Segmented carapace');
 if(glass){
   outer.onBeforeRender=(renderer,scene,camera,geometry,material)=>{
     if(material!==bodyMat)return;
     const transmission=1.-smooth(.133,.247,camera.position.distanceTo(root.position));
     const backing=transmission>0?w.through(camera):null;
     bodyMat.uniforms.throughReef.value=backing;
     bodyMat.uniforms.throughGain.value=backing?transmission:0;
   };
 }
 const inner=put(root,clear.make(),thin,'Swimmerets, mouthparts and gills');
 const feel=put(root,feelers.make(),thin,'Flagella');
 outer.renderOrder=3;inner.renderOrder=2;feel.renderOrder=4;
 function optical(mesh,weight){
   const depth=new T.ShaderMaterial({...opts,fragmentShader:hair+`varying vec3 P;
     void main(){
       if(hairline.z>.0&&filamentCover()<.237)discard;
       gl_FragColor=vec4(.0,.0,.0,length(cameraPosition-P));
     }`,
     transparent:true,forceSinglePass:true,depthWrite:false,blending:T.CustomBlending,
     blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendAlpha:weight,
     blendSrcAlpha:T.ConstantAlphaFactor,blendDstAlpha:T.OneMinusConstantAlphaFactor});
   put(root,mesh.geometry,depth,'Chitin focus').renderOrder=5;
 }
 if(glass){optical(outer,.494);optical(inner,.438)}
 optical(feel,glass?.29:.339);
 put(root,eyes.make(),mat,'Stalk eyes');
 return {shell:outer.geometry,root,p:root.position,q:root.quaternion,uniforms,bodyMat,thin,optical,tail};
}

// The shed shell opens between the carapace and the first abdominal
// plate. Reuse the rigid shell, without eyes, gills or living pigment.
function exuvia(w,cleaner){
 const split=unit(0);
 const material=new T.ShaderMaterial(blendAlpha({
   uniforms:{...w.U,split},side:T.DoubleSide,forceSinglePass:true,
   vertexShader:common+lens+`
   uniform float split;
   varying vec3 P,N;
   void main(){
     vec3 p=position;
     float lid=step(.067,p.x)*smoothstep(-.071,.053,p.y);
     p.y+=split*lid*(.064-.146*(p.x-.07));
     p.x+=.042*split*lid;
     p.z*=1.+.095*lid*split;
     p.y-=split*.079*smoothstep(.0,.42,-p.x);
     N=mat3(modelMatrix)*normal;
     P=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectWet(P);
   }`,
   fragmentShader:common+`
   uniform float split;
   varying vec3 P,N;
   void main(){
     vec3 n=normalize(N),V=normalize(cameraPosition-P);
     float rim=1.-abs(dot(n,V));
     float catchLight=pow(abs(dot(n,normalize(sun+V))),36.);
     vec3 c=mix(vec3(.22,.36,.41),vec3(.74,.87,.81),rim*.7+catchLight);
     gl_FragColor=vec4(c*(.18+.82*day),split*(.041+.277*rim*rim+.21*catchLight));
   }`
 }));
 const husk=put(w.fauna,cleaner.shell,material,'Cast cuticle');
 husk.visible=false;husk.scale.copy(cleaner.root.scale);husk.renderOrder=4;
 const anchor=v(),attitude=new T.Quaternion(),sway=new T.Quaternion();
 const axis=v(0,0,1);
 return {husk,update(age,e,root){
   const k=gate(age,8.7,9.81,27,31.2);
   husk.visible=k>0;
   if(!husk.visible)return;
   const t=age-9,drift=smooth(0,14,t);
   split.value=k;
   // Remain snagged by the tail as the loose shield catches the tide.
   anchor.copy(root);anchor.x+=.0027*Math.sin((e-t)*3.41);
   anchor.y+=.004*Math.cos((e-t)*2.13);
   attitude.setFromAxisAngle(axis,-1.86+.28*Math.sin((e-t)*.51));
   attitude.multiply(sway.setFromAxisAngle(forward,.93));
   husk.position.copy(anchor);
   husk.position.y-=drift*.022;
   husk.position.z+=drift*(.008+.006*Math.sin(1.61*t));
   husk.quaternion.copy(attitude).multiply(sway.setFromAxisAngle(up,drift*(.34+.25*Math.sin(t*1.68))));
 }};
}

export function station(w){
 const cleaner=animal(w),cast=exuvia(w,cleaner);
 const tenant=animal(w,true),climb=grip(tenant);
 tenant.optical(climb.mesh,.411);
 const B=new MeshBatch(),R=rng(15);
 const ledge=v(1.355,-2.15,1.347);
 const end=v(1.27,-2.385,1.397);
 // A shaded sponge anchored to the underside of the cleaning ledge.
 for(let j=0;j<8;j++){
   let x=R(-.04,.14),z=R(-.156,.078),h=R(.48,1.08);
   let finish=ledge.clone().lerp(end,h).add(v(x,0,z));
   let thick=R(.014,.031);
   const from=ledge.clone().add(v(x,.091,z));
   const middle=finish.clone().lerp(from,.473).add(v(-.026+.009*j,.0,.018*Math.cos(j*4.3)));
   const color=col([0xb44823,0x974431,0xbd612e,0xcc7436,0xc05236][j%5]);
   spongeTube(B,from,middle,finish,thick,color,(.17+.317*j)%1,33);
 }
 put(w.land,B.make(),colonyShader(w.U),'Hanging sponges');
 const {tang}=w.life;
 const gait=stepping(cleaner,tang,cleaner.thin);
 cleaner.optical(gait.mesh,.504);
 const normal=new T.Quaternion(),poise=new T.Quaternion(),rake=new T.Quaternion(),walking=v(),arrival=v(),zAxis=v(0,0,1);
 const shelter=v(1.327,-2.314,1.45);
 const basis=new T.Matrix4(),axis=v(),outward=v(),lat=v();
 function update(t,e,dt,reset){
   const age=w.moult??-1;
   cast.update(age,e,shelter);
   const visiting=w.ambient&&age<0?gate(clinic(e),.1,4.3,17,20.7)*smooth(.6,.91,w.U.day.value):0;
   const release=Math.max(visiting,1-smooth(.005,.164,w.roam));
   const moment=visiting?174+1.45*clinic(e):t;
   const patrol=age>=0?0:gate((e+3.32)%28.7,3,8,16,22)*w.roam*(1-visiting)*(.5+.5*w.U.day.value);
   const emerge=Math.max(patrol,gate(moment,165,178,202,208)*release);
   const deck=gate(moment,180.04,183.45,195,197.5)*visiting+gate(t,180.04,183.45,198.4,201.84)*(1-smooth(.0,.021,w.roam));
   const busy=(visiting?gate(moment,183.5,186,193,195):gate(t,183,186,197,199))*release;
   const groom=busy*sweep(e);
   const s=key(moment,[[158,.0,.0,.0],[168,-.006,.013,.016],[174,-.037,-.031,.021],[179,-.071,-.075,.019],
     [182,-.075,-.13,.047],[187,-.055,-.14,.06],[199,-.055,-.14,.06],[201,-.063,-.116,.036],[204,-.051,-.048,.017],[208,0,0,0]]);
   cleaner.p.copy(shelter).addScaledVector(walking.set(...s),release);
   cleaner.p.addScaledVector(walking.set(-.071,-.075+.009*Math.sin(e*2.3),.019),patrol);
   cleaner.p.x+=.0027*Math.sin(e*3.41);
   cleaner.p.y+=.004*Math.cos(e*2.13);
   normal.setFromAxisAngle(zAxis,-1.86+.28*Math.sin(e*.51)+.34*emerge);
   normal.multiply(rake.setFromAxisAngle(forward,.93+.27*emerge));
   cleaner.q.copy(normal);
   if(deck>0){
     const x=.064+.032*groom,y=.055-.017*groom;
     const z=flank(tang,x,y);
     const dx=(flank(tang,x+.001,y)-flank(tang,x-.001,y))*500;
     const dy=(flank(tang,x,y+.001)-flank(tang,x,y-.001))*500;
     axis.set(1,0,dx).normalize();outward.set(-dx,-dy,1).normalize();
     lat.crossVectors(axis,outward).normalize();
     arrival.set(x,y,z).addScaledVector(outward,.0214+.00087*Math.cos(e*5.2));
     arrival.applyQuaternion(tang.q).add(tang.p);
     cleaner.p.lerp(arrival,deck);
     poise.copy(tang.q).multiply(rake.setFromRotationMatrix(basis.makeBasis(axis,outward,lat)));
     poise.multiply(rake.setFromAxisAngle(up,.12+.24*groom+.07*Math.sin(e*2.61)))
       .multiply(rake.setFromAxisAngle(zAxis,-.078-.11*groom+.048*Math.sin(e*4.13)));
     cleaner.q.slerp(poise,deck);
   }
   let kick=0;
   if(age>=0){
     kick=gate(age,8.23,8.86,9.02,9.57);
     const withdraw=smooth(8.89,9.62,age),hide=smooth(10,18,age);
     cleaner.p.addScaledVector(walking.set(.014,.068,.027),withdraw)
       .addScaledVector(walking.set(-.076,-.021,-.008),hide);
     cleaner.q.multiply(rake.setFromAxisAngle(zAxis,.38*kick-.86*hide));
   }
   tang.uniforms.care.value=gate(moment,177.6,181.61,200.34,203.26)*release;
   cleaner.tail.beat(e,deck,emerge*(1-deck)*.186+kick*3.2);
   gait.update(e,deck,busy);
   cleaner.uniforms.busy.value=busy;
   cleaner.uniforms.signal.value=emerge*(1.-deck);
   const startle=w.forest?1.-climb.update(w.forest.home,t,e,dt,reset):0;
   tenant.tail.beat(e,0,startle);
   tenant.uniforms.signal.value=.319*startle;
   tenant.uniforms.gleam.value=gate(t,270,273,274,276)+.072*Math.sin(e*1.56);
 }
 return {cleaner,tenant,gait,climb,cast,update};
}
