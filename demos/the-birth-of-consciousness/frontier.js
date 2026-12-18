import {T,V,C,rand,random,sin,cos,pi,tau,group,put,shader,flat,metal,star,ring,rod,cube,batch,path} from './photon.js'
import {deep,cloud,spiral,blue,gold} from './atlas.js'
import {smooth} from './memory.js'
function furnace(root,hot){
 let a=group(root),core=put(a,new T.SphereGeometry(2,72,48),shader(`
 varying vec3 p,v,n;void main(){p=position; vec4 q=modelViewMatrix*vec4(p,1.);v=-q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}`,`
 varying vec3 p,v,n;
 void main(){float rim=1.-abs(dot(normalize(v),normalize(n)));
 float f=fb(p.xy*6.+p.z*1.4+sec*.24);float h=fb(p.yz*14.+f*5.+p.x);
 vec3 c=${hot?'vec3(1.,.37,.043)*(.32+pow(f,3.)*4.+h*h*4.)':'vec3(.0001,.00005,.0003)'};
 gl_FragColor=vec4(c+pow(rim,7.)*vec3(2.,.44,.035),1.);}`))
 if(hot){
 star(a,gold,12,0,0,-.16)
 let l=new T.PointLight(0xffb558,146,21);a.add(l)
 }else{
 let plane=group(a)
 put(plane,new T.RingGeometry(2.03,9,162,8),shader(`
 varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 varying vec2 p;void main(){
 float r=length(p),a=atan(p.y,p.x)+sec*2./r+13./r;
 vec2 d=vec2(sin(a),cos(a));float h=fb(d*1.6+vec2(1.,5.)*r);
 float f=pow(h,2.3)*8.*(.62+.38*cos(49.*r+3.*h));
 gl_FragColor=vec4(mix(vec3(1.,.17,.02),vec3(1.,.85,.47),h*h)*f*exp(-.44*(r-2.))*(1.-smoothstep(6.,9.,r)),1.);}`,{},{depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 plane.rotation.set(1.37,.03,-.17)
 for(let j=0;j<5;j++){
 let h=ring(a,2.014+.044*j,.009,flat(j%2?0xffbd6b:0xff7034,2));h.rotation.x=.032*j
 }
 }
 return a
}
export function abyss(i){
 let scene=deep(i),g=group(scene),a=furnace(g,false),twin=i===11,b=twin?furnace(g,false):null
 let jets=cloud(g,true),spark=cloud(g)
 for(let i=0;i<(twin?600:2400);i++){
 let t=random()**1.4,k=i%2?1:-1,y=k*(t*34+1.8),x=rand(.12+t)+sin(y*.6)*t
 jets.add(x,y,rand(t),blue,.29+random(1.4),.09)
 spark.add(x,y,rand(t),0xd3edff,.071,1.4)}
 const jetGroup=jets.end(),sparks=spark.end()
 g.rotation.z=twin?-.15:-.68
 let lens=star(g,blue,11,0,0,-2)
 return {scene,route:path(twin?[[0,-14,9,32,0,0,0],[.46,2,4,22,0,0,0],[.75,0,-2,15,0,0,0],[1,0,0,20,0,0,0]]:[[0,3,1,34,0,3,0],[.42,-7,4,14,0,0,0],[.67,-1,-1,8,0,0,0],[1,3,1,12,0,0,0]]),step(u,s){
 if(twin){
 const d=6.8*(1-smooth(.24,.87,u)),r=s*.42+u**4*6
 jetGroup.scale.setScalar(.001+smooth(.76,.93,u));sparks.scale.copy(jetGroup.scale);a.position.set(d*cos(r),d*sin(r),0);b.position.copy(a.position).negate()
 b.rotation.z=1.16;b.visible=d>.16;lens.scale.setScalar(6+25*smooth(.74,.94,u))
 }else g.rotation.z=-.74+.38*sin(.21*s)
 }}
}
export function shell(){
 let scene=deep(8),c=furnace(scene,true),shells=group(scene)
 let plates=batch(shells,cube(),metal(0xffffff,.63)),lit=batch(shells,cube(),flat(0xffffff,1.5))
 for(let i=-13;i<=13;i++){
 let b=i*.105,r=7*cos(b),n=Math.floor(48*cos(b))
 for(let j=0;j<n;j++){
 let a=tau*j/n
 if(cos(a)>.22&&Math.abs(b)<.68||random()<.22)continue
 let d=random()<.24?random(3.2):0,rot=new T.Quaternion().setFromEuler(new T.Euler(-b+rand(d*.22),a,rand(d*.15),'YXZ'))
 let pos=V((r+d)*sin(a),(7+d)*sin(b),(r+d)*cos(a))
 function box(batch,x,y,z,s,col){batch.add(V(x,y,z).applyQuaternion(rot).add(pos),s,col,rot)}
 box(plates,0,0,0,[.81,.65,.14],0x63788e)
 box(plates,0,0,.09,[.72,.54,.08],0x162941)
 for(let h of [-1,1]){
 box(plates,h*.37,0,0,[.039,.65,.32],0xd89d5c)
 box(lit,0,.24*h,.146,[.64,.014,.023],random()<.7?0x4399b6:gold)}
 }}
 plates.end();lit.end()
 let rubble=batch(scene,new T.IcosahedronGeometry(),metal(0xffffff))
 for(let j=0;j<1380;j++){
 let a=random(tau),r=10+rand(1.2),w=.05+random()**4*.36
 rubble.add(V(sin(a)*r,rand(2)-2,cos(a)*r),[w,w*.67,w*1.2],0x8d7767,[j,j*.8,j*.2])
 }
 let ring=rubble.end()
 return {scene,route:path([[0,-11,7,23,0,0,0],[.25,-4,3,15,0,0,0],[.55,3,1,9,0,0,0],[.82,1,0,5,0,0,0],[1,-.7,.4,3.1,0,0,0]]),step(u,s){shells.rotation.z=.048*s;ring.rotation.y=.081*s;c.rotation.y=.16*sin(s)}}
}
export function crystals(){
 let scene=deep(9),core=spiral(scene,0,0,0,12,0xaf9aff,34000,5),g=group(scene)
 let shard=new T.OctahedronGeometry(),glass=new T.MeshPhysicalMaterial({color:0x82e6ff,transparent:true,opacity:.29,roughness:.13,metalness:.26,flatShading:true,depthWrite:false,side:T.DoubleSide})
 let edges=new T.EdgesGeometry(shard),ice=new T.LineBasicMaterial({color:0x76c4e9,transparent:true,opacity:.41})
 for(let j=0;j<145;j++){
 let a=j*2.4,w=.21+random(2.15),r=10+random(7),y=rand(5.4)
 if(Math.abs(sin(a))<.32&&cos(a)>0)continue
 let b=group(g,r*sin(a),y,r*cos(a));b.rotation.set(rand(.56),j,rand(.61));b.scale.set(w,w*(1.7+random(3.6)),w)
 put(b,shard,glass);b.add(new T.LineSegments(edges,ice))
 if(j%4===0)put(b,shard,flat(j%8?0xbd6aff:0x4af2ff,1.35)).scale.set(.21,.76,.21)
 }
 return {scene,route:path([[0,4,11,32,0,0,0],[.42,-2,3,18,0,0,0],[.75,-1,1,7,0,0,0],[1,-4,4,1,0,0,0]]),step(u,s){core.rotation.set(.34,s*.14,.12);g.rotation.z=.13*sin(s*.27)}}
}
export function wrecks(){
 let scene=deep(10),fleet=group(scene),hull=batch(fleet,cube(),metal(0xffffff,.43)),lights=batch(fleet,cube(),flat(0xffffff,1.8))
 let planet=put(scene,new T.SphereGeometry(23,84,60),shader(`
 varying vec3 p,v,n;void main(){p=normal;n=normalMatrix*normal;vec4 a=modelViewMatrix*vec4(position,1.);v=-a.xyz;gl_Position=projectionMatrix*a;}`,`
 varying vec3 p,v,n;void main(){
 float r=1.-max(0.,dot(normalize(n),normalize(v)));
 float h=fb(vec2(p.x*6.+sec*.02,p.y*45.)+fb(p.yz*9.)*3.);
 float f=max(.0,dot(normalize(n),normalize(vec3(-1.,.6,.12))));
 gl_FragColor=vec4(vec3(1.,.45,.18)*(h*h+.14)*f+vec3(.14,.41,.74)*pow(r,6.)+.006,1.);}`),8,8,-50)
 for(let i=0;i<49;i++){
 let size=i<2?1.16:.21+random(.65),p=i<2?V(i?9:-8,i?1:-1,i?-6:6):V((i%2?1:-1)*(6+random(29)),rand(13),rand(26))
 let rot=new T.Quaternion().setFromEuler(new T.Euler(rand(.51),rand(.55),rand(.81)))
 function block(b,x,y,z,w,h,d,c){
 b.add(V(x,y,z).multiplyScalar(size).applyQuaternion(rot).add(p),[w*size,h*size,d*size],c,rot)}
 block(hull,0,0,0,1.5,1.4,19,0x435266)
 for(let j=-11;j<=11;j++){
 let w=.87+1.67*(1-Math.abs(j/13))
 if(j===3||j===4)continue
 block(hull,0,0,j*.79,w*2,1.96,.67,0x23344b)
 for(let k of [-1,1]){
 block(hull,k*w*.78,0,j*.79,w*.5,2.58,.53,0x7e8a8a)
 for(let z=0;z<4;z++)block(hull,k*w*.73,1.28,j*.79+rand(.26),.27,random(.83),.17,0x5b473c)
 if(j%3===0)block(lights,k*w*1.04,0,j*.79,.05,.085,.49,0xf57932)
 }}
 for(let h of [-1,1])block(hull,h*1.77,1.95,6,.25,5,.85,0x97877c)
 }
 hull.end();lights.end()
 return {scene,route:path([[0,3,7,32,0,0,0],[.32,-2,1,21,-4,0,5],[.62,-1,1,6,-5,0,0],[.86,2,0,-6,8,1,-10],[1,1,1,-15,9,5,-48]]),step(u,s){fleet.rotation.z=.17*sin(s*.16);planet.rotation.z=.37}}
}
export function engine(){
 let scene=deep(13),g=group(scene),gears=[]
 function gear(x,y,z,r,n,rate){
 let a=group(g,x,y,z),metalwork=batch(a,cube(),metal(0xffffff,.51)),golden=metal(0xd99252,.54)
 for(let k of [1,.95,.77,.37,.22])ring(a,r*k,r*.022,golden)
 for(let j=0;j<n;j++){
 let q=j*tau/n
 let p=V(r*sin(q),r*cos(q),0)
 metalwork.add(p,[r*3.2/n,r*.123,r*.13],0xdc9f53,[0,0,-q])
 metalwork.add(p.clone().multiplyScalar(.85),[r*2.2/n,r*.124,r*.084],j%3?0x656979:0xb38051,[0,0,-q])
 if(j%6===0)rod(metalwork,p.clone().multiplyScalar(.19),p.clone().multiplyScalar(.82),r*.041,0xd69953,r*.086)
 }
 ring(a,.235*r,.012*r,flat(blue,2.3));metalwork.end();gears.push({a,rate})
 }
 gear(0,0,0,7,96,.089)
 for(let i=0;i<6;i++){let q=tau*i/6;gear(10.6*sin(q),10.6*cos(q),0,3.5,48,-.178)}
 gear(0,0,-5,16,192,-.0445)
 let shell=group(scene)
 for(let i=0;i<13;i++){let a=ring(shell,14+i*.36,i%3?.053:.18,i%3?metal(0xe5a869):flat(blue,1.3));a.rotation.set(i*.26,i*.23,0)}
 star(g,gold,8,0,0,-2)
 return {scene,route:path([[0,-26,2,13,0,0,0],[.28,0,11,36,0,0,0],[.72,6,1,12,3,0,0],[1,0,0,2,0,0,-3]]),step(u,s){gears.forEach(({a,rate})=>a.rotation.z=s*rate);shell.rotation.y=s*.19}}
}
export function edge(){
 let scene=deep(14),sheets=group(scene),planes=[]
 for(let i=0;i<18;i++){
 let a=group(sheets,(i-9)*4,0,-2)
 let patch=put(a,new T.PlaneGeometry(4,40,2,4),shader(`
 varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 varying vec2 q;uniform float tile;void main(){
 vec2 p=vec2((q.x+tile)*.1,q.y);float h=fb(p*6.+sec*.033);float g=fb(p*16.+h*4.);
 vec3 c=mix(vec3(.042,.13,.69),vec3(1.,.27,.09),smoothstep(.3,.79,h))*pow(g,3.)*2.3;
 c+=step(.994,hash(floor(p*560.)))*vec3(.72,.84,1.);
 c+=vec3(.78,.44,.17)*pow(abs(q.x-.5)*2.,140.);
 gl_FragColor=vec4(c,1.);}`,{tile:{value:i}}),2,0,0)
 planes.push(a)
 }
 let galaxy=spiral(scene,0,0,0,9,0xf2a9bf,27000);star(scene,blue,3)
 return {scene,route:path([[0,-12,3,24,0,0,0],[.45,0,3,30,0,0,0],[.86,0,1,14,0,0,0],[1,0,0,3,0,0,0]]),step(u,s){
 let k=1.49*smooth(.11,.94,u)
 planes.forEach((a,i)=>{a.position.x=(i-9)*4*cos(k);a.position.z=-5+(i%2?-4*sin(k):0);a.rotation.y=i%2?-k:k})
 galaxy.rotation.set(.76,s*.16,.35);galaxy.scale.setScalar(1-.93*smooth(.37,.98,u))
 }}
}
