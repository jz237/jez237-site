// The Tarnish. The pilot follows a seam across one solid piece of cuprite.
// Even at the widest angle the planet stays bolted to the same spot.
import {T,V,pi,tau,cos,sin,smooth,obj,group,material,instances,shader,rng,sky,clouds} from './atelier.js?v=70'
import {wheel,bolt,polar,bar,band,ball,rim,batch,gold,brass,steel,ink,dial,bronze} from './forge.js?v=70'
import {landMesh,pilot} from './relief.js?v=70'
import {landmark,seam,assay} from './ore.js?v=70'
import {echo} from './echo.js?v=70'

const sun='const vec3 light=vec3(-.714,.643,.278);'
function deposit(body,u){
 const skin=shader(u,`
 attribute float exposure;attribute vec3 seams;varying float daylight;varying vec3 loc,w,N,tag;
 void main(){loc=position;tag=seams;daylight=exposure;N=mat3(modelMatrix)*normal;
 vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 `varying float daylight;varying vec3 loc,w,N,tag;
 ${sun}
 void main(){
 vec3 v=cameraPosition-w;float l=length(v);v/=l;
 vec3 n=normalize(N),outward=normalize(loc);
 float grain=fb(loc*18.),micro=noise3(loc*183.),plume=fb(loc*4.55+tag.y*.94);
 float h=length(loc)-6.,salt=sat((h-.105)*1.4);
 float bed=h+grain*.055+.14*plume+.007*micro;
 float stratum=sin(bed*105.)*.14+.15*sin(34.*bed+.6);
 vec3 ddx=dFdx(w),ddy=dFdy(w);
 vec3 a=cross(ddy,n),b=cross(n,ddx);float det=dot(ddx,a);
 float split0=noise3(loc*7.43+vec3(.28*plume,grain*.1,0.));
 float scar=abs(split0-.48);
 float cut=exp(-64.*scar);
 float rake=sin(bed*191.+grain*7.3+plume*12.9);
 float crags=.0105*grain+.00082*micro+.0031*stratum-.0037*cut+.00047*rake;
 vec3 detail=dFdx(crags)*a+dFdy(crags)*b;
 n=normalize(n-sign(det)*detail/(.00000001+abs(det))*.82);
 vec3 cu=mix(vec3(.067,.012,.006),vec3(.51,.195,.038),sat(tag.y*.73+.48*grain+stratum));
 float ox=smoothstep(.39,.76,.37*tag.x+.31*plume+.45*grain+stratum*.57+salt*.16);
 vec3 rock=mix(cu,mix(vec3(.004,.046,.041),vec3(.027,.235,.17),sat(.18+.75*tag.x+.22*stratum)),ox);
 float ic=smoothstep(1.65,2.38,h+grain*.18+plume*.17);
 rock=mix(rock,vec3(.31,.43,.34),ic*.61);rock*=.48+.69*grain+.27*micro;
 float occ=.38+.62*smoothstep(-.06,1.31,h+grain*.41);
 float facing=dot(outward,light);float sunlit=smoothstep(-.18,.21,facing)*(.018+.982*daylight);
 float fres=pow(max(0.,1.-dot(n,v)),3.);
 float R=pow(max(dot(n,normalize(v+light)),0.),mix(52.,15.,ox));
 vec3 col=rock*((vec3(.21,.38,.51)*(.43+.23*sunlit)+vec3(2.81,2.09,1.34)*max(dot(n,light),0.)*sunlit)*occ);
 col+=sunlit*vec3(1.,.73,.42)*R*(.68+1.4*fres)*(.065+.36*occ);
 col+=vec3(.009,.058,.069)*max(0.,-dot(n,light))*(.46+.54*sunlit);
 float line=6.10*loc.x/length(loc); float t0=atan(loc.z,loc.y);
 float d=abs(line-(.435*sin(4.*t0+.5)+.214*sin(9.*t0-.17)+.081*sin(17.*t0)));
 float channel=exp(-d*6.45-h*2.9);
 col*=1.-.36*cut;
 col+=vec3(.68,.23,.037)*cut*pow(sat(grain+.12),3.)*(.15+R+sunlit*.53);
 col+=vec3(.78,.267,.032)*channel*(.3+.47*grain);
 col+=vec3(.17,.079,.027)*exp(-d*1.62-h*.62)*sat(.2+.53*micro+.43*dot(n,-loc))*occ;
 col+=vec3(.057,.236,.233)*pow(sat(.051+micro*.58+.47*grain),9.)*(.27+.81*fres);
 float fog=1.-exp(-max(l-.45,0.)*.20);
 col=mix(col,vec3(.031,.096,.137)+vec3(.4,.19,.048)*pow(max(dot(-v,light),0.),4.),fog*ramp(16.,6.78,length(cameraPosition))*.92);
 col+=vec3(.093,.36,.38)*exp(-7.*abs(dot(v,outward)))*sat(l*.11)*sunlit*ramp(45.,13.,l);
 gl_FragColor=vec4(col,1.);`)
 obj(body,landMesh(),skin)
 // Warm highly reflective rivulet at the bottom of the rift.
 const liquid=shader(u,`
 varying vec3 W;void main(){W=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 `varying vec3 W; ${sun}
 void main(){
 vec3 v=normalize(cameraPosition-W);
 float f=fb(W*vec3(63.,11.,10.)+vec3(0.,0.,-t*.57));
 vec3 n=normalize(normalize(W)+.28*vec3(f-.5,0.,noise3(W*94.+t*.23)-.5));
 float r=dot(n,v);float root=pow(1.-abs(r),3.);
 vec3 hue=mix(vec3(.47,.12,.007),vec3(3.55,1.27,.15),smoothstep(.24,.72,f));
 hue+=vec3(2.2,1.21,.52)*pow(max(dot(n,normalize(light+v)),0.),33.);
 gl_FragColor=vec4(mix(hue,vec3(.13,.25,.31),root*.73),1.);`,{side:T.DoubleSide})
 const p=[],ix=[]
 for(let i=0;i<=1060;i++){
  let t=i*tau/1060
  for(let side of [-1,1]){
   let x=(seam(t)+side*(.143+.038*sin(t*19+.68)+.018*sin(t*49)))/6.1,f=Math.sqrt(1-x*x)
   p.push(6.063*x,6.063*f*cos(t),6.063*f*sin(t))
  }
  if(i){let q=i*2;ix.push(q-2,q,q-1,q-1,q,q+1)}
 }
 let stream=new T.BufferGeometry
 stream.setAttribute('position',new T.Float32BufferAttribute(p,3));stream.setIndex(ix);obj(body,stream,liquid)
}
function escapement(scene,pearl,R){
 const shelf=group(scene),r=188,axle=2.2764*r+4,depth=3.24*r
 function train(x,y,n,metal,skip=false){
  const gear=new T.Group(),a=n*.06,h=a-.377
  wheel(gear,n,metal,.12,false,skip?7:-1)
  band(gear,h,.075,.064,.023,bronze);rim(gear,h,.009,.065,gold)
  for(let i=0;i<n;i++){
   let b=polar(gear,i*tau/n)
   bar(b,i%3===0?gold:ink,a-.225,0,.063,.089,.01,.012)
   if(i%3===0){
    bolt(b,h+.03,0,.079,.023)
    bar(b,bronze,.64*h,0,-.032,.794*h,.023,.119)
    bar(b,steel,.64*h,0,.032,.71*h,.016,.036)
   }
  }
  band(gear,a*.41,.087,.11,.035,dial);rim(gear,a*.398,.013,.096,gold)
  band(gear,.214,.26,.34,-.098,ink);rim(gear,.182,.019,.108,steel)
  if(n===36){
   band(gear,.357,.138,.21,.14,dial);rim(gear,.417,.016,.248,gold)
   band(gear,1.08,.064,.12,-.015,bronze);rim(gear,1.08,.016,.058,brass)
   band(gear,1.45,.074,.13,-.012,dial);rim(gear,1.41,.017,.062,steel)
   band(gear,.86,.047,.15,0,steel)
   for(let i=0;i<12;i++){
    const f=polar(gear,tau*i/12)
    bolt(f,.57,0,.095,.058);bolt(f,1.06,0,.064,.045);bolt(f,1.435,0,.077,.043)
    if(i%2===0)for(let q of [-1,1]){const h=group(f,1.17,q*.065,.092);bar(h,brass,.291,0,0,.68,.047,.025);h.rotation.z=q*.43}
    bar(f,gold,.22,0,.24,.28,.028,.05)
   }
   ball(gear,ink,0,0,.217,.184).scale.z=.11
   rim(gear,.159,.028,.289,brass)
  }
  for(const b of batch(gear).sets)b.userData.shared=b.userData.original=true
  gear.position.set(x,y,0);gear.scale.setScalar(r);shelf.add(gear)
  return gear
 }
 const centre=train(0,-axle,36,brass,true)
 const satellites=[]
 for(let i=0;i<5;i++){
  const a=(i-2)*pi/3
  satellites.push(train(depth*sin(a),-axle-depth*cos(a),18,i%2===0?bronze:steel))
 }
 const hull=new T.Group()
 for(let i=0;i<5;i++){
  let x=polar(hull,5*pi/6+i*pi/3)
  bar(x,ink,343,0,-14,695,77,47)
  for(let sign of [-1,1])bar(x,brass,340,sign*31,12,690,3.9,10)
  bolt(x,depth+51,0,22,19)
 }
 const bridge=polar(hull,5*pi/6)
 band(bridge,depth,44,38,13,bronze,4*pi/3);rim(bridge,depth,7,42,brass,4*pi/3)
 for(let i=0;i<90;i++){
  let arm=polar(bridge,i*pi*4/270)
  bar(arm,gold,depth,0,38,i%5?11:35,2,5)
 }
 for(const b of batch(hull).sets)b.userData.shared=b.userData.original=true
 hull.position.set(0,-axle,-110);shelf.add(hull)
 const rough=material(0xffffff,.36,.63);rough.flatShading=true;rough.envMapIntensity=.33
 const crust=instances(pearl,new T.DodecahedronGeometry(1,0),rough,1080,(o,i)=>{
  let x=(R()-.5)*18,z=(R()-.5)*19
  const l=Math.hypot(x,z),h=Math.min(1,4.9/l)*(R()**2*.81+.06)
  o.position.set(x,-3.33+Math.max(0,5.85-l)*.38,z);o.scale.set(h*2.02,h*.9,h*1.78)
  o.rotation.set(R()*pi,R()*pi,R()*pi);return [0x50200a,0x297672,0x955c2b,0x17483f][i%4]
 })
 // The gears are hidden by the planet at the point of emergence.
 return s=>{
  shelf.visible=crust.visible=s>46.875
  const angle=-.72*smooth(s,67,86.8)
  centre.rotation.z=angle+pi*.5
  pearl.rotation.z=angle;pearl.position.set(-axle*sin(angle),axle*(cos(angle)-1),0)
  for(const g of satellites)g.rotation.z=-angle*2
 }
}
export function verdigris(scene,u){
 const R=rng(2781),planet=group(scene)
 scene.environmentIntensity=.51
 const sunKey=new T.DirectionalLight(0xffd596,3.37);sunKey.position.set(-.714,.643,.278);scene.add(sunKey)
 const returnKey=new T.DirectionalLight(0x80d3ff,1.82);returnKey.position.set(.3,.17,-.79);scene.add(returnKey)
 const cold=new T.DirectionalLight(0xa3bede,1.38);cold.position.set(.65,-.21,.52);scene.add(cold)
 sky(scene,u,`${sun}
 void main(){
 vec3 d=normalize(ray);float v=max(0.,dot(light,d));float dist=length(cameraPosition);
 float b=fb(d*2.+vec3(1.,4.,13.))*.72+.72*fb(d*6.+vec3(2.,1.,5.))-.46;
 float strip=exp(-8.*abs(d.y-d.x*.3+.1));
 vec3 c=vec3(.002,.0023,.009)+stars(d)*1.34+stars(d.yzx*1.81)*.76+pow(max(0.,b),2.)*strip*vec3(.26,.49,.53);
 float gas=ramp(15.,6.59,dist);float elev=dot(d,normalize(cameraPosition));
 float haze=exp(-max(elev+.227,0.)*2.64);
 c=mix(c,mix(vec3(.031,.068,.111),vec3(.144,.326,.394),haze),gas*(.64+.35*haze));
 c+=vec3(.065,.08,.097)*pow(v,6.)+vec3(.52,.31,.13)*pow(v,48.)+vec3(5.,3.,1.5)*smoothstep(.99958,.99965,v);
 gl_FragColor=vec4(c,1.);`)
 deposit(planet,u)
 const yAxis=new V(0,1,0)
 // Fan cleavage groups out of the walls along strata. Their breadth
 // and inclination follow local weathering, not a uniform field of cones.
 const heights=shader(u,`
 varying vec3 rock,tint,N;
 void main(){
  vec4 w=instanceMatrix*vec4(position,1.);
  mat3 m=mat3(instanceMatrix);
  N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  rock=w.xyz;tint=instanceColor;
  gl_Position=projectionMatrix*modelViewMatrix*w;
 }`,`
 varying vec3 rock,tint,N;
 ${sun}
 void main(){
  vec3 face=normalize(cross(dFdx(rock),dFdy(rock)));
  vec3 n=normalize(mix(face,N,.41));
  vec3 rad=normalize(rock),eye=cameraPosition-rock;
  float dist=length(eye);vec3 V=eye/max(dist,.001);
  float strata=fb(rock*17.);
  float mica=noise3(rock*179.);
  float crack=exp(-72.*abs(.52-noise3(rock*25.+.17*strata)));
  float glow=pow(max(0.,dot(light,rad)),.46);
  float edge=pow(sat(1.-abs(dot(n,V))),3.);
  float polish=pow(sat(dot(n,normalize(light+V))),23.);
  float bed=length(rock)-6.;
  float slope=ramp(-.36,.56,dot(n,rad));
  vec3 crust=mix(tint,vec3(.12,.22,.138),.44*strata);
  vec3 fill=vec3(.31,.39,.54)*(.23+.58*slope)+vec3(2.65,1.92,1.48)*max(0.,dot(light,n))*glow;
  vec3 color=crust*fill*(.17+.83*slope)*(.37+.75*strata+.41*mica);
  color+=vec3(.36,.098,.016)*crack*strata*glow+.06*vec3(.11,.28,.46)*edge;
  color+=vec3(.97,.64,.28)*glow*polish*(.08+.46*mica);
  color+=vec3(.063,.026,.0043)*ramp(.5,-.2,bed);
  float fog=(1.-exp(-.2*max(0.,dist-.42)))*ramp(16.,6.72,length(cameraPosition));
  gl_FragColor=vec4(mix(color,vec3(.031,.096,.137),.91*fog),1.);`)
 const chips=new T.IcosahedronGeometry(1,1),pts=chips.attributes.position
 for(let j=0;j<pts.count;j++){
  const x=pts.getX(j),y=pts.getY(j),z=pts.getZ(j)
  pts.setXYZ(j,x*(.84-.19*y)+.08*cos(30*z),Math.min(y,.69+.29*x)+.09*sin(x*17+z*7),z+.07*sin(x*15-y*7))
 }
 let origin,angle,shade,spread
 instances(planet,chips,heights,5376,(o,i)=>{
  if(i%7===0){
   const theta=i%9===4?R()*tau:-.63+R()*2.6
   const edge=(R()<.5?1:-1)*(.59+R()**1.6*2.71)
   origin=new V().fromArray(landmark(theta,edge,-.036))
   angle=.73*sin(theta*21+edge*4.5)
   spread=.038+.17*R()**2
   shade=[0x225856,0x0d4a48,0x1d5253,0x291310,0x944321,0x2b6354][Math.floor(R()*6)]
  }
  const w=spread*(.32+R()*.6),ht=w*(.75+1.88*R())
  o.position.copy(origin)
  o.quaternion.setFromUnitVectors(yAxis,o.position.clone().normalize());o.translateX(spread*(R()-.5)*1.78);o.translateZ(spread*(R()-.5)*1.18)
  const root=o.position.normalize(),surface=assay(root.x,root.y,root.z)[0]
  root.multiplyScalar(surface-.33*w-.011)
  o.rotateZ(angle+R()*.27);o.rotateY(R()*tau);o.scale.set(w,ht,w*(.42+R()*.62))
  return shade
 })
 const turn=escapement(scene,planet,R)
 const witness=echo(scene,u,...landmark(.139,.421,-.024),.91,-.35)
 clouds(planet,u,2210,(add,i)=>{
  const p=landmark(-.3+1.8*R(),(R()-.5)*1.68,.82*R()+.009)
  add(...p,i%5?0xfbaa44:0x99d8ff,R()*1.28,.008*R()+.002,R()*13)
 },'p+=.044*vec3(sin(seed+t*.4),cos(seed+t*.6),sin(seed+t*.1));b*=ramp(13.,7.1,length(cameraPosition));')
 const v=new V(),tmp=new V(),horiz=new V(1,0,0)
 return (s,camera)=>{
  const pose=pilot(s)
  camera.near=Math.max(.009,pose[8]*.0008);camera.far=5200
  camera.up.crossVectors(horiz,v.fromArray(pose,3).sub(tmp.fromArray(pose))).normalize()
  witness(s-28,pose,s>15&&s<54)
  turn(s)
  return pose
 }
}
