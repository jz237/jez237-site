// A file clam attached under the arch. Each mantle edge and its
// tentacles belong to one valve. The two rigid shells pivot about a
// common hinge. Only living tissue can draw back inside.
import * as T from 'three';
import {v,col,up,TAU,clamp,smooth,gate,rng,put,unit} from './base.js';
import {common,marine,lens} from './light.js';
import {cleft} from './refuge.js';
import {MeshBatch} from './tissue.js';

const bone=col(0xede0c6),stain=col(0x986056),iris=col(0xfbfff2);
const red=col(0xeb2212),claret=col(0x7f0b18),apricot=col(0xff8161),saffron=col(0xff441c);

const vertex=common+lens+/*glsl*/`
attribute vec3 aCol;
attribute vec4 life;
attribute vec3 socket;
uniform float opening;
varying vec3 P,N,skin,q;
varying vec4 meta;
varying float show;
void main(){
  mat3 basis=mat3(modelMatrix);
  vec3 p=position;
  q=position;
  meta=life;
  skin=aCol;
  float kind=life.x,h=life.y,a=life.w;
  vec3 normalIn=normal;
  show=.0;
  if(kind>=2.&&kind<7.){
    float side=sign(life.z);
    float outwards=opening;
    vec3 anchor=kind==4.?socket:p;
    vec2 radial=normalize(anchor.xy-vec2(-.0001,.043));
    vec3 wavePoint=(modelMatrix*vec4(anchor,1.)).xyz;
    vec3 stream=transpose(basis)*current(wavePoint,time,surge);
    float retreat=1.-smoothstep(.309,.998,outwards);
    float phase=7.3*a+.34*side;
    float ruffle=.00049*sin(phase-1.323*time)+.00039*cos(19.37*a+.97*time);
    float distanceToHinge=smoothstep(.004,.042,anchor.y);
    float fraction=distanceToHinge*(.21+.79*outwards);
    vec3 pulse=vec3(.71*radial*ruffle,side*ruffle*1.21)*fraction;
    // The lashes shorten from the socket before their shell shuts.
    if(kind==4.){
       float bend=abs(life.z)*h*h*outwards;
       float phase=81.77*a+(a>0.?2.1:.0)+.788*side;
       float cycle=time*(1.26+.347*cos(phase))-3.43*h;
       vec3 ripple=vec3(sin(phase+.96*cycle),.53*cos(phase+1.31*cycle),sin(cycle+.43*phase));
       p=mix(socket,p,.023+.977*smoothstep(.032,.889,outwards));
       p+=bend*(.19*stream+.129*ripple);
       normalIn=normalize(normalIn-mix(.033,.224,h)*ripple);
    }
    if(kind==5.){
       // A rolling fold uncovers a narrow face of the lip. Moving bands
       // change direction and fall out of phase on the other valve.
       float t=time*5.74+1.51*sin(.941*time)+1.838*side;
       float az=a*4.278+1.72*sin(a*2.1+.53*time);
       float roll=cos(az-t)+.423*sin(az*1.73+.677*t);
       float b=.5+.5*sin(.777*time+side+sin(.26*t));
       show=smoothstep(.262,1.139,roll)*(.133+.867*smoothstep(.07,.73,b));
       show*=smoothstep(.614,.943,outwards);
       p.xy+=.000921*radial*show;
       p.z-=side*.00049*show;
       normalIn=normalize(normalIn+vec3(.28*radial,-.29*side)*show);
    }
    // The outer fold rolls inwards, remaining inside the sculpted valve.
    p+=pulse;
    vec2 withdrawn=(p.xy-vec2(.0,.043))*.648+vec2(.0,.043);
    float inner=.00143+.0032*sat(1.-length(withdrawn-vec2(.0,.043))/.034);
    vec3 hidden=vec3(withdrawn,side*(inner+.089*p.z*side));
    p=mix(p,hidden,retreat);
  }
  P=(modelMatrix*vec4(p,1.)).xyz;
  N=normalize(basis*normalIn);
  gl_Position=projectWet(P);
}`;
const fragment=common+marine+/*glsl*/`
varying vec3 P,N,skin,q;
varying vec4 meta;
varying float show;
uniform float opening;
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 vec2 uv=q.xy+vec2(.307,-.61)*q.z;
 vec4 grit=texture2D(stone,uv*123.27);
 vec4 mottled=texture2D(stone,uv*29.21+vec2(.17,.28));
 float part=meta.x,h=meta.y,a=meta.w;
 n=normalize(n+.079*(grit.rgb-.5));
 vec3 c=skin;
 float facing=sat(dot(n,V)),rim=sq(1.-facing);
 float wet=.173,thin=.252;
 float ao=.933;
 vec3 catchLight=vec3(.0);
 float depth=.91;
 float base=smoothstep(.007,.061,q.y);
 if(part<1.5){
   float ray=atan(q.x+.006,q.y+.003);
   float radial=cos(173.1*ray+1.91*mottled.r);
   float rings=sin(2831.*length(q.xy-vec2(-.005,.003))+.419*radial+1.47*grit.r);
   float lime=smoothstep(.342,.69,.73*mottled.g+.27*grit.r);
   float algae=.879*smoothstep(.571,.746,.71*mottled.r+.29*grit.b+.19*(1.-base));
   c*=.692+.312*grit.g+.441*lime+.097*radial+.056*rings;
   c=mix(c,vec3(.247,.076,.071)*(.19+1.16*mottled.b),algae);
   c=mix(c,vec3(.336,.114,.068),.329*(1.-base));
   if(part>0.){
     c=mix(c,vec3(.933,.678,.532),.719);
     ao=.529;
   }
   wet=.062;
   thin=.137;
   depth=.61;
 }else if(part==2.){
   float fold=cos(68.*a+.827*sin(37.6*a)+.48*grit.r+2.6*h);
   float vein=pow(sat(.5+.5*fold),8.);
   c*=.449+.139*fold+.477*grit.r+.331*mottled.g+.117*grit.b;
   c=mix(c,vec3(.979,.791,.719),.118*vein*smoothstep(.141,.578,h));
   ao=.433+.542*h;
   thin=.581;
 }else if(part==4.){
   // Light returns through the thin walls of a blood-red tentacle.
   float stria=sin(h*151.+3.11*grit.r+a*172.);
   float lit=smoothstep(.009,.641,h);
   c*=.736+.281*grit.g+.216*mottled.r+.054*stria;
   c=mix(c,vec3(1.,.29,.133),.127*rim+.22*h*h);
   wet=.183+.117*grit.g;
   thin=.7+.126*h;
   ao=.386+.614*lit;
   depth=.85+.46*h;
 }else if(part==5.){
   float band=show*(.51+.49*facing)*(.684+.61*grit.r);
   float source=.178+.641*day+.136*stars+.089*moon;
   catchLight=vec3(.817,1.026,1.227)*source*(.084+3.159*band);
   c=mix(c,vec3(.714,.664,.689),show);
   thin=.123;
 }else if(part==6.){
   thin=.56;
   catchLight=vec3(.017,.021,.027)*(.448+.821*grit.r)*opening;
   c*=.81+grit.g*.282;
 }else{
   c*=.479+.47*grit.g+.418*mottled.r;
   wet=.057;
   ao=.32;
   depth=.427;
   if(part==7.||part==8.){
     float folds=sin(91.*atan(q.x,q.y-.039)+mottled.g*4.3);
     c*=.71+.271*folds;
     wet=.014;
     depth=.783;
   }
   if(part==10.){
     ao=.34+.61*h;
     depth=.863;
     c*=.72+.59*grit.g+.14*sin(71.*h+grit.r*4.);
     thin=.51;
   }
 }
 float grazing=sat(dot(n,normalize(vec3(.423,-.51,.347))));
 float gloss=pow(sat(dot(n,normalize(V+vec3(.43,-.691,.586)))),67.);
 vec3 light=illumination(P,n,ao,thin);
 // Soft spill at the mouth of the crevice and wet specular return.
 vec3 spill=mix(vec3(.337,.209,.183),vec3(.279,.243,.22),day);
 float banding=.5+.5*dot(n,normalize(vec3(.71,.27,.514)));
 float wrap=.279+.629*grazing+.213*sat(-n.y)+.163*rim;
 wrap*=.59+.63*banding+.32*mottled.b;
 if(part>=2.&&part<7.)wrap*=smoothstep(.06,.89,opening);
 if(part<1.5)wrap*=.73;
 light+=spill*wrap*ao*depth*(.379+.621*base);
 vec3 film=wet*vec3(.673,.765,.939)*(.103*rim+.711*gloss)*(.418+.582*day);
 float inside=1.-smoothstep(.629,.947,opening);
 vec3 result=c*light+film+catchLight;
 if(part>1.5&&part<7.)result*=1.-.793*inside;
 gl_FragColor=oceanColor(result,P);
}`;

