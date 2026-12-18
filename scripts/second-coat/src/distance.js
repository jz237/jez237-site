import {T,group,rod,box,bake,dated,shader,animate,rng,frac,orb,cam} from './stage.js'
import {noShadow,noPuddle} from './renderer.js'
const iron=0x354959,blue=0x657f8d,cap=0x9fa8a3,wood=0x614635
const r=rng(25463)
// A receding river crossing beyond the wharves. The two cables run in separate
// vertical planes. Every suspender ends on its own floor beam.
function crossing(city,lit,beacon){
 const g=group(city,1,0,-308,.068)
 const beam=(a,b,v,c=iron)=>rod(g,a,b,v,c,'base',v,6)
 const deck=x=>23.4-.026*Math.max(0,Math.abs(x)-91)
 const cable=x=>{
  let t=(x-12)/81,u=Math.abs(t)
  return u<1?27.1+26.8*t*t:25.1+28.8*Math.max(0,2-u)**2
 }
 for(let j of [-1,1]){
  let x=12+j*81
  for(let side of [-1,1]){
   let z=6.13*side
   box(g,x,4.38,z,7.7,10,6.76,0x7f796d)
   box(g,x,9.37,z,8.1,.76,7.13,cap)
   box(g,x,31.33,z,3.64,44.3,2.11,blue)
   for(let k of [-1,1]){
    box(g,x+k*1.61,32.027,z,.57,45.3,2.91,iron)
    box(g,x+k*1.61,54.881,z,.79,1.3,2.99,cap)
   }
   for(let y=11;y<=52;y+=4.72){
    box(g,x,y,z,4.033,.282,2.67,iron)
    beam([x-1.7,y,z+1.11],[x+1.7,y+4.65,z+1.11],.22,iron)
    beam([x+1.7,y,z+1.11],[x-1.7,y+4.65,z+1.11],.22,iron)
   }
   orb(g,x,55.71,z,.28,.32,.28,0xff3c24,beacon)
  }
  for(let y of [11,18,31,39,45,50]){
   box(g,x,y,0,3.36,.74,12.835,blue)
   if(y!==18)for(let side of [-1,1])beam([x,y,5.87*side],[x,y+4.61,-5.87*side],.396,blue)
  }
 }
 for(let i=-45;i<45;i++){
  let x=12+i*4.5,y=deck(x),y1=deck(x+4.5)
  box(g,x+2.25,(y+y1)/2,0,4.533,.617,12.78,iron).rotation.z=Math.atan((y1-y)/4.5)
  if(i%9===0&&Math.abs(i)>18)for(let k of [-1,1])box(g,x,y*.5,-4.2*k,2.3,y,2.4,cap)
  for(let k of [-1,1]){
   let z=6.14*k
   beam([x,y-2.42,z],[x+4.51,y1-2.42,z],.223,blue)
   beam([x,y-.16,z],[x+4.5,y1-2.39,z],.149,blue)
   beam([x+4.5,y1-2.39,z],[x+4.5,y1,z],.158,blue)
   if(Math.abs(i+.5)<36){
    beam([x,cable(x),z],[x+4.5,cable(x+4.5),z],.225,blue)
    beam([x,cable(x),z],[x,y,z],.078,blue)
    if(k>0&&i%2===0)box(g,x,cable(x),z+.225,.35,.36,.32,0xffb467,lit)
   }
  }
  if(i%3===0){
   box(g,x,y+1.68,5.88,.113,3.41,.118,iron)
   box(g,x,y+3.4,5.81,.717,.251,.45,0xffb665,lit)
  }
 }
 bake(g)
 const traffic=[]
 for(let i=0;i<18;i++){
  let sign=i%2?1:-1
  let o=group(g,0,0,sign*2.91)
  box(o,0,.929,0,4.18,1.12,1.86,i%5?iron:cap)
  box(o,-sign*.23,1.66,0,2.13,.694,1.679,iron)
  box(o,sign*2.135,1.19,0,.16,.32,1.5,0xfff1c2,lit)
  box(o,-sign*2.135,1.227,0,.16,.28,1.519,0xee3722,lit)
  bake(o);traffic.push([o,sign,(i>>1)*.1111+r()*.051])
 }
 animate(e=>{
  for(let [o,k,u] of traffic){
   const x=12+(frac(u+e.time*(.028+k*.002))-.5)*392*k
   o.position.set(x,deck(x),o.position.z)
  }
 })
}
// Mechanical penthouses, setbacks, spires, louvered crowns and window walls.
// A single façade covers a stack of floors, with subpixel mullions filtered out.
function district(city,beacon){
 const skin=shader(`
 void main(){
  vec3 n=normalize(N);
  float wallId=h(floor(C.xy*983.));
  vec2 q=vec2(abs(n.x)>.51?P.z:P.x,P.y)/vec2(1.23+.65*wallId,3.2);
  vec2 id=floor(q)+floor(C.xy*411.);
  float room=h(id+73.251);
  float bay=h(floor(id*vec2(.313,1.)));
  vec2 w=fwidth(q);
  vec2 g=abs(fract(q)-.5);
  vec2 pane=1.-smoothstep(vec2(.462,.366)-w*.23,vec2(.481,.413)+w*.23,g);
  float light=smoothstep(.55+sun*.34,.71+sun*.38,.54*bay+.46*room);
  float tint=h(id+.14);
  vec3 ray=reflect(normalize(P-cameraPosition),n);
  vec3 mirror=skyColor*(.28+.54*smoothstep(-.14,.35,ray.y));
  vec3 al=C*lightAt(n)*(.6+.39*noise(P.xy*vec2(.17,.051)));
  float blind=.63+.37*smoothstep(.21,.54,room-fract(q.y)+.65);
  vec3 glass=mix(.32*al,mirror,.14+.447*tint);
  glass+=vec3(.052,.051,.052)*smoothstep(.17,.34,fract(.2*id.x));
  glass*=blind;
  glass+=mix(vec3(.31,.48,.529),vec3(.95,.52,.179),step(.53,tint))*light*(.24+.61*tint)*blind;
  float footprint=1.-smoothstep(.97,2.4,w.x);
  vec3 rgb=mix(al,glass,mix(.67,pane.x*pane.y,footprint));
  rgb*=.67+.33*smoothstep(.032,.139,fract(q.y));
  gl_FragColor=vec4(fog(rgb),1.);
 }`)
 const skyline=dated(group(city),1986)
 function tower(g,x,z,h,w,d,c,k){
  let from=0
  const parts=k===1?[.58,.82,.935,1]:k===2?[.855,1]:[1]
  for(let j=0;j<parts.length;j++){
   let y=h*parts[j],a=w*(1-.153*j),b=d*(1-.16*j)
   box(g,x,(y+from)/2,z,a,y-from,b,c,skin)
   box(g,x,y,z,a+.47,.48,b+.44,cap)
   for(let s of [-1,1]){
    box(g,x+s*a*.46,(y+from)/2,z+b*.5,.37,y-from,.56,cap)
    box(g,x+s*a*.345,(y+from)/2,z+b*.5,.19,y-from,.39,iron)
   }
   from=y
  }
  if(k===1){
   rod(g,[x,h,z],[x,h+10.35,z],w*.34,blue,'base',.25,4)
   rod(g,[x,h+8,z],[x,h+16,z],.22,iron,'base',.11,6)
   orb(g,x,h+16,z,.24,.24,.24,0xfb4328,beacon)
  }else{
   box(g,x-.08*w,h+1.33,z,.63*w,2.82,d*.61,iron)
   for(let i=0;i<4;i++)box(g,x-.08*w,h+.43+i*.585,z,.65*w,.136,d*.63,blue)
   if(k===2){
    box(g,x+w*.2,h+4.3,z,w*.169,8.61,d*.275,cap)
    box(g,x+w*.2,h+8.66,z,w*.169,.331,d*.275,0xffae69,beacon)
   }
  }
 }
 for(let [x,z,h,w,k] of [[-188,-326,51,20,0],[-149,-351,62,14,2],[-117,-333,37,18,2],[-56,-347,31,14,0],[-32,-336,41,16,2],[-11,-355,56,17,1],[9,-344,44,14,1],[29,-338,62,15,2],[45,-334,31,11,0],[71,-359,39,19,0],[116,-334,38,18,1],[153,-335,49,18,0],[175,-327,38,16,2]]){
  tower(skyline,x,z,h,w,12+r()*9,k===2?0x547484:k===1?0x71919a:0x8f715a,k)
 }
 for(let k of [-1,1])for(let j=0;j<7;j++){
  let x=k*(180+j*17),z=-90-r()*19
  tower(skyline,x,z,28+42*r(),12+r()*7,11+r()*7,0x74909e,j%3)
 }
 bake(skyline)
}
function quayside(city,lit){
 const slip=dated(group(city),1974)
 for(let [x,z,w] of [[-109,-254,27],[-46,-259,21],[31,-254,37],[117,-257,32]]){
  for(let j=0;j<3;j++){
   box(slip,x+(j-1)*w*.421,.294,(z-269)/2,1.77,.634,z+269,wood)
   for(let k=z;k>-269;k-=3.062)rod(slip,[x+(j-1)*w*.421,-1.81,k],[x+(j-1)*w*.421,1.461,k],.186,iron)
  }
  box(slip,x,.238,z,w,.728,2.265,wood)
  for(let i=0;i<4;i++){
   const X=x+(i===1?-1:1)*.198*w+.84*r(),Z=z+3.25+i%2*4.33
   if(i===0||i===3)continue
   const yaw=.065+.45*(r()-.5)
   const boat=group(slip,X,-.604,Z,yaw)
   // Tapered bows, wheelhouse glazing and mooring lines.
   for(let j=-4;j<=4;j++){
    let width=2.94*(1-.664*Math.pow(Math.abs(j)*.25,3))
    box(boat,j*.996,.106,0,1.07,1.42,width,iron)
    box(boat,j*.996,.822,0,1.07,.25,width+.18,0xd6cdb4)
   }
   if(x===31||x===-46){
    rod(boat,[.94,.96,0],[.94,10.8,0],.063,iron,'base',.042,6)
    for(let k of [-1,1])rod(boat,[.94,10.37,0],[k*4.22,.83,0],.032,cap)
    rod(boat,[-3.44,2.9,0],[.98,2.9,0],.094,cap)
   }
   box(boat,0,1.256,0,4.27,.862,2.32,0xc3beab)
   box(boat,-.33,1.937,0,2.85,.681,2.11,0x222f35)
   box(boat,-.33,2.363,0,3.12,.166,2.231,0xe6d4bf)
   rod(boat,[0,1.6,0],[0,5.4,0],.08,iron)
   box(boat,0,5.41,0,.206,.208,.222,0xffd790,lit)
   for(let k of [-1,1])rod(boat,[0,5.16,0],[k*3.59,.953,0],.021,iron)
   bake(boat)
   animate(e=>{
    boat.rotation.z=.021*Math.sin(e.time*1.498+x+i)
    boat.position.y=-.604+.097*Math.sin(e.time*1.313+X)
   })
  }
 }
 bake(slip)
 const leaves=shader(`
 void main(){
  vec3 v=normalize(cameraPosition-P),n=normalize(N);
  float facing=abs(dot(n,v));
  vec2 q=P.xy+.79*P.z;
  float canopy=noise(q*2.43)+.351*noise(q*6.1);
  float shade=noise(q*.741)+.3*noise(q*3.61);
  if(canopy+facing*.72<.743)discard;
  vec3 rgb=C*lightAt(n)*(.29+.42*canopy+.59*shade);
  rgb+=vec3(.082,.057,.015)*pow(max(n.y,0.),3.)*canopy;
  gl_FragColor=vec4(fog(rgb),1.);
 }`)
 const walk=dated(group(city),2014)
 for(let j=0;j<95;j++){
  const x=-222+j*4.76,z=-271.7+r()*1.85
  if(j%9===1||j%13===3||Math.abs(x-35)<13)continue
  const height=2.2+5.7*r()
  rod(walk,[x,.71,z],[x,height,z],.144,wood,'base',.062,6)
  const tone=[0x4c613e,0x786037,0x48573e,0x657e4d,0x36543a][j%5]
  for(let k=0;k<6;k++){
   let u=.92+r()*1.26
   orb(walk,x+Math.sin(k*2.371)*1.338,height+.82*r()+k*.19,z+1.164*Math.cos(k*2.37),u,u*(.84+.37*Math.sin(j)),u*.873,tone,leaves)
  }
 }
 bake(walk)
}
export function distance(lit,beacon){
 const city=group()
 crossing(city,lit,beacon)
 district(city,beacon)
 quayside(city,lit)
 noShadow.push(city);noPuddle.push(city)
 animate(()=>{city.visible=cam.position.y>4||cam.position.z< -8})
}
