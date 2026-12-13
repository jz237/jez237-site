import {T,V,group,rod,mesh,orb,shader,bake,clamp,s,mix,tau,U} from './stage.js'

// Painter's flat. Dimensions are in metres. The centreline follows the actual
// quarter-inch shoulder curve of the pattern. The edge of the brush rides it.
export function shoulder(dy,straight=false){
 const y=253-dy*150,t=clamp((253-y)/37),a=1-t
 const c=straight?159:158.032994923858
 const x=y>=253?mix(c,241,(y-253)/221):straight?mix(c,145,t):
     a*a*a*c+3*a*t*153+t*t*t*145
 return -.8+(.985*x-3)/150
}
export function passAt(t,first){
 // A return lifts from the wall, rolls through the fingers, then sets down.
 const start=first?60.15:612.14
 const windows=first?[[60.15,62.49,.152,.008],[63.08,64.95,.139,-.024],[65.61,67.39,.095,-.047],[68.03,70.3,-.018,-.158]]:
   [[612.14,614.52,-.18,-.083],[615.23,617.56,-.118,-.001],[618.24,620.49,-.029,.073],[621.27,624.56,.038,.145],[625.31,627.7,.111,.187],[628.4,630.47,.143,.193]]
 let [a,b,u,v]=windows[0],i=0
 while(t>b&&i<windows.length-1){
  let next=windows[++i]
  if(t<next[0]){
   const k=s(b,next[0],t)
   return {dy:mix(v,next[2],k),load:0,lift:.026*Math.sin(k*Math.PI),roll:Math.sin(k*Math.PI),edge:v}
  }
  ;[a,b,u,v]=next
 }
 const k=clamp((t-a)/(b-a)),m=s(0,1,k)*.66+k*.34
 const load=s(0,.116,k)*(1-s(.86,1,k))
 const lift=(1-s(start-1.25,start,t))*.035+s(b,b+.45,t)*.041
 const dy=mix(u,v,m),prev=i===0?u:windows[i-1][3]
 return {dy,load,lift,roll:0,edge:first?Math.min(dy,prev):Math.max(dy,prev)}
}
function lathe(g,xy,material,color){
 return mesh(g,new T.LatheGeometry(xy.map(p=>new T.Vector2(...p)),40),material,color,0,0,0)
}
export function signBrush(g){
 const tool=group(g),head=group(tool)
 tool.rotation.order='ZXY'
 const timber=shader(`
 void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  float u=st.x+.004*noise(st*13.);
  float grain=noise(vec2(u*117.,st.y*16.))-.45;
  float worn=smoothstep(.762,.926,noise(st*vec2(31.,111.))+.21*grain)*.57;
  vec3 al=mix(C*vec3(1.15,.97,.86)*(.9+grain*.58),vec3(.27,.097,.034),worn*.78);
  vec3 v=normalize(cameraPosition-P),r=reflect(-v,n);
  vec3 high=vec3(.124,.095,.064)*pow(max(0.,dot(r,normalize(vec3(.23,.9,.45)))),14.);
  float grip=1.-.67*(1.-smoothstep(.05,.089,abs(.488-st.y)));
  gl_FragColor=vec4(fog((lightAt(n)*al+high)*grip),1.);
 }`)
 lathe(tool,[[.002,.063],[.0081,.074],[.0083,.081],[.0076,.091],[.0071,.11],[.00725,.17],[.0067,.184],[.0055,.214],[.0034,.261],[.0022,.278],[.0018,.28],[0,.281]],timber,0x692318)
 for(let [a,b,r] of [[.083,.085,.00814],[.087,.0879,.00798],[.179,.1805,.00712],[.183,.1836,.0068]]){
  rod(tool,[0,a,0],[0,b,0],r,0xab8243,'nickel',r,32)
 }
 // Rolled brass sheet with a nickel surface, two crimp rings and a pair of tacks.
 const ferrule=shader(`
 void main(){
  vec3 eye=normalize(cameraPosition-P),n=normalize(N)*(gl_FrontFacing?1.:-1.);
  vec3 r=reflect(-eye,n);
  float scratch=noise(st*vec2(930.,27.))*.38+noise(st*vec2(19.,164.))*.13;
  float streak=smoothstep(.13,.29,r.y)*(1.-smoothstep(.47,.64,r.y));
  vec3 room=mix(vec3(.048,.052,.063),vec3( .61,.675,.726),smoothstep(-.28,.9,r.y));
  room+=vec3(.169,.126,.073)*exp(-pow(abs(r.x-.42)*5.,2.))+vec3(.973,.88,.72)*streak+.34*vec3(1.,.59,.14)*smoothstep(.53,.8,r.z);
  room*=.63+.43*smoothstep(-.48,.184,r.x)+scratch*.48;
  float dirt=1.-smoothstep(.01,.09,st.y+.04*noise(st*36.));
  vec3 color=mix(room*C,vec3(.48,.228,.036),dirt*.82);
  gl_FragColor=vec4(fog(color*(.57+.44*lightAt(n))),1.);
 }`)
 const stock=lathe(head,[[.0134,.041],[.0138,.0415],[.0137,.0426],[.0132,.043],[.013,.047],[.0124,.054],[.0116,.061],[.0102,.067],[.009,.073],[.00945,.074],[.0094,.075],[.0089,.0756],[.00886,.077],[.0092,.0775],[.0092,.0783],[.0086,.079],[.008,.0795]],ferrule,0xc8c1aa)
 const pos=stock.geometry.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)*mix(.372,1,s(.046,.073,pos.getY(i))))
 pos.needsUpdate=true;stock.geometry.computeVertexNormals()
 for(let side of [-1,1]){
  orb(head,0,.069,.00887*side,.0018,.0018,.00082,0xb6955c,'nickel')
  rod(head,[-.0064,.074,.00447*side],[-.0034,.074,.0076*side],.00037,0x9a8c69,'metal')
 }
 bake(tool);bake(head)
 const hair=shader(`
 uniform float pressure;
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  vec3 eye=normalize(cameraPosition-P);
  float along=st.y;
  float p=st.x+.0017*noise(st*vec2(14.,4.))+.00055*sin(st.y*14.);
  float stria=noise(vec2(p*338.,along*2.))-.46;
  float bundles=noise(vec2(73.*p,along*1.85))-.48;
  float pigment=1.-smoothstep(.456,.83,along+.165*bundles+.069*stria);
  vec3 root=mix(vec3(.041,.017,.006),vec3(.341,.117,.027),1.-along);
  vec3 paint=vec3(.661,.318,.034)*(.89+.215*noise(st*vec2(193.,4.)));
  vec3 al=mix(root,paint,pigment)*(.94+.34*stria+.46*bundles);
  float rim=1.-abs(dot(n,eye));
  float shine=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.14,.86,.5)))),31.);
  float seal=1.-.38*pressure*(1.-smoothstep(.014,.106,along));
  vec3 color=al*lightAt(n)+(.017+.022*rim+.195*shine)*vec3(1.,.783,.448)*(.33+pigment);
  gl_FragColor=vec4(fog(color*seal*(1.-.52*smoothstep(.844,.994,along))),1.);
 }`,{pressure:0})
 const a=108,b=18,geo=new T.BufferGeometry(),uv=[],index=[],coords=[]
 for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
  const u=i/a,d=u*tau,c=Math.cos(d),v=Math.sin(d)
  coords.push([c,v,.67*Math.sin(3*d)+.2*Math.sin(17*d)+.13*Math.sin(38*d)])
  uv.push(u,j/b)
  if(i<a&&j<b){let k=j*(a+1)+i;index.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}
 }
 const p=new T.BufferAttribute(new Float32Array(coords.length*3),3)
 geo.setAttribute('position',p);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
 const bundle=new T.Mesh(geo,hair);g.add(bundle);bundle.frustumCulled=false
 const w=V(.9396,.3423,0)
 tool.flex=(force,dir,lift,t)=>{
  // Brush coordinates place +Y along the handle. Its cross section turns in the grip
  // so the working edge stays square across the sloping stroke on the wall.
  const local=w.clone().applyQuaternion(tool.quaternion.clone().invert())
  head.rotation.y=Math.atan2(-local.z,local.x)
  const rotation=tool.quaternion.clone().multiply(head.quaternion)
  const tip=V(0,1,0).applyQuaternion(rotation),side=V(1,0,0).applyQuaternion(rotation),depth=V(0,0,1).applyQuaternion(rotation)
  hair.uniforms.pressure.value=force
  const flat=1-s(0,.017,lift)
  for(let j=0;j<=b;j++){
   let q=j/b,k=s(0,1,q),arc=4*q*(1-q)
   const ix=tip.x*q*.044+.0013*force*arc
   const iy=tip.y*q*.044-dir*.0053*arc*force
   const iz=tip.z*q*.044*mix(1.,.043+.957*q,flat)
   const W=mix(.0121+force*.0051,.01296,k)+arc*.0014
   const D=mix(.00132+force*.00072,.00475,k)
   for(let i=0;i<=a;i++){
    const n=j*(a+1)+i,[c,v,r]=coords[n]
    const x=W*c*(1.+r*.024),y=D*v
    const ruffle=r*(1.-q)
    const dz=iz+k*(x*side.z+y*depth.z)+y*(1.-k)*(.29+.35*q)
    p.setXYZ(n,ix+x*mix(w.x,side.x,k)+y*depth.x*k,
      iy+x*mix(w.y,side.y,k)+y*depth.y*k+dir*.00116*ruffle, Math.max(dz,-.00059+.00013*ruffle))
   }
  }
  p.needsUpdate=true;geo.computeVertexNormals()
 }
 return tool
}
