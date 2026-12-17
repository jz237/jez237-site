import * as T from 'three';
import {v,up,smooth,TAU,clamp} from './base.js';
import {common,marine,lens} from './light.js';

// The head and lower mandible share a hinge. The skin runs from inside a
// limestone pocket to the nostrils, with a separate lining on each jaw.
const vertex=common+lens+`
 attribute vec3 pigment;
 attribute vec4 motion;
 varying vec3 p,P,N,ink;
 varying float tissue;
 void main(){
   vec3 q=position,n=normal;
   p=q;ink=pigment;tissue=motion.x;
   float breath=.5+.5*sin(2.34*time+.57*sin(.81*time));
   float angle=-(.067+.248*breath)*motion.y;
   mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   q.xy=turn*(q.xy-vec2(.214,.055))+vec2(.214,.055);
   n.xy=turn*n.xy;
   float reach=smoothstep(-.02,.225,p.x);
   float delay=time*1.14-6.1*p.x;
   q.z+=reach*(.013*sin(delay)+.009*sin(.438*time));
   q.y+=reach*(.006*sin(.711*time)+.0026*breath);
   q.x-=reach*.019*(.5+.5*cos(time*.503));
   q.z*=1.+.061*(1.-breath)*exp(-1200.*(p.x-.178)*(p.x-.178));
   P=(modelMatrix*vec4(q,1.)).xyz;
   N=normalize(mat3(modelMatrix)*n);
   gl_Position=projectWet(P);
 }`;
const fragment=common+marine+`
 varying vec3 p,P,N,ink;
 varying float tissue;
 void main(){
   vec3 n=normalize(N),eye=normalize(cameraPosition-P),c=ink;
   if(dot(n,eye)<0.)n=-n;
   vec2 st=vec2(p.x+.26*p.z,p.y+.68*p.z);
   vec3 grains=texture2D(stone,st*18.3).rgb;
   vec3 fleck=texture2D(stone,p.xy*71.+p.zy*28.3).rgb;
   float beam=coneLight(P);
   if(tissue<.5){
     // Ragged dark rosettes with ochre centres, smaller near the head.
     float nose=smoothstep(.188,.294,p.x);
     vec2 q=st*vec2(34.,27.)+.51*(grains.rg-.5)+.17*vec2(sin(167.*p.y),sin(202.*p.x));
     q+=.21*vec2(sin(3.7*q.y+q.x),sin(3.8*q.x+.9*q.y));
     float d=length(fract(q)-.5)+.184*(fleck.g-.5);
     float black=1.-smoothstep(.304,.366,d+.089*nose);
     float sunspot=(1.-smoothstep(.094,.166,d+.074*nose))*step(.36,hash(floor(q)));
     c=mix(vec3(.318,.237,.159),vec3(.714,.623,.459),grains.b);
     c=mix(c,vec3(.029,.021,.017),black*(.986-.32*nose));
     c=mix(c,vec3(.984,.583,.027),sunspot);
     vec2 cell=st*179.+.37*grains.rg;
     float freckle=1.-smoothstep(.059,.209,length(fract(cell)-.5));
     c*=(.47+.75*fleck.g)*(1.-.61*freckle*step(.43,hash(floor(cell))));
     c*=.81+.24*smoothstep(.044,.092,p.y);
     c*=.52+.48*smoothstep(.024,.119,p.x);
   }
   float ao=.21+.79*smoothstep(.007,.132,p.x);
   vec3 lit=c*illumination(P,n,ao,.17);
   vec3 H=normalize(eye+mix(sun,eye,.75));
   float shine=pow(abs(dot(n,H)),58.)+pow(1.-abs(dot(n,eye)),4.)*.32;
   lit+=vec3(.13,.16,.17)*shine*(day+.72*beam+.08)*ao;
   if(tissue>2.5)lit+=vec3(.64,.83,.89)*pow(abs(dot(n,H)),164.)*(day+beam);
   gl_FragColor=oceanColor(lit,P);
 }`;

