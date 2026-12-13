// Small ejections ride the displaced surface in world space. Droplets
// briefly narrow into threads. The free part of the flight is parabolic
// relative to the moving water. A smaller satellite follows the main drop.
import * as T from 'three';
import {v,unit,rng,up,TAU,clamp,smooth,gate} from './base.js';
import {common} from './light.js';
import {environment} from './water.js';
import {altitude} from './surface.js';

const vertex=common+`
 attribute vec3 tension;
 varying vec3 P,N,centre;
 void main(){
   float damp=tension.z;
   vec3 p=position;
   vec3 n=normal;
   float h=smoothstep(.0,1.,-p.y);
   float narrow=1.-.614*h*tension.x;
   float derivative=6.*max(.0,-p.y)*(1.+p.y);
   float slope=.614*derivative*tension.x;
   float lengthen=1.+1.41*h*derivative*tension.x;
   n=vec3(n.x/narrow,(n.y-dot(n.xz,p.xz)*slope/narrow)/lengthen,n.z/narrow);
   p.xz*=narrow;
   p.y-=.705*h*h*tension.x;
   // Residual vibration in the cap dies away during free flight.
   float oval=cos(p.z*3.8+tension.y+time*7.1)*.046*damp;
   p.x*=1.+oval;
   p.y*=1.-oval*.67;
   n.x*=1.-oval;
   n.y*=1.+oval*.67;
   mat4 m=modelMatrix*instanceMatrix;
   mat3 basis=mat3(m);
   vec3 size=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
   P=(m*vec4(p,1.)).xyz;
   centre=m[3].xyz;
   N=normalize(basis*(n/max(size,vec3(.00000001))));
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const fragment=common+environment+`
 varying vec3 P,N,centre;
 vec3 surround(vec3 d){
   vec3 sky=fetchRoom(P,d);
   vec2 h=ball(centre,d);
   float water=smoothstep(.0,1.77,h.y)*step(.01,h.x);
   vec3 q=centre+max(.001,h.x-h.y)*d;
   vec3 through=textureCube(garden,normalize(q+4.69*d)).rgb;
   vec3 salt=(through+.16*vec3(.113,.417,.54))*(.137+.817*day);
   return mix(sky,salt,water);
 }
 void main(){
    vec3 n=normalize(N),v=normalize(cameraPosition-P);
    float ci=sat(dot(n,v)),eta=1./waterIndex;
    float ct=sqrt(max(.0,1.-eta*eta*(1.-ci*ci)));
    float F=fresnel(ci,ct,eta);
    vec3 incoming=refract(-v,n,eta);
    vec3 other=-normalize(n+2.*ct*incoming);
    vec3 ray=refract(incoming,other,waterIndex);
    vec3 r=reflect(-v,n);
    vec3 transmitted=surround(normalize(ray+vec3(.00001)));
    vec3 gloss=surround(r);
    vec3 c=mix(transmitted,gloss,F);
    float lens=pow(sat(dot(r,sun)),92.)*3.17+pow(sat(dot(r,normalize(vec3(-.021,1.,.161)))),31.)*.59;
    float ripple=peak((ci-.287)*24.6)*.47+peak((ci-.804)*36.)*.18;
    c+=vec3(.045,.241,.306)*sq(1.-ci)*day;
    c+=vec3(.942,1.057,1.184)*(ripple*(.55+.47*n.y)+lens)*(.66*day+.051*moon);
    c+=vec3(.023,.056,.067)*(.52+.48*n.y)*(.1+.9*day);
    if(uMono>.5)c=vec3(lum(c));
    gl_FragColor=vec4(c,distance(cameraPosition,P));
 }