// The raised radial ribs start near the hinge. The two margins are
// asymmetric but share the same outline when the shell closes.
function margin(a){
 const x=Math.sin(a),y=Math.cos(a);
 const flute=.000186*Math.cos(71.67*a+2.3*y)+.000211*Math.sin(33.*a);
 const width=.0371+.0047*y+.00068*Math.sin(5.*a)+.00031*Math.sin(17*a);
 const bevel=.0428+.00074*Math.sin(3.72*a)+flute;
 const p=v(x*(width+flute)+.0043*y,.0428+bevel*y,.00243);
 p.z+=.00023*Math.sin(a*17.)+.00031*Math.cos(a*33.);
 return p;
}
function calcite(B,s){
 const m=228,L=33;
 const center=v(.0,.0427,0);
 const ring=(a,t,inside)=>{
   const p=center.clone().lerp(margin(a),t);
   const ray=Math.atan2(p.x+.005,p.y+.003);
   const ribs=.000628*Math.cos(113.*ray+.41*t)+.00039*Math.sin(51.29*ray);
   const growth=.000153*Math.sin(Math.hypot(p.x+.005,p.y)*1741.);
   const thickness=.00078+.00066*(1.-t);
   const dome=.01781*Math.pow(Math.max(0.,1.-t*t),.739);
   p.z=s*(.000643+p.z*.12+dome+.00157*(1.-t**7)+(ribs+growth)*smooth(.002,.034,p.y)*(1.-.82*t**6)-inside*thickness);
   return p;
 };
 const d=v(),e=v(),n=v();
 for(let layer=0;layer<=1;layer++){
   for(let j=0;j<=L;j++){
     const t=layer?1.-j/L:j/L,o=B.count;
     for(let k=0;k<m;k++){
       const a=k*TAU/m,p=ring(a,t,layer);
       d.subVectors(ring(a+.001,t||.001,layer),ring(a-.001,t||.001,layer));
       e.subVectors(ring(a,Math.min(1,t+.0001),layer),ring(a,Math.max(.0,t-.0001),layer));
       n.crossVectors(d,e).normalize().multiplyScalar(layer?-s:s);
       const yellow=.053+.531*(1.-smooth(.004,.076,p.y))+.17*Math.cos(a*13.+41*t);
       B.vertex(p,n,bone.clone().lerp(stain,clamp(yellow,0,1)),layer,t,s,a);
     }
     if(layer||j)B.join(o-m,m);
   }
 }
}

