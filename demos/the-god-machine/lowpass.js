import {bridges,relic} from './span.js?v=60'
import {T,V,tau,pi,cos,sin,shader,sky,smooth,rail,group,instances,obj,glow,material,ring,lamp,rng} from './atelier.js?v=60'
import {land,stone} from './regolith.js?v=60'
import {basin,N,B,step,track} from './geology.js?v=60'
const vert=`
varying vec3 W,N;
void main(){
 vec3 p=position,n=normal;
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;
 #endif
 W=p;N=normalize(n);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const frag=`
uniform sampler2D rock;
varying vec3 W,N;
void main(){
 vec3 L=normalize(vec3(-1.,.39,-.63)),V=normalize(cameraPosition-W);
 vec2 uv=(W.xz+vec2(50.,62.))*.01;
 vec2 tex=texture2D(rock,uv).rg;
 vec3 n=normalize(N);
 float footprint=clamp(length(W-cameraPosition)/max(.25,abs(dot(V,n)))*.0012,.00001,1.);
 float layer=fb(W*.64),grain=mix(noise3(W*17.),.5,ramp(.013,.046,footprint)),sand=mix(noise3(W*79.),.5,ramp(.0025,.009,footprint)),fine=mix(noise3(W*248.),.5,ramp(.0009,.003,footprint));
 float seam=abs(fract(W.y*1.8+layer*5.+grain*.12)-.5);
 float ore=smoothstep(.01,.08,seam);
 float lumps=.18*noise3(W*3.7)+.059*grain+.012*sand+.002*fine+.019*ore;
 vec3 dx=dFdx(W),dy=dFdy(W),a=cross(dy,n),b=cross(n,dx);
 float det=dot(dx,a);
 n=normalize(n-.17*sign(det)*(a*dFdx(lumps)+b*dFdy(lumps))/max(1.e-9,abs(det)));
 float shadow=1.-smoothstep(.461,.579,tex.r);
 #ifdef USE_INSTANCING
 shadow=1.-smoothstep(.495,.617,tex.r);
 #endif
 // A shadow crosses the valley from a structure just out of frame.
 vec2 occult=vec2(W.x+W.y/.29+3.-(t-16.)*3.7,W.z-7.-W.x*.37);
 float hub=length(occult),tooth=atan(occult.y,occult.x);
 float arm=ramp(.88,.998,cos(6.*tooth+.09*t))*ramp(6.,5.,hub);
 float brass=ramp(.44,.09,abs(hub-5.4))+.8*ramp(.25,.08,abs(hub-4.7))+ramp(1.43,1.1,hub)+arm;
 shadow*=1.-.89*sat(brass)*ramp(8.,13.,t)*ramp(24.,20.,t);
 float eclipse=ramp(10.,14.3,t)*(1.-ramp(21.,27.,t));
 float bridge=exp(-pow(abs(W.z-8.8+.28*W.x)*.69,4.))+exp(-pow(abs(W.z+.81-.25*W.x)*.76,4.));
 shadow*=1.-.85*sat(bridge)*ramp(3.,.45,W.y);
 shadow*=1.-.97*eclipse;
 float ndl=max(0.,dot(n,L));
 float polish=pow(max(0.,dot(n,normalize(V+L))),32.)*sand;
 vec3 gravel=mix(vec3(.076,.093,.12),vec3(.44,.37,.31),smoothstep(.22,.73,layer));
 gravel*=mix(.45,1.,ore)*(.36+.49*grain+.62*sand+.27*fine);
 vec3 c=(gravel*ndl+.23*polish)*vec3(2.48,1.79,1.11)*shadow;
 c+=gravel*vec3(.134,.199,.273)*(.26+.69*n.y)*tex.g*tex.g;
 c+=vec3(.096,.047,.018)*gravel*max(0.,-dot(n,L));
 c+=eclipse*gravel*(vec3(.028,.078,.18)+vec3(.87,.37,.078)*exp(-abs(W.x-.21*sin(W.z*2.5))*2.)*exp(-abs(W.z-29.+1.44*t)*.42))*(.86+.59*grain);
 float radial=length(W.xz+vec2(0,23));
 float az=atan(W.x,W.z+23.);
 float mark=exp(-abs(radial-8.4)*19.)+exp(-abs(radial-6.91)*22.)+pow(.5+.5*cos(6.*az),120.)*ramp(11.,7.,radial);
 c+=vec3(.52,.21,.046)*mark*tex.g*(.05+1.2*ramp(29.,35.,t));
 gl_FragColor=vec4(mix(max(c,0.),vec3(.043,.06,.119),ramp(25.,76.,length(cameraPosition-W))*.55),1.);`
export function traverse(scene,u){
 const {heights,atlas,debris}=land||basin(),R=rng(546)
 const sample=(x,z)=>heights[Math.round((z+62)/step)*N+Math.round((x+50)/step)]
 let tex=new T.DataTexture(atlas,N,N,T.RGFormat);tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 let g=new T.PlaneGeometry(B,B,N-1,N-1).rotateX(-pi/2).translate(0,0,-12)
 for(let i=0;i<N*N;i++)g.attributes.position.setY(i,heights[i])
 g.computeVertexNormals()
 let mat=shader({...u,rock:{value:tex}},vert,frag)
 mat.addEventListener('dispose',()=>tex.dispose())
 obj(scene,g,mat);bridges(scene,mat,sample)
 for(let j=0;j<10;j++){
 let list=debris.filter((a,i)=>i%10===j)
 instances(scene,stone(j*139+17,j%3,j%3?1:2),mat,list.length,(o,i)=>{
 let [x,y,z,r]=list[i];o.position.set(x,y,z);o.rotation.set(R()*.6,R()*6.28,R()*.43);o.scale.setScalar(r)
 })}
 sky(scene,u,`
 void main(){
 vec3 p=normalize(ray),sun=normalize(vec3(-.64+.439*ramp(6.,16.,t),.246,-1.)),q=normalize(vec3(.16,.433,-1.));
 float occult=ramp(.49,.46,length(cross(q,sun)));
 vec3 color=vec3(.002,.004,.014)+stars(p)*1.32;
 float d=length(p-sun);
 color+=vec3(1.,.62,.3)*(.0025/(.00053+d*d)+3.*ramp(.047,.032,d));
 vec3 v=p-q*dot(p,q);float h=dot(v,v);float R=.475;
 vec3 n=normalize(v-q*sqrt(max(.0,R*R-h)));
 float lam=dot(n,normalize(vec3(-1.,.44,-.29))),rim=pow(1.-abs(dot(n,p)),2.);
 float z=n.y+.33*n.x+.08*fb(n*8.+t*.009);
 float w=fb(n*6.+vec3(z*25.,t*.009,0.));
 vec3 jove=mix(vec3(.022,.09,.16),vec3(.98,.74,.49),smoothstep(.19,.85,w+.14*sin(z*59.)));
 vec3 axis=normalize(vec3(.31,1.,.345));
 float inclination=dot(axis,p);
 float plane=dot(q,axis)/max(.00001,inclination);
 float band=length(p*plane-q);
 float depth=dot(p,q)-sqrt(max(0.,R*R-h));
 vec3 world=jove*(.045+sat(lam)*.84)*(.78+.22*cos(z*113.)) +rim*vec3(.17,.54,.95)*(.29+sat(lam));
 color=mix(color,world,ramp(R*R+.0007,R*R,h)*step(0.,dot(p,q)));
 float halo=exp(-88.*abs(h-R*R));
 color+=vec3(1.,.69,.3)*halo*exp(-d*7.)*(3.+5.*occult)*step(0.,dot(p,q));
 color+=vec3(.26,.52,1.)*exp(-124.*abs(h-R*R))*.22*step(0.,dot(p,q));
 float rings=ramp(.551,.575,band)*ramp(.92,.88,band)*(1.-ramp(.014,.005,abs(band-.71)))*(1.-ramp(.005,.002,abs(band-.822)));
 float strands=noise3(vec3(163.*band,1.,1.))*.47+noise3(vec3(573.*band,0.,0.))*.31+.18*cos(band*51.);
 float ice=mix(.29,1.,ramp(.57,.71,band))*rings*(.53+strands);
 float sunlight=ramp(.41,.57,length(cross(p*plane-q,sun)));
 color=mix(color,vec3(.86,.71,.51)*ice*(.18+sunlight),sat(ice*1.43)*max(step(R*R,h),step(plane,depth)));
 gl_FragColor=vec4(color,1.);`)
 let site=group(scene,0,0,-23),brass=material(0xc3884e),coal=material(0x262634),vein=glow(0xffb05d)
 let moveRelic=relic(site)
 let arch=group(site);arch.rotation.set(-1.34,.11,.37)
 for(let j=0;j<5;j++)ring(arch,7+j*.22,j%2?.12:.034,j%2?coal:brass)
 instances(arch,new T.BoxGeometry,brass,256,(o,i)=>{
 let a=i*tau/256;o.rotation.z=a;o.position.set(7.48*cos(a),7.48*sin(a),0);o.scale.set(i%8?.41:1.43,.073,.39)})
 const pillars=instances(site,new T.CylinderGeometry(.54,1.03,1,6),coal,36,(o,i)=>{
 let a=i*tau/36;o.position.set(9.1*cos(a),.2,9.1*sin(a));o.rotation.set(R()*.23,-a,R()*.14);o.scale.y=i%6?1.5+R()*2:8})
 // Seven polished facets act as a portal. Each ray bends toward the next sea,
 // crossing internal planes of inclusions, with wavelength-dependent deviation.
 let mineral=shader(u,`
 varying vec3 W;varying vec2 facet;
 void main(){facet=uv;W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,`
 varying vec3 W;varying vec2 facet;
 vec3 through(vec3 r){
 float h=r.y+.024*noise3(r*57.);
 vec3 p=r;
 if(h<0.)p.y=abs(h)+.088*noise3(r*114.+t*.42);
 float sun=length(p-normalize(vec3(-.29,.105,-1.)));
 float w=fb(vec3(p.xz*3.,p.y*7.+t*.061));
 vec3 dawn=mix(vec3(1.44,.43,.146),vec3(.021,.009,.13),ramp(0.,.49,p.y))*(.34+.68*w);
 dawn+=vec3(1.,.74,.35)*(.018/(sun*sun+.00046));
 if(h<0.)dawn*=.12+.8*noise3(vec3(29.*p.x,h*224.,.81*t));
 return dawn;
 }
 void main(){
 vec3 I=normalize(W-cameraPosition),n=normalize(cross(dFdx(W),dFdy(W)));
 vec3 r=refract(I,n,.687),ref=reflect(I,n);
 float fres=.056+.94*pow(1.-sat(dot(-I,n)),4.);
 float a=ramp(38.,44.,t),rim=length(ref-normalize(vec3(-1.,.29,-.37)));
 vec2 st=fract(facet*vec2(7.,4.));
 float trim=exp(-min(min(st.x,1.-st.x),min(st.y,1.-st.y))*65.);
 vec3 body=vec3(.006,.073,.119)*(.5+.5*ref.y);
 vec3 p=W-vec3(0.,2.4,-23.);
 for(int i=0;i<15;i++){
 float f=float(i)/15.;
 vec3 q=p+r*f*3.23;
 q.xz*=rot(t*.055);
 float haze=noise3(q*3.9)+.18*noise3(q*12.);
 float cut=abs(q.y+q.x*.87+q.z*.28+.33*haze);
 float flake=exp(-abs(haze-.55)*68.);
 float wave=exp(-abs(length(q)-1.28)*26.);
 body+=vec3(.017,.144,.244)*(flake*.28+wave*.24+exp(-cut*24.))*(1.-f);
 }
 body+=vec3(.26,.64,.96)*(.19+.81*fres)*(.05+fb(ref*3.)*.53)+vec3(1.,.73,.37)*(.06+.22*trim)*trim;
 body+=vec3(1.,.87,.59)*.024/(.004+rim*rim);
 vec3 day=through(r);day.r=through(refract(I,n,.672)).r;day.b=through(refract(I,n,.7)).b;
 gl_FragColor=vec4(body*(.29+1.17*sat(dot(n,normalize(vec3(-1.,.3,.15)))))*(1.-a*.68)+day*(.013+.66*a)*(.42+.58*sat(.5-ref.x)),1.);`,{side:T.DoubleSide})
 let diamond=obj(site,new T.LatheGeometry([[0,-1],[.91,-.2],[1,.02],[.81,.34],[0,1]].map(a=>new T.Vector2(...a)),7),mineral,0,2.4)
 diamond.scale.set(2.04,3.9,2.04)
 let fire=lamp(scene,0x53dfff,0,0,3,-23,15)
 let height=z=>{let h=-50;for(let i=-6;i<=6;i++)for(let j=-2;j<=2;j++)h=Math.max(h,sample(track(z+i*.25)+j*.31,z+i*.25));return h}
 let frames=[]
 for(let i=0;i<=26;i++){
 let z=29-i*1.44,x=track(z),rise=18*(1-smooth(i,0,10))+smooth(i,21,26)*6
 let y=height(z)+1.16+.16*sin(i*.49)+rise-.85*smooth(i,9,13)*smooth(i,21,18)
 frames.push([i,x,y,z,track(z-4)*.88,height(z-4)+1.31+rise*.35-.74*smooth(i,16,19)*(1-smooth(i,20,22)),z-6.2,-.145*cos(z*.17)])
 }
 for(let i=1;i<26;i++){frames[i][5]=.4*frames[i][5]+.3*(frames[i-1][5]+frames[i+1][5]);frames[i][2]=Math.max(frames[i][2]-.11,.26*frames[i][2]+.37*(frames[i-1][2]+frames[i+1][2]))}
 frames.push([30,5,12,-16,0,2,-23,.22],[34,1,22,-22,0,2,-23,.76],[37,-4,13,-18,0,1,-23,.34],[40,-1,4.8,-17,0,2.5,-23,.16],[44,.01,2.45,-20.8,0,2.4,-23,0])
 // Filter position and aim on the actual clock, not frame count. Non-uniform
 // survey knots at the lip otherwise produce an abrupt acceleration on climb-out.
 const trackPoints=Array.from({length:44*20+1},(_,i)=>{
 let mid=i/20,v=rail(mid,frames),sum=1
 for(let j=1;j<11;j++){
 let w=.5+.5*cos(pi*j/11)
 for(let s of [-1,1]){
 let p=rail(mid+s*j/20,frames)
 for(let a=0;a<v.length;a++)v[a]+=p[a]*w
 sum+=w
 }}
 return v.map(x=>x/sum)
 })
 return t=>{
 moveRelic(t);diamond.visible=t>14;diamond.rotation.y=t*.37-.27*(t-38)*smooth(t,37,42);fire.intensity=2+smooth(t,29,40)*124
 arch.rotation.z=.12+t*.01;arch.rotation.x=-1.34+smooth(t,27,41)*1.49
 arch.position.y=smooth(t,27,38)*2.9
 let n=Math.min(880,Math.max(0,t*20)),i=Math.floor(n),a=trackPoints[i],b=trackPoints[Math.min(880,i+1)]
 return a.map((x,j)=>x+(b[j]-x)*(n-i))
 }
}
