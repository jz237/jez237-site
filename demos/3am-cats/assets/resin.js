import * as T from './three.module.min.js';

// One low-resolution, obliquely clipped camera follows the player's eye.
// The varnish and spilled water share the reflected house. Neither
// surface ever renders into its own texture. Keep preview scenes separate.
const planes=new WeakMap();
export function waxFields(scene){
  if(scene&&planes.has(scene))return planes.get(scene);
  const fields={across:{value:new T.Matrix4()},wax:{value:null},polish:{value:0}};
  if(scene)planes.set(scene,fields);
  return fields;
}
export const waxGLSL=`
#if defined(roomReflection) && (defined(floorOak) || defined(encaustic))
  uniform sampler2D wax;
  uniform mat4 across;
  uniform float polish;
  vec3 liveFloor(vec3 original,vec3 p,vec3 n,float rough,float grazing){
    vec4 a=across*vec4(p.x,.0,p.z,1.);
    vec2 q=.5*(a.xy/max(.001,a.w)+1.);
    vec2 rim=smoothstep(vec2(.0),vec2(.041),.5-abs(q-.5));
    float visible=polish*rim.x*rim.y*step(.001,a.w);
    vec2 shift=vec2(.016,-.011)*n.xz;
    float lod=.675+rough*rough*14.47-.56*grazing;
    float r=exp2(lod)*.0023;
    // A rubbed strip in the polish stretches light vertically at low angles.
    vec3 f=textureLod(wax,q+shift,clamp(lod,.1,4.)).rgb;
    f+=.52*textureLod(wax,q+shift+vec2(.12*r,r),max(.0,lod-.3)).rgb;
    f+=.52*textureLod(wax,q+shift-vec2(.12*r,r),max(.0,lod-.3)).rgb;
    return mix(original,f/2.04,visible);
  }
#endif
`;
export function floorCamera(renderer,source,rooms,actors,house,small){
  const cam=new T.PerspectiveCamera(),eye=new T.Vector3(),up=new T.Vector3(),gaze=new T.Vector3();
  const coat=house.finish;
  const map=new T.WebGLRenderTarget(small?286:488,small?204:320,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4();
  const horizon=new T.Vector3(0,1,0);
  const hidden=[];
  for(const room of rooms.values())for(const obj of room.children){
    const d=obj.material.defines;
    if(d?.floorOak||d?.encaustic)hidden.push(obj);
  }
  const previous=new T.Vector3(),heading=new T.Vector3();
  let last=-1,area=null,field=0;
  renderer.domElement.addEventListener('webglcontextrestored',()=>{last=-1;area=null});
  return (camera,t,zone)=>{
    const m=camera.matrixWorld.elements;
    eye.set(m[12],m[13],m[14]);up.set(m[4],m[5],m[6]);gaze.set(-m[8],-m[9],-m[10]);
    const aperture=camera.projectionMatrix.elements[5];
    if(eye.y<.043||gaze.y>1/aperture+.016){coat.polish.value=0;area=null;return}
    const refresh=area!==zone||last<0||t<last||t-last>=(small?.089:.054)
       ||previous.distanceToSquared(eye)>.007||heading.dot(gaze)<.995||Math.abs(aperture-field)>.034;
    if(refresh){
      previous.copy(eye);heading.copy(gaze);field=aperture;
      cam.position.copy(eye).reflect(horizon);cam.up.copy(up).reflect(horizon);
      cam.lookAt(gaze.reflect(horizon).add(cam.position));
      cam.near=camera.near;cam.far=camera.far;
      cam.updateMatrixWorld(true);
      cam.projectionMatrix.copy(camera.projectionMatrix);
      // Replace the virtual near plane with the physical floor. Nothing
      // below the boards or behind the camera appears in the reflected view.
      plane.set(horizon,-.0006).applyMatrix4(cam.matrixWorldInverse);
      clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
      corner.set(Math.sign(clip.x)||1,Math.sign(clip.y)||1,1,1).applyMatrix4(camera.projectionMatrixInverse);
      const scale=clip.dot(corner);
      if(scale<=.0004){coat.polish.value=0;area=null;return}
      clip.multiplyScalar(2/scale);
      const P=cam.projectionMatrix.elements;
      P[2]=clip.x;P[6]=clip.y;P[10]=1+clip.z;P[14]=clip.w;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      coat.across.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      for(const [key,r]of rooms)r.visible=key===zone;
      actors();
      const prior=renderer.getRenderTarget();
      coat.wax.value=null;coat.polish.value=0;
      for(const o of hidden)o.visible=false;
      try{
        renderer.setRenderTarget(map);renderer.render(source,cam);
      }finally{
        for(const o of hidden)o.visible=true;
        renderer.setRenderTarget(prior);
      }
      coat.wax.value=map.texture;last=t;area=zone;
    }
    coat.polish.value=.931;
  };
}
