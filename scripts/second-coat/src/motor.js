import {T,V,tex,mesh,group,rod,line,box,orb,board,bake,shader,canvas,copy,rng,clamp,s,tau,mix,scene} from './stage.js'
import {noMirror,noShadow} from './renderer.js'
import {actor,euler} from './anatomy.js'
import {axial} from './grips.js'
import {contact} from './transit.js'

// These are original period silhouettes. All distances are metres, +X is forward.
// The finish number is packed above the linear red channel so a whole exterior
// can be batched into one draw, including its chrome, lamps and glass.
const pi=Math.PI, chromed=2,glazed=3,tyre=4,beam=5,brake=6,plate=7,trim=8,wood=9
function coat(code,c){
 const tint=new T.Color(c)
 tint.r+=code*2
 return tint
}
const enamel=coat(1,0xffffff),satin=coat(1,0xa6a5a5), bright=coat(chromed,0xe0ded8),steel=coat(chromed,0x939590)
const pane=coat(glazed,0x455158), whiteGlass=coat(beam,0xffe5c2), redGlass=coat(brake,0x9e1e13),amber=coat(brake,0xe89424)
const rubber=coat(tyre,0x292826),black=coat(trim,0x18191a),inside=coat(trim,0x34302c),ivory=coat(trim,0xd9d1bd),veneer=coat(wood,0x966038)
let paints=new Map(),plates
const vehicles=new Map()
function passengerPlates(){
 return canvas(512,2048,(c,w,h)=>{
  const r=rng(67682)
  for(let i=0;i<8;i++){
   const top=i*256,early=i===6,late=i===7
   c.save();c.translate(0,top)
   c.fillStyle=early?'#e7a935':late?'#e9e2d9':'#172b55'
   c.fillRect(0,0,w,256)
   let ink=early||late?'#12294c':'#ffc63f'
   c.strokeStyle=ink;c.lineWidth=7;c.strokeRect(10,10,w-20,236)
   copy(c,'P E N N S Y L V A N I A',256,48,346,27,ink,'bold 41px Arial')
   copy(c,(early?'PRS':late?'GNM':String(234+Math.floor(r()*683)))+'  '+String(100+Math.floor(r()*894)),256,185,443,119,ink,'bold 152px Barlow')
   if(!early&&!late){
    c.fillStyle=ink;c.beginPath();c.moveTo(242,146);c.lineTo(247,121);c.lineTo(263,121);c.lineTo(269,146);c.fill()
   }
   copy(c,early?'KEYSTONE STATE':late?'P A':"Bicentennial State '76",256,229,254,22,ink,'bold 28px Georgia')
   c.restore()
  }
 })
}

// Project the side streets and the median lamp line in the clear coat.
// The intersections are in world metres, so reflections travel over the car.
const field=`
vec3 streets(vec3 P0,vec3 ray,vec3 sky){
 float local=smoothstep(6.8,8.1,P0.y)*(1.-smoothstep(10.9,15.,P0.y));
 float front=step(0.,ray.z);
 float wall=mix(mix(-8.,8.,front),mix(-62.,-38.,front),local);
 float t=abs(wall-P0.z)/max(.018,abs(ray.z));
 float floorY=8.116*local;
 vec3 hit=P0+min(t,114.)*ray;
 vec2 cell=floor(vec2((hit.x+10.7)/22.6,front+11.));
 float elevation=7.8+floor(h(cell)*3.)*3.72;
 float dpi=1.-smoothstep(12.,73.,t);
 float edge=abs(fract((hit.x+10.7)/22.6)-.5);
 float mill=(1.-smoothstep(elevation-.45,elevation+.34,hit.y))*(1.-smoothstep(.418,.493,edge))*dpi;
 vec2 q=vec2(hit.x*.268,(hit.y-.32)*.267);
 float light=h(floor(q));
 vec2 a=abs(fract(q)-.5);
 float window=(1.-smoothstep(.303,.375,a.x))*(1.-smoothstep(.32,.361,a.y));
 vec3 brick=vec3(.139,.068,.046)*(.42+sun*.64);
 vec3 glazing=mix(vec3(.076,.105,.124),vec3(.579,.361,.164),step(.89,light));
 vec3 row=mix(brick,glazing,window);
 vec3 env=mix(sky,row,mill);
 vec3 road=vec3(.037,.031,.027)*(.49+sun);
 float tp=(P0.y-floorY)/max(.01,-ray.y);
 float apron=P0.z+ray.z*tp;
 float stripe=1.-smoothstep(.037,.115,abs(abs(apron+49.)-3.41));
 stripe*=smoothstep(-.03,.14,ray.y+.35)*step(.674,fract((P0.x+ray.x*tp+.743)*.1));
 road+=stripe*vec3(.37,.35,.29)*local;
 env=mix(road,env,smoothstep(-.172,-.054,ray.y));
 if(local>.01){
  vec3 beam=P0+(15.437-P0.y)*ray/max(.024,ray.y);
  vec2 da=vec2(mod(beam.x+8.5,34.)-17.,abs(beam.z+49.)-3.621);
  float pool=(1.-smoothstep(.28,.72,length(da*vec2(1.64,.88))))*smoothstep(.1,.26,ray.y);
  env=mix(env,vec3(1.38,.987,.511),pool);
  float railT=abs(P0.z+49.)/max(.024,abs(ray.z));
  float wallY=P0.y+ray.y*railT;
  float edge=smoothstep(8.57,8.81,wallY)*(1.-smoothstep(8.81,8.927,wallY));
  env+=vec3(.285,.216,.157)*edge*(1.-smoothstep(11.,48.,railT));
 }
 return env;
}`

