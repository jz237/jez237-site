import * as T from './three.module.min.js';
import {reflectionFields,polishGLSL,printGLSL} from './polish.js';
import {mesh,vec,PI} from './shapes.js';

const paneVS=`
varying vec2 st;
varying vec3 at,n;
void main(){
  at=(modelMatrix*vec4(position,1.)).xyz;
  n=mat3(modelMatrix)*normal;st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
}`;
const paneFS=`
uniform float exposure,embers,live;
uniform sampler2D silver;
uniform vec2 span;
varying vec2 st;
varying vec3 at,n;
${polishGLSL}
${printGLSL}
void main(){
  vec2 cm=st*span;
  vec3 view=normalize(cameraPosition-at);
  vec2 ripple=vec2(sin(cm.y*21.+cm.x*2.4)+.45*sin(cm.x*56.),cos(17.*cm.x-6.*cm.y)+.31*sin(53.*cm.y));
  vec2 bend=ripple*.0028;
  float edge=pow(1.-abs(dot(view,n)),3.);
  vec3 fallback=environmentAt(at+.102*n,reflect(-view,normalize(n+vec3(bend,bend.x))),.88,false);
  vec2 uv=clamp(vec2(1.-st.x,st.y)+bend,vec2(.001),vec2(.999));
  vec3 image=mix(fallback,texture2D(silver,uv).rgb,live);
  float touch=printAt(cm-vec2(.889,.362),.34)+.85*printAt(cm-vec2(.872,.343),.493);
  vec2 rim=min(st,1.-st)*span;
  float frost=1.-smoothstep(0.,.132,min(rim.x,rim.y)+.009*ripple.x);
  vec3 tint=vec3(.601,.782,.89);
  vec3 colour=mix(image,tint,.104+.264*frost+.19*touch);
  gl_FragColor=vec4(colour,.157+.265*edge+.184*touch+.07*frost);
}`;
export function glass(scene){
  const panes=[];
  for(const [zone,x,y,z,w,h,angle] of [
    ['parlour',.38,1.7925,-5.628,2.59,2.075,0],
    ['bed',3.828,1.875,3.11,2.24,1.99,-PI/2],
    ['scullery',-8.228,1.96,-2.99,1.88,1.54,PI/2]
  ]){
    const u={...reflectionFields,span:{value:new T.Vector2(w,h)},silver:{value:null},live:{value:0}};
    const m=mesh(scene,new T.PlaneGeometry(w,h),new T.ShaderMaterial({vertexShader:paneVS,fragmentShader:paneFS,
      uniforms:u,transparent:true,depthWrite:false}),x,y,z);
    m.rotation.y=angle;m.updateMatrixWorld();m.renderOrder=-3;m.name=zone+' glass';
    panes.push({zone,m,u,w,h,normal:vec(0,0,1).applyQuaternion(m.quaternion),right:vec(1,0,0).applyQuaternion(m.quaternion)});
  }
  return panes;
}

// Off-axis frustum from the reflected eye, cropped to the four inside
// edges of the window. No mirror sees its own texture, or a second window.
export function lookingGlass(renderer,scene,house,cast,small){
  const clone=new T.Scene(),actors=[],rooms=new Map();
  const aperture=new T.PerspectiveCamera(),frustum=new T.Frustum(),combined=new T.Matrix4();
  const diff=vec(),aim=vec();
  const target=new T.WebGLRenderTarget(small?320:512,small?256:416);
  for(const p of house.panes){
    const room=new T.Group();
    for(const o of house.roots[p.zone].children){
      if(o.name.endsWith(' · window'))continue;
      room.add(new T.Mesh(o.geometry,o.material));
    }
    clone.add(room);rooms.set(p.zone,room);
  }
  for(const {root} of Object.values(cast)){
    const parts=[],group=new T.Group();
    root.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return;
      const copy=new T.Mesh(o.geometry,o.material);
      copy.matrixAutoUpdate=false;
      parts.push([copy,o]);group.add(copy);
    });
    actors.push({group,root,parts});clone.add(group);
  }
  for(const obj of scene.children){
    if(obj.isLight||obj.name==='Flame')clone.add(obj.clone(false));
  }
  let last=-1,prior=null;
  renderer.domElement.addEventListener('webglcontextrestored',()=>{prior=null;last=-1});
  const reflect=(cam,t)=>{
    cam.updateMatrixWorld();
    frustum.setFromProjectionMatrix(combined.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const eye=cam.position,zone=eye.x< -3.8?'scullery':eye.z>0?'bed':'parlour';
    const current=house.panes.find(q=>q.zone===zone);
    for(const pane of house.panes)pane.u.live.value=0;
    if(!current||!frustum.intersectsObject(current.m)){prior=null;return}
    const {u,m,right,normal,w,h}=current;
    diff.subVectors(eye,m.position);
    const d=diff.dot(normal);
    if(d<.105||d>8.1){prior=null;return}
    if(prior!==current||t-last>=(small?.071:.039)){
      const x=diff.dot(right),y=diff.y;
      const near=d+.074,scale=near/d;
      aperture.position.copy(eye).addScaledVector(normal,-2*d);
      aperture.lookAt(aim.copy(aperture.position).add(normal));
      aperture.projectionMatrix.makePerspective((x-w*.5)*scale,(x+w*.5)*scale,
        (.5*h-y)*scale,(-.5*h-y)*scale,near,near+15);
      aperture.projectionMatrixInverse.copy(aperture.projectionMatrix).invert();
      aperture.near=near;aperture.far=near+15;
      for(const [k,room]of rooms)room.visible=zone===k;
      for(const {root,group,parts} of actors){
        group.visible=root.visible;
        if(!group.visible)continue;
        root.updateWorldMatrix(true,true);
        for(const [copy,source] of parts){
          copy.visible=source.visible;
          copy.matrix.copy(source.matrixWorld);copy.matrixWorldNeedsUpdate=true;
        }
      }
      const prev=renderer.getRenderTarget();
      renderer.setRenderTarget(target);renderer.render(clone,aperture);renderer.setRenderTarget(prev);
      last=t;prior=current;
    }
    u.live.value=1;u.silver.value=target.texture;
  };
  // Reflected materials use the target color space, not the display one.
  // Prepare that variant before a cat walks into a window for the first time.
  reflect.prepare=()=>{
    const before=renderer.getRenderTarget();
    try{renderer.setRenderTarget(target);return renderer.compileAsync(clone,aperture)}
    finally{renderer.setRenderTarget(before)}
  };
  return reflect;
}
