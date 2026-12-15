import {T,V,tau,pi,cos,sin,shader,sky,smooth,rail,group,instances,obj,glow,material,ring,lamp,rng} from './atelier.js?v=60'
// Geography stays locked to the mantle throughout the entire succession.
const vs=`varying vec3 local,W;void main(){local=position;W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`
export function eons(scene,u){
 sky(scene,u,`void main(){
 vec3 p=normalize(ray);float neb=fb(p*3.);
 vec3 c=vec3(.019,.049,.134)*neb*neb+stars(p)*1.58;
 float d=length(p-normalize(vec3(-.94,.37,-.87)));
 gl_FragColor=vec4(c+vec3(1.,.64,.34)*(.003/(.0004+d*d)+3.*ramp(.052,.046,d)),1.);`)
 const globe=group(scene)
 let mat=shader(u,vs,`
 varying vec3 local,W;
 void main(){
 vec3 v=normalize(cameraPosition-W),n=normalize(W),p=normalize(local);
 vec3 L=normalize(vec3(-.94,.37,-.87));
 float light=dot(n,L),limb=pow(1.-sat(dot(n,v)),3.);
 float cooling=ramp(1.,11.,t),rain=ramp(6.,15.,t),life=ramp(12.,20.,t),fall=ramp(35.,41.,t);
 float spread=ramp(18.,30.,t);
 float warp=fb(p*3.91+1.7);
 vec3 q=p+vec3(warp,fb(p*4.8),fb(p*2.26))*.21;
 float plate=fb(q*3.64)+.086*fb(p*42.)+.027*noise3(p*233.);
 float water=.32+.217*rain-.063*fall;
 float continent=ramp(water-.002,water+.002,plate);
 float lava=ramp(.11,.004,abs(plate-.51+.053*sin(warp*19.)));
 float mountains=fb(q*32.);
 float ridge=1.-abs(mountains*2.-1.);
 float arid=smoothstep(.39,.7,warp+.146*sin(p.y*16.));
 vec3 desert=mix(vec3(.21,.116,.057),vec3(.75,.49,.28),ridge*ridge);
 vec3 grass=mix(vec3(.026,.089,.044),vec3(.17,.289,.077),mountains);
 vec3 ground=mix(desert,grass,life*(1.-arid)*(1.-fall));
 float ice=ramp(.72,.92,abs(p.y)+.15*mountains+fall*.11)*rain;
 ground=mix(ground,vec3(.79,.85,.94),ice);
 vec3 seas=mix(vec3(.003,.022,.071),vec3(.018,.31,.35),ramp(water-.064,water,plate));
 vec3 albedo=mix(ground,mix(seas,ground,continent),rain);
 vec3 pn=normalize(n-.07*continent*(vec3(noise3(p*117.),noise3(p*105.),mountains)-.5));
 float solar=pow(sat(dot(pn,L)),.79)+.19*rain*(1.-spread)*(.5+.5*n.y);
 vec3 c=albedo*(vec3(1.56,1.29,1.17)*solar+vec3(.058,.114,.19))*(.63+.72*ridge);
 c+=rain*(1.-continent)*vec3(2.,1.63,1.28)*pow(sat(dot(normalize(L+v),n)),139.);
 c+=vec3(3.45,.365,.018)*pow(lava,3.)*(.13+noise3(q*78.+t*.28))*(1.-cooling);
 vec3 wind=p*9.;wind.xz*=rot(t*.019+.126*sin(p.y*8.));
 float cloud=ramp(.556,.754,fb(wind+warp*2.6)+.13*fb(wind*6.))*rain;
 c*=1.-.46*cloud;
 // The road network begins on coastlines, linking towns and orbital tethers.
 vec2 xy=vec2(atan(p.x,p.z),asin(p.y));
 vec2 h=xy-vec2(.04,.11);
 float ring=length(h),az=atan(h.y,h.x);
 float roads=pow(.5+.5*cos(64.*ring),83.)+.69*pow(.5+.5*cos(24.*az),130.)*ramp(.58,.09,ring);
 float arms=pow(.5+.5*cos(6.*az),72.)*ramp(.81,.39,ring);
 float circuit=(roads*ramp(.64,.49,ring)+arms+exp(-abs(ring-.46)*333.))*ramp(.045,.11,ring);
 float street=pow(max(.0,noise3(floor(vec3(xy*830.,1.)))),6.);
 float towns=ramp(.51,.79,fb(p*19.)+.21*noise3(p*237.))*ramp(.66,.53,plate)*continent;
 float branch=ramp(.89,.08,ring);
 float city=(street+.016)*towns*3.3+circuit*(.083+street*.92)*ramp(20.,30.,t);
 float ignite=ramp(1.05,1.24,spread+branch*.45+.33*noise3(p*8.));
 float extinction=ramp(.16,.56,fall-.46*noise3(p*6.)+.21*p.x);
 c+=vec3(1.93,.69,.16)*city*(1.-extinction)*ignite*(1.-.91*solar);
 c=mix(c,vec3(.9,.95,1.06)*(.041+1.33*solar),cloud*.77);
 c+=mix(vec3(1.,.21,.027),vec3(.082,.39,1.),rain)*limb*(.14+1.21*ramp(-.51,.15,light));
 c+=vec3(.16,.39,.89)*pow(limb,5.)*ramp(-.49,.32,light);
 gl_FragColor=vec4(c,1.);`)
 obj(globe,new T.SphereGeometry(6,196,128),mat)
 obj(globe,new T.SphereGeometry(6.32,140,82),shader(u,vs,`
 varying vec3 W,local;
 void main(){
 vec3 v=normalize(cameraPosition-W),n=normalize(W);
 float r=length(cross(cameraPosition,v));
 float h=exp(-13.*abs(r-6.));
 gl_FragColor=vec4(mix(vec3(1.,.23,.04),vec3(.15,.52,1.),ramp(3.,11.,t))*h*1.24*ramp(-.38,.36,dot(n,normalize(vec3(-.94,.37,-.87)))),1.);`,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide}))
 const belt=group(scene),R=rng(29),m=material(0xae845d)
 for(let i=0;i<3;i++)ring(belt,7+i*.19,.01,m)
 let satellites=instances(belt,new T.BoxGeometry(),m,280,(o,i)=>{
 let a=i*tau/280;o.rotation.z=a;o.position.set(7.19*cos(a),7.19*sin(a),0);o.scale.set(i%7?.16:.54,.038,.09)})
 let beacon=instances(belt,new T.IcosahedronGeometry(.025),glow(0xffbc64),48,(o,i)=>{let a=i*tau/48;o.position.set(7.51*cos(a),7.51*sin(a),0)})
 return t=>{
 globe.rotation.y=-1.1+1.05*smooth(t,0,26)+.21*sin(.21*t)
 belt.rotation.set(1.27,.29,t*.15,'XYZ');belt.scale.setScalar(.756+.244*smooth(t,21,29));belt.visible=t>22;beacon.visible=t<36
 return rail(t,[[0,1,3,21,0,0,0,.21],[7,4,6,10,0,1,0,-.1],[16,-5,3,9,-2,1,2,-.43],[22,-4,1,11,0,1,0,.06],[29,1,1,12,.6,1,1,.07],[34,3,.8,10,0,.71,3,-.11],[39,2,1,8.2,0,.5,5,.04],[44,1,1,6.14,.95,.91,5.63,0]])
 }
}
