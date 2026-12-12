// Separate shells from working assemblies only once. Keep one copy of the
// instance transforms, shared between each diagnostic shader and the PBR view.
import * as T from 'three';
import {V,metal,hot,lamp} from './forge.js?v=4';
const vertex=`
 varying vec3 n;varying vec3 p;varying vec3 colour;
 void main(){
  mat4 mv=modelViewMatrix*instanceMatrix;
  vec4 q=mv*vec4(position,1.);
  p=q.xyz;n=mat3(mv)*(normal/vec3(dot(mv[0].xyz,mv[0].xyz),dot(mv[1].xyz,mv[1].xyz),dot(mv[2].xyz,mv[2].xyz)));
  colour=instanceColor;gl_Position=projectionMatrix*q;
 }`;
function spectral(shell,thermal,heat){
 return new T.ShaderMaterial({uniforms:{heat},transparent:shell&&!thermal,depthWrite:!shell||thermal,
  blending:shell&&!thermal?T.AdditiveBlending:T.NormalBlending,vertexShader:vertex,
  fragmentShader:`
  uniform float heat;
  varying vec3 n,p,colour;
  void main(){
   vec3 N=normalize(n);float rim=1.-abs(dot(N,normalize(p)));
   float light=.46+.54*dot(N,normalize(vec3(.6,1.,.43)));
   float k=dot(colour,vec3(.59,.3,.11));
   float h=clamp(heat*(.68+.36*light)+.1*k+.08*rim,.015,1.);
   vec3 c;float alpha=1.;
   ${thermal?`
    c=mix(vec3(.015,.004,.083),vec3(.18,.044,.54),smoothstep(.02,.28,h));
    c=mix(c,vec3(.92,.07,.19),smoothstep(.21,.5,h));
    c=mix(c,vec3(1.,.56,.012),smoothstep(.46,.72,h));
    c=mix(c,vec3(1.,1.,.79),smoothstep(.66,.96,h));
    c*=.7+.47*light+.34*k;
   `:shell?`
    c=vec3(.16,.72,1.);
    alpha=.025+.36*pow(rim,3.)+.01*sin(p.y*150.);
   `:`
    c=mix(vec3(.1,.49,.76),vec3(.52,.95,1.),k);
    c=mix(c,vec3(1.,.35,.065),smoothstep(.55,.73,heat));
    c*=.33+light+.58*pow(rim,2.)+.46*k;
   `}
   gl_FragColor=vec4(c,alpha);
   #include <colorspace_fragment>
  }`});
}
export function instruments(scene,batch,root){
 const batches=[],types=new Map(),relative=new T.Matrix4(),inv=new T.Matrix4(),m=new T.Matrix4();
 const v=V(),colour=new T.Color();
 // Reuse the normal material on ordinary scenery. Only the animal changes.
 let mode='Steel',amount=0;
 for(const [old,list] of batch.draws){
  scene.remove(old);old.dispose();
  const groups=new Map();
  list.forEach(item=>{
   let g=item[0];while(g&&g.userData.zone===undefined)g=g.parent;
   const zone=old.material===hot||old.material===lamp?4:g?.userData.zone??1;
   if(!groups.has(zone))groups.set(zone,[]);
   groups.get(zone).push(item);
  });
  for(const [zone,items] of groups){
   if(!types.has(zone)){
    const heat={value:.5};
    types.set(zone,{heat,ray:spectral(zone===0,false,heat),ir:spectral(false,true,heat)});
   }
   const mesh=new T.InstancedMesh(old.geometry,old.material,items.length);
   mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   items.forEach((e,i)=>mesh.setColorAt(i,e[2]));
   mesh.castShadow=mesh.receiveShadow=old.castShadow;
   scene.add(mesh);batches.push([mesh,items,zone,old.material]);
  }
 }
 const fittings=[];
 root.traverse(child=>{if(child.isMesh||child.isSprite)fittings.push(child);});
 const tints=[new T.Color(0x181d25),new T.Color(0xff751a),new T.Color(0xfffae5)];
 function select(value){
  mode=value;
  for(const [mesh,,zone,base] of batches){
   const type=types.get(zone);
   mesh.material=mode==='X-ray'?type.ray:mode==='Thermal'?type.ir:base;
   mesh.castShadow=mode==='Steel'&&base===metal;
  }
 }
 function sync(a){
  root.updateMatrixWorld(true);
  const h=a.heat;
  const levels=[.115+h*.32,.23+h*.47,.36+h*.69,.51+h*.94,.78*a.power+.18];
  for(const [zone,type] of types)type.heat.value=levels[zone];
  hot.color.copy(tints[0]).lerp(tints[1],a.power);
  // Shared lamps are independent of sleep; dim only the creature's instances.
  lamp.color.copy(tints[2]);
  const f=amount;
  for(const item of fittings)item.visible=f<.035&&mode==='Steel'&&(!item.isSprite||a.power>.12);
  if(f)inv.copy(root.matrixWorld).invert();
  for(const [mesh,items,zone,base] of batches){
   for(let i=0;i<items.length;i++){
    const [g,local,c]=items[i];
    m.multiplyMatrices(g.matrixWorld,local);
    if(f){
     relative.multiplyMatrices(inv,m);
     v.setFromMatrixPosition(relative);
     // Separate along the three assembly axes, then peel outer plates.
     const side=Math.sign(v.z);
     v.set(v.x*.63+.124*Math.sin(i*15.41),.77*v.y+.086*Math.sin(i*69.22),
      v.z*1.4+side*(zone===0?.95:.11)+.075*Math.cos(i*73));
     v.multiplyScalar(f).applyQuaternion(root.quaternion);
     m.elements[12]+=v.x;m.elements[13]+=v.y;m.elements[14]+=v.z;
    }
    mesh.setMatrixAt(i,m);
    if(base===lamp)mesh.setColorAt(i,colour.copy(c).multiplyScalar(.001+.999*a.power));
   }
   mesh.instanceMatrix.needsUpdate=true;
   if(base===lamp)mesh.instanceColor.needsUpdate=true;
  }
 }
 return {sync,draws:batches,select,get mode(){return mode;},get amount(){return amount;},set amount(f){amount=f;}};
}
