// The camera shop: every surface is part of one of two prints (the detail
// plate is swapped into the same material only when approaching this pane).
import * as T from 'three';
import {mat,basic} from './batch.js';
const cut=(x,y,w,h)=>[x/2048,1-(y+h)/2048,w/2048,h/2048];
export const optics={
 room:cut(8,8,1008,784),hide:cut(1032,8,648,648),grain:cut(1696,8,344,648),
 walnut:cut(1032,672,1008,144),dial:cut(8,832,608,608),order:cut(632,832,612,608),
 stock:cut(1260,832,780,344),press:cut(1260,1192,780,128),
 twin:cut(1260,1336,780,104),scale:cut(8,1456,2032,232),
 negative:cut(8,1718,1008,308),positive:cut(1032,1718,1008,308)
};
function hardware(across,polish,map=null){
 const m=new T.MeshPhongMaterial({map,vertexColors:true,shininess:65,specular:0x514534});
 m.onBeforeCompile=s=>{
  s.uniforms.shopStreet={value:across};s.uniforms.burnish={value:polish};
  s.fragmentShader='uniform sampler2D shopStreet;uniform float burnish;\n'+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 v=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
    vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 r=reflect(-v,n);
    float edge=1.-clamp(dot(n,v),0.,1.);
    vec3 lamp=normalize(vec3(.26,.82,.48));
    vec3 day=normalize(vec3(.71,.44,-.43));
    float spot=max(0.,dot(r,day));
    float bulb=max(0.,dot(r,lamp));
    float shade=smoothstep(.13,.44,r.x);
    vec2 hit=p.zy+(.003+11.28-p.x)/max(r.x,.01)*r.zy;
    vec2 lookup=vec2(clamp((hit.x+96.)/112.,.002,.998),.5+.5*clamp(hit.y/24.,.002,.998));
    vec3 scene=texture2D(shopStreet,lookup).rgb;
    float land=smoothstep(-1.,2.4,hit.y)*(1.-smoothstep(11.,15.,hit.y));
    vec3 sky=mix(vec3(.066,.039,.022),vec3(.63,.74,.86),smoothstep(-.09,.52,r.y));
    vec3 view=mix(vec3(.112,.071,.044)*(.32+.74*max(0.,r.y)),mix(sky,scene,land),shade);
    float seam=abs(fract(1.33*(p.z+.51*r.z))-.5);
    view*=.26+.74*smoothstep(.007,.029,seam);
    vec3 albedo=diffuseColor.rgb;
    float F=.20+.77*edge*edge;
    vec3 sheen=view*(.34+albedo)*(.57+.69*F)+
      vec3(1.,.69,.41)*(.22*pow(bulb,11.)+1.9*pow(bulb,256.))+
      vec3(1.,.932,.866)*(.27*pow(spot,48.)+3.11*pow(spot,438.));
    float warm=(.12+.49*max(dot(n,lamp),0.));
    outgoingLight=outgoingLight*(1.-min(.63,burnish*.41))+
     albedo*vec3(.89,.56,.36)*warm*(.48+.052*cos(dot(p,vec3(1.6e3,3.e3,7.e3))))+sheen*burnish;
    #include <opaque_fragment>`)
 };
 return m
}
export function materials(map,across){
 return {labels:basic(map,{side:T.DoubleSide}),wood:mat(map),
  black:hardware(across,.058,map),dull:hardware(across,.41,map),
  nickel:hardware(across,1.14),paint:hardware(across,.104),
  glass:hardware(across,.693),velvet:mat(null,{side:T.DoubleSide})}
}

