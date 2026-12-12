import * as T from './vendor/three.module.js'
// Depth-dependent aperture, soft highlight scatter and peripheral falloff.
export function optics(renderer){
 const ext=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{type:ext?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1),samples:2})
 const second=target.clone()
 const screen=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let u={enhanced:{value:0},future:{value:second.texture},blend:{value:0},which:{value:0},color:{value:target.texture},depth:{value:target.depthTexture},focus:{value:10},near:{value:0},far:{value:250},pixel:{value:new T.Vector2()},blur:{value:1}}
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 v;uniform sampler2D color,depth,future;uniform float blend,which,enhanced;uniform float focus,near,far,blur;uniform vec2 pixel;
 void main(){
 float z=near*far/(far-texture2D(depth,v).r*(far-near));
 float coc=blur*smoothstep(.07,.82,abs(focus/z-1.))*4.;
 vec3 c=texture2D(color,v).rgb;vec3 bloom=vec3(0.);
 float shade=0.;
 vec2 a=vec2(1.,0.);
 for(int i=0;i<12;i++){
 a=mat2(-.737,.676,-.676,-.737)*a;
 float f=(float(i)+.5)/12.;
 float zd=near*far/(far-texture2D(depth,v+pixel*a*(2.+f*9.)).r*(far-near));
 float dz=(z-zd)/z;
 shade+=smoothstep(.002,.012,dz)*(1.-smoothstep(.022,.14,dz));
 c+=texture2D(color,v+pixel*a*coc*sqrt(f)).rgb;
 bloom+=max(vec3(0.),min(vec3(8.),texture2D(color,v+pixel*a*f*17.).rgb)-1.2);
 }
 vec2 q=v-.5;
 vec3 hdr=c/13.*(1.-.043*shade)+bloom*.013;
 if(enhanced>.5&&z<far*.94){
 // View-space contact shadows and grazing reflections traced against the actual depth buffer.
 vec3 here=vec3(q*vec2(pixel.y/pixel.x,1.)*.85*z,-z);
 vec3 n=normalize(cross(dFdx(here),dFdy(here)));
 vec3 path=reflect(normalize(here),n);
 float confidence=0.,obscure=0.;
 for(int i=1;i<=16;i++){
 float t=float(i)/16.;
 vec2 p=v+pixel*vec2(-.78,.62)*t*39.;
 float occ=near*far/(far-texture2D(depth,p).r*(far-near));
 float rel=(z-occ)/z;
 obscure+=smoothstep(.004,.026,rel)*(1.-smoothstep(.045,.14,rel))*(1.-t);
 vec3 test=here+z*(.012+t*t*.41)*path;
 vec2 uv=.5+test.xy/(-test.z*.85*vec2(pixel.y/pixel.x,1.));
 float dist=near*far/(far-texture2D(depth,uv).r*(far-near));
 float hit=((-test.z)-dist)/z;
 if(hit>0.&&hit<.041&&confidence==0.&&max(abs(uv.x-.5),abs(uv.y-.5))<.481&&path.z<.26){
 confidence=.077*(1.-t)*pow(1.-abs(dot(n,normalize(here))),1.25);
 hdr+=confidence*min(vec3(3.),texture2D(color,uv).rgb);
 }}
 hdr*=1.-.032*obscure;
 }
 if(blend>0.){
 vec2 p=q*vec2(pixel.y/pixel.x,1.);float a=atan(p.y,p.x);float progress=blend*blend*(3.-2.*blend);
 float d=length(p)/(length(vec2(pixel.y/pixel.x,1.))*.5);
 // The route is refracted through the exit surface rather than faded to black.
 float contour=d;float bend=sin(progress*3.14159);
 vec2 drift=vec2(0.);float feather=.19;float glint=.087;
 vec2 tangent=vec2(-q.y,q.x);
 if(which==0.){contour=d*.85;drift=tangent*.61;feather=.36;glint=.02;}
 if(which==1.){contour=.46+.64*q.x-.29*q.y+.086*sin(6.*a+d*23.);feather=.39;drift=vec2(.06,-.26);glint=0.;}
 if(which==2.){contour=d*(.79+.18*cos(4.*a));drift=tangent*.15;feather=.083;glint=.26;}
 if(which==3.){contour=d*.87;drift=-tangent*.45;feather=.3;glint=.04;}
 if(which==4.){contour=d*.84;feather=.24;glint=0.;}
 if(which==5.){contour=d*.81;feather=.29;drift=tangent*.43;glint=.16;}
 if(which==6.){contour=.46-.75*q.y+.12*sin(q.x*29.+sin(q.y*18.)+progress*4.)*sin(19.*q.y);feather=.39;drift=vec2(0.,.17);glint=0.;}
 if(which==7.){contour=d*(.83+.1*cos(6.*a));drift=tangent*1.22;glint=.1;}
 if(which==8.){contour=d*(.82+.13*cos(6.*a+progress*8.));drift=tangent*-1.4;glint=.17;}
 if(which==9.){contour=d*.78+.13*sin(a*3.+d*12.+5.*progress);feather=.34;drift=tangent*.65;glint=0.;}
 float edge=progress*(1.+feather*2.)-feather-contour;
 float glass=exp(-17.*abs(edge))*bend;
 vec2 ray=v+q*(.18*glass-.56*(1.-progress))+drift*bend*.26;
 vec3 dest=texture2D(future,ray).rgb;
 dest.r=texture2D(future,ray+q*glass*.037).r;dest.b=texture2D(future,ray-q*glass*.033).b;
 vec2 outRay=v-q*progress*bend*.82+drift*bend*.56;
 hdr=mix(hdr,texture2D(color,outRay).rgb,bend);
 vec3 halo=mix(vec3(.29,.61,.91),vec3(.99,.56,.26),float(which==1.||which==5.||which==7.));
 hdr=mix(hdr,dest,smoothstep(-feather,feather,edge))+glint*glass*halo;
 }
 gl_FragColor=vec4(hdr*(1.-.86*dot(q,q)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})))
 const post=(scene,camera,focus,amount,next,m=0,index=0)=>{
 let w=renderer.domElement.width,h=renderer.domElement.height
 u.enhanced.value=post.ultra?1:0;u.blend.value=Math.max(0,m);u.which.value=index;u.far.value=camera.far
 if(next){second.setSize(w,h);renderer.setRenderTarget(second);renderer.render(next.scene,next.camera)}
 target.setSize(w,h);u.pixel.value.set(1/w,1/h);u.near.value=camera.near;u.focus.value=focus;u.blur.value=amount
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(screen,cam)
 }
 post.preheat=(scene,camera)=>{
 const old=renderer.getRenderTarget()
 try{
 renderer.setRenderTarget(target)
 renderer.compileAsync(scene,camera).catch(()=>{})
 }finally{renderer.setRenderTarget(old)}
 }
 return post
}
