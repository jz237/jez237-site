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
// Pressure and direction share the tip's clock. The last painter works two
// sections back into the wet paint. The other returns clear the wall.
const laying=[[60.15,62.49,.152,.008],[63.08,64.95,.139,-.024],[65.61,67.39,.095,-.047],[68.03,70.3,-.018,-.158]]
const restoring=[[612.14,614.52,-.18,-.083],[615.23,617.56,-.118,-.001],[618.24,620.49,-.029,.073],
 [621.55,624.46,.038,.145],[625.53,627.7,.111,.187],[628.4,630.47,.143,.193]]
export function passAt(t,first){
 const windows=first?laying:restoring, start=windows[0][0]
 let [a,b,u,v]=windows[0],i=0
 while(t>b&&i<windows.length-1){
  let next=windows[++i]
  if(t<next[0]){
   const k=clamp((t-b)/(next[0]-b)),m=s(0,1,k)
   const drag=!first&&(i===3||i===4)
   // Unweight at the turn, carry a smaller bead back across the filled area,
   // then unload before pulling the long side again. The paint stays behind.
   if(drag){
    const load=.713*s(.018,.344,k)*(1-s(.661,.986,k))
    return {dy:mix(v,next[2],m),load,lift:0,roll:0,dir:-1,edge:v}
   }
   const roll=Math.sin(m*Math.PI)
   return {dy:mix(v,next[2],m),load:0,lift:.026*roll,roll,dir:Math.sign(next[2]-v),edge:v}
  }
  ;[a,b,u,v]=next
 }
 const k=clamp((t-a)/(b-a)),m=s(0,1,k)*.84+k*.16
 const load=s(0,.161,k)*(1-s(.797,1,k))
 const lift=(1-s(start-1.25,start,t))*.035+s(b,b+.45,t)*.041
 const dy=mix(u,v,m),prev=i===0?u:windows[i-1][3]
 return {dy,load,lift,roll:0,dir:Math.sign(v-u),edge:first?Math.min(dy,prev):Math.max(dy,prev)}
}
function lathe(g,xy,material,color){
 return mesh(g,new T.LatheGeometry(xy.map(p=>new T.Vector2(...p)),40),material,color,0,0,0)
}
export function signBrush(g){
 const tool=group(g),head=group(tool)
 tool.rotation.order='ZXY'
 const pads=[V(),V(),V()]
 tool.touch=p=>{
  for(let [i,name] of ['thumb_03_l','index_03_l','middle_03_l'].entries()){
   pads[i].copy(p.end[name]).sub(p.rest[name]).multiplyScalar(.68)
    .applyQuaternion(p.ori[name]).add(p.at[name]).applyQuaternion(p.g.quaternion).add(p.g.position)
  }
 }
 const contact=`
 uniform vec3 pads[3];
 float gripShade(){
  float light=1.;
  for(int i=0;i<3;i++){
   vec3 d=P-pads[i];
   light*=1.-.61*exp(-dot(d,d)*4100.);
  }
  return light;
 }`
 const timber=shader(contact+`
 void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  float u=st.x+.004*noise(st*13.);
  float grain=noise(vec2(u*117.,st.y*16.))-.45;
  float worn=smoothstep(.762,.926,noise(st*vec2(31.,111.))+.21*grain)*.57;
  vec3 al=mix(C*vec3(1.15,.97,.86)*(.9+grain*.58),vec3(.27,.097,.034),worn*.78);
  vec3 v=normalize(cameraPosition-P),r=reflect(-v,n);
  vec3 high=vec3(.124,.095,.064)*pow(max(0.,dot(r,normalize(vec3(.23,.9,.45)))),14.);
  float grip=gripShade();
  gl_FragColor=vec4(fog((lightAt(n)*al+high)*grip),1.);
 }`,{pads})
 lathe(tool,[[.002,.063],[.0081,.074],[.0083,.081],[.0076,.091],[.0071,.11],[.00725,.17],[.0067,.184],[.0055,.214],[.0034,.261],[.0022,.278],[.0018,.28],[0,.281]],timber,0x692318)
 for(let [a,b,r] of [[.083,.085,.00814],[.087,.0879,.00798],[.179,.1805,.00712],[.183,.1836,.0068]]){
  rod(tool,[0,a,0],[0,b,0],r,0xab8243,'nickel',r,32)
 }
 // Rolled brass sheet with a nickel surface, two crimp rings and a pair of tacks.
 const ferrule=shader(contact+`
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
  gl_FragColor=vec4(fog(color*gripShade()*(.57+.44*lightAt(n))),1.);
 }`,{pads})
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
  float tip=1.-smoothstep(.002,.267,along);
  float lock=noise(vec2(34.*p,along*2.3))-.51;
  float pigment=1.-smoothstep(.262,.738,along+.234*bundles+.105*stria+.133*lock);
  vec3 root=mix(vec3(.041,.017,.006),vec3(.341,.117,.027),1.-along);
  vec3 paint=vec3(.616,.264,.023)*(.86+.235*noise(st*vec2(193.,4.)));
  paint*=.958+.273*lock+.237*bundles+.046*sin(p*1378.+lock*8.+along*3.);
  vec3 al=mix(root,paint,pigment)*(.94+.34*stria+.46*bundles);
  float rim=1.-abs(dot(n,eye));
  float shine=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.14,.86,.5)))),31.);
  float seal=1.-.48*pressure*(1.-smoothstep(.005,.138,along))-.082*tip;
  seal*=1.-.19*tip*smoothstep(.01,.41,abs(lock));
  vec3 color=al*lightAt(n)+(.013+.022*rim+.153*shine)*vec3(1.,.783,.448)*(.33+pigment);
  color+=vec3(.112,.073,.036)*pigment*shine*(.59+stria);
  gl_FragColor=vec4(fog(color*seal*(1.-.52*smoothstep(.844,.994,along))),1.);
 }`,{pressure:0})
 const a=128,b=28,geo=new T.BufferGeometry(),uv=[],index=[],coords=[]
 for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
  const u=i/a,d=u*tau,c=Math.cos(d),v=Math.sin(d)
  coords.push([c,v,.67*Math.sin(3*d)+.2*Math.sin(17*d)+.13*Math.sin(38*d)])
  uv.push(u,j/b)
  if(i<a&&j<b){let k=j*(a+1)+i;index.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}
 }
 const p=new T.BufferAttribute(new Float32Array(coords.length*3),3)
 geo.setAttribute('position',p);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
 const bundle=new T.Mesh(geo,hair);g.add(bundle);bundle.frustumCulled=false
 bundle.name='Loaded flat';tool.name='Brush stock'
 const across=V(.9396,.3423,0).normalize()
 const up=V(-across.y,across.x,0)
 // The lip in contact with the wall is the fixed reference. Integrate back
 // from there to the ferrule in equal lengths, using a smooth turn from the
 // stroke's tangent to the axis of the wood. This also works on arbitrary
 // seeks. Pressure releases without changing the length of the fibres.
 const tangent=V(),rib=V(),thin=V(),center=V()
 const length=.0426
 tool.flex=(force,dir,lift)=>{
  const local=across.clone().applyQuaternion(tool.quaternion.clone().invert())
  head.rotation.y=Math.atan2(-local.z,local.x)
  const shaft=V(0,1,0).applyQuaternion(tool.quaternion)
  const toHeel=up.clone().multiplyScalar(dir)
  const angle=Math.acos(clamp(shaft.dot(toHeel),-1,1))
  const turn=toHeel.addScaledVector(shaft,-Math.cos(angle)).normalize()
  hair.uniforms.pressure.value=force
  function takeSection(q){
   const phase=angle*(1.-Math.pow(1-force,1.7))*(1.-s(0,.856,q))*(1.-.264*q)
   tangent.copy(shaft).multiplyScalar(Math.cos(phase)).addScaledVector(turn,Math.sin(phase))
  }
  center.set(0,0,-.00066*(1.-s(0,.006,lift)))
  for(let j=0;j<=b;j++){
   let q=j/b,k=s(0,1,q),arc=4*q*(1-q)
   if(j>0){
    takeSection((j-.5)/b)
    center.addScaledVector(tangent,length/b)
   }
   takeSection(q)
   // Even on a lightly loaded return the whole cut edge touches brick.
   const heel=s(0,.86,q)
   rib.copy(across).addScaledVector(tangent,-across.dot(tangent)*mix(heel,1.,s(0,.007,lift))).normalize()
   thin.crossVectors(rib,tangent).normalize()
   const W=mix(.01216+force*.00416,.01298,k)+arc*.00094
   const D=mix(.00264-force*.00193,.00474,k)*s(0,.069,q)
   const end=(1-q)**4
   for(let i=0;i<=a;i++){
    const n=j*(a+1)+i,[c,v,r]=coords[n]
    const x=W*c*(1.+r*.015*(1.-q)),z=D*v
    const fray=end*(.00082*r+.00021*Math.sin(c*53.3)+.00036*c*c)
    const dz=center.z+x*rib.z+z*thin.z+fray*tangent.z
    p.setXYZ(n,center.x+x*rib.x+z*thin.x+fray*tangent.x,
      center.y+x*rib.y+z*thin.y+fray*tangent.y, Math.max(dz,-.000695-lift))
   }
  }
  // The stock, handle and hand solver use precisely the same shifted heel.
  tool.position.copy(center).addScaledVector(shaft,-length)
  p.needsUpdate=true;geo.computeVertexNormals()
 }
 return tool
}
