// Two miniature habitats on the exposed faces of the limestone.
// Broad, crimped blades are interspersed with fine filaments. The
// calcareous tubes contain separate folding crowns and paired combs.
import * as T from 'three';
import {v,put,rng,col,PI,TAU,smooth,unit,blendAlpha} from './base.js';
import {hair} from './chitin.js';
import {MeshBatch} from './tissue.js';
import {common,lens,marine} from './light.js';

const vertex=common+lens+/*glsl*/`
 attribute vec3 aCol;
 attribute vec4 life,root,crown;
 uniform vec4 muzzle,contact;
 uniform float reach;
 #ifdef FILAMENT
 uniform vec2 eyeSize;
 varying vec3 hairline;
 #endif
 uniform float age[7];
 varying vec3 P,N,base;
 varying vec4 signal;
 void main(){
   P=position;N=normal;base=aCol;
   float group=root.w,h=life.y,seed=life.w,part=life.x;
   float plant=group<-.5?-group-1.:group;
   float elapsed=age[clamp(int(plant+.5),0,6)];
   float chosen=(1.-step(.25,abs(group-contact.x)))*contact.w;
   float activePart=step(-.5,group)*contact.w;
   vec3 axis=normalize(crown.xyz-root.xyz);
   vec3 flow=current(root.xyz,time,surge);
   vec3 tip=muzzle.xyz;
   float d=distance(tip,crown.xyz);
   float nearBy=(1.-smoothstep(.004,.039,d))*muzzle.w;
   vec3 tide=flow*.0063+.00273*sin(3.5*root.x+seed*6.28318+time*1.92)*vec3(.353,.171,.628);
   float glowTip=h,openAmount=1.;
   if(part<1.5||part>6.5){
     float lean=smoothstep(.07,1.,h);
     float brush=nearBy*lean;
     float crop=activePart*smoothstep(.024,.134,elapsed)*(1.-smoothstep(1.94,5.735,elapsed));
     vec3 rel=P-crown.xyz;
     vec3 into=tip-crown.xyz;
     float held=chosen*contact.z;
     float forward=dot(rel,axis);
     float centre=1.-smoothstep(.001,.012,length(rel-forward*axis));
     P+=tide*lean*(.559+.713*seed)*(1.-.99*brush);
     vec3 flex=cross(axis,normalize(vec3(.61,.278,.533)));
     P+=flex*lean*.0021*sin(3.196*time-3.735*h+6.71*seed)*(1.-.96*brush);
     // Fold the upper filaments together around the closing lips.
     // The longer ones stretch sideways with the first part of the tug.
     vec3 gather=tip-P;
     P+=gather*(.883*brush*centre*lean*smoothstep(-.011,.005,forward));
     P+=held*lean*centre*into*(1.-.742*brush);
     P-=crop*axis*(.0082+.0054*seed)*centre*lean;
     N=normalize(N-lean*(tide*24.+axis*held*.39));
     glowTip=h*(1.-.34*crop);
   }else if(part>2.5&&part<4.5){
     vec3 rel=P-crown.xyz;
     float lift=dot(rel,axis);
     vec3 radial=rel-axis*lift;
     float retreat=smoothstep(-.371,-.113,elapsed)*(1.-smoothstep(.537,2.849,elapsed));
     float startle=smoothstep(-.313,-.071,elapsed)*(1.-smoothstep(.269,1.438,elapsed));
     float tuck=max(nearBy,contact.w*mix(.716*startle,retreat,step(-.5,group)));
     // Fan first closes, then descends below the lip of the empty tube.
     float open=1.-smoothstep(.0,.749,tuck);
     openAmount=open;
     float lower=smoothstep(.213,.997,tuck);
     P=crown.xyz+radial*(.081+.919*open)+axis*(lift*(1.-.902*lower)-.0053*lower);
     P+=tide*h*h*open*(.354+.177*seed);
     N=normalize(N+axis*(1.-open)*.387);
   }else if(part>5.5){
     // A folded strand remains caught at the seam as the jaws draw
     // back. The free end lags behind until the next intake.
     float bite=chosen*smoothstep(-.027,.007,contact.y)*(1.-smoothstep(.123,.222,contact.y));
     if(bite<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
     float pull=smoothstep(.031,.114,contact.y);
     vec3 left=normalize(cross(axis,vec3(.268,.063,.831)));
     vec3 caught=position-crown.xyz;
     vec3 trailing=mix(-axis*.00715,-.287*(tip-crown.xyz),pull);
     float flutter=sin(28.*contact.y+seed*6.28+4.576*h);
     vec3 droop=trailing+vec3(0.,-.0027,.0)+.0027*flutter*left;
     P=tip+.00097*axis+bite*(caught+h*h*droop);
     glowTip=.43+.456*h;
   }else if(part>4.5){
     // A few fragments drift free after a bite. Their origin and
     // directional impulse depend on the chosen clump and the jaw.
     float t=(contact.y-.052-.042*seed)/(.209+.26*seed);
     float loose=chosen*smoothstep(.0,.128,t)*(1.-smoothstep(.616,1.,t));
     if(loose<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
     vec3 delta=position-crown.xyz;
     float a=t*(9.+11.*seed);
     delta.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*delta.xy;
     float flick=seed*64.53;
     vec3 s=vec3(sin(flick),cos(32.73*seed),sin(33.16*seed));
     vec3 flight=flow*(.129+.031*seed)+s*.046+vec3(.0,.063,.0);
     vec3 start=crown.xyz+axis*.004;
     P=start+delta*loose+flight*t-vec3(0.,.031*t*t,.0);
     N=normalize(N+.35*s);
   }
   P=mix(root.xyz-.003*axis,P,reach);
   #ifdef FILAMENT
     // Integrate the width of a single radiole or lateral filament on
     // the sensor. Keep the physical centre so thin tips move smoothly.
     float radius=life.z*reach;
     if(part>2.5&&part<4.5)radius*=.135+.865*openAmount;
     vec3 middle=P-normal*radius;
     vec4 clip=projectWet(middle);
     float depth=max(1.e-5,clip.w);
     float perUnit=.5*eyeSize.y*projectionMatrix[1][1]/depth;
     hairline=vec3((.5+.5*clip.xy/depth)*eyeSize,radius*perUnit);
     P+=normal*min(.0016,.973/perUnit);
   #endif
   float shadow=1.-.67*muzzle.w*exp(-dot(P-tip,P-tip)*2688.);
   signal=vec4(part,glowTip,shadow,seed);
   gl_Position=projectWet(P);
 }`;

