import {T,V,C,sin,cos,pow,pi,tau,random,rand,stage,group,put,metal,flat,shader,cube,batch,rod,ring,dust,star,path} from './photon.js'
import {signature} from './genesis.js'
import {smooth,clamp} from './memory.js'
const amber=0xffa541,cyan=0x49eeff
export function city(){
 let scene=stage(3,0xc06552,.012,0x645287,0xffb658,[-.27,.16,-1],.25)
 let blocks=batch(scene,cube(),metal(0xffffff)),lines=batch(scene,cube(),flat(0xffffff,1.83))
 let windows=batch(scene,cube(),shader(`varying vec3 w;varying vec2 q;varying vec3 col;
 void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;q=vec2((p.x+p.z)*2.6,p.y*3.);col=instanceColor;gl_Position=projectionMatrix*viewMatrix*p;}`,`
 varying vec3 w,col;varying vec2 q;
 void main(){vec2 f=fract(q);float n=hash(floor(q)+floor(w.xz*.2));
 float lit=step(.48,n)*step(.23,f.x)*step(.55,f.y);
 float arrive=smoothstep(0.,.14,age-.005*abs(w.x)-.0019*(40.-w.z));
 vec3 c=vec3(.019,.017,.047)+col*(lit*arrive*(1.2+.4*sin(sec+n*99.)));
 gl_FragColor=vec4(mix(c,vec3(.47,.12,.088),1.-exp(-.00011*dot(cameraPosition-w,cameraPosition-w))),1.);}`))
 for(let i=-16;i<=16;i++)for(let j=-18;j<=12;j++){
 if(!i||!j)continue
 let x=i*5.6+rand(.54),z=j*6+rand(.64),h=3+pow(random(),2.4)*41,w=2.9+random(1.4),c=random()<.7?0xffad50:cyan
 if(Math.abs(i)===1)h*=.57
 blocks.add(V(x,h*.45,z),[w,h*.91,w],0x2b213b)
 windows.add(V(x,h*.49,z),[w+.013,h*.96,w+.013],c)
 for(let k=0;k<3;k++){
 let d=w*(1-.255*k),y=h+k*.69
 blocks.add(V(x,y,z),[d,.84,d],0x262543)
 if(k===1)lines.add(V(x,y+.42,z),[d,.046,d],c)
 }
 if(h>15){blocks.add(V(x,h+2.5,z),[.14,6,.14],0x222339);lines.add(V(x,h+5.6,z),[.16,.31,.16],0xff5345)}
 for(let s of [-1,1])blocks.add(V(x+s*w*.5,h*.5,z+w*.5),[.14,h,.16],0x886054)
 }
 put(scene,cube(),metal(0x161d34),0,-1,0).scale.set(260,1.9,270)
 for(let j=-9;j<=9;j++){
 for(let x of [-2.6,2.6]){
 let a=V(x,1.4,-90),b=V(x,1.4,80)
 if(!j){rod(blocks,a,b,.34,0x171725);rod(lines,a.add(V(0,.19,0)),b.add(V(0,.19,0)),.032,cyan)}
 }
 if(j%2&&j<3&&j>-5){let y=16+rand(2)
 blocks.add(V(0,y,j*7),[22,.51,1.3],0x25273e);lines.add(V(0,y-.27,j*7),[22,.04,1.3],amber)}
 }
 blocks.end();lines.end();windows.end()
 let streams=[]
 for(let j=0;j<8;j++){
 let stream=group(scene),a=batch(stream,cube(),flat(0xffffff,2.2))
 for(let i=0;i<37;i++)a.add(V(rand(.28),rand(.17),rand(78)),[.09,.066,.46+random(2.4)],j%2?0xff5730:cyan)
 a.end();stream.rotation.y=j>3?pi*.5:0;streams.push(stream)
 }
 let hoop=group(scene,0,19,-45),sig=signature(hoop,10,cyan)
 for(let i=0;i<8;i++)ring(hoop,7+i*.34,i%3?.065:.21,i%3?flat(amber,2):metal(0x192638),0,0,-i*.28)
 return {scene,route:path([[0,2,47,65,0,20,-27],[.2,-2,22,38,0,9,-20],[.39,.15,4.2,22,0,6,-10],[.61,-.67,5,-9,0,8,-44],[.79,.19,10,-29,0,20,-45],[.96,0,19,-41,0,19,-48],[1,0,19,-46,0,19,-59]]),step(u,s,m){
 sig.step(m,s%5/5);hoop.rotation.y=.29*sin(s*.22)
 streams.forEach((a,j)=>{let d=(j%2?1:-1),z=d*((s*(6+j)+j*3)%32-16);if(j<4)a.position.set(d*(1+j*.27),2+j*1.87,z);else a.position.set(z,j*2,d*1.41)})
 }}
}
export function vault(){
 let scene=stage(4,0x021226,.021,0x287ea1,0x8df9ff,[0,1,-.5])
 let columns=group(scene),sheets=batch(columns,cube(),metal(0xffffff)),glyphs=batch(columns,cube(),flat(0xffffff,1.56))
 for(let j=0;j<152;j++){
 let a=j*2.4,r=14+random(23),h=6+random(43),y=rand(14)
 function slab(b,x,z,v,w,t,d,c){b.add(V(x*cos(a)+z*sin(a),y+v,z*cos(a)-x*sin(a)),[w,t,d],c,[0,a,0])}
 slab(sheets,0,r,0,3,h,.6,0x133659)
 for(let k of [-1,1])slab(glyphs,k*1.45,r-.31,0,.033,h,.034,0x45bdbc)
 for(let k=0;k<80;k++){
 let w=.13+random(1.21)
 slab(glyphs,rand(.58),r-.33,rand(h*.47),w,.034,.036,k%9?0x3683ae:amber)
 }}
 sheets.end();glyphs.end()
 let wheels=[]
 for(let i=0;i<10;i++){
 let a=group(scene,0,(i%2?1:-1)*(5+i*.67),0),r=3.8+i*.66
 ring(a,r,.067,metal(0x5490a1)).rotation.x=pi/2
 let ticks=batch(a,cube(),flat(0xffffff,1.6))
 for(let j=0;j<170;j++){let q=tau*j/170;ticks.add(V(r*sin(q),0,r*cos(q)),[.053,j%10?.14:.48,.08],j%10?0x409cab:amber,[0,q,0])}
 ticks.end();wheels.push(a)
 }
 let sig=signature(scene,6.1,amber)
 dust(scene,5800,19,28,cyan)
 return {scene,route:path([[0,2,10,6,0,-2,0],[.2,-5,1,8,0,0,0],[.36,0,0,9,0,0,0],[.62,7,-2,7,0,0,0],[.77,3,1,7,0,0,0],[1,0,-10,1,.1,0,0]]),step(u,s,m,o){
 columns.rotation.y=s*.043;wheels.forEach((a,i)=>a.rotation.y=(i%2?-1:1)*s*.19)
 sig.step(m,(u*65-18)%21/13)
 sig.root.rotation.y=.33*sin(.21*s);sig.root.scale.setScalar(1-.62*Math.exp(-(s-o.touch)*2))
 }}
}
export function nova(){
 let scene=stage(5,0x080312,.0008,0x402333,0xff935b,[-1,.3,.81])
 dust(scene,9200,96,96,0xc1d5ff,.13)
 let well=group(scene),sun=put(well,new T.SphereGeometry(4,96,64),shader(`
 varying vec3 p,n,v;void main(){p=position;n=normalMatrix*normal;vec4 x=modelViewMatrix*vec4(position,1.);v=-x.xyz;gl_Position=projectionMatrix*x;}`,`
 varying vec3 p,n,v;void main(){
 float h=dot(normalize(n),normalize(v)),r=fb(p.xy*3.+p.z+sec*.32);
 float f=fb(p.yz*5.+p.x*2.+r*4.+sec*.11);float black=smoothstep(.36,.56,age);
 vec3 c=vec3(1.6,.31,.04)*(.08+pow(f,3.)*6.+pow(1.-h,3.)*3.)+vec3(.88,.67,.22)*pow(r,6.)*9.;
 gl_FragColor=vec4(mix(c,vec3(.0007,.0003,.001)+vec3(2.,.61,.14)*pow(1.-h,12.),black),1.);}`))
 let disk=group(well),plasma=put(disk,new T.RingGeometry(3.94,21,220,8),shader(`
 varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 varying vec2 p;void main(){
 float r=length(p),a=atan(p.y,p.x)+sec*3.6/pow(r,.92)+12./r;
 vec2 q=vec2(cos(a),sin(a))*2.2;
 float h=fb(q+vec2(1.9,7.1)*r);
 float w=pow(h,2.)*(.63+.37*sin(r*38.+h*3.));
 vec3 c=mix(vec3(1.,.105,.021),vec3(1.,.68,.36),smoothstep(.08,.56,w));
 gl_FragColor=vec4(c*(w*9.+.063)*exp(-.24*(r-4.))*(1.-smoothstep(16.,21.,r)),1.);}`,{},{transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 let rocks=batch(disk,new T.DodecahedronGeometry(1),metal(0xffffff,.19))
 for(let j=0;j<2100;j++){
 let a=random(tau),r=8+random(17),w=.06+pow(random(),6)*.84
 rocks.add(V(sin(a)*r,cos(a)*r,rand(2.4)),[w,w*(.33+random(.71)),w*.53],j%6?0x3a2226:0x905642,[rand(3),rand(3),rand(3)])
 }
 let debris=rocks.end(),halo=star(well,0xff9144,31,0,0,-1)
 let photon=ring(well,4.04,.047,flat(0xffbe76,4))
 return {scene,route:path([[0,-17,13,39,1,0,0],[.19,-9,6,21,0,0,0],[.34,1,1,13,0,0,0],[.55,0,0,23,0,0,0],[.7,-4,-2,32,0,0,0],[.85,-1,3,14,0,0,0],[1,0,0,5,0,0,0]]),step(u,s,m,o,cam){
 disk.rotation.set(1.28+.15*sin(s*.148),.04,.18);sun.rotation.y=s*.092;debris.rotation.z=.075*s
 debris.scale.setScalar(1-.98*smooth(.4,.88,u));photon.quaternion.copy(cam.quaternion);halo.scale.setScalar(30-13*smooth(.4,.53,u))
 well.scale.setScalar(1+.37*smooth(.2,.4,u)-.52*smooth(.4,.51,u))
 }}
}
