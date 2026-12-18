import * as T from 'three';
import {surfaceField} from './surface.js';
import {v,up,TAU,PI,rng,smooth,gate,additive,clamp,unit,mix,key,forward} from './base.js';
import {common,lens} from './light.js';
import {silverTrack,copperTrack,tangVisit,tailFlick} from './life.js';

// The organism and its little blue cloud have separate falloffs. None of these
// points is a 2D overlay. Occlusion is tested against the same HDR depth buffer.
const sparkFragment=`
 varying vec3 fire;
 varying float power,weight;
 void main(){
   vec2 d=(gl_PointCoord-.5)*2.;
   float h=dot(d,d);
   if(h>1.)discard;
   float core=exp(-h*mix(15.,61.,weight));
   float halo=exp(-h*3.3)*.27*(1.-h);
   gl_FragColor=vec4((fire*(core+halo)+vec3(.33,.56,.48)*core*core*weight)*power,1.);
 }`;
function dots(w,n,attributes,source,extra={},order=10){
 const g=new T.BufferGeometry();
 const data={};
 for(const [k,m] of Object.entries(attributes)){
   const a=data[k]=new T.BufferAttribute(new Float32Array(n*m),m);
   g.setAttribute(k,a);
 }
 const uniforms={...w.U,...extra};
 const m=new T.ShaderMaterial(additive({uniforms,vertexShader:common+lens+surfaceField+`
   uniform vec2 eyeSize;
   varying vec3 fire;
   varying float power,weight;
 `+source,fragmentShader:sparkFragment}));
 const mesh=new T.Points(g,m);
 mesh.renderOrder=order;mesh.frustumCulled=false;
 w.mist.add(mesh);return {data,uniforms,mesh,g};
}

