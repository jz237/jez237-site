// The room-wide sun map resolves the rock and reef but only a few
// samples across a watchman's jaw. Use its actual skinning and fin
// programs here as well. In the light's view the shadow of a moving
// fin is a partly transparent sheet, much fainter than the trunk.
import * as T from 'three';
import {unit,smooth} from './base.js';

const cast=/*glsl*/`
 uniform float membrane;
 varying vec4 tag;
 void main(){
   float ray=tag.x==8.?17.:13.;
   float density=.213+.104*cos(6.2831853*tag.y*ray);
   float thickness=1.-smoothstep(.07,1.,tag.z);
   float leaf=(density+.228*thickness)*membrane;
   float solid=1.-membrane;
   gl_FragColor=vec4(solid,solid*gl_FragCoord.z,leaf,leaf*gl_FragCoord.z);
 }
`;
export function sandLight(w){
 const f=w.life.goby,U=w.U;
 const size=w.mobile?256:512;
 const port=new T.OrthographicCamera(-.157,.157,.157,-.157,.02,.50);
 const map=new T.WebGLRenderTarget(size,size,{depthBuffer:false,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
 const shade=new T.Scene();
 shade.matrixAutoUpdate=false;
 for(const [i,part] of [f.body,f.fins].entries()){
   const material=new T.ShaderMaterial({
     vertexShader:part.material.vertexShader,fragmentShader:cast,
     uniforms:{...f.uniforms,membrane:unit(i)},
     side:T.DoubleSide,forceSinglePass:true,
     depthTest:false,depthWrite:false,blending:T.CustomBlending,
     blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor
   });
   const surface=new T.Mesh(part.geometry,material);
   surface.frustumCulled=false;
   shade.add(surface);
 }
 U.sandImage.value=map.texture;
 function update(first=false){
   U.sandStrength.value=1.-smooth(1.36,2.349,w.camera.position.distanceTo(f.p));
   if(!first&&U.sandStrength.value<=0)return;
   port.position.copy(f.p).addScaledVector(U.sun.value,.26);
   port.lookAt(f.p);port.updateMatrixWorld();
   U.sandSun.value.multiplyMatrices(port.projectionMatrix,port.matrixWorldInverse);
   f.root.updateWorldMatrix(true,false);
   shade.matrix.copy(f.root.matrixWorld);
   shade.matrixWorldNeedsUpdate=true;
   w.renderer.setRenderTarget(map);
   w.renderer.render(shade,port);
 }
 return {update,map};
}

// Each pair stores coverage and coverage times depth. Max blending
// records the underside even when a second surface is drawn first.
// Divide *after* filtering to avoid pulling empty texels into the depth.
export const receiver=/*glsl*/`
 uniform mat4 sandSun;
 uniform sampler2D sandImage;
 uniform float sandStrength;
 uniform vec4 watchman[5];
 vec2 shelterBelow(vec3 p){
   vec3 d=p-watchman[2].xyz;
   if(dot(d,d)>.064)return vec2(1.);
   float cover=0.;
   for(int j=0;j<4;j++){
     vec4 a=watchman[j],b=watchman[j+1];
     vec3 axis=b.xyz-a.xyz;
     float t=sat(dot(axis,p-a.xyz)/max(.000001,dot(axis,axis)));
     vec4 point=mix(a,b,t);
     vec3 delta=p-point.xyz;
     float height=max(0.,-delta.y),radius=max(.00001,point.w);
     float penumbra=1.23*radius+.876*height;
     float loss=radius/(radius+.686*height);
     float dim=exp(-dot(delta.xz,delta.xz)/(penumbra*penumbra));
     cover=max(cover,dim*loss);
   }
   float bounce=1.-.914*cover;
   if(sandStrength<=.0)return vec2(1.,bounce);
   vec3 tc=(sandSun*vec4(p,1.)).xyz*.5+.5;
   vec2 edge=abs(tc.xy-.5);
   if(max(edge.x,edge.y)>.496||tc.z<.17||tc.z>1.)return vec2(1.,bounce);
   vec4 average=textureLod(sandImage,tc.xy,3.61);
   float height=.48*(tc.z-average.g/max(average.r,.00001));
   float finGap=.48*(tc.z-average.a/max(average.b,.00001));
   float res=float(textureSize(sandImage,0).x)/.314;
   float spread=clamp(.159*height,.00068,.016);
   float level=clamp(log2(spread*res),.0,4.81);
   float radius=clamp(.131*finGap,.0011,.016);
   vec4 core=textureLod(sandImage,tc.xy,level);
   vec4 fan=textureLod(sandImage,tc.xy,clamp(log2(radius*res),.0,4.81));
   float solid=core.r*smoothstep(-.187,-.009,height);
   float web=fan.b*smoothstep(-.064,-.003,finGap);
   solid*=1.-smoothstep(.09,.19,height);
   web*=1.-smoothstep(.09,.19,finGap);
   float block=1.-(1.-.985*solid)*(1.-web);
   return vec2(1.-sandStrength*block,bounce);
 }
`;