const fragment=common+marine+/*glsl*/`
 #ifdef FILAMENT
 ${hair}
 #endif
 varying vec3 P,N,base;
 varying vec4 signal;
 void main(){
   float part=signal.x,h=clamp(signal.y,.0,1.),seed=signal.w;
   vec3 n=normalize(N);
   vec3 eye=normalize(cameraPosition-P);
   if(dot(eye,n)<.0)n=-n;
   float soft=part<1.5||part>5.5?.822:part>2.5?.621:.197;
   float edge=1.-abs(dot(n,eye));
   float ao=.354+.62*smoothstep(.0,.894,h);
   vec3 moss=noise3(P.xz*24.52+P.y*12.84);
   vec3 light=illumination(P,n,ao,soft);
   float line=pow(sat(dot(n,normalize(sun+eye))),51.);
   vec3 pigment=base*(.816+.33*moss.g+.26*moss.r);
   if(part>2.5&&part<4.5){
     float band=.5+.5*cos(h*18.49+seed*3.296);
     pigment*=mix(vec3(1.31,.996,.764),vec3(.301,.146,.091),smoothstep(.512,.733,band));
   }
   if(part>2.5&&part<4.5)light/=(1.+.877*max(.0,lum(light)-.461));
   if(part>1.5&&part<2.5){
     // Growth rings are closer together just below the rim.
     float ridge=6.28318*(h*(6.+6.*h+seed)+.31*moss.r);
     float trace=.5+.5*cos(ridge);
     pigment*=.687+.271*trace+.183*noise3(P.xy*59.+P.z*26.).b;
     pigment=mix(pigment,pigment*vec3(.652,.351,.577),1.-smoothstep(.16,.43,h+.191*moss.b));
   }
   vec3 c=pigment*light+.174*pigment*edge*soft*day;
   c+=(.048*line+.027*pow(edge,4.))*day*ao;
   gl_FragColor=oceanColor(c*signal.z,P);
   #ifdef FILAMENT
     gl_FragColor.a=filamentCover()*(gl_FrontFacing?.964:.115);
   #endif
 }`;

