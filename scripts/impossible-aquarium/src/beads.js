// Small ejections ride the displaced surface in world space. Droplets
// briefly narrow into threads. The free part of the flight is parabolic
// relative to the moving water. Six smaller beads trail each main drop.
import * as T from 'three';
import {v,unit,rng,up,TAU,clamp,smooth,gate,blendAlpha} from './base.js';
import {common} from './light.js';
import {environment} from './water.js';
import {capillary} from './capillary.js';
import {altitude,surfaceField,maxJets} from './surface.js';

const vertex=common+surfaceField+`
 attribute vec3 tension;
 varying vec3 P,N,centre,datum;
 varying float height,flank;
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
   vec3 ray=normalize(P);
   vec4 field=tideAt(ray);
   height=length(P)-(R+field.w);
   datum=waterNormal(ray,field);
   flank=smoothstep(.0,.026,height);
   N=normalize(basis*(n/max(size,vec3(.00000001))));
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const fragment=common+environment+`
 varying vec3 P,N,centre,datum;
 varying float height,flank;
 uniform vec2 eyeSize;
 uniform sampler2D entryMap,frame;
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
    if(height<-.0011)discard;
    vec2 uv=gl_FragCoord.xy/eyeSize;
    vec4 body=texture2D(frame,uv);
    vec4 plane=texture2D(entryMap,uv);
    vec3 v=normalize(cameraPosition-P);
    float depth=distance(P,cameraPosition);
    float nearT=dot(cameraPosition,v)+(.52-plane.a)/.066;
    if(depth>body.a+.0003||plane.a>.021&&depth>nearT+.0073)discard;
    vec3 apex=normalize(N);
    vec3 water=normalize(datum);
    vec3 n=normalize(mix(water,apex,smoothstep(.04,.98,flank)*.932+.068));
    float fold=.281*smoothstep(.0,.937,flank);
    n=normalize(n+fold*swell(P*4.71)-.024*apex*dot(apex,water));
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
    // A little of the light makes a second internal bounce. The image
    // of the high window folds over the edge as a narrow, moving line.
    vec3 reflection=reflect(incoming,other);
    vec3 hit=-other+2.*ct*reflection;
    vec3 second=refract(reflection,-normalize(hit),waterIndex);
    float amount=F*(1.-F)*(1.-F);
    vec3 ghost=surround(normalize(second+vec3(.00001)));
    c=mix(c,ghost,amount*.91);
    vec3 sky=normalize(vec3(-.429,.867,-.224));
    float rim=pow(sat(dot(second,sky)),34.);
    c+=amount*rim*vec3(1.57,1.741,1.93)*day;
    float lens=pow(sat(dot(r,sun)),92.)*3.17+pow(sat(dot(r,normalize(vec3(-.021,1.,.161)))),31.)*.59;
    float theta=dot(r,vec3(.41,.863,-.496));
    float flash=peak((ci-.236-.086*theta)*22.6)*(.39+.234*theta);
    float glancing=smoothstep(.008,.94,abs(n.y));
    float wisp=flash*glancing;
    c+=vec3(.027,.177,.208)*sq(1.-ci)*day;
    c+=vec3(.942,1.057,1.184)*(wisp*(.55+.47*n.y)+lens)*(.81*day+.051*moon);
    c+=vec3(.029,.05,.062)*(.47+.51*n.y)*(.1+.9*day);
    // Blend into the parent as a single wet surface. The colour of the
    // first film of water is already present in the unwarped world pass.
    float facing=sat(dot(water,v));
    vec3 energy=fetchRoom(P,reflect(-v,water));
    float F0=fresnel(facing,sqrt(max(0.,1.-eta*eta*(1.-facing*facing))),eta);
    vec3 base=mix(body.rgb,energy,F0)+vec3(.017,.096,.137)*(.417+.63*day);
    c=mix(base,c,.36+.64*smoothstep(.0,.71,flank));
    float joining=smoothstep(.0,.963,flank);
    float weight=max(joining,plane.a<.021?.998:.0);
    if(uMono>.5)c=vec3(lum(c));
    gl_FragColor=vec4(c,weight);
 }
