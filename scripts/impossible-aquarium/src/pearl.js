import * as T from 'three';
import {v,unit,up,PI,TAU,gate,clamp,mix,smooth,key,put,rng} from './base.js';
import {altitude} from './surface.js';
import {common,lens,marine} from './light.js';

// A bubble is air in water, the falling drop water in air. They exchange
// incident and transmitted indices, critical angle and reflected panorama.
export function pearl(w){
 const {U,air,mist}=w;
 const vs=common+lens+`
  uniform float isAir;
  varying vec3 P,N;
  void main(){
    vec3 p=position,localNormal=normal;
    if(isAir>.5){
      p+=normal*.024*sin(4.8*p.x+2.*p.y+16.*time)*cos(3.*p.z-11.*time);
    }else{
      // Surface tension pulls a neck from the upper cap while attached.
      // In free flight the neck collapses and the drop rounds out.
      float pull=1.-smoothstep(-.626,-.309,pearl)+smoothstep(2.41,3.12,pearl);
      float t=clamp(p.y,.0,1.);
      float tip=smoothstep(.0,1.,t),deriv=6.*t*(1.-t);
      float g=1.-.49*tip*pull;
      float dg=-.49*deriv*pull,dh=1.+.87*tip*deriv*pull;
      vec2 lateral=normal.xz/g;
      localNormal=normalize(vec3(lateral.x,(normal.y-dot(lateral,p.xz)*dg)/dh,lateral.y));
      p.xz*=g;
      p.y+=.435*tip*tip*pull;
    }
    P=(modelMatrix*vec4(p,1.)).xyz;
    mat3 m=mat3(modelMatrix);
    vec3 scales=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
    N=normalize(m*(localNormal/max(vec3(1.e-12),scales)));
    gl_Position=isAir>.5?projectWet(P):projectionMatrix*viewMatrix*vec4(P,1.);
  }`;
 const fs=common+marine+`
   uniform float isAir;
   uniform samplerCube room,garden;
   varying vec3 P,N;
   vec3 environment(vec3 d){
     vec3 dry=textureCube(room,d).rgb;
     vec3 wet=textureCube(garden,d).rgb;
     if(isAir>.5){
       return wet*vec3(.18+.64*day,.32+.76*day,.38+.831*day)+dry*vec3(.037,.092,.16)+vec3(.001,.018,.026);
     }
     return dry*.761+wet*vec3(.18,.55,.61)+vec3(.001,.009,.017);
   }
   void main(){
     vec3 n=normalize(N),V=normalize(cameraPosition-P);
     float c=abs(dot(V,n)),eta=isAir>.5?waterIndex:1./waterIndex;
     float rad=1.-eta*eta*(1.-c*c);
     vec3 r=reflect(-V,n);
     vec3 b=environment(r);
     float ct=sqrt(max(.0,rad));
     float x=eta*c,y=eta*ct;
     float F=.5*(sq((x-ct)/(x+ct+.00001))+sq((c-y)/(c+y+.00001)));
     F=mix(1.,F,smoothstep(.0,.018,rad));
     vec3 ray=normalize(-eta*V+(eta*c-ct)*n);
     vec3 exitN=-normalize(n+2.*ct*ray);
     vec3 outRay=refract(ray,exitN,1./eta);
     vec3 inside=environment(normalize(outRay+.0001));
     vec3 color=mix(inside,b,F);
     float catchLight=pow(sat(dot(r,normalize(vec3(-.55,.76,.17)))),32.);
     catchLight+=.514*peak((c-.141)*31.)+.107*peak((c-.734)*42.);
     color+=vec3(1.21,1.71,1.82)*catchLight*(.4+.64*day);
     color+=vec3(.18,.47,.77)*pow(1.-c,3.);
     color+=vec3(.056,.09,.131)*peak((c-.86)*18.)*smoothstep(.0,.6,n.y);
     if(isAir>.5)color=wet(color,P);
     gl_FragColor=vec4(color,distance(cameraPosition,P));
   }`;
 function body(group,inner,name){
   const mat=new T.ShaderMaterial({uniforms:{...U,isAir:unit(+inner)},vertexShader:vs,fragmentShader:fs});
   return put(group,new T.SphereGeometry(1,40,32),mat,name);
 }
 let bubble=body(mist,true,'A rising pocket of air'),drop=body(air,false,'A drop returned to the sea');
 const bodyG=new T.Group();air.add(bodyG);
 const spindles=[];
 const R=rng(108);
 for(let i=0;i<11;i++){
   const node=put(bodyG,new T.SphereGeometry(1,8,6),drop.material,'Spray');
   spindles.push({node,angle:i*2.4,reach:R(.033,.114),height:R(.014,.048),phase:R(.001,.114)});
 }
 const climb=[
  [534,.33,-.13,1.99],[538,.431,1.076,1.867],[540,.422,1.734,1.838],[544,.335,3.008,1.613],
  [548,.516,4.671,1.226],[550.83,.564,5.906,.841],[551.28,.579,5.946,.786]
 ];
 function update(t,e){
   const p=bubble.position;
   p.set(...key(t,climb,.97));
   p.x+=.023*Math.sin(4.97*e)+.017*Math.cos(2.62*e);
   p.z+=.012*Math.sin(e*5.81);
   if(t>548.36&&t<551.06){
     const delta=altitude(U,p.clone().normalize());
     p.setLength(p.length()+smooth(548.361,550.236,t)*delta);
   }
   const burst=gate(t,533.9,535.3,550.777,551.048);
   const speed=1.+.041*Math.sin(e*16.1);
   bubble.visible=burst>.001;
   bubble.scale.set(.0391*speed,.0311/speed,.0371*speed).multiplyScalar(burst);
   const t0=t-584.56;
   const born=smooth(580.48,583.782,t);
   const join=1.-smooth(587.397,588.44,t);
   const k=born*join;
   let flight=clamp((t-583.762)/.798,0,1)**2;
   const raise=smooth(586.29,587.854,t);
   let y=-5.988-.042*k-.159*flight*(1.-raise);
   let height=.023*clamp(1+.71*gate(t,582,583.67,583.74,584.21)+.72*gate(t,585.76,586.422,587.75,588.12)-1.2*gate(t,584.49,584.603,585.98,586.33),.039,1.94);
   const flutter=.081*gate(t,583.856,584.092,584.37,584.496)*Math.cos(t0*31.4);
   height*=1.+flutter;
   drop.visible=k>.0001;
   drop.position.set(0,Math.max(-6.189+height*.51,y),0);
   const scale=.0274*k*(1.22-.296*height/.023);
   drop.scale.set(scale,k*height,scale);
   bodyG.visible=t0>0&&t0<.9;
   if(bodyG.visible){
     for(let s of spindles){
       let h=clamp((t0-s.phase)/.52,0,1);
       s.node.visible=h>0&&h<1;
       s.node.position.set(s.reach*h*Math.cos(s.angle),-6.19+4*h*(1-h)*s.height,s.reach*h*Math.sin(s.angle));
       s.node.scale.set(.0019,.0039,.0019).multiplyScalar(1.-.75*h);
     }
   }
 }
 return {bubble,drop,update};
}
