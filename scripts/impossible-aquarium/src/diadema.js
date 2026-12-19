// Diadema setosum. Keep the aboral plates clear between groups of
// independently pivoting spines. The test is about 87 mm across.
import {v,PI,TAU,rng,smooth} from './base.js';
import {patches} from './patches.js';
const {sin,cos,pow,abs}=Math;
const centre=.031;
function radial(a,b){return v(cos(a)*cos(b),sin(b),sin(a)*cos(b))}
function plate(a,b){
 const l=.0441+.00134*cos(a*5+.16)+.0006*sin(21*a+2.813*b);
 const p=radial(a,b).multiplyScalar(l);
 p.y=centre+p.y*.863;
 return p;
}
export function diadema(fine){
 const {sheet,stem,build}=patches();
 const r=rng(3703);
 sheet(fine?120:42,fine?43:17,(u,t)=>{
    const a=u*TAU,b=(t-.5)*PI;
    const q=plate(a,b);
    const boss=.00079*sin(a*31+b*15)*sin(b*34);
    q.addScaledVector(radial(a,b),boss);
    return [q,[a,b,0,0]];
 },true);
 // Anal cone. Its annulus is visible between the five pale spots.
 const neck=v(.003,centre+.034,-.002);
 stem(fine?44:16,fine?20:9,t=>{
   const a=1.-smooth(.81,.979,t);
   return [neck.clone().add(v(.0019*t,t*.012-.00419*smooth(.92,1,t),0)),
    (.0064-.00241*t+.000236*sin(38*t)+.0013*smooth(.54,.793,t))*a+.0022*(1-a)];
 },(t,u)=>[[u,t,1,0]]);
 const spinner=(k,a,b,len,width,seed,bin)=>{
    const origin=plate(a,b),root=origin.toArray().concat(seed);
    const span=radial(a,b),side=radial(a+PI/2,0);
    const bend=r(-.0017,.0017);
    if(!fine&&bin>0&&k%3)return;
    stem(fine?(bin===0?7:5):4,fine?(bin===0?7:5):2,t=>{
       const z=origin.clone().addScaledVector(span,t*(len+.002)-.002).addScaledVector(side,bend*t*t);
       const taper=pow(1.-t*.99973,.791);
       return [z,width*taper*(.916+.38*(1.-smooth(0,.187,t)))];
    },(t,u)=>[[u,t,2+bin,seed],root]);
    if(!fine||bin>0)return;
    // A ball and socket, partly covered by the flexible collar.
    stem(7,5,t=>[origin.clone().addScaledVector(span,t*.0046-.0018),
       width*(1.09+.521*sin(t*PI))],(t,u)=>[[u,t,5,seed]]);
 };
 function foot(a,b,j){
    const q=plate(a,b),root=q.toArray().concat(j);
    const axis=radial(a,b),side=radial(a+PI/2,0);
    const bend=r(-.012,.012),l=r(.011,.033);
    if(!fine)return;
    stem(5,10,t=>{
       const curl=.46*t+.56*t*t;
       const p=q.clone().addScaledVector(axis,t*l).addScaledVector(side,bend*curl);
       p.y+=.0015*sin(5.3*t+j*TAU)*t;
       const cap=smooth(.81,.921,t)*(1.-smooth(.963,1,t));
       return [p,.00023+.00043*cap];
    },(t,u)=>[[u,t,4,j],root]);
 }
 for(let k=0;k<5;k++){
    const a=k*TAU/5;
    for(let j=0;j<7;j++){
      for(let i=0;i<5;i++){
        const b=-.569+j*.224+r(-.091,.081);
        const g=a+(i-2)*.216+.074*(j%2)+r(-.069,.069);
        const len=r(.092,.158)*(1.-.475*smooth(-.19,-.58,b));
        spinner(i,g,b,len,r(.00086,.00153),r(),0);
      }
    }
    for(let j=0;j<40;j++){
      const b=r(-.49,1.16);
      let g=a+r(-.616,.616);
      if(b>.88&&abs(g-a)>.396)g=a+.362*sin(j*1.674);
      spinner(j,g,b,r(.018,.074),r(.00041,.00093),r(),1);
    }
    for(let j=0;j<33;j++){
      const b=r(-.281,1.271);
      const g=a+r(-.166,.166)+.184*sin(3*b);
      foot(g,b,r());
    }
 }
 return build();
}
export const bristle=/*glsl*/`
void animate(inout vec3 p,inout vec3 n){
 if(mark.z<1.5||mark.z>4.5)return;
 vec3 q=p-pivot.xyz;
 float delay=pivot.x*16.7-pivot.z*11.1;
 float a=sin(.674*time-delay)+.414*cos(1.891*time+6.283*pivot.w);
 float b=cos(.895*time+1.632*delay+.516)+.58*sin(1.37*time+7.731*pivot.w);
 float speed=.058+.033*pivot.w;
 if(mark.z>3.5){
   float reach=.5+.5*sin(1.78*time-12.*pivot.w+delay);
   q*=1.-.235*reach*mark.y;
   speed=(.226+.131*reach)*mark.y;
   q.xz+=.0018*mark.y*mark.y*vec2(sin(time*2.27+pivot.w*16.),b);
 }
 vec2 recoil=(pivot.xz-passingShade.xy)*passingShade.z;
 q.xz+=q.y*recoil*2.3;
 vec2 d=vec2(a,b)*speed;
 q.xz+=d*q.y;q.y-=dot(d,q.xz);
 n.xz+=d*n.y;n.y-=dot(d,n.xz);
 p=pivot.xyz+q;
}`;
export const obsidian=/*glsl*/`
vec3 colour(vec3 n,vec3 V){
 float a=A.x,t=A.y,part=A.z;
 vec3 c=vec3(.018,.006,.017);
 float coat=0.,gloss=.3;
 float ao=1.;
 if(part<.5){
    float plate=cos(5.*a);
    vec3 small=noise3(vec2(2.13*a,5.22*t));
    float bead=pow(.5+.5*sin(67.*t+3.75*a),5.);
    float lat=(t-1.071);
    float eyes=(1.-smoothstep(.075,.189,length(vec2((1.+plate)*.664,lat*1.637))))*smoothstep(.817,.997,t);
    c+=vec3(.046,.018,.044)*(.5+.5*plate)*(.27+bead*.73);
    c+=vec3(.004,.056,.109)*pow(.5+.5*plate,16.)*bead;
    c=mix(c,vec3(.776,.681,.517),eyes);
    c*=.548+small.z;
    ao=.43+.537*smoothstep(.239,1.218,t);
 }else if(part<1.5){
    float dye=smoothstep(.633,.728,t)*(1.-smoothstep(.85,.917,t));
    c=mix(c,vec3(1.316,.145,.011),dye);
    c*=1.-.952*smoothstep(.9,1.,t);
    coat=dye;
 }else if(part>4.5){
    c=mix(c,vec3(.171,.064,.121),smoothstep(.52,1.,t)*A.w);
    ao=.52;
 }else if(part>3.5){
    c=mix(vec3(.119,.051,.183),vec3(.51,.377,.246),smoothstep(.8,.93,t));
    gloss=.43;
 }else{
    float grain=cos(t*547.26+A.w*32.);
    float rim=pow(1.-sat(dot(V,n)),2.16);
    float bands=sin(32.*t+A.w*8.17);
    float satin=.58+.34*grain*(1.-smoothstep(.003,.026,fwidth(t)))+.217*bands;
    c=mix(vec3(.006,.003,.01),vec3(.038,.011,.059),A.w);
    if(part>2.5)c=mix(c,vec3(.138,.061,.186),.52+.329*bands);
    c*=.63+.27*satin+.39*t;
    c+=vec3(.028,.04,.085)*rim;
    ao=.48+.51*smoothstep(0.,.49,t);
    gloss=.228+.284*A.w+.092*satin;
 }
 vec3 key=normalize(vec3(.518,.867,.413)+sun*.52);
 float shine=pow(sat(dot(n,normalize(key+V))),39.);
 float fill=pow(sat(dot(n,normalize(sun+V))),11.);
 float rim=.154+.846*sat(dot(n,key));
 vec3 energy=illumination(P,n,ao,.123);
 vec3 sheen=(vec3(.443,.612,1.)*shine+vec3(.179,.253,.466)*fill)*gloss;
 vec3 moonlight=moon*vec3(.262,.373,.539)*rim;
 return (c+sheen)*(energy+moonlight)+vec3(.143,.022,.0016)*coat*moon;
}`;