function basis(axis){
 const x=v().crossVectors(axis,Math.abs(axis.y)<.879?v(0,1,0):v(1,0,0)).normalize();
 return [x,v().crossVectors(axis,x)];
}

function hairTube(B,path,width,c1,c2,kind,rows,seed,u=0,z=1){
 const first=B.count;
 B.tube(path,width,c1,c2,kind,0,rows,seed,u,z);
 for(let j=0;j<width.length;j++)for(let i=0;i<rows;i++){
   B.form[(first+rows*j+i)*4+2]=width[j];
 }
}

// Fine red-brown algae share the ledge with broad blades. Laterals
// attach at the same height on the trunk to keep their sway in phase.
function branches(B,R,o,small){
 const {axis,p,point,id}=o,[x,y]=basis(axis);
 const n=id<0?(small||R()<.52?0:1):small?3:7;
 for(let j=0;j<n;j++){
   const seed=R(),angle=TAU*seed,arc=R(-2.113,2.387);
   const len=o.h*R(.658,1.36),r=R(.002,.011);
   const w=R(.000196,.000449);
   const base=col(0x502315).lerp(col(0x394523),R());
   const end=col(0xb24d29).lerp(col(0xa9a234),R());
   const side=x.clone().multiplyScalar(Math.sin(angle)).addScaledVector(y,-Math.cos(angle));
   const points=[],radius=[];
   for(let i=0;i<10;i++){
     const h=i/9,t=angle+arc*(h-.153)*h;
     points.push(p.clone().addScaledVector(axis,i?len*h:-.0037)
       .addScaledVector(x,r*(.47+.67*h)*Math.cos(t))
       .addScaledVector(y,r*(.47+.67*h)*Math.sin(t)));
     radius.push(w*(1.-.79*h*h));
   }
   hairTube(B,points,radius,base,end,7,5,seed);
   for(let i=3;i<9;i++)for(const k of [-1,1]){
     const u=i/9,reach=R(.00066,.0039);
     const a=points[i],b=a.clone().lerp(points[i+1],.54).addScaledVector(side,k*reach*.54);
     const c=points[i+1].clone().addScaledVector(side,k*reach).addScaledVector(axis,reach*.372);
     const dye=base.clone().lerp(end,.73*u);
     hairTube(B,[a,b,c],[.661*w,.47*w,.153*w],dye,end,7,4,seed,u,u+1/9);
   }
 }
 if(id<0)return;
 // A few differently curled threads come away at the lip. The same
 // world-space joints are used for both the fish and the loose end.
 const c1=col(0x608020),c2=col(0xbcad3b);
 for(let j=0;j<4;j++){
   const seed=R(),a=seed*TAU,len=R(.0048,.0111);
   const r=j===0?.00087:R(.00031,.000592);
   const points=[],radius=[];
   for(let i=0;i<=7;i++){
     const u=i/7,q=a+u*3.63;
     points.push(point.clone().addScaledVector(axis,-len*u)
       .addScaledVector(x,(.00056+.00281*u)*Math.sin(q))
       .addScaledVector(y,(.00056+.00281*u)*Math.cos(q)));
     radius.push(r*(1.-.771*u*u));
   }
   B.tube(points,radius,c1,c2,6,0,6,seed);
 }
}