// The section from the inner face of a valve, over the raised bases
// of the tentacles and round the rolled inner lip. Units are mm.
const section=[
 [-12.8,10.7],[-8.5,8.01],[-4.2,4.88],[-1.7,2.31],[.04,1.11],[1.3,1.52],
 [2.4,2.4],[3.7,2.61],[5.1,2.18],[6.1,1.25],[6.38,-.36],
 [5.72,-2.3],[5.09,-4.47],[4.64,-6.36],[4.97,-7.74],[5.45,-8.41],
 [5.61,-9.29],[4.79,-9.88],[3.84,-9.31],[3.52,-8.47],[2.41,-7.36],
 [.65,-6.79],[-2.17,-6.22],[-7.54,-6.29],[-11.41,-5.78],[-14.69,-3.77]
];
function collar(B,s,R,mounts){
 const m=239,L=section.length;
 const sample=(a,i)=>{
   const p=margin(a),x=Math.sin(a),y=Math.cos(a);
   const [r,z]=section[i];
   const hump=.000531*Math.sin(8.16*a+.16*i)+.000293*Math.cos(24.71*a-.07*i);
   const d=.001*r+hump;
   p.x+=x*d;p.y+=y*d;
   p.z=s*(z*.001+hump+.000273*Math.sin(12.*a+.14)+.000382*Math.cos(33.327*a));
   return p;
 };
 const d=v(),e=v(),n=v();
 for(let i=0;i<L;i++){
   const h=Math.min(1,i/14),o=B.count;
   for(let k=0;k<=m;k++){
     const a=4.72*(k/m-.5),p=sample(a,i);
     d.subVectors(sample(a+.001,i),sample(a-.001,i));
     e.subVectors(sample(a,Math.min(i+1,L-1)),sample(a,Math.max(i-1,0)));
     n.crossVectors(d,e).normalize().multiplyScalar(s);
     const c=claret.clone().lerp(red,smooth(.09,.63,h)*smooth(L,17,i));
     B.vertex(p,n,c,2,h,s,a);
   }
   if(i)B.join(o-m-1,m+1,true);
 }
 const roll=[],sizes=[];
 for(let k=0;k<=316;k++){
   const a=4.517*(k/316-.5),p=sample(a,16);
   p.z+=.000211*s;
   roll.push(p);
   sizes.push(.000591*(.933+.272*Math.sin(17.3*a)+.171*Math.cos(31.8*a))*smooth(2.267,1.911,Math.abs(a)));
 }
 const o=B.count;
 B.tube(roll,sizes,claret,red,5,0,9,0);
 for(let k=o;k<B.count;k++){
   B.form[4*k+2]=s;
   B.form[4*k+3]=4.517*(Math.floor((k-o)/9)/316-.5);
 }
 for(let k=0;k<93;k++){
   const a=4.56*((k+.5+R(-.263,.263))/93-.5);
   const roots=[],r=[];
   const width=R(.000119,.000243);
   for(let j=0;j<10;j++){
     const h=j/9,t=7+j;
     const u=a+.0073*Math.sin(2.53*h)+.029*(h-.5);
     const p=sample(u,t);
     p.x+=Math.sin(a)*width*.19;p.y+=Math.cos(a)*width*.19;
     roots.push(p);r.push(width*(.56+.39*Math.sin(h*3.1))*(.716+.287*h));
   }
   const step=B.count;
   B.tube(roots,r,apricot,iris,6,0,6,a);
   for(let j=step;j<B.count;j++)B.form[j*4+2]=s;
 }
 // Long sensors alternate irregularly with shorter, finer papillae.
 // Record each socket in valve coordinates for the withdrawal motion.
 for(let k=0;k<137;k++){
   const second=k>=79,index=second?k-79:k,count=second?58:79;
   let a=4.53*((index+.5+R(-.39,.39))/count-.5);
   const stem=sample(a,second?6:9);
   const base=R(.00049,.00117)*(second?.69:1.);
   const len=(second?R(.006,.026):R(.011,.047))*(.936+.196*Math.sin(a*8.27+1.26*s)-.107*Math.abs(a));
   const steps=second?12:21;
   const turn=R(-.612,.487)+.13*Math.sin(a*9.),toward=R(-.233,1.33)+(second?.42:.26);
   const coil=R(-.811,.78),curl=R(.47,1.73),phase=R(0,TAU);
   const axis=v(),chain=[stem],r=[base];
   const color=red.clone().lerp(claret,R(.0,.233));
   const tip=saffron.clone().lerp(apricot,R(.01,.76));
   for(let j=1;j<=steps;j++){
     const f=j/steps;
     const heading=a+turn*(1.-.37*f)+coil*f+.36*Math.sin(phase+4.27*f);
     const pitch=toward*(.176+.597*f)+.47*curl*Math.sin(phase+.4+4.58*f);
     axis.set(Math.sin(heading)*Math.cos(pitch),Math.cos(heading)*Math.cos(pitch),s*Math.sin(pitch));
     const p=chain.at(-1).clone().addScaledVector(axis,len/steps);
     chain.push(p);
     r.push(base*(.289+.69*(1.-f)**.68)*(.938+.071*Math.cos(21.*f+phase))*(1.-.74*f**24));
   }
   const start=B.count;
   B.tube(chain,r,color,tip,4,0,second?5:8,a);
   for(let j=start;j<B.count;j++)B.form[j*4+2]=s*len;
   mounts.push([start,B.count,stem]);
 }
 // A pleated gill membrane recedes from the inside edge.
 for(let k=0;k<95;k++){
   const a=4.37*((k+.5)/95-.5),h=sample(a,23);
   const inner=v(.21*h.x,.041+(h.y-.041)*.19,.0023*s);
   const mid=h.clone().lerp(inner,.51);mid.z-=s*.00257;
   B.tube([h,mid,inner],[.00121,.00141,.000837],red,claret,7,0,5,a);
 }
}

