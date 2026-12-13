import {T,V,tex,scene,group,box,rod,board,orb,line,bake,dated,animate,shader,surface,canvas,copy,mesh,rng,clamp,s,mix,tau} from './stage.js'
import {finishes,glazing,flattentree} from './industrial.js'
import {rounded,contact} from './transit.js'
import {noShadow,noMirror} from './renderer.js'

const pi=Math.PI,rand=rng(91843),iron=0x41423e,black=0x25282b,ochre=0xc77c2f,tan=0xe3cc9c,cedar=0x88715e,rust=0x5e4933,brick=0xe2d1bc
const first=1964.81
// Time is expressed in the same years as the historical slider. A free camera
// can therefore move backwards through the work without resetting a simulation.
export const contactYear=1965.467
function siteClock(e){return 230.898+(e.year-contactYear)/.3514}
function boom(){
 const {zinc,masonry,corrugated}=finishes()
 const x=-5.219,z=-48.03,H=13.296,axis=V(4.737,H,-50.168)
 const g=dated(group(scene,x,-.02,z,.207),1963.38,1967.51)
 contact(g,0,0,6.37,3.91,.019)
 for(let k of [-1,1]){
  rounded(g,0,.579,k*1.319,4.941,1.079,.664,.377,black,zinc)
  for(let a of [-1,1]){
   for(let i=0;i<=18;i++){
    let x=-1.957+i*.219
    box(g,x,.58+a*.529,k*1.319,.184,.086,.718,0x534f44,zinc)
   }
   for(let j=1;j<7;j++){
    let angle=j*pi/7
    let u=a*(1.937+.528*Math.sin(angle)),v=.581+.528*Math.cos(angle)
    box(g,u,v,k*1.319,.213,.087,.719,0x524c41,zinc).rotation.z=-a*angle
   }
  }
  for(let j=0;j<7;j++){
   let a=-1.886+j*.626,h=j===0||j===6?.571:.417,r=j===0||j===6?.427:.287
   for(let [a0,b0,d,c] of [[1.637,1.68,r,iron],[1.678,1.691,r*.778,0x6f5636],[1.691,1.703,r*.411,black]]){
    rod(g,[a,h,k*a0],[a,h,k*b0],d,c,zinc,d,14)
   }
  }
 }
 rod(g,[0,.741,0],[0,1.321,0],1.502,iron,zinc,1.491,24)
 rod(g,[0,1.317,0],[0,1.448,0],1.61,black,zinc,1.629,24)
 box(g,-.28,1.643,0,4.922,.401,3.28,0xaf661f,zinc)
 rounded(g,-1.376,2.513,0,2.961,1.666,3.036,.227,ochre,zinc)
 for(let k of [-1,1]){
  for(let j=0;j<14;j++)box(g,-2.556+j*.106,2.624,k*1.527,.047,.814,.043,iron,zinc)
  box(g,-.739,2.637,k*1.544,.727,.644,.017,0x6d4c2b,zinc)
  box(g,-.739,2.637,k*1.568,.661,.576,.021,ochre,zinc)
 }
 box(g,1.125,2.936,1.087,1.972,2.192,1.243,ochre,zinc)
 for(let k of [-1,1]){
  for(let j of [0,1]){
   box(g,.664+j*.893,3.263,1.081+k*.629,.827,1.183,.063,iron,zinc)
   box(g,.664+j*.893,3.263,1.081+k*.662,.759,1.113,.028,0x335053,'glass')
  }
 }
 box(g,2.112,3.262,1.083,.081,1.163,1.107,0x26343a,zinc)
 box(g,1.173,4.081,1.092,2.236,.134,1.414,0x9e5d27,zinc)
 box(g,.976,2.057,1.766,1.012,.109,.278,iron,zinc)
 for(let j=0;j<3;j++)box(g,1.113,1.598-j*.274,1.787,.654,.083,.183,iron,zinc)
 rod(g,[-2.164,3.246,.687],[-2.164,4.136,.687],.097,iron,zinc)
 rod(g,[-2.164,4.07,.687],[-2.188,4.277,.687],.131,black,zinc,.086)
 // A tapered open lattice jib in the plane of the hoist. Measure every cross
 // member between the actual chords, including the final sheave.
 g.updateMatrixWorld()
 const tip=axis.clone().applyMatrix4(g.matrixWorld.clone().invert())
 const toe=V(.629,1.873,-.336),d=tip.clone().sub(toe).normalize(),across=V(0,0,1)
 const up=V().crossVectors(across,d).normalize()
 function point(t,i,j){
  let radius=(.683-.254*t)*(.452+.548*s(0,.146,t)*s(1,.837,t))
  return toe.clone().lerp(tip,t).addScaledVector(across,i*radius).addScaledVector(up,j*radius).toArray()
 }
 for(let k of [-1,1]){
  for(let j of [-1,1]){
   for(let a of [[0,.146],[.146,.837],[.837,1]])rod(g,point(a[0],k,j),point(a[1],k,j),.058,ochre,zinc,.058,7)
  }
  for(let j=0;j<13;j++){
   let a=j/13,b=(j+1)/13,v=j%2?1:-1
   rod(g,point(a,k,v),point(b,k,-v),.032,0xbd742a,zinc,.031,6)
   rod(g,point(a,v,k),point(b,-v,k),.03,0xad6c2d,zinc,.03,6)
   if(j%2===1)rod(g,point(a,k,1),point(a,k,-1),.038,ochre,zinc,.04,6)
  }
  rod(g,[-2.518,2.97,k*1.297],[-1.142,5.779,k*.431],.063,iron,zinc)
  rod(g,[-.981,3.297,k*.565],[-1.142,5.779,k*.431],.08,iron,zinc)
  rod(g,[-1.142,5.779,k*.431],point(1,k,1),.017,black)
  rod(g,[-.537,3.424,k*.317],point(.847,k,1),.018,black)
 }
 rod(g,point(1,-1,0),point(1,1,0),.296,iron,zinc,.296,21)
 rod(g,[-1.143,5.779,-.534],[-1.143,5.779,.534],.141,ochre,zinc)
 bake(g)
 const load=dated(group(scene,...axis.toArray()),1963.38,1967.51)
 const length=9.112
 rod(load,[0,0,0],[0,-length+.478,0],.035,black,zinc)
 rod(load,[0,-length+.572,0],[0,-length+.861,0],.129,iron,zinc,.091)
 orb(load,0,-length,0,.58,.58,.58,0x3a3831,zinc)
 bake(load)
 animate(e=>{
  let t=siteClock(e)-230.469
  load.rotation.x=.411*Math.sin(t*1.051)*mix(1,.263,s(.48,3.189,t))
 })
}
// Hand-laid pattern used both in the demolition and on fragments in the lane.
export function wallpaper(){
 return shader(`
 uniform sampler2D surfaceMap;
 void main(){
  vec3 n=normalize(N);
  vec2 q=vec2(abs(n.x)>.5?P.z:P.x,P.y);
  vec2 p=(q+vec2(.127,.338))*vec2(4.513,3.714);
  p.x+=.5*mod(floor(p.y),2.);
  vec2 b=fract(p)-.5;
  float fade=1.-smoothstep(14.,34.,distance(P,cameraPosition));
  float a=atan(b.y,b.x),r=length(b);
  float petal=(1.-smoothstep(.049,.102,abs(r-.135-.064*cos(6.*a))))*smoothstep(.067,.099,r);
  float leaff=1.-smoothstep(.14,.211,length((abs(b)-vec2(.298,.317))*vec2(1.7,1.18)));
  float stem=1.-smoothstep(.012,.037,abs(abs(b.x)-abs(b.y)-.031));
  float dot1=1.-smoothstep(.034,.074,r);
  float pattern=clamp(.64*petal+.47*leaff+.261*stem+.78*dot1,.0,1.);
  float seam=1.-smoothstep(.002,.012,abs(mod(q.x+.199,.521)-.263));
  vec3 al=pow(texture2D(surfaceMap,q*.83).rgb,vec3(2.2))*C;
  vec3 pigment=mix(vec3(.26,.247,.134),vec3(.326,.111,.071),petal);
  al*=mix(vec3(.974),pigment,pattern*(.29+.71*fade));
  float stain=noise(q*2.06)*.63+.37*noise(q*17.24);
  al*=.719+.344*stain-.17*seam;
  gl_FragColor=vec4(fog(al*lightAt(n)),1.);
 }`,{surfaceMap:tex.plaster})
}

