// The picture in the back of the press camera is a view from the lens.
// Keep it cheap: the lens is open only with an eye behind the hood.
// A print is made from the exact last preview, never a later game tick.
import * as T from 'three';
import {positive} from './silverprint.js';
function frosted(){
 const m=new T.MeshBasicMaterial({color:0xffffff});
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   #ifdef USE_MAP
    vec2 pt=vMapUv;
    vec3 sampleRGB=texture2D(map,pt).rgb;
    float light=dot(sampleRGB,vec3(.258,.607,.135));
    float shade=1.-.724*dot(pt-.5,pt-.5);
    float noise=fract(sin(dot(floor(pt*720.),vec2(12.713,76.17)))*33762.1)-.5;
    vec2 crossHair=abs(pt-vec2(.5));
    float grid=1.-smoothstep(.00073,.00168,min(crossHair.x,crossHair.y));
    float border=1.-smoothstep(.001,.002,abs(length((pt-.5)*vec2(.8,1.))-.146));
    vec3 tone=vec3(1.,.982,.91)*(.027+light*.98)*shade;
    diffuseColor.rgb=vec3(.014)+tone*(1.-.31*grid-.21*border)+noise*.029;
   #endif
  `)
 };
 return m
}
export function finder(origin,small){
 const material=frosted(),w=small?624:864,h=w*1.25;
 const camera=new T.PerspectiveCamera(46,.8,.078,246);
 camera.userData.negative=true;
 const gate=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(origin);
 const pivot=origin.clone().multiply(new T.Matrix4().makeTranslation(0,-.012,.082));
 const undo=pivot.clone().invert(),r=new T.Matrix4(),q=new T.Quaternion();
 const move=new T.Matrix4(),turn=new T.Euler(0,0,0,'YXZ');
 const fixed=gate(0,.116,-.068),base=gate(0,.119,.205),sight=gate(0,.151,1.205);
 const hood=fixed.clone(),axis=gate(0,.119,1).sub(gate(0,.119,0)).normalize();
 const direction=axis.clone(),aim=new T.Vector3();
 let hinge,composing=0,px=0,py=0,previous=1;
 function swing(viewer,x=0,y=0,mag=1){
  // Frame through the upside-down image, so the picture follows
  // your hand. The bulb, the back of the camera and the eye travel
  // around the same pivot, not three loosely synchronized springs.
  if(x||y){
   r.makeRotationFromEuler(turn.set(y<0?y*.229:y*.162,-x*.596,0));
   move.multiplyMatrices(pivot,r).multiply(undo)
  }else move.identity();
  q.setFromRotationMatrix(move);
  if(!viewer)last=-1e3;
  const shifting=Math.abs(x-px)+Math.abs(y-py)+Math.abs(mag-previous);
  if(shifting>.0024)composing=3;
  px=x;py=y;previous=mag;
  if(viewer){
   viewer.position.applyMatrix4(move);
   viewer.quaternion.premultiply(q)
  }
  hinge.matrix.copy(move);hinge.matrixWorldNeedsUpdate=true;
  direction.copy(axis).applyQuaternion(q);
  hood.copy(fixed).applyMatrix4(move);
  camera.position.copy(base).applyMatrix4(move);
  camera.lookAt(aim.copy(sight).applyMatrix4(move));
  camera.updateMatrixWorld(true);
  const crop=Math.pow(mag,.572);
  if(camera.zoom!==crop){
   camera.zoom=crop;camera.updateProjectionMatrix()
  }
 }
 let last=-1e3,target=null;
 function render(renderer,scene,viewer,t,quality){
  const fast=composing>0;
  if(fast)composing--;
  if(target&&t>=last&&t-last<(fast?(small||quality<.82?.031:.014):small&&quality<.8?.147:small?.106:.071))return;
  if(!target){
   target=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace});
   material.map=target.texture;material.needsUpdate=true
  }
  const before=renderer.getRenderTarget();
  const shadow=renderer.shadowMap.needsUpdate;
  // The rest of the display is behind this lens. Skip the packed
  // meshes whose bounding volumes otherwise reach into its view.
  const cabinet=hinge.parent,shown=cabinet.visible;
  cabinet.visible=false;renderer.shadowMap.needsUpdate=false;
  try{
   renderer.setRenderTarget(target);
   renderer.render(scene,camera);last=t
  }finally{
   renderer.setRenderTarget(before);
   cabinet.visible=shown;renderer.shadowMap.needsUpdate=shadow
  }
 }
 async function expose(renderer,count){
  if(!target||last<0||renderer.getContext().isContextLost())return '';
  return positive(renderer,target,count)
 }
 const behind=viewer=>viewer.position.distanceToSquared(hood)<.71*.71&&
   viewer.getWorldDirection(aim).dot(direction)>.725&&
   aim.copy(viewer.position).sub(hood).dot(direction)<-.04;
 return {material,behind,fit(mesh){hinge=mesh;swing()},swing,render,expose,ready:()=>last>0,reset:()=>{last=-1e3}}
}
