import * as T from 'three';
// The opposing wall lookup carries the static view. Render only the passing
// silhouettes once, for the row the eye is turned toward, not once per pane.
export function mirrors(small){
 const eye=new T.PerspectiveCamera(),look=new T.Vector3(),lastPos=new T.Vector3();
 const vp=new T.Matrix4(),clear=new T.Color();
 const live=new T.WebGLRenderTarget(small?320:544,small?240:340,{colorSpace:T.SRGBColorSpace});
 const side={value:0};let last=-100,then=0,prev=0;
 function bind(s){
  s.uniforms.lookingGlass={value:live.texture};
  s.uniforms.imageOf={value:vp};
  s.uniforms.face=side;
 }
 function include(...roots){
  for(const root of roots)root.traverse(o=>{
   if(o.isLight||o.isMesh&&!o.material?.transparent)o.layers.enable(4);
   if(o.isLight)o.layers.enable(7)
  })
 }
 function render(renderer,scene,cam,t,quality){
  cam.getWorldDirection(look);
  const sign=Math.sign(look.x),tilt=Math.abs(look.x);
  // The same buffer serves the other face, only when sitting inside.
  const {x,z}=cam.position;
  const booth=x>11.112&&x<13.18&&z>-11.54&&z<-5.514;
  const face=booth?2:sign;
  if((small&&quality<.8)||(booth?(look.x>.673||look.y<-.79):
     tilt<.28||Math.abs(x)<2.4||x*sign<0||cam.rotation.x<-.55)){
   side.value=0;return
  }
  const moved=cam.position.distanceToSquared(lastPos)>.019||Math.abs(cam.rotation.y-then)>.023;
  if(side.value===face&&prev===cam.fov&&t-last<(moved?(small?.09:.059):(small?.158:.092)))return;
  then=cam.rotation.y;last=t;side.value=face;prev=cam.fov;lastPos.copy(cam.position);
  eye.copy(cam);eye.layers.set(booth?7:4);
  eye.position.x=(booth?22.224:22.23*sign)-cam.position.x;
  eye.rotation.set(cam.rotation.x,-cam.rotation.y,-cam.rotation.z,'YXZ');
  eye.fov=Math.min(105,cam.fov+14);eye.updateProjectionMatrix();
  eye.updateMatrixWorld();vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  const back=scene.background,alpha=renderer.getClearAlpha();
  renderer.getClearColor(clear);scene.background=null;
  renderer.setRenderTarget(live);renderer.setClearColor(0,0);
  renderer.render(scene,eye);renderer.setClearColor(clear,alpha);scene.background=back;
 }
 return {target:live,reset(){last=-100;side.value=0},bind,render,include}
}

export const glazing=`
 uniform sampler2D lookingGlass;
 uniform mat4 imageOf;
 uniform float face;
`;
export const motion=`
 if(face<1.5&&face*windowAt.x>0.){
  vec4 ref=imageOf*vec4(windowAt,1.);
  vec2 xy=ref.xy/max(ref.w,.01)*.5+.5;
  xy.x+=ripple*.39;
  float edge=min(min(xy.x,xy.y),min(1.-xy.x,1.-xy.y));
  vec4 moving=texture2D(lookingGlass,xy);
  float seen=smoothstep(.01,.07,edge)*step(.01,ref.w)*smoothstep(.27,.53,dotN);
  // A car obscures part of the street image. Adding opacity here
  // would double-count its light and paint the sides onto the stock.
  glint=mix(glint,moving.rgb,seen*moving.a*.886);
 }
`;
