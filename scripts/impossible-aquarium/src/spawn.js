// A short evening in this gallery stands for one wild spawning season.
// Sample the actual corallite branches so each bundle rests on its parent
// before joining the rising cloud. The reef RNG stream is untouched.
import * as T from 'three';
import {surfaceField} from './surface.js';
import {rng,put,unit,clamp,cameraPose,v} from './base.js';
import {common,marine,lens} from './light.js';

const when=20*60+30,span=156;
function packets(w){
 const R=rng(69237),roots=[],events=[];
 const colonies=new Map();
 const rate=.213,thin=rng(858);
 for(const mesh of w.plants.list){
   const {mouths,seed}=mesh.userData;
   if(!mouths)continue;
   for(let i=0;i<mouths.length;i+=6){
     if(mouths[i+4]<.07)continue;
     let x=mouths[i],y=mouths[i+1],z=mouths[i+2];
     if(!colonies.has(seed)){
       // The small table growing into the channel opens first.
       const first=x> -1.8&&x<-.42&&z>-.59&&z<.65&&y>-.1;
       colonies.set(seed,{start:first?16:R(20,57),hue:R(.06,.97),amount:0});
     }
     const colony=colonies.get(seed);
     if(R()>rate||w.reef.distance(x,y+.05,z)<.008)continue;
     if(w.reef.distance(x,y+.27,z)<.0||w.reef.distance(x,y+.61,z)<.0)continue;
     // Nearby mouths open in waves, with a few late releases.
     const wave=2.7*Math.sin(x*7+seed*9+z*2.1)+1.3*Math.sin(z*16.5+y);
     const delay=wave+R(-2.55,3.43)+13.*R()**5;
     const size=R(.0032,.0067);
     const offset=size*.72;
     const speed=R(.047,.091),phase=R(),color=R(.0,.27)+colony.hue*.73;
     if(w.mobile&&thin()<.463)continue;
     colony.amount++;
     roots.push(x+mouths[i+3]*offset,y+mouths[i+4]*offset,z+mouths[i+5]*offset,size);
     events.push(colony.start+delay,speed,phase,color);
   }
 }
 // Use indexed, nearly round icospheres. Only 42 vertex transforms per
 // bundle, including those too close to the lens to pass for single dots.
 const g=new T.InstancedBufferGeometry(),grain=new T.IcosahedronGeometry(1,1);
 const coords=[],index=[],seen=new Map(),pos=grain.attributes.position;
 for(let i=0;i<pos.count;i++){
   const xyz=[pos.getX(i),pos.getY(i),pos.getZ(i)];
   const k=xyz.map(x=>Math.round(x*1e4)).join(',');
   if(!seen.has(k)){seen.set(k,coords.length/3);coords.push(...xyz)}
   index.push(seen.get(k));
 }
 g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 g.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(roots),4));
 g.setAttribute('schedule',new T.InstancedBufferAttribute(new Float32Array(events),4));
 g.instanceCount=roots.length/4;
 return {g,colonies:[...colonies.values()].filter(c=>c.amount>0)};
}
const vertex=common+lens+surfaceField+`
 attribute vec4 origin,schedule;
 uniform float tide;
 varying vec3 P,N;
 varying float hue,seed;
 void main(){
   float age=tide-schedule.x;
   if(age< -17.){
     gl_Position=vec4(2.,2.,2.,1.);
     return;
   }
   float t=max(0.,age),s=schedule.z,flow=smoothstep(.0,4.6,t);
   float h=schedule.y*t*(.267+.733*smoothstep(0.,6.45,t));
   vec3 p=origin.xyz;
   // A coherent drift overlaid with the oscillating current that also
   // moves the sea fans. The cloud spreads as it rises.
   float a=p.z*.813+p.y*.366, b=p.x*.885-p.z*.595;
   vec3 eddy=current(p+vec3(0.,h,.0),time,surge);
   vec2 oscillate=vec2(sin(a+t*.331+3.*s),cos(b+t*.423+s*4.36));
   vec2 slip=vec2(.237+.191*cos(b+t*.063),.241*sin(a+t*.116))*(1.-surge*1.72);
   p.xz+=h*(slip+vec2(.188,.143)*vec2(sin(31.*s),cos(s*23.3)))+flow*(.097*eddy.xz+.035*oscillate);
   p.y+=h+flow*(.091*eddy.y+.018*sin(t*.786+41.*s));
   vec3 d=p-activeTouch.xyz;
   float flick=exp(-1.41*dot(d,d))*activeTouch.w*flow;
   p+=vec3(-d.z,.19+.23*sin(s*31.),d.x)*flick*.418;
   // Write no fragment outside the curved surface. At the top the
   // bundles drift along the meniscus and separate before vanishing.
   float range=length(p);
   if(range>5.436&&range<6.58){
     float wave=tideAt(p/range).w*smoothstep(5.436,5.884,range);
     p*=(min(range,5.949)+wave)/range;
   }
   float scale=smoothstep(-17.,-9.,age)*(1.-smoothstep(5.94,6.57,range))*(1.-smoothstep(137.,156.,tide));
   if(scale<.004){
     gl_Position=vec4(2.,2.,2.,1.);
     return;
   }
   float light=sat(.37+distance(p,cameraPosition)*.173);
   float size=origin.w*scale*(.84+light*.61);
   N=position;hue=schedule.w;seed=s;
   P=p+position*size*vec3(1.,.895+.096*oscillate.y,1.);
   gl_Position=projectWet(P);
 }
`;


