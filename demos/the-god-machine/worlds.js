import {soundings} from "./pelagic.js?v=60"
import {mirror,breaker,seaWall} from './tides.js?v=60'
import {T,V,tau,pi,sin,cos,rng,group,obj,shader,sky,rail,clouds,instances,ring,glow,lamp,material,smooth,wire} from './atelier.js?v=60'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
export function thalassa(scene,u){
 const r=rng(782)
 const atmosphere=`
 vec3 light(){return normalize(vec3(-.34,.057+.003*t,-1.));}
 vec3 cloud(vec3 d){
 float h=max(.002,d.y);float rad=length(d-light());
 vec3 c=mix(vec3(.96,.31,.127),vec3(.099,.032,.23),smoothstep(0.,.46,h));
 vec3 p=vec3(d.xz/(h+.11)*1.3+vec2(.033*t,.009*t),2.3);
 float f=fb(p+fb(p*2.)),b=smoothstep(.34,.69,f)*smoothstep(0.,.09,h);
 c=mix(c,mix(vec3(.64,.19,.133),vec3(.021,.009,.055),smoothstep(.38,.68,f)),b);
 float eclipse=ramp(.067,.064,length(d-normalize(light()+vec3(.24-.007*t,.005,0.))));
 // The eclipse corona has the divisors of the instrument's dial.
 vec2 rel=d.xy-light().xy;float a=atan(rel.y,rel.x);
 float alignment=ramp(23.,34.,t)*ramp(42.,34.,t);
 float divisions=pow(.5+.5*cos(96.*a+t*.67),19.);
 float flare=exp(-abs(rad-.096)*622.)+.6*exp(-abs(rad-.078)*810.);
 c+=alignment*vec3(1.,.69,.31)*(.42*flare+.82*divisions*ramp(.096,.084,rad)*ramp(.074,.081,rad)+.32*pow(.5+.5*cos(6.*a),24.)*ramp(.24,.083,rad));
 c+=vec3(1.,.48,.15)*(.058/(rad+.012)+6.*ramp(.057,.055,rad))*(1.-b*.88);
 return mix(c,vec3(.014,.006,.028),eclipse*(1.-b));
 }`
 sky(scene,u,atmosphere+`void main(){
 vec3 v=normalize(ray);vec3 c=cloud(v);
 if(cameraPosition.y<0.){
 vec3 water=vec3(.004,.061,.098)*(.39+sat(v.y+.56))*(.37+fb(v*4.+.08*t));
 vec2 radial=v.xz/max(.4,-v.y);
 float shafts=pow(.5+.5*sin(37.*atan(radial.y,radial.x)+2.*sin(t*.67)),6.);
 c=mix(c,water+vec3(.016,.12,.16)*shafts*length(radial)*.19,ramp(.0,-.21,cameraPosition.y));
 }
 gl_FragColor=vec4(c,1.);`)
 const ocean={...u,mirrorMatrix:{value:new T.Matrix4()},mirror:{value:null},reflection:{value:0}}
 let sea=obj(scene,new T.PlaneGeometry(164,164,410,410).rotateX(-pi/2),shader(ocean,`varying vec3 w;varying vec3 normalW;varying float chop;
 void main(){vec3 p=position;vec2 grad=vec2(0.);chop=0.;
 vec2 d=vec2(.72,.69);float k=.54,a=.313;
 for(int i=0;i<8;i++){
 float f=dot(position.xz,d)*k-sqrt(9.8*k)*t+float(i)*.71;
 p.y+=sin(f)*a;p.xz+=d*cos(f)*a*.69;grad+=d*k*a*cos(f);chop+=k*a*sin(f);
 k*=1.73;a*=.54;d*=rot(2.17);}
 w=p;normalW=normalize(vec3(-grad.x,1.,-grad.y));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,atmosphere+`
 uniform mat4 mirrorMatrix;uniform sampler2D mirror;uniform float reflection;
 varying vec3 w,normalW;varying float chop;void main(){
 vec3 V=normalize(cameraPosition-w);float f=noise3(w*4.+t*.28);
 vec3 N=normalize(normalW+vec3(f-.5,0.,noise3(w*9.-t*.67)-.5)*.17);
 vec2 wind=w.xz;
 for(int i=0;i<4;i++){
 float k=3.5+float(i)*4.21;
 vec2 a=vec2(.71,.704)*rot(2.31*float(i));
 float rip=cos(dot(wind,a)*k-t*sqrt(9.81*k)+f);
 N.xz+=a*.031*rip;
 }
 N=normalize(N);vec3 d=reflect(-V,N);float F=.035+.965*pow(1.-sat(dot(N,V)),4.);
 vec3 col=mix(vec3(.004,.014,.035),cloud(vec3(d.x,abs(d.y),d.z)),F);
 col+=vec3(.13,.6,.74)*smoothstep(.28,.56,w.y)*f*f;
 float wake=length(w.xz);
 // Distorted footprint of the spire and its spectral equator in the water.
 float q=max(0.,-dot(w.xz,d.xz)/max(.01,dot(d.xz,d.xz)));
 float hit=length(w.xz+q*d.xz);
 float height=w.y+q*d.y;
 float occ=ramp(3.36,.82,hit)*ramp(-1.,.2,height)*ramp(10.,6.,height)*ramp(25.,36.,t);
 vec4 proj=mirrorMatrix*vec4(w.x,0.,w.z,1.);
 vec2 uv=.5+.5*proj.xy/max(.001,proj.w)+vec2(N.x,-N.z)*(.079+.13/max(1.,length(w-cameraPosition)));
 float valid=reflection*(1.-smoothstep(.36,.499,max(abs(uv.x-.5),abs(uv.y-.5))))*step(.01,proj.w);
 col=mix(col,vec3(.009,.015,.041)+vec3(.025,.43,.75)*exp(-abs(height-6.)*1.81),occ*.87*(1.-valid));
 vec3 reflected=texture2D(mirror,clamp(uv,.001,.999)).rgb;
 col=mix(col,vec3(.002,.025,.042)*(1.-F)+reflected*F,valid*.83);
 float glint=pow(sat(dot(d,light())),170.);
 col+=vec3(2.67,1.07,.43)*glint;
 float foam=ramp(.21,.5,chop+.2*(f-.5))+.7*exp(-abs(wake-2.92+f*.61)*3.)*ramp(27.,38.,t);
 float flecks=noise3(vec3(w.xz*22.,t))+.6*noise3(w*7.-.7*t);
 col=mix(col,vec3(.64,.64,.67)*(.43+.54*f),sat(foam)*ramp(.41,1.4,flecks)*.73);

 col+=vec3(.09,.53,.94)*pow(.5+.5*cos(wake*4.-t*3.+f),7.)*exp(-abs(wake-3.-(t-31.)*.8)*.46)*ramp(28.,32.,t);
 if(!gl_FrontFacing){
 vec3 u=normalize(w-cameraPosition);
 float caustic=pow(.5+.5*cos(29.*f+6.*w.x+3.*w.z),7.);
 col=vec3(.033,.36,.46)*(.28+caustic+max(0.,u.y)*1.84)*(.49+.71*f);
 }
 gl_FragColor=vec4(mix(col,gl_FrontFacing?vec3(.71,.235,.134):vec3(.008,.044,.067),smoothstep(30.,90.,length(w-cameraPosition))),1.);`,{side:T.DoubleSide}))
 let deep=group(scene),aqua=glow(0x51bfd4)
 for(let j=0;j<15;j++){
 let hoop=ring(deep,2.28+.14*(j%6),j%2?.025:.12,j%2?aqua:material(0x35546d));hoop.rotation.x=pi*.5;hoop.position.set(0,-6-j*.71,-8.3)
 }
 instances(deep,new T.BoxGeometry,material(0x487780),72,(o,i)=>{let a=i*tau/72;o.position.set(3.03*cos(a),-8.38,-8.3+3.03*sin(a));o.rotation.y=-a;o.scale.set(.22,5.3,.086)})
 clouds(deep,u,3200,(a,i)=>a(r()*14-7,-10+r()*10,r()*14-15,0x76edff,.57*r(),.043*r(),r()),'p.y=mod(p.y+seed*t,10.)-10.;b*=ramp(57.,60.,t);')
 mirror(scene,sea,deep,breaker(scene,u),ocean)
 let tower=group(scene),steel=material(0x182033),gold=material(0xee9559),em=glow(0x95edff)
 const cube=new T.BoxGeometry()
 let columns=instances(tower,cube,steel,860,(o,i)=>{
 let a=i*2.39996,d=.12+Math.pow(r(),.59)*2.93,h=1.3+(3.2-d)*4.9*(.51+.49*r())
 o.position.set(cos(a)*d,h*.5-2,sin(a)*d);o.rotation.y=-a;o.scale.set(.16+r()*.27,h,.19);return i%7?0x9caad3:0xffc78a})
 instances(tower,cube,gold,156,(o,i)=>{let a=i*tau/156;o.position.set(cos(a)*2.6,1.2+r(),sin(a)*2.6);o.rotation.y=-a;o.scale.set(.065,3+.85*sin(a*12),.026)})
 const halos=[]
 for(let i=0;i<7;i++){let hoop=ring(tower,3+i*.17,i%2?.014:.063,i%3?gold:em);hoop.position.y=7.4;halos.push(hoop)}
 instances(tower,cube,em,1250,(o,i)=>{
 let a=i*2.399,d=1.16+r()*1.4,h=(3.22-d)*r()*4.9
 o.position.set(d*cos(a),h,d*sin(a));o.rotation.y=-a;o.scale.set(.044,.039,.105)
 })
 let beacon=lamp(tower,0x7bedff,160,0,8,2.1)
 seaWall(scene,u)
 let dust=clouds(tower,u,5700,(add,i)=>{let a=r()*tau,d=2+r()*4;add(d*cos(a),r()*9,d*sin(a),i%2?0x62dfff:0xffb563,.84,.046*r(),r())},'p.y=mod(p.y+t*seed,10.);p.xz*=rot(t*.19);b*=sin(p.y*.314);')
 for(let j=0;j<8;j++){
 let arc=group(deep,0,-8.3-j*.76,-8.3);arc.rotation.x=pi*.5
 let ringlet=ring(arc,2.28-j*.14,.087,steel)
 instances(arc,cube,j%2?gold:steel,53,(o,i)=>{let a=i*tau/53+j*.34;o.position.set((2.2-j*.14)*cos(a),(2.2-j*.14)*sin(a),0);o.rotation.z=a;o.scale.set(.39,.068,.21)})
 }
 return t=>{
 deep.visible=t>57
 if(t>57){if(!scene.fog)scene.fog=new T.FogExp2(0x043653,0);scene.fog.density=.117*smooth(t,58.5,61.5)}
 else scene.fog=null
 tower.position.y=-15.8+16.1*smooth(t,20,40)
 for(let [i,a] of halos.entries()){a.rotation.x=pi/2-smooth(t,33+i*.7,53)*1.57+.2*sin(t*.44+i);a.rotation.y=t*.09+i*.29}
 return rail(t,[[0,-6,1.1,28,-14,1,-20,.08],[10,-1,1.6,21,-5,2,-14,.02],[22,4,.95,18,0,1.6,0,-.05],[34,7,3.7,15,0,4.5,0,0],[43,11,7,6,0,6,0,.14],[51,5,10,-9,0,6,0,.21],[55,2,5,-11,0,1,-6,.06],[58,.5,1.22,-11,0,.55,-8,.02],[60,.19,-1.4,-10,0,-5,-8.3,.14],[64,.01,-6.1,-8.51,0,-11,-8.3,.49]])
 }
}
export function cathedral(scene,u){
 const migration=soundings(scene,u),r=rng(93),vault=group(scene),metal=material(0xb9864b),blue=material(0x30475d),light=glow(0xffcc76)
 scene.fog=new T.FogExp2(0x063354,.094);scene.background=new T.Color(0x050a17)
 let box=new RoundedBoxGeometry(1,1,1,1,.08)
 const shells=[]
 for(let j=0;j<14;j++){
 if(j===2)continue
 let bay=group(vault,0,0,-j*5),wheel=group(bay)
 shells.push(wheel)
 for(let [rr,th,m,z] of [[5,.22,blue,0],[4.76,.071,metal,0],[4.66,.019,light,0],[5.5,.12,metal,1.4],[6.4,.32,blue,2.5]]){
 let h=ring(bay,rr,th,m);h.position.z=z}
 instances(wheel,box,metal,90,(o,i)=>{let a=i*tau/90;o.position.set(4.42*cos(a),4.42*sin(a),0);o.rotation.z=a;o.scale.set(i%5?.45:1.05,.138,.35);return i%5?0xad8162:0xffdda4})
 instances(bay,box,blue,36,(o,i)=>{let a=i*tau/36;if(j===1&&cos(a)>0)a+=pi;o.position.set(5.57*cos(a),5.57*sin(a),-2.5);o.rotation.set(0,i%2?.18:-.18,a,'ZYX');o.scale.set(.36,.42,5.6)})
 }
 instances(scene,box,metal,5300,(o,i)=>{let a=i*2.4,d=6+r()*1.4;let z=5-r()*75;if(z< -4&&z> -16&&cos(a)>.04)z-=20;o.position.set(d*cos(a),d*sin(a),z);o.rotation.z=a;o.scale.set(.5,.18+r()*.64,.17+r()*2.1)})
 instances(scene,box,light,270,(o,i)=>{let a=i*tau/18;o.position.set(5.27*cos(a),5.27*sin(a),-Math.floor(i/18)*5);o.scale.set(.035,.035,o.position.z>=-15&&o.position.z<=-5?.001:3.7)})
 let cogs=group(scene,0,0,-62.4)
 for(let i=0;i<4;i++){
 let rim=ring(cogs,.69+i*.71,.033,i%2?light:metal)
 rim.rotation.y=.21*i
 }
 let vanes=[],gate=group(scene,0,0,-62)
 for(let i=0;i<18;i++){
 let hub=group(gate);hub.rotation.z=tau*i/18;let f=group(hub);vanes.push(f)
 obj(f,box,metal).scale.set(5.7,.87,.17)
 obj(f,box,blue,.03,0,.12).scale.set(5,.64,.09)
 obj(f,box,light,0,0,.18).scale.set(4.9,.052,.035)}
 // Something has been watching from the far side of the gate.
 let eye=obj(scene,new T.CircleGeometry(3.14,192),shader(u,`
 varying vec2 q;void main(){q=position.xy/3.14;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 uniform vec3 gaze;varying vec2 q;
 void main(){
 vec2 follow=gaze.xy*gaze.z*.19+vec2(.11*sin(3.*t)+.08,-.13)*ramp(54.,55.,t)*ramp(57.3,56.4,t);
 vec2 p=q-follow;
 float r=length(p),a=atan(p.y,p.x),open=ramp(58.,61.5,t);
 float pupil=.29-.13*ramp(53.4,55.5,t)+open*.89;
 vec2 u=normalize(p+.0001);
 float fiber=fb(vec3(u*47.,r*5.+t*.05));
 float ridges=sin(a*173.+fiber*13.+sin(r*45.));
 float tissue=fb(vec3(u*17.,r*3.));
 float edge=pupil+.032*tissue;
 vec3 c=mix(vec3(.012,.19,.25),vec3(.057,1.27,.93),fiber*1.19-.15);
 c=mix(c,vec3(1.31,.51,.13),ramp(.39,.09,r-edge)*tissue*1.72);
 c*=(.16+.58*tissue+.2*ridges)*(1.-ramp(.64,.99,r));
 c+=vec3(1.,.45,.12)*exp(-93.*abs(r-edge))*.46;
 if(r<edge)c=vec3(.001,.004,.008);
 float reflection=length((p-vec2(.16,.19))*vec2(1.,1.73));
 c+=vec3(.56,.86,.99)*ramp(.102,.027,reflection)*.75;
 c+=vec3(.22,.63,.85)*exp(-abs(length(p-vec2(.12,.04))-.59)*91.)*ramp(-.14,.65,p.y);
 gl_FragColor=vec4(c*(1.-open),1.);`),0,0,-62.9)
 let caustics=obj(scene,new T.CylinderGeometry(4.3,4.3,74,94,1,true).rotateX(pi/2),shader(u,`
 varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 varying vec3 pos;void main(){
 vec3 q=pos*.62+vec3(.08*t,0.,0.);
 float water=fb(q+.7*sin(q.yzx+t*.36));
 float beam=pow(1.-abs(2.*water-1.),15.);
 float lt=pow(.5+.5*cos(q.z*6.+water*24.+t*.57),6.);
 gl_FragColor=vec4(vec3(.021,.36,.48)*(.44*beam+.17*lt)*ramp(52.,4.,t)*ramp(21.,1.,length(cameraPosition-(pos+vec3(0,0,-30)))),1.);`,{side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,0,-30)
 let pilot=lamp(scene,0xff9232,117,0,0,0),back=lamp(scene,0x59ccff,140,0,0,-4)
 clouds(scene,u,14000,(a,i)=>a(r()*10-5,r()*10-5,-r()*70,0xffcc72,r(),.05*r(),r()),'p.xy*=rot(t*.15*seed);')
 return t=>{
 migration(t);scene.fog.color.set(0x063354).lerp(new T.Color(0x091325),smooth(t,0,33));scene.fog.density=.094-.03*smooth(t,0,32);eye.visible=t>50&&t<61.48;eye.scale.y=.001+.999*smooth(t,50,53.5)*(1-.95*(smooth(t,56.16,56.39)-smooth(t,56.39,56.69)))
 let f=rail(t,[[0,0,0,7,0,0,0,0],[10,.44,.23,-3,1,.32,-10,.27],[14,1.05,.41,-6.2,5.14,.58,-11,.08],[18,1.42,.28,-9.43,10,.17,-10.86,-.04],[22,1.92,-.13,-10.2,9.,.17,-9.81,-.10],[26,.75,-.85,-12,1,.24,-22,-.015],[30,0,-1.6,-17,0,0,-27,.05],[41,-1,1,-41,0,0,-61,-1.25],[49,0,-.4,-54,0,0,-62,.03],[55,.17,.14,-54.86,0,0,-62,0],[59,0,0,-58,0,0,-62,0],[64,0,0,-66,0,0,-72,0]])
 cogs.rotation.z=t*.61;cogs.scale.setScalar(1.-smooth(t,49,54));pilot.position.set(2*cos(t*.37),2*sin(t*.37),f[2]-2);back.position.z=f[2]-9
 shells.forEach((o,i)=>o.rotation.z=(i%2?1:-1)*(t*.23+smooth(t,24,41)*5))
 vanes.forEach((v,i)=>{let k=smooth(t,46+i*.2,52+i*.2)-smooth(t,57,60);v.position.x=6.9-2.98*k;v.rotation.z=.39*k;v.position.z=i*.11})
 return f
 }
}