function dust(parent,x,y,z,span,depth,key,when,scale){
 let mat=shader(`
 uniform float age;
 void main(){
  float t=age;
  vec2 p=vec2(st.x-.5,st.y-.5);
  float fade=smoothstep(.0,.311,t)*(1.-smoothstep(.438,1.06,t));
  float edge=length(p);
  vec2 q=p*5.2+vec2(t*.85,-2.*t);
  float fb=.45*noise(q)+.292*noise(q*3.11)+.176*noise(q*7.327)+.082*noise(q*19.91);
  float w=(1.-smoothstep(.177,.457,edge+.327*(fb-.5)))*(.47+.81*fb);
  vec3 c=mix(vec3(.28,.23,.18),vec3(.71,.591,.441),fb);
  c*=vec3(.66,.654,.698)*(.638+.42*sun);
  gl_FragColor=vec4(fog(c),w*.816*fade);
 }`,{age:0},{transparent:true,depthWrite:false})
 const o=board(parent,x,y,z,span,depth,mat,key)
 noShadow.push(o);noMirror.push(o)
 animate(e=>{
  const dt=siteClock(e)-when,age=clamp(dt/scale)
  o.visible=age>0&&age<1
  if(!o.visible)return
  o.position.set(x+.57*age,y+age*(1.24+key*.434),z+.43*age)
  o.scale.set(span*(.22+.99*Math.sqrt(age)),depth*(.124+Math.sqrt(age)),1)
  mat.uniforms.age.value=age
 })
}
function door(g,x){
 const {zinc}=finishes()
 box(g,x,1.353,.229,1.088,2.31,.047,black)
 for(let k of [-1,1]){
  box(g,x+.532*k,1.339,.259,.092,2.386,.079,0xcebb93,'oak')
  box(g,x+.617*k,1.331,.241,.035,2.353,.071,tan,'oak')
 }
 box(g,x,2.555,.272,1.328,.152,.12,0xcab58b,'oak')
 box(g,x,2.683,.303,1.416,.117,.158,tan,'oak')
 const a=group(g,x-.471,.237,.267,-.52)
 box(a,.47,1.11,0,.936,2.211,.077,0x927b58,'oak')
 for(let k of [-1,1])for(let y of [.581,1.63]){
  box(a,.469+k*.189,y,.046,.318,.864,.036,0x4e3b29,'oak')
  box(a,.469+k*.189,y,.057,.284,.824,.043,0xac8665,'oak')
 }
 box(a,.869,1.013,.03,.083,.174,.082,iron,zinc)
 orb(a,.849,1.036,.101,.034,.037,.042,0xb29c6b,zinc)
 flattentree(a)
}
function section(i,art){
 const {masonry,zinc}=finishes()
 const x=.529+4.208*i
 const broken=[231.032,230.897,231.461,231.986][i]
 const lot=group(scene,x,0,-52.668)
 const room=group(lot)
 // Remnants of the ground floor survive under the scattered upper floor joists.
 let sill=group(lot)
 box(sill,0,.041,1.847,4.175,.158,3.717,0xad9981,'cement')
 for(let j=0;j<21;j++)box(sill,-1.985+j*.198,.142,1.94,.192,.081,3.67+rand()*.221,0x91816e,'oak')
 for(let j=0;j<7;j++){
  const a=j%2===1?1:-1,l=.143+rand()*.68
  box(sill,a*1.783,.186+rand()*.07,3.736+rand()*.71,.217,.108,l,0x77614c,'oak').rotation.y=a*rand()*.422
 }
 bake(sill)
 const lower=group(room,0,.095,0),floor=group(room,0,3.239,0),upper=group(room,0,3.217,0)
 const roof=group(room,0,6.448,0)
 const lowerWall=group(lower),upperWall=group(upper),rightTop=group(upper,2.031,0,.022),rightBottom=group(lower,2.035,0,.022)
 const trim=[0x785f40,0xa88b5a,0x485143,0x6b6153][i]
 const paper=[0xe4cea4,0xe5cfad,0xafbc9a,0xcbbba3][i]
 const left=group(upper,-1.887,0,.251)
 for(let [j,g] of [lowerWall,upperWall].entries()){
  box(g,0,1.613,0,4.18,3.228,.322,brick,masonry)
  board(g,0,1.597,.171,4.104,3.096,j?art:'plaster',0,j?paper:[0x89978a,0x9d795c,0xb5c4a5,0xd3b58d][i])
  box(g,0,.194,.197,4.15,.272,.067,trim,'oak')
  box(g,0,.331,.23,4.144,.05,.062,trim)
  box(g,0,3.033,.198,4.17,.152,.108,trim,'oak')
  box(g,0,2.957,.271,4.16,.061,.064,0xd9c7a2)
  for(let k of [-1,1])box(g,k*1.991,1.539,.18,.109,3.133,.087,0xb19971,'oak')
  for(let j=0;j<12;j++){
   const p=-1.683+rand()*3.079,y=.3+rand()*2.309
   box(g,p,y,.181,.124+rand()*.273,.059+rand()*.121,.012,j%2?0x886f5b:0xc5b39b,'plaster')
  }
 }
 door(lowerWall,-.936+((i+1)%2)*.146)
 box(lowerWall,.83,1.413,.192,1.328,.713,.029,0xd6c5a8,'plaster')
 for(let k=0;k<4;k++)box(lowerWall,.261+k*.356,.95,.255,.048,1.714,.07,0x6c5b45)
 box(lowerWall,.786,.871,.422,1.518,.096,.563,0xd2c8a1,'cement')
 if(i%2===1){
  for(let k of [-1,1]){
   box(lowerWall,.787+k*.354,.527,.441,.663,.633,.483,0x5f6b5e,'plaster')
   box(lowerWall,.787+k*.354,.512,.689,.502,.479,.051,0x837f66,'plaster')
   box(lowerWall,.789+k*.136,.689,.719,.131,.028,.037,0x5e5c4b,zinc)
  }
  for(let j=0;j<3;j++){
   box(lowerWall,.758,1.82+j*.263,.236,1.637,.221,.062,0xa9a396,'plaster')
   box(lowerWall,.758,1.682+j*.263,.26,1.667,.035,.062,0x494c43)
  }
 }else{
  box(lowerWall,1.652,1.641,.293,.229,.25,.201,0x695244,'oak')
  line(lowerWall,[[1.612,1.721,.293],[1.615,2.704,.224],[1.533,2.873,.246],[-.168,2.884,.265],[-.237,2.68,.32]],.021,0x383432,'base',13)
 }
 for(let j=0;j<7;j++){
  const jx=-1.867+rand()*.59
  box(upperWall,jx,1.841,.232,.107,.176,.087,0x95805d,'plaster').rotation.z=rand()*.7
 }
 for(let k of [-1,1]){
  rod(lowerWall,[.684+k*.171,.12,.466],[.684+k*.171,1.154,.466],.03,rust,zinc)
  box(lowerWall,.686+k*.173,1.118,.476,.139,.044,.039,0x776e5b,zinc)
 }
 let wx=i%2?.74:-.326
 box(upperWall,wx,1.645,.187,1.363,1.923,.069,black)
 glazing(upperWall,wx,1.653,.238,1.097,1.68,.172,3,4)
 for(let k of [-1,1]){
  box(upperWall,wx+k*.587,1.651,.246,.118,1.902,.112,0xc3aa82,'oak')
  box(upperWall,wx,1.641+k*.899,.24,1.303,.112,.12,0xcdba92,'oak')
 }
 box(upperWall,wx,.711,.324,1.534,.136,.298,0xd4c59f,'oak')
 box(upperWall,wx,1.634,.277,1.116,.087,.082,trim)
 box(upperWall,wx,1.636,.281,.046,1.681,.071,trim)
 box(upperWall,wx,2.654,.299,1.419,.119,.216,tan,'oak')
 for(let side of [rightTop,rightBottom]){
  let high=side===rightTop
  let length=high?2.451+.481*rand():3.54
  box(side,0,1.599,length*.51,.192,3.201,length,0xca9c76,masonry)
  if(high)board(side,-.103,1.557,length*.51,length-.061,2.991,art,-pi*.5,paper)
  else box(side,-.08,1.598,length*.51,.071,3.121,length-.084,0xb5a283,'plaster')
  for(let y of [.213,2.988])box(side,-.128,y,length*.5,.071,.171,length,trim,'oak')
  for(let h=.066;h<3.12;h+=.122){
   let t=.054+rand()**2*.34
   box(side,0,h,length+t*.5,.17,.11,t,[0x874f37,0x765045,0x786458,0x925837][Math.floor(4*rand())],zinc).rotation.x=(rand()-.53)*.124
  }
 }
 for(let j=0;j<5;j++){
  const n=1.211+.804*rand()
  box(left,.079*j,n*.51,.01,.061,n,.081,j%2?0x907a58:trim,'oak')
 }
 for(let [j,g] of [floor,roof].entries()){
  const d=j?1.493:3.773
  for(let p=0;p<13;p++){
   const length=d+rand()*(j?.768:.481)
   box(g,p*.321-1.911,-.083,length*.5,.118,.238,length,cedar,'oak')
   let end=box(g,p*.321-1.901,-.144,length-.107,.061,.194,.239,0x927e62,'oak')
   end.rotation.x=rand()*.437
  }
  for(let k=0;k<16;k++){
   const len=d*(.611+.317*rand())
   box(g,-1.871+.251*k,.048,len*.5,.241,.084,len,0x9c886d,'oak')
  }
  box(g,0,-.187,.568,4.14,.081,.831,0xc7b191,'plaster')
 }
 for(let a of [left,rightTop,rightBottom,lowerWall,upperWall,floor,roof])bake(a)
 const debris=group(lot)
 const stone=new T.DodecahedronGeometry(1)
 for(let j=0;j<173;j++){
  let a=rand()*tau,b=rand()+.316,px=1.804*Math.sin(a)*b,pz=2.234+Math.cos(a)*b*2.513
  let dy=.038+Math.max(0,.916-b)*rand()*.644
  const isBoard=j<22
  let m
  if(isBoard)m=box(debris,px,dy+.19,pz,.512+rand()*1.485,.045+rand()*.072,.107+rand()*.116,[0x66554a,0x82735b,0x676253][j%3],'oak')
  else{
   let sx=.064+rand()**2*.182
   m=mesh(debris,stone,zinc,[0x6d4e3c,0x745340,0x816853,0x968779,0x564439,0x805849][j%6],px,dy+.104,pz,sx,.049+rand()*.072,.074+rand()*.112)
  }
  m.rotation.set(rand()*.82,rand()*pi,rand()*.616-.287)
 }
 bake(debris)
 for(let k of [-1,0,1])dust(lot,k*1.32,1.341+(k+1)*.66,1.71+(1-k)*.811,6.8,5.67,.157*k,broken+.041+k*.097,2.034+.213*rand())
 const stones=Array.from({length:14},(_,j)=>{
  let g=group(lot,-1.794+rand()*3.728,2.371+rand()*3,.238+rand()*2.44)
  box(g,0,0,0,.273,.131,.144,j%2?0x74482e:0x826451)
  return {g,start:g.position.clone(),spin:rand()*6-3,v:rand()*2.46}
 })
 animate(e=>{
  const dt=siteClock(e)-broken
  const end=1966.693+.114*i
  lot.visible=e.year<end
  if(!lot.visible)return
  room.visible=dt<1.56
  debris.visible=dt>.259
  if(!room.visible){for(let {g} of stones)g.visible=false;return}
  const fall=(delay,duration)=>clamp((dt-delay)/duration)**2
  roof.position.y=6.448-6.217*fall(.092,.991)
  roof.rotation.z=-.347*fall(.032,1.062)
  roof.rotation.x=-.493*fall(.011,.921)
  upper.position.y=3.217-3.022*fall(.324,.779)
  upperWall.rotation.x=-1.559*fall(0,.726)
  left.rotation.z=.93*fall(.092,.788)
  rightTop.rotation.z=-1.504*fall(.078,.781)
  floor.position.y=3.239-2.985*fall(.307,.837)
  floor.rotation.z=-.136*Math.sin(pi*fall(.164,.928))
  lowerWall.rotation.x=-1.556*fall(.286,.875)
  rightBottom.rotation.z=-1.531*fall(.415,.826)
  for(let {g,start,spin,v} of stones){
   g.visible=dt>0&&dt<1.181
   if(g.visible){
    g.position.copy(start).add(V(dt*spin*.868,v*.222*dt-4.9*dt*dt,dt*v*.875))
    g.rotation.set(dt*spin,dt*spin*2.876,dt*spin*1.159)
    if(g.position.y<.098)g.visible=false
   }
  }
 })
}
export function demolition(){
 const art=wallpaper()
 for(let i=0;i<4;i++)section(i,art)
 boom()
}