`;
// Unit direction, first event, interval, duration, size and throw. These
// are attached to the water, independent of the observer or their view.
export const shoulder={direction:[.94,.273,.167],start:15.34,cycle:20.27,duration:5.381};
const sites=[
 [-.873,.181,.453,12.31,22.82,5.391,.087,.463],
 [...shoulder.direction,shoulder.start,shoulder.cycle,shoulder.duration,.104,.622],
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
 [-.563,.308,-.769,4.16,16.7,4.616,.082,.492],
 // A smaller crest reaches the flank a little below the main one.
 [.951,.213,.194,25.24,shoulder.cycle,3.65,.054,.363]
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
 const fluid=new T.ShaderMaterial({uniforms:U,vertexShader:vertex,fragmentShader:fragment});
 const shape=new T.SphereGeometry(1,U.low.value?20:32,U.low.value?16:24);
 const flow=capillary(U,air,fragment);
 const data=new T.InstancedBufferAttribute(new Float32Array(maxJets*6*3),3);
 shape.setAttribute('tension',data);
 const drops=new T.InstancedMesh(shape,fluid,maxJets*6);
 drops.name='Beads of suspended water';drops.frustumCulled=false;
 drops.visible=false;air.add(drops);
 const optical=[flow.mesh,drops].map(source=>{
   const {material}=source;
   Object.assign(material,blendAlpha(),{depthWrite:true});
   const focus=new T.ShaderMaterial({
     uniforms:U,vertexShader:material.vertexShader,fragmentShader:`
      uniform vec2 eyeSize;
      uniform sampler2D entryMap,frame;
      varying vec3 P;
      varying float height,flank;
      void main(){
        if(height<-.0011)discard;
        float d=distance(P,cameraPosition);
        vec2 uv=gl_FragCoord.xy/eyeSize;
        vec4 plane=texture2D(entryMap,uv);
        vec3 v=normalize(cameraPosition-P);
        float nearT=dot(cameraPosition,v)+(.52-plane.a)/.066;
        if(plane.a>.021&&(d>nearT+.0073||flank<.43)||d>texture2D(frame,uv).a+.0003)discard;
        gl_FragColor=vec4(.0,.0,.0,d);
      }`,
     transparent:true,depthWrite:false,blending:T.CustomBlending,
     blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor
   });
   const paths=new T.InstancedMesh(source.geometry,focus,source.instanceMatrix.count);
   paths.instanceMatrix=source.instanceMatrix;paths.name='Drop focus';
   paths.frustumCulled=false;paths.renderOrder=2;air.add(paths);
   return {source,paths};
 });
 const fountain=Array.from({length:maxJets},()=>new T.Vector4());
 const wake=Array.from({length:maxJets},()=>new T.Vector2());
 U.fountain=unit(fountain);U.wake=unit(wake);U.releasing=unit(0);
 const node=new T.Object3D(),anchor=v(),out=v();
 const active=[];
 function update(){
   const t=U.time.value;
   let n=0,count=0;
   flow.clear();
   const visible=1.-smooth(.0,.697,U.reveal.value);
   active.length=0;
   function add(o,age,variation=0){
     if(active.length>=maxJets||age<0||age>=1.)return;
     const sweep=(age-.473)*.073+.021*variation;
     const axis=o.n.clone().addScaledVector(o.a,sweep*Math.sin(1.86*o.i)).addScaledVector(o.b,sweep*.63).normalize();
     const phase=age<.48?age-.094:age-.714;
     const strength=o.r/.089;
     const jet=Math.exp(-(((age-.158)*14.4)**2))+.78*Math.exp(-(((age-.8)*15.9)**2));
     const shell=gate(phase,-.052,.037,.103,.321);
     const head=.263*strength*jet;
     fountain[n].set(axis.x,axis.y,axis.z,head);
     wake[n].set(phase*3.62,.038*shell*strength*(age<.48?.84:1.));
     active.push({o,axis,age,jet,variation});
     n++;
   }
   // Strong strokes can release a little spray from the point of contact.
   for(const {point:q,strength,t} of U.ejections?.value||[]){
     const dt=U.pulseTime.value-t;
     if(dt<0||dt>=2.681)continue;
     const a=v().crossVectors(q,Math.abs(q.y)<.91?up:v(1,0,0)).normalize();
     add({i:sites.length+(Math.abs(Math.round(q.x*311+q.z*519))%8),n:q,a,b:v().crossVectors(a,q),
       h:.893*strength,r:.216*strength},dt/2.681);
   }
   // A slightly different amount of water breaks away each time.
   // Change the path only during the quiet interval between crests.
   for(const o of sites){
     const lap=Math.floor((t-o.start)/o.cycle);
     const age=(t-o.start-o.cycle*lap)/o.length;
     if(age<0||age>=1.)continue;
     const variation=.617*Math.sin(lap*2.517+.846*o.i-.846)+.38*Math.sin(lap*1.74);
     const r=o.r*(1.+.169*variation);
     const h=o.h*(1.+.127*variation+.062*Math.sin(2.91*lap+.538*o.i));
     add({...o,r,h},age,variation);
   }
   U.releasing.value=n;
   if(visible>.001)for(const {o,axis,age,jet,variation} of active){
     anchor.copy(axis).multiplyScalar(6.+altitude(U,axis));
     flow.add(o,anchor,axis,age,jet,visible,t);
     for(let i=1;i<family[o.i].length;i++){
       const part=family[o.i][i];
       const {scale,speed,delay,scatter,phase}=part;
       const az=part.az+1.963*variation;
       const life=(age-.207-.024*i-delay*.416)/(.517*clamp(speed*.43+.584,.67,1.16));
       if(life<-.084||life>1.071)continue;
       const s=clamp(life,0,1),flight=4.*s*(1.-s);
       const amount=gate(life,-.084,.053,.933,1.071)*visible;
       if(amount<.013)continue;
       const span=1.348*scatter*flight;
       const drag=.091*flight*(life-.238);
       out.copy(axis).addScaledVector(o.a,span*.57*Math.sin(az)).addScaledVector(o.b,span*.64*Math.cos(az)).normalize();
       const radius=o.r*1.069*scale*amount*(1.+.317*variation*Math.sin(phase));
       const away=flight*o.h*.927*speed-.803*radius-.046*jet;
       const narrow=gate(life,-.043,.097,.891,1.01)*(1.-smooth(.21,.57,flight));
       const vibration=Math.sin(8.6*t+phase)*(.063+.123*jet);
       const stretch=1.+narrow*.71+vibration;
       node.position.copy(anchor).addScaledVector(axis,away)
        .addScaledVector(o.a,span*Math.sin(az)+drag).addScaledVector(o.b,span*Math.cos(az)-drag*.49);
       node.quaternion.setFromUnitVectors(up,out);
       node.scale.set(radius/Math.sqrt(stretch),radius*stretch,radius/Math.sqrt(stretch));
       node.updateMatrix();drops.setMatrixAt(count,node.matrix);
       data.setXYZ(count,narrow,phase,.32+jet);
       count++;
     }
   }
   flow.finish();
   drops.count=count;drops.visible=count>0;
   data.needsUpdate=drops.instanceMatrix.needsUpdate=true;
   for(const {paths,source} of optical){
     paths.visible=source.visible;paths.count=source.count;
   }
 }
 return Object.assign(update,{flow,drops});
}