export function scallop(w){
 const root=new T.Group(),hit=w.reef.site(v(-2.017,-2.51,.179),v(0,1,0));
 root.name='Electric file clam';
 root.position.copy(hit.p).addScaledVector(hit.n,.0051);
 root.quaternion.setFromUnitVectors(up,hit.n);
 w.U.vault.value.copy(root.position);
 w.fauna.add(root);
 const R=rng(931),opening=unit(0);
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
   uniforms:{...w.U,opening},side:T.DoubleSide});
 const meshes=[],base=new MeshBatch(true);
 function fit(B,mounts,name){
   const g=B.make(),attribute=new Float32Array(B.count*3);
   for(const [start,end,p] of mounts)for(let j=start;j<end;j++)p.toArray(attribute,3*j);
   g.setAttribute('socket',new T.BufferAttribute(attribute,3));
   const mesh=put(root,g,mat,name);
   meshes.push(mesh);
   return mesh;
 }
 // Ligament and byssal threads run back into the porous limestone.
 base.oval(v(.002,.004,0),v(.016,.0087,.0049),stain,8,.25,28,12);
 base.oval(v(.0,.038,0),v(.022,.025,.0114),claret,8,.62,45,27);
 for(let i=0;i<38;i++){
   const x=R(-.011,.014),z=R(-.004,.004);
   base.tube([v(x,.004,z),v(x*1.27,-.0033,z*1.3),v(x*1.9,-.0143,z*2.6)],
     [.00068,.00045,.00031],stain,bone,9,0,5,R());
 }
 const tubes=rng(4243);
 cleft(w,root,(site,scale,value)=>{
   const c=col(value>.67?0xb25833:value>.23?0xe6a94d:0xc25962);
   const tip=col(value>.55?0xe5824f:0xf6c489);
   const n=18,size=scale*tubes(.0027,.006),length=scale*tubes(.0098,.0221);
   const path=[[-.008,.56],[-.001,.783],[.24,.87],[.73,.91],[.89,1.08],[.984,.99],[1.,.874],[.968,.71],[.74,.614],[.51,.211],[.42,.0]];
   const turn=tubes(-.34,.31);
   const p=v(),nrm=v();
   for(let j=0;j<path.length;j++){
     const o=base.count,[h,r]=path[j];
     for(let k=0;k<n;k++){
       const a=k*TAU/n,x=Math.cos(a),z=Math.sin(a);
       const inner=j>=7;
       const pleat=.069*Math.cos(5*a+value*11.2);
       const radius=r*size*(1.+pleat+.079*x);
       const y=h<0?h:h*length+size*(.083*z+.139*pleat);
       p.set(x*radius+turn*y,y,z*radius-.131*y).add(site);
       nrm.set(x*(inner?-1:1),j===5||j===6?1.8:.08,z*(inner?-1:1)).normalize();
       const hue=inner?claret.clone().multiplyScalar(.617):c.clone().lerp(tip,smooth(.56,1.,h));
       base.vertex(p,nrm,hue,10,inner?.31:h,0,value);
     }
     if(j)base.join(o-n,n);
   }
 });
 fit(base,[],'Ligament and tube colony');
 const pair=[];
 for(let s of [-1,1]){
   const B=new MeshBatch(true),mounts=[];
   calcite(B,s);collar(B,s,R,mounts);
   const mesh=fit(B,mounts,s>0?'Right valve and mantle':'Left valve and mantle');
   pair.push(mesh);
 }
 function update(t,e){
   const d=root.position.distanceTo(w.camera.position);
   root.visible=d<5.96;
   const light=1.-smooth(.022,.294,w.U.day.value);
   const clap=gate(e%34,19.64,19.88,21.5,25);
   const spread=light*(1.-clap)*(.961+.039*Math.cos(1.41*e+.83*Math.sin(2.15*e)));
   // Draw the tentacles inside before the two valves come together.
   const retreat=gate(e%34,19.47,19.749,22.19,25.42);
   opening.value=light*(1.-retreat);
   pair[0].rotation.x=-.001-.273*spread;
   pair[1].rotation.x=.001+.254*spread;
   for(const object of meshes){
     const g=object.geometry;
     g.setIndex(d<.86?g.nearIndex:g.farIndex);
   }
 }
 return {root,update,pair,opening};
}