// Fixed samples of the water boundary. About half follow broad helices bent by
// a common current. Individual organisms respond with a different delay.
function sky(w){
 const N=w.mobile?19300:43100,R=rng(63421);
 const {mesh,data}=dots(w,N,{position:3,traits:4},`
   attribute vec4 traits;
   void main(){
     float seed=traits.x,trail=traits.y,t=film;
     vec3 p=position;
     vec3 n=normalize(p);
     float a=atan(n.z,n.x);
     float r=acos(clamp(n.y,-1.,1.));
     float pulse=sin(a*2.+time*.43-r*3.87+.82*sin(a*4.+time*.24));
     float angle=time*(.008+.009*trail)+.044*sin(.61*time+r*3.+n.z);
     mat2 rot=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
     p.xz=rot*p.xz;
     p+=.12*current(p,time,surge);
     vec3 sea=normalize(p);
     p=sea*(5.917-.116*traits.w+tideAt(sea).w);
     float front=smoothstep(500.,526.,t);
     float delay=5.3*r+1.89*pulse+seed;
     float light=smoothstep(498.3+delay,511.+delay,t)*(1.-smoothstep(536.+seed*4.,553.+seed*4.,t));
     float crest=peak((t-504.8-delay)*.397);
     float tidal=peak((t-521.-r)*.35);
     float twinkle=.71+.29*sin(time*(1.74+seed*4.)+traits.w*441.);
     float density=traits.z;
     vec3 cool=mix(vec3(.013,.26,1.09),vec3(.063,1.41,1.63),traits.w);
     cool=mix(cool,vec3(.84,.85,.48),smoothstep(.961,1.,seed));
     fire=cool;
     power=(.079+.814*density*density)*(light+.86*crest+.67*tidal)*twinkle*(.44+.68*trail);
     power*=1.-day;
     weight=traits.z;
     float d=max(.11,distance(p,cameraPosition));
     gl_Position=projectWet(p);
     float size=eyeSize.y*projectionMatrix[1].y*(.007+.048*density+.018*crest)/d;
     gl_PointSize=clamp(size+1.,1.,28.);
     power*=smoothstep(.06,.68,d);
   }`);
 for(let i=0;i<N;i++){
   let braid=R()<.67,trail=.0,alpha=R(0,TAU),phi=Math.acos(R(-1,1));
   if(braid){
     let q=R()**.83;
     phi=.082+q*2.22;
     const width=R()**1.84;
     alpha=phi*4.85+.56*Math.sin(4.91*phi)+R(-1,1)*width*1.19+(i%3)*TAU/3;
     phi+=.101*Math.cos(alpha*2.61+phi*3.26)+.038*Math.sin(14.4*phi+width)+R(-.075,.075);
     trail=1.-width*.85;
   }
   data.position.setXYZ(i,5.86*Math.sin(phi)*Math.cos(alpha),5.86*Math.cos(phi),5.86*Math.sin(phi)*Math.sin(alpha));
   data.traits.setXYZW(i,R(),trail,Math.pow(R(),1.87),R());
 }
 return mesh;
}
const splineTrack=rows=>{
 let pts=[];
 for(let t=rows[0][0];t<rows.at(-1)[0];t+=.424)pts.push({p:v(...key(t,rows)),begin:t===rows[0][0]});
 return pts;
};
function strokes(w){
 const N=w.mobile?4700:9970;
 const {data,g,mesh,uniforms}=dots(w,N,{position:3,seed:4,ink:4},`
   attribute vec4 ink,seed;
   uniform vec3 visitor;
   void main(){
     float along=ink.x,kind=ink.y,grain=ink.z;
     float t=film,age=t-ink.w;
     float on=smoothstep(.0,2.,age);
     float lifetime=mix(15.,26.,kind);
     float fade=1.-smoothstep(lifetime-.4,lifetime+3.,age);
     float brush=peak((age-1.36)*.97);
     vec3 p=position;
     float mood=sin(along*23.+time*.79+seed.y*4.);
     float stepper=(.57+.43*sin(along*19.+seed.w*.4+time*.566));
     float rad=grain*(.016+.075*stepper+.045*smoothstep(3.,15.,age));
     vec3 offset=vec3(cos(seed.y*74.5+time*.41),sin(seed.z*67.1+time*.48),cos(seed.x*35.2));
     vec3 drift=current(p,time,surge);
     p+=(.013+rad)*offset+(.036+.046*stepper)*drift;
     float heat=0.;
     if(kind>.7){
       // Each motile point has its own time of nearest approach to the fish.
       float fired=t-(489.74+p.x*7.21+.39*seed.y-.53);
       float kick=smoothstep(.0,.79,fired);
       float dist=length(p.yz-vec2(1.367,4.73));
       float hit=1.-smoothstep(.031,.63,dist);
       float burst=kick*hit;
       float since=max(.0,fired);
       heat=peak((fired-.44)*1.2)*hit;
       p+=burst*(.114+min(3.,sqrt(since))*.32)*(offset+drift*.81);
       p.y+=.11*burst*since*seed.z;
       fade=(1.-smoothstep(493.,504.,t))*(1.-.46*burst*smoothstep(1.,4.,age));
     }
     float dusk=(1.-smoothstep(494.,503.,t))*(1.-day);
     float d=distance(p,cameraPosition);
     float bright=.35+.65*seed.x;
     float reach=length(p);
     vec3 site=p/max(.0001,reach);
     if(reach>5.317)p=site*(min(reach,5.935)+smoothstep(5.317,5.831,reach)*tideAt(site).w);
     fire=mix(vec3(.016,.27,1.26),vec3(.11,1.716,2.14),seed.x);
     fire+=vec3(.34,.22,.11)*heat;
     if(kind>.74)fire=mix(fire,vec3(.08,.85,1.72),.31);
     power=(.28+.345*brush+heat*1.024)*on*fade*dusk*bright*(.63+.37*mood);
     power*=smoothstep(.03,.4,d);
     weight=seed.w;
     gl_Position=projectWet(p);
     float scale=eyeSize.y*projectionMatrix[1].y/max(.093,d);
     gl_PointSize=clamp(scale*(.0038+.011*seed.z+.012*heat)+1.5,1.,44.);
   }`,{visitor:unit(v())});
 let version=-1;
 const random=rng(763);
 for(let i=0;i<N;i++)data.seed.setXYZW(i,random(),random(),random(),random());
 function arrange(){
   const input=w.plankton.history;
   version=w.plankton.version;
   // Fallback comes from the hero paths. The long way up the sphere, the
   // turn at the boundary and finally the brake underneath the shelf.
   const recorded=input.length?input:[
    ...splineTrack(silverTrack.slice(4)),...splineTrack(copperTrack),...splineTrack(tangVisit.slice(2))
   ];
   const lines=[];let len=0;
   for(let i=0;i<recorded.length;i++){
     const {p,begin}=recorded[i],q=recorded[i+1];
     const b=q&&!q.begin?q.p:p;
     let d=p.distanceTo(b);len+=Math.max(.024,d);
     lines.push({a:p,b,start:len-Math.max(.024,d),end:len});
   }
   function sample(frac){
     const t=len*frac;
     let l=0,h=lines.length-1;
     while(l<h){let m=(l+h)>>1;if(lines[m].end<t)l=m+1;else h=m}
     const {a,b,start,end}=lines[l];return a.clone().lerp(b,(t-start)/(end-start));
   }
   // Illuminate the original track in its exact place. A second, slowly
   // advected copy curls across the butterflyfish's route through open water.
   const box=new T.Box3().setFromPoints(recorded.map(r=>r.p));
   const center=box.getCenter(v()),extent=box.getSize(v());
   let biggest=Math.max(.68,extent.x,extent.y,extent.z);
   const offset=sample(.5).sub(center).multiplyScalar(3.8/biggest);
   const R=rng(684);
   for(let i=0;i<N;i++){
     let kind=i/N<.31?.0:i/N<.69?.5:1.;
     let u=R(),r=sample(u),t=459+u*18;
     let spread=R()**1.9;
     if(kind>=.5){
       r.sub(center).multiplyScalar(3.8/biggest);
       if(kind===.5){
         r.x+=-.84;r.y=.93+.72*r.y+.29*Math.sin(u*8.42);
         r.z=3.609+.46*r.z;
         t=463.+u*16.;
       }else{
         r.sub(offset);let a=(u-.5)*TAU;
         r.x=.341*r.x+2.4*(u-.5);
         r.y=1.367+.416*r.y+.446*Math.sin(2.*a);
         r.z=4.73+.325*r.z-.106*r.x*r.x;
         t=472.5+u*12.71;
       }
     }
     r.clampLength(.001,5.869);
     data.position.setXYZ(i,r.x,r.y,r.z);
     data.ink.setXYZW(i,u,kind,spread,t);
   }
   data.position.needsUpdate=data.ink.needsUpdate=true;
 }
 function update(t,refresh){
   mesh.visible=t>=459&&t<504;
   if(mesh.visible&&(version===-1||refresh))arrange();
   uniforms.visitor.value.copy(w.life.copper.p);
 }
 return {mesh,update,get version(){return version}};
}

