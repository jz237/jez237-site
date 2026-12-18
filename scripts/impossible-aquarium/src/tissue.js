import * as T from 'three';
import {v,TAU,up,mix,put,col,smooth,clamp,rng} from './base.js';
import {grainMap} from './sclerites.js';
import {lifting} from './fan-current.js';
import {lattice} from './ridges.js';
import {common,lens,marine} from './light.js';

// Store faces and vertices numerically as the reef grows. In particular,
// avoid retaining several copies of every number in the debris field.
function expand(a,n){
 const next=new a.constructor(n);
 next.set(a);
 return next;
}
class Triangles{
 constructor(){
   this.data=new Uint32Array(1024);
   this.used=0;
 }
 push(a,b,c,d,e,f){
   let n=this.used;
   if(n+6>this.data.length)this.data=expand(this.data,2*this.data.length);
   const q=this.data;
   q[n++]=a;q[n++]=b;q[n++]=c;
   if(d!==undefined){q[n++]=d;q[n++]=e;q[n++]=f}
   this.used=n;
 }
 finish(count){
   const s=this.data.subarray(0,this.used);
   return new T.BufferAttribute(count>65535?s.slice():new Uint16Array(s),1);
 }
}
// Tubes carry the frame at each joint to the next ring without twist.
// Hard skeleton, soft tips and debris share a single draw per patch.
export class MeshBatch{
 constructor(levels=false){
   this.capacity=256;
   this.count=0;
   this.p=new Float64Array(this.capacity*3);
   this.n=new Float32Array(this.capacity*3);
   this.paint=new Float32Array(this.capacity*3);
   this.form=new Float32Array(this.capacity*4);
   this.i=new Triangles();
   if(levels)this.lower=new Triangles();
 }
 make(){
   const g=new T.BufferGeometry(),n=this.count;
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p.subarray(0,3*n)),3));
   g.setAttribute('normal',new T.BufferAttribute(this.n.slice(0,n*3),3));
   g.setAttribute('aCol',new T.BufferAttribute(this.paint.slice(0,n*3),3));
   g.setAttribute('life',new T.BufferAttribute(this.form.slice(0,n*4),4));
   g.setIndex(this.i.finish(n));
   if(this.lower){
     g.nearIndex=g.index;
     g.farIndex=this.lower.finish(n);
   }
   g.computeBoundingSphere();g.boundingSphere.radius+=.2;
   return g;
 }
 vertex(p,n,c,type,h,flex,seed){
   if(this.count>=this.capacity){
     const size=this.capacity*=2;
     this.p=expand(this.p,3*size);this.n=expand(this.n,3*size);
     this.paint=expand(this.paint,3*size);this.form=expand(this.form,4*size);
   }
   const i=this.count++,j=3*i,k=4*i;
   this.p[j]=p.x;this.p[j+1]=p.y;this.p[j+2]=p.z;
   this.n[j]=n.x;this.n[j+1]=n.y;this.n[j+2]=n.z;
   this.paint[j]=c.r;this.paint[j+1]=c.g;this.paint[j+2]=c.b;
   this.form[k]=type;this.form[k+1]=h;this.form[k+2]=flex;this.form[k+3]=seed;
 }
 join(o,count,open=false){
  for(let i=0;i<count-(open?1:0);i++){
   let a=o+i,b=o+(i+1)%count;
   this.i.push(a,b,b+count,a,b+count,a+count);
  }
  // Keep every joint, but sample fewer points around distant stems. Use the
  // same vertices and pigments, so the outlines stay in place across levels.
  if(this.lower){
   const last=count-(open?1:0),steps=Math.min(last,Math.max(3,Math.floor(last*.525)));
   for(let i=0;i<steps;i++){
     const a=o+Math.round(i*last/steps),b=o+Math.round((i+1)*last/steps)%count;
     this.lower.push(a,b,b+count,a,b+count,a+count);
   }
  }
 }
 tube(path,radii,start,end=start,kind=0,flex=0,n=6,seed=.28,from=0,to=1){
   const steps=path.length-1;
   let a=v(),b=v(),t=v(),nrm=v(),p=v(),axis=v(),hue=new T.Color();
   for(let j=0;j<=steps;j++){
     const frac=j/steps,sz=radii[j],pt=path[j];
     t.subVectors(path[Math.min(steps,j+1)],path[Math.max(j-1,0)]).normalize();
     if(!j)axis.copy(Math.abs(t.y)<.88?up:v(1,0,0));
     a.crossVectors(t,axis).normalize();b.crossVectors(t,a).normalize();axis.copy(b).negate();
     const L=mix(from,to,kind===3?Math.min(1,j/(steps-1)):frac);
     const slope=j===steps?.69:(j?0:-.18);
     hue.copy(start).lerp(end,kind===3?Math.pow(frac,2.43):frac*(.29+.71*frac));
     const off=this.count;
     for(let i=0;i<n;i++){
       let an=TAU*i/n;
       nrm.copy(a).multiplyScalar(Math.cos(an)).addScaledVector(b,Math.sin(an));
       p.copy(pt).addScaledVector(nrm,sz);
       if(slope)nrm.addScaledVector(t,slope).normalize();
       this.vertex(p,nrm,hue,kind,L,flex*L*L,seed);
     }
     if(j)this.join(off-n,n);
   }
   const o=this.count-n;
   for(let i=1;i<n-1;i++)this.i.push(o,o+i,o+i+1);
   if(this.lower){
     const k=Math.min(n,Math.max(3,Math.floor(n*.525)));
     for(let i=1;i<k-1;i++)this.lower.push(o,o+Math.round(i*n/k),o+Math.round((i+1)*n/k));
   }
 }
 oval(pos,sz,color,kind=4,seed=0,m=8,n=6,rot=null,flex=0){
   const p=v(),r=v(),h=v();
   for(let j=0;j<=n;j++){
     let t=j/n,phi=t*Math.PI,idx=this.count;
     for(let i=0;i<m;i++){
       let a=TAU*i/m;
       h.set(Math.sin(phi)*Math.cos(a),-Math.cos(phi),Math.sin(phi)*Math.sin(a));
       r.copy(h).divide(sz).normalize();p.copy(h).multiply(sz);
       if(rot){p.applyQuaternion(rot);r.applyQuaternion(rot)}
       p.add(pos);
       this.vertex(p,r,color,kind,t,flex*t,seed);
     }
     if(j)this.join(idx-m,m);
   }
 }
}
const vertex=common+lens+lifting+`
attribute vec3 aCol;
attribute vec4 life;
attribute vec3 relief;
varying vec3 P,N,pigment,local;
varying vec4 meta;
void main(){
  pigment=aCol;meta=life;local=relief;
  vec3 q=position;
  if(life.x==2.){
    local=q;
    q+=bendFan(q,life.z,life.w);
  }else if(life.x==15.){
    #ifdef USE_INSTANCING_COLOR
      vec3 origin=instanceMatrix[3].xyz;
      float shift=sin(dot(origin,vec3(183.81,151.1,412.2)));
      float t=life.y;
      float extension=.803+.33*shift+.119*cos(time*1.173+5.91*shift+life.w)+.211*(1.-day);
      q.y=.863+(q.y-.863)*extension;
      q.xz*=.43+.586*extension;
      q.xz+=t*t*.071*vec2(sin(time*1.532+shift*6.+life.w),cos(time*.796+shift*11.));
    #endif
  }else if(life.x==12.){
    float tide=sin(.737*time+12.53*life.w)+.63*sin(.419*time+position.x*3.92-position.y);
    q+=normal*life.z*(.0161*tide+.079*(1.-day));
  }else if(life.x==3.){
    // A delayed bend runs up the tentacle. Nearby crowns share flow,
    // but the small surface flutter travels at each shaft's own frequency.
    float s=life.y,t=time-.54*s;
    vec3 flow=current(q,t,surge);
    float phase=life.w*2.12;
    float rate=1.441+.318*fract(life.w);
    vec3 flex=vec3(sin(t*rate+phase),.83*sin(t*.72+phase*2.31),cos(t*1.218+phase));
    vec3 dif=q-activeTouch.xyz;
    vec3 stirred=activeTouch.w*dif/(.093+dot(dif,dif));
    q+=life.z*(flow+.142*flex+.537*stirred+vec3(.0,.184*(1.-day),.0));
  }else if(life.z>.00001){
    vec3 stream=current(q,time,surge);
    vec3 s=vec3(sin(time*1.81+q.x*7.3+life.w),sin(time+q.z*6.),cos(q.y*8.1-time*1.31));
    float soft=step(2.5,life.x);
    q+=life.z*(stream+s*(.2+.17*soft));
    q.y+=life.z*((1.-day)*.39+fract(life.w)*.11);
    vec3 diff=q-activeTouch.xyz;
    q+=life.z*activeTouch.w*diff/(.19+dot(diff,diff));
  }
  #ifdef USE_INSTANCING
    #ifdef USE_INSTANCING_COLOR
      pigment*=instanceColor;
      vec3 scale=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
      N=normalize(mat3(modelMatrix*instanceMatrix)*(normal/scale));
    #else
      N=normalize(mat3(modelMatrix*instanceMatrix)*normal);
    #endif
    P=(modelMatrix*instanceMatrix*vec4(q,1.)).xyz;
  #else
    N=normalize(mat3(modelMatrix)*normal);
    P=(modelMatrix*vec4(q,1.)).xyz;
  #endif
  gl_Position=projectWet(P);
}`;
const fragment=common+marine+`
uniform sampler2D calyx,discs,foliosa,relic,rows,rods;
varying vec3 P,N,pigment,local;
varying vec4 meta;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 // On the rounded sides of a tiny mineral fragment a grazing ray can
 // cross the smooth shading normal before it crosses the actual face.
 // At the silhouette pull that normal toward the visible face.
 if(meta.x==9.&&meta.z<-.01){
   vec3 face=cross(dFdx(P),dFdy(P));
   float slope=dot(n,v);
   vec3 micro=face*inversesqrt(max(1.e-26,dot(face,face)));
   if(dot(n,micro)<-.234)n=-n;
   n=normalize(mix(n,micro,.764*(1.-smoothstep(-.125,.296,slope))));
 }else if(dot(n,v)<0.)n=-n;
 float h=meta.y,kind=floor(meta.x+.5);
 float rim=sq(1.-sat(abs(dot(v,n))));
 vec2 plane=vec2(P.x+.742*P.y,P.z-.715*P.y);
 vec4 fine=texture2D(stone,plane*3.12);
 vec4 mid=texture2D(stone,plane*.614);
 float grains=fine.b-.5;
 vec3 c=pigment;
 float tissue=.25,ao=.68+.32*sat(h*1.34);
 vec3 emissive=vec3(0.);
 float blue=1.-day;
 if(kind<.5||kind==14.){
   bool side=kind==14.;
   vec3 weight=n*n;
   weight*=weight;
   weight/=max(.01,weight.x+weight.y+weight.z);
   vec3 place=P*vec3(9.61,10.32,8.93)+.017*mid.r;
   vec4 pore=texture2D(calyx,place.zy)*weight.x+texture2D(calyx,place.xz)*weight.y+texture2D(calyx,place.xy)*weight.z;
   float cup=side?smoothstep(.296,.713,h):smoothstep(.0,.531,local.z);
   float wall=peak((h-.478)*9.);
   float rimLight=side?wall:peak((local.z-.473)*7.);
   float radial=cos(11.*atan(local.x,local.y)+fine.g*2.72);
   float stipple=side?.328:.713;
   float ridge=radial*(side?.162:.069)*(.22+.781*cup);
   vec2 uv0=vec2(P.x+.147*P.z+.91*P.y,.993*P.z-.284*P.y);
   vec3 calc=texture2D(foliosa,uv0*8.08+vec2(fine.g,mid.r)*.129).rgb;
   float colony=calc.r*.46+calc.g*.78+calc.b*.32-.817;
   float colour=1.+(pore.a-.5)*stipple+(pore.r-.5)*.617+(.827-.29*cup)*colony;
   float age=side?1.:smoothstep(.042,.46,h);
   c*=colour*(.678+.48*mid.r+.27*fine.g+.45*grains+ridge)*(.461+.539*age);
   c+=rimLight*vec3(.103,.076,.052)+.086*rim*sqrt(pigment);
   vec3 grit=vec3(pore.g-.5,pore.b-.5,pore.r-.5);
   // Eroded corallite pits, down to a fraction of a millimetre.
   vec3 fleck=texture2D(stone,vec2(P.x+.69*P.y,P.z-.452*P.y)*27.41).rgb-.5;
   float micro=1.-smoothstep(.078,.29,length(P-cameraPosition));
   float filmGrowth=smoothstep(.566,.731,mid.g*.72+fine.r*.28)*smoothstep(.42,.67,pore.a);
   c*=mix(vec3(1.),vec3(.68,1.024,.76),filmGrowth*micro);
   c*=1.+micro*(.29*fleck.g+.19*fleck.r-.26*peak((pore.r-.171)*12.));
   n=normalize(n+grit*stipple+.15*vec3(fine.gr-.5,grains)+.22*micro*fleck);
   ao=side?.613+.366*smoothstep(.07,.41,h):.433+.53*age;
   tissue=.348+.189*cup;
   emissive=pigment*(.071+.22*h+.031*rimLight)*(.716+.426*meta.w);
 }else if(kind==15.){
   float cool=smoothstep(.04,.37,c.r-c.g)*.513;
   vec3 tissueTint=mix(vec3(1.,.827,.541),vec3(.489,.95,.677),cool);
   c=mix(c,tissueTint,.26*h)+.137*rim;
   c*=.919+.183*fine.g;
   ao=.571+.367*h;
   tissue=.627;
   emissive=(pigment+.113*tissueTint)*(.113+.271*h);
 }else if(kind==1.){
   // Each row on the living face grows out from the centre. Blend the
   // polar chart with a smaller one near the hub to avoid a pinched pole.
   float under=step(1.,h);
   float radius=1.-abs(1.-h);
   float angle=atan(local.y,local.x);
   float key=.281+meta.w*3.66;
   float scale=max(.061,local.z);
   float turn=2.*max(1.,floor(.5+14.61*scale));
   float u=angle/6.283185;
   float distanceOut=radius*scale;
   vec2 plate=vec2(u*turn+key,distanceOut*5.572+.67*key);
   plate+=vec2(.061*mid.g+.014*fine.g+.023*radius,.073*fine.r+.129*mid.r);
   vec3 skin=texture2D(foliosa,plate,-.27).rgb;
   vec3 hub=texture2D(foliosa,local.xy*scale*5.92+mid.rr*.07+key).rgb;
   skin=mix(hub,skin,smoothstep(.161,.472,radius));
   float bleached=smoothstep(.877,.997,radius+.018*(fine.r-.5));
   float grain=skin.r*.461+skin.g*.934+skin.b*.174-.846;
   float rib=sin(16.*plate.x+2.3*mid.r);
   float shelf=peak(62.*(radius-.897)+.51*fine.r+.62*sin(angle*27.));
   float pale=.47*smoothstep(.171,.614,skin.g-.53*skin.b);
   float dots=smoothstep(.025,.249,.57*skin.r-skin.g);
   float vein=(1.-under)*(1.-.823*bleached);
   vec4 side=texture2D(calyx,local.xy*scale*5.372);
   c*=.749+.37*mid.r+.214*fine.r+.317*grains+.076*bleached;
   c*=mix(.87+.079*rib+.53*(side.a-.45),max(.092,.861+1.729*grain),vein);
   c+=vec3(.237,.134,.073)*pale*vein+.093*pigment*shelf;
   c*=1.-.17*dots*vein;
   vec4 cup=texture2D(rows,.5+.5/.997*local.xy);
   float close=1.-smoothstep(.007,.028,length(fwidth(local.xy)));
   float grown=vein*close;
   // Between the mouths, small granules catch light on the crests
   // of the skeleton. Fade the finest tissue before it undersamples.
   vec2 poreST=local.xy*(scale*71.);
   vec4 crystal=texture2D(stone,poreST+mid.gr*.182);
   float beads=smoothstep(.432,.765,crystal.g+.276*(crystal.b-.5));
   float salt=smoothstep(.359,.854,crystal.b);
   c*=1.+(.532*cup.g-.736*cup.r-.237*cup.a)*grown;
   c+=vec3(.274,.128,.076)*cup.g*grown;
   c*=1.-.147*grown*cup.a;
   c*=1.+(.229*(beads-.52)+.278*(salt-.376))*grown;
   c+=vec3(.113,.056,.028)*beads*salt*grown;
   vec4 tissueGrain=texture2D(stone,poreST*2.98+crystal.rg*.033);
   float small=smoothstep(.34,.868,tissueGrain.r+.147*(tissueGrain.b-.477));
   c*=1.+.297*grown*(small-.48);
   c+=vec3(.083,.072,.046)*grown*pow(small,5.)*salt;
   n=normalize(n+grown*(tissueGrain.rgb-.5)*.58);
   c=mix(c,c*vec3(1.019,.921,.791)+vec3(.13,.108,.076),bleached*.457);
   c+=.077*rim*vec3(.92,.671,.456)*bleached;
   vec3 dx=dFdx(P),dy=dFdy(P),e1=cross(dy,n),e2=cross(n,dx);
   float det=dot(dx,e1);
   float relief=mix(side.r*.37+.079*rib,grain,vein);
   relief*=1.-.51*grown;
   relief+=(.246*cup.g-.326*cup.r+.071*beads+.019*salt)*grown;
   vec3 slope=.00149*sign(det)*(dFdx(relief)*e1+dFdy(relief)*e2)/max(.0000000001,abs(det));
   n=normalize(n-slope*inversesqrt(1.+2.741*dot(slope,slope)));
   ao=mix(.612+.34*radius,.391+.486*radius,under);
   tissue=.284+.312*bleached;
   emissive=c*(.067+.161*radius+.044*shelf)*(1.-.62*under);
 }else if(kind==2.){
   vec2 chart=vec2(local.x+.51*local.z+.19*local.y,local.y-.641*local.z);
   vec4 peel=texture2D(stone,chart*7.11);
   vec4 grain=texture2D(stone,chart*25.72);
   float spots=smoothstep(.564,.817,grain.g*.63+peel.r*.37);
   float veins=sin(247.*chart.y+57.*chart.x+6.*peel.r);
   float tips=smoothstep(.07,.57,h);
   float through=sat(dot(sun,-n));
   vec3 micro=texture2D(stone,vec2(local.y+.326*local.x,local.z+.487*local.x)*55.41).rgb;
   float pale=smoothstep(.573,.811,.626*peel.g+.541*micro.r-.106);
   c*=.397+.472*peel.g+.267*grain.r+.348*(peel.b-.5)+.073*veins+.241*(micro.g-.5);
   c*=.331+.543*tips;
   c*=vec3(1.,.739,.697);
   c+=vec3(.104,.047,.022)*spots+.051*pigment*rim;
   c+=vec3(.087,.051,.033)*pale+.043*pigment*through;
   n=normalize(n+.361*vec3(grain.gb-.5,peel.b-.5)+.411*(micro-.5));
   vec3 weight=n*n;
   weight=weight*weight;
   weight/=max(.001,weight.x+weight.y+weight.z);
   vec3 plane=local*46.27;
   vec4 yz=texture2D(rods,plane.yz);
   vec4 xz=texture2D(rods,plane.xz+.461);
   vec4 xy=texture2D(rods,plane.xy+.139);
   vec4 calcium=weight.x*yz+weight.y*xz+weight.z*xy;
   vec3 etched=vec3(.0,yz.rg-.5)*weight.x+
     vec3(xz.r-.5,.0,xz.g-.5)*weight.y+vec3(xy.rg-.5,.0)*weight.z;
   float near=1.-smoothstep(.0071,.061,length(fwidth(plane)));
   n=normalize(n-etched*(.491+.616*near));
   c*=.862+.472*calcium.b;
   c+=vec3(.214,.087,.051)*calcium.a*(.28+near);
   c+=vec3(.183,.137,.081)*near*smoothstep(.389,.838,calcium.a+.293*calcium.b);
   ao=.629+.162*peel.g+.091*grain.r+.123*calcium.b;
   tissue=.316+.23*tips;
   emissive=pigment*(.013+.086*spots+.02*tips);
 }else if(kind==3.){
   // Cylindrical coordinates keep pigment still on a bending shaft. A
   // broken white girdle lies across the widest part of the raised tip.
   vec3 st=vec3(local.xy,7.79*h)+vec3(meta.w,.0,local.z)*.946;
   vec2 uv=vec2(st.x+.383*st.z,st.y-.713*st.z);
   vec4 cells=texture2D(stone,uv*.412);
   vec4 grain=texture2D(stone,uv*2.81);
   float resolution=1.-smoothstep(.089,.54,length(fwidth(st)));
   float tip=smoothstep(.908,.967,h),bud=smoothstep(.673,.786,h)*(1.-tip);
   float white=peak((h-.833-.016*local.y-.021*(cells.g-.5))*117.);
   float traces=sin(23.*local.x+26.51*local.y+h*6.41+3.2*cells.r);
   float silk=pow(abs(traces),7.);
   vec2 spot=fract(uv*vec2(5.19,5.61))-.5;
   vec2 pin=floor(uv*vec2(5.19,5.61));
   vec3 speckle=texture2D(stone,(pin+.5)/512.,-8.).arg;
   float radius=.046+.177*fract(speckle.x*17.);
   float seed=length(spot+.518*(fract(speckle.zy*91.)-.5))/radius;
   float freckle=(1.-smoothstep(.42,1.39,seed))*smoothstep(.649,.946,speckle.x)*resolution;
   freckle+=.189*smoothstep(.59,.76,grain.g*.85+cells.b*.55-.212);
   float sheen=peak((dot(local.xy,vec2(.917,.396))-.84+.038*cells.r)*17.);
   float stripe=.436*white*(.136+.874*local.z)*(.43+cells.r)+.081*silk*(1.-tip)+.163*sheen;
   float frost=freckle*(.76+.124*h)+stripe*resolution;
   c*=.763+.29*cells.r+.182*grain.g+.341*(grain.b-.5)+.071*traces*resolution;
   c=mix(c,vec3(.964,.826,.644),frost*(.35+.59*h));
   float through=sat(dot(sun,-n));
   c+=pigment*(.49*rim+.27*through*through)+vec3(.038,.054,.031)*rim;
   c+=vec3(.061,.073,.037)*through*bud;
   c+=pow(sat(dot(n,normalize(v+vec3(-.29,.98,.37)))),23.)*vec3(.116,.131,.146)*(.31+.49*h);
   c+=rim*vec3(.071,.059,.037)*(.27+bud);
   ao=.44+.521*smoothstep(.18,.86,h);
   n=normalize(n+.126*vec3(grain.gb-.5,cells.b-.5));
   emissive=pigment*(.031+.114*h+.193*bud+.176*tip);
   emissive+=vec3(.022,.056,.046)*white*local.z;
   tissue=.543+.241*bud;
 }else if(kind==13.){
   float whorl=atan(local.x,local.y);
   vec3 fleck=texture2D(stone,local.xy*4.21).rgb;
   float line=sin(38.*whorl+18.*h+7.42*fleck.g);
   float splinter=smoothstep(.569,.893,fleck.g+.182*line);
   c*=.62+fleck.g*.417+.327*grains+.162*line;
   c+=vec3(.27,.164,.104)*splinter*peak((h-.612)*6.61);
   tissue=.491;
   emissive=pigment*(.33*smoothstep(.481,.664,h));
 }else if(kind<5.5){
   c*=.7+mid.g*.44+.33*grains;
   // Fleshy lobes, bright valleys in the meandering septa.
   float t=sin(plane.x*96.+sin(plane.y*57.+mid.r*7.)*2.1+mid.g*15.+meta.w*3.71);
   float striae=pow(abs(t),4.);
   c*=.72+.43*striae;
   c+=pigment*rim*.31;
   emissive=c*(.2+.45*striae);
   tissue=.47;
 }else if(kind==6.){
   c*=.61+.54*fine.g+.29*mid.r;
   c*=.71+.32*smoothstep(.24,.38,fine.a*.41+fine.g*.59);
   tissue=.44;
   emissive=.14*pigment;
 }else if(kind==12.){
   vec3 dye=texture2D(discs,pigment.xy,-.36).rgb;
   float centre=smoothstep(.53,.833,h)*(1.-smoothstep(.84,.968,h));
   float bone=1.-smoothstep(.041,.253,h);
   float gleam=smoothstep(.27,.72,dye.g);
   float lee=peak((h-.372)*6.);
   vec3 body=dye*dye*vec3(.947,.974,1.01);
   float family=floor(meta.w);
   float variant=fract(meta.w);
   vec3 vivo=family==1.?vec3(1.081,1.273,.994):family==3.?vec3(1.683,.886,1.27):
          family==2.?vec3(1.297,1.083,.91):vec3(1.423,1.049,1.128);
   vec3 fleck=texture2D(stone,pigment.xy*13.21).rgb;
   body*=vivo*vec3(.866+.324*variant,1.24-.429*variant,.822+.318*variant);
   body=mix(body,vec3(.91,.791,.613)*lum(body),.191);
   body=mix(body,vec3(.221,.119,.065)*(.37+.54*fine.g),bone);
   ao=clamp(pigment.b,.05,1.);
   c=body*(.371+.59*ao)*(.761+.327*mid.r+.283*fine.r+.287*(fleck.g-.5));
   c+=body*.277*rim+.026*dye*lee+.037*gleam*vec3(.97,.85,.612);
   float alpha=.72*dye.g+.33*dye.r+.147*dye.b;
   vec3 dx=dFdx(P),dy=dFdy(P),e1=cross(dy,n),e2=cross(n,dx);
   float det=dot(dx,e1);
   vec3 d=sign(det)*(dFdx(alpha)*e1+dFdy(alpha)*e2)/max(1.e-10,abs(det));
   d*=.021*meta.z;
   n=normalize(n-d*inversesqrt(1.+4.3*dot(d,d)));
   tissue=.371+.27*lee;
   emissive=body*(.097+.286*centre+.129*gleam);
   emissive+=vec3(.052,.376,.119)*smoothstep(.21,.63,dye.g+.51*dye.b-.41*dye.r)*centre;
 }else if(kind==11.){
   vec4 fibres=texture2D(stone,vec2(dot(P,vec3(6.286,4.31,2.18)),h*2.271+.03*fine.g));
   vec4 fleck=texture2D(stone,vec2(P.x-.64*P.z,P.y+.19*P.z)*16.86);
   float stria=sin(h*343.73+3.6*fibres.r+2.31*fine.r);
   float grit=smoothstep(.486,.834,fleck.r+.31*fibres.g-.17);
   c*=.669+.43*fibres.r+.36*fleck.g+.149*stria+.461*(fleck.b-.5);
   c*=.72+.42*grit;
   n=normalize(n+vec3(fleck.gb-.5,fibres.b-.5)*.58);
   tissue=.281;
 }else if(kind==10.){
   // Filter-feeding colonies have a fibrous wall, small inhalant pores
   // and a rolled rim that catches the light from behind.
   vec3 axis=n*n;axis*=axis;
   axis/=max(.00001,dot(axis,vec3(1.)));
   vec3 st=P*vec3(13.7,17.1,15.28)+meta.w*.198;
   vec4 pore=texture2D(calyx,st.xy)*axis.z+texture2D(calyx,st.zy)*axis.x+texture2D(calyx,st.xz)*axis.y;
   float fold=sin((.127*mid.r+.38*fine.g+13.*h)*6.283);
   float opening=smoothstep(.86,.992,h);
   float eye=1.-smoothstep(.13,.342,pore.r);
   c*=.823+.311*fine.r+.172*grains+.053*fold;
   c*=max(.264,1.+.817*(pore.a-.5)-.483*eye);
   c+=vec3(.084,.073,.046)*rim*opening;
   c*=.48+.52*smoothstep(-.027,.38,h);
   n=normalize(n+vec3(pore.g-.5,pore.b-.5,pore.r-.5)*.43);
   ao=.55+.4*sat(h);
   tissue=.441+.226*opening;
   emissive=pigment*(.065+.169*opening);
 }else if(kind==9.){
   vec4 grit=texture2D(stone,plane*16.31);
   float scour=smoothstep(.62,.791,grit.g*.76+fine.b*.24);
   float dots=peak((grit.a-.078)*12.)*(1.-smoothstep(.011,.048,length(fwidth(P))));
   float bleach=smoothstep(.633,.92,fine.r*.63+grit.b*.37);
   c*=.427+.22*mid.r+.35*fine.g+.43*grit.b;
   c*=1.-.43*dots-.31*scour;
   c=mix(c,vec3(.901,.756,.541),bleach*.47);
   c*=.57+.43*smoothstep(.017,.49,h);
   if(meta.z<-.01){
     vec3 u=n*n;
     u=u*u*u;u/=max(1.e-7,u.x+u.y+u.z);
     float shape=-meta.z;
     float span=max(length(dFdx(P)),length(dFdy(P)));
     vec3 q=P*19.723+meta.w*6.12;
     float lod=clamp(log2(max(span,.000009)*19863.),.0,10.);
     vec3 speck=textureLod(relic,q.zy,lod).rgb*u.x+
                textureLod(relic,q.xz,lod).rgb*u.y+
                textureLod(relic,q.xy,lod).rgb*u.z;
     bool nacre=shape<1.5||shape>3.;
     float accretion=(fract(shape)-.02)*37.8;
     float layer=cos(6.28*accretion+.536*speck.g+.214*fine.b);
     float line=nacre?(.5+.5*layer)*(1.-smoothstep(.041,.258,fwidth(accretion))):0.;
     c*=mix(vec3(1.),speck*speck*vec3(1.943,2.358,2.81),nacre?.311:.758);
     c*=mix(.914,1.09,line);
     c*=mix(.769,1.,smoothstep(-.38,.573,n.y));
     float pit=1.-smoothstep(.166,.492,speck.g);
     float height=.000137*(speck.g-.622)-.000121*pit+.000057*line;
     vec3 x=dFdx(P),y=dFdy(P),ex=cross(y,n),ey=cross(n,x);
     float det=dot(x,ex);
     vec3 gradient=sign(det)*(dFdx(height)*ex+dFdy(height)*ey)/max(1.e-12,abs(det));
     n=normalize(n-gradient*inversesqrt(1.+3.16*dot(gradient,gradient)));
     ao*=.841+.151*smoothstep(-.35,.716,n.y);
     tissue=nacre?.186:.109;
   }else{
     n=normalize(n+vec3(grit.gb-.5,grit.a-.5)*.246);
     tissue=.054;
   }
 }else{
   c*=.65+.31*mid.r+.34*fine.g;
   tissue=.05;
 }
 vec3 outLight=c*illumination(P,n,ao,tissue);
 float fluor=blue*(.27+.73*sat(.61+.37*n.y))*smoothstep(.0,.8,blue);
 // Fluorescence is excited by cool overhead light and fades under the overhang.
 fluor*=.25+.75*shadeAt(P,n);
 outLight+=emissive*fluor*vec3(.48,.92,.76);
 outLight+=pow(sat(dot(normalize(v+sun),n)),18.)*vec3(.07,.095,.127)*day*(kind==3.?1.:.23);
 if(P.y< -4.2)outLight*=1.-.93*reveal;
 gl_FragColor=oceanColor(outLight,P);
}`;
// These immutable, seed-generated maps are shared across every colony.
let grains,ridges;
export function seedDetail(a,b){grains??=a;ridges??=b}
export const colonyShader=U=>new T.ShaderMaterial({uniforms:{...U,rods:{value:grains??=grainMap()},rows:{value:ridges??=lattice()},foliosa:{value:U.coats?.value.foliosa},discs:{value:U.coats?.value.micromussa}},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
export {vertex as tissueV,fragment as tissueF};
