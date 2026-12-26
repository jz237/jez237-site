import * as THREE from 'three';
import {studioEnvironment} from './materials.js?v=3';

const modes={
 studio:{sky:'#0b131e',fog:'#122030',floor:'#050911',podium:'#111d29',ring:'#8cf0d0',exposure:1.01,environment:.68,
  key:['#e2efff',2.05,3,7,5],rim:['#a0dbff',2.15,-5,4,-4],fill:['#ffe9d1',.85,5,2,-5],ambient:.75},
 showroom:{sky:'#a8b9cd',fog:'#c7d6e5',floor:'#9eabba',podium:'#7b8c9d',ring:'#deffff',exposure:1.08,environment:.91,
  key:['#fffbef',2.35,4,8,4],rim:['#e8f6ff',2,-4,3,-5],fill:['#c6ddff',1.05,-5,4,3],ambient:1.36},
 sunset:{sky:'#554666',fog:'#d68765',floor:'#683c36',podium:'#44323b',ring:'#ffbc86',exposure:1,environment:.56,
  key:['#ffba78',3.5,-4,3,-6],rim:['#ffa259',3.5,-5,1,-4],fill:['#b2caff',1.2,5,4,2],ambient:.68},
 night:{sky:'#030614',fog:'#07122c',floor:'#030613',podium:'#070d23',ring:'#529fff',exposure:.82,environment:.26,
  key:['#949fff',1.05,4,6,2],rim:['#50ccff',3.2,-4,2,-5],fill:['#ce89fa',1.45,6,2,-5],ambient:.24}
};

function contactTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [r,a] of [[0,1],[.24,.94],[.5,.53],[.77,.18],[1,0]])gradient.addColorStop(r,'rgba(0,0,0,'+a+')');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
 return new THREE.CanvasTexture(canvas);
}

