import * as T from 'three'
import {V,mesh,standard,tint,lit,dataGeo,C} from './forms.js'
import {clamp,smooth,lerp} from './world.js'
import {mantle,socket} from './rim.js'
import iris from './iris.glsl'
const {sin,cos,PI,pow,sqrt,exp,abs,max,min}=Math

function lidGeometry(closed,fit,m,n){
  const pos=[],uv=[],color=[],idx=[]
  const rim=[]
  for(let i=0;i<=n;i++){
    const t=.24*(i/n)+.76*(i/n)**1.68
    for(let j=0;j<=m;j++){
      const a=(j%m)/m*2*PI,dx=cos(a),dy=sin(a),top=dy>0
      const x=(.513+.807*t+.059*t*sin(5*a+.87))*dx
      const seam=.044*dx+.013*cos(2*a)+.009*sin(x*9.)-.013
      const squeeze=closed?(top?.256:.215)*(1.-smooth(t/.63)):.0
      const arc=dy*(.137+.09*sqrt(abs(dy)))
      const y=seam+arc*(top?1.07:.901)+dy*(.57*t-squeeze)
        +.041*t*sin(a*4+t*4.)+.018*t*sin(11.*a)
      const p=max(0.,1.-(x/.66)**2-(y/.525)**2)
      const globe=-.145+.4075*sqrt(p)
      const offset=.004*(1+sin(a*5))+.007*sin(a*6+t*.9)+.004*sin(a*14.+1.2)
      const crest=sin(t*35.+1.18*sin(5.*a)+.53*sin(a*15.+t*12.))*.61+.37*sin(t*75.+3.8*cos(a*3.+t))
      const base=.159-.146*t-.084*x*x-.16*y*y+.017*dy+.012*cos(7.*a+t*9.)
      const curve=closed?max(globe+.028,base):max(globe+.009,base)
      const lid=.038*exp(-((t-.093)**2)*112.)
      const inner=lerp(globe+.012,curve,smooth(t*9.3))
      const micro=.007*sin(a*18.+sin(5.*a)+3*t)*sin(22.*t+5*a)
      const [floor,u,v]=fit(x,y)
      const roll=.014*exp(-((t-.019)**2)*3102.)-.007*exp(-((t-.047)**2)*2327.)
      const skinZ=inner+lid+roll+(.017*crest+offset+.92*micro)*smooth(t*11.)*(1.-t*.46)
      const c=lerp(skinZ,floor+.013-.035*smooth((t-.781)/.216),smooth((t-.36)/.44))
      const z=p>0?max(globe+.003,c):c
      pos.push(x,y,z)
      uv.push(u,v)
      const tone=lerp(.733+.16*crest+.098*sin(13*a+22*t),.89,smooth(t/.705))
      color.push(tone*.93,tone,tone)
      rim.push(t,x,y)
      const k=i*(m+1)+j
      if(i<n&&j<m)idx.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)
    }
  }
  const g=dataGeo(pos,null,uv,color,idx)
  g.setAttribute('rimField',new T.Float32BufferAttribute(rim,3))
  const normal=g.attributes.normal
  for(let i=0;i<=n;i++){
    const a=i*(m+1)
    const k=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,a+m)).normalize()
    for(let j of [a,a+m])normal.setXYZ(j,k.x,k.y,k.z)
  }
  return g
}

export function buildEye(w,eye,hull){
  if(w.low){
    mesh(eye,'orb_16_10',standard('#172932',.53,.017),0,0,0,1.53,.737,.28)
    mesh(eye,'crown_22_0.081',standard('#465459'),0,.005,.111,1.2,.57,.58)
    const lens=mesh(eye,'orb_24_16',lit('#f6ba56',1.04),.041,.002,.161,.48,.46,.159)
    mesh(lens,'orb_16_12',standard('#030e16',.14,.18),.035,.01,.31,.52,.56,.6)
    mesh(lens,'orb_10',lit('#fff6ce',2.79),.115,.142,.53,.118,.101,.106)
    return (a)=>{lens.scale.y=.46*a}
  }
  const aperture={value:1},night={value:0}
  const layer=new T.ShaderMaterial({uniforms:{fjord:{value:w.tex.sound},skinGrain:{value:w.tex.blubber},stroma:{value:w.tex.hazel},irisRoots:{value:w.tex.lacuna},tissuePores:{value:w.tex.outer},irisTime:w.time,skyNight:night,aperture},
    vertexShader:`varying vec3 lensP;varying vec3 lookFrom;
      void main(){
        lensP=position;
        lookFrom=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:iris})
  // The eye occupies a few dozen pixels in the wide shot and most of a
  // 4K display through the lens. Fit the open and closed lids to the hull
  // at both densities. They use one morph weight throughout a blink.
  const glass=(x,y)=>new T.SphereGeometry(1,x,y).scale(.66,.525,.4075)
  const cornea=mesh(eye,glass(124,84),layer,0,0,-.145)
  w.detail.add(cornea,glass(40,28))
  w.lookout.register(0,layer)
  if(eye.position.z>0)w.lookout.cornea=cornea
  const fit=socket(eye,hull)
  function lids(x,y){
    const skin=lidGeometry(false,fit,x,y),closed=lidGeometry(true,fit,x,y)
    skin.morphAttributes.position=[closed.attributes.position]
    skin.morphAttributes.normal=[closed.attributes.normal]
    return skin
  }
  const eyelid=mesh(eye,lids(182,66),mantle(w,night))
  w.detail.add(eyelid,lids(64,26))
  eyelid.castShadow=false
  return (a,n)=>{
    eyelid.morphTargetInfluences[0]=1.-a
    night.value=n;aperture.value=a
  }
}
