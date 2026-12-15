import {field,flight} from './regolith.js?v=70'
import {build} from './machine.js?v=70'
import {T,V,tau,pi,sin,cos,rng,group,obj,shader,sky,rail,clouds,instances,ring,glow,lamp,material,smooth} from './atelier.js?v=70'
export function periapsis(scene,u){
 const r=rng(501),disk=group(scene)
 sky(scene,u,`void main(){vec3 p=normalize(ray),sun=normalize(vec3(-.61,.107,-1.));float d=length(p-sun);
 float dust=fb(p*4.1);vec3 neb=mix(vec3(.012,.025,.098),vec3(.16,.041,.022),dust)*pow(dust,2.)*exp(-5.*abs(p.y+.34*p.x));
 gl_FragColor=vec4(neb+stars(p)+vec3(1.,.66,.29)*(.004/(.0004+d*d)+4.*ramp(.022,.014,d))*(1.-.95*ramp(40.,42.,t)),1.);`)
 const surf=`varying vec3 n;varying vec3 w;void main(){n=position;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`
 let gas=obj(scene,new T.SphereGeometry(1,136,80),shader(u,surf,`varying vec3 n;varying vec3 w;
 void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),L=normalize(vec3(-.61,.107,-1.));
 vec3 p=N;p.xz*=rot(.014*t);vec2 a=vec2(atan(p.x,p.z),asin(p.y));
 vec2 q=(a-vec2(.39,.19))*vec2(3.,6.);
 float vortex=exp(-dot(q,q)*1.4);q*=rot(5.*vortex+.2*t*vortex);
 float curl=fb(p*7.+vec3(t*.024,0.,0.));
 float z=p.y*28.+2.8*curl+vortex*(q.y*13.+q.x*2.);
 float wisps=fb(vec3(p.xz*14.,z*1.8)+curl*3.);
 float a1=sin(z+wisps*1.3)*.22+.48+.14*cos(z*2.1+wisps)+.21*wisps;
 vec3 c=mix(vec3(.078,.022,.012),vec3(1.1,.63,.29),a1);
 c=mix(c,vec3(.9,.88,.73),ramp(.61,.87,a1)*.87);
 c=mix(c,vec3(.05,.23,.29),ramp(.3,.78,abs(p.y)+wisps*.21));
 float day=dot(N,L);float rim=pow(1.-max(0.,dot(V,N)),3.);
 float shadow=1.;if(w.y<0.){float rad=length(w.xz-L.xz*w.y/L.y);shadow-=.73*ramp(6.6,7.,rad)*ramp(15.,12.,rad)*(.75+.22*sin(rad*18.));}
 gl_FragColor=vec4(c*(.039+shadow*max(0.,day)*1.8)*(.55+.72*wisps)+vec3(.18,.57,1.)*rim*(.078+ramp(-.45,.24,day))+.23*rim*vec3(.94,.61,.22),1.);`))
 gas.scale.setScalar(6)
 let plane=obj(disk,new T.RingGeometry(6.91,15.4,400),shader(u,surf,`varying vec3 n;varying vec3 w;
 void main(){float r=length(n.xy);float b=noise3(vec3(r*36.,0.,0.))*.23+noise3(vec3(r*4.))*.34+noise3(vec3(r*117.))*.23;
 float alpha=ramp(6.9,7.4,r)*ramp(15.4,12.,r)*(1.-ramp(.06,.02,abs(r-8.48)))*(1.-ramp(.29,.23,abs(r-11.3)));
 vec3 L=normalize(vec3(-.61,.107,-1.));
 float lit=mix(1.,ramp(5.69,6.22,length(cross(w,L))),step(dot(w,L),0.));
 alpha*=1.-ramp(24.,30.,t)+ramp(51.,56.,t);
 gl_FragColor=vec4(mix(vec3(.42,.39,.32),vec3(.86,.59,.29),sin(r*2.)*.5+.5)*b*(.015+min(1.,lit)),alpha*min(.94,b*1.75));`,{side:T.DoubleSide,transparent:true,depthWrite:false}))
 plane.rotation.x=-pi/2
 clouds(scene,u,65000,(add,i)=>{let a=r()*tau,d=7+r()*8.3;if(Math.abs(d-11.3)<.28||Math.abs(d-8.48)<.095)return;add(cos(a)*d,(r()-.5)*.083,sin(a)*d,i%4?0xffd397:0x83d7ff,.16+r()*.45,.005+r()**6*.039,r())},`p.y*=1.-.98*ramp(16.,21.,t)*ramp(27.,22.,t);p.xz*=rot(t*.02/length(p.xz)*5.);b*=.028+.82*smoothstep(5.69,6.22,length(cross(p,normalize(vec3(-.61,.107,-1.)))));
 b*=.09+.91*ramp(22.,19.,t)+.32*ramp(24.,29.,t);
 b*=smoothstep(.5,2.,distance(cameraPosition,p));`)
 const moveField=field(scene,u)
 // An actual second assembly on the near side of the gas giant.
 const titan=group(scene,3.07,1.44,5.84)
 let twin=build(titan)
 const dark=new T.MeshStandardMaterial({color:0x100d09,roughness:.52,metalness:.81})
 const edge=new T.MeshStandardMaterial({color:0x815123,roughness:.42,metalness:.89})
 const lampBlack=glow(0x090709)
 for(let item of twin.sets){
 item.material=item.material.color?.r>.92?edge:item.material.isMeshBasicMaterial?lampBlack:dark
 item.userData.shared=true
 }
 let grazing=lamp(scene,0xffaa58,0,1.37,3.51,7.08,7)
 titan.scale.setScalar(.256)
 let moon=obj(scene,new T.SphereGeometry(1,64,40),shader(u,surf,`varying vec3 n,w;void main(){vec3 p=normalize(n);float k=fb(p*6.);float d=max(.012,dot(p,normalize(vec3(-.61,.107,-1.))));gl_FragColor=vec4(vec3(.68,.6,.47)*k*k*d*1.4+vec3(.2,.45,.67)*pow(1.-max(0.,dot(p,normalize(cameraPosition-w))),5.)*.35,1.);`))
 let station=group(scene,1.3,1.32,10),gold=material(0xdca562),black=material(0x172337)
 for(let i=0;i<4;i++){let a=ring(station,.46+i*.046,.013,i%2?gold:black);a.rotation.x=.16*i}
 instances(station,new T.BoxGeometry(),gold,120,(o,i)=>{let a=i*tau/120;o.position.set(.52*cos(a),.52*sin(a),0);o.rotation.z=a;o.scale.set(i%10?.06:.22,.012,.12)})
 let flare=lamp(scene,0x75ccff,0,1.3,1.32,10,5)
 return t=>{
 moveField(t)
 titan.visible=t>36
 let waking=smooth(t,42,46.2)
 titan.rotation.set(-.18,.35,.16+t*.031)
 titan.scale.setScalar(.278*smooth(t,36,40))
 dark.color.setRGB(.002+waking*.008,.002+waking*.006,.002+waking*.004)
 edge.color.setRGB(.003+waking*.31,.003+waking*.155,.003+waking*.046)
 grazing.intensity=waking*92
 grazing.position.x=1.57+sin(t*.62)
 moon.position.set(-10+sin(t*.064)*7,2.2+cos(t*.093)*2.1,7+sin(t*.04)*3)
 station.position.y=1.32+2.9*(smooth(t,30,39)-smooth(t,50,55));station.rotation.z=t*.15;flare.intensity=8*smooth(t,51,61)
 return flight(t)
 }
}
