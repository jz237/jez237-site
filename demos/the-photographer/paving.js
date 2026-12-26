import * as T from 'three';
import {paint,mat,Batch} from './batch.js';
import {line} from './grain.js';
import {rails,billets,curl,fastenings,ironwork} from './rail-end.js';
import {makeRifts} from './rifts.js';
// Each tile gets one of nine individually worn slabs, spun or mirrored in
// place. Gradients stay continuous across joints so the street never shimmers.
const scored=`
 vec2 slab=vMapUv;
 vec2 cell=floor(slab),uv=fract(slab);
 vec2 dx=dFdx(slab)/3.,dy=dFdy(slab)/3.;
 vec3 h=fract(vec3(cell.xyx)*vec3(.1271,.2274,.1913));
 h+=dot(h,h.yxz+19.19);h=fract((h.xxy+h.yxx)*h.zyx);
 vec2 flip=step(vec2(.5),h.xy)*2.-1.;
 uv=(uv-.5)*flip+.5;dx*=flip;dy*=flip;
 if(h.y>.25&&h.y<.75){uv=uv.yx;dx=dx.yx;dy=dy.yx;}
 float panel=floor(h.z*9.);
 vec2 area=(uv+vec2(mod(panel,3.),floor(panel/3.)))/3.;
 vec4 surface=textureGrad(map,area,dx,dy);
 float d=abs(vMapUv.x)*1.52;
 float margin=min(d,4.85-d);
 float smudge=ripple(slab*2.22)*.7+ripple(slab*7.7)*.24+.06*ripple(slab*39.);
 float wash=smoothstep(.57,.75,smudge)*(1.-smoothstep(.08,.98,margin));
 float patina=(.922+.114*h.x+.17*(smudge-.5))*(.694+.306*smoothstep(-.19,.31,margin));
 surface.rgb*=patina*(1.-.38*wash);
 diffuseColor*=surface;
`;
function grate(){
 return paint(512,512,(g,w,h)=>{
  g.fillStyle='#282521';g.fillRect(0,0,w,h);g.translate(256,256);
  function rim(rad,w,c){g.beginPath();g.arc(0,0,rad,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  for(let i=0;i<31;i++){rim(i*8,4,'#51483e');rim(i*8-1>0?i*8-1:1,2,'#171613')}
  for(let i=0;i<40;i++){
   g.rotate(Math.PI/20);
   line(g,'#675644',0,121,0,230,7);line(g,'#100f0e',3,121,3,230,4)
  }
  rim(250,9,'#6c5b4a');rim(237,7,'#1b1915');rim(143,6,'#877467');
  g.fillStyle='#464039';g.beginPath();g.arc(0,0,129,0,Math.PI*2);g.fill();
  g.textAlign='center';g.fillStyle='#15130f';g.font='46px Block';g.fillText('CITY WORKS',0,0);g.fillText('1913',0,57);
  g.fillStyle='#9a8e7c';g.fillText('CITY WORKS',-2,-2);g.fillText('1913',-2,55);
 });
}
function iron(root,map){
 const detail=new Batch(),ends=billets(map),stem=new Batch(ends.flat);
 for(const side of [-1,1]){
  rails(stem,side);curl(ends,stem,side);
  for(let i=0;i<6;i++){
   const z=side<0&&i===5?-72.04:5-16*i;
   detail.box(side*6.26,.012,z,.36,.025,.82,0x211e1a);
   for(let j=-6;j<=6;j++)detail.box(side*6.26,.026,z+j*.058,.33,.016,.025,0x675c4a);
   detail.box(side*6.28,.029,z,.037,.01,.75,0x56534c);
  }
 }
 const cover=new T.MeshPhongMaterial({map:grate(),shininess:31,specular:0x413933});
 for(const [x,z] of [[2.42,-4],[-3.24,-13],[3.63,-40],[-2.4,-61],[1.8,-78]]){
  const disc=new T.Mesh(new T.CircleGeometry(.48,40),cover);
  disc.rotation.x=-Math.PI/2;disc.position.set(x,.011,z);disc.receiveShadow=true;root.add(disc);
 }
 detail.flush(root,false);
 fastenings(root,stem);
 stem.flush(root,false).name='Market Street • chairs and joints';
 ironwork(ends,root,'broken rails')
}
const helpers=`
varying vec3 vRoad;
uniform sampler2D reflection;
varying vec4 vReflect;
uniform float wetPower;
float ripple(vec2 p){vec2 g=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 s=vec4(0.,1.,37.,38.)+g.x+37.*g.y;
 vec4 v=fract(sin(s*.8214)*25283.351);
 return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
`;
const bent=`
 vec3 face=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
 normal=normalize(mix(normal,face,smoothstep(.0005,.035,curl)));
`;
const sheen=`
 float stone=texture2D(map,vMapUv).r;
 float side=abs(vRoad.x);
 float curb=1.-smoothstep(5.61,6.58,side);
 float axle=smoothstep(1.1,1.48,side)*(1.-smoothstep(3.7,4.82,side));
 vec2 pt=vRoad.xz;
 float w=ripple(pt*.62)*.55+ripple(pt*2.28)*.29+ripple(pt*6.47)*.16;
 float puddle=smoothstep(.5,.63,w+.11*(1.-curb)-.11*axle+.055*(.67-stone));
 float fres=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),3.);
 vec2 u=.5+.5*vReflect.xy/max(vReflect.w,.01);
 float distortion=(stone-.24)*(.042-puddle*.033);
 u+=vec2(ripple(pt*5.)-.5,1.)*distortion;
 vec3 env=texture2D(reflection,u,1.).rgb;
 float safe=step(.002,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));
 float reflectance=(.05+.12*fres+(.21+fres*.44)*puddle)*wetPower*safe*(1.-smoothstep(.002,.03,curl));
 outgoingLight=mix(outgoingLight*(.79+.22*curb)*(1.-puddle*.28),env,reflectance);
`;
// Does the view cone intersect the strip of wet cobbles? At an oblique
// angle, X alone is insufficient. Test all four rays against the planes
// passing through the eye and the two gutters, in homogeneous coordinates.
function hasStreet(cam){
 const {x,y}=cam.position;
 const m=cam.matrixWorld.elements,h=Math.tan(cam.fov*Math.PI/360),s=Math.sign(x);
 if(-m[9]-h*(Math.abs(m[5])+cam.aspect*Math.abs(m[1]))>.001)return false;
 const edge=Math.abs(x)-6.55;
 if(edge<=0||y<=.05)return true;
 const plane=j=>s*y*m[j]-edge*m[j+1];
 return -plane(8)-h*(Math.abs(plane(4))+cam.aspect*Math.abs(plane(0)))<.021
}
export function makePaving(scene,setts,small,cement,cotton,stockEdge){
 const root=new T.Group();scene.add(root);
 const target=new T.WebGLRenderTarget(576,352,{colorSpace:T.SRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter});
 const virtual=new T.PerspectiveCamera(),vp=new T.Matrix4(),power={value:1};
 const road=new T.MeshPhongMaterial({map:setts,vertexColors:true,bumpMap:setts,bumpScale:.019,
  color:0xddd4cc,specular:0x464644,shininess:24});
 road.onBeforeCompile=s=>{
  s.uniforms.roadVP={value:vp};s.uniforms.reflection={value:target.texture};s.uniforms.wetPower=power;
  s.vertexShader='varying vec3 vRoad; varying vec4 vReflect; uniform mat4 roadVP;\n'+s.vertexShader
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vRoad=position;vReflect=roadVP*vec4(position,1.);vMapUv=position.xz*vec2(1.,-1.)/1.94;vBumpMapUv=vMapUv;');
  s.fragmentShader=helpers+s.fragmentShader
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n float curl=vRoad.y-.001;'+bent)
   .replace('#include <opaque_fragment>',sheen+'\n#include <opaque_fragment>');
 };
 const walk=new T.MeshPhongMaterial({map:cement,vertexColors:true,specular:0x1d1b16,shininess:9});
 // Project straight down rather than stretching the paving between shifting banks.
 walk.onBeforeCompile=s=>{
  s.vertexShader='varying float curl;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n curl=position.y-.15;vMapUv=vec2(position.x-sign(position.x)*6.53,-position.z+.31)/1.52;');
  s.fragmentShader='varying float curl;\n'+helpers.slice(helpers.indexOf('float ripple'))+s.fragmentShader
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>'+bent)
   .replace('#include <map_fragment>',scored)
   .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\n specularStrength+=wash*1.8;');
 };
 iron(root,stockEdge);const slips=makeRifts(root,road,walk,cotton,stockEdge);
 const previous=new T.Vector3(0,999,0);let last=-100,lastYaw=50;
 return {target,root,slips,
  reflect(renderer,cam,t,quality){
   if(!hasStreet(cam)){last=-100;return}
   const moved=previous.distanceToSquared(cam.position)>.007||Math.abs(lastYaw-cam.rotation.y)>.016;
   if(t>=last&&t-last<(moved?(small?.08:.04):(quality<.76?.26:.13)))return;
   previous.copy(cam.position);last=t;lastYaw=cam.rotation.y;
   virtual.copy(cam);
   if(!renderer.shadowMap.needsUpdate)virtual.layers.set(6);
   virtual.position.y=-cam.position.y;
   virtual.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z,'YXZ');
   virtual.updateMatrixWorld();vp.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse);
   root.visible=false;
   renderer.setRenderTarget(target);renderer.render(scene,virtual);root.visible=true;
  },
  resize(w,h){
   const k=Math.min((small?416:704)/Math.max(w,h),1);
   target.setSize(Math.round(k*w),Math.round(k*h));last=-100
  }
 };
}
