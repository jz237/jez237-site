import * as T from './three.module.min.js';
import {reflectionFields,polishGLSL,printGLSL} from './polish.js';
import {mesh,vec,PI} from './shapes.js';
import {floorCamera} from './resin.js';
import {nap} from './coat.js';
import {transport} from './relight.js';
import {radiation} from './exchange.js';
import {condensation} from './squall.js';
import {cameraLens} from './lens.js';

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
${condensation}
uniform sampler2D speck;
float fogSample(vec2 q){return texture2D(speck,q/128.).r;}
vec3 dew(vec2 mm,float shade){
  // The seed chooses a bead centre inside each millimetre cell. A soft
  // edge follows the projected pixel width instead of flickering.
  vec2 grid=mm*vec2(.039,.028);
  vec2 cell=floor(grid),f=fract(grid)-.5;
  vec2 centre=vec2(textureLod(speck,(cell+.5)/128.,0.).r,textureLod(speck,(cell.yx+38.5)/128.,0.).r);
  float seed=textureLod(speck,(cell+65.5)/128.,0.).r;
  f-=(centre-.5)*.72;f*=vec2(1.,1.22);
  float r=.031+.084*seed*seed;
  float aa=max(.014,.65*length(fwidth(grid)));
  float radial=length(f);
  float visible=smoothstep(.89-.54*shade,.924-.37*shade,seed)*(1.-smoothstep(.066,.254,aa));
  float mask=1.-smoothstep(r*.18,r+aa,radial);
  float rim=1.-smoothstep(.12*r,.44*r+aa,abs(radial-r));
  float glint=1.-smoothstep(.001,.47*r+aa,length(f-vec2(.36,-.41)*r));
  float tail=exp(-1961.*f.x*f.x)*smoothstep(0.,.146,f.y)*(1.-smoothstep(.062,.346,f.y));
  return vec3(mask,glint,rim+.38*tail)*visible;
}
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
  vec2 panes=vec2(span.x>2.4?6.:4.,4.);
  vec2 atEdge=(.5-abs(fract(st*panes)-.5))*span/panes;
  float dist=min(atEdge.x,atEdge.y);
  float vapour=.47*fogSample(cm*18.6)+.31*fogSample(cm*61.3)+.22*fogSample(cm*165.1);
  float cold=1.-smoothstep(.0,.152,min(rim.x,rim.y)+.013*ripple.x);
  float mist=(1.-smoothstep(.012,.067,dist+.063*(vapour-.521)))*(.55+.45*vapour);
  float frost=clamp(.556*cold+mist*.786,0.,1.);
  vec4 bead=runners(cm,panes,span);
  frost=clamp(frost+.174*frostAge,0.,1.)*(1.-.847*bead.x);
  vec3 film=dew(cm*1000.,frost);
  film*=1.-.831*bead.x;
  image=mix(image,texture2D(silver,clamp(uv+.018*vec2(bead.w,.5*bead.y),vec2(.001),vec2(.999))).rgb,live*bead.y);
  film.y+=bead.z*.769;film.z+=.51*bead.y;film.x+=.4*bead.y;
  float frostLine=smoothstep(.563,.769,vapour)*(1.-smoothstep(.009,.048,dist));
  vec3 tint=vec3(.601,.782,.89);
  vec3 colour=mix(image,tint,.051+.246*frost+.19*touch+.261*frostLine);
  colour+=vec3(.692,.861,1.)*film.y+.019*film.x;
  colour*=1.-.41*film.z;
  float a=.123+.303*edge+.186*touch+.153*frost+.22*frostLine;
  gl_FragColor=vec4(colour,min(.811,a+.21*film.x+.17*film.z+.38*film.y));
}`;
export function glass(scene){
  const panes=[];
  for(const [zone,x,y,z,w,h,angle] of [
    ['parlour',.38,1.7925,-5.628,2.59,2.075,0],
    ['bed',3.828,1.875,3.11,2.24,1.99,-PI/2],
    ['scullery',-8.228,1.96,-2.99,1.88,1.54,PI/2]
  ]){
    const u={...reflectionFields,speck:{value:nap},span:{value:new T.Vector2(w,h)},silver:{value:null},live:{value:0}};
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
  function addActor(root){
    const parts=[],group=new T.Group();
    root.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return;
      const copy=o.isInstancedMesh?new T.InstancedMesh(o.geometry,o.material,o.count):new T.Mesh(o.geometry,o.material);
      if(o.isInstancedMesh){
        copy.instanceMatrix=o.instanceMatrix;copy.instanceColor=o.instanceColor;copy.frustumCulled=false;
      }
      copy.matrixAutoUpdate=false;
      parts.push([copy,o]);group.add(copy);
    });
    actors.push({group,root,parts});clone.add(group);
  }
  for(const {root} of Object.values(cast))addActor(root);
  let mouse;
  for(const obj of scene.children){
    if(obj.userData.reflect||obj.name==='Clock hands'||obj.name==='Clock bob')addActor(obj);
    if(obj.isLight||obj.name==='Flame'||obj.name==='Cold clearings'||obj.name.startsWith('Rowhouses · '))clone.add(obj.clone(false));
  }
  function updateActors(){
      for(const {root,group,parts} of actors){
        group.visible=root.visible;
        if(!group.visible)continue;
        root.updateWorldMatrix(true,true);
        for(const [copy,source] of parts){
          copy.visible=source.visible;
          for(let p=source.parent;p&&p!==root&&copy.visible;p=p.parent)copy.visible=p.visible;
          if(!copy.visible)continue;
          if(source.isInstancedMesh)copy.count=source.count;
          copy.matrix.copy(source.matrixWorld);copy.matrixWorldNeedsUpdate=true;
        }
      }
  }
  const floor=floorCamera(renderer,clone,rooms,updateActors,house,small);
  let last=-1,prior=null;
  renderer.domElement.addEventListener('webglcontextrestored',()=>{prior=null;last=-1});
  const exchange=transport(scene,house,cast,radiation.cloud.value);
  const reflect=(cam,t)=>{
    cam.updateMatrixWorld();exchange();
    frustum.setFromProjectionMatrix(combined.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const eye=cam.position,zone=eye.x< -3.8?'scullery':eye.z>0?'bed':'parlour';
    if(!mouse){mouse=scene.getObjectByName('House mouse');if(mouse)addActor(mouse)}
    floor(cam,t,zone);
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
      updateActors();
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
  cameraLens(renderer,scene,cast,small);
  return reflect;
}
