// Diffuse daylight reaches the sides of an overhang even when the
// gallery beam is blocked. Look into the grotto from four widely spaced
// parts of the upper hemisphere. Save the first solid depth in each
// direction. The light field stays fixed to the reef as a diver moves.
import * as T from 'three';
import {v,unit} from './base.js';

export function dome(U){
 U.skyOcclusion=unit(null);
 U.skyView=unit(Array.from({length:4},()=>new T.Matrix4()));
 U.skyDir=unit([v(.626,.741,.251),v(-.223,.969,.109),v(-.781,.432,.479),v(.108,.475,-.787)].map(x=>x.normalize()));
}

export function overhangs(renderer,scene,U,depthMap,mobile){
 const size=mobile?640:1152;
 const field=depthMap(size*2);
 const camera=new T.OrthographicCamera(-5.83,5.83,5.83,-5.83,.1,15.9);
 const old=renderer.autoClear;
 renderer.autoClear=false;
 renderer.setRenderTarget(field);renderer.clear();
 const focus=v(0,-.518,0);
 for(let i=0;i<4;i++){
   camera.position.copy(focus).addScaledVector(U.skyDir.value[i],8);
   camera.lookAt(focus);camera.updateMatrixWorld(true);
   U.skyView.value[i].multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   field.viewport.set((i&1)*size,(i>>1)*size,size,size);
   renderer.setRenderTarget(field);renderer.render(scene,camera);
 }
 renderer.autoClear=old;renderer.setRenderTarget(null);
 U.skyOcclusion.value=field.depthTexture;
}

export const skylight=/*glsl*/`
uniform sampler2DShadow skyOcclusion;
uniform mat4 skyView[4];
uniform vec3 skyDir[4];
float openWater(vec4 projected,vec2 tile,float stepSize){
   vec3 q=projected.xyz*.5+.5;
   float edge=max(abs(q.x-.5),abs(q.y-.5));
   if(edge>.493)return 1.;
   vec2 uv=.5*(q.xy+tile);
   float d=q.z-.81*stepSize;
   vec2 e=vec2(.79,.394)*stepSize;
   float access=.5*(texture(skyOcclusion,vec3(uv-e,d))+texture(skyOcclusion,vec3(uv+e,d)));
   return mix(access,1.,smoothstep(.452,.493,edge));
}
vec3 siftedLight(vec3 p,vec3 n,float softness,vec3 sky){
   if(shOn<.5)return sky;
   float width=1./float(textureSize(skyOcclusion,0).x);
   vec4 at=vec4(p+n*19.*width,1.);
   vec4 openSea=vec4(openWater(skyView[0]*at,vec2(0.,0.),width),
                     openWater(skyView[1]*at,vec2(1.,0.),width),
                     openWater(skyView[2]*at,vec2(0.,1.),width),
                     openWater(skyView[3]*at,vec2(1.,1.),width));
   vec4 face=vec4(dot(n,skyDir[0]),dot(n,skyDir[1]),dot(n,skyDir[2]),dot(n,skyDir[3]));
   vec4 through=max(face,.0)+softness*(.102+.491*max(-face,.0));
   vec4 gather=vec4(.217)+through;
   float access=dot(gather,openSea)/dot(gather,vec4(1.));
   vec3 ambient=sky*(.481+.624*access);
   // Project the changing caustic field onto the illuminated side
   // of the reef. Grazing daylight wraps around translucent tips.
   vec2 r=(p.xz-skyDir[0].xz*(p.y+3.8)/skyDir[0].y)/17.+.5;
   float pulse=min(3.,texture2D(pool,r).r);
   float dapple=dot(openSea*through,vec4(.534,.192,.063,.141));
   vec3 shimmer=vec3(1.051,.918,.743)*skylightTint()*dapple;
   shimmer*=(.294+.946*pulse)*(.739+.261*day);
   // Scales show a narrow sky reflection of their own. Only a little
   // of this broad diffuse fill makes it through to the pigment.
   #ifdef SWIMMER
     shimmer*=.467;
   #endif
   return ambient+shimmer;
}
`;