// A short line of freshly disturbed dinoflagellates appears with the first
// silverside kick. Subsequent strokes lengthen as more of the water wakes.
function trail(w){
 const R=rng(619),N=2400;
 const {data,mesh}=dots(w,N,{position:3,info:4},`
   attribute vec4 info;
   void main(){
     float u=film-info.x,a=info.y;
     float rise=smoothstep(.0,.09,u);
     float life=info.w;
     float fade=(1.-smoothstep(.05,life,u));
     float q=clamp(u,.0,life);
     vec3 p=position+vec3(sin(a*191.),cos(a*133.),cos(a*85.))*(.039+q*.144)*info.z;
     p+=q*.083*current(p,time,surge);
     float d=distance(cameraPosition,p);
     fire=mix(vec3(.016,.176,.82),vec3(.036,1.471,2.49),a);
     weight=a;
     power=.92*rise*fade*info.z*(1.-day)*smoothstep(.14,.44,d);
     gl_Position=projectWet(p);
     gl_PointSize=clamp(eyeSize.y*projectionMatrix[1].y*(.004+.018*a)/max(.08,d)+2.,1.,37.);
   }`);
 for(let i=0;i<N;i++){
   let t=i===0?441.16:i<240?R(442.796,443.636):i<896?R(445.23,447.61):R(450.67,464.69);
   const p=v(...key(t,tailFlick)),back=v(...key(t-.174,tailFlick));
   p.addScaledVector(back.sub(p).normalize(),.182);
   p.z+=Math.sin(t*8.01)*.039;
   data.position.setXYZ(i,p.x,p.y,p.z);
   data.info.setXYZW(i,t,i===0?1:R(),i===0?1:R(.13,1),i===0?1.48:R(.36,t<450?1.6:3.26));
 }
 return mesh;
}
export function remembering(w){
 const vault=sky(w),recall=strokes(w),wake=trail(w);
 const last=v(),other=v(),R=rng(91);
 let exploring=false,next=0,tx=0;
 function update(t,e,dt,instant,free){
   let night=1-w.U.day.value;
   if(instant){next=e;exploring=false;tx=t}
   vault.visible=night>.04&&t>497.8&&t<555;
   wake.visible=t>440&&t<469;
   recall.update(t,instant||tx<459&&t>=459||exploring&&!free&&recall.version!==w.plankton.version);
   tx=t;exploring=free;
   if(dt>0&&night>.21&&e>next){
     if(t>447&&t<458||t>461&&t<502||free){
       const f=t<458?w.life.silver:w.life.copper;
       w.plankton.emit(other.copy(f.p).addScaledVector(f.heading,-.47*f.size),e,6,.236*night,1.7,.046);
     }
     if(t>499&&t<537){
       const school=w.life.groups[0].swimmers;
       for(let j=0;j<46;j++){
         const f=school[Math.floor(R(0,school.length))];
         w.plankton.emit(other.copy(f.p).addScaledVector(f.heading,-.49*f.size),e,3,.38*night,1.46,.045);
       }
     }
     if(free){
       const team=w.life.all;
       for(let i=0;i<9;i++){
         const f=team[Math.floor(R(0,team.length))];
         if(!f.hidden)w.plankton.emit(other.copy(f.p).addScaledVector(f.heading,-.47*f.size),e,3,.21*night,1.32,.033);
       }
     }
     next=e+.056;
   }
 }
 return {vault,recall,wake,update};
}
