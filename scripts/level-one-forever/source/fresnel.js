import * as T from 'three'
import {mesh,lathe} from './forms.js'
import prisms from './prisms.glsl'

function dioptres(sides,small=false){
  // Turn the lens from a meridian through the lamp. Increasing wedge angles
  // direct the higher bands down toward the same burner as the lower ones.
  const half=[[.511,0],[.51,.012],[.509,.023],[.506,.032],[.502,.036],[.491,.038]]
  for(let j=0;j<9;j++){
    const y=.038+.043*j
    const radius=.498-.026*(j/9)**2
    const sine=Math.sin(Math.atan2(y+.021,.473))
    const slope=sine/(Math.sqrt(1.518**2-sine**2)-1)
    const r=distance=>radius-slope*distance-1.28*distance*distance
    half.push([radius-.002,y+.001],[radius,y+.002])
    if(!small)for(let i=1;i<=4;i++)half.push([r(.008*i),y+.002+.008*i])
    half.push([r(.038),y+.04],[r(.039)-.001,y+.041],[r(.039)-.005,y+.042])
  }
  return lathe([...half.slice(1).reverse().map(([r,y])=>[r,-y]),...half],sides)
}
export function lightGlass(w,parent){
  const mat=new T.ShaderMaterial({
    uniforms:{t:w.time,fjord:{value:w.tex.sound},residue:{value:w.tex.brine},abrasion:{value:w.tex.scour}},
    vertexShader:`
      varying vec3 pt,fromEye;
      void main(){
        pt=position;
        fromEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:prisms
  })
  const drum=mesh(parent,dioptres(128),mat,0,3.594,0)
  drum.castShadow=false;drum.receiveShadow=false
  w.detail.add(drum,dioptres(36,true))
}
