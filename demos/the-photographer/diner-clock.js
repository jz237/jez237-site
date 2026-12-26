import * as T from 'three';
import {basic,label} from './batch.js';
const pi=Math.PI;
function dial(g,w,h){
 g.translate(w/2,h/2);
 const radial=g.createRadialGradient(-21,-31,56,0,0,w*.515);
 for(const [u,c]of [[0,'#f6ecd5'],[.77,'#e1d3b6'],[.93,'#c1ae86'],[1,'#685437']])radial.addColorStop(u,c);
 g.fillStyle=radial;g.fillRect(-w/2,-h/2,w,h);
 g.strokeStyle='#634632';g.lineWidth=1.3;
 for(const r of [205,215,251]){g.beginPath();g.arc(0,0,r,0,pi*2);g.stroke()}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2c221c';
 for(let i=0;i<60;i++){
  const a=pi*i/30;
  g.save();g.rotate(a);
  g.fillRect(i%5?-1:-3,-240,i%5?2:6,i%5?14:23);g.restore();
  if(i%5===0){
   g.font='79px Block';g.fillText(String(i/5||12),Math.sin(a)*164,-Math.cos(a)*164,80)
  }
 }
 g.font='27px Caslon';g.fillText('MARKET',0,-68,98);
 g.font='17px Block';g.fillText('E L E C T R I C',0,78)
}
export function dinerClock(b,x,y,k){
 const z=-1.806;
 const casework=[[.119,0],[.12,.024],[.116,.034],[.111,.038],[.109,.044],[.103,.046],
  [.098,.043],[.096,.035],[.096,.032],[.09,.024],[.08,.024]];
 b.add(new T.LatheGeometry(casework.map(p=>new T.Vector2(...p)),48),
  x,y,z,1,1,1,0xc8a889,k.nickel,[pi*.5,0,0]);
 const clock=basic(label('diner',512,512,dial));
 const time={value:new T.Vector3()};
 clock.onBeforeCompile=s=>{
  s.uniforms.facing=time;
  s.fragmentShader=`
   uniform vec3 facing;
   float arm(vec2 p,float a,float len,float width,float tail,float w){
    vec2 q=vec2(cos(a),-sin(a));
    vec2 u=vec2(dot(p,q),dot(p,vec2(-q.y,q.x)));
    return 1.-smoothstep(.0,w,max(abs(u.x)-width*(1.-.24*u.y),max(u.y-len,-tail-u.y)));
   }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 p=(vMapUv-.5)*2.;
   float w=clamp(fwidth(p.x)+fwidth(p.y),.009,.039);
   float a=arm(p,facing.x,.56,.035,.138,w),b=arm(p,facing.y,.83,.023,.164,w);
   outgoingLight=mix(outgoingLight,vec3(.031,.022,.009),max(a,b));
   outgoingLight=mix(outgoingLight,vec3(.36,.037,.013),arm(p,facing.z,.93,.008,.183,w));
   outgoingLight=mix(vec3(.12,.058,.025),outgoingLight,smoothstep(.028,.046,length(p)));
   #include <opaque_fragment>`)
 };
 b.add(new T.CircleGeometry(.097,52),x,y,z+.0324,1,1,1,0xece7de,clock);
 return age=>{
  const sec=9*3600+4*60+23+age;
  time.value.set(sec*2*pi/43200,sec*2*pi/3600,Math.floor(sec)*pi/30)
 }
}
