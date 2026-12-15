import {T,V,staged,pi,tau,sin,cos,group,obj,glow,material,instances,shader,sky,grid,rng,clouds,smooth,rail,lamp} from './atelier.js?v=70'
import {memories} from './memories.js?v=70'
import {echo} from './echo.js?v=70'
const weather=`
uniform float tide;
const vec3 coral=vec3(1.,.425,.161);
const vec3 noon=vec3(-.876,.216,-.430);
vec3 dome(vec3 d){
 float dist=length(noon-d);
 float h=max(.02,d.y);
 vec3 v=mix(vec3(1.31,.527,.268),vec3(.17,.118,.332),smoothstep(.0,.58,h));
 v=mix(v,vec3(.013,.031,.118),smoothstep(.48,1.,h));
 v+=coral*(.21/(dist+.081)+.07/(dist*dist+.002));
 vec3 R=normalize(vec3(.31,.49,-1.));
 float l=length(cross(d,R));
 float a=dot(d,R);
 float disk=ramp(.392,.391,l)*step(0.,a);
 vec3 normal=normalize(d*(a-sqrt(max(0.,.391*.391-l*l)))-R);
 float lit=dot(normal,noon)*.5+.5;
 float streak=.54+.28*cos(normal.y*71.+sin(normal.x*11.))+.14*cos(normal.y*157.+normal.x*11.);
 vec3 planet=mix(vec3(.067,.052,.13),vec3(.4,.366,.6)+streak*vec3(.36,.25,.16),lit*lit);
 v=mix(v,planet+vec3(.91,.95,1.)*pow(sat(l/.392),17.)*.62,disk);
 float bend=d.y-.428+.127*(d.x-.33);
 float ring=exp(-abs(bend)*255.)*.78+.092*exp(-abs(bend+.017)*530.);
 v+=ring*vec3(1.68,.94,.53)*step(.64,a)*(1.-.91*disk*smoothstep(-.05,.05,bend));
 return v+vec3(8.,5.,2.)*ramp(.076,.071,dist);
}
`
const sea=`
uniform float tide;
float swell(vec2 p){
 float x=p.x,y=p.y;
 x+=.59*noise3(vec3(p*.83,.42*tide))+.37*cos(.59*y+tide*.4);
 y+=.85*noise3(vec3(p*1.3,.68*tide))+.54*sin(.3*x+tide*.76);
 return .152*sin(.91*y-.48*tide+x*.31)+.09*sin(1.4*x+.73*y+.61*tide)
       +.047*sin(y*4.2+1.32*tide-.791*x)+.022*sin(7.41*x-.97*tide+2.4*y);
}
`
const path=`
uniform float tide;
vec3 profile(float x,float u){
 float open=ramp(.0,14.9,tide);
 float spent=ramp(15.81,20.72,tide);
 float across=1.-ramp(16.,25.,x);
 float scallop=.34*cos(x*.51)+.36*sin(x*.23)+.28*noise3(vec3(x*.78,.39*tide,.11));
 float a=-1.58+u*(1.67+2.946*open+spent*1.02+.094*scallop);
 float water=.5+.5*sin(.3*x-.12*tide);
 float r=3.96+.42*water+.18*sin(2.8*a+x*.74)+.046*cos(a*12.-1.4*x+.28*tide);
 float y=-.26+r*(1.+sin(a))+.62*smoothstep(.36,.78,u)+scallop*u*u;
 float v=(.14+.86*open)*across;
 float z=-1.15-(6.52-1.82*open)*cos(a)-21.*(1.-open)+8.5*spent;
 z+=1.56*sin(.117*x+.03*tide)+.32*scallop;
 vec3 p=vec3(x,mix(-.3,y,v)-spent*(y*.93),z);
 vec3 local=vec3(x*.6,u*18.-tide*.31,tide*.035);
 float ridges=noise3(local*2.1)-.47;
 float breakage=noise3(vec3(local.x*6.8,local.y*.5,.237*tide))-.51;
 float band=ramp(.56,.97,u);
 p.y+=ridges*(.105+.23*u)+breakage*.51*band;
 p.z+=ridges*.117+.041*noise3(local*3.8)+.22*breakage*band;
 p.y-=2.2*spent;
 return p;
}
`
function curtain(scene,u){
 const g=grid(1,540,null,0,182)
 const vs=path+`
 varying vec3 w,N;varying vec2 strand;
 void main(){
  float x=position.x*54.,s=.5-position.z;
  strand=vec2(x,s);
  w=profile(x,s);
  vec3 dx=profile(x+.018,s)-profile(x-.018,s);
  vec3 dy=profile(x,s+.0012)-profile(x,s-.0012);
  N=normalize(cross(dx,dy));
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`
 const fs=weather+`
 varying vec3 w,N;varying vec2 strand;
 void main(){
  vec3 eye=normalize(cameraPosition-w);
  float s=strand.y;
  vec3 warp=vec3(strand.x,s*14.-tide*.48,.069*tide);
  float a=noise3(warp*.63),b=noise3(warp*vec3(3.7,1.94,2.)+1.63*a);
  float wrinkles=noise3(warp*vec3(6.,2.6,2.)+3.1*b+.3*a);
  float lines=fb(warp*vec3(2.5,.39,1.)+1.7*a+.49*b);
  float foam=noise3(warp*17.+lines*2.);
  float slip=s*.78+.31*lines+.11*b+.07*wrinkles+.21*foam;
  float margin=19.5+1.52*sin(s*6.+.29*tide)+.52*b+.71*wrinkles+foam;
  if(strand.x< -margin || (s>.88&&slip>1.32-.24*(s-.88)))discard;
  vec3 n=normalize(N);
  if(dot(n,eye)<0.)n=-n;
  float finer=noise3(warp*53.+.68*foam);
  float braid=noise3(vec3(12.*warp.x+lines+2.*wrinkles,warp.y*2.,tide*.51));
  vec3 d=vec3(.37*(wrinkles-.46),.14*(b-.46),.16*(lines-.41));
  n=normalize(n+.58*d+.069*(finer-.5)+.063*vec3(foam-braid,braid-.5,foam-.5));
  vec3 q=reflect(-eye,n);
  float rim=pow(1.-sat(dot(n,eye)),3.);
  float light=sat(.48+.52*dot(n,noon));
  float mask=pow(ramp(.21,.99,s),1.6);
  float tube=sat(.52-.44*n.z+.23*light);
  vec3 trough=vec3(.0017,.022,.052);
  vec3 thin=vec3(.013,.33,.384);
  vec3 col=mix(trough,thin*(.25+light),.16+.54*mask+.33*tube);
  col*=.61+.76*lines+.23*wrinkles;
  col+=vec3(.049,.24,.233)*mask*exp(-2.75*abs(s-.69))*(.33+1.25*b)*ramp(.15,.89,a);
  col+=vec3(.051,.17,.2)*ramp(.51,.82,lines)*ramp(.38,.79,s)*1.48;
  float ridge=.48*b+.72*wrinkles+.34*foam+.23*finer+.25*lines;
  float hair=pow(ramp(.84,1.61,ridge),2.);
  col+=vec3(.078,.18,.15)*(.15+1.2*mask)*hair;
  col*=.73+.54*lines;
  float backlight=ramp(.34,.75,a)*ramp(.63,.95,s)*ramp(.12,.98,b);
  col+=vec3(.077,.42,.38)*backlight;
  col=mix(col,min(vec3(4.),dome(q)),.014+.18*rim);
  col+=coral*(.064+.32*rim)*pow(sat(dot(n,normalize(vec3(-.8,.65,.15)))),7.);
  col+=vec3(2.,1.45,.9)*pow(sat(dot(q,noon)),88.);
  float froth=ramp(1.034,1.236,slip)*ramp(.59,.93,s);
  froth+=.77*ramp(.76,.96,.52*foam+.43*b+.29*lines)*ramp(.44,.84,s);
  froth+=.62*ramp(.67,.99,.55*braid+.64*lines+.33*finer-.14)*ramp(.64,.94,s);
  froth+=ramp(.19,.04,w.y)*ramp(.35,.73,foam);
  vec3 spume=mix(vec3(.073,.245,.28),vec3(.98,1.,.97),.11+.49*light+.43*foam);
  col=mix(col,spume,sat(froth));
  float dist=distance(w,cameraPosition);
  col=mix(col,vec3(.35,.275,.386),.27*ramp(8.,34.,dist));
  gl_FragColor=vec4(max(vec3(.0),col),1.);
 `
 const sheet=obj(scene,g,shader(u,vs,fs,{side:T.DoubleSide}))
 sheet.frustumCulled=false
 // Rivulets following the overturning lip. They end in separate strings
 // before the free droplets; vary the attachment point and sheet thickness.
 const stream=new T.CylinderGeometry(.011,.004,1,4,13,true)
 const thread=shader(u,path+`
 varying float alpha;
 void main(){
  vec3 info=instanceMatrix[3].xyz;
  float p=position.y+.5;
  vec3 q=profile(info.x,1.);
  float r=info.y;
  q+=vec3(sin(5.*p+info.z)*.047,-p*r,(.6+.38*cos(r*5.))*p-.38*p*p);
  q+=position.xzy*vec3(1.,1.,0.)*max(.19,1.-p*.74);
  alpha=(1.-p*p)*ramp(10.,15.,tide)*ramp(17.9,15.5,tide);
  gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
 }`,'varying float alpha;void main(){gl_FragColor=vec4(.43,.82,.89,alpha*.52);',{transparent:true,depthWrite:false,side:T.DoubleSide})
 let rnd=rng(1209)
 const trails=instances(scene,stream,thread,720,(o,i)=>{o.position.set(36.*(rnd()-.5),.13+1.85*rnd()**3,i*.145)})
 trails.frustumCulled=false
 const crashing=clouds(scene,u,22600,(add,i)=>{
  let a=rnd(),x=35*rnd()-17,v=1.43*rnd()
  add(x,1.3+v,3.3+rnd()*1.7,i%3?0xb8ecf2:0xe8ebff,.07+.144*rnd(),.013+.1*rnd()**2,rnd())
 },'float dt=t-17.97-.83*seed+.24*sin(.6*p.x);p.z+=3.21*dt;p.x+=dt*(seed-.55)*2.7;p.y+=dt*(.54+seed*2.21)-dt*dt*1.16;b*=ramp(.04,.42,dt)*ramp(.06,1.54,p.y);')
 crashing.material.uniforms={...u,t:u.tide}
 const dust=clouds(scene,u,30700,(add,i)=>{
  let a=rnd(),x=38*rnd()-19
  let d=rnd()*rnd(),y=(.75+.22*a)*7.52-d*2.51+sin(x*.61)*.4
  add(x,y,1.35+d*6.1+rnd()*1.46,i%3?0xc4ebfc:0xffe2b0,.09+.24*rnd(),.009+.036*rnd()**3,rnd())
 },'float dt=t-15.5;p.y+=dt*(.33+seed)-.28*dt*dt;p.x+=dt*(seed-.5);p.z+=1.2*dt;b*=ramp(10.,15.5,t)*ramp(20.,15.85,t)*ramp(0.,2.,p.y);')
 dust.material.uniforms={...u,t:u.tide}
}
function seafloor(scene,u){
 const geo=grid(104,328)
 const m=shader(u,sea+`
 varying vec3 w,n;
 void main(){
  w=position;w.y=swell(w.xz);
  n=normalize(vec3(w.y-swell(w.xz+vec2(.036,0.)),.036,w.y-swell(w.xz+vec2(0.,.036))));
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`,weather+`
 varying vec3 w,n;
 void main(){
  vec3 eye=normalize(cameraPosition-w);
  float t0=noise3(vec3(w.xz*5.,tide*.58)),t1=noise3(vec3(w.zx*13.,.63*tide)+.37*t0);
  vec3 N=normalize(n+vec3(.12*(t0-.45),.0,.078*(t1-.45)));
  float f=pow(1.-sat(dot(eye,N)),3.);
  vec3 v=reflect(-eye,N);
  vec3 c=mix(vec3(.001,.023,.041),dome(v),.038+.48*f);
  float h=fb(vec3(w.xz*1.73,.49*tide)+t0);
  c*=.68+.72*h;
  c+=vec3(.19,.27,.28)*ramp(.63,.887,h)*ramp(.02,.18,w.y);
  c+=vec3(2.1,1.2,.75)*pow(sat(dot(v,noon)),36.);
  float range=1.-ramp(0.,5.,abs(w.z+1.6));
  c=mix(c,c*.37+vec3(.0,.051,.061),range*ramp(0.,15.5,tide)*ramp(22.,15.5,tide)*ramp(22.,13.,abs(w.x)));
  float contact=tide-18.17;
  float impact=abs(w.z-3.9-contact*3.55+1.62*sin(.18*w.x)+1.47*h);
  float wash=ramp(0.,1.49,contact)*ramp(23.,20.,tide)*ramp(4.75,.32,impact);
  c=mix(c,vec3(.29,.605,.68)+vec3(.58,.46,.34)*pow(h,2.),wash*ramp(.17,.76,.66*h+.43*t1));
  gl_FragColor=vec4(mix(c,vec3(.58,.291,.165),.41*ramp(25.,54.,distance(w,cameraPosition))),1.);
 `,{side:T.DoubleSide})
 obj(scene,geo,m).frustumCulled=false
}
export const stillSea=staged(assemble)
function* assemble(scene,u,sets,renderer){
 u.tide={value:0}
 sky(scene,u,weather+`
 void main(){
  vec3 q=normalize(ray);vec3 c=dome(q);
  vec3 k=vec3(2.2*q.xz/(.11+max(.001,q.y)),tide*.012);
  float band=fb(k+fb(k*1.8)*1.36);
  c=mix(c,vec3(.079,.087,.177)+vec3(.95,.39,.164)*pow(1.-band,2.),ramp(.4,.72,band)*ramp(.0,.12,q.y));
  c+=vec3(.16,.054,.021)*exp(-25.*abs(q.y));
  gl_FragColor=vec4(c,1.);
 `)
 const ambient=new T.DirectionalLight(0xffd7aa,2.55);ambient.position.set(-9,4,-5);scene.add(ambient)
 const cold=new T.DirectionalLight(0x86e9ff,1.66);cold.position.set(8,1,2);scene.add(cold)
 seafloor(scene,u);curtain(scene,u)
 yield
 memories(scene,u,renderer)
 yield
 const R=rng(564),beach=group(scene),slate=material(0x192633,.74,.41),gilt=material(0xc29a58,.79,.21)
 const towers=[]
 for(let i=0;i<236;i++){
  let a=tau*(i+R()*.8)/236,h=.43+R()**7*5.2,dist=41+R()*7
  let x=dist*cos(a),z=dist*sin(a),size=.19+R()*.59
  if(cos(a)<-.82)h*=.44
  towers.push([x,z,h,size])
 }
 const basalt=material(0x463538,.6,.63),shell=glow(0xffac64)
 const shaft=new T.CylinderGeometry(.84,1.,1,9)
 instances(beach,shaft,basalt,towers.length,(o,i)=>{
  let [x,z,h,b]=towers[i];o.position.set(x,h*.4,z);o.scale.set(b,h*1.37,b)
 })
 instances(beach,shaft,slate,towers.length*4,(o,i)=>{
  let [x,z,h,b]=towers[Math.floor(i/4)],f=i%4
  o.position.set(x,h*(1.36-.09*f),z);o.scale.set(b*(.21+f*.135),h*.31,b*(.21+f*.135))
 })
 instances(beach,shaft,shell,towers.length*3,(o,i)=>{
  let [x,z,h,b]=towers[Math.floor(i/3)],f=i%3
  o.position.set(x,h*(.67+.18*f),z);o.scale.set(b*1.16,.038,b*1.16)
 })
 yield
 const destination=[-16,1.69,-1.21],watch=echo(scene,u,...destination,2.35,pi/2)
 let podium=group(scene,-16,0,-1.21)
 obj(podium,new T.CylinderGeometry(.52,.26,1.68,12),slate,0,.84,0)
 for(let i=0;i<8;i++)obj(podium,new T.CylinderGeometry(.53-i*.034,.53-i*.034,.036,48),gilt,0,1.62-i*.131,0)
 const lip=lamp(scene,0xffccb3,1.65,-14.64,3.1,-1.28,3.41)
 return (s,camera,aspect)=>{
  // 15.5 seconds of physical tide; then the viewpoint alone is in motion.
  let stop=15.5,hold=58.2
  u.tide.value=Math.min(stop,s)+Math.max(0,s-stop-hold)
  podium.visible=s>41&&s<78;podium.position.y=-2.43*smooth(s,68,76)
  const view=rail(s,[
   [0,1.61,1.5,26,-4,1.77,0,.047,46,21,.14],
   [6,2.1,1.11,20,-3.61,1.83,-6,-.024,48,16,.16],
   [11,-2.3,2.06,15.4,-3.41,3.72,-4,-.09,48,15,.19],
   [15.5,-4.2,3.16,13,-.61,4.08,-.8,-.06,49,9,.16],
   [18,-2.77,3.6,10.1,-1.32,3.14,6.57,.042,44,4,.3],
   [22,-1.43,3.31,8.3,-1.27,3.05,6.56,0,39,1.4,.52],
   [25,-.26,3.38,7.88,-1.27,3.05,6.56,0,42,1.44,.37],
   [28,1.35,3.64,6.28,1.35,3.69,2.15,.083,45,3.8,.35],
   [32.8,1.61,3.74,3.76,1.42,3.82,2.15,0,42,1.21,.49],
   [35.2,2.43,3.28,2.11,1.31,3.59,.68,-.157,47,1.8,.21],
   [39,.21,3.11,-.061,-1.7,2.77,-1.31,-.03,37,1.93,.38],
   [41,-.28,2.81,-1.83,-1.7,2.77,-1.31,-.09,41,1.34,.48],
   [44,-3.52,2.16,-2.17,-10,3.32,-1.21,-.25,55,6.6,.18],
   [47.8,-6.31,2.78,-1.92,-7.32,3.05,-2.36,.11,47,1.16,.32],
   [51,-9.49,3.73,-1.71,-11.2,3.5,-1.76,0,44,1.35,.41],
   [53,-10.01,3.35,-.25,-11.54,3.36,-1.53,.016,46,1.86,.27],
   [55.5,-12.32,2.331,.24,-16,2.4,-1.21,-.092,46,3.9,.36],
   [58,-12.97,2.77,-.2,-16,2.57,-1.21,-.04,44,3.22,.27],
   [61,-14.56,2.72,-.976,-16,2.608,-1.21,.01,42,1.32,.28],
   [63,-14.69,2.69,-1.41,-16,2.631,-1.21,0,42,1.17,.36],
   [65,-15.72,3.23,-2.33,-20,2.58,-1.11,-.24,47,4.15,.22],
   [67,-20,2.39,-1.61,-27,3.13,.6,.11,54,8,.17],
   [69,-23,3.17,.63,-22.71,3.01,5.82,.05,55,6,.13],
   [71.6,-22,4.34,6.1,-14,3.21,1.24,-.053,57,8,.18],
   [74.9,-15,3.8,12.64,-6.41,3.22,-.17,-.027,54,15,.17],
   [78.4,-13,2.19,17,-4,2,-2,-.061,49,19,.17],
   [82.6,-3.4,1.7,22,-4.1,2.61,-14,.03,46,21,.16]
  ])
  watch(s-53,view,s>35&&s<73)
  if(aspect<1.12){
   let n=smooth(s,17,21)*(1-smooth(s,25,28))+smooth(s,29,31)*(1-smooth(s,33,34.5))
   view[2]+=.79*n*(1.12-aspect)
  }
  return view
 }
}
