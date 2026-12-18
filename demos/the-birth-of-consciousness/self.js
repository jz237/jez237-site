import {T,V,C,sin,cos,pi,tau,random,rand,stage,group,put,metal,flat,shader,cube,batch,rod,ring,dust,star,path} from './photon.js'
import {smooth,clamp} from './memory.js'
import {signature} from './genesis.js'
const amber=0xffbb64,cyan=0x53e6ff
function plates(parent,memories,n){
 let panels=[]
 for(let i=0;i<n;i++){
 let a=group(parent),frame=metal(0x946237)
 put(a,new T.PlaneGeometry(4.8,2.7),new T.MeshBasicMaterial({map:memories[i%6].texture,side:T.DoubleSide,fog:false}))
 for(let j of [-1,1]){
 put(a,cube(),frame,j*2.43,0,0).scale.set(.061,2.9,.12)
 put(a,cube(),flat(i%3?cyan:amber),0,j*1.39,0).scale.set(4.92,.034,.034)
 }
 panels.push(a)
 }
 return panels
}
export function dreams(memories){
 let scene=stage(6,0x09021c,.011,0x68418b,0xfa87cd,[-.6,-.5,-1])
 let strip=group(scene),panels=plates(strip,memories,24),sig=signature(scene,4.2,amber)
 dust(scene,12000,53,57,0xffbcf7,.1)
 let strands=batch(scene,cube(),flat(0xffffff,1.3))
 for(let j=0;j<86;j++){
 let r=6+random(10),p=V(),k=random(tau),c=C(j%3?0x9e4baa:0x60cafd).multiplyScalar(.15+random(.54))
 for(let i=0;i<136;i++){
 let a=k+.052*i,b=V(sin(a)*r,cos(a)*r,44-i*.73)
 if(i)rod(strands,p,b,j%8?.013:.043,c)
 p=b
 }}
 let spiral=strands.end()
 return {scene,panels,route:path([[0,0,38,23,0,0,-4],[.22,0,1,23,0,0,0],[.42,2,0,6,0,0,-8],[.65,-1,-1,-9,0,0,-28],[.84,1,0,-29,0,0,-47],[1,0,0,-50,0,0,-57]]),step(u,s,m){
 let expand=smooth(.12,.34,u)
 spiral.rotation.z=.077*s
 panels.forEach((a,i)=>{
 let q=i*2.4+s*.088,r=7-3.4*expand
 a.position.set(r*sin(q),r*cos(q),(i-7)*(1.16+1.92*expand)-25*expand)
 a.rotation.set(-.76*cos(q),.76*sin(q),-.26*sin(q))
 })
 sig.root.position.z=13-63*u;sig.step(m,(s%9)/8)
 }}
}
function face(parent){
 let cells=batch(parent,cube(),shader(`
 varying vec3 c,w,n;varying vec2 q;uniform float sec,age;attribute vec3 instanceColor;
 void main(){
 vec3 p=instanceMatrix[3].xyz;
 float f=clamp((age-.07-abs(p.y)*.033)*3.,0.,1.);
 vec3 b=(instanceMatrix*vec4(position,1.)).xyz;
 b+=normalize(p)*pow(1.-f,2.)*(3.+3.*sin(p.x*89.+p.y*8.));
 b.z+=.032*sin(p.y*3.+p.x+sec*1.4);
 w=b;n=normalMatrix*normal;c=instanceColor;q=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(b,1.);}`.replace('attribute vec3 instanceColor;',''),`
 varying vec3 c,w,n;varying vec2 q;
 void main(){
 float h=hash(floor(w.xy*12.)),f=pow(max(0.,cos(1.6*w.y-.77*sec+.32*w.x)),26.);
 float edge=step(.45,max(abs(q.x-.5),abs(q.y-.5)));
 vec3 col=c*(.13+h*.92+.81*f+edge*.34)*(.37+.63*max(0.,dot(n,normalize(vec3(.41,.6,1.)))));
 gl_FragColor=vec4(col,1.);}`))
 const g=(x,y,a,b)=>Math.exp(-((x/a)**2+(y/b)**2))
 for(let j=-71;j<72;j++)for(let i=-55;i<=55;i++){
 let y=j*.083,x=i*.083,a=Math.abs(x),u=y/5.93,v=x/(4.46*(1-.26*smooth(0,5.7,-y))),r=v*v+u*u
 if(r>1||random()<.018+r*r*r*.18)continue
 let eye=(a-1.67)/1.15,ey=y-.82-.12*eye,h=Math.max(0,1-eye*eye)
 if(Math.abs(ey)<h*.39)continue
 let lips=y+2.58-.16*(a/1.52)**2
 if(a<1.41&&Math.abs(lips)<.047*(1.43-a))continue
 let z=3.95*Math.sqrt(1-r)+1.12*g(x,y+.34,.57,1.77)+.64*g(x,y+.94,.63,.42)-.68*g(a-1.73,y-.78,1.18,.66)+.38*g(a-1.81,y-1.56,1.61,.45)+.32*g(a-2,y+.58,1.35,.87)+.37*g(x,lips,1.32,.43)+.59*g(x,y+4.28,1.8,1.)
 let light=clamp(.31+.23*sin(x*2-y*.61)+.42*r+.21*g(x,y,1,4)+.4*g(a-2,y+.58,1,.5)-.59*g(a-1.65,y-.82,1.2,.76))
 let c=C(0x248ca9).lerp(C(0xa3fff9),light).multiplyScalar(.13+1.24*light)
 if(i%13===0&&random()<.7||random()<.028)c=C(amber).multiplyScalar(.42+random(.86))
 cells.add(V(x,y,z-.13),[.075,.075,.27],c)
 }
 cells.end()
}
export function witness(memories){
 let scene=stage(7,0x020811,.006,0x18405d,0xe2883c,[.78,.61,.8])
 let head=group(scene);face(head)
 let pupils=[]
 for(let x of [-1.67,1.67]){
 let eye=group(head,x,.83,3.38)
 put(eye,new T.SphereGeometry(.38,32,22),flat(0x0f2a36))
 ring(eye,.28,.037,flat(amber,4),0,0,.29)
 ring(eye,.16,.012,flat(cyan,2.2),0,0,.369)
 star(eye,0xffb647,1.4,-.079,.09,.38);pupils.push(eye)
 }
 let satellites=plates(scene,memories,12),halo=group(scene,0,0,-2)
 let gate=batch(halo,cube(),metal(0xffffff)),tracks=batch(halo,cube(),flat(0xffffff,1.25))
 for(let i=0;i<625;i++){
 let a=tau*i/625,h=.24+random(4.8),r=6.7+h*.5,p=V(r*sin(a),r*cos(a),rand(1.5))
 gate.add(p,[.072,h,.57],i%3?0x216076:0xc47d47,[0,0,-a])
 tracks.add(p.add(V(0,0,.3)),[.022,h*random(),.022],i%5?0x3798aa:amber,[0,0,-a])
 }
 gate.end();tracks.end()
 for(let r of [6.15,6.3,9.8,13.3])ring(halo,r,.017,flat(amber,1.4))
 dust(scene,6800,53,42,cyan,.075)
 let sig=signature(head,2.59,amber);sig.root.position.set(0,3.01,3.67)
 return {scene,route:path([[0,18,5,-1,3,0,0],[.19,11,-3,12,1,0,1],[.44,0,2,32,0,0,0],[.59,-4,.5,21,0,0,1],[.76,0,.7,15,0,.25,2],[.88,.4,.89,12,.26,.65,2],[1,1.64,.83,4.37,1.67,.83,3.34]]),step(u,s,m,o){
 halo.rotation.z=.065*s
 let focus=smooth(.49,.72,u),exit=1-smooth(.89,.965,u)
 head.rotation.y=(.44*sin(s*.21)*(1-focus)+focus*.17*o.mx)*exit
 head.rotation.x=-o.my*.087*focus*exit
 for(let a of pupils){
 a.scale.y=.01+.99*smooth(.44,.625,u)
 a.rotation.y=(sin(s*1.13)*.38*(1-focus)+o.mx*.47*focus)*exit;a.rotation.x=-o.my*.31*focus*exit}
 satellites.forEach((a,i)=>{let q=i*tau/12+s*.102
 a.position.set(12*sin(q),12*cos(q),2.5*sin(q*3));a.rotation.y=.27*sin(q);a.rotation.z=-q})
 sig.root.visible=u>.55;sig.step(m,s%6/6)
 }}
}