export function moray(w,brush){
 const rock=w.reef;
 // Outward-facing limestone pocket above the octopus shelf. The
 // feeding coral lower down has its own unobstructed space.
 const anchor=rock.site(v(-.37,-2.16,2.32),v(-1,0,0))?.p||v(-2.349,-2.16,2.32);
 const group=new T.Group();group.position.copy(anchor);w.fauna.add(group);
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:w.U,side:T.DoubleSide});
 const B=brush(w,'Snowflake moray',group,mat);
 const zero=v(),skin=0xb69865;
 B.set(0,zero,0);
 const body=x=>.056*smooth(-.056,.213,x);
 const cross=(x,a)=>{
   const tail=1.-smooth(.068,.212,x);
   const z=.038*tail*Math.sin(x*27.);
   const radius=.035+.008*tail;
   return v(x,body(x)+radius*Math.cos(a)*(1.+.22*tail),z+radius*.79*Math.sin(a));
 };
 B.grid(36,73,skin,(u,t)=>cross(-.147+.361*t,TAU*u),0);
 // A low dorsal ridge continues back through the cleft.
 B.grid(5,47,0xb59862,(u,t)=>{
   const x=t*.269-.084,h=cross(x,(u-.5)*.39);
   h.y+=(.013+.0012*Math.sin(t*108))*Math.sin(Math.PI*u)*smooth(.187,.091,x);
   return h;
 },0);
 for(const side of [1,-1]){
   const jaw=side<0?1:0;
   const mouth=(t,u)=>{
     const length=side>0?.091:.087;
     const breadth=Math.sqrt(Math.max(.0001,1.-t*t*t));
     const z=.02765*breadth;
     return v(.214+length*t,.056+.004*t+side*.035*breadth*Math.cos(u*Math.PI*.5)*(1.-.43*t),z*Math.sin(u*Math.PI*.5));
   };
   B.set(0,zero,0);
   B.grid(26,36,skin,(u,t)=>mouth(t,u*2-1),()=>jaw);
   B.set(1,zero,0);
   B.grid(8,26,0x62312c,(u,t)=>{
     const p=mouth(t,1);p.z*=2*u-1;p.y+=side*.008*Math.sin(Math.PI*u)*(1-t);return p;
   },()=>jaw);
   for(const sign of [-1,1]){
     B.tube(t=>mouth(t,sign),t=>.0017-.00068*t,0x846038,jaw,22,7);
     for(let i=0;i<15;i++){
       const t=.32+i*.046;
       const base=mouth(t,sign*.823);base.y-=side*.011*(1-t);
       B.tube(u=>base.clone().add(v(-.0019*u*u,-side*u*(.0034+.0017*Math.sin(i*2)+.002*t),-.0011*sign*u)),u=>.00093*(1.-u*.97),0xffeed1,jaw,4,5);
     }
   }
 }
 B.set(1,zero,0);
 B.oval(v(.218,.057,0),.011,.014,.025,0x351516);
 for(const side of [1,-1]){
   B.set(1,zero,0);
   B.oval(v(.164,.046,.027*side),.009,.0024,.002,0x261c15,0,.99);
   const centre=v(.257,.072,.020*side);
   B.oval(centre,.008,.0077,.0058,0x473320,0,0,19);
   B.oval(centre.clone().add(v(0,.0005,.003*side)),.0065,.0062,.0045,0xc29c50,0,0,19);
   B.set(3,zero,0);
   B.oval(centre.clone().add(v(.001,.0002,.0062*side)),.004,.0043,.002,0x0c0907,0,0,17);
   B.oval(centre.clone().add(v(.0027,.0026,.0079*side)),.00093,.00094,.00048,0xf4ffff,0,0,7);
   B.set(1,zero,0);
   B.tube(t=>v(.296+.004*t,.068+.008*t,(.007+.002*t)*side),.00164,0xf4b73d,0,7,7);
   B.oval(v(.300,.076,.009*side),.0012,.00075,.0012,0x3a2111);
   for(let j=0;j<6;j++)B.oval(v(.254+.007*j,.0615+.001*Math.sin(2*j),(.027-.0016*j)*side),.00074,.00074,.00074,0x361e11,0,0,5);
 }
 B.finish();
 function update(e,instant){
   const peeking=w.morayVisit>=0;
   group.visible=peeking||w.U.day.value<.72;
   if(!group.visible)return;
   const shelter=smooth(.031,.72,w.U.day.value)*(peeking?.14+.36*(1-smooth(0,5,w.morayVisit)):1);
   group.position.x=anchor.x-.315*shelter-.033*(1+Math.cos(.279*e));
 }
 function view(a,e){
   const aim=anchor.clone().add(v(.177-.031*Math.cos(.279*e),.052,0));
   const pos=aim.clone().add(v(.18,.056,.372));
   return {pos,aim,iris:.167,fov:clamp(43/a,42,91),focus:pos.distanceTo(aim)};
 }
 return {group,view,update};
}
