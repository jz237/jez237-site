// The foundry. Units are metres. Rigid details share draw calls even across bones.
import * as T from 'three';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), pi=Math.PI, tau=pi*2, {sin,cos}=Math;
export const sides=[-1,1], X=[0,0,-pi/2], Z=[pi/2,0,0];
export const iron=0x635f5e, pewter=0x978b7e, steel=0x686971, dark=0x34353b, black=0x171821, brass=0x925633, copper=0xa44d21, chrome=0xd6d7cf;
let seed=5433;
export const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function bitmap(n,draw){
 const c=document.createElement('canvas'); c.width=c.height=n; draw(c.getContext('2d'),n);
 let t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
// Seamless multi-scale pitting. The green and blue channels store oxidation and scoring.
function patina(){
 return bitmap(1024,(c,n)=>{
 const a=c.createImageData(n,n), h=new Float32Array(n*n);
 for(let k=4;k<=n;k*=2){
  const field=Float32Array.from({length:k*k},()=>rand()-.5);
  for(let j=0;j<n;j++){
   const v=j*k/n,y=Math.floor(v),f=v-y,b=y*k,d=(y+1)%k*k;
   for(let i=0;i<n;i++){
    const u=i*k/n,x=Math.floor(u),s=u-x,e=(x+1)%k;
    h[j*n+i]+=((field[b+x]*(1-s)+field[b+e]*s)*(1-f)+(field[d+x]*(1-s)+field[d+e]*s)*f)*(k<20?.78:1);
   }
  }
 }
 for(let i=0;i<h.length;i++){
  a.data.set([128+h[i]*35+(rand()-.5)*65,Math.max(0,h[i]-1.04)*205,0,255],4*i);
 }
 c.putImageData(a,0,0);
 for(let i=0;i<3200;i++){
  let x=rand()*n,y=rand()*n,l=rand()**4*115+2,r=rand()*pi;
  c.strokeStyle='rgba(215,10,255,'+(.08+rand()*.54)+')';c.lineWidth=.2+rand()*1.4;
  c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(r),y+l*sin(r));c.stroke();
 }
 });
}
const coat=patina();
export const metal=new T.MeshStandardMaterial({metalness:.82,roughness:.35});
export const rainTime={value:new T.Vector2()};
metal.onBeforeCompile=s=>{
 s.uniforms.rainTime=rainTime; s.uniforms.skinMap={value:coat};
 const varying='varying vec3 shopP, shopN, blank; varying vec2 finish;\n';
 s.vertexShader='attribute float stock;\n'+varying+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 shopP=position;shopN=normal;blank=position;
 // Stock codes: a turned rim, a sheared plate or a milled bevel.
 finish=vec2(stock,abs(normal.y));
 #ifdef USE_INSTANCING
 vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 float serial=float(gl_InstanceID);
 shopP=position*sc+fract(vec3(13.,41.,29.)*sc.yzx+serial*vec3(.713,.319,.973));
 shopN=normal/sc;
 #endif
 `);
 s.fragmentShader=varying+'uniform vec2 rainTime; uniform sampler2D skinMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 blend=pow(abs(normalize(shopN)),vec3(6.));blend/=dot(blend,vec3(1.));
 vec3 q=shopP*1.85;
 vec3 pat=texture2D(skinMap,q.xy).rgb*blend.z+texture2D(skinMap,q.xz).rgb*blend.y+texture2D(skinMap,q.yz).rgb*blend.x;
 vec3 edge=abs(blank);
 float lip=0.;
 if(finish.x==1.){
  float dist=finish.y>.6?1.-length(blank.xz):.5-edge.y;
  lip=1.-smoothstep(.008,.05,dist);
 }else if(finish.x>1.){
  vec3 gap=abs(edge-.5)+abs(normalize(shopN));
  lip=1.-smoothstep(.008,.043,min(min(gap.x,gap.y),gap.z));
  if(finish.x==3.)lip=max(lip,smoothstep(.04,.23,abs(shopN.z)/length(shopN))*(1.-smoothstep(.975,1.,abs(shopN.z)/length(shopN))));
 }
 float large=texture2D(skinMap,(shopP.xz+shopP.y*vec2(.32,.71))*.72).r;
 float oxide=smoothstep(.004,.28,pat.g+.082*(large-.47))*(1.-lip*.82);
 float wear=lip*smoothstep(.28,.64,pat.r+pat.b*.6);
 float pores=1.-smoothstep(.16,.35,pat.r);
 float grain=texture2D(skinMap,(shopP.xy+shopP.z*vec2(.72,.34))*12.).r;
 diffuseColor.rgb*=max(.12,.99+2.1*(pat.r-.5)+.6*(grain-.5));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.044,.012),oxide*.84);
 diffuseColor.rgb*=.71+.57*large;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.322,.294,.246),.73*wear);
 diffuseColor.rgb+=pat.b*.187;
 diffuseColor.rgb*=1.-.63*pores;
 vec2 run=vec2(shopP.x+shopP.z,shopP.y+rainTime.x*.17);
 float bead=smoothstep(.687,.81,texture2D(skinMap,run*vec2(3.,.71)).r)*rainTime.y;
 float relief=(grain*.025+pat.r*.053-.09*pores-.092*pat.b-.17*oxide+.19*bead);
 relief*=1.-smoothstep(1.1,6.5,length(vViewPosition));
 diffuseColor.rgb+=vec3(.14,.2,.25)*bead;
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.35-.16*wear-.2*bead+.38*oxide+.43*(pat.r-.5)-pat.b*.27+.24*(grain-.5),.16,.88);')
 .replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 // Screen-space surface gradient: scoring cuts inward; droplets stand proud.
 vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
 vec3 r1=cross(dpdy,normal),r2=cross(normal,dpdx);
 float determinant=dot(dpdx,r1);
 vec3 grad=(dFdx(relief)*r1+dFdy(relief)*r2)*sign(determinant);
 vec3 slope=grad*(.0021/max(1.e-10,abs(determinant)));
 normal=normalize(normal-slope/max(1.,length(slope)*2.3));
 `)
 .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor-=oxide*.57;');
};
export const hot=new T.MeshBasicMaterial({color:0xff7818,toneMapped:false});
export const lamp=new T.MeshBasicMaterial({color:0xfff3cf,toneMapped:false});
const batches=new Map(), unit=V(0,1,0),mat=new T.Matrix4(),temp=new T.Object3D(),color=new T.Color();
export const cube=new T.BoxGeometry(), shaft=new T.CylinderGeometry(1,1,1,40),
 hex=new T.CylinderGeometry(1,1,1,6), tube=new T.CylinderGeometry(1,1,1,10),
 ring=new T.TorusGeometry(1,.065,9,48), ball=new T.SphereGeometry(1,36,24),
 cone=new T.CylinderGeometry(.06,1,1,20), bevel=plate([[-.41,-.5],[.41,-.5],[.5,-.41],[.5,.41],[.41,.5],[-.41,.5],[-.5,.41],[-.5,-.41]]);
