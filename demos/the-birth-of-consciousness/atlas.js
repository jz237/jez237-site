import {T,V,C,random,rand,pi,tau,sin,cos,group,put,shader,flat,metal,stage,star,ring,dust,path,batch,cube,rod} from './photon.js'
import {smooth} from './memory.js'
export const blue=0x50dce9,gold=0xffbd72
export function deep(id){
 let scene=stage(82+id,0x020309,.00056,0x101e39,0x110d1f,[.51,.48,.97])
 let l=new T.DirectionalLight(0xffbd88,3.5);l.position.set(-2,1,-1);scene.add(l)
 dust(scene,6400,145,145,0x9abcff,.18)
 return scene
}
// Packed star/gas particles with independent colour and radius. Gas density follows
// the same sampled arms as the stellar population, with wider vertical dispersion.
export function cloud(parent,gas=false){
 let pos=[],rgb=[],w=[]
 return {add(x,y,z,color,size,k=1){
 pos.push(x,y,z);let c=C(color);rgb.push(c.r*k,c.g*k,c.b*k);w.push(size)
 },end(){
 const g=new T.BufferGeometry()
 for(const [name,v,n] of [['position',pos,3],['tint',rgb,3],['diam',w,1]])g.setAttribute(name,new T.Float32BufferAttribute(v,n))
 const a=new T.Points(g,shader(`
 attribute float diam;attribute vec3 tint;varying vec3 c;varying float h;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 float size=diam*850./max(.05,-p.z);
 gl_PointSize=clamp(size,1.,${gas?'196.':'21.'});
 c=tint*smoothstep(.12,2.2,-p.z)*min(1.,size);
 h=dot(position,vec3(7.12,6.4,2.4));}`,`
 varying vec3 c;varying float h;
 void main(){vec2 xy=gl_PointCoord*2.-1.;float r=dot(xy,xy);
 if(r>1.)discard;
 ${gas?'float f=pow(1.-r,2.)*smoothstep(.23,.78,noise(xy*5.+h+sec*.031)*.74+.26*noise(xy*13.+h));':'float f=pow(1.-r,4.)*(.88+.12*sin(sec+h));'}
 gl_FragColor=vec4(c*f,1.);}`,{},{transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 parent.add(a);return a
 }}
}
export function spiral(parent,x,y,z,R,col=0x77caff,N=39000,arms=3,bend=0){
 let g=group(parent,x,y,z),dots=cloud(g),mist=cloud(g,true)
 for(let i=0;i<N;i++){
 let r=random()**.94,a=(i%arms)*tau/arms+Math.log(.117+r)*3.24+rand(.26)*(.33+r)+rand(.099)
 if(i%5===0)a=random(tau)
 let X=R*(cos(a)*r+bend*r*r*r),Z=R*sin(a)*r,Y=R*(rand(.052)*rand(1)+rand(.115)*Math.exp(-r*9.)+bend*r*r*.23)
 let clr=r<.215?0xffcd82:i%11===0?0xff598c:i%6===0?0xffe6c8:col
 let brightness=(.27+random(.81))*(.31+.69*smooth(0,.32,r))
 dots.add(X,Y,Z,clr,R*(.0016+random(.0031))*(i%95?1:3),brightness*(i%95?1:3))
 if(i%32===0)mist.add(X,Y*1.5,Z,clr,R*(.028+random(.13)),.011+random(.018))
 }
 dots.end();mist.end();star(g,0xffb473,R*.42)
 return g
}
const sweep=[[0,8,18,55,0,0,0],[.23,-12,13,34,0,0,0],[.5,-11,2,15,0,0,1],[.73,-4,.47,8,0,0,0],[.92,5,8,6,0,0,0],[1,0,15,1,0,0,0]]
export function galaxies(i){
 let scene=deep(i),root=group(scene),main,other,branches=[]
 if(i===1){
 main=spiral(root,0,0,0,25,0x7cc8ff,64000,4);main.rotation.z=.27
 other=spiral(root,-18,7,-12,3.8,0xffbc83,5100);other.rotation.x=1.06
 }else if(i===3){
 main=spiral(root,-3,0,0,17,0x62bcff,41000,2,.21)
 other=spiral(root,14,1,-5,5.5,0xff9890,9700,3,-.6)
 root.rotation.x=.83;other.rotation.z=.49
 }else if(i===5){
 main=spiral(root,-5,0,2,13,0xff6c97,28300,2,1.62)
 other=spiral(root,6,0,-3,14,blue,30400,3,-1.42)
 main.rotation.x=.81;other.rotation.x=-.47;other.rotation.z=1.22
 let tail=cloud(root)
 for(let j=0;j<13800;j++){
 let s=j%2?1:-1,t=random(1)
 tail.add(s*(3+23*sin(t*2.14))+rand(.6),18*t*t+rand(.99),s*14*t+rand(.46),j%5?0x99cdff:0xff7a88,.065,.68)
 }
 tail.end()
 }else{
 for(let j=0;j<5;j++){
 let a=j*tau/5,b=spiral(root,cos(a)*10,sin(a)*6,rand(9),5+random(3),[blue,gold,0xa981ff,0xff7866,0x80b4ff][j],8300,2,j===2?.83:0)
 b.rotation.set(.35+random(.9),rand(2),rand(1));branches.push(b)}
 let wave=cloud(root,true)
 for(let k=0;k<430;k++){let t=rand(1);wave.add(1.6*sin(5*t)+rand(1),11*t,rand(.72),0x68e4ff,1.42,.034)}
 wave.end()
 }
 let route=i===1?sweep:[[0,0,9,46,0,0,0],[.3,8,2,31,0,0,0],[.62,-8,4,17,0,2,0],[.86,-6,1,8,1,0,0],[1,2,2,13,0,0,0]]
 return {scene,route:path(route),step(u,s){
 if(main){main.rotation.y=s*.029;other.rotation.y=-s*.052;root.rotation.y=.4*sin(s*.094)}
 else{root.rotation.y=.084*s;for(let [j,a] of branches.entries())a.rotation.y=j*.44+s*.048} }}
}
export function pillars(i){
 let scene=deep(i),g=group(scene),v=cloud(g,true),f=cloud(g),live=i===12
 for(let j=0;j<(live?9:4);j++){
 let q=j*tau/9,x=live?6*cos(q):j*6.6-10,y=live?5*sin(q):10-j*3,z=rand(4)
 for(let k=0;k<920;k++){
 let t=random(),r=(.23+1.86*Math.sqrt(t))*(.84+.27*sin(21*t+q)),dx=rand(r),dy=rand(r),u=live?x*(1+1.66*t)+2*sin(5*t+q):x+4*t+1.15*sin(t*9+j)
 let w=live?y*(1+1.43*t)+cos(t*14+q):y-28*t
 let c=dx<-.51*r||t<.065?live?0xa1ffd4:0xffad66:live?0x41ada6:0x873232
 v.add(u+dx,w+dy,z+rand(r)+4*sin(t*6),c,.22+random(1.39),.045)
 if(k%2===0)f.add(u+dx*1.36,w+dy,z+rand(r*1.4)+4*sin(t*6),c,.07,1)
 }
 star(g,live?blue:gold,2.2,x,y,z)
 }
 // Textured ridges on the lit side of each cloud; sheet coordinates are local
 // so the folds retain their depth as the viewer orbits.
 for(let j=0;j<(live?9:4);j++){
 let a=j*tau/9
 const veil=shader(`
 varying vec2 q;uniform float phase;uniform float sec;uniform float living;
 void main(){q=uv;vec3 p=position;
 p.z+=1.82*sin(q.y*6.+phase)+.76*cos(6.*q.x+phase+sec*.13);
 p.x+=1.29*sin(q.y*6.+phase+sec*.047);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,`
 varying vec2 q;uniform float phase;uniform float living;
 void main(){
 vec2 p=vec2(q.x*5.,q.y*18.)+phase;
 float a=fb(p*.62+sec*.017),b=fb(p*2.+a*3.+sec*.042);
 float h=fb(p*4.+b*4.);
 float d=abs(q.x-.5)+.23*(a-.5)+.14*(b-.5)+.053*(h-.5);
 float w=.45-.31*q.y-.12*smoothstep(.82,1.,q.y);
 float alpha=(1.-smoothstep(w-.03,w+.017,d))*smoothstep(.0,.17,q.y)*(1.-smoothstep(.963,1.,q.y));
 float rim=exp(-abs(w-d)*32.);
 vec3 hot=mix(vec3(1.,.44,.13),vec3(.24,1.,.87),living);
 vec3 gas=mix(vec3(.11,.031,.032),vec3(.012,.13,.22),living);
 vec3 c=gas*(.04+pow(b,3.)*3.6)+hot*(rim+.11*pow(h,4.))*(.26+b*1.5)+vec3(.044,.024,.064)*a;
 gl_FragColor=vec4(c,alpha*.95);}`,{phase:{value:1.3+j*4.46},living:{value:+live}},{transparent:true,depthWrite:false})
 let layer=put(g,new T.PlaneGeometry(live?6:9,live?15:29,22,38),veil,live?sin(a)*12:j*6.6-8,live?cos(a)*12:-4.5-j*3,3)
 layer.rotation.z=live?-a+pi:.18
 }
 v.end();f.end()
 let gas=cloud(scene,true)
 for(let j=0;j<904;j++)gas.add(rand(36),rand(21),-14-random(14),j%2?0x196cac:0x7c4080,3+random(15),.043)
 gas.end()
 const iris=group(scene)
 if(live){
 for(let j=0;j<42;j++){let r=2.5+j*.062;ring(iris,r,.015,flat(j%4?0x3596b5:0xffb450,1.2)).rotation.x=.14*sin(j)}
 put(iris,new T.SphereGeometry(2.49,42,24),flat(0x03040f))
 star(iris,blue,3,.72,.44,2.34)
 }
 return {scene,route:path(live?[[0,16,-8,40,0,0,0],[.31,-7,5,29,0,0,0],[.62,0,0,21,0,0,0],[1,0,0,9,0,0,0]]:[[0,-9,4,39,-2,0,0],[.3,3,4,23,-1,2,0],[.64,-2,8,9,-5,6,0],[.9,-7,9,-2,-3,5,-3],[1,-9,12,-8,0,3,0]]),step(u,s,m,o){
 if(live){g.rotation.z=.095*s;g.scale.setScalar(1+.071*sin(1.4*s));iris.scale.y=.03+.97*smooth(.18,.53,u);iris.rotation.y=.32*o.mx;iris.rotation.x=-.29*o.my}
 else g.rotation.y=.24*sin(.11*s)
 }}
}
export function web(){
 let scene=deep(7),g=group(scene),p=cloud(g),mist=cloud(g,true),anchors=[]
 for(let i=0;i<142;i++){
 let a=V(rand(38),rand(23),rand(28));anchors.push(a)
 if(i%6===0)star(g,blue,2+random(3),a.x,a.y,a.z)
 }
 for(let a of anchors){
 for(let b of [...anchors].sort((u,v)=>a.distanceTo(u)-a.distanceTo(v)).slice(1,5)){
 for(let j=0;j<103;j++){
 let t=random(),w=.08+sin(pi*t)*.93,d=a.clone().lerp(b,t).add(V(rand(w),rand(w)+sin(pi*t)*1.31,rand(w)))
 p.add(d.x,d.y,d.z,j%9?0x659dff:gold,.082+random(.08),.56)
 if(j%25===0)mist.add(d.x,d.y,d.z,0x695bff,1.63,.044)
 }}}
 p.end();mist.end()
 return {scene,route:path([[0,0,0,3,0,1,-16],[.45,6,5,33,0,0,0],[1,0,15,85,0,0,0]]),step(u,s){g.rotation.y=s*.057}}
}
