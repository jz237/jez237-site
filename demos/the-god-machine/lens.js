import * as T from './vendor/three.module.js'
// Depth-dependent aperture, soft highlight scatter and peripheral falloff.
export function optics(renderer){
 const ext=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{type:ext?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1),samples:2})
 const screen=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let u={color:{value:target.texture},depth:{value:target.depthTexture},focus:{value:10},near:{value:0},far:{value:250},pixel:{value:new T.Vector2()},blur:{value:1}}
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 v;uniform sampler2D color,depth;uniform float focus,near,far,blur;uniform vec2 pixel;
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
 gl_FragColor=vec4((c/13.*(1.-.043*shade)+bloom*.013)*(1.-.86*dot(q,q)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})))
 return (scene,camera,focus,amount)=>{
 let w=renderer.domElement.width,h=renderer.domElement.height
 target.setSize(w,h);u.pixel.value.set(1/w,1/h);u.near.value=camera.near;u.focus.value=focus;u.blur.value=amount
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(screen,cam)
 }
}
