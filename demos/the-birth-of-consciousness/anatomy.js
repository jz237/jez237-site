import {T,V,U,Batch,mat,rand as R,tau} from './fiber.js'
import {smooth} from './memory.js'
export const anchors=[[0,0,0],[1.6,.9,-.2],[2.6,1.1,-.55],[4,1.35,-.65],[5.25,1,-.26],[8,0,-1],[12,.32,-.53],[0,-20,-3]]
export const hits=[]
function mark(path,id,w){hits.push({path,id,w,pts:path.getPoints(22)})}
export function gap(scene,spur){
 let b=new Batch(scene)
 for(let side of [-1,1]){
 let profile=s=>{let x=side<0?1-s:s;return (.68+.28*Math.exp(-Math.pow((x-.085)*13,2))+.08*Math.sin(x*16))*Math.sqrt(1-Math.max(0,1-x*11)**2) }
 let path=[[-2,-.13,-.15],[-1.12,.04,-.03],[-.62,.015,0],[-.32,-.013,0],[-.13,0,0],[-.038,0,0]].map(([x,y,z])=>[-side*x,y*side,z])
 if(side>0)path.reverse()
 let core=b.tube(path,.092,side<0?1:2,0,190,48,.58,.1,profile);mark(core,0,.09)
 for(let j=0;j<65;j++){
 let a=R()*tau,pts=[]
 for(let l=0;l<=20;l++){
 let s=l/20,d=core.getPoint(s),angle=a+s*3+.15*Math.sin(s*17+a)
 let radius=.092*profile(s)*(1.01+R()*.1)
 pts.push([d.x,d.y+Math.sin(angle)*radius,d.z+Math.cos(angle)*radius])
 }
 b.tube(pts,.00055+R()**4*.003,0,0,55,4)
 }
 for(let j=0;j<26;j++){
 let y=(R()-.5)*.15,z=(R()-.5)*.12,d=.12+R()*.5
 b.tube([[side*.083,y,z],[side*.18,y*1.8,z*1.6],[side*d,y*3,z*2],[side*(d+.37),y*3.2,z*2-.12]],.0007+R()*.0013,0,0,22,4)
 }
 }
 for(let j=0;j<9;j++)b.tube([[-.07,0,0],[0,(R()-.5)*.015,(R()-.5)*.03],[.07,0,0]],.001+R()*.003,4,0)
 let g=new T.BufferGeometry(),p=spur[0].map((x,i)=>x*.067+[-.212,.079,.036][i%3])
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(spur[1]);g.computeVertexNormals()
 let a=[],c=[];for(let i=0;i<p.length;i+=3){a.push(p[i+1]*4,3,.42,0);c.push(0,p[i]*8,.1,3)}
 g.setAttribute('meta',new T.Float32BufferAttribute(a,4));g.setAttribute('info',new T.Float32BufferAttribute(c,4));scene.add(new T.Mesh(g,mat))
 b.tube([[-.215,.135,.071],[-.211,.149,.075],[-.206,.164,.066]],.011,16,0,24,16,.4,.1,s=>Math.pow(Math.sin(s*Math.PI),.5))
 for(let i=0;i<47;i++){
 let x=R()*.91-.49,y=(R()-.5)*.63,z=-.37-R()*.48
 b.tube([[x-.7,y-.15,z],[x,y,z],[x+.36,y+.24,z+.04],[x+.65,y+.38,z]],.004+.023*R()**3,0,0,23,5)
 }
 b.flush()
}
const polar=(a,r,h)=>[r*Math.cos(a),r*Math.sin(a)-20,h-3]
export function corona(scene,study=false){
 let b=new Batch(scene)
 // A pleated cup with helical cilia. No separate distant model.
 for(let l=0;l<(study?60:290);l++){
 let a=l/290*tau,fold=Math.sin(17*a+.4*Math.sin(12*a)),base=10+Math.sin(9*a)*.68,tip=38+4*Math.sin(7*a)+R()*4
 if(study)a=l/60*tau
 for(let j=0;j<(study?1:13);j++){
 let f=R(),pts=[],da=(R()-.5)*.057,depth=R()*2.3
 for(let i=0;i<=12;i++){
 let s=i/12,r=base+s*(tip-base),ang=a+da+.16*Math.sin(s*4.5+a*2)+s*.33+.019*Math.sin(21*s+f*3+a*59)+.033*Math.sin(a*17+5*s)
 let h=-4.1+Math.sin(s*5+fold)*1.75+depth+1.32*Math.cos(ang*24+s*12)+.62*Math.sin(s*22+a*74+f*3)
 pts.push(polar(ang,r,h))
 }
 let w=j===0?.49:j<4?.205:.022+.10*R()**2
 let path=b.tube(pts,w,13,l%16,study?14:32,j<4?6:4,f,.025+R()*.075)
 if(j===0)mark(path,l%16,w)
 if(j===1||j===4){
 let start=path.getPoint(.48).toArray()
 b.tube([start,polar(a+.35,30,-1),polar(a+.41,33+R()*5,1),polar(a+.54,tip+R()*8,2)],.046,14,l%16,26,4)
 }
 }
 }
 if(!study)for(let j=0;j<90;j++){
 let pts=[],r=j<36?10+R()*2.35:32+R()*7
 let a=R()*tau,span=R()*3.2+.67
 for(let i=0;i<=52;i++){let t=a+i/52*span;pts.push(polar(t,r+.32*Math.sin(t*14+j*.15)+.15*Math.sin(t*36),-3+Math.sin(t*17+j*.18)))}
 b.tube(pts,.038+.125*R(),j%7?13:15,j%16,150,5)
 }
 b.flush()
 let dome=new T.Mesh(new T.SphereGeometry(43,100,70),new T.ShaderMaterial({
 uniforms:U,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
 vertexShader:`varying vec3 n,p;void main(){n=normal;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float time,iris;uniform sampler2D reflection;uniform vec2 eye;varying vec3 n,p;
 void main(){vec3 v=normalize(cameraPosition-p),nn=normalize(n);vec3 r=reflect(-v,nn);
 float rim=pow(1.-abs(dot(nn,v)),4.);
 vec2 uv=r.xy+eye*.055;
 float glint=exp(-pow(length((uv-vec2(-.39+.09*sin(time*.23),.41))*vec2(8.,24.)),2.))*smoothstep(.23,.8,r.z);
 float curl=sin(uv.x*25.+sin(uv.y*17.+time*.19))* .04;
 float streak=exp(-abs(uv.y-.55+.43*uv.x*uv.x+curl)*66.)*max(0.,r.z);
 vec2 xy=vec2(-r.x,r.y)/max(.15,r.z)*.38+.5+eye*.02;
 float mask=smoothstep(0.,.14,min(min(xy.x,xy.y),min(1.-xy.x,1.-xy.y)))*smoothstep(0.,.25,r.z);
 vec3 wall=texture2D(reflection,xy).rgb*mask;
 float dot2=exp(-pow(length((uv-vec2(-.26+.09*sin(time*.23),.34))*vec2(47.,54.)),2.))*smoothstep(.23,.8,r.z);
 gl_FragColor=vec4(wall*.32+vec3(.66,.86,1.)*(glint*1.34+dot2*.85+rim*.083+streak*.21),smoothstep(-.08,.53,iris));}`}))
 dome.position.set(0,-20,-7);scene.add(dome)
}
export function vault(scene){
 let b=new Batch(scene)
 // Road and abandoned dendrites
 for(let i=0;i<28;i++){
 let d=i?.12*R():0,a=R()*tau,h=d*Math.sin(a),z=d*Math.cos(a)
 let p=b.tube([[-.57,.012,-.05],[-.31,.29+h*.25,-.175],[.36,.4+h,-.2+z],[.94,.86+h,-.19+z],[1.55,.84+h,-.32+z],[2.15,1.18,-.62]],i?.003+R()*.011:.077,5,1,86,i?6:18,i/28,.24)
 if(!i)mark(p,1,.08)
 }
 for(let i=0;i<31;i++){
 let y=R()*1.7-.54,z=-R()*.62
 b.tube([[-.31,.256,-.056],[.32,.35,-.23],[.53,y*.6+.29,z],[1.6,y,z],[1.92,y-.12,z-.11]],.002+R()*.009,6,1,32,5,R())
 }
 // Three asymmetrical hanging crinoids
 for(let j=0;j<3;j++){
 let [x,y,z]=anchors[2+j]
 let root=[x+.16,y+1,z-.13]
 for(let i=0;i<96;i++){
 let a=i/95-.5,fold=Math.sin(a*39)*.12
 let p=b.tube([root,[x+a*.28,y+.42,z+fold*.44],[x+a*.89,y+.1,z+fold],[x+a*1.52,y-.48+.32*Math.abs(a),z+.26+fold],[x+a*1.32,y-1+Math.abs(a)**2*1.87+.13*Math.sin(a*23+j),z+fold-.06]],i%9===0?.034:.005+R()*.01,7,j+2,30,6,i/96,.13+R()*.17)
 if(i%5===0)mark(p,j+2,.036)
 if(i%3===0){
 let m=p.getPoint(.73)
 for(let l=1;l<=3;l++)b.tube([m.toArray(),[m.x+.09,m.y-.04*l,m.z+.08],[m.x+.13,m.y-.058*l,m.z+.24]],.005,7,j+2,9,4,i/96)
 }
 }
 b.tube([root,[x,y+1.8,z-.7],[x+2,5,-2],[x+4,7,-4]],.084,8,5,26,9)
 }
 b.flush()
 // The viaduct, channels at different heights surround a central notch
 for(let j=0;j<84;j++){
 let x=R()*18-1,y=R()*12-6,z=-2.8-R()*4.2
 let base=[[x-5,y-5,z-1],[x-1,y-1,z],[x,y,z],[x+3,y+2,z+R()],[x+8,y-2,z-3]]
 for(let l=0;l<12;l++){
 let q=base.map(([a,d,e],i)=>[a+R()*.36,d+R()*.46,e+R()*.52])
 let path=b.tube(q,l?.009+R()*.024:.088+R()*.08,8,5+j%9,31,l?4:7,R(),l?.13+.23*R():.045)
 if(l===0)mark(path,5+j%9,.18)
 if(l%3===1){
 let m=path.getPoint(.51)
 b.tube([m.toArray(),[m.x-.15,m.y+1,m.z-.2],[m.x+R()*2,m.y+2,m.z-1],[m.x+R()*4,m.y+5,m.z-3]],.011+R()*.025,8,5+j%9,19,4)
 }
 }
 }
 // paired inputs; coincidence gate
 let ways=[[[5,1,-.6],[6.6,1,-1.2],[7.2,.36,-.98],[8,0,-1]],[[6,-3,-1.8],[6.7,-1.7,-1.3],[7.4,-.4,-.9],[8,0,-1]],[[8,0,-1],[8.55,.14,-.8],[9.42,.66,-1.33],[10.74,.17,-1.04],[11.1,.31,-.52]]]
 ways.forEach((path,i)=>{
 for(let j=0;j<28;j++){
 let p=b.tube(path.map(([x,y,z])=>[x,y+(j?(R()-.5)*.18:0),z+(j?(R()-.5)*.15:0)]),j?.008:.056,i===2?9:18+i,i+5,36,8,R(),.18)
 if(!j){mark(p,i+5,.07);if(i===2)hits.gate=p}
 }})
 b.flush()
 // receptive fringe
 for(let j=0;j<68;j++){
 let x=11.8+Math.cos(j*2.4)*(2.4+R()*.85),y=.32+Math.sin(j*2.4)*(1.8+R()*.67)
 b.tube([[x,y,-3],[x,y,-1.6],[x+.3,y+.21,-.87],[x+.22,y+.18,-.27+R()*.32]],.012+R()*.04,12,9,26,6)
 }
 b.flush()
}
export function shrine(scene,m){
 let b=new Batch(scene),paths=[]
 for(let j=0;j<5;j++){
 let pts=m.shape.map(([x,y,z],i)=>{
 let s=m.beats[i],a=j===1?-1:1,d=[1,1.4,.59,2.1,1][j]
 return [12+x*a*d+[0,2.7,-1.87,.43,0][j],.32+y*d+[0,.64,1.21,-2.91,0][j],-.53+z*d+(j===2?.66*Math.sin(6*s):j===4?Math.sin(s*Math.PI)*1.2:-.18*j)]
 })
 if(j===4)pts=pts.map(([x,y,z],i)=>[x,y+.73*Math.sin(Math.PI*m.beats[i]),z])
 for(let i=0;i<22;i++){
 let p=b.tube(pts.map(([x,y,z],h)=>[x,y+Math.sin(h+i)*.04,z+Math.cos(h+i)*.048]),i?.004:.039,j?11:10,8,Math.max(75,pts.length*5),i?5:12,j/5)
 if(!i)paths.push(p)
 }
 }
 // Root the written line in the chamber wall: cartilage, lateral feeders and fibrils.
 let trunk=paths[0]
 for(let i=0;i<44;i++){
 let u=i/43,p=trunk.getPoint(u),v=trunk.getTangent(u)
 let d=i%2?1:-1,f=(i*37%43)/43
 let n=V(-v.y*d,v.x*d,.21*Math.sin(i*3)).normalize(),offset=.13+.25*f
 let foot=p.clone().addScaledVector(n,offset)
 let far=V(12+1.97*Math.cos(i*2.4),.32+1.67*Math.sin(i*2.4),-1.66-f)
 let knee=foot.clone().lerp(far,.39);knee.z-=.18
 let root=[p,foot,knee,far]
 for(let h=0;h<5;h++){
 let q=root.map((v,j)=>[v.x+h*.014*Math.sin(j*2+h),v.y+h*.016*Math.cos(j*3+h),v.z-.043-j*.066])
 b.tube(q,h?.0045:.015+f*.023,30,8,23,6,u,.036+.07*f)
 }
 let j=trunk.getPoint(Math.min(1,u+.06))
 b.tube([p.toArray(),foot.toArray(),j.toArray()],.009,30,8,16,5,u,.09)
 }
 b.flush();return {b,paths}
}
// Off-axis blooms: three tiny organs, different stimuli
export function relics(scene){
 let b=new Batch(scene)
 for(let j=0;j<3;j++)for(let i=0;i<39;i++){
 let a=tau*i/39,x=[-.62,3.78,8][j],y=[-.21,-.19,-.24][j],z=[.093,.14,-.62][j],r=[.11,.45,.32][j],pts=[]
 for(let l=0;l<=12;l++){
 let u=l/12,theta=a+u*(j+1)*.67,w=Math.sin(Math.PI*u)*(.6+.34*Math.sin(5*a))
 pts.push([x+r*w*Math.cos(theta),y+r*w*Math.sin(theta),z+r*(u-.5)*1.74])}
 b.tube(pts,r*.026,20+j,j+1,24,5,i/39)
 }
 b.flush()
}
// Long ciliary ligaments, raised over the lamellae. The anterior ones
// delineate a second, scalloped lip and catch the moving occultation.
export function ligaments(scene){
 let b=new Batch(scene)
 for(let i=0;i<182;i++){
 let ang=tau*i/182, twist=(.55+.4*Math.cos(ang*19))*.32
 let fluted=Math.sin(ang*19)
 for(let j=0;j<7;j++){
 let pts=[],f=R(),offset=(f-.5)*.051,extent=20+R()*10
 for(let n=0;n<=18;n++){
 let s=n/18,a=ang+twist*s+.04*Math.sin(6*s+ang*13)+offset*(.08+1.12*Math.sin(s*Math.PI))+.005*Math.sin(n*2+f*12)
 let r=10.3+fluted*.63+extent*s
 let z=2.2+1.6*fluted+Math.sin(a*27+s*12)*.97+.32*Math.sin(n+f*2)
 if(Math.sin(a)>.71&&r>15&&r<30)z-=3*Math.sin(Math.PI*(r-15)/15)
 pts.push(polar(a,r,z))
 }
 let p=b.tube(pts,j?.021+R()**3*.09:.164, j?14:15,i%16,37,5,f,.06+R()*.07)
 if(!j)mark(p,i%16,.16)
 }
 }
 b.flush()
}
// Folded collarette, finer radial threads at its inner lip
export function collarette(scene){
 let b=new Batch(scene)
 for(let j=0;j<78;j++){
 let a=j/78*tau,off=.12*Math.sin(11*a)+.07*Math.sin(27*a),bend=R()*.14+.05
 for(let i=0;i<10;i++){
 let pts=[],u=R()-.5,az=a+u*.075,f=R(),length=15+R()*14
 for(let n=0;n<=24;n++){
 let s=n/24,r=10.1+length*s+Math.sin(az*17)*.54
 let h=az+off*s+bend*s+.022*Math.sin(11*s+3*a)+.006*Math.sin(s*22+f*3)+u*.023*Math.sin(s*24)
 let z=3.4+.85*Math.cos(a*15+5*s)+u+Math.sin(s*10+a*9)*1.1
 if(r>15&&Math.sin(h)>.6)z-=5*Math.sin(Math.min(1,(r-15)/16)*Math.PI)
 pts.push(polar(h,r,z))
 }
 b.tube(pts,i?.045+R()*.095:.26,23,j%16,34,6,i/10,.09+R()*.1)
 }
 }
 b.flush()
}
// A second, smaller synapse grows downstream only after an answer.
export function daughter(scene){
 let b=new Batch(scene)
 for(let j=0;j<17;j++){
 let a=j*tau/17,r=j?.026:0,y=Math.sin(a)*r,z=Math.cos(a)*r
 for(let side of [0,1]){
 let pts=side?[[.523,-.099,.155],[.609,-.114,.16],[.71,-.15,.09],[.98,-.05,.03]]:[[.12,0,.04],[.264,-.02,.085],[.36,-.098,.12],[.485,-.1,.155]]
 b.tube(pts.map(([x,h,k])=>[x,h+y,k+z]),j?.0019:.027,28+side,0,45,j?4:18,j/17,.1,s=>{let d=side?s:1-s;return Math.min(1,Math.sqrt(12*d))*(.72+.48*Math.exp(-Math.pow((d-.09)*12,2)))})
 }}
 b.flush()
}
