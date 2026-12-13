import {T,V,C,sin,cos,pi,tau,random,rand,stage,group,put,metal,flat,shader,cube,batch,rod,ring,dust,star,path} from './photon.js'
import {smooth,clamp} from './memory.js'
const copper=0xf9ad59,ice=0x48f5ff
// The same outline is built as a branch, a circuit, and a wave in the archive.
export function signature(scene,width,clr){
 let root=group(scene),version=-1,line,tip=star(root,clr,width*.27),dots,ink=flat(clr,2.6)
 return {root,step(m,f){
 if(version!==m.rev){
 version=m.rev
 for(let a of [line,dots])if(a){root.remove(a);a.geometry.dispose();a.dispose?.()}
 let pts=m.shape.map(([x,y,z])=>V(x,y,z).multiplyScalar(width*.5))
 line=put(root,new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'catmullrom',.27),180,width*.0037,6),ink)
 let beads=batch(root,new T.OctahedronGeometry(),ink)
 for(let i of m.accents)beads.add(pts[i],Array(3).fill(width*.015),0xffffff)
 dots=beads.end()
 }
 f=clamp(f)
 let i=Math.max(0,Math.min(m.beats.length-2,m.beats.findLastIndex(t=>t<=f)))
 let p=clamp((f-m.beats[i])/(m.beats[i+1]-m.beats[i]||1))
 line.geometry.parameters.path.getPoint((i+p)/(m.beats.length-1),tip.position)
 }}
}
export function boot(end=false){
 let scene=stage(0,0x030813,.035,0x375779,0xffb95f,[-1,.54,-.93])
 let gold=metal(0xffc078,.68),board=metal(0x0a1423),traces=batch(scene,cube(),metal(0xffffff,.61)),led=batch(scene,cube(),flat(0xffffff,1.7))
 put(scene,cube(),board,0,-.31,0).scale.set(90,.56,90)
 for(let side of [-1,1])for(let j=-88;j<=88;j++){
 let z=j*.28,d=2+random(6),dz=Math.sign(z)*(.45+random(3)),w=.036+random(.058),color=random()<.37?0x55738c:copper
 let a=V(side*(.48+Math.min(6,Math.abs(j)*.074)),0,z),b=V(a.x+side*d,0,z),c=V(b.x+Math.abs(dz)*side,0,z+dz),e=V(side*38,0,c.z)
 if(!j)continue
 for(let [p,q] of [[a,b],[b,c],[c,e]])rod(traces,p,q,w,color,.032)
 traces.add(a,[.21,.07,.16],color)
 if(random()<.36)led.add(a,[.14,.09,.034],random()<.5?ice:copper)
 for(let i=0;i<4;i++){
 let h=random(1.7)+.15,x=side*(random(26)+4),v=z*1.55
 if(Math.abs(v)<3.6&&Math.abs(x)<15)continue
 traces.add(V(x,h/2,v),[.51,h,.39],0x172537)
 for(let k of [-.16,.16])traces.add(V(x+k,h*.52,v),[.08,h,.41],color)
 if(random()<.18)led.add(V(x,h+.02,v),[.22,.04,.035],ice)
 }}
 for(let s of [-1,1]){
 let g=group(scene);g.scale.x=s
 for(let j=-4;j<=4;j++){
 let w=j===0?.085:.009
 put(g,cube(),gold,16.23,.083,j*.041).scale.set(32,w,.021)
 }
 for(let i=0;i<7;i++)put(g,cube(),i%2?board:gold,.39+i*.08,.087,0).scale.set(.072,.159,.32)
 for(let j of [-1,1])put(g,cube(),gold,.286,.098,j*.098).scale.set(.16,.117,.102)
 for(let j=0;j<3;j++)put(g,cube(),flat(ice),.41+j*.047,.17,.05).scale.set(.014,.008,.128-j*.031)
 }
 for(let j=0;j<24;j++){
 let a=tau*j/24,x=sin(a)*3,z=cos(a)*3
 if(Math.abs(z)<1.45||z>1.8)continue
 let h=random(1.7)+.35
 for(let k=0;k<4;k++)traces.add(V(x,h*k/4,z),[.33,h*.234,.44],k===3?0x7e5836:0x0c2338,[0,a,0])
 led.add(V(x,h*.811,z),[.25,.018,.031],ice,[0,a,0])
 }
 traces.end();led.end()
 let l=new T.PointLight(0xff8c23,1,4),r=new T.PointLight(ice,.1,3);scene.add(l,r)
 let pulse=star(scene,0xff9c25,1.6),echo=star(scene,ice,1.35,.25,.19,0),link=put(scene,cube(),flat(ice,4),0,.16,0)
 let sig=signature(scene,.73,ice);sig.root.position.set(0,.54,0)
 dust(scene,2300,14,5,copper,.024)
 let wake={value:-1},lights=batch(scene,cube(),shader(`
 uniform float spread; varying vec3 color;
 void main(){
 vec3 pos=instanceMatrix[3].xyz;
 float signal=spread-length(pos.xz);
 float k=smoothstep(0.,.58,signal);
 color=instanceColor*(.26+2.8*exp(-max(0.,signal)*.4))*k;
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position*k,1.);
 }`,`varying vec3 color;void main(){gl_FragColor=vec4(color,1.);}`,{spread:wake}))
 for(let i=-36;i<=36;i++)for(let j of [-1,1]){
 let z=.28*i
 for(let k=0;k<39;k++){
 let x=.53+Math.abs(i)*.074+.29*k
 lights.add(V(j*x,.116,z),[.244,.022,.034],k%7?ice:copper)
 }}
 let mesh=lights.end()
 let route=path([[0,-3.1,.46,.91,-3.7,.12,0],[.13,-1.6,.31,.61,-1.97,.15,0],[.22,0,.43,1.29,0,.13,0],[.35,.58,.74,1.9,0,.11,0],[.48,1.8,3.5,2,-.7,0,0],[.6,0,.47,1.36,0,.15,0],[.76,-1,1.8,4,0,0,0],[.89,0,13,2,0,0,0],[1,0,.95,.24,0,.1,0]])
 let back=path([[0,0,19,3,0,0,0],[.23,-6,9,7,0,0,0],[.44,2.2,3.5,4,0,.1,0],[.61,0,.63,1.65,0,.19,0],[.67,0,.43,1.29,0,.13,0],[.8,0,.47,1.36,0,.15,0],[1,0,.65,1.99,0,.26,0]])
 return {scene,route:end?back:route,step(u,s,m,o){
 let t=u*(end?70:55),dt=t-(end?(t<50?47:56):t<21?12:t<38?32:49),coda=end&&t>=60
 let x=-.249-Math.max(0,-dt)*(t<21?.292:.24),f=Math.exp(-Math.max(0,dt)*1.85),g=Math.exp(-Math.abs(dt-(end&&t>50?-(m.final?.horizon||.8):1.23))*2)
 if(coda){
 let phase=(s-o.invite)%9
 f=m.beats.reduce((a,b,i)=>i===m.open?a:Math.max(a,Math.exp(-Math.abs(phase-3.8*b)*6)),.055)
 g=.11+.7*Math.exp(-Math.abs(phase-m.target)*3)+.8*Math.exp(-Math.abs(phase-7)*3)
 }
 let connected=end&&m.bridge>=0?smooth(0,1.3,s-m.bridge):0
 mesh.visible=connected>0
 wake.value=2.1*(s-m.bridge)
 let recoil=Math.exp(-Math.max(0,s-m.jolt)*4)
 echo.position.x=.25+.19*recoil
 if(connected){f=.76+.23*sin(s*3);g=.76-.23*sin(s*3)}
 pulse.position.set(x,.181,0);l.position.copy(pulse.position);r.position.copy(echo.position)
 l.intensity=.16*f;r.intensity=.18*g
 pulse.scale.setScalar(1.06*f+.023);echo.scale.setScalar(1.1*g+.026)
 link.scale.set(.5*connected,.017,.018)
 sig.root.visible=end&&t>26||o.returned&&t>34
 sig.root.scale.setScalar((end?smooth(26,42,t):smooth(34,38,t))*(1-.75*recoil))
 sig.step(m,connected?(s-m.bridge)%5/5:coda?(s-o.invite)%9/3.8:t%5/5)
 }}
}
function ocean(scene){
 let water=put(scene,new T.PlaneGeometry(340,340,260,260),shader(`
 uniform float sec;varying vec3 P;
 void main(){P=vec3(position.x,0.,position.y);P.y=.16*sin(P.x*.59+sec)*cos(P.z*.48+sec*.83)+.09*sin(P.z*1.1+sec*1.7);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`
 varying vec3 P;float waves(vec2 p){return noise(p*vec2(.89,3.)+sec*.28)+.22*noise(p*vec2(3.,14.)-sec*.6)+.054*noise(p*vec2(11.,43.)+sec*.87);}
 void main(){
 vec2 p=P.xz;float h=waves(p);
 vec3 N=normalize(vec3((h-waves(p+vec2(.032,0.)))*2.,1.,(h-waves(p+vec2(0.,.032)))*2.));
 vec3 v=normalize(P-cameraPosition),r=reflect(v,N),sun=normalize(vec3(-.42,.173,-1.));
 float f=pow(1.-abs(dot(N,v)),4.);
 vec3 a=mix(vec3(.003,.062,.085),vec3(.23,.6,.66),f)+vec3(.02,.37,.39)*pow(h,6.);
 a+=vec3(1.,.48,.14)*(pow(max(dot(sun,r),0.),28.)*.8+pow(max(dot(sun,r),0.),320.)*6.);
 a+=vec3(.02,.84,.99)*exp(-abs(length(p-vec2(0.,-17.))-mod(sec*2.,18.))*3.)*h;
 gl_FragColor=vec4(mix(a,vec3(.33,.48,.55),smoothstep(32.,130.,distance(P,cameraPosition))),1.);}`))
 water.frustumCulled=false
}
export function tide(){
 let scene=stage(1,0x9ebbc6,.015,0x367c9b,0xffb25c,[-.42,.173,-1],.285)
 ocean(scene)
 let cliffs=batch(scene,new T.CylinderGeometry(.74,1,1,6),metal(0xffffff))
 for(let j=0;j<48;j++){
 let x=(j%2?1:-1)*(random(61)+13),z=rand(72),h=random(23)+3
 for(let i=0;i<45;i++){
 let a=rand(6),b=rand(6),w=.32+random(1.55),y=h*(1-Math.hypot(a,b)/9)*(.65+random(.62))
 cliffs.add(V(x+a,y/2-1,z+b),[w,y+2,w],random()<.5?0x163645:0x174953)
 }}
 cliffs.end()
 let gate=group(scene,0,1,-17),marks=batch(gate,cube(),metal(0xffffff))
 for(let j=0;j<185;j++){
 let a=tau*j/185,w=.3+random(1.1)
 marks.add(V(10*sin(a),10*cos(a),0),[.306,w,1.4],j%7?0x154555:copper,[0,0,-a])
 }
 marks.end();ring(gate,9.26,.065,flat(ice,3));ring(gate,10.8,.035,flat(copper,3))
 let rays=[]
 for(let i=0;i<17;i++){
 let a=group(scene),g=new T.PlaneGeometry(2,2,28,18),m=shader(`varying vec2 q;uniform float sec;void main(){q=position.xy;float w=abs(q.x);
 vec3 p=vec3(q.x*2.,w*sin(sec*1.4+w*2.)*.78+.23*(1.-w),q.y*(1.-w)*.87+w*w);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,`varying vec2 q;void main(){
 float stripe=pow(abs(sin(26.*q.x+q.y*2.)),16.);gl_FragColor=vec4(vec3(.004,.04,.087)+vec3(.02,.76,.81)*(stripe*.6+smoothstep(.76,1.,abs(q.y))),1.);}`)
 put(a,g,m);star(a,ice,.84,0,.24,.16);a.scale.setScalar(i===0?1.52:.37+random(.45));rays.push(a)
 }
 return {scene,route:path([[0,0,21,39,0,4,-20],[.22,-4,3,26,0,2,-9],[.4,1,1.14,13,-3,2,-11],[.63,-3,4,2,0,4,-17],[.79,3,5,-10,0,3,-19],[.92,0,2,-24,2,5,-51],[1,5,13,-40,-7,9,-68]]),step(u,s){
 gate.rotation.z=s*.072;gate.position.y=.62+2.3*smooth(.14,.51,u)
 rays.forEach((a,i)=>{a.position.set(sin(s*.21+i*4)*(i?10:3),2.6+(i?i*.38:0)+sin(s*.41+i)*1.54,26-u*65-i*2.4);a.rotation.z=.31*cos(s*.21+i*4)})
 }}
}
export function forest(){
 let scene=stage(2,0x39275d,.029,0x8471cb,0xff7183,[-.36,.65,-1])
 let wood=batch(scene,new T.CylinderGeometry(.63,1,1,6),metal(0xffffff)),leaves=batch(scene,new T.OctahedronGeometry(),flat(0xffffff,1.18)),sap=batch(scene,cube(),flat(0xffffff,2))
 function grow(a,dir,len,w,n,clr){
 let b=a.clone().addScaledVector(dir,len)
 rod(wood,a,b,w,0x31465a)
 rod(sap,a.clone().add(V(0,0,w*.85)),b.clone().add(V(0,0,w*.57)),w*.047,clr)
 if(!n){
 for(let i=0;i<4;i++)leaves.add(b.clone().add(V(rand(.46),rand(.36),rand(.48))),[.081,.23+random(.65),.145],C(clr).multiplyScalar(.17+random(1.35)),[rand(1),rand(2),rand(1.3)])
 }else for(let j of [-1,1]){
 let q=V(j*(.29+random(.92)),.23+rand(.57),rand(1.08)).addScaledVector(dir,.77).normalize()
 grow(b,q,len*(.59+random(.24)),w*.665,n-1,clr)
 }}
 for(let i=0;i<77;i++){
 let x=(i%2?1:-1)*(7.4+random(29)),z=rand(49)
 grow(V(x,-.6,z),V(rand(.12),1,rand(.08)).normalize(),2.2+random(6),.38+random(.71),5,[0xff5299,0x44ffe6,0xf4ab55,0x9c86ff][i%4])
 }
 wood.end();leaves.end();sap.end()
 let rocks=batch(scene,new T.IcosahedronGeometry(1,0),metal(0xffffff,.16))
 for(let i=0;i<5600;i++){let x=rand(30),z=rand(55);rocks.add(V(x,-.49,z),[.7+random(1.6),.31+random(Math.min(2.8,.12*Math.abs(x))),1.33],i%3?0x1b2944:0x372447)}
 rocks.end()
 put(scene,cube(),metal(0x102035),0,-.43,0).scale.set(95,.47,140)
 let f=dust(scene,9100,30,12,0xffd473,.075);f.position.y=6
 let seed=group(scene,0,4,-5),sig=signature(seed,3.8,0xffbf58),b=batch(seed,new T.OctahedronGeometry(),metal(0xffffff))
 for(let j=0;j<95;j++){
 let a=j*2.4,r=2.8+random(.84)
 b.add(V(sin(a)*r,cos(a)*r,rand(.58)),[.14,.5+random(.95),.21],j%2?0x339ca1:0x9d527f,[rand(.65),0,-a])
 }
 let spokes=b.end()
 ring(seed,2.53,.016,flat(ice,3))
 let roots=batch(seed,cube(),flat(0xffffff))
 for(let j=0;j<29;j++){
 let a=rand(1.45),p=V(2.63*sin(a),-2.63*cos(a),0)
 for(let k=0;k<6;k++){let q=p.clone().add(V(rand(.47),-.65,rand(.41)));rod(roots,p,q,.026,0x6eead2);p=q}
 }
 roots.end()
 return {scene,route:path([[0,0,3,20,0,4,-5],[.13,1.9,3,5,0,4,-5],[.29,-1,4,2,0,4,-5],[.54,1,4.6,3,0,4,-5],[.74,3,1.52,5,-1,6,-6],[.89,-1,13,4,0,6,-5],[1,0,24,-6,.2,1,-8]]),step(u,s,m,o){
 seed.position.y=4+sin(s*.41)*.18;spokes.rotation.z=.15*s
 sig.step(m,(u*70+3)%15/4);sig.root.scale.setScalar(.85+.15*sin(s*1.15)+.19*Math.exp(-(s-o.touch)*2))
 f.rotation.y=s*.013
 }}
}