`;
// Unit direction, first event, interval, duration, size and throw. These
// are attached to the water, independent of the observer or their view.
const sites=[
 [-.873,.181,.453,12.31,22.82,5.391,.087,.463],
 [.94,.273,.167,15.34,20.27,5.381,.104,.622],
 [-.402,.82,.451,17.68,24.48,4.87,.067,.441],
 [-.848,-.47,.333,20.026,19.711,4.96,.093,.528],
 [.589,.757,.285,22.497,18.361,5.404,.082,.473],
 [.911,-.323,.179,26.38,21.62,5.497,.083,.595],
 [-.711,.566,.395,28.132,23.813,5.74,.099,.572],
 [-.434,.124,.896,39.22,17.44,5.09,.082,.457],
 [.203,.73,-.67,4.27,17.73,5.391,.091,.474],
 [.704,-.230,-.63,8.,20.71,4.62,.088,.465],
 [-.863,-.213,-.49,1.446,17.5,4.862,.101,.594],
 [.061,-.673,-.727,9.118,16.31,4.42,.073,.481],
 [.768,.453,-.461,12.63,18.76,5.173,.083,.531],
 [-.563,.308,-.769,4.16,16.7,4.616,.082,.492]
].map(([x,y,z,start,cycle,length,r,h],i)=>{
 const n=v(x,y,z).normalize(),a=v().crossVectors(up,n).normalize(),b=v().crossVectors(n,a);
 return {n,a,b,start,cycle,length,r,h,i};
});
const random=rng(766111);
const family=Array.from({length:sites.length+8},()=>Array.from({length:7},(_,j)=>({
 scale:j===0?1:j===1?random(.433,.622):j===2?random(.235,.397):random(.127,.282),
 az:random(0,TAU),speed:j===0?1.:random(.364,1.33),delay:j===0?0.:random(-.113,.136),
 scatter:j===0?.031:random(.046,.31),phase:random(0,TAU)
})));

export function beads(U,air){
 const glass=new T.ShaderMaterial({uniforms:U,vertexShader:vertex,fragmentShader:fragment});
 const shape=new T.SphereGeometry(1,24,18);
 const data=new T.InstancedBufferAttribute(new Float32Array(56*3),3);
 shape.setAttribute('tension',data);
 const drops=new T.InstancedMesh(shape,glass,56);
 drops.name='Beads of suspended water';drops.frustumCulled=false;
 drops.visible=false;air.add(drops);
 const fountain=Array.from({length:8},()=>new T.Vector4());
 const wake=Array.from({length:8},()=>new T.Vector2());
 U.fountain=unit(fountain);U.wake=unit(wake);U.releasing=unit(0);
 const node=new T.Object3D(),anchor=v(),out=v();
 const active=[];
 function update(){
   const t=U.time.value;
   let n=0,count=0;
   const visible=1.-smooth(.0,.697,U.reveal.value);
   active.length=0;
   function add(o,age){
     if(active.length>=8||age<0||age>=1.)return;
     const sweep=(age-.473)*.073;
     const axis=o.n.clone().addScaledVector(o.a,sweep*Math.sin(1.86*o.i)).addScaledVector(o.b,sweep*.63).normalize();
     const phase=age<.48?age-.094:age-.714;
     const strength=o.r/.089;
     const jet=Math.exp(-(((age-.158)*14.4)**2))+.78*Math.exp(-(((age-.8)*15.9)**2));
     const shell=gate(phase,-.052,.037,.103,.321);
     const head=.263*strength*jet;
     fountain[n].set(axis.x,axis.y,axis.z,head);
     wake[n].set(phase*3.62,.038*shell*strength*(age<.48?.84:1.));
     active.push({o,axis,age,jet});
     n++;
   }
   // Strong strokes can release a little spray from the point of contact.
   for(let j=0;j<U.pulseCount.value;j++){
      const impulse=U.impulses.value[j],p=U.pulses.value[j];
      const dt=U.pulseTime.value-p.w;
      if(impulse<.128||dt<0||dt>2.681||p.y<-.896)continue;
      const q=v(p.x,p.y,p.z);
      const a=v().crossVectors(q,Math.abs(q.y)<.91?up:v(1,0,0)).normalize();
      add({i:sites.length+(Math.abs(Math.round(p.x*311+p.z*519))%8),n:q,a,b:v().crossVectors(a,q),
        h:.81*impulse,r:.227*impulse},dt/2.681);
   }
   for(const o of sites)add(o,((t-o.start)%o.cycle+o.cycle)%o.cycle/o.length);
   U.releasing.value=n;
   if(visible>.001)for(const {o,axis,age,jet} of active){
     anchor.copy(axis).multiplyScalar(6.+altitude(U,axis));
     for(const part of family[o.i]){
       const {scale,az,speed,delay,scatter,phase}=part;
       const life=(age-.119-delay)/(.678*clamp(speed*.57+.49,.61,1.13));
       if(life<-.084||life>1.071)continue;
       const s=clamp(life,0,1),flight=4.*s*(1.-s);
       const amount=gate(life,-.084,.053,.933,1.071)*visible;
       if(amount<.013)continue;
       const span=1.17*scatter*flight;
       out.copy(axis).addScaledVector(o.a,span*.57*Math.sin(az)).addScaledVector(o.b,span*.64*Math.cos(az)).normalize();
       const radius=o.r*1.327*scale*amount;
       const away=flight*o.h*1.167*speed-.51*radius-.066*jet;
       const narrow=gate(life,-.043,.097,.891,1.01)*(1.-smooth(.21,.57,flight));
       const vibration=Math.sin(8.6*t+phase)*(.063+.123*jet);
       const stretch=1.+narrow*.71+vibration;
       node.position.copy(anchor).addScaledVector(axis,away)
        .addScaledVector(o.a,span*Math.sin(az)).addScaledVector(o.b,span*Math.cos(az));
       node.quaternion.setFromUnitVectors(up,out);
       node.scale.set(radius/Math.sqrt(stretch),radius*stretch,radius/Math.sqrt(stretch));
       node.updateMatrix();drops.setMatrixAt(count,node.matrix);
       data.setXYZ(count,narrow,phase,.32+jet);
       count++;
     }
   }
   drops.count=count;drops.visible=count>0;
   data.needsUpdate=drops.instanceMatrix.needsUpdate=true;
 }
 return update;
}
