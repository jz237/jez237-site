import * as T from 'three'
import capillary from './capillary.glsl'

// Measure a mineral surface in the rock's own coordinates. Derivatives
// of a lit screen pixel would give four neighbours the same slope. The
// filter below instead follows the relief through each texture mip.
const survey=`
 uniform sampler2D tile;
 varying vec2 at;
 float elevation(vec2 p,float stepLevel){
   vec3 c=textureLod(tile,p,stepLevel).rgb;
   return sqrt(max(0.,dot(c,vec3(.251,.652,.097))));
 }
 vec2 slope(float scale,float level){
   vec2 e=scale/vec2(textureSize(tile,0));
   return vec2(elevation(at+vec2(e.x,0.),level)-elevation(at-vec2(e.x,0.),level),
               elevation(at+vec2(0.,e.y),level)-elevation(at-vec2(0.,e.y),level));
 }
 void main(){
   vec3 sampleRGB=sqrt(texture2D(tile,at).rgb);
   float grey=dot(sampleRGB,vec3(.248,.654,.098));
   // Long scratches have rounded shoulders. Keep their relief when the
   // bright grains inside them have receded below a pixel.
   vec2 delta=slope(.93,0.)*.86+slope(3.3,1.54)*1.16+slope(9.,3.)*.78;
   delta*=inversesqrt(.84+dot(delta,delta)*1.26);
   float pocket=clamp(elevation(at,4.)-grey,-.28,.25);
   gl_FragColor=vec4(delta*.5+.5,grey,.5+1.71*pocket);
 }
`
export function surveyRock(r,tex,small){
  const prior=r.getRenderTarget(),sheet=new T.PlaneGeometry(2,2)
  const mat=new T.ShaderMaterial({
    uniforms:{tile:{value:null}},depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 at; void main(){at=uv;gl_Position=vec4(position,1.);}',
    fragmentShader:survey
  })
  const scene=new T.Scene(),ortho=new T.OrthographicCamera()
  scene.add(new T.Mesh(sheet,mat))
  for(const sample of ['granite','ashlar']){
    const src=tex[sample]
    const target=new T.WebGLRenderTarget(src.image.width,src.image.height,{
      minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
      depthBuffer:false,stencilBuffer:false,generateMipmaps:true,
      wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping,anisotropy:2
    })
    mat.uniforms.tile.value=src
    r.setRenderTarget(target)
    r.render(scene,ortho)
    tex[sample+'Relief']=target.texture
    target.texture.name=sample+' relief'
  }
  const side=small?640:1024
  const waves=new T.WebGLRenderTarget(side,side,{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
    depthBuffer:false,stencilBuffer:false,generateMipmaps:true,
    wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping
  })
  mat.fragmentShader=capillary
  mat.needsUpdate=true
  r.setRenderTarget(waves)
  r.render(scene,ortho)
  tex.swell=waves.texture
  tex.swell.name='Wave slopes'
  r.setRenderTarget(prior)
  sheet.dispose();mat.dispose()
}
