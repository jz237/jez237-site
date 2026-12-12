import {T,V,scene,group,box,rod,board,line,orb,bake,glow,surface,shader,label,canvas,copy,mesh,rng,dated,animate,clamp,mix,s,frac,tau,U} from './stage.js'
import {noShadow,noMirror} from './renderer.js'
import {rounded} from './transit.js'
const rand=rng(52894),pi=Math.PI
const iron=0x494c4c,black=0x192830,red=0x8b301f,ivory=0xe2d3ba,steel=0x526b76,ochre=0xc05923

function channel(){
 let sea=shader(`
 uniform sampler2D riverMap;
 void main(){
  vec2 q=P.xz;
  float wind=noise(q*vec2(.14,.84)+time*.45);
  float rip=noise(q*vec2(.44,2.4)-time*.61+wind*.76)*.61+.39*noise(q*vec2(.92,4.3)+time*.49);
  vec2 view=vec2(1.-gl_FragCoord.x*pixel.x,gl_FragCoord.y*pixel.y);
  vec2 shift=vec2((rip-.5)*.025,(rip+wind*.67-.858)*.081);
  vec3 refl=skyColor;
  if(river>.5)refl=textureLod(riverMap,clamp(view+shift,vec2(.002),vec2(.998)),.63).rgb;
  vec3 w=mix(vec3(.006,.021,.028),skyColor*.41,.27*rip+wind*.23);
  float angle=1.-abs(normalize(cameraPosition-P).y);
  float smoothWater=.37+angle*.38;
  w+=refl*(smoothWater+shift.y*2.)*vec3(.93,1.,1.);
  float theta=.33*sin((time-545.)*.061);
  vec2 d=q-vec2(99.*sin((time-547.)*.017),-172.+7.*cos((time-544.)*.059));
  d=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*d;
  d/=year<1969.?.727:1.;
  float edge=length(vec2(abs(d.y),max(0.,abs(d.x)-30.)*.64));
  float wake=exp(-abs(abs(d.y)-(7.4-dot(vec2(.22,1.),vec2(min(0.,d.x+38.),wind))))*.89)*smoothstep(29.,-13.,d.x);
  float wash=exp(-abs(edge-7.5)*1.5)+.52*wake+.72*exp(-abs(d.y)*.29)*smoothstep(-37.,-43.,d.x)*exp(-abs(d.x+41.)*.024);
  w*=.58+.42*smoothstep(6.8,12.,edge);
  w+=vec3(.56,.72,.75)*wash*smoothstep(.34,.82,rip)*(.31+.51*sun);
  w+=vec3(1.,.56,.29)*pow(max(0.,cos(q.x*.137+rip*1.8)),36.)*smoothstep(.44,.84,rip)*(.35+.53*sun);
  w+=vec3(.16,.27,.43)*pow(max(0.,rip),5.);
  gl_FragColor=vec4(fog(w),1.);
 }`)
 let water=board(scene,0,-1.15,-198,920,161,sea);water.rotation.x=-pi/2
 noMirror.push(water);noShadow.push(water)
}
function vessel(early,lamp,running){
 const ship=dated(group(),early?1900:1969,early?1969:3000)
 const points=[[-43,2.8,3.46],[-41,5.86,4.29],[-37,7.17,4.54],[-30,7.46,4.39],[18,7.48,4.32],[28,7.2,4.47],[34,5.86,4.87],[39,3.83,5.67],[43,1.55,6.27],[45,.11,6.8]]
 const contour=(x,w,y)=>[[-w*.63,-2.7],[-w*.92,-.44],[-w,1.1],[-w,y],[w,y],[w,1.1],[w*.92,-.44],[w*.63,-2.7]].map(([z,v])=>[x,v,z])
 let xyz=[],id=[]
 for(let j=0;j<points.length;j++){
  let coords=contour(...points[j]);xyz.push(...coords.flat())
  if(j===0)continue
  for(let k=0;k<7;k++){
   let a=(j-1)*8+k,b=j*8+k
   id.push(a,a+1,b,b,a+1,b+1)
  }
 }
 for(let j=0;j<3;j++)id.push(j,7-j,j+1,j+1,7-j,6-j)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(id);geo.computeVertexNormals()
 const hull=shader(`
 void main(){
  float oxid=noise(P.xy*vec2(3.,.43))*.32+.23*noise(P.zy*vec2(2.,.1));
  vec3 a=mix(vec3(.014,.043,.052),vec3(.096,.041,.02),oxid);
  a=mix(vec3(.31,.049,.019),a,smoothstep(-.29,-.18,P.y));
  if(abs(P.y-.117)<.064)a=vec3(.59,.51,.43);
  a*=.75+.79*noise(P.xy*1.09);
  gl_FragColor=vec4(fog(a*(.46+lightAt(abs(N)))),1.);
 }`)
 mesh(ship,geo,hull,0xffffff,0,0,0)
 for(let k of [-1,1]){
  for(let i=0;i<points.length-1;i++){
   let [x,w,y]=points[i],[xx,ww,yy]=points[i+1]
   for(let j=0;j<2;j++)rod(ship,[x,y+.2+j*.77,w*k],[xx,yy+.2+j*.77,ww*k],.058,ivory,'metal')
   rod(ship,[x,y,w*k],[x,y+1,w*k],.078,steel)
  }
  let name=label(early?'M E R C E R':'S C H U Y L K I L L',null,'#fff3d2',9,'700 100px Barlow',.01,false)
  board(ship,14,2.416,7.521*k,9.15,1.048,surface('lit',name,.68),k>0?0:pi)
  for(let j=0;j<13;j++)rod(ship,[-36+5.6*j,4.46,6.84*k],[-36+5.6*j,5.377,6.84*k],.067,ivory)
  for(let j=0;j<4;j++){
   let x=-37.8+j*22.3
   box(ship,x,5.28,k*5.85,1.591,.27,.231,0xffc28a,lamp)
  }
 }
 const bridge=group(ship,early?-8:-32,0,0)
 box(bridge,0,7.732,0,8.09,9.984,10.918,ivory)
 box(bridge,0,13.423,0,8.711,1.876,11.817,ivory)
 for(let j=0;j<4;j++){
  const y=6.13+j*2.36
  box(bridge,0,y,0,9.411,.178,12.66,steel)
  for(let k of [-1,1])for(let i=-2;i<=2;i++)box(bridge,i*1.354,y+1.381,5.477*k,.663,.862,.106,(i+j)%3?0x314559:0xffad65,(i+j)%3?'base':lamp)
 }
 for(let k of [-1,1]){
  for(let i=-3;i<=3;i++)box(bridge,i*1.208,13.65,5.95*k,1.05,1.072,.115,0xfdd89b,lamp)
  for(let i=-4;i<=4;i++)box(bridge,4.38*k,13.65,i*1.21,.123,1.072,1.06,0xfdd89b,lamp)
  box(bridge,0,14.771,6.433*k,1.59,.32,.47,k<0?0xee2835:0x3cf9bf,running)
 }
 box(bridge,0,14.592,0,10.01,.399,13.31,black)
 rod(bridge,[0,14,0],[0,22,0],.129,iron)
 for(let j=0;j<3;j++)rod(bridge,[0,16+j*1.603,-2.1],[0,16+j*1.603,2.1],.078,ivory)
 orb(bridge,0,22,0,.2,.21,.2,0xffead2,running)
 for(let k of [-1,1])rod(bridge,[0,21,0],[-2,14.738,k*4.784],.043,iron)
 box(bridge,-2,16.322,2.66,2.511,3.92,2.31,red)
 box(bridge,-2,18.52,2.66,2.6,.66,2.312,black)
 bake(bridge)
 if(!early){
  for(let i=0;i<9;i++)for(let j=0;j<(i===1?2:i===3||i===6?4:3);j++)for(let k=-1;k<=1;k++){
   const x=-22+i*6.37,y=5.81+j*2.5,z=k*3.16
   box(ship,x,y,z,6.22,2.421,3.09,[0xb84528,0xc98e39,0x24526a,0x5b6471,0x677b7b,0x98453c][Math.floor(rand()*6)])
   if(k===1)for(let n=1;n<10;n++)box(ship,x-3.095+n*.619,y,z+1.55,.043,2.385,.046,iron)
  }
 }else{
  for(let x of [-27,13,29]){
   box(ship,x,5.59,0,8.74,2.38,10.5,0x795636,'oak')
   rod(ship,[x-4.8,4.41,0],[x-4.8,18,0],.18,iron)
   for(let k of [-1,1]){
    rod(ship,[x-4.8,17.75,0],[x-4.8,4.5,6.02*k],.046,black)
    rod(ship,[x-4.8,9,0],[x+1,13,4.814*k],.139,ivory)
   }
  }
  ship.scale.setScalar(.727)
 }
 for(let k of [-1,1])rod(ship,[31,4.71,k*3.172],[33,14,0],.121,ivory)
 orb(ship,33,14,0,.176,.19,.184,0xf9f1d3,running)
 bake(ship)
 animate(e=>{
  ship.position.set(99*Math.sin((e.time-547)*.017),Math.sin(e.time*.33)*.094,-172+7*Math.cos((e.time-544)*.059))
  ship.rotation.y=.33*Math.sin((e.time-545)*.061)
  ship.rotation.x=.009*Math.cos(e.time*.562)
 })
}
function oppositeBank(lamp,running){
 // Separate stacks, tanks, yards and sheds. No borrowed city skyline.
 const bank=group(),late=dated(group(),1969),reuse=dated(group(),2058)
 const win=shader(`
 void main(){
  vec2 q=P.xy/vec2(1.663,2.617);
  float room=h(floor(q));
  vec2 bar=abs(fract(q)-.5);
  float pane=smoothstep(.41,.35,bar.x)*smoothstep(.306,.235,bar.y);
  float on=smoothstep(.48+sun*.515,.56+sun*.51,room);
  vec3 inner=mix(vec3(.024,.036,.047),vec3(.164,.257,.336),sun);
  inner+=mix(vec3(1.52,.64,.224),vec3(.378,.771,.94),step(.84,h(floor(q)+378.31)))*on*(.46+room*.77);
  gl_FragColor=vec4(fog(mix(vec3(.022,.029,.031),inner,pane)),1.);
 }`)
 let clusters=[0x8a6245,0xb0ab9c,0x485056,0xc1b498]
 for(let j=0;j<29;j++){
  let w=12+rand()*18,h=5+rand()*11,x=-258+j*19.57,z=-280-rand()*17
  let host=j%3===1?late:bank
  box(host,x,h*.5,z,w,h,13,clusters[j%4])
  board(host,x,h*.5,z+6.523,w-.63,h-.43,win)
  box(host,x,h,z,w+.181,.353,13.47,iron)
  box(host,x-w*.23,h+.929,z,3+rand()*2,1.759,3.18,steel,'metal')
  if(j%3===1){
   let a=1.5+rand()*1.68
   for(let i=0;i<3;i++){
    let xx=x+(i-1)*1.937*a
    rod(bank,[xx,0,z+12.53],[xx,8.43,z+12.53],a,0xb4aca1,'base',a,22)
    rod(bank,[xx,8.44,z+12.53],[xx,9.54,z+12.53],a+.07,iron,'metal',a*.13,22)
   }
   let H=h+rand()*26+12
   rod(bank,[x+8,1,z+7],[x+8,H,z+7],1.083,0x645a52,'base',.73,14)
   for(let k=0;k<3;k++)rod(bank,[x+8,H-k*1.47,z+7],[x+8,H+.41-k*1.47,z+7],.829,k%2===0?red:ivory)
   orb(bank,x+8,H+.731,z+7,.37,.334,.39,0xff401f,running)
   for(let k=-1;k<=1;k+=2){
    rod(late,[x+4*k,8,z+13],[x+2.8*k,H*.69,z+13],.079,steel)
    rod(late,[x+4*k,8,z+13],[x-2.8*k,H*.69,z+13],.064,steel)
    rod(late,[x+3.1*k,H*.69,z+13],[x-4.77*k,H*.69,z+13],.12,iron)
   }
  }
  if(j%5===0||j===18||j===19){
   let h2=7.5+rand()*16
   for(let a=0;a<3;a++){
    const y=h+(a+.5)*h2/3
    box(reuse,x,y,z,w*.86-a,h2/3,11.43,steel)
    board(reuse,x,y,z+5.749,w*.84-a,h2/3-.23,win)
    box(reuse,x,y+h2/6,z,w*.89-a,.246,11.851,black)
   }
  }
 }
 for(let i=0;i<52;i++){
  const x=-274+i*10.9,z=-270.421+Math.sin(i*3.3)*.77
  rod(bank,[x,-.2,z],[x,3.1,z],.108,iron)
  box(bank,x,3.317,z,.69,.413,.42,i%3===0?0x99c7db:0xffaf64,lamp)
  box(bank,x,.486,z,10.924,.57,.373,0x58524c,'metal')
  for(let k=0;k<3;k++)rod(bank,[x-3.59+k*3.57,-1.51,z],[x-3.59+k*3.57,1,z],.146,0x674837)
 }
 bake(bank);bake(late);bake(reuse)
}
function onTheWharf(lamp,running){
 let dock=group(),electric=dated(group(),1970),gardens=dated(group(),2056),oldPier=dated(group(),1913,1970)
 for(let i=0;i<13;i++){
  let x=-174+i*29
  box(dock,x,-.247,-135.132,18.351,.58,.43,black)
  for(let j=0;j<9;j++){
   let xx=x+2*j-8
   box(dock,xx,-.714,-135.364,.413,1.976,.341,iron)
   if(j%2===1)box(dock,xx,.143,-134.784,.416,.31,.61,ochre)
  }
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    let zz=-133+j*2.5
    box(dock,x+k*9,-.461,zz,.461,1.772,.64,0x383631)
   }
   rod(dock,[x+k*8.45,0,-134.5],[x+k*8.45,2.67,-134.5],.089,iron)
   orb(dock,x+k*8.45,2.869,-134.5,.163,.252,.16,0xffc472,lamp)
   box(dock,x+k*8.63,.145,-126,.096,.051,15.72,0xd5a349)
  }
  let host=i%3===1?gardens:electric
  if(i%3===1){
   for(let j=0;j<6;j++){
    let z=-119-j*2.41
    box(gardens,x,.152+j*.213,z,16.78,.36+j*.373,2.432,0x9c8768,'oak')
    box(gardens,x,.341+j*.398,z+1.26,16.33,.049,.098,0xffab41,lamp)
    for(let k of [-1,1]){
     box(gardens,x+k*7.24,.451+j*.391,z,1.781,.632,2.031,0x52493e)
     for(let n=0;n<4;n++)orb(gardens,x+k*(6.581+n*.432),.84+j*.394,z+rand()-.54,.558,.417+.574*rand(),.693,n%2?0x35543b:0x746132,'leaf')
    }
   }
   for(let j=0;j<4;j++){
    let z=-118.34-j*3.461
    line(gardens,[[x-7.1,.8,z],[x-7.09,3.85,z],[x-4.21,6.54,z],[x,7.438,z],[x+4.21,6.54,z],[x+7.09,3.85,z],[x+7.1,.8,z]],.061,0xfbce87,j%3?lamp:'metal',27)
   }
  }else{
   for(let j=0;j<3;j++){
    const xx=x-5.66+j*4.14
    box(electric,xx,.111,-127.731,.114,.058,11,0xbb9b57)
    box(electric,xx+2,.111,-122.239,4,.058,.118,0xbb9b57)
   }
  }
  if(i%2){
   box(oldPier,x,3.65,-116,16.623,7.21,30.96,0x94563b,'row')
   box(oldPier,x,7.32,-116,16.943,.583,31.457,0x614c36,'metal')
   for(let j=0;j<7;j++)box(oldPier,x-6.783+j*2.261,4.7,-100.428,1.711,1.808,.182,0xbb9877,lamp)
  }
  if(i%2===0){
   rod(electric,[x,0,-116.73],[x,12.014,-116.73],.141,iron)
   for(let j=0;j<3;j++)box(electric,x-.589+j*.589,12.261,-116.73,.477,.51,.27,ivory,running)
   glow(electric,x,12.27,-116.26,5.1,0xff9d45,.52)
  }
 }
 bake(dock);bake(electric);bake(gardens);bake(oldPier)
}
export function delaware(){
 const lamps=surface('lit',null,3.97),running=surface('litAlways',null,6.83)
 channel()
 oppositeBank(lamps,running);onTheWharf(lamps,running)
 vessel(false,lamps,running);vessel(true,lamps,running)
}
