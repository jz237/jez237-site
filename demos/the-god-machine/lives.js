import {T,V,tau,pi,sin,cos,rng,group,obj,shader,sky,rail,clouds,instances,ring,glow,lamp,material,smooth,wire} from './atelier.js'
export function larvae(scene,u){
 const r=rng(91),choir=[]
 sky(scene,u,`void main(){vec3 d=normalize(ray);float f=fb(d*3.+vec3(0.,0.,t*.065));
 vec2 q=d.xz/(.26+abs(d.y));float rays=fb(vec3(9.*q.x,2.*q.y,t*.054));
 gl_FragColor=vec4(vec3(.018,.007,.048)*f+vec3(.005,.37,.44)*pow(max(0.,d.y+.14),3.)*f*rays,1.);`)
 // A two-layer parametric bell with radial combs and a luminous substructure
 let membrane=new T.PlaneGeometry(1,1,160,74)
 let skin=shader(u,`varying vec2 st;varying vec3 w;
 void main(){st=uv;float a=uv.x*6.2831853,b=uv.y,tick=sin(t*1.88-1.4*b);
 float h=cos(b*1.86)*1.4+.076*cos(16.*a)*b*b+.18*tick;
 float radius=sin(b*1.94)*(1.54+.19*tick+.05*cos(16.*a)+.05*cos(42.*a)*pow(b,4.));
 vec3 p=vec3(radius*cos(a),h,radius*sin(a));
 w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `varying vec2 st;varying vec3 w;
 void main(){
 float a=st.x*6.283185,b=st.y;
 vec3 n=normalize(cross(dFdx(w),dFdy(w))+vec3(1.e-10));float rim=pow(1.-abs(dot(n,normalize(cameraPosition-w))),2.);
 float vein=pow(abs(sin(8.*a+sin(24.*b-t)*.21)),30.);
 float tissue=pow(abs(cos(a*48.+1.2*sin(32.*b+4.*sin(8.*a)))),9.);
 float wave=pow(.5+.5*cos(12.*b-2.6*t),6.);float lip=pow(b,34.);
 vec3 light=mix(vec3(.025,.84,.95),vec3(1.,.073,.37),.5+.5*sin(a*4.+b*5.+t*.29));
 float pattern=.047+.55*rim+.29*vein+.093*tissue+.55*lip+.13*wave;
 gl_FragColor=vec4(light*pattern*(.58+wave)*exp(-length(w-cameraPosition)*.102),1.);`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 let fibers=new T.BufferGeometry,p=[]
 for(let j=0;j<104;j++)for(let i=0;i<96;i++)for(let k=0;k<=1;k++)p.push(j/104,(i+k)/96,(j*13%31)/31)
 fibers.setAttribute('position',new T.Float32BufferAttribute(p,3))
 let silk=shader(u,`varying vec3 c;void main(){
 float a=position.x*6.283185,b=position.y,h=position.z,phase=sin(t*1.88-1.4);
 float y=-.33-b*(2.+4.*h)+.18*phase;
 float radius=(1.45+.18*phase)*(.3+.7*step(.42,h))*(1.-.55*b);
 a+=b*1.86+.24*sin(9.*b+t+h*6.);
 vec3 p=vec3(radius*cos(a),y,radius*sin(a));p.xz+=b*vec2(.57*sin(y*1.4+t),.51*cos(y*1.7+t));
 vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
 c=mix(vec3(.08,.85,1.),vec3(1.,.089,.47),h)*(.26+pow(.5+.5*sin(48.*b-3.3*t+a),8.))*(1.-b)*exp(q.z*.108);}`,
 `varying vec3 c;void main(){gl_FragColor=vec4(c,1.);`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 for(let i=0;i<24;i++){
 let creature=group(scene);obj(creature,membrane,skin)
 let f=new T.LineSegments(fibers,silk);f.frustumCulled=false;creature.add(f)
 let inside=group(creature);obj(inside,membrane,skin);inside.scale.set(.68,.74,.68)
 let a=i*2.4,d=6+r()*17
 choir.push([creature,inside,i?d*cos(a):0,i?r()*19-8:0,i?d*sin(a):0,i?.33+.52*r():1])
 }
 let spores=clouds(scene,u,42000,(a,i)=>{let az=r()*tau,d=r()**.55*1.2;a(d*cos(az),r()*2-1,d*sin(az),i%3?0x60fbff:0xf455a3,r(),r()*.055,r())},`
 float birth=smoothstep(32.,57.,t);p*=.45+birth*(1.+seed*6.);
 p.y+=birth*(2.+seed*5.);p.xz*=rot(t*.47+seed*birth);
 b*=.1+birth*.9;`)
 clouds(scene,u,14500,a=>a(r()*42-21,r()*24-12,r()*42-21,0x6be7ff,r()*.43,r()*.041,r()),'p.y=mod(p.y+12.+t*.14,24.)-12.;')
 return (s,t)=>{
 choir.forEach(([o,inner,x,y,z,k],i)=>{o.position.set(x+.39*sin(t*.31+i),y+.34*sin(t*.46+i),z+.48*cos(t*.23+i));o.rotation.z=.21*sin(t*.33+i);o.rotation.y=i*.86+t*.11;o.scale.setScalar(k);inner.rotation.y=t*.24})
 return rail(s,[[0,3,-8,17,0,-3,0,.16],[13,7,-3,6,0,-1,0,-.07],[23,3.3,.5,1.1,0,.28,0,.28],[34,0,3,-5,0,0,0,0],[45,-5,2,-8,0,3,0,-.19],[55,-8,6,-4,0,5,0,.32],[64,1,7,1,0,15,.1,.84]])
 }
}
export function archive(scene,u){
 let r=rng(298)
 sky(scene,u,`void main(){vec3 d=normalize(ray);float v=pow(1.-abs(d.y),8.);
 gl_FragColor=vec4(vec3(.012,.016,.044)+v*vec3(.61,.159,.088)+stars(d)*.35,1.);`)
 let facades=shader(u,`varying vec3 w,uvh;varying float seed;
 void main(){
 vec4 q=instanceMatrix*vec4(position,1.);seed=hash(instanceMatrix[3].xyz);
 float awakening=smoothstep(3.,19.,t-length(q.xz)*.24);
 q.y*=.22+.78*awakening;
 uvh=vec3(uv.x,uv.y*length(instanceMatrix[1].xyz),abs(normal.y));
 w=(modelMatrix*q).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `varying vec3 w,uvh;varying float seed;
 void main(){
 vec2 p=uvh.xy*vec2(12.,5.);vec2 f=fract(p);float lamp=hash(vec3(floor(p),seed*167.));
 float windowMask=step(.26,f.x)*step(.28,f.y)*step(lamp,.5+.38*sin(seed*80.+floor(p.y)*.81));
 float d=length(w-cameraPosition),signal=smoothstep(0.,6.,t-length(w.xz)*.26);
 vec3 tint=mix(vec3(.89,.29,.056),vec3(.03,.59,1.),step(.44,seed));
 vec3 c=vec3(.005,.012,.029)*(.45+seed)+windowMask*tint*(.05+lamp*lamp)*signal;
 c+=tint*(step(.98,uvh.x)+step(uvh.x,.02))*.22;
 if(uvh.z>.5)c=vec3(.03,.058,.091)+tint*.26*step(.89,fract(uvh.x*4.));
 c+=vec3(.93,.27,.061)*pow(.5+.5*cos(length(w.xz)*.83-2.*t),26.)*signal*.65;
 gl_FragColor=vec4(mix(c,vec3(.21,.063,.058),1.-exp(-d*.017)),1.);`)
 const lower=group(scene),upper=group(scene)
 let cube=new T.BoxGeometry()
 for(let p of [lower,upper])instances(p,cube,facades,3200,(o,i)=>{
 let x=i%57-28,z=Math.floor(i/57)-28,h=.5+16*r()**4
 if(Math.abs(x)<2||Math.abs(z)<2||x*x+z*z<25)h=.06
 if(Math.abs(x)<2.65||Math.abs(z)<2.65)h=0.06;else h*=.79; o.position.set(x*1.23,h/2,z*1.23);o.scale.set(.53+r()*.47,h,.5+r()*.5)})
 upper.rotation.z=pi
 let jewel=group(scene,0,11,0)
 for(let i=1;i<=9;i++){
 let frame=new T.LineSegments(new T.EdgesGeometry(new T.OctahedronGeometry(i*.45)),new T.LineBasicMaterial({color:i%2?0x46efff:0xff9445}));jewel.add(frame)}
 clouds(jewel,u,18000,(a,i)=>{let x=r()-.5,y=r()-.5,z=r()-.5,k=3.7/(Math.abs(x)+Math.abs(y)+Math.abs(z));a(x*k,y*k,z*k,i%3?0xff7931:0x63eaff,r()*.47,.033,r())},'p*=.85+.15*sin(seed+t*1.5);p.y+=smoothstep(49.,64.,t)*(seed-.5)*35.;')
 let ground=obj(scene,new T.PlaneGeometry(110,110).rotateX(-pi/2),shader(u,`varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,`varying vec3 q;void main(){
 vec2 lane=abs(fract(q.xz*.813)-.5);float grid=pow(max(lane.x,lane.y)*2.,32.);
 float trace=step(.988,fract(q.z*.136+q.x*.09+t*.57));
 gl_FragColor=vec4(vec3(.004,.011,.024)+vec3(.055,.44,.81)*grid*(.17+trace),1.);`))
 let traffic=clouds(scene,u,17500,(a,i)=>{a((i%13-6)*2.46,r(),r()*72-36,i%2?0xffb96f:0x51d6ff,.81,.068,r())},'p.z=mod(p.z+t*(2.+seed*9.),72.)-36.;p.y+=1.27+seed*.56;if(seed<.5)p.xz=p.zx;')
 return (s,t)=>{
 upper.position.y=73-43*smooth(s,19,44);upper.rotation.y=pi*.5*smooth(s,18,44);upper.rotation.x=1.1*(1-smooth(s,20,44))
 jewel.rotation.set(t*.21,t*.36,.04*t);jewel.children.forEach((c,i)=>c.rotation.y=.19*i*sin(t*.6))
 return rail(s,[[0,0,1.8,33,0,2,0,0],[14,0,2.2,8,0,3,-9,.09],[24,-2,16,-6,0,10,0,.46],[34,-16,17,10,0,10,0,-.22],[45,0,14,25,0,15,0,.11],[55,8,13,1,0,11,0,1.59],[64,1,11,0,0,11,0,3.14]])
 }
}