function lacquer(col,number=0){
 const key=col+'-'+number
 if(paints.has(key))return paints.get(key)
 if(!plates)plates=passengerPlates()
 const mat=shader(`
 uniform sampler2D daylight,evening,registry,woodgrain;
 uniform vec3 finish;
 uniform float number;
 ${field}
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  vec3 v=normalize(cameraPosition-P);
  vec3 r=reflect(-v,n);
  float code=floor(C.r*.5+.012);
  vec3 al=vec3(C.r-2.*code,C.gb);
  float fres=pow(1.-clamp(dot(v,n),0.,1.),3.6);
  float wash=1.-smoothstep(.06,.72,sun);
  float sparkle=pow(max(0.,dot(lightDir,r)),124.)*sun;
  vec3 light=lightAt(n);
  vec3 base=al*light;
  if(code<3.5){
   vec2 skyUV=vec2(.5+atan(r.z,r.x)/6.283185,.5+asin(clamp(r.y,-1.,1.))/3.14159);
   vec3 sky=mix(pow(texture2D(evening,skyUV).rgb,vec3(2.2))*.42,pow(texture2D(daylight,skyUV).rgb,vec3(2.2)),sun);
   vec3 env=streets(P,r,sky);
   env+=vec3(.4,.36,.31)*exp(-pow(abs(r.y+.33)*37.,2.));
   env+=vec3(1.,.88,.68)*sparkle*2.91;
   if(code<1.5){
    vec3 c=base*finish;
    float glint=.088+fres*.764;
    float dirt=noise(P.yz*vec2(12.,28.))*.36+noise(P.xz*8.)*.64;
    float roadSpray=(1.-smoothstep(.17,.69,P.y-step(7.,P.y)*8.117))*dirt;
    c=mix(c,c*vec3(.759,.731,.687)+vec3(.027,.023,.019),roadSpray);
    c*=.78+.25*smoothstep(.174,.982,P.y-step(7.,P.y)*8.117);
    c+=env*glint+vec3(.075,.071,.066)*pow(max(0.,r.y),4.)*sun;
    c+=vec3(.12,.11,.089)*(1.-smoothstep(.015,.057,abs(r.y-.59)))*(.047+fres);
    base=c;
   }else if(code<2.5){
    base=al*(.043+env*1.01+.195*smoothstep(-.49,.21,r.y)*sun+skyColor*.069);
   }else{
    vec3 dark=al*(.064+.114*sun);
    float pillar=smoothstep(.024,.056,abs(st.x-.51));
    float cabin=(.49+.29*st.y)*(.52+.48*pillar);
    base=dark*cabin+env*(.109+.517*fres)*(.62+.38*st.y);
    base+=vec3(.012,.015,.016)*max(0.,n.y);
   }
  }else if(code<4.5){
   float grooves=1.-smoothstep(.096,.239,abs(fract(st.y*41.)-.5));
   base=al*(light*.53+vec3(.16))*(1.-.19*grooves)+.014*skyColor*(.051+fres);
  }else if(code<5.5){
   // Sealed beams have ribbed glass over a dished reflector.
   vec2 lens=(st-.5)*2.;
   float d=length(lens);
   float ripple=.48*sin(st.x*125.)+.52*sin(st.y*46.);
   float rim=1.-smoothstep(.74,1.02,d);
   float halogen=.33+wash*1.82;
   float lobe=exp(-dot(lens+vec2(.1,.12),lens+vec2(.1,.12))*5.9);
   float ring=exp(-pow(abs(d-.74)*8.,2.));
   base=al*(.089+.146*light+.103*ripple+(.16+.64*rim+1.073*lobe+.28*ring)*halogen);
   base+=vec3(.75,.71,.64)*sparkle;
  }else if(code<6.5){
   base=al*(.194+.38*light+wash*.931+.061*sin(st.y*31.));
   base+=vec3(.74,.15,.056)*sparkle;
  }else if(code<7.5){
   float idx=year<1965.?6.:year<1971.?6.:year>=1980.?7.:number;
   vec2 uv=vec2(st.x,(7.-idx+st.y)*.125);
   base=pow(texture2D(registry,uv).rgb,vec3(2.2))*(.22+.88*light);
  }else if(code>8.5){
   base*=pow(texture2D(woodgrain,st*vec2(.717,3.1)).rgb,vec3(1.9))*2.37;
  }
  gl_FragColor=vec4(fog(base),1.);
 }`,{daylight:tex.day,evening:tex.sky,registry:plates,woodgrain:tex.oak,finish:new T.Color(col),number})
 paints.set(key,mat);return mat
}
// A parametric sheet with physically shared edges. The same data drives the
// shut lines, individual wheel openings, fender lips, sills and belt moulding.
function sheet(parent,grid,tint,mat){
 const geo=new T.BufferGeometry(),points=[],uv=[],idx=[]
 const width=grid[0].length
 for(let j=0;j<grid.length;j++)for(let k=0;k<width;k++){
  points.push(...grid[j][k]);uv.push(k/(width-1),j/(grid.length-1))
  if(k&&j){
   const i=j*width+k
   idx.push(i-width-1,i-width,i,i-width-1,i,i-1)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 geo.computeVertexNormals()
 return mesh(parent,geo,mat,tint,0,0,0)
}
function pipe(g,points,radius,c,m){
 return line(g,points,radius,c,m,Math.max(2,points.length-1),false)
}
function wheelset(root,x,radius,offset,mat,old,white,heavy){
 let g=group(root,x,radius,0)
 const w=heavy?.146:radius*.328,hub=radius*.596
 function revolve(axis,profile,col,count=22){
  const points=profile.map(([rad,d])=>new T.Vector2(rad,d))
  const geo=new T.LatheGeometry(points,count)
  const o=mesh(g,geo,mat,col,0,0,axis*offset)
  o.rotation.x=axis*pi/2
 }
 for(let k of [-1,1]){
  revolve(k,[[hub*.85,-w*.92],[radius*.85,-w],[radius*.996,-w*.756],[radius,.66*w],[radius*.95,.962*w],[radius*.853,1.032*w],[hub,w],[hub*.87,w*.76]],rubber)
  if(white)revolve(k,[[radius*.754,w*1.047],[radius*.818,1.051*w]],ivory)
  revolve(k,[[hub*.79,w*.683],[hub*.96,w*.936],[hub*1.038,w*1.002],[hub*1.048,w*1.064],[hub*.978,w*1.104],[hub*.903,w*.981],[hub*.764,w*.934],[.001,.93*w]],bright)
  if(old){
   revolve(k,[[hub*.88,w],[hub*.766,w*1.102],[hub*.481,w*1.161],[hub*.341,w*1.083],[hub*.268,w*1.188],[.001,w*1.236]],heavy?steel:bright)
   revolve(k,[[hub*.873,w*1.053],[hub*.917,w*1.063]],black)
  }else{
   revolve(k,[[hub*.909,w*1.002],[.001,w*1.021]],inside)
   for(let j=0;j<6;j++){
    let a=tau*j/6
    box(g,Math.cos(a)*hub*.465,Math.sin(a)*hub*.465,k*(offset+w*1.119),hub*.814,hub*.226,.026,bright,mat).rotation.z=a
   }
  }
  for(let j=0;j<5;j++){
   let a=tau*j/5
   box(g,hub*.423*Math.cos(a),hub*.423*Math.sin(a),k*(offset+1.15*w),.021,.021,.014,old?steel:bright,mat).rotation.z=a
  }
 }
 bake(g);g.name='axle'
}
const models={
 touring: [5.32,1.986,1.386,.344,-1.527,1.496,.901,-1.826,-1.049,.482,1.041],
 coupe: [5.069,1.938,1.324,.339,-1.402,1.451,.875,-1.867,-.877,.397,1.058],
 wagon: [5.411,2.003,1.556,.357,-1.581,1.552,.935,-2.582,-2.391,.479,1.136],
 pickup: [5.163,1.968,1.766,.376,-1.584,1.477,1.091,-.452,-.408,.576,1.039],
 panel: [4.861,1.987,2.152,.353,-1.438,1.629,1.093,-2.356,-2.265,1.254,1.948],
 saloon: [4.723,1.884,1.428,.328,-1.321,1.393,.851,-1.826,-.816,.461,1.327],
 fastback: [4.682,1.873,1.501,.336,-1.341,1.428,.913,-2.174,-.916,.361,1.387],
 utility: [4.996,1.951,1.827,.378,-1.476,1.476,.997,-2.278,-1.91,.722,1.517]
}
export const fleetSpecs=models

let safetyGlass,cloth
function cabin(g,belt,H,fb,rb,ft,tx,pickup,panel,onDuty){
 // The rear seat, bulkhead and dashboard are real occluders. The driver
 // remains in the shade of the roof, seen through two layers of safety glass.
 if(!safetyGlass){
  safetyGlass=shader(`
   uniform sampler2D daySky,lowSky;
   ${field}
   void main(){
    vec3 view=normalize(cameraPosition-P);
    vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
    vec3 ray=reflect(-view,n);
    vec2 sky=vec2(.5+atan(ray.z,ray.x)/6.283185,.5+asin(clamp(ray.y,-1.,1.))/3.14159);
    vec3 env=mix(pow(texture2D(lowSky,sky).rgb,vec3(2.2))*.317,pow(texture2D(daySky,sky).rgb,vec3(2.2)),sun);
    vec3 reflection=streets(P,ray,env);
    reflection+=vec3(.23,.26,.298)*pow(max(0.,ray.y),.56);
    float fres=pow(1.-abs(dot(n,view)),3.);
    float sunSpot=pow(max(0.,dot(ray,lightDir)),116.)*sun;
    float grit=.91+.091*noise(st*74.);
    vec3 glass=vec3(.008,.016,.018)*(.49+sun)+reflection*(.119+.421*fres)*grit;
    glass+=vec3(1.,.96,.81)*sunSpot*.812;
    gl_FragColor=vec4(fog(glass),.712+.235*fres);
   }`,{daySky:tex.day,lowSky:tex.sky},{transparent:true,depthWrite:false,forceSinglePass:true})
  cloth=shader(`
   void main(){
    vec3 n=normalize(N);
    float window=.38+.43*max(0.,dot(n,lightDir))+.131*n.y;
    vec3 color=C*window*(.168+sun*.777);
    gl_FragColor=vec4(fog(color),1.);
   }`)
 }
 let axleZ=tx*.491
 let center=Math.max(rb+.247,ft-.339),pad=center-.178
 box(g,(fb+rb)*.5,onDuty==='lead'?.339:belt+.061,0,fb-rb,.019,tx*1.959,0x2b2926,cloth)
 let cover=0x3f3830,crown=H-.322
 if(panel)crown-=.241
 for(let k of [-1,1]){
  const z=k*axleZ
  let back=box(g,pad,belt+.086,z,.138,.323,.521,cover,cloth)
  back.rotation.z=.137
  if(!pickup&&!panel)orb(g,pad-.048,belt+.264,z,.066,.085,.134,cover,cloth)
 }
 if(panel)box(g,center-.288,(H+belt)*.5,0,.094,H-belt-.061,tx*1.734,0x38332d,cloth)
 else if(!pickup)box(g,rb+.269,belt+.082,0,.217,.177,tx*1.74,0x443e37,cloth)
 box(g,fb-.194,belt+.071,0,.292,.084,tx*1.842,0x212426,cloth)
 if(onDuty!=='lead'){
  const steer=mesh(g,new T.TorusGeometry(.173,.014,6,19),cloth,0x262623,center+.426,belt+.119,-axleZ)
  steer.rotation.order='YXZ';steer.rotation.y=pi*.5;steer.rotation.x=.247
 }
 box(g,ft+.08,H-.166,0,.037,.067,.237,0x282a25,cloth)
 rod(g,[ft+.06,H-.056,0],[ft+.08,H-.162,0],.009,0x20201f,cloth)
 if(onDuty&&onDuty!=='lead'){
  const x=center+.023,z=-axleZ,skin=0x955e44,hair=0x292421,shirt=0x333935
  orb(g,center,belt+.128,z,.136,.198,.244,shirt,cloth)
  rod(g,[x-.033,belt+.117,z],[x,crown-.041,z],.071,skin,cloth,.057)
  orb(g,x,crown,z,.106,.13,.083,skin,cloth)
  orb(g,x+.047,crown-.039,z,.061,.086,.071,skin,cloth)
  orb(g,x-.021,crown+.048,z,.11,.098,.094,hair,cloth)
  orb(g,x-.066,crown-.014,z,.065,.08,.084,hair,cloth)
  rod(g,[x+.084,crown-.008,z],[x+.119,crown-.041,z],.021,skin,cloth,.014,7)
  for(let k of [-1,1])rod(g,[x-.033,belt+.115,z+k*.187],[x+.361,belt+.061,z+k*.114],.067,shirt,cloth,.046)
 }
}
function design(type,onDuty){
 let [length,width,H,R,rear,front,belt,rb,rt,ft,fb]=models[type]
 const wagon=type==='wagon',pickup=type==='pickup',panel=type==='panel',coupe=type==='coupe'
 const old=!['utility','saloon','fastback'].includes(type),heavy=pickup||panel||type==='utility'
 const traditional=old&&!panel&&!pickup
 let W=width/2,L=length/2-.112,S=heavy?.319:.231
 const mat=lacquer(0xdad7d3),g=new T.Group()
 const insert=group(g)
 let slab=(...p)=>box(g,...p,mat),axle=(...p)=>rod(g,...p.slice(0,4),mat,...p.slice(4))
 let draw=(q,r,c)=>pipe(g,q,r,c,mat)
 let jacket=(q,c)=>sheet(g,q,c,mat)
 const xx=new Set([-L,-L+.033,-L+.124,-L+.245,-L+.431,-L*.68,-L*.43,-L*.25,-L*.096,0,L*.19,L*.31,L*.51,L*.71,L-.387,L-.207,L-.079,L-.029,L])
 if(onDuty==='lead'){xx.add(fb-.041);xx.add(rb+.012)}
 const arch=R+.066
 const archCenter=R+.048
 for(let a of [rear,front]){
  let left=a-arch,right=a+arch
  xx.add(left-.068);xx.add(left-.024);xx.add(right+.024);xx.add(right+.068)
  for(let i=0;i<=16;i++)xx.add(a-arch*Math.cos(pi*i/16))
 }
 const keys=[...xx].sort((a,b)=>a-b)
 function top(x){
  const slope=old?.027:.126
  return belt-slope*s(.881*L,L,x)+.029*s(.613*L,L,-x)+.009*Math.cos((x+.3)*3.6)
 }
 function widest(x){
  const swell=Math.max(Math.exp(-((Math.abs(x-front)/.72)**2)),Math.exp(-((Math.abs(x-rear)/.87)**2)))
  return W+.014*swell-(old?.111:.135)*Math.pow(clamp((Math.abs(x)-L+.423)/.423),2.89)
 }
 function edge(x){
  let y=S
  for(let a of [rear,front]){
   let d=Math.abs(x-a)
   if(d<=arch+.0001)y=Math.max(y,archCenter+Math.sqrt(Math.max(0,arch*arch-d*d)))
   else if(d<arch+.046)y=mix(archCenter,S,(d-arch)/.046)
  }
  return y
 }
 const coords=keys.map(x=>[x,edge(x),top(x),widest(x)])
 for(let k of [-1,1]){
  // Return of the fender, bevel, shoulder and crease. Recess the actual tyre
  // inside the lip. No black circles painted over a rectangular body.
  jacket(coords.map(([x,y,b,w])=>{
   let u=Math.max(.018,b-y),e=.073*(1-s(S,S+.45,y))
   return [[x,y+.017,k*(w-.206)],[x,y,k*(w-e-.027)],[x,y+.046*u,k*(w-e)],[x,y+.338*u,k*(w-e*.41)],[x,y+.67*u,k*w],[x,y+.72*u,k*(w+.003)],[x,y+.919*u,k*(w-.018)],[x,b,k*(w-.059)]]
  }),enamel)
  jacket(coords.map(([x,y,b,w])=>[[x,y+.041,k*(w-.352)],[x,y+.02,k*(w-.205)]]),black)
  for(let a of [rear,front]){
   const q=coords.filter(([x])=>Math.abs(x-a)<arch+.047)
   const lip=q.map(([x,y,h,w])=>[x,y+.013,k*(w-.069*(1-s(S,S+.45,y))+.007)])
   draw(lip,old?.014:.024,old?bright:inside)
  }
  const rail=coords.map(([x,y,b,w])=>[x,b-.083,k*(w-.002)])
  if(old){
   draw(rail,.014,bright)
   draw(rail.map(([x,y,z])=>[x,y-.022,z]),.014,inside)
   draw([[rear+arch+.014,S+.036,k*(W-.055)],[front-arch-.014,S+.036,k*(W-.055)]],.024,bright)
  }
  if(wagon){
   for(let [x0,x1] of [[-L+.176,rear-arch-.075],[rear+arch+.045,front-arch-.047],[front+arch+.061,L-.217]]){
    let list=Array.from({length:9},(_,j)=>mix(x0,x1,j/8))
    jacket(list.map(x=>[[x,.445,k*(widest(x)-.019)],[x,.683,k*(widest(x)+.009)],[x,.772,k*(widest(x)+.006)]]),veneer)
   }
  }
 }
 const roofRows=coords.map(([x,y,b,w])=>[
  [x,b,-w+.059],[x,b+.026,-w+.132],[x,b+.031,-w+.194],[x,b+.024,-w+.24],[x,b+.043,-w*.36],[x,b+.046,0],
  [x,b+.043,w*.36],[x,b+.024,w-.24],[x,b+.031,w-.194],[x,b+.026,w-.132],[x,b,w-.059]
 ])
 if(pickup){
  jacket(roofRows.filter(row=>row[0][0]>=-.725),enamel)
  const back=-L+.121,end=-.516
  slab((back+end)*.5,.694,0,end-back,.123,W*1.769,inside)
  for(let k of [-1,1]){
   slab((back+end)*.5,belt-.154,k*(W-.103),end-back,.316,.158,satin)
   slab((back+end)*.5,belt+.016,k*(W-.09),end-back+.114,.039,.144,steel)
   slab((back+end)*.5,.812,k*(W-.312),.98,.194,.297,inside)
  }
  slab(-L+.074,belt-.18,0,.161,.418,W*1.84,enamel)
  slab(-.549,belt-.14,0,.12,.394,W*1.838,enamel)
  for(let j=-5;j<=5;j++)slab((back+end)*.5,.766,.133*j,end-back,.027,.063,steel)
 }else if(onDuty==='lead'){
  // Open cabin with a transmission tunnel, footwell and seat cushions.
  jacket(roofRows.filter(row=>row[0][0]>=fb-.151),enamel)
  jacket(roofRows.filter(row=>row[0][0]<=rb+.022),enamel)
  slab(-.476,.414,0,2.517,.169,.224,inside)
  for(let k of [-1,1]){
   slab(-.149,.366,k*.42,.686,.098,.557,inside)
   slab(-.287,.661,k*.419,.197,.558,.54,inside)
   slab(-.429,.537,k*(W-.153),2.637,.719,.09,inside)
  }
 }else jacket(roofRows,enamel)
 slab(0,.392,0,2*L-.231,.194,width*.572,black)
 slab((front+rear)*.5,S+.17,0,front-rear-2*arch,.212,W*1.819,inside)
 for(let k of [-1,1]){
  const x=k*L,w=widest(x),b=top(x)
  const contour=roofRows[k>0?roofRows.length-1:0]
  jacket([contour.map(([x,y,z])=>[x,S,z*.952]),contour.map(([x,y,z])=>[x,S+.121,z*1.042]),contour],enamel)
  const lip=old?.119:.063
  const z=[-.981,-.941,-.87,-.77,-.589,0,.589,.77,.87,.941,.981]
  function bump(u,h,n){return [k*(L+lip*(1-n)-.227*Math.pow(Math.abs(u),12.)),S+h,u*W]}
  jacket(z.map(u=>[bump(u,.035,1.2),bump(u,.049,.196),bump(u,.092,0),bump(u,.169,.011),bump(u,.196,.177),bump(u,.216,.83)]),old?bright:enamel)
  draw(z.map(u=>bump(u,.126,-.047)),.021,black)
  for(let j of [-1,1]){
   let stop=.981*j
   const outline=[bump(stop,.035,1.2),bump(stop,.049,.196),bump(stop,.092,0),bump(stop,.169,.011),bump(stop,.196,.177),bump(stop,.216,.83)]
   jacket([outline,outline.map(([dx,dy,dz])=>[dx-k*.076,dy,j*(W-.093)])],old?steel:enamel)
   if(traditional)slab(k*(L+.097),S+.132,j*.537,.111,.271,.068,steel)
  }
 }
 // Cabin buck. Four boundaries meet on the same compound curved cornerposts.
 const tx=W-(heavy?.101:.113),upper=tx-(old?.104:.145)
 const base=belt+.016,apex=H-.069
 const rise=[0,.121,.449,.79,1],span=[-1,-.926,-.829,-.679,-.337,0,.337,.679,.829,.926,1]
 function glassEdge(t,u,k,offset=0){
  const x=mix(k>0?fb:rb,k>0?ft:rt,t)+k*(1-u*u)*(.047+.029*(1-t)+offset)
  const y=mix(base,apex,t)+(.038+.011*t)*(1-u*u)
  const z=(mix(tx,upper,t)+.022*Math.sin(t*pi)+offset)*u
  return [x,y,z]
 }
 function sideGlass(t,v,k,offset=0){
  const [x,y,z]=glassEdge(t,k,-1),q=glassEdge(t,k,1)
  return [mix(x,q[0],v),y,z+k*(offset+.008*Math.sin(pi*v))]
 }
 cabin(insert,belt,H,fb,rb,ft,tx,pickup,panel,onDuty)
 for(let k of [-1,1]){
  let face=rise.map(a=>span.map(u=>glassEdge(a,u,k)))
  sheet(g,face,pane,safetyGlass)
  for(let t of [0,1])draw(span.map(u=>glassEdge(t,u,k,.013)),.019,old?bright:black)
  for(let off of [-1,1]){
   draw(rise.map(a=>glassEdge(a,off,k,.004)),k===-1&&!wagon?.058:.034,enamel)
   draw(rise.map(a=>glassEdge(a,off*.943,k,.014)),.012,old?bright:black)
  }
  if(k>0){
   for(let j of [-1,1]){
    draw([glassEdge(.077,j*.267-.169,1,.012),glassEdge(.087,j*.283+.293,1,.012)],.011,black)
    draw([glassEdge(.038,j*.27-.161,1,.014),glassEdge(.078,j*.267+.18,1,.015)],.01,black)
   }
  }
 }
 for(let k of [-1,1]){
  // Separate windscreen pillars, door frames, quarter lights, steel roof rail.
  let posts=panel?[.689]:pickup?[.794]:wagon?[.251,.586]:coupe?[.422]:[.469]
  let right=panel?.664:wagon?.043:pickup?.091:coupe?.222:old?.158:.137
  sheet(g,rise.map(t=>[0,.33,.682,1].map(u=>sideGlass(t,u,k))),pane,safetyGlass)
  const q=rise.map(t=>[0,.46,1].map(q=>sideGlass(t,right*q,k,.012)))
  jacket(q,enamel)
  draw(rise.map(t=>sideGlass(t,right,k,.015)),.016,old?bright:black)
  for(let j of posts){
   let q=rise.map(t=>[j-.015,j+.015].map(v=>sideGlass(t,v,k,.012)))
   jacket(q,old?steel:black)
   draw(rise.map(t=>sideGlass(t,j,k,.017)),.019,old?bright:inside)
  }
  for(let t of [0,1])draw([0,.23,.49,.77,1].map(u=>sideGlass(t,u,k,.012)),.023,old?bright:inside)
  let count=pickup||panel||coupe?1:2
  const center=panel?.666:pickup?.087:coupe?.238:wagon?.245:.082
  const edges=count===2?[center,posts.at(-1),.996]:[center,.988]
  for(let [idx,v] of edges.entries()){
   const [x,y,z]=sideGlass(0,v,k)
   let lower=edge(x)+.063
   draw([[x,y,z],[x-.008,belt-.074,k*(W-.011)],[x-.012,belt-.193,k*(W+.006)],[x-.051,.493,k*(W-.024)],[x-.107,Math.max(lower,S+.078),k*(W-.042)]].filter((q,i)=>i<2||q[1]>edge(q[0])+.018),.007,inside)
   if(idx!==edges.length-1){
    slab(x+.204,belt-.142,k*(W+.021),.18,.037,.039,old?bright:enamel)
    slab(x+.229,belt-.187,k*(W+.013),.073,.027,.033,black)
   }
  }
  const y=base+.128,x=fb-.274
  draw([[x,base-.029,k*(W-.072)],[x-.044,y-.015,k*(W+.114)]],.022,old?bright:inside)
  orb(g,x-.04,y,k*(W+.115),.074,.071,.117,old?steel:enamel,mat)
  orb(g,x-.105,y,k*(W+.113),.017,.056,.093,bright,mat)
 }
 const q=[-.049,.0,.096,.319,.696,.901,.988,1.026]
 const headliner=q.map(a=>span.map(u=>{
  const crown=1-u*u,ht=Math.min(1,s(-.061,.11,a)*s(1.071,.912,a))
  const dz=(upper+.013+.012*ht)*u
  const dx=mix(rt,ft,a)+crown*.054*(a*2-1)
  return [dx,apex+.031*ht+.041*crown+.018*ht*crown,dz]
 }))
 jacket(headliner,type==='touring'?ivory:coupe?inside:enamel)
 if(wagon||type==='utility'){
  for(let k of [-1,1])draw([[rt+.171,H-.04,k*.671],[rt+.376,H+.091,k*.663],[ft-.324,H+.094,k*.663],[ft-.11,H-.041,k*.671]],.024,bright)
  for(let x of [rt+.444,ft-.408])draw([[x,H+.098,-.681],[x,H+.127,0],[x,H+.098,.681]],.018,steel)
 }

 // Lamp buckets and a raked brightwork surround. The markers attach to the
 // outer fenders and the number plate is recessed in the rear panel.
 let headY=top(L)-(traditional?.154:.139),rearY=top(-L)-.175
 let grille=old?.987:.857
 slab(L+.018,headY,0,.056,heavy?.259:.212,grille,black)
 for(let k of [-1,1]){
  const y=headY+k*(heavy?.124:.102)
  slab(L+.053,y,0,.022,.023,grille+.027,old?bright:inside)
  slab(L+.039,headY,k*(grille*.5+.008),.035,heavy?.269:.22,.023,bright)
 }
 if(old){
  for(let i=-8;i<=8;i++)slab(L+.048,headY,i*.054,.016,.187,.011,steel)
  for(let y of [-.055,.015,.061])slab(L+.052,headY+y,0,.017,.008,grille-.014,bright)
 }
 slab(L+.077,headY,0,.024,.079,.094,bright)
 for(let k of [-1,1]){
  if(old){
   if(traditional){
    if(k>0){
     slab(L+.093,headY,0,.013,.055,.066,inside)
     slab(L+.101,headY,0,.015,.035,.041,redGlass)
    }
    draw([[L+.122,S+.186,k*.54],[L+.123,S+.129,k*.543],[L+.117,S+.043,k*.541]],.021,black)
    for(let y of [headY-.105,headY+.105])slab(L+.056,y,k*.677,.026,.015,.336,bright)
   }
   slab(L+.019,headY,k*.665,.056,.224,.356,steel)
   for(let j of (traditional?[.586,.753]:[.673])){
    const rad=traditional?.078:.106
    axle([L+.036,headY,k*j],[L+.068,headY,k*j],rad+.012,black,rad+.013,16)
    axle([L+.066,headY,k*j],[L+.08,headY,k*j],rad+.01,bright,rad+.006,16)
    axle([L+.079,headY,k*j],[L+.098,headY,k*j],rad,whiteGlass,rad*.9,24)
   }
   slab(L+.034,headY-.154,k*.662,.049,.041,.163,amber)
  }else{
   jacket([[[L+.032,headY-.023,k*.457],[L+.046,headY-.045,k*.612],[L-.095,headY+.047,k*(W-.109)]],
    [[L+.027,headY+.072,k*.472],[L+.029,headY+.118,k*.66],[L-.127,headY+.172,k*(W-.129)]]],whiteGlass)
  }
  slab(-L-.018,rearY,k*.621,.047,.179,.466,old?bright:inside)
  slab(-L-.048,rearY,k*.621,.025,.129,.427,redGlass)
  slab(-L-.062,rearY,k*.477,.014,.074,.09,ivory)
  if(old)for(let j of [.619,.717])slab(-L-.066,rearY,k*j,.018,.146,.017,bright)
  for(let dir of [-1,1]){
   let x=dir*(L-.278)
   slab(x,belt-.224,k*(widest(x)+.004),.132,.054,.011,dir>0?amber:redGlass)
  }
  // Follow the stamped ridge on the actual hood surface all the way to the nose.
  let seam=roofRows.filter(row=>row[0][0]>=fb+.049&&row[0][0]<L-.027)
  if(seam.length>1)draw(seam.map(row=>{
   const [x,y,z]=row[7]
   return [x,y+.002,z*k]
  }),.0042,inside)
 }
 slab(-L-.021,rearY,0,.05,.198,.362,black)
 board(g,-L-.051,rearY,.001,.305,.152,mat,-pi*.5,coat(plate,0xffffff))
 if(old){
  slab(-L-.04,rearY+.126,0,.046,.021,width*.753,bright)
  axle([-L+.41,S+.021,-.671],[-L-.121,S+.024,-.671],.042,steel,.039,10)
 }
 bake(insert);bake(g)
 for(let x of [rear,front])wheelset(g,x,R,W-(heavy?.171:.148),mat,old,traditional,heavy)
 return g
}

// The close car has a full seated performer. The wheel and both grips
// are parameterised in a single inclined plane in the driver's frame.
function wheelDriver(car,belt,H,rb,ft,W){
 const actorAt=actor('iris',car),g=actorAt.g
 const cx=Math.max(rb+.247,ft-.339),z=-(W-.113)*.491
 const base=H-.106-actorAt.details.height
 g.position.set(cx+.041,base,z)
 g.rotation.y=pi*.5
 const column=group(car,cx+.462,belt+.064,z,pi/2)
 const rim=group(column)
 column.rotation.order='YXZ'
 column.rotation.x=.19
 mesh(rim,new T.TorusGeometry(.173,.014,10,36),'rubber',0x201e1d,0,0,0)
 rod(rim,[0,0,-.029],[0,0,.047],.053,0x4f4a41,'metal',.048,21)
 rod(rim,[0,0,-.032],[0,0,-.027],.032,0x302a26,'rubber',.032,20)
 for(let a of [.041,Math.PI-.041,Math.PI*1.5]){
  rod(rim,[0,0,.023],[.173*Math.cos(a),.173*Math.sin(a),0],.019,0x333033,'base',.009)
 }
 bake(rim)
 rod(column,[0,0,.047],[0,0,.431],.037,0x212022,'rubber')
 return (t,visible)=>{
  g.visible=column.visible=visible
  if(!visible)return
  const steer=.066*Math.sin(t*1.198)-.038*Math.cos(t*1.897)
  rim.rotation.z=steer
  const glance=s(248.44,249.07,t)*(1-s(249.18,249.77,t))
  actorAt.torso(t,{pelvis:[0,0,0],tilt:[-.093+.012*Math.sin(t*.992),.013,.004],
    head:[-.038+.011*Math.cos(2.1*t),.031*Math.sin(t*.936)+glance*.172,.014*Math.cos(2.61*t)],
    gaze:[-.009,.131*glance,0],brow:.131})
  for(let side of ['l','r']){
   const k=side==='l'?1:-1
   const a=(k===1?-.057:Math.PI+.089)+steer
   const finger=V(Math.cos(a)*.173,Math.sin(a)*.173,0).applyQuaternion(euler(.19))
   const tangent=V(-k*Math.sin(a),k*Math.cos(a),0).applyQuaternion(euler(.19))
   const point=finger.add(V(0,belt+.064-base,.421))
   actorAt.arm(side,axial('bar',side,point,tangent,[-k*.368,.159,1],[k*1.94,-1,-.56]))
   actorAt.leg(side,[k*.114,.351-base,.654-k*.032],euler(-.338,k*.116),[k*.127,.9,1])
  }
  actorAt.finish()
 }
}

// At a distance keep every exterior curve and replace the interior and
// individual turning fasteners by a single opaque batch with the same silhouette.
function longCar(full,mat,type){
 const outer=new T.Group()
 for(let m of full.children){
  if(m.isMesh){
   const piece=new T.Mesh(m.geometry.clone(),mat)
   outer.add(piece)
  }
 }
 const [l,w,h,r,rear,front]=models[type]
 for(let x of [rear,front])for(let k of [-1,1]){
  const z=k*(w/2-.144)
  rod(outer,[x,r,z-.108],[x,r,z+.108],r,rubber,mat,r,17)
  rod(outer,[x,r,z+k*.106],[x,r,z+k*.13],r*.589,steel,mat,r*.551,16)
 }
 bake(outer)
 return outer.children[0]
}
const distant=new Map()
export function motor(parent,type,color,index=0,onDuty=true){
 const version=type+(onDuty==='lead'?'-close':onDuty?'':'-park')
 if(!vehicles.has(version))vehicles.set(version,design(type,onDuty))
 const car=vehicles.get(version).clone()
 parent.add(car)
 const mat=lacquer(color,index%6)
 car.traverse(p=>{if(p.isMesh&&p.material!==cloth&&p.material!==safetyGlass)p.material=mat})
 const [length,width,H,R,,,belt,rb,,ft]=models[type]
 const axles=car.children.filter(p=>p.name==='axle')
 const near=car.children.slice()
 const drive=onDuty==='lead'?wheelDriver(car,belt,H,rb,ft,width*.5):null
 let far
 if(onDuty){
  if(!distant.has(type))distant.set(type,longCar(car,mat,type))
  far=distant.get(type).clone()
  far.material=mat;far.visible=false;car.add(far)
 }
 const shadow=contact(car,0,0,length*1.23,width*1.294,.009)
 car.name='Motor / '+type
 return {car,axles,R,shadow,turn(distance,t,range){
  let close=range<45
  if(far){
   far.visible=!close
   for(let o of near)o.visible=close
  }
  if(drive)drive(t,close)
  if(close)for(let a of axles)a.rotation.z=-distance/R
 }}
}