function blades(B,R,o,count){
 const {p,axis,h,id}=o,[x,y]=basis(axis);
 const green=R()<.454;
 const stain=col(green?0x7b8d29:0xc07028);
 for(let i=0;i<count;i++){
   const t=i*2.39996323+R(-.392,.392),seed=R();
   const broad=R()<.246;
   const radial=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t));
   const across=v().crossVectors(axis,radial);
   const basal=o.r*R(.054,.921);
   const inner=i<Math.ceil(count*.227);
   const length=h*(inner?R(1.,1.468):R(.397,1.212));
   const width=(broad?R(.00068,.00153):R(.000212,.000577))*(id<0?.691:1.);
   const flare=inner?R(-.0014,.0025):R(.003,.014);
   const curl=R(-.0062,.0068),roll=R(-1.423,1.683),yaw=R(-1.24,1.24);
   const start=col(0x272013).lerp(col(0x213116),seed);
   const end=col(broad?0x989431:0xbe964e).lerp(stain,R(.1,.73));
   end.lerp(col(0x519368),green?R(.31,.92):R(.18,.51)).multiplyScalar(R(.412,1.21));
   const n=broad?10:7;
   for(let j=0;j<=n;j++){
     const k=j/n,u=Math.max(0.,(k-.145)/.855);
     const fold=(1.-(inner?.83:.17))*smooth(.31,1.,u);
     const rise=j?length*(u-.182*fold*(.93-seed)):-.008;
     const a=roll*u+yaw+.492*Math.sin(3.5*k+15.*seed);
     const t=p.clone().addScaledVector(axis,rise).addScaledVector(radial,(inner?.19:1)*basal+flare*u*u+.00354*fold*Math.cos(3.774+6.364*u+seed*8.))
       .addScaledVector(across,(inner?.41:1)*curl*Math.sin(4.764*u)+.00287*fold*Math.sin(8.97*u+seed*11.));
     const b=across.clone().multiplyScalar(Math.cos(a)).addScaledVector(radial,Math.sin(a));
     const facing=v().crossVectors(axis,b).normalize();
     const span=width*(broad?.261+.87*smooth(.0,.627,u):.933-.213*u)*(j===n?(broad?.439:.148):1.);
     const dye=start.clone().lerp(end,Math.pow(u,.726));
     const ix=B.count;
     for(const s of (broad?[-1,0,1]:[-1,1])){
       const edge=t.clone().addScaledVector(b,s*span).addScaledVector(facing,.314*width*(1.-Math.abs(s)));
       const norm=facing.clone().addScaledVector(b,.46*s).addScaledVector(axis,-.216*u).normalize();
       const tone=dye.clone().multiplyScalar(s===0?1.28:1.);
       B.vertex(edge,norm,tone,broad?1:0,u,s,seed);
     }
     if(j)B.join(ix-(broad?3:2),broad?3:2,true);
   }
 }
}

