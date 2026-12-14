// Shared deformation for the red mesh, its polyps and the floating
// macro camera. The CPU version also locates a tap on a moving fan.
import {v,smooth} from './base.js';

export const edge=v(1.0733397,-.353374273,-.187011823);
const step=.034;
const grab=v();

export const lifting=/*glsl*/`
uniform mat3 frill;
const vec3 leader=vec3(1.0733397,-.353374273,-.187011823);
float fringeHold(vec3 q){
  vec2 st=clamp((q.xy-leader.xy)/.034,vec2(-1.),vec2(1.));
  vec3 x=max(vec3(.0),1.-abs(st.x-vec3(-1.,.0,1.)));
  vec3 y=max(vec3(.0),1.-abs(st.y-vec3(-1.,.0,1.)));
  return dot(y,frill*x);
}
float softened(vec3 q){
  vec3 r=q-leader;
  return 1.-smoothstep(.0049,.0196,dot(r,r));
}
vec3 bendFan(vec3 q,float flex,float phase){
  vec3 stream=current(q,time*.71,surge);
  vec3 edge=vec3(sin(time*1.81+q.x*7.3+phase),sin(time+q.z*6.),cos(q.y*8.1-time*1.31));
  vec3 diff=q-activeTouch.xyz;
  vec3 tap=activeTouch.w*diff/(.19+dot(diff,diff));
  float n=softened(q);
  if(n>.0)tap=mix(tap,vec3(-.194,.112,-.437)*fringeHold(q),n);
  return flex*(stream+.2*edge+tap+vec3(0.,(1.-day)*.39+fract(phase)*.11,0.));
}
`;
export function carried(o,x,y,z,flex,phase,U){
 const t=U.time.value,now=t*.71,s=U.surge.value;
 const a=z*1.63+y*.73+now*.64,b=x*1.77-z*1.19+now*.91;
 const ax=x+2,az=z-.4,bx=x-2.1,bz=z+.9;
 const left=.7*Math.sin(now*.45+.6)/(.75+ax*ax+az*az);
 const right=.57*Math.cos(now*.37)/(.42+bx*bx+bz*bz);
 const tap=U.activeTouch.value;
 const dx=x-tap.x,dy=y-tap.y,dz=z-tap.z;
 const d=(x-edge.x)**2+(y-edge.y)**2+(z-edge.z)**2;
 const n=1.-smooth(.0049,.0196,d);
 const force=tap.w*(1.-n)/(.19+dx*dx+dy*dy+dz*dz);
 const anchor=n?grip(x,y,U)*n:0;
 return o.set(
  x+flex*(.52-.96*s+.16*Math.sin(a)-az*left+bz*right+.2*Math.sin(t*1.81+x*7.3+phase)+force*dx-.194*anchor),
  y+flex*(.095*Math.cos(a+b*.26)+.2*Math.sin(t+z*6)+force*dy+.112*anchor+(1-U.day.value)*.39+(phase%1)*.11),
  z+flex*(.16*Math.sin(b)+.14*Math.cos(a*.72)+ax*left-bx*right+.2*Math.cos(y*8.1-t*1.31)+force*dz-.437*anchor)
 );
}

export function plume(p,U){return carried(p,edge.x,edge.y,edge.z,.015109522,.372742534,U)}

export function grip(x,y,U){
 const a=Math.max(-1,Math.min(1,(x-edge.x)/step));
 const b=Math.max(-1,Math.min(1,(y-edge.y)/step));
 const l=a<0?0:1,r=b<0?0:1;
 const s=1+a-l,t=1+b-r,k=3*l+r;
 const g=U.frill.value.elements;
 return (1-s)*((1-t)*g[k]+t*g[k+1])+s*((1-t)*g[k+3]+t*g[k+4]);
}

// The mesh follows the water first. A little later an impulse passes
// from one feeding cup to its neighbours. Since this chart moves with
// the fan, the camera and the retraction remain on the same animal.
export function relax(U,reset){
 const g=U.frill.value.elements;
 if(reset||!U.waftCount.value){
   g.fill(0);return;
 }
 plume(grab,U);
 let k=0;
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    let value=0;
    for(let m=0;m<U.waftCount.value;m++){
      const p=U.wafts.value[m];
      const dist=(p.x-grab.x-i*step)**2+(p.y-grab.y-j*step)**2+(p.z-grab.z)**2;
      if(dist<.0441)value=Math.max(value,p.w/(1+1347*dist));
    }
    g[k++]=value;
 }
}
