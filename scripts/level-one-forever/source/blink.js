import * as T from 'three'
import {V,mesh,standard,tint,lit,dataGeo,C} from './forms.js'
import {clamp,smooth,lerp} from './world.js'
import iris from './iris.glsl'
const {sin,cos,PI,pow,sqrt,exp,abs,max,min}=Math

function lidGeometry(closed){
  const pos=[],uv=[],color=[],idx=[]
  const m=128,n=44
  for(let i=0;i<=n;i++){
    const t=i/n
    for(let j=0;j<=m;j++){
      const a=(j%m)/m*2*PI,dx=cos(a),dy=sin(a),top=dy>0
      const x=(.513+.728*t+.083*t*sin(5*a+.87))*dx
      const seam=.044*dx+.013*cos(2*a)+.009*sin(x*9.)-.013
      const squeeze=closed?.243*(1-smooth(t/.88)):.0
      const arc=dy*(.137+.09*sqrt(abs(dy)))
      const y=seam+arc*(top?1.07:.901)+dy*(.57*t-squeeze)
        +.052*t*sin(a*4+t*4.)+.024*t*sin(11.*a)
      const p=max(0.,1.-(x/.66)**2-(y/.525)**2)
      const globe=-.145+.4075*sqrt(p)
      const offset=.004*(1+sin(a*5))+.007*sin(a*6+t*.9)+.004*sin(a*14.+1.2)
      const crest=sin(t*35.+1.18*sin(5.*a)+.53*sin(a*15.+t*12.))*.61+.37*sin(t*75.+3.8*cos(a*3.+t))
      const base=.159-.146*t-.084*x*x-.16*y*y+.017*dy+.012*cos(7.*a+t*9.)
      const curve=closed?max(globe+.028,base):max(globe+.009,base)
      const lid=.038*exp(-((t-.093)**2)*112.)
      const inner=lerp(globe+.012,curve,smooth(t*9.3))
      const micro=.007*sin(a*18.+sin(5.*a)+3*t)*sin(22.*t+5*a)
      const z=max(globe+.008,inner+lid+(.024*crest+offset+micro*1.6)*smooth(t*11.)*(1.-t*.46)-.152*smooth((t-.52)*2.47))
      pos.push(x,y,z)
      uv.push(.51+x*.495,.52+y*.48)
      const f=.41+.37*crest+.196*sin(13*a+22*t)
      const oil=.874+.49*(1.-smooth(t*10.))+.25*smooth((t-.34)*2.3)
      color.push((.026+.053*f)*oil,(.061+.076*f)*oil,(.088+.082*f)*oil)
      const k=i*(m+1)+j
      if(i<n&&j<m)idx.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)
    }
  }
  const g=dataGeo(pos,null,uv,color,idx)
  const normal=g.attributes.normal
  for(let i=0;i<=n;i++){
    const a=i*(m+1)
    const k=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,a+m)).normalize()
    for(let j of [a,a+m])normal.setXYZ(j,k.x,k.y,k.z)
  }
  return g
}

function skinMaterial(tex){
  const mat=new T.MeshStandardMaterial({roughness:.355,metalness:.04,vertexColors:true,side:T.DoubleSide,
    bumpMap:tex.blubber,bumpScale:.069})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.marble={value:tex.whaleskin}
    shader.fragmentShader='uniform sampler2D marble;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvp=vBumpMapUv;
      vec3 coarse=sqrt(texture2D(bumpMap,uvp*.47+.687).rgb);
      vec3 grain=sqrt(texture2D(bumpMap,uvp*1.79+vec2(.7,1.42)).rgb);
      float pebbles=sqrt(texture2D(marble,uvp*.53).b);
      vec2 muscle=(uvp-.51)*vec2(3.68,8.44);
      float wet=1.-smoothstep(.898,1.3,length(muscle));
      float light=clamp((coarse.b+.84*grain.b+pebbles*.58)*1.95-.238,.28,1.34);
      diffuseColor.rgb*=light*mix(.79,.26,wet);
      diffuseColor.rgb+=vec3(.131,.153,.162)*smoothstep(.31,.71,grain.b+pebbles*.23)*(.27+.72*(1.-wet));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.372-.175*wet+(coarse.b-.214)*.38,.116,.52);
    `)
  }
  return mat
}

export function buildEye(w,eye){
  if(w.low){
    mesh(eye,'orb_16_10',standard('#172932',.53,.017),0,0,0,1.53,.737,.28)
    mesh(eye,'crown_22_0.081',standard('#465459'),0,.005,.111,1.2,.57,.58)
    const lens=mesh(eye,'orb_24_16',lit('#f6ba56',1.04),.041,.002,.161,.48,.46,.159)
    mesh(lens,'orb_16_12',standard('#030e16',.14,.18),.035,.01,.31,.52,.56,.6)
    mesh(lens,'orb_10',lit('#fff6ce',2.79),.115,.142,.53,.118,.101,.106)
    return (a)=>{lens.scale.y=.46*a}
  }
  const aperture={value:1},night={value:0}
  const layer=new T.ShaderMaterial({uniforms:{fjord:{value:w.tex.sound},skinGrain:{value:w.tex.blubber},irisTime:w.time,skyNight:night,aperture},
    vertexShader:`varying vec3 lensP;varying vec3 lookFrom;
      void main(){
        lensP=position;
        lookFrom=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:iris})
  const cornea=new T.SphereGeometry(1,72,46)
  cornea.scale(.66,.525,.4075)
  mesh(eye,cornea,layer,0,0,-.145)
  const skin=lidGeometry(false),closed=lidGeometry(true)
  skin.morphAttributes.position=[closed.attributes.position]
  skin.morphAttributes.normal=[closed.attributes.normal]
  const eyelid=mesh(eye,skin,skinMaterial(w.tex))
  eyelid.castShadow=false
  return (a,n)=>{
    eyelid.morphTargetInfluences[0]=1.-a
    night.value=n;aperture.value=a
  }
}