// Short spirals with stepped lips. The dark ring within the rim
// remains visible after the paired fans have withdrawn.
function tubes(B,R,o,small){
 const {p,point,axis,h,id}=o,[x,y]=basis(axis);
 const seed=R(),rad=o.r,run=R(.137,.469);
 const shell=col(0xd5bd97).lerp(col(0xb97942),R(.0,.521));
 const base=col(0x6a3c32).lerp(col(0x22352a),R(.0,.429));
 const rings=small?12:32,res=small?9:17;
 for(let j=0;j<=rings+4;j++){
   const u=Math.min(1,j/rings);
   const fold=1.-u;
   const phase=(3.368+2.1*seed)*fold+12.51*seed;
   const center=p.clone().addScaledVector(axis,j===0?-.008:u*h)
     .addScaledVector(x,Math.cos(phase)*fold*fold*run*h)
     .addScaledVector(y,Math.sin(phase)*fold*fold*run*h);
   const shine=.638+.362*Math.cos(j*(1.731+.388*seed)+3.31*seed);
   const dye=base.clone().lerp(shell,u*.86+.14*shine);
   let width=rad*(1.13-.27*u+.147*shine);
   if(j>=rings){
     const k=j-rings;
     width=rad*[1.112,1.185,.947,.837,.002][k];
     center.addScaledVector(axis,[0,.00034,.00068,-.00217,-.00232][k]);
     dye.lerp(col(0xfce4bc),.63);
     if(k>2)dye.multiplyScalar(k===3?.106:.009);
   }
   const ix=B.count;
   for(let i=0;i<res;i++){
     const a=i*TAU/res;
     const normal=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));
     const q=center.clone().addScaledVector(normal,width*(1.+.069*Math.cos(a*4.+phase*.36)));
     normal.addScaledVector(axis,j>=rings?.241+.33*(j-rings):.275*Math.sin(j*2.1));
     if(j>rings+2)normal.negate();
     B.vertex(q,normal.normalize(),dye,2,u,1,seed);
   }
   if(j)B.join(ix-res,res);
 }
 const spokes=small?12:18;
 const paint=col(0xffeed6).lerp(col(0xf8b895),seed),red=col(0x9f3422);
 for(let j=0;j<spokes;j++){
   const a=TAU*j/spokes+R(-.069,.069);
   const radial=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));
   const side=v().crossVectors(axis,radial);
   const spread=R(2.58,3.634)*(1.-.139*(j%2)),lift=R(2.681,4.442);
   const span=R(.14,.318),twist=R(-.442,.754),bend=R(-.4,.4);
   const tone=red.clone().lerp(paint,R(.041,.38));
   function sweep(u){
     const curve=u*u;
     return point.clone().addScaledVector(axis,rad*(-.31+u*lift-.52*curve))
       .addScaledVector(radial,rad*(span+spread*curve+.376*u))
       .addScaledVector(side,rad*(twist*curve+bend*Math.sin(u*PI)));
   }
   const path=[],width=[];
   for(let k=0;k<=7;k++){
     const u=k/7;
     path.push(sweep(u));width.push(rad*(.142-.072*u));
   }
   hairTube(B,path,width,tone,paint,4,6,seed);
   if(id<0&&small)continue;
   // Paired pinnules grow from the curved spine of each radiole.
   const combs=small?4:9;
   for(let k=0;k<combs;k++){
     const u=(k+.44)/combs*.69+.254;
     const w=rad*(.063+.273*Math.sin(PI*(u-.171)));
     for(const s of [-1,1]){
       const root=sweep(u);
       const tip=sweep(u+.048).addScaledVector(side,s*w).addScaledVector(axis,w*.116);
       const c=tone.clone().lerp(paint,u);
       hairTube(B,[root,tip],[rad*.058,rad*.018],c,paint,4,5,seed,u,u+.048);
     }
   }
 }
}

