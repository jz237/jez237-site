// Small ejections ride the displaced surface in world space. Droplets
// briefly narrow into threads. The free part of the flight is parabolic
// relative to the moving water. Six smaller beads trail each main drop.
import * as T from 'three';
import {v,unit,rng,up,TAU,clamp,smooth,gate,blendAlpha} from './base.js';
import {nearPasses} from './spray.js';
import {sites} from './crests.js';
import {common} from './light.js';
import {environment} from './water.js';
import {capillary,projectedDrop} from './capillary.js';
import {altitude,surfaceField,maxJets,readBoundary,equilibrium} from './surface.js';

const vertex=common+surfaceField+projectedDrop+`
 attribute vec3 tension;
 varying vec3 P,N,centre,datum;
 varying mat3 core;
 varying float roundness;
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
   core=mat3(basis[0]/size.x,basis[1]/size.y,basis[2]/size.z);
   roundness=1.-smoothstep(.16,.659,tension.x);
   P=(m*vec4(p,1.)).xyz;
   centre=m[3].xyz;
   vec3 ray=normalize(P);
   vec4 field=tideAt(ray);
   height=length(P)-(R+field.w);
   datum=waterNormal(ray,field);
   flank=smoothstep(.0,.026,height);
   N=normalize(basis*(n/max(size,vec3(.00000001))));
   gl_Position=dropPosition(P,N,flank);
 }
`;
const fragment=common+environment+readBoundary+`
 varying vec3 P,N,centre,datum;
 varying mat3 core;
 varying float roundness;
 varying float height,flank;
 uniform vec2 eyeSize;
 uniform sampler2D entryMap,frame;
 // Transform a path into the unit ball. Its second intersection
 // gives the exit point on a rotating, changing ellipsoid. The
 // reciprocal transform takes a local normal back to world space.
 vec3 exitSide(inout vec3 from,vec3 dir){
   vec3 path=dir*core;
   float delta=-2.*dot(from,path)/max(1.e-9,dot(path,path));
   from+=path*delta;
   from=dot(from,from)<1.e-10?normalize(path):normalize(from);
   return -normalize(core*from);
 }
 vec3 salt(vec3 q,vec3 d){
   vec3 through=textureCube(garden,normalize(q+4.69*d)).rgb;
   return (through+.16*vec3(.113,.417,.54))*(.137+.817*day);
 }
 vec3 surround(vec3 d){
   vec3 sky=fetchRoom(P,d);
   // Translate the reference sphere onto the local swell before
   // testing whether a transmitted path meets the parent water.
   vec3 reference=centre+(height+R-length(P))*normalize(P);
   vec2 h=ball(reference,d);
   float water=smoothstep(.0,1.6,h.y)*smoothstep(-.17,.36,h.x);
   vec3 q=centre+max(.001,h.x-h.y)*d;
   return mix(sky,salt(q,d),water);
 }
 void main(){
    // For a rounded edge the cosine squared is approximately
    // linear in distance from the silhouette. Differentiate it
    // before any discard so all lanes of the quad participate.
    vec3 v=normalize(cameraPosition-P);
    vec3 apex=normalize(N);
    float facing2=sq(dot(apex,v));
    float dist=facing2/max(.000001,fwidth(facing2));
    if(height<-.0011)discard;
    vec2 uv=gl_FragCoord.xy/eyeSize;
    vec4 body=texture2D(frame,uv);
    vec4 plane=texture2D(entryMap,uv);waterFootprint(plane);
    float depth=distance(P,cameraPosition);
    float nearT=dot(cameraPosition,v)+(.52-plane.a)/.066;
    if(depth>body.a+.0003||plane.a>.021&&depth>nearT+.0073)discard;
    vec3 water=normalize(datum);
    vec3 n=normalize(mix(water,apex,smoothstep(.04,.98,flank)*.932+.068));
    float fold=.281*smoothstep(.0,.937,flank);
    n=normalize(n+fold*swell(P*4.71)-.024*apex*dot(apex,water));
    float ci=sat(dot(n,v)),eta=1./waterIndex;
    float ct=sqrt(max(.0,1.-eta*eta*(1.-ci*ci)));
    float F=fresnel(ci,ct,eta);
    vec3 incoming=refract(-v,n,eta);
    vec3 sample0=(P-centre)*core;
    sample0*=inversesqrt(max(1.e-12,dot(sample0,sample0)));
    // A ray can reach the water in the bridge before it encounters
    // a second air interface. Retain its underwater direction there.
    vec3 chord=incoming*core;
    float path=max(.0,-2.*dot(chord,sample0)/max(.0000001,dot(chord,chord)));
    float joined=(1.-roundness)*smoothstep(-.23,.34,-height/max(.001,path)-dot(incoming,water));
    vec3 side=exitSide(sample0,incoming);
    vec3 other=-normalize(n+2.*ct*incoming);
    float part=roundness*smoothstep(.27,.917,flank);
    other=normalize(mix(other,side,part));
    float ci2=sat(-dot(incoming,other));
    float ct2=sqrt(max(.0,1.-waterIndex*waterIndex*(1.-ci2*ci2)));
    float bounce=fresnel(ci2,ct2,waterIndex);
    vec3 ray=refract(incoming,other,waterIndex);
    vec3 r=reflect(-v,n);
    vec3 transmitted=surround(normalize(ray+vec3(.00001)));
    vec3 gloss=surround(r);
    // A little of the light makes a second internal bounce. The image
    // of the high window folds over the edge as a narrow, moving line.
    vec3 reflection=reflect(incoming,other);
    vec3 hit=-other+2.*ct*reflection;
    vec3 face=exitSide(sample0,reflection);
    vec3 back=normalize(mix(-normalize(hit),face,part));
    vec3 second=refract(reflection,back,waterIndex);
    // Beyond the critical angle a second total internal reflection
    // still carries a dim image of the room.
    float tir=1.-step(.001,dot(second,second));
    vec3 ghost=surround(normalize(second+.00001+tir*reflect(reflection,back)));
    float amount=bounce*(1.-F);
    vec3 wet=mix(transmitted,ghost*(1.-.227*tir),bounce);
    if(joined>.001)wet=mix(wet,.822*salt(P,incoming),.735*joined);
    vec3 c=mix(wet,gloss,F);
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
    float cover=smoothstep(-.121,1.252,dist);
    weight*=mix(1.,cover,smoothstep(.34,.964,flank)*(1.-smoothstep(.092,.311,facing2)));
    if(uMono>.5)c=vec3(lum(c));
    gl_FragColor=vec4(c,weight);
 }
`;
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
     uniforms:U,vertexShader:material.vertexShader,fragmentShader:readBoundary+`
      uniform vec2 eyeSize;
      uniform sampler2D entryMap,frame;
      varying vec3 P;
      varying float height,flank;
      void main(){
        if(height<-.0011)discard;
        float d=distance(P,cameraPosition);
        vec2 uv=gl_FragCoord.xy/eyeSize;
        vec4 plane=texture2D(entryMap,uv);waterFootprint(plane);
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
 const node=new T.Object3D(),anchor=v(),out=v(),side=v(),diff=v();
 const active=[],peers=nearPasses(drops),balance=equilibrium(U);
 function update(){
   const t=U.time.value;
   let n=0,count=0;
   flow.clear();peers.clear();
   const touched=U.ejections?.value.length>0;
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
     const backwash=.053*Math.exp(-(((age-.865)*28.21)**2));
     const head=strength*(.263*jet+backwash);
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
   // Active jets always have nonnegative lift. Store the end marker
   // in the first unused slot, including the frame the last jet subsides.
   if(n<maxJets)fountain[n].w=-1;
   U.releasing.value=n;
   balance();
   if(visible>.001)for(const {o,axis,age,jet,variation} of active){
     anchor.copy(axis).multiplyScalar(6.+altitude(U,axis));
     const primary=flow.add(o,anchor,axis,age,jet,visible,t);
     if(touched&&primary&&primary.loose>.02)peers.mark(o,primary.centre,primary.radius*1.02);
     for(let i=1;i<family[o.i].length;i++){
       const part=family[o.i][i];
       const {scale,speed,delay,scatter,phase}=part;
       // Five oblique trajectories in distinct sectors. The sixth
       // bead comes from the recoil after the parent has returned.
       const recoil=i===6;
       const life=recoil?(age-.845)/.136:
         (age-.167-.027*i-delay*.266)/(.493*clamp(speed*.369+.649,.706,1.084));
       if(life<-.084||life>1.071)continue;
       const s=clamp(life,0,1),flight=4.*s*(1.-s);
       const amount=gate(life,-.084,.053,.933,1.071)*visible;
       if(amount<.013)continue;
       const az=family[o.i][0].az+.273*Math.sin(part.az)+i*TAU*.4+1.963*variation+.213*(s-.5);
       side.copy(o.a).multiplyScalar(Math.sin(az)).addScaledVector(o.b,Math.cos(az));
       side.addScaledVector(axis,-side.dot(axis)).normalize();
       const radius=o.r*1.069*scale*amount*(1.+.26*variation*Math.sin(phase));
       const away=flight*o.h*(recoil?.142+.054*speed:.78*speed)-.853*radius-.046*jet;
       const narrow=gate(life,-.043,.097,.891,1.01)*(1.-smooth(.21,.57,flight));
       const vibration=Math.sin(8.6*t+phase)*(.063+.123*jet);
       const stretch=1.+narrow*.71+vibration;
       const fan=(1.-(1.-flight)**3)*o.r;
       let span=recoil?scatter*.27*flight:fan*1.714+flight*o.r*(.221+scatter*6.473);
       // The satellites clear the long axis of the oscillating cap.
       // Increase transverse throw smoothly near a close pass, leaving
       // the point of contact and both endpoints on the moving water.
       node.position.copy(anchor).addScaledVector(axis,away);
       if(primary&&primary.loose>0&&!recoil){
         diff.subVectors(node.position,primary.centre);
         const lateral=diff.dot(side);
         const extent=1.079*primary.radius+radius*Math.max(stretch,1./Math.sqrt(stretch))+.003;
         const x=1.-(diff.lengthSq()-lateral*lateral)/(extent*extent);
         const reach=Math.sqrt(.5*(x+Math.sqrt(x*x+.047)))*extent-lateral;
         const lift=reach-span;
         span+=.5*(lift+Math.sqrt(lift*lift+.00022))*primary.loose*gate(life,.0,.092,.921,1.);
       }
       node.position.addScaledVector(side,span);
       out.copy(axis).addScaledVector(side,span*.87).normalize();
       node.quaternion.setFromUnitVectors(up,out);
       node.scale.set(radius/Math.sqrt(stretch),radius*stretch,radius/Math.sqrt(stretch));
       node.updateMatrix();drops.setMatrixAt(count,node.matrix);
       data.setXYZ(count,narrow,phase,.32+jet);
       if(touched)peers.mark(o,node.position,Math.max(node.scale.x,node.scale.y)*(1.064+.705*narrow),
         count,gate(life,.0,.115,.899,1.));
       count++;
     }
   }
   if(touched)peers.avoid();
   flow.finish();
   drops.count=count;drops.visible=count>0;
   data.needsUpdate=drops.instanceMatrix.needsUpdate=true;
   for(const {paths,source} of optical){
     paths.visible=source.visible;paths.count=source.count;
   }
 }
 return Object.assign(update,{flow,drops});
}
