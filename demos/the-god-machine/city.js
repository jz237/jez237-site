import {T,V,tau,pi,cos,sin,shader,smooth,group,instances,obj,glow,material,ring,lamp,rng,clouds} from './atelier.js?v=60'
import {memory} from './witnesses.js?v=60'
const pi2=pi*2
export function district(scene,city,towers,u,arcade){
 const random=rng(771)
 const sandstone=material(0x66504b,.27,.74),black=material(0x151932,.61,.49),brass=material(0xc18e56,.82,.36)
 const cube=new T.BoxGeometry()
 // Network of elevated aqueducts, colonnades and industrial viaducts.
 const span=group(city),near=[]
 for(let side of [-1,1]){
  for(let j=0;j<18;j++){
   let a=side*(5.44+random()*8),b=5-j*1.6,h=1.46+random()*3.9
   near.push([a,h,b,side])
  }
 }
 for(let k=0;k<3;k++)instances(span,cube,k===0?sandstone:brass,near.length,(o,i)=>{
  let [x,h,z,s]=near[i];o.position.set(x+s*3,h+.23*k,z)
  o.scale.set(7,k===0?.46:.073,.72)
 })
 instances(span,new T.CylinderGeometry(.146,.19,1,8),black,near.length*8,(o,i)=>{
  let [x,h,z,s]=near[i>>3];o.position.set(x+s*.74*(i%8),h*.5,z);o.scale.y=h
 })
 const rooms=shader(u,`
 varying vec3 local,world;varying float seed;
 void main(){
  vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
  world=(modelMatrix*vec4(p,1.)).xyz;seed=instanceMatrix[3].x;
  local=position;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,`
 varying vec3 local,world;varying float seed;
 void main(){
  float phase=hash(vec3(seed,37.,52.));
  float x=atan(local.z,local.x)/6.283185;
  vec2 cells=vec2(x*24.,(local.y+.5)*21.);
  vec2 id=floor(cells),q=fract(cells)-.5;
  float h=hash(vec3(id,seed));
  vec3 v=normalize(cameraPosition-world);
  float lamp=ramp(7.+phase*9.,12.+phase*10.,t)*ramp(39.+h*7.,36.+h*7.,t);
  float frost=ramp(28.,32.,t)*ramp(37.,34.,t);
  float light=ramp(.4,.82,h)*lamp*ramp(40.+phase*3.,34.+phase*3.,t);
  float room=ramp(.36,.29,abs(q.x))*ramp(.36,.33,abs(q.y));
  float floorLight=ramp(.32,.48,q.y+.12*v.y)*ramp(.39,.28,abs(q.x));
  float shutter=smoothstep(.02,.062,abs(q.x-v.x*.127-v.z*.14));
  float lintel=ramp(.044,.016,abs(abs(q.y)-.43));
  vec3 a=mix(vec3(.044,.027,.027),vec3(.006,.011,.029),lamp);
  a+=vec3(.2,.065,.021)*lintel*(.17+.59*lamp);
  a+=frost*lintel*vec3(.21,.27,.37);
  vec3 inside=mix(vec3(1.9,.61,.12),vec3(.085,.36,.59),step(.914,h))*(.76+.21*sin(t*2.+h*55.));
  a+=light*inside*.67*(.14+.86*shutter)*(room*.52+floorLight);
  float haze=ramp(7.,49.,distance(cameraPosition,world));
  gl_FragColor=vec4(mix(a,mix(vec3(.29,.107,.058),vec3(.015,.017,.058),lamp),haze*.74),1.);
 `)
 instances(city,new T.CylinderGeometry(.536,.914,1,8,1,true),rooms,towers.length,(o,i)=>{
  let {x,z,h,w}=towers[i]
  o.position.set(x,h*.48,z);o.scale.set(w,h*.88,w)
 })
 for(let j=0;j<3;j++)instances(city,j===2?new T.ConeGeometry(.2,1,6):new T.CylinderGeometry(1.,1.,1,8),j===1?black:brass,towers.length*3,(o,i)=>{
  let {x,z,h,w}=towers[Math.floor(i/3)],k=i%3
  let A=k*2.094+i*.14
  if(j!==2){
   let l=w*(1.-.096*k);o.position.set(x,h*(.46+.21*k)+j*.057,z)
   o.scale.set(l,.043+.08*j,l)
  }else{
   o.position.set(x+cos(A)*w*.5,h,z+sin(A)*w*.5)
   o.scale.set(w*.54,h*.37,w*.54)
  }
 })
 // Buttress banding and standing scales on each of the seven arches.
 const banding=group(arcade);banding.scale.y=1.74
 instances(banding,cube,brass,7*97,(o,i)=>{
  let a=(i%97)*pi/96,d=4.04
  o.position.set(cos(a)*d,sin(a)*d,8+3.2*Math.floor(i/97));o.rotation.z=a
  o.scale.set(i%8?.116:.49,i%8?.038:.093,.158)
 })
 instances(banding,new T.OctahedronGeometry(.11),black,7*13,(o,i)=>{
  let a=(i%13)*pi/12
  o.position.set(cos(a)*3.78,sin(a)*3.78,8+3.2*Math.floor(i/13));o.rotation.z=a;o.scale.x=1.8
 })
 // A different population of warm, snow and sand particles per season.
 const winter=clouds(scene,u,18000,(add,i)=>add(34*random()-17,random()*28,random()*34-9,0xbfd4ee,.43+random()*.34,.015+.05*random(),random()),`
 p.y=mod(p.y-t*(1.6+.74*seed),28.);
 p.x+=1.3*sin(p.z*.45+p.y*.34+t*.96+seed);
 b*=ramp(25.,28.,t)*ramp(36.,31.,t)*ramp(24.,3.,length(cameraPosition-p));`)
 const cinders=clouds(scene,u,8700,(add,i)=>add(38*random()-19,random()*7,random()*26-12,0xff9753,.43+random()*.64,.025+.055*random(),random()),`
 p.y=mod(p.y+t*(3.+seed*3.),14.);p.x+=.81*sin(p.y*.4+seed)+.087*p.y;
 b*=ramp(7.,15.,t)*ramp(25.,19.,t)*pow(1.-p.y/14.,2.)*.49;`)
 let haze=instances(scene,new T.PlaneGeometry(1,1),shader(u,`
 varying vec2 st;varying float seed;
 void main(){
  st=uv;seed=instanceMatrix[3].x;
  vec3 p=(instanceMatrix*vec4(position,1.)).xyz;p.x+=sin(p.y*.46+t*.48+seed)*1.4;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,`
 varying vec2 st;varying float seed;
 void main(){
  float v=fb(vec3(st*vec2(3.,6.)+vec2(seed,-t*.38),seed));
  float a=ramp(.34,.75,v)*ramp(.51,.06,abs(st.x-.5))*ramp(1.,.4,st.y)*ramp(0.,.17,st.y);
  gl_FragColor=vec4(mix(vec3(.52,.28,.15),vec3(.13,.11,.2),ramp(14.,20.,t)),a*ramp(5.,12.,t)*ramp(32.,19.,t)*.67);`,{transparent:true,side:T.DoubleSide,depthWrite:false}),16,(o,i)=>{
  o.position.set((i%2?1:-1)*(8+random()*9),8,random()*13-10);o.scale.set(6,18,1)
 })
 const frost=instances(city,new T.ConeGeometry(1,1,8),glow(0xd5e7fe),towers.length,(o,i)=>{
  let {x,z,h,w}=towers[i]
  o.position.set(x,h*1.26,z);o.scale.set(w*.163,h*.12,w*.163)
 })
 return t=>{
  span.position.y=-7*(1-smooth(t,5,16)+smooth(t,36,44))
  winter.visible=t>25&&t<36;cinders.visible=t>7&&t<25;haze.visible=t>5&&t<32
  const k=smooth(t,26,30)*(1-smooth(t,31,35))
  frost.material.color.set(0xadc9e5).multiplyScalar(k*.41);frost.scale.y=.969+.031*k
  frost.visible=t>26&&t<35
 }
}
export function processionFloor(u){
 return shader(u,`
 varying vec3 w;
 void main(){
  vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
  w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
 }`,`
 varying vec3 w;
 void main(){
  float rad=length(w.xz-vec2(0.,20.));
  float a=atan(w.z-20.,w.x);
  float grit=fb(w*3.9)+.22*noise3(w*87.);
  float edge=abs(fract(rad*2.)-.5);
  float faint=ramp(.025,.006,edge)+ramp(.17,.13,edge)*ramp(.04,.02,abs(fract(a*37.)-.5));
  float m=abs(fract(w.x*3.)-.5);
  vec3 pavement=mix(vec3(.026,.021,.029),vec3(.174,.104,.076),grit);
  float light=pow(sat(.5+.5*sin(w.x*1.91+1.57)),22.);
  vec3 col=pavement*(.21+1.19*light)+vec3(.63,.32,.098)*faint*ramp(3.8,.61,rad);
  col*=.36+.64*ramp(17.,8.,t);
  gl_FragColor=vec4(col+vec3(.08,.042,.015)*ramp(.024,.002,m),1.);
 `)
}
