import {T,V,group,mesh,rod,box,orb,line,bake,shader,surface,clamp,mix,s,tau,rng} from './stage.js'

const pi=Math.PI,random=rng(373482)
const pupil=0x0e1213,horn=0x302d2c
const lightFeather=`
 vec3 featherLight(vec3 al,vec3 n,vec3 v,float occlusion){
  vec3 fill=vec3(.106,.124,.134)*(.58+.73*sun);
  float rim=pow(1.-abs(dot(v,n)),3.);
  vec3 light=lightAt(n);
  vec3 color=al*(light+fill)*occlusion;
  color+=rim*(.013+.077*sun)*vec3(.77,.865,1.)*occlusion;
  return color;
 }
`
export function featherMaterials(){
 const down=shader(lightFeather+`
  void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P);
   if(dot(n,v)<0.)n=-n;
   // Material coordinates are fixed to the rest surface even as the bird
   // retracts its head and turns. Growth directions follow the neck.
   float x=C.x,y=C.y,z=C.z;
   float head=smoothstep(.053,.088,y);
   float throat=smoothstep(.0,.073,x+.43*y);
   float bib=throat*(1.-smoothstep(.058,.084,y))*(smoothstep(-.038,.022,y));
   float az=st.x;
   // Soft crescent edges and longitudinal filaments. Each row overlaps the
   // next by half a feather. Unbroken noise avoids hard tiles at the throat.
   float bend=st.y*9.12+.5*sin(az*6.283);
   vec2 q=vec2(az*42.+.461*sin(bend),st.y*33.4+.28*sin(az*6.283+1.)-.18);
   q+=vec2(.12,.24)*noise(q*.842);
   float fade=1.-smoothstep(.55,1.97,distance(cameraPosition,P));
   float sheath=0.,pennant=0.;
   for(int i=-1;i<=1;i++){
    float row=floor(q.y)+float(i);
    float column=q.x+.5*mod(row,2.);
    float dx=fract(column)-.5,dy=q.y-row;
    float bound=.06+.613*pow(abs(dx)*1.84,2.07);
    float soft=1.-smoothstep(.214,.493,abs(dx));
    float seam=exp(-pow(abs(dy-bound)*8.4,2.));
    sheath+=seam*soft;
    float a=exp(-pow(abs(dy-.386)*2.019,2.))*soft;
    pennant+=(h(vec2(floor(column),row))-.524)*a;
   }
   float curl=.317*cos(q.y*.439)+.136*noise(q*.493);
   float tiny=noise(vec2(q.x*16.53+sin(q.y*1.457)*1.423,q.y*4.164));
   float micro=noise(vec2(q.x*24.32+curl*12.491,q.y*6.451));
   float plumule=noise(vec2(q.x*5.129+curl*3.,q.y*1.846));
   float shade=clamp(.41*pennant+.363*plumule+.638*tiny,.15,1.);
   float scales=sheath;
   float fine=mix(.513,micro*.36+.24*plumule+.4*tiny,fade);
   vec3 bluegrey=mix(vec3(.128,.146,.183),vec3(.169,.183,.218),(1.-smoothstep(-.044,.014,y)));
   vec3 slate=mix(vec3(.058,.068,.088),vec3(.097,.113,.137),head);
   vec3 al=mix(bluegrey,slate,throat);
   float white=smoothstep(.063,.097,-x)*smoothstep(-.039,.003,y);
   al=mix(al,vec3(.458,.491,.528),white);
   al*=.671+.649*fine-.169*scales*fade*(.61+.58*bib)+.23*pennant;
   al*=.921+.163*shade;
   float sheen=clamp(abs(dot(n,v)),.0,1.);
   // The overlapping throat feathers pass through violet, green and
   // dull slate at different angles of incidence.
   float green=.5+.5*sin(7.32*sheen+1.218*shade+.58*plumule+58.*y+2.462);
   vec3 luster=mix(vec3(.128,.037,.091),vec3(.012,.141,.09),green);
   float crest=clamp(.32+.48*shade+.24*fine,.0,1.);
   al=mix(al,luster*crest+.021,bib*.8);
   // Soft indirect shadow under the folded scapulars and throat.
   float flank=smoothstep(.015,.049,abs(z))*(1.-smoothstep(.024,.063,x));
   al*=1.-.297*flank*(1.-smoothstep(.012,.049,y));
   al*=1.-.19*exp(-pow(abs(y-.071)*123.,2.))*smoothstep(.067,.091,x);
   al*=.935+.16*micro-.224*scales*fade+.114*pennant;
   float crown=smoothstep(.084,.122,y);
   vec3 c=featherLight(al*(.804+.178*crown+.083*plumule),n,v,.782+.213*smoothstep(-.046,.015,y));
   c+=luster*bib*pow(1.-abs(sheen-.61),3.)*(.118+.189*shade)*(.262+sun);
   float beakRoot=length(vec3((x-.11)*.83,(y-.091),z));
   c*=.692+.308*smoothstep(.009,.019,beakRoot);
   float orbit=length(vec2(x-.0924,y-.0965));
   c*=.687+.313*smoothstep(.004,.012,orbit);
   gl_FragColor=vec4(fog(c),1.);
  }`)
 const vanes=shader(lightFeather+`
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  float f=st.x,t=st.y;
  float edge=abs(f-.5)*2.;
  float shaft=1.-smoothstep(.011,.052+min(.153,fwidth(f)),edge);
  float coverage=1.-smoothstep(.28,2.72,distance(cameraPosition,P));
  float vane=noise(vec2(f*6.7,t*26.-edge*3.2));
  float micro=noise(vec2(f*17.,t*106.-edge*8.48));
  float ridge=sin((t*46.-edge*4.)*6.283)*.032;
  vec3 al=C;
  al*=.842+.304*vane+coverage*((micro-.5)*.29+ridge)-.173*smoothstep(.92,1.,edge);
  al*=.79+.21*smoothstep(.0,.55,t);
  al+=vec3(.036,.039,.046)*(shaft*.41*coverage+smoothstep(.896,.992,edge)*.561+smoothstep(.922,.997,t)*.834);
  vec3 c=featherLight(al,n,v,.945);
  gl_FragColor=vec4(fog(c),1.);
 }`)
 const bill=shader(`
  void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P);
   vec3 a=C*(.84+.185*noise(st*37.)+.133*noise(st*118.));
   float rim=pow(1.-abs(dot(n,v)),3.);
   float gloss=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.38,.781,-.382)))),18.);
   vec3 col=a*(lightAt(n)+vec3(.241,.224,.225))+.026*rim+.038*gloss;
   gl_FragColor=vec4(fog(col),1.);
  }`)
 const eye=shader(`
  void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P);
   vec2 p=st-.5;float d=length(p);
   if(d>.502)discard;
   float t=atan(p.y,p.x);
   float ray=noise(vec2(t*19.,d*3.463));
   vec3 iris=mix(vec3(.462,.052,.012),vec3(.932,.304,.046),.57*ray+.31*(1.-smoothstep(.186,.47,d)));
   iris*=.71+.29*smoothstep(-.51,.23,-p.y);
   iris=mix(iris,vec3(.081,.031,.018),smoothstep(.381,.47,d));
   vec3 c=mix(vec3(.003,.004,.006),iris,smoothstep(.223,.241,d));
   c*=.32+.772*lightAt(n);
   vec3 r=reflect(-v,n);
   float sky=smoothstep(.03,.74,r.y);
   float spec=pow(max(0.,dot(r,normalize(vec3(-.343,.732,-.471)))),42.);
   c+=vec3(.155,.219,.311)*sky*.47+vec3(1.,.964,.894)*spec*1.673;
   gl_FragColor=vec4(fog(c),1.);
  }`,{},{side:T.FrontSide})
 return {down,vanes,bill,eye}
}
export function dynamic(parent,mat,name=''){
 const points=[],uv=[],indices=[],tint=[]
 let geometry=new T.BufferGeometry(),obj=new T.Mesh(geometry,mat),positions
 obj.name=name;obj.frustumCulled=false;parent.add(obj)
 function grid(n,m,fn,reverse=false){
  let off=points.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   let u=i/n,v=j/m,id=points.length/3
   const [p,c,coord]=fn(u,v,id,i,j)
   points.push(p.x,p.y,p.z);uv.push(coord?.[0]??u,coord?.[1]??v)
   if(c?.isColor)tint.push(c.r,c.g,c.b)
   else tint.push(...(c||p.toArray()))
   if(i&&j){
    const a=id-n-2,b=a+1,d=id-1
    if(reverse)indices.push(a,b,d,b,id,d)
    else indices.push(a,d,b,d,id,b)
   }
  }
  return off
 }
 function commit(){
  positions=new T.Float32BufferAttribute(points,3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',positions)
  geometry.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
  return positions
 }
 function flush(){positions.needsUpdate=true;geometry.computeVertexNormals()}
 return {obj,grid,commit,flush}
}
function billShape(head,rows,mat,c){
 const strip=dynamic(head,mat)
 strip.grid(19,rows.length-1,(u,v,index,i,j)=>{
  const [x,y,depth,height]=rows[j]
  return [V(x,y+height*Math.sin(u*tau),depth*Math.cos(tau*u)),new T.Color(c)]
 },true)
 strip.commit()
}
function profile(head,{bill,eye}){
 // Two mandibles, a pale waxy cere and the small gap at the tip.
 billShape(head,[
  [.106,.09,.0083,.0065],[.111,.089,.009212,.00657],[.1196,.0874,.0074,.0052],
  [.124,.0867,.0061,.0048],[.131,.0849,.00448,.00358],[.135,.0829,.00318,.00296],
  [.138,.081,.00206,.00253],[.1396,.0783,.00036,.00041]],bill,0x353235)
 billShape(head,[
  [.108,.0827,.0082,.004],[.116,.08174,.00776,.0029],[.127,.08133,.0053,.0019],
  [.133,.08078,.00338,.00173],[.137,.07991,.0008,.00068]],bill,0x4f4a48)
 const lids=[]
 for(let k of [-1,1]){
  let cere=orb(head, .1149,.0916,k*.00327,.00944,.00402,.00424,0xc8bfb5,bill)
  cere.rotation.z=-.34
  orb(head,.111,.0948,k*.00321,.00624,.00271,.00451,0xb9b3a6,bill)
  let slit=orb(head,.1198,.08949,k*.00751,.00217,.00041,.00051,0x534f46,bill)
  slit.rotation.z=-.36
  line(head,[[.1103,.0851,k*.0082],[.1156,.0841,k*.00782],[.124,.08283,k*.00589],[.131,.08184,k*.00411],[.137,.08018,k*.00174]],.00031,pupil,bill,10)
  let socket=group(head,.0924,.0965,k*.02371)
  socket.rotation.y=k>0?.193:pi-.193
  socket.rotation.x=-.062*k
  const r=.00434
  const iris=dynamic(socket,eye,'Iris')
  iris.grid(20,20,(u,v)=>{
   let x=(u-.5)*2,y=(v-.5)*2,d=x*x+y*y
   return [V(x*r,y*r,.00141+.00209*(1.-d)),V(1,1,1).toArray()]
  },true)
  iris.commit()
  // Elliptical orbital skin and the dark inner margin keep the eye seated.
  let ring=mesh(socket,new T.TorusGeometry(r*1.036,.000579,9,32),bill,0x796858,0,0,.00137)
  ring.scale.y=.964
  mesh(socket,new T.TorusGeometry(r*.952,.000427,8,32),bill,0x322b28,0,.000094,.00186)
  let brow=group(socket,0,0,0)
  let skin=orb(brow,0,0,0,.00577,.00533,.00221,0x575a68,bill)
  const lid=group(socket,0,0,0)
  let lower=orb(lid,0,0,0,.00547,.00396,.00244,0x444650,bill)
  lids.push({skin,lower,iris:iris.obj})
 }
 const eyePos=V(.0924,.0965,0)
 return {eyePos,lids}
}
const shape=[
 // Height, rear edge, breast edge and half breadth of the horizontal sections.
 [-.0577,-.001,.005,.002],[-.0552,-.026,.031,.014],[-.0477,-.052,.061,.0295],
 [-.0312,-.083,.084,.0425],[-.0111,-.107,.095,.048],[.0031,-.109,.099,.0497],
 [.0151,-.085,.0978,.0493],[.0293,-.056,.094,.0468],[.041,-.034,.0921,.0421],
 [.051,-.0047,.092,.0378],[.0617,.018,.0937,.0334],[.0727,.038,.098,.0275],
 [.0832,.0476,.1088,.02471],[.0916,.049,.114,.02486],[.0991,.0497,.1144,.02473],
 [.1081,.0542,.1118,.0228],[.1153,.0611,.1062,.0188],[.1206,.0692,.0991,.01436],
 [.1221,.0758,.093,.009],[.12287,.081,.0867,.0032],[.12302,.0838,.0843,.00036]
]
function spline(list,t){
 const u=clamp(t)*(list.length-1),j=Math.min(list.length-2,Math.floor(u)),f=u-j
 const a=list[Math.max(0,j-1)],b=list[j],c=list[j+1],d=list[Math.min(list.length-1,j+2)]
 return b.map((v,i)=>v+.5*f*(c[i]-a[i]+f*(2*a[i]-5*v+4*c[i]-d[i]+f*(-a[i]+3*v-3*c[i]+d[i]))))
}
export function birdForm(core,mat){
 const body=dynamic(core,mat.down,'Nape, breast and mantle')
 const rest=[],steps=54
 const at=(u,v)=>{
  let [y,a,b,w]=spline(shape,v)
  const x=mix(a,b,(1+Math.cos(tau*u))*.5)
  const z=w*Math.sin(tau*u)*(1.+.058*Math.cos(tau*u))
  return V(x,y,z)
 }
 const add=(p,u,v)=>{
  rest.push({p,weight:s(.004,.082,p.y)*s(-.019,.039,p.x),breath:s(.026,.091,p.x)*(1-s(.013,.062,p.y))})
  return [p,null,[u,v]]
 }
 body.grid(steps,72,(u,v)=>add(at(u,v),u,v))
 // Tiny feather ends break the outline around the breast and head in profile.
 // Their roots use the same skin weights and material coordinates as the neck.
 for(let j=0;j<1157;j++){
  const x=random(),y=.089+.852*random()
  if(y>.55&&(x<.134||x>.866))continue
  const origin=at(x,y)
  const normal=at(x,y+.001).sub(origin).cross(at(x+.001,y).sub(origin)).normalize()
  const size=mix(.97,.43,s(.367,.697,y))
  const len=(.016+random()*.018)*size
  const radius=(.0039+.0032*random())*size
  const height=(.0005+.00093*random())*size
  const twist=(random()-.5)*.0071
  body.grid(2,3,(u,v)=>{
   const a=x+(u-.5)*radius*(.093+.997*s(0,.36,v))+twist*v
   const b=y+(v-.54)*len
   const p=at(a,b)
   p.addScaledVector(normal,height*(1-v*1.466-.207*Math.abs(u-.5)))
   return add(p,a,b)
  })
 }
 const buffer=body.commit()
 const head=group(core)
 const {lids}=profile(head,mat)
 const pivot=V(.071,.084,0),tmp=V(),delta=V()
 const tip=group(head,.1393,.079,0)
 tip.name='Beak'
 const transforms=(x,y,yaw,pitch,blink,breathe)=>{
  head.rotation.set(-.066*yaw,yaw,pitch,'YXZ')
  head.position.copy(pivot).sub(tmp.copy(pivot).applyQuaternion(head.quaternion)).add(delta.set(x,y,0))
  for(let [i,o] of lids.entries()){
   const b=clamp((blink-i*.043)*1.052)
   o.skin.visible=o.lower.visible=b>.008
   o.skin.position.set(0,.00951-.00759*b,.0006+.00161*b)
   o.lower.position.set(0,-.00827+.005679*b,.0006+.00119*b)
   o.iris.visible=b<.969
  }
  for(let i=0;i<rest.length;i++){
   const {p,weight,breath}=rest[i]
   tmp.copy(p).applyQuaternion(head.quaternion).add(head.position).lerp(p,1-weight)
   tmp.x+=breathe*breath*.00118
   tmp.z*=1+.022*breathe*breath
   buffer.setXYZ(i,tmp.x,tmp.y,tmp.z)
  }
  body.flush()
  const attr=body.obj.geometry.attributes.normal
  for(let i=0;i<=72;i++){
   const first=i*(steps+1),end=first+steps
   tmp.fromBufferAttribute(attr,first).add(delta.fromBufferAttribute(attr,end)).normalize()
   attr.setXYZ(first,tmp.x,tmp.y,tmp.z);attr.setXYZ(end,tmp.x,tmp.y,tmp.z)
  }
 }
 return {head,tip,transforms}
}