function habitat(w,f){
 const {patch,info}=f.browse;
 const {plants,spot,centre,kind}=patch,probe=kind===1;
 const R=rng(75171+kind),fork=rng(82163+kind),mobile=w.mobile;
 const B=new MeshBatch(),sources=[];
 const small=mobile;
 function group(o,count){
   const first=B.count;
   if(probe)tubes(B,R,o,small||o.id<0);
   else {blades(B,R,o,count);branches(B,fork,o,small)}
   if(o.id>=0){
     for(let j=0;j<(probe?5:11);j++){
       const size=R(.00028,.00112);
       const tint=probe?col(0xe9c5a3):col(0x88ad2a).lerp(col(0xa88134),R());
       B.oval(o.point,v(size*.536,size,size*.339),tint,5,R(),5,3);
     }
   }
   sources.push({first,end:B.count,o});
 }
 for(const h of plants){
   const r=probe?R(.00337,.00426):R(.00349,.00717);
   group({...h,r},mobile?27:61);
 }
 // Break up the outline with smaller neighbours at different stages
 // of growth, including short patches between the longer strands.
 for(let j=0;j<(probe?34:mobile?127:252);j++){
   const a=j*2.39996323,r=R(.01,1)**.661*(probe?.109:.119);
   const x=r*Math.sin(a),y=r*Math.cos(a)*.681;
   const o=spot(x,y);
   if(!o||o.p.distanceTo(centre)>.127)continue;
   if(plants.some(h=>h.p.distanceTo(o.p)<(probe?.018:.0057)))continue;
   if(probe&&sources.some(h=>h.o.p.distanceTo(o.p)<.014))continue;
   const h=probe?R(.006,.015):R(.004,.024)*(1.-.39*smooth(.045,.089,r));
   const axis=o.n;
   const point=o.p.clone().addScaledVector(axis,h);
   const closest=plants.reduce((best,next)=>best.p.distanceToSquared(o.p)<next.p.distanceToSquared(o.p)?best:next);
   group({...o,axis,id:-1-closest.id,point,h,r:probe?R(.00132,.00237):R(.00264,.006)},mobile?5:9);
 }
 const geo=B.make();
 const root=new Float32Array(4*B.count),crown=new Float32Array(root.length);
 for(const {first,end,o} of sources){
   for(let j=first;j<end;j++){
     o.p.toArray(root,j*4);root[4*j+3]=o.id;
     o.point.toArray(crown,j*4);crown[4*j+3]=o.h;
   }
 }
 geo.setAttribute('root',new T.BufferAttribute(root,4));
 geo.setAttribute('crown',new T.BufferAttribute(crown,4));
 const opts={
   side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment,
   uniforms:{...w.U,muzzle:info.place,contact:info.take,reach:unit(1),age:info.history}
 };
 // Use the same vertex buffers in both passes. Opaque calcareous
 // tubes and leaf tissue write depth before the translucent filaments.
 const fine=new T.BufferGeometry(),idx=geo.index.array,extra=new idx.constructor(idx.length);
 let a=0,b=0;
 for(let i=0;i<idx.length;i+=3){
   const kind=B.form[4*idx[i]];
   if(kind===4||kind===7){
     extra[b++]=idx[i];extra[b++]=idx[i+1];extra[b++]=idx[i+2];
   }else{
     idx[a++]=idx[i];idx[a++]=idx[i+1];idx[a++]=idx[i+2];
   }
 }
 geo.setIndex(new T.BufferAttribute(idx.slice(0,a),1));
 for(const [name,attr] of Object.entries(geo.attributes))fine.setAttribute(name,attr);
 fine.setIndex(new T.BufferAttribute(extra.slice(0,b),1));
 fine.boundingSphere=geo.boundingSphere;
 const mat=new T.ShaderMaterial(opts);
 const thin=new T.ShaderMaterial(blendAlpha({...opts,defines:{FILAMENT:1},forceSinglePass:true}));
 const mesh=put(w.land,geo,mat,probe?'Serpulid tubes':'Algal turf');
 put(mesh,fine,thin,probe?'Radioles':'Laterals').renderOrder=1;
 return {mesh,centre,plants,info,probe};
}
export function grazing(w){
 const patches=w.life.actors.filter(e=>e.browse).map(f=>habitat(w,f));
 return (camera,secondary)=>{
   let best=3.71;
   const {nursery,tufts,grazer}=w.reef.rock.material.uniforms;
   nursery.value.w=0;
   for(const {mesh,centre,plants,info,probe} of patches){
     const d=camera.position.distanceToSquared(centre);
     mesh.visible=!secondary&&d<3.71;
     if(!mesh.visible)continue;
     mesh.material.uniforms.reach.value=1-smooth(1.241,1.925,Math.sqrt(d));
     if(d>=best)continue;
     best=d;
     nursery.value.set(centre.x,centre.y,centre.z,probe?.0054:.0119);
     grazer.value.copy(info.place.value);
     for(let j=0;j<7;j++){
       const p=plants[j]?.p||centre;
       tufts.value[j].set(p.x,p.y,p.z,probe?12747:4893);
     }
   }
 };
}