// Each optic looks down the positive Z axis of the local camera.
// The same lens can turn in its mount without rotating its shutter dial.
const pi=Math.PI;
const brass=0xc79957,silver=0xd0c7b7,ink=0x191818;
const front=[pi/2,0,0];
export function turn(b,x,y,z,P,color,m,n=44,rot=front,rect){
 const g=new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),n);
 if(rect){
  const {uv,position:p}=g.attributes;
  const r=Math.max(...P.map(k=>k[0]));
  for(let i=0;i<p.count;i++)uv.setXY(i,.5+.498*p.getX(i)/r,.5-.498*p.getZ(i)/r)
 }
 b.add(g,x,y,z,1,1,1,color,m,rot,rect)
}
const screw=new T.SphereGeometry(1,10,5);
export function stud(b,k,x,y,z,r,angle=.65,c=silver){
 b.add(screw,x,y,z,r,r,r*.447,c,k.nickel);
 b.box(x,y,z+r*.398,r*1.56,r*.18,r*.119,ink,k.paint,[0,0,angle])
}
export function knob(b,k,x,y,z,r,h,n=22){
 turn(b,x,y,z,[[r*.71,0],[r,.0008],[r,h-.001],[r*.91,h],[0,h]],silver,k.nickel,29);
 for(let i=0;i<n;i++){
  const t=i*pi*2/n;
  b.box(x+r*Math.sin(t),y+r*Math.cos(t),z+h*.5,r*.106,r*.143,h*.84,i%4?0xb5ac9b:brass,k.nickel,[0,0,-t])
 }
 stud(b,k,x,y,z+h,r*.358,.22)
}
const blades=new T.Shape();
blades.moveTo(.39,-.08);blades.lineTo(1,.033);blades.lineTo(1,.55);
blades.quadraticCurveTo(.58,.4,.35,.13);blades.closePath();
const vane=new T.ShapeGeometry(blades,4);
function shutter(b,k,x,y,z,r){
 for(let j=0;j<12;j++){
  const t=j*pi/6;
  b.add(vane,x,y,z+j*.000015,r,r,r,j%2?0x686559:0x47443f,k.paint,[0,-.02,t,'ZXY'])
 }
}
export function lens(b,k,x,y,z,r,selector=0){
 const origin=b.basis;
 b.basis=origin.clone().multiply(new T.Matrix4().makeTranslation(x,y,z));
 const lathe=(P,c,m=k.paint,d)=>turn(b,0,0,0,P.map(([a,h])=>[a*r,h*r]),c,m,52,front,d);
 lathe([[.81,0],[.99,.02],[1,.08],[1,.287],[.97,.32],[.922,.32]],ink);
 for(const t of [.049,.095,.282])
  lathe([[1,t-.011],[1.013,t],[1.01,t+.018],[.99,t+.026]],silver,k.nickel);
 lathe([[.995,.325],[.59,.326]],0xffffff,k.labels,optics.dial);
 lathe([[.986,.311],[1,.322],[.995,.346],[.965,.351],[.965,.322]],silver,k.nickel);
 // Raised barrel, paired retaining wires and a tiny knot beside the speed scale.
 lathe([[.594,.307],[.618,.337],[.618,.422],[.59,.438],[.59,.614],
   [.545,.679],[.516,.687],[.492,.672],[.489,.457],[.469,.375],[0,.367]],0x181614);
 for(const h of [.399,.457,.634]){
  lathe([[.579,h-.011],[.62,h],[.619,h+.022],[.575,h+.031]],h>.5?brass:silver,k.nickel)
 }
 lathe([[.359,.634],[.431,.617],[.481,.596],[.49,.569],[.491,.609],[.45,.647],[.34,.658]],0x13222d,k.glass);
 shutter(b,k,0,0,.479*r,.475*r);
 // The pupil has physical depth. Leave its throat black between two
 // curved returns, rather than painting a bright circle over the blades.
 lathe([[.167,.606],[.192,.61],[.208,.605],[.221,.6],[.228,.534]],0x172636,k.glass);
 lathe([[.16,.534],[.169,.541],[.169,.588],[.166,.595]],0x415267,k.glass);
 lathe([[.171,.542],[0,.551]],0x0e1319,k.paint);
 // Index screw and a hooked release at the selected speed.
 const a=-.384+selector;
 for(const t of [a-2.094,a+2.094,a]){
  stud(b,k,r*.788*Math.sin(t),r*.788*Math.cos(t),r*.339,r*.026,t*.39,brass)
 }
 for(let i=0;i<28;i++){
  const t=i*pi/14;
  b.box(r*1.01*Math.sin(t),r*1.01*Math.cos(t),r*.195,.033*r,.061*r,.121*r,0x766d60,k.nickel,[0,0,-t])
 }
 const pt=(angle,radius,amount)=>[r*radius*Math.sin(angle),r*radius*Math.cos(angle),r*amount];
 b.rod(pt(a,.974,.381),pt(a,1.23,.24),r*.033,brass,k.nickel);
 b.rod(pt(a,1.23,.24),pt(a-.141,1.257,.24),r*.056,brass,k.nickel);
 b.add(screw,-.114*r,.141*r,r*.641,.018*r,.019*r,.011*r,0xf7e4b1,k.glass);
 b.basis=origin
}
