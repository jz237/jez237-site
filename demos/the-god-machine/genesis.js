import * as T from './vendor/three.module.js'
import {group,tau,rand} from './forge.js?v=70'
import {ease} from './machine.js?v=70'
// Planet surfaces: turbulent gas bands or rocky oceans, seen in the light of a newborn star.
const noise=`
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float field(vec3 p){vec3 i=floor(p),s=fract(p);s=s*s*(3.-2.*s);
 vec2 d=vec2(0,1);
 return mix(mix(mix(hash(i),hash(i+d.yxx),s.x),mix(hash(i+d.xyx),hash(i+d.yyx),s.x),s.y),
 mix(mix(hash(i+d.xxy),hash(i+d.yxy),s.x),mix(hash(i+d.xyy),hash(i+1.),s.x),s.y),s.z);}
float fb(vec3 p){float f=0.,a=.5;for(int i=0;i<6;i++){f+=a*field(p);p=p*2.07+3.74;a*=.51;}return f;}
`
function planet(gas,ice){
 return new T.ShaderMaterial({uniforms:{gas:{value:gas},ice:{value:ice},sun:{value:new T.Vector3()}},
 vertexShader:`varying vec3 p,n,w;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:noise+`
 varying vec3 p,n,w;uniform bool gas,ice;uniform vec3 sun;
 void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-w),L=normalize(sun-w);
 float c=fb(p*4.),d=fb(p*12.+c*2.),land=smoothstep(.48,.515,c);
 vec3 albedo=mix(vec3(.014,.081,.22),vec3(.19,.26,.13)*(.5+d),land);
 albedo=mix(albedo,vec3(.83,.9,1.),smoothstep(.54,.69,d));
 if(gas){
 float sw=p.y*34.+c*4.+d*.86;
 float band=.46+.28*sin(sw)+.14*sin(sw*3.1)+.12*sin(sw*7.);
 albedo=mix(vec3(.32,.085,.04),vec3(.95,.8,.55),band)*(.62+.84*d);
 }
 if(ice)albedo=vec3(.11,.58,.76)*(.28+1.4*c);
 float day=dot(N,L),rim=pow(1.-max(0.,dot(N,V)),3.2);
 vec3 col=albedo*(.037+1.47*max(0.,day))*vec3(1.,.87,.69);
 col+=mix(vec3(.13,.59,1.),vec3(1.,.58,.24),float(gas))*rim*(.16+1.24*smoothstep(-.25,.82,day));
 if(!gas)col+=vec3(1.,.8,.6)*pow(max(0.,dot(reflect(-L,N),V)),56.)*(1.-land)*.68;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
}
export function genesis(focus,shine,planets){
 const root=group(focus,0,0,.88),disk=group(root),orbs=[]
 let sphere=new T.SphereGeometry(1,64,48)
 for(let [i,r,size,start,speed] of [[0,.276,.021,2.7,.64],[1,.39,.048,2.6,.33],[2,.57,.09,-.54,.17],[3,.72,.044,1.43,.124],[4,.91,.035,-2.16,.077]]){
 let orbit=group(disk);orbit.rotation.x=.08*Math.sin(i*4)
 let path=new T.Mesh(new T.RingGeometry(r-.00165,r+.00165,256),new T.MeshBasicMaterial({color:0xffdc95,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));orbit.add(path)
 let node=group(orbit),body=new T.Mesh(sphere,planet(i===2,i===3||i===0));node.add(body);planets.push(body);body.userData.giant=i===2;node.userData.planet=true;body.rotation.z=i*.34
 if(i===2){
 let ring=group(node);ring.rotation.set(1.64,.08,-.31,'ZXY')
 for(let [a,b,o] of [[1.22,1.5,.21],[1.5,1.86,.62],[1.91,2.1,.54],[2.12,2.24,.16]]){
 ring.add(new T.Mesh(new T.RingGeometry(a,b,144),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{alpha:{value:o}},
 vertexShader:`varying vec2 pos;void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 pos;uniform float alpha;void main(){
 float r=length(pos);
 float v=.65+.17*sin(47.*r)+.09*sin(88.*r)+.085*cos(164.*r);
 gl_FragColor=vec4(vec3(.91,.67,.39)*v,alpha*(.21+.79*v));}`})))}
 }
 orbs.push({r,size,start,speed,path,node,body})
 }
 let blast=shine(root,0xffcd74,1,0,0,.19),core=shine(root,0xffd08c,.14,0,0,.036)
 let halo=shine(root,0xfcb065,.7,0,0,-.12)
 let x=[],v=[]
 for(let i=0;i<14000;i++){
 let a=rand()*tau,r=.424+.091*rand()+.026*(rand()-.5)
 x.push(r*Math.cos(a),r*Math.sin(a),(rand()-.5)*.018)
 v.push(rand()*1.4+.28,rand(),rand())
 }
 let belt=new T.BufferGeometry();belt.setAttribute('position',new T.Float32BufferAttribute(x,3));belt.setAttribute('seed',new T.Float32BufferAttribute(v,3))
 let debris=new T.Points(belt,new T.ShaderMaterial({uniforms:{age:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute vec3 seed;uniform float age;varying vec3 light;
 void main(){float k=smoothstep(0.,4.,age);vec3 p=position;
 float ang=age*.086+seed.y*(1.-k)*5.;
 p.xy=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*p.xy;
 p*=mix(.04+seed.x*age*.47,1.,k);
 p.z+=sin(seed.z*30.)*.28*(1.-k)*sin(k*3.14159);
 light=mix(vec3(1.,.37,.09),vec3(.39,.7,1.),seed.z)*seed.y*seed.y*min(1.,age*2.)*(1.6-k*1.18);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=1.+seed.x*1.35;}`,
 fragmentShader:`varying vec3 light;void main(){gl_FragColor=vec4(light*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))),1.);}`}))
 debris.frustumCulled=false;disk.add(debris)
 return (time,inspecting)=>{
 let age=time-32,k=ease(age/4.3);root.visible=age>-.9
 if(!root.visible)return
 disk.rotation.set(-.97+.17*k,.16,.32+Math.sin(age*.073)*.09,'ZXY')
 debris.material.uniforms.age.value=Math.max(0,age)
 blast.material.opacity=2.8*Math.exp(-Math.abs(age-.42)*2.7);blast.scale.setScalar(.3+Math.max(0,age)*1.51)
 core.material.opacity=ease((age+.87)/.92)*(1.38+.32*Math.cos(age*tau*2));halo.material.opacity=k*.82
 let center=root.getWorldPosition(new T.Vector3)
 orbs.forEach(({r,size,start,speed,path,node,body},i)=>{
 let u=ease((age-.49-i*.41)/2.8),a=start+speed*(age-9)
 path.material.opacity=.114*u*(inspecting?0:1);path.scale.setScalar(.01+.99*u)
 node.position.set(r*u*Math.cos(a),r*u*Math.sin(a),0);node.scale.setScalar(size*u)
 node.visible=u>.001;body.rotation.y=time*.17;body.material.uniforms.sun.value.copy(center)
 })
 }
}