const fragment=common+marine+`
 varying vec3 P,N;
 varying float hue,seed;
 void main(){
   vec3 n=normalize(N),view=normalize(cameraPosition-P);
   float edge=1.-sat(dot(n,view)),key=sat(dot(n,sun));
   vec3 pigments=mix(vec3(1.,.143,.156),vec3(1.,.697,.331),hue);
   vec3 cell=fract(n*1.83+vec3(.08,.5,1.)*seed)-.5;
   float fleck=exp(-5.81*dot(cell,cell));
   float direct=shadeAt(P,n);
   float spark=pow(sat(dot(n,normalize(view+sun))),24.);
   float twinkle=pow(.5+.5*sin(4.371*time+seed*91.83),6.);
   vec3 radiance=illumination(P,n,.91,.27)*pigments;
   radiance+=vec3(.87,.912,1.1)*(spark*direct*(.18+.92*day)+.066*edge);
   // Thin tissue scatters incident moonlight towards the eye.
   radiance+=moon*pigments*((.138+.47*key+.11*edge)*(.717+.283*fleck))*(.36+.64*direct);
   radiance*=.792+.26*fleck+.37*seed+.58*twinkle;
   gl_FragColor=oceanColor(radiance,P);
 }
`;

export function spawning(w){
 const {g,colonies}=packets(w);
 // The feature follows one of the first bundles upwards. Choose a
 // large one with room to rise and ride the mean current with it.
 const {origin,schedule}=g.attributes;
 let lens=0,score=Infinity;
 for(let i=0;i<origin.count;i++){
   const cost=Math.hypot(origin.getX(i)+1.27,origin.getY(i)-.371,origin.getZ(i)-.143)
      +Math.abs(schedule.getX(i)-17)*.06+Math.abs(schedule.getY(i)-.062)*21.
      +(.0067-origin.getW(i))*133;
   if(cost<score){lens=i;score=cost}
 }
 function drift(age,clock){
   const p=v().fromBufferAttribute(origin,lens);
   const t=Math.max(0,age-schedule.getX(lens)),h=schedule.getY(lens)*t;
   const s=schedule.getZ(lens),a=p.z*.813+p.y*.366,b=p.x*.885-p.z*.595;
   const sin=Math.sin,cos=Math.cos;
   const x=p.z*1.63+(p.y+h)*.73+clock*.64,z=p.x*1.77-p.z*1.19+clock*.91;
   const lx=p.x+2,lz=p.z-.4,rx=p.x-2.1,rz=p.z+.9;
   const l=.7/(.75+lx*lx+lz*lz)*sin(clock*.45+.6),r=.57/(.42+rx*rx+rz*rz)*cos(clock*.37);
   // Let the animal move a little within frame. The focus follows
   // the broad eddies without tracking every small oscillation.
   p.x+=h*(.237+.191*cos(b+t*.063)+.188*sin(31*s))+.097*(.52+.16*sin(x)-lz*l+rz*r)+.025*sin(a+t*.331+3*s);
   p.z+=h*(.241*sin(a+t*.116)+.143*cos(s*23.3))+.097*(.16*sin(z)+.14*cos(x*.72)+lx*l-rx*r)+.025*cos(b+t*.423+s*4.36);
   p.y+=h+.012*sin(t*.786+41*s);
   return p;
 }
 const tide=unit(-1);
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{...w.U,tide}});
 const cloud=put(w.mist,g,material,'Bundles lifting from the staghorns');
 cloud.visible=false;cloud.frustumCulled=false;
 let dial=null;
 function set(seconds){
   tide.value=seconds>=0&&seconds<span?seconds:-1;
   cloud.visible=tide.value>=0;
 }
 function update(sky,dt,instant,free){
   const cue=(sky.minutes-when)*60;
   if(w.endless&&sky.mode==='film'){
     // Start from a fixed tide phase, including after a change of subject.
     dial=null;set(w.U.time.value%443-187);
   }else if(!free||sky.mode==='manual'||sky.mode==='film'){
     dial=null;set(-1);
   }else if(sky.mode==='local'){
     // Explicit time window: joining late or resuming a suspended tab picks
     // up that evening's one tide, without replaying missed releases.
     dial=null;set(cue);
   }else{
     if(instant||dial!==sky.minutes)set(cue);
     else if(tide.value>=0)set(tide.value+dt);
     dial=sky.minutes;
   }
 }
 function view(aspect){
   return cameraPose([.282,.632,1.305],[-1.192,.619,-.073],clamp(54/aspect,45,84),1.918,.139);
 }
 return {cloud,colonies,set,update,view,drift,recall(age,sky){dial=sky?.minutes??null;set(age)},get count(){return g.instanceCount},get age(){return tide.value}};
}