// A low-resolution planar pass, faded at grazing angles and blurred into
// the satin pedestal. Render just the car, never the platform or its own image.
function planarReflection(scene,renderer,camera){
 const mirror=new THREE.PerspectiveCamera(),look=new THREE.Vector3(),projector=new THREE.Matrix4();
 const target=new THREE.WebGLRenderTarget(512,320,{depthBuffer:true,generateMipmaps:false});
 const plane=new THREE.Mesh(new THREE.CircleGeometry(3.61,128),new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{view:{value:target.texture},projector:{value:projector},strength:{value:.15}},
  vertexShader:`uniform mat4 projector; varying vec4 clip; varying vec2 disc;
    void main(){vec4 world=modelMatrix*vec4(position,1.);clip=projector*world;
    disc=position.xy;gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`uniform sampler2D view;uniform float strength;varying vec4 clip;varying vec2 disc;
   void main(){
    vec2 uv=clip.xy/clip.w*.5+.5;
    if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)discard;
    vec4 color=vec4(0.);
    for(int i=-1;i<=1;i++){
     for(int j=-2;j<=2;j++)color+=texture2D(view,uv+vec2(float(i)*.0035,float(j)*.006));
    }
    color/=15.;
    gl_FragColor=vec4(color.rgb/max(color.a,.01),color.a*strength*(1.-smoothstep(2.7,3.62,length(disc))));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 plane.rotation.x=-Math.PI/2;plane.position.y=-.0016;plane.renderOrder=-3;
 let last=0;
 function draw(time,hidden,opacity,moving,force){
  plane.visible=opacity>.001&&camera.position.y>.15;
  if(!plane.visible)return;
  plane.material.uniforms.strength.value=opacity;
  if(moving&&!force&&time-last<55)return;
  last=time;
  mirror.copy(camera,false);
  mirror.position.y=-camera.position.y+2*plane.position.y;
  camera.getWorldDirection(look).add(camera.position);look.y=2*plane.position.y-look.y;
  mirror.up.set(0,-1,0);mirror.lookAt(look);mirror.updateMatrixWorld();
  projector.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  const old=renderer.getRenderTarget(),bg=scene.background;
  const visible=hidden.filter(o=>o.visible);visible.forEach(o=>o.visible=false);
  scene.background=null;
  try{
   renderer.setRenderTarget(target);
   renderer.render(scene,mirror);
  } finally{
   renderer.setRenderTarget(old);scene.background=bg;
   visible.forEach(o=>o.visible=true);
  }
 }
 return {plane,draw};
}

export function createLighting(scene,renderer,camera){
 const deck=new THREE.Group();
 const lightEdge={value:0};
 const dome=new THREE.Mesh(new THREE.SphereGeometry(110,32,16),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,
  uniforms:{sky:{value:new THREE.Color()},horizon:{value:new THREE.Color()}},
  vertexShader:`varying float altitude; void main(){
   vec3 dir=normalize(position);altitude=dir.y;
   gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+dir*100.,1.);
  }`,
  fragmentShader:`varying float altitude;uniform vec3 sky,horizon;void main(){
   gl_FragColor=vec4(mix(horizon,sky,smoothstep(-.005,.13,altitude)),1.);
   #include <colorspace_fragment>
  }`
 }));
 dome.frustumCulled=false;dome.renderOrder=-10;deck.add(dome);
 deck.name='Exhibition platform';scene.add(deck);
 const hemi=new THREE.HemisphereLight('#e0efff','#657384',.8);
 const key=new THREE.DirectionalLight(),rim=new THREE.DirectionalLight(),fill=new THREE.DirectionalLight();
 const reveal=new THREE.DirectionalLight('#c4eeff',0);
 reveal.position.set(1,1,4);
 scene.add(hemi,key,rim,fill,reveal);
 key.castShadow=true;key.shadow.mapSize.set(1536,1536);
 Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.3,far:28});
 key.shadow.camera.updateProjectionMatrix();
 key.shadow.normalBias=.005;key.shadow.bias=-.00018;key.shadow.radius=3;
 renderer.shadowMap.autoUpdate=false;
 scene.environment=studioEnvironment(renderer);
 const platform=new THREE.Mesh(new THREE.CylinderGeometry(3.65,3.75,.13,160),new THREE.MeshStandardMaterial({metalness:.32,roughness:.52,envMapIntensity:.075}));
 platform.position.y=-.068;platform.receiveShadow=true;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({roughness:.97,metalness:0,envMapIntensity:.025}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.16;floor.receiveShadow=true;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(3.68,.011,8,192),new THREE.MeshBasicMaterial());
 ring.rotation.x=Math.PI/2;ring.position.y=-.035;
 const inner=new THREE.Mesh(new THREE.TorusGeometry(3.48,.0035,6,160),new THREE.MeshBasicMaterial({color:'#44525b'}));
 inner.rotation.x=-Math.PI/2;inner.position.y=-.001;
 const positions=[];
 for(let i=0;i<96;i++){
  const a=i/96*Math.PI*2,r=i%8===0?3.29:3.37,x=Math.cos(a),z=Math.sin(a);
  positions.push(x*r,-.001,z*r,x*3.43,-.001,z*3.43);
 }
 const marks=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(positions,3)),new THREE.LineBasicMaterial({color:'#97a3ae',transparent:true,opacity:.3}));
 const shadow=contactTexture();
 function patch(x,z,width,length){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(width,length),new THREE.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,-.0008,z);m.renderOrder=-2;deck.add(m);return m;
 }
 const ambient=patch(0,.01,3.15,6.55);
 const tires=[[-.854,-1.463],[.854,-1.463],[-.854,1.594],[.854,1.594]].map(([x,z])=>patch(x,z,.55,.82));
 const mirror=planarReflection(scene,renderer,camera);
 deck.add(platform,ring,inner,floor,marks,mirror.plane);
 let mode='studio',dirty=true;
 function apply(next){
  if(!Object.hasOwn(modes,next))return;
  mode=next;dirty=true;
  const m=modes[mode];
  dome.material.uniforms.sky.value.set(m.sky);
  dome.material.uniforms.horizon.value.set(m.fog);
  scene.fog.color.set(m.fog);scene.fog.density=.062;
  scene.environmentIntensity=m.environment;
  scene.environmentRotation.y={studio:0,showroom:.68,sunset:1.25,night:2.1}[mode];
  renderer.toneMappingExposure=m.exposure;hemi.intensity=m.ambient;
  for(const [light,[color,power,x,y,z]] of [[key,m.key],[rim,m.rim],[fill,m.fill]]){
   light.color.set(color);light.intensity=power;light.position.set(x,y,z);
  }
  platform.material.color.set(m.podium);ring.material.color.set(m.ring);floor.material.color.set(m.floor);
  for(const el of document.querySelectorAll('[data-light]'))el.setAttribute('aria-pressed',el.dataset.light===mode);
  document.body.dataset.lighting=mode;
 }
 apply('studio');
 function update({state,time,moving,changed,mechanical=false}){
  deck.visible=!state.board;
  if(state.board)return;
  const spread=state.amount, full=(!state.isolated&&!state.cabin&&state.system==='all'&&!state.ghost);
  const shading=full&&state.mode!=='systems'?1-THREE.MathUtils.smoothstep(spread,0,.36):0;
  // Translate the entire pedestal below the lowest loose tire as parts spread.
  deck.position.y=-1.36*THREE.MathUtils.smoothstep(spread,.36,1);
  lightEdge.value=(state.isolated?.045:.12*spread);
  reveal.intensity=state.isolated?1.5:spread*2.5;
  rim.intensity=modes[mode].rim[1]+spread*2.1;
  scene.environmentIntensity=modes[mode].environment+spread*.38;
  ambient.material.opacity=.78*shading;
  for(const tire of tires)tire.material.opacity=.98*shading;
  renderer.shadowMap.needsUpdate=dirty||changed||mechanical;
  const strength=mode==='showroom'?.26:mode==='night'?.30:.19;
  const reflect=shading*strength*(1-THREE.MathUtils.smoothstep(camera.position.y,5,9));
  mirror.draw(time,[deck],reflect,moving,dirty);
  dirty=false;
 }
 function prepare(mat){
  mat.fog=false;
  mat.onBeforeCompile=shader=>{
   shader.uniforms.edgePower=lightEdge;
   shader.fragmentShader='uniform float edgePower;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
    outgoingLight+=edgePower*vec3(.38,.78,1.)*(edge+.14);
    #include <opaque_fragment>
   `);
  };
 }
 return {deck,apply,update,prepare,get mode(){return mode},invalidate(){dirty=true}};
}
