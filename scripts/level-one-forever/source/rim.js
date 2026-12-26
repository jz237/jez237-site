import * as T from 'three'
import {section} from './silhouette.js'
import {clamp,lerp} from './world.js'
import {applyPigment} from './pigment.js'

// The socket intersects a compound curve, not a plane. Solve for that curve
// along the eye's own normal and store the corresponding body coordinates.
// Both blink shapes use the same patch. Only the margin is allowed to move.
export function socket(eye,hull){
  const size=44,N=size+1,table=new Float32Array(N*N*3)
  const p=new T.Vector3(),side=Math.sign(eye.position.z)
  for(let i=0;i<=size;i++)for(let j=0;j<=size;j++){
    let z=0,x=0,theta=0
    for(let k=0;k<4;k++){
      p.set((i/size-.5)*3.,(j/size-.5)*2.2,z).applyQuaternion(eye.quaternion).add(eye.position)
      x=p.x
      const [,y,h]=section(x)
      theta=Math.acos(clamp((p.y-y)/h,-1,1))
      const rough=hull(x,theta*side)
      theta+=clamp((rough[1]-p.y)/(h*Math.sin(theta)),-.066,.066)
      z+=(hull(x,theta*side)[2]-p.z)*side
    }
    const id=(i*N+j)*3
    table[id]=z;table[id+1]=(x+17.8)*2.6/34.1
    table[id+2]=(side>0?theta/(2*Math.PI):1-theta/(2*Math.PI))*1.9
  }
  return (x,y)=>{
    const a=clamp(x/3+.5,0,.99999)*size,b=clamp(y/2.2+.5,0,.99999)*size
    const i=Math.floor(a),j=Math.floor(b),k=(i*N+j)*3
    const at=d=>lerp(lerp(table[k+d],table[k+d+N*3],a-i),
      lerp(table[k+d+3],table[k+d+N*3+3],a-i),b-j)
    return [at(0),at(1),at(2)]
  }
}

// Match the surrounding skin longitude by longitude at the edge. Warm pigment,
// oil, wet meniscus and denser creases come in gradually near the aperture.
export function mantle(w,night){
  const material=new T.MeshStandardMaterial({roughness:.31,metalness:.023,vertexColors:true,
    side:T.DoubleSide,bumpMap:w.tex.whaleskin,bumpScale:.044})
  material.customProgramCacheKey=()=>'margin'
  material.onBeforeCompile=shader=>{
    applyPigment(shader,w,night)
    shader.uniforms.ambientView={value:w.tex.sound}
    shader.vertexShader='attribute vec3 rimField; varying vec3 fieldR;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfieldR=rimField;')
    shader.fragmentShader='uniform sampler2D ambientView;varying vec3 fieldR;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        float tR=fieldR.x;
        vec2 xyR=fieldR.yz;
        float fadeR=1.-smoothstep(.38,.78,tR);
        float wetR=1.-smoothstep(.021,.226,tR);
        float lipR=exp(-abs(tR-.014)*142.);
        vec2 dcR=xyR*vec2(1.53,1.786);
        float gritR=texture2D(hidePores,dcR+.327).r;
        float wrinkR=texture2D(hidePores,dcR*3.12+.433).r;
        float rawR=textureLod(hidePores,dcR+.327,4.4).r;
        float cutR=gritR-rawR;
        float reliefR=clamp((cutR*2.+.413*(wrinkR-.23)),-.62,.42);
        float tissueR=smoothstep(.28,.56,tR);
        float channelR=sin(163.*tR+1.77*sin(xyR.y*27.+1.7*sin(xyR.x*21.))+7.*gritR);
        float scarR=exp(-abs(channelR+.86)*14.);
        float foldR=clamp(.885+.792*reliefR+.26*gritR-.128*scarR,.49,1.27);
        vec3 skinTone=mix(vec3(.038,.053,.06),vec3(.011,.036,.056),clamp(gritR*2.29,0.,1.));
        vec3 deepR=mix(skinTone,diffuseColor.rgb,.36+.64*tissueR);
        deepR*=.647+.37*smoothstep(.105,.222,tR);
        deepR=mix(deepR,vec3(.057,.024,.021),.34*lipR);
        diffuseColor.rgb=mix(diffuseColor.rgb,deepR*foldR,fadeR);
        glow*=1.-fadeR;
        float poreR=fadeR*(reliefR*.00271-.000389*scarR)*(1.-wetR*.73);
      `)
      .replace('#include <metalnessmap_fragment>',`
        roughnessFactor=mix(roughnessFactor,clamp(.324-.187*wetR+reliefR*.182+.027*scarR,.088,.56),fadeR);
        #include <metalnessmap_fragment>
      `)
      .replace('vec3 gradient=sx*dFdx(relief)',`
        relief+=poreR/.028;
        vec3 gradient=sx*dFdx(relief)`)
      .replace('totalEmissiveRadiance+=glow;',`
        totalEmissiveRadiance+=glow;
        vec3 viewR=normalize(vViewPosition);
        vec3 reflectedR=inverseTransformDirection(reflect(-viewR,normal),viewMatrix);
        vec2 coastR=vec2(.52+.339*atan(reflectedR.x,reflectedR.z),.217+.54*reflectedR.y);
        vec3 sceneR=textureLod(ambientView,coastR,3.45-2.3*wetR).rgb;
        float frR=pow(1.-max(0.,dot(viewR,normal)),3.);
        float rimR=wetR*(.019+.093*frR+.082*lipR);
        float arcR=smoothstep(.047,.33,.25*sin(13.*xyR.x+xyR.y*11.+2.49*gritR)+.31*gritR);
        rimR*=.43+.91*arcR;
        totalEmissiveRadiance+=sceneR*rimR*mix(vec3(.82,1.,1.13),vec3(.24,.52,.71),nightInk);
        float waveR=exp(-abs(tR-.015-.007*sin(28.*xyR.x+4.*gritR))*270.);
        totalEmissiveRadiance+=vec3(.147,.18,.186)*waveR*arcR*max(.0,.44+reliefR)*(1.-.33*nightInk);
      `)
  }
  return material
}