export function plate(points,edge=.045){
 const p=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
 return new T.ExtrudeGeometry(p,{depth:1-2*edge,bevelEnabled:true,bevelThickness:edge,bevelSize:edge,bevelSegments:1}).translate(0,0,-.5+edge);
}
export function part(g,geo,c,x,y,z,w=1,h=1,d=1,rot=null,m=metal){
 if(m===metal&&!geo.hasAttribute('stock')){
  const code=geo.type==='CylinderGeometry'?1:geo.type==='BoxGeometry'?2:geo.type==='ExtrudeGeometry'?3:0;
  geo.setAttribute('stock',new T.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(code),1));
 }
 const key=geo.id+':'+m.id;
 if(!batches.has(key))batches.set(key,{geo,m,list:[]});
 temp.position.set(x,y,z);temp.scale.set(w,h,d);
 if(rot?.isQuaternion)temp.quaternion.copy(rot);else temp.rotation.set(...(rot||[0,0,0]));
 temp.updateMatrix();batches.get(key).list.push([g,temp.matrix.clone(),color.set(c).clone()]);
}
export const box=(g,c,...p)=>part(g,cube,c,...p), panel=(g,c,...p)=>part(g,bevel,c,...p),
 cyl=(g,c,x,y,z,r,h,rot,geo=shaft,m)=>part(g,geo,c,x,y,z,r,h,r,rot,m),
 hoop=(g,c,x,y,z,r,rot,depth=1)=>part(g,ring,c,x,y,z,r,r,r*depth,rot);
export function rod(g,c,a,b,r,geo=tube,d=r){
 const p=V(...a),q=V(...b),dir=q.clone().sub(p);p.lerp(q,.5);
 part(g,geo,c,p.x,p.y,p.z,r,dir.length(),d,new T.Quaternion().setFromUnitVectors(unit,dir.normalize()));
}
export function hose(g,c,points,r,n=15){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
 part(g,new T.TubeGeometry(curve,n,r,7,false),c,0,0,0);
}
export function bake(scene,root,dynamic=true){
 const draws=[];let count=0;
 for(const {geo,m,list} of batches.values()){
  const mesh=new T.InstancedMesh(geo,m,list.length); count+=list.length;
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=!m.isMeshBasicMaterial;
  if(dynamic)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  list.forEach((e,i)=>mesh.setColorAt(i,e[2]));scene.add(mesh);draws.push([mesh,list]);
 }
 batches.clear();
 function sync(){
  root.updateMatrixWorld(true);
  for(const [mesh,list] of draws){
   for(let i=0;i<list.length;i++){const item=list[i];mesh.setMatrixAt(i,mat.multiplyMatrices(item[0].matrixWorld,item[1]));}
   mesh.instanceMatrix.needsUpdate=true;
  }
 }
 sync(); return {sync,count,draws};
}
const glowTex=bitmap(128,(c,n)=>{
 const f=c.createRadialGradient(64,64,0,64,64,64);
 for(let [r,a] of [[0,1],[.12,.65],[.31,.26],[.6,.06],[1,0]])f.addColorStop(r,'rgba(255,255,255,'+a+')');
 c.fillStyle=f;c.fillRect(0,0,n,n);
});
export function glow(g,x,y,z,size,col=0xff7b1e,strength=.75){
 const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:strength,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 s.position.set(x,y,z);s.scale.setScalar(size);g.add(s);return s;
}
