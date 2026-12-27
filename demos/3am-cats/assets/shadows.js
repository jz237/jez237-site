import * as T from './three.module.min.js';
import {sin,cos,vec} from './shapes.js';

// The room already contains baked shadows. Only animate what can move.
// Render the actual posed surfaces, omitting the individual guard hairs.
function silhouettes(cast,fields){
  const scene=new T.Scene(),actors=[];
  const plain=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
  for(const {root,tail} of Object.values(cast)){
    const group=new T.Group();scene.add(group);
    const parts=[];
    root.traverse(o=>{
      if(!o.isMesh)return;
      const skin=o.geometry.userData.surface;
      if(!skin&&o.parent!==tail&&o.parent.name!=='Pinna')return;
      let geo=o.geometry,material=plain;
      if(skin){
        // Share the live light projections with the hair shader. The
        // depth proxy only consumes vertex uniforms, never its own map.
        Object.assign(o.material.uniforms,fields);
        const src=geo;
        geo=new T.BufferGeometry();
        for(const k of ['position','normal','fibre','shaft','skyFactor','color'])geo.setAttribute(k,src.attributes[k]);
        geo.setIndex(src.index);geo.setDrawRange(0,skin);
        material=new T.ShaderMaterial({
          vertexColors:true,side:T.DoubleSide,colorWrite:false,
          uniforms:o.material.uniforms,defines:o.material.defines,vertexShader:o.material.vertexShader,
          fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
        });
      }
      const proxy=new T.Mesh(geo,material);group.add(proxy);
      proxy.matrixAutoUpdate=false;proxy.frustumCulled=false;
      parts.push([proxy,o]);
    });
    actors.push({group,root,parts});
  }
  function prepare(zone){
    let count=0;
    for(const {group,root,parts} of actors){
      const {x,z}=root.position;
      group.visible=root.visible&&zone===(x< -3.8?-1:z>0?1:0);
      if(!group.visible)continue;
      count++;
      root.updateWorldMatrix(true,true);
      for(const [copy,original] of parts){
        copy.visible=original.visible;
        copy.matrix.copy(original.matrixWorld);copy.matrixWorldNeedsUpdate=true;
      }
    }
    return count;
  }
  return {scene,prepare};
}

export function shadeFields(){
  // WebGL validates shadow samplers even on frames without a caster.
  const neutral=new T.DepthTexture(1,1,T.UnsignedIntType);
  neutral.compareFunction=T.LessEqualCompare;neutral.needsUpdate=true;
  return {
    fireProj:{value:new T.Matrix4()},moonProj:{value:new T.Matrix4()},
    fireDepth:{value:neutral},moonDepth:{value:neutral},
    shadowRoom:{value:3},texels:{value:new T.Vector2()},
    coalPos:{value:vec(3.04,.535,-2.55)}
  };
}
export function shadows(renderer,cast,fields,small){
  const {scene,prepare}=silhouettes(cast,fields);
  function pass(camera,n,matrix,map){
    const depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);
    depthTexture.compareFunction=T.LessEqualCompare;
    depthTexture.magFilter=depthTexture.minFilter=T.LinearFilter;
    const target=new T.WebGLRenderTarget(n,n,{depthTexture});
    const fallback=map.value;
    renderer.domElement.addEventListener('webglcontextrestored',()=>map.value=fallback);
    function expose(aim){
      camera.lookAt(aim);camera.updateMatrixWorld();
      matrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      renderer.setRenderTarget(target);renderer.render(scene,camera);map.value=depthTexture;
    }
    return {camera,expose};
  }
  const sunSize=small?640:1024,fireSize=small?640:1024;
  fields.texels.value.set(1/sunSize,1/fireSize);
  const daylight=pass(new T.OrthographicCamera(-4.46,4.46,4.46,-4.46,.04,19),sunSize,fields.moonProj,fields.moonDepth);
  const fire=pass(new T.PerspectiveCamera(112,1,.122,10),fireSize,fields.fireProj,fields.fireDepth);
  const aim=vec();
  return (eye,t)=>{
    const zone=eye.x< -3.8?-1:eye.z>0?1:0;
    const count=prepare(zone);
    fields.shadowRoom.value=count?zone:3;
    const flame=fields.coalPos.value;
    flame.set(3.04,.533+.023*sin(4.27*t)+.014*cos(9.17*t),-2.55+.035*sin(3.11*t)+.016*cos(5.87*t));
    if(!count)return;
    const before=renderer.getRenderTarget();
    if(zone===0){
      fire.camera.position.copy(flame);
      fire.expose(aim.set(-.29,.04,-2.55));
      daylight.camera.position.set(.85,6.7,-8.84);
      aim.set(0,0,-2.8);
    }else if(zone>0){
      daylight.camera.position.set(6.45,6.8,3.46);
      aim.set(0,0,2.8);
    }else{
      daylight.camera.position.set(-12.4,6.7,-3.44);
      aim.set(-6,0,-2.8);
    }
    daylight.expose(aim);renderer.setRenderTarget(before);
  };
}

// Hardware-filtered depth comparisons, with a wider penumbra away from
// the flame. The receiver is the *deformed* point on a floor or cushion.
export const shadowsGLSL=`
uniform highp sampler2DShadow moonDepth,fireDepth;
uniform mat4 moonProj,fireProj;
uniform vec2 texels;
uniform vec3 coalPos;
uniform float shadowRoom,embers,exposure;
float blocked(highp sampler2DShadow depthMap,vec4 clip,float width,float bias){
  if(clip.w<=.0)return 0.;
  vec3 p=.5+.5*clip.xyz/clip.w;
  if(min(p.x,p.y)<.003||max(p.x,p.y)>.997||p.z<=0.||p.z>=1.)return 0.;
  p.z-=bias;
  vec2 a=vec2(.873,.386)*width,b=vec2(-a.y,a.x);
  float show=texture(depthMap,p)*2.;
  show+=texture(depthMap,p+vec3(a,0.))+texture(depthMap,p-vec3(a,0.));
  show+=texture(depthMap,p+vec3(b,0.))+texture(depthMap,p-vec3(b,0.));
  return 1.-show/6.;
}
vec3 lamplight(vec3 base,vec3 pigment,vec3 p,vec3 N){
  float zone=p.x< -3.8?-1.:p.z>0.?1.:0.;
  bool live=abs(zone-shadowRoom)<.1;
  if(live&&p.y<1.7){
    float shade=blocked(moonDepth,moonProj*vec4(p,1.),1.74*texels.x,.00019);
    base*=1.-shade*vec3(.224,.259,.317);
  }
  if(zone==0.&&p.x<3.195){
    vec3 d=coalPos-p;
    float d2=dot(d,d);
    float heat=(.32+.68*max(0.,dot(N,normalize(d))))*3.96/(2.08+d2);
    float shade=0.;
    if(live&&p.y<1.84&&p.x<2.95&&d2<46.){
      shade=blocked(fireDepth,fireProj*vec4(p,1.),texels.y*(1.63+.396*sqrt(d2)),.0006/max(.07,d2));
    }
    base*=1.-min(.26,heat*.352)*shade*vec3(1.,.68,.51);
    base+=(.039+pigment)*vec3(.523,.178,.052)*heat*(embers*(1.-shade)-.55);
  }
  return base;
}`;
