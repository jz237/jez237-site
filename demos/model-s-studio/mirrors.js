import * as THREE from 'three';

// The rear glass is part of the same surface as the windshield surround.
// Copy just the flat rear-facing triangles, leaving its bezel and mount intact.
function centerGlass(rig){
 const source=rig.surfaces.get(203)[0];
 source.updateWorldMatrix(true,false);
 const g=source.geometry,p=g.attributes.position,triangle=new THREE.Triangle();
 const mid=new THREE.Vector3(),normal=new THREE.Vector3(),points=[];
 for(let i=0;i<(g.index?.count??p.count);i+=3){
  const corners=[triangle.a,triangle.b,triangle.c];
  for(const [j,v] of corners.entries())v.fromBufferAttribute(p,g.index?g.index.getX(i+j):i+j).applyMatrix4(source.matrixWorld);
  triangle.getMidpoint(mid);
  if(mid.y<1.185||Math.abs(mid.x)>.18||mid.z<.32||mid.z>.349||triangle.getNormal(normal).z>-.89)continue;
  for(const v of corners)points.push(v.x,v.y,v.z-.0005);
 }
 const glass=new THREE.BufferGeometry();
 glass.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 glass.computeVertexNormals();
 return new THREE.Mesh(glass);
}

// Capture the parked scene into three small textures. The eye vector changes
// with the viewer, so the reflected view shifts without three extra renders
// on every frame. Only recapture after the light or vehicle pose changes.
export function installMirrors(renderer,scene,rig){
 const center=centerGlass(rig);
 scene.add(center);
 const mirrors=[center,rig.surfaces.get(221)[0],rig.surfaces.get(222)[0]];
 const captures=mirrors.map((mirror,i)=>{
  const side=[0,1,-1][i],width=i?336:528,height=222;
  const target=new THREE.WebGLRenderTarget(width,height);
  const lens=new THREE.PerspectiveCamera(i?54:33,width/height,.055,290);
  lens.position.set(side*1.057,i?1.063:1.26,i?.418:.326);
  lens.lookAt(side*1.56,i?.91:1.04,-2.44);
  lens.updateMatrixWorld();
  const projection=new THREE.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse);
  const material=new THREE.ShaderMaterial({
   uniforms:{image:{value:target.texture},projection:{value:projection},
    // The artist's interior glass is parallel to the dash. Aim it at the driver.
    surface:{value:new THREE.Vector3(...[[.331,-.132,-.935],[-.302,.021,-.953],[.42,.009,-.908]][i]).normalize()}},
   vertexShader:`
    varying vec3 point,face;
    uniform vec3 surface;
    void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     point=p.xyz;
     face=normalize(mat3(modelMatrix)*surface);
     gl_Position=projectionMatrix*viewMatrix*p;
    }`,
   fragmentShader:`
    varying vec3 point,face;
    uniform sampler2D image;
    uniform mat4 projection;
    void main(){
     vec3 direction=reflect(normalize(point-cameraPosition),normalize(face));
     vec4 q=projection*vec4(direction,0.);
     vec2 uv=q.xy/max(.001,q.w)*.5+.5;
     float border=max(abs(uv.x-.5),abs(uv.y-.5));
     float fade=1.-smoothstep(.4,.5,border);
     vec3 silver=texture2D(image,uv).rgb*vec3(.59,.69,.74);
     gl_FragColor=vec4(mix(vec3(.026,.042,.055),silver+.009,fade),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  if(i===0)mirror.material.dispose();
  mirror.material=material;
  return {target,lens};
 });
 const keys=['hatch','leftRear','rightRear','driverDoor','passengerDoor','mirrors','driverSeat','passengerSeat'];
 let last='',lastNight;
 return (night,targets)=>{
  const moving=keys.some(key=>rig.actual[key]!==Number(targets[key]));
  if(moving&&lastNight===night)return;
  const signature=[night,...keys.map(key=>rig.actual[key])].join();
  if(last===signature)return;
  last=signature;lastNight=night;
  const screen=renderer.getRenderTarget();
  for(const mirror of mirrors)mirror.visible=false;
  try{
   for(const {target,lens} of captures){
    renderer.setRenderTarget(target);
    renderer.render(scene,lens);
   }
  }finally{
   renderer.setRenderTarget(screen);
   for(const mirror of mirrors)mirror.visible=true;
  }
 };
}
