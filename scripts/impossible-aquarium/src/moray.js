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
   float hinge=smoothstep(.196,.243,p.x);
   float inhale=.84*breath+.16*breath*breath;
   float angle=hinge*((.017+.039*inhale)*(1.-motion.y)-(.012+.269*inhale)*motion.y);
   mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   q.xy=turn*(q.xy-vec2(.214,.055))+vec2(.214,.055);
   n.xy=turn*n.xy;
   float reach=smoothstep(-.02,.225,p.x);
   float delay=time*.917-6.1*p.x;
   float glance=.192*sin(.521*time)+.083*sin(1.07*time+.6);
   float yaw=glance*smoothstep(.018,.199,p.x);
   mat2 look=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));
   q.xz=look*(q.xz-vec2(.124,0.))+vec2(.124,0.);
   n.xz=look*n.xz;
   q.z+=reach*(.013*sin(delay)+.009*sin(.438*time));
   q.y+=reach*(.006*sin(.711*time)+.0026*breath);
   q.x-=reach*.019*(.5+.5*cos(time*.503));
   q.y-=.0041*inhale*exp(-1120.*(p.x-.186)*(p.x-.186))*(1.-smoothstep(.023,.058,p.y));
   q.z*=1.+.083*(1.-breath)*exp(-1200.*(p.x-.178)*(p.x-.178));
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
   vec2 st=vec2(p.x+.13*p.z,p.y+.485*p.z);
   vec3 grains=texture2D(stone,st*17.3).rgb;
   vec3 fleck=texture2D(stone,p.xy*82.+p.zy*34.3).rgb;
   float beam=coneLight(P);
   float facing=sat(dot(n,eye));
   float glimmer=0.;
   if(tissue<.5){
     // Two broken, staggered rows of rosettes. Distort the edges at
     // two scales, but keep the golden centres inside their dark rims.
     float nose=smoothstep(.187,.284,p.x);
     float y=p.y-.056*smoothstep(-.056,.213,p.x);
     vec2 uv=vec2(p.x*18.6,(y+.006*sin(p.x*35.)+.11*abs(p.z))*24.);
     uv.x+=.106*sin(5.2*uv.y)+.058*sin(6.3*uv.x);
     uv+=.321*(grains.rg-.5)+.166*(fleck.rg-.5);
     uv.x+=.39*floor(uv.y);
     vec2 id=floor(uv);
     float a=hash(id),b=hash(id+vec2(4.,17.));
     vec2 dp=(fract(uv)-.5)+.26*(vec2(a,b)-.5);
     float theta=atan(dp.y,dp.x);
     float d=length(dp)+.057*sin(6.*theta+8.*a)+.029*cos(9.*theta)+.143*(fleck.b-.5);
     float size=.26+.16*a-.201*nose;
     float inked=1.-smoothstep(size-.033,size+.025,d);
     vec2 spots=st*vec2(113.,135.)+.51*(grains.gr-.5);
     float dotSize=.063+.216*hash(floor(spots));
     float pepper=1.-smoothstep(dotSize-.05,dotSize+.068,length(fract(spots)-.5));
     float core=(1.-smoothstep(.072,.18,d+.037*b+.25*nose))*smoothstep(.04,.32,a);
     vec3 skin=mix(vec3(.246,.192,.12),vec3(.682,.617,.463),grains.b*.68+fleck.g*.29);
     c=mix(skin,vec3(.013,.009,.011)+.021*grains,inked);
     c=mix(c,vec3(.852,.416,.014)*(.57+.78*fleck.g),core);
     c*=.64+.43*fleck.g;
     float muzzle=smoothstep(.217,.277,p.x);
     c*=1.-.33*muzzle*(1.-smoothstep(.001,.009,abs(y-.001)));
     float eyeR=length((p.xy-vec2(.256,.07))*vec2(99.,112.));
     c*=.44+.56*smoothstep(.53,1.11,eyeR);
     c*=.79+.21*smoothstep(-.02,.036,p.y-.054);
     c*=1.-pepper*(.39+.37*nose);
     c*=.55+.45*smoothstep(-.041,.014,y);
     n=normalize(n+.139*(fleck-.5));
   }else if(tissue==3.){
     vec2 coord=(p.xy-vec2(.256,.07))/.00513;
     coord.x+=.095*sin(.88*time+.37*sin(2.47*time));
     float radius=length(coord),theta=atan(coord.y,coord.x);
     float rays=.63+.18*cos(36.*theta+3.*radius)+.14*sin(81.*theta+4.*radius)+.13*fleck.g;
     c=mix(vec3(.006,.008,.006),vec3(.506,.311,.067)*rays,smoothstep(.46,.511,radius));
     c*=1.-.86*smoothstep(.81,1.,radius);
     glimmer=peak(length((coord-vec2(.23,.32))*vec2(6.7,11.)))+.31*peak((radius-.756)*28.)*max(.0,-coord.y);
   }else if(tissue==2.){
     c*=.69+.52*fleck.r;
   }else if(tissue==1.){
     c*=.49+.54*grains.g;
   }
   float ao=.084+.916*smoothstep(.012,.171,p.x);
   float lightWrap=.49+.51*smoothstep(-.88,.63,n.y+.204*n.z);
   vec3 lit=c*illumination(P,n,ao,.129)*lightWrap;
   vec3 H=normalize(eye+normalize(vec3(.31,.92,.47)));
   float shine=pow(sat(dot(n,H)),73.)+.31*pow(1.-facing,3.);
   float key=(.21+day+.62*beam)*ao;
   lit+=vec3(.127,.181,.19)*shine*key;
   if(tissue==3.)lit+=vec3(.82,.971,1.)*key*(glimmer+pow(sat(dot(n,H)),154.));
   if(tissue==0.)lit+=vec3(.085,.089,.071)*key*pow(sat(dot(n,H)),18.)*(.12+grains.g);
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
 // Rounded muzzle, thickened lips and a flexible corner of the mouth.
 for(const side of [1,-1]){
   const jaw=side<0?1:0;
   const length=jaw?.078:.082;
   function mouth(t,u){
     const edge=Math.sqrt(Math.max(.000001,1.-t**4));
     const span=.02765*edge*(1.-.128*t);
     const lip=.056-.0045*Math.sin(Math.PI*t)+.0037*t*t;
     const crown=.035*(1.-(jaw?.57:.26)*t)*edge;
     return v(.214+length*t,lip+side*(.0012*t+crown*Math.cos(u*Math.PI*.5)),span*Math.sin(u*Math.PI*.5));
   }
   B.set(0,zero,0);
   B.grid(48,58,skin,(u,t)=>mouth(t,u*2-1),jaw);
   B.set(1,zero,0);
   B.grid(22,37,0x50241f,(u,t)=>{
     const p=mouth(t,1);p.z*=2*u-1;p.y+=side*.009*Math.sin(Math.PI*u)*(1-t);return p;
   },jaw);
   for(const sign of [-1,1]){
     B.set(2,zero,0);
     B.tube(t=>mouth(t,sign),t=>.00091+.00051*Math.sin(t*Math.PI*1.19)+.00023*Math.sin(17*t),jaw?0x8e7254:0x6b4c35,jaw,39,9);
     B.tube(t=>mouth(t,sign*.98).add(v(0,-side*.0013,-.0029*sign)),.00196,0xa76f5b,jaw,29,8);
     // Low, rounded teeth rather than a row of needle-like spikes.
     for(let j=0;j<11;j++){
       const t=.223+j*.071;
       const p=mouth(t,sign);p.z*=.75;p.y-=side*(.0011+.00044*Math.sin(4*j));
       const radius=.00113+.00041*Math.cos(2.32*j);
       B.oval(p,radius,.0012+.00074*t,radius,0xbfad8b,jaw,-side*.14,8);
     }
   }
 }
 B.set(1,zero,0);
 B.oval(v(.216,.054,0),.019,.019,.026,0x441918,0,0,18);
 for(const d of [-1,1]){
   B.set(1,zero,0);
   B.oval(v(.156,.045,.031*d),.0067,.00174,.0026,0x201416,0,.98,14);
   const centre=v(.256,.07,.0206*d);
   B.set(0,zero,0);
   B.oval(centre,.00843,.00822,.00508,skin,0,0,28);
   B.set(3,zero,0);
   B.oval(centre.clone().add(v(0,0,.0037*d)),.00528,.00519,.00321,0x341913,0,0,34);
   B.set(2,zero,0);
   const tube=t=>v(.283+.0071*t,.0721+.007*t-.0016*t*t,d*(.0103+.0037*t));
   B.tube(tube,t=>.00148+.00067*Math.sin(Math.PI*t)+.00051*t,0xe9a827,0,13,11);
   B.oval(tube(1),.00118,.00114,.00131,0x3c240d,0,0,12);
   B.oval(v(.265,.074,.0193*d),.00151,.00132,.0013,0x35271a,0,0,11);
   for(let j=0;j<5;j++){
     const t=.482+.106*j;
     const point=v(.214+.082*t,.056-.0045*Math.sin(Math.PI*t)+.0037*t*t+.004,d*.0273*Math.sqrt(1-t**4)*(1.-.128*t));
     B.oval(point,.00078,.00071,.00064,0x261c16,0,0,8);
   }
 }
 B.finish();
 function update(e,instant){
   const peeking=w.morayVisit>=0;
   group.visible=peeking||w.U.day.value<.72;
   if(!group.visible)return;
   const shelter=smooth(.031,.72,w.U.day.value)*(peeking?.14+.36*(1-smooth(0,5,w.morayVisit)):1);
   group.position.x=anchor.x-.042-.282*shelter-.033*(1+Math.cos(.279*e));
 }
 function view(a,e){
   const aim=anchor.clone().add(v(.142-.031*Math.cos(.279*e),.052,.014*Math.sin(.521*e)));
   const pos=aim.clone().add(v(.195+.035*Math.cos(e*.217),.033,.313));
   return {pos,aim,iris:.167,fov:clamp(43/a,42,91),focus:pos.distanceTo(aim)};
 }
 return {group,view,update};
}
