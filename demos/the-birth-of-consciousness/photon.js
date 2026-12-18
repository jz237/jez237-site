import * as T from './vendor/three.module.js'
export {T}
export const V=(...v)=>new T.Vector3(...v),C=x=>new T.Color(x),pi=Math.PI,tau=pi*2
export const {sin,cos,pow}=Math
let seed=17
export function random(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return n*seed/4294967296}
export const rand=n=>random(2*n)-n
export const clock={value:0},time={value:0},touch={value:new T.Vector3(0,0,-10)}
export function put(parent,geom,mat,x=0,y=0,z=0){
 let a=new T.Mesh(geom,mat);a.position.set(x,y,z);parent.add(a);return a
}
export function group(parent,x=0,y=0,z=0){
 let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a
}
export const flat=(c,k=1)=>new T.MeshBasicMaterial({color:C(c).multiplyScalar(k),side:T.DoubleSide})
export const metal=(c,k=.4)=>new T.MeshStandardMaterial({color:c,metalness:k,roughness:.34,side:T.DoubleSide})
export const glsl=`
uniform float sec,age;
float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){float f=0.,k=.53;for(int i=0;i<5;i++){f+=k*noise(p);p=mat2(1.64,1.23,-1.23,1.64)*p+8.4;k*=.5;}return f;}
`
export const shader=(vertexShader,fragmentShader,uniforms={},opt={})=>new T.ShaderMaterial({vertexShader,fragmentShader:glsl+fragmentShader,uniforms:{sec:clock,age:time,...uniforms},side:T.DoubleSide,...opt})
const billboard='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function stage(id,fog,density,sky,sun,dir=[-.42,.28,-1],planet=0){
 seed=319+id
 let scene=new T.Scene(),col=C(fog),light=V(...dir).normalize()
 scene.fog=new T.FogExp2(col,density)
 scene.add(new T.HemisphereLight(sky,fog,1.75))
 for(let [d,c,k] of [[dir,sun,3.7],[[.7,.4,.32],0x91d4ff,1.45]]){
 let a=new T.DirectionalLight(c,k);a.position.set(...d);scene.add(a)}
 let bg=put(scene,new T.SphereGeometry(520,32,16),shader('varying vec3 P;void main(){P=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',`
 varying vec3 P; uniform vec3 horizon,sky,sun,L;uniform float world;
 void main(){
 vec3 d=normalize(P);
 float h=abs(d.y),a=length(d-L);
 vec2 st=vec2(atan(d.x,d.z),asin(d.y));
 float n=fb(d.xy*3.+2.*d.z+sec*.0013);
 float neb=pow(max(0.,1.-abs(d.y+.32*d.x+.15-.54*n)*2.3),3.);
 vec3 c=mix(horizon,sky*.135,1.-exp(-4.*h))*(.77+.42*n);
 c+=sky*neb*pow(n,3.)*.9;
 vec2 cell=st*230.;float r=hash(floor(cell));
 c+=step(.976,r)*pow(max(0.,1.-length(fract(cell)-.5)*2.),3.)*vec3(.69,.82,1.)*smoothstep(.0,.25,h)*3.;
 if(world>0.){
 vec3 w=(d-normalize(vec3(.39,.38,-1.)))/world;
 float z=length(w);
 c+=vec3(.21,.32,.54)*exp(-abs(z-1.)*27.);
 if(z<1.){
 vec3 norm=normalize(w+normalize(vec3(-.39,-.38,1.))*sqrt(1.-z*z));
 float band=fb(vec2(w.x*3.,(w.y-.35*w.x)*34.)+n*3.);
 c=mix(c,sky*.04+vec3(.61,.53,.44)*pow(max(0.,dot(norm,L)),.74)*(.4+band)+sky*pow(z,16.)*.46,smoothstep(-.06,.28,d.y));
 }}
 c+=sun*(.022/(.012+a*a*5.)+3.2*(1.-smoothstep(.041,.043,a)));
 gl_FragColor=vec4(c,1.);}`,{horizon:{value:col},sky:{value:C(sky)},sun:{value:C(sun)},L:{value:light},world:{value:planet}},{side:T.BackSide,depthWrite:false}))
 bg.frustumCulled=false;bg.renderOrder=-100
 return scene
}
export function batch(parent,geom,mat){
 let dummy=new T.Object3D(),entries=[]
 return {add(p,s,c,rotation){
 dummy.position.copy(p);dummy.scale.set(...s);dummy.rotation.set(0,0,0)
 if(rotation?.isQuaternion)dummy.quaternion.copy(rotation)
 else if(rotation)dummy.rotation.set(...rotation)
 dummy.updateMatrix();entries.push([dummy.matrix.clone(),C(c)])},
 end(){let a=new T.InstancedMesh(geom,mat,entries.length);entries.forEach(([m,c],i)=>{a.setMatrixAt(i,m);a.setColorAt(i,c)});entries=[];parent.add(a);return a}}
}
export const cube=()=>new T.BoxGeometry()
export function rod(b,a,z,w,c,w2=w){
 let delta=z.clone().sub(a)
 b.add(a.clone().lerp(z,.5),[w,delta.length(),w2],c,new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()))
}
export function ring(parent,r,w,mat,x=0,y=0,z=0){return put(parent,new T.TorusGeometry(r,w,8,160),mat,x,y,z)}
export function star(parent,c,size,x=0,y=0,z=0){
 let a=put(parent,new T.PlaneGeometry(),shader(`varying vec2 q;void main(){q=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*p;}`,`
 varying vec2 q;uniform vec3 col;
 void main(){float d=length(q)*2.;gl_FragColor=vec4(col*(.024/(.003+d*d)+.55*exp(-abs(q.y)*190.))*(1.-smoothstep(.25,1.,d)),1.);}`,{col:{value:C(c)}},{blending:T.AdditiveBlending,transparent:true,depthWrite:false}),x,y,z);a.scale.setScalar(size);return a
}
export function dust(parent,n,r,y,color,s=.07){
 let g=new T.BufferGeometry(),v=[]
 for(let i=0;i<n;i++)v.push(rand(r),rand(y),rand(r))
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 let a=new T.Points(g,shader(`uniform float sec,size;void main(){vec3 p=position;p.y+=sin(sec*.41+p.x)*.37;p.x+=cos(sec*.17+p.z)*.61;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(size*(.71+.29*sin(p.x*20.+sec))/(-v.z),.8,8.);}`,`uniform vec3 color;void main(){gl_FragColor=vec4(color*max(0.,1.-2.*length(gl_PointCoord-.5)),1.);}`,{size:{value:s*850},color:{value:C(color)}},{depthWrite:false,transparent:true,blending:T.AdditiveBlending}));parent.add(a);return a
}
// Cubic paths with explicit knot times, clamped endpoint tangents.
export function path(keys){
 let curves=[1,4].map(j=>new T.CatmullRomCurve3(keys.map(k=>V(...k.slice(j,j+3))),false,'catmullrom',.37))
 return (u,camera,aim)=>{
 let j=Math.max(0,Math.min(keys.length-2,keys.findLastIndex(k=>k[0]<=u)))
 let a=Math.min(1,Math.max(0,(u-keys[j][0])/(keys[j+1][0]-keys[j][0])))
 let f=(j+a)/(keys.length-1)
 curves[0].getPoint(f,camera.position);curves[1].getPoint(f,aim)
 }
}
export function optics(renderer,transit=''){
 let rt=(k=1)=>new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 let A=rt(),B=rt(),H=rt(),J=rt(),eye=new T.OrthographicCamera(),plane=new T.PlaneGeometry(2,2)
 let blur=new T.Mesh(plane,shader(billboard,`
 varying vec2 q; uniform sampler2D src; uniform vec2 delta;
 void main(){vec3 c=vec3(0.);for(int i=-5;i<=5;i++){float f=float(i);vec3 a=texture2D(src,q+delta*f).rgb;
 c+=min(vec3(6.),a)*exp(-f*f*.09)*.17;}
 gl_FragColor=vec4(c,1.);}`,{src:{value:null},delta:{value:new T.Vector2()}}))
 let mix=new T.Mesh(plane,shader(billboard,`
 varying vec2 q;uniform sampler2D img,nextFrame,halo;uniform float crossfade,aspect,glow;uniform vec3 tap;
 ${transit}
 void main(){
 vec2 p=q-.5;p.x*=aspect;
 float n=hash(floor(p*66.));
 float x=smoothstep(.0,1.,crossfade*1.6-.39*n-.2*length(p));
 vec2 offset=q+.006*p*dot(p,p);
 vec3 a=texture2D(img,offset).rgb;
 ${transit?'if(progress>0.)a=jump(offset,a);else':''} if(crossfade>0.)a=mix(a,texture2D(nextFrame,offset).rgb,x);
 vec3 h=texture2D(halo,q).rgb;
 a+=glow*${transit?'(1.-sin(progress*3.14159)) *':''}(h*.37+sqrt(h)*.038);
 float t=sec-tap.z,r=abs(length((q-tap.xy)*vec2(aspect,1.))-.24*t);
 a+=vec3(.18,.77,1.)*exp(-r*185.-t*3.);
 a*=1.25/(1.+.55*dot(p,p));a=max(vec3(0.),a-.002);
 a=(a*(2.51*a+.03))/(a*(2.43*a+.59)+.14);
 a=pow(a,vec3(.465))+.026*(hash(gl_FragCoord.xy+fract(sec))-.5);
 gl_FragColor=vec4(a,1.);}`,{img:{value:A.texture},nextFrame:{value:B.texture},halo:{value:J.texture},crossfade:{value:0},aspect:{value:1},glow:{value:1},tap:touch,progress:{value:0},route:{value:0},sector:{value:0},quiet:{value:0}}))
 blur.frustumCulled=mix.frustumCulled=false
 return (draw,x,low,progress=0,route=0,quiet=false,sector=0)=>{
 let {width:w,height:h}=renderer.domElement
 A.setSize(w,h);B.setSize(w,h);H.setSize(Math.ceil(w/4),Math.ceil(h/4));J.setSize(H.width,H.height)
 renderer.setRenderTarget(A);draw(0)
 if(x||progress){renderer.setRenderTarget(B);draw(1)}
 let b=blur.material.uniforms,m=mix.material.uniforms
 b.src.value=(x+progress)>.5?B.texture:A.texture;b.delta.value.set(5/w,0);renderer.setRenderTarget(H);renderer.render(blur,eye)
 b.src.value=H.texture;b.delta.value.set(0,5/h);renderer.setRenderTarget(J);renderer.render(blur,eye)
 m.progress.value=progress;m.route.value=route;m.sector.value=sector;m.quiet.value=+quiet;m.aspect.value=w/h;m.crossfade.value=x;m.glow.value=low?.33:1
 renderer.setRenderTarget(null);renderer.render(mix,eye)
 }
}
