import {T,V,tau,cos,sin,rng,clouds,instances,shader,group,material} from './atelier.js?v=60'
// Reflect the real skyline and the rising clock, not a painted panorama.
// Project the rest surface before displacing the reflection with the short waves.
export function mirror(scene,sea,deep,spume,u){
 const view=new T.PerspectiveCamera(),matrix=u.mirrorMatrix.value
 const buffer=new T.WebGLRenderTarget(16,16,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 buffer.texture.colorSpace=T.LinearSRGBColorSpace
 u.mirror.value=buffer.texture
 scene.userData.prepare=(renderer,camera,extreme)=>{
  u.reflection.value=0
  if(camera.position.y<.13||camera.position.y>39)return
  const w=Math.min(extreme?1280:792,Math.floor(renderer.domElement.width*(extreme?.74:.52)))
  buffer.setSize(w,Math.max(64,Math.round(w/camera.aspect)))
  const normal=new V(0,1,0),target=camera.getWorldDirection(new V()).reflect(normal)
  view.position.copy(camera.position).reflect(normal)
  view.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal)
  view.lookAt(target.add(view.position))
  view.projectionMatrix.copy(camera.projectionMatrix)
  view.projectionMatrixInverse.copy(camera.projectionMatrixInverse);view.updateMatrixWorld()
  matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
  const old=renderer.getRenderTarget(),was=deep.visible
  try{
   sea.visible=deep.visible=spume.visible=false
   renderer.setRenderTarget(buffer);renderer.render(scene,view)
   u.reflection.value=1
  }finally{
   renderer.setRenderTarget(old)
   sea.visible=spume.visible=true;deep.visible=was
  }
 }
 scene.userData.dispose=()=>buffer.dispose()
}
export function breaker(scene,u){
 const r=rng(6393),mist=group(scene)
 clouds(mist,u,11500,(add,i)=>{
  let a=i*2.4,d=2.15+1.25*r();add(d*cos(a),r(),d*sin(a),i%4?0x89ccf4:0xffc6a0,.27+r()*.71,.009+.087*r()**3,r())
 },`
 float h=fract(p.y+t*(.68+.75*seed)),amplitude=ramp(27.,32.,t)*ramp(52.,37.,t);
 float rate=cos(atan(p.x,p.z)*11.+t*3.)*.41+.64;
 p.xz*=1.+h*(.073+.41*seed)*(.54+amplitude);
 p.y=(4.*h*(1.-h))*(.33+rate*amplitude*2.3)-.06;
 p.x+=h*.28;
 b*=ramp(24.,29.,t)*ramp(61.,55.,t)*sin(h*PI)*(.29+amplitude);
 `)
 clouds(mist,u,18000,(add,i)=>{
  let x=r()*36-18,z=r()*47-17
  add(x,r(),z,0xe9d3bc,.68,.024+.019*r(),r())
 },`
 float k=dot(p.xz,vec2(.72,.69))*.54-sqrt(9.8*.54)*t;
 float h=fract(t*(1.47+seed)+p.y);
 p.y=.29*sin(k)+.056+.25*sin(h*PI)*seed;p.x+=.27*h;
 b*=ramp(.72,1.,sin(k))*sin(h*PI)*ramp(2.,6.,t)*ramp(29.,21.,t)*ramp(15.,2.,distance(cameraPosition,p));
 `)
 let rain=instances(mist,new T.PlaneGeometry(.0026,.16),shader(u,`
 varying float a;
 void main(){
 vec3 w=instanceMatrix[3].xyz;float f=fract(w.y+t*(.77+.28*fract(w.x*19.)));
 w.y=10.-10.*f;w.x-=f*2.1;
 vec3 p=w+vec3(position.x+.21*position.y,position.y,0.);
 a=ramp(1.,7.,t)*ramp(22.,14.,t)*ramp(15.,3.,distance(w,cameraPosition))*sin(PI*uv.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,`varying float a;void main(){gl_FragColor=vec4(.59,.71,.86,a*.48);`,{transparent:true,depthWrite:false,side:T.DoubleSide}),5100,o=>{o.position.set(r()*25-12,r(),r()*23+9)})
 rain.frustumCulled=false
 return mist
}
// Droplets are rendered after the lens, in sensor space. Each deforms the actual
// live scene, gathers beads on its wake, then clears as the camera descends.
export const wetLens=`
float keyDrop(vec2 p){vec3 q=fract(p.xyx*vec3(.119,.017,.133));q+=dot(q,q.zyx+19.4);return fract((q.y+q.x)*q.z);}
vec3 beads(vec2 uv,float t,float cells,float amount){
 vec2 p=(uv-.5)*vec2(pixel.y/pixel.x,1.)*cells;
 vec2 id=floor(p);vec2 a=fract(p)-.5;
 float f=keyDrop(id);float age=fract(t*.203+f*9.);
 a.x+=.176*cos(f*913.)+.014*sin(35.*a.y+f);
 a.y+=.232*pow(age,3.)+.152*sin(93.*f)-.06;
 a.y*=.83;
 float rad=(.031+.124*fract(f*357.))*smoothstep(.02,.09,age)*(1.-smoothstep(.61,.97,age))*amount*step(.84,f);
 float z=length(a)/max(.0001,rad);
 float k=1.-smoothstep(.79,1.,z);
 return vec3(a*k/cells,k*pow(max(0.,1.-z),.65));
}
vec3 waterGlass(vec3 hdr,vec2 uv){
 float w=smoothstep(143.,147.5,moment)*(1.-smoothstep(153.,158.,moment));
 w+=smoothstep(179.,181.1,moment)*(1.-smoothstep(182.,183.3,moment));
 vec3 r=beads(uv,moment,7.,w)+beads(uv,moment,18.,w*.84);
 if(r.z>.00001){
 vec2 tilt=r.xy*vec2(pixel.x/pixel.y,1.);
 vec3 wet=texture2D(color,uv-tilt*2.6).rgb;
 float rim=exp(-length(tilt-vec2(-.002,.0066))*320.)*.59+.16*exp(-abs(r.z-.29)*21.);
 wet=(wet*2.+texture2D(color,uv-tilt*2.48+pixel*2.).rgb+texture2D(color,uv-tilt*2.44-pixel*2.).rgb)*.25;
 hdr=mix(hdr,wet*.85+.006+vec3(.8,.66,.49)*rim,smoothstep(.017,.26,r.z)*.79);
 }
 return hdr;
}
`

export function seaWall(scene,u){
 const r=rng(3899),tower=new T.CylinderGeometry(.61,1.,1,8),brass=material(0xbb8145,.88,.36)
 const faces=shader(u,`
 varying vec3 p;varying vec3 w;varying vec3 norm;
 void main(){
 p=position;
 vec4 q=instanceMatrix*vec4(p,1.);
 w=q.xyz;norm=normalize(mat3(instanceMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*q;
 }`,`
 varying vec3 p;varying vec3 w;varying vec3 norm;
 void main(){
 vec3 n=normalize(norm),eye=normalize(cameraPosition-w);
 float ring=fract(w.y*2.+.91*noise3(w*.081));
 float vein=abs(fract(atan(p.x,p.z)*12.7324)-.5);
 float enamel=smoothstep(.47,.48,ring)*(1.-smoothstep(.51,.52,ring));
 float inlay=ramp(.041,.033,vein)*ramp(.34,.46,abs(p.y));
 float lamp=step(.914,noise3(floor(vec3(atan(p.x,p.z)*7.,w.y*3.,w.z*.1))));
 vec3 hue=mix(vec3(.006,.011,.031),vec3(.24,.105,.027),enamel+inlay);
 float spec=pow(sat(dot(reflect(-eye,n),normalize(vec3(-.34,.17,-1.)))),14.);
 vec3 c=hue*(.6+sat(dot(n,normalize(vec3(-1.,.3,-.5))))*3.)+vec3(.84,.42,.15)*spec;
 c+=vec3(.32,.73,.84)*ramp(.18,.06,vein)*ramp(.32,.51,p.y)*(.23+lamp);
 float haze=ramp(8.,69.,length(w-cameraPosition));
 gl_FragColor=vec4(mix(c,vec3(.55,.187,.115),.56*haze*haze),1.);`)
 const sites=[]
 for(let i=0;i<102;i++){
  let a=i*2.4,d=18+r()*37
  if(sin(a)>.44&&cos(a)>-.51&&cos(a)<.36)d+=28
  let h=1.1+r()**3*15
  sites.push([cos(a)*d,sin(a)*d,h,.24+r()*.54,a,.13*(r()-.5)])
 }
 instances(scene,tower,faces,sites.length*4,(o,i)=>{
  let [x,z,h,w,a,k]=sites[i>>2],side=i%4
  let b=a+side*2.09,R=side?w*.24:w,H=side?h*(.25+.65*r()):h
  o.position.set(x+(side?w*cos(b):0),H*.5-.64,z+(side?w*sin(b):0))
  o.rotation.set(.04,a,k);o.scale.set(R,H+1.32,R)
 })
 instances(scene,new T.TorusGeometry(.86,.047,6,44),brass,sites.length*3,(o,i)=>{
  const [x,z,h,w,a,k]=sites[Math.floor(i/3)]
  o.position.set(x-k*h*.5,h*(.86+.041*(i%3)),z+.02*h)
  o.rotation.set(1.56,.2*sin(a),k)
  o.scale.setScalar(w)
 })
}
