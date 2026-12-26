import * as T from 'three'
import {mesh,lathe,dataGeo} from './forms.js'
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
  w.lookout.register(2,mat)
  w.lookout.prism=drum
  w.detail.add(drum,dioptres(36,true))
  maker(w,parent)
}

// The two halves are held by a brass band. At the centre of its front arc
// a signed plate is rolled to the same radius, with a pin at either end.
function maker(w,parent){
  const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1024,174):document.createElement('canvas')
  canvas.width=1024;canvas.height=174
  const g=canvas.getContext('2d')
  const grad=g.createLinearGradient(0,0,0,174)
  for(let [v,color] of [[0,'#613619'],[.084,'#f4c285'],[.16,'#c79344'],[.59,'#e5b96c'],[.886,'#bd8641'],[1,'#724113']])grad.addColorStop(v,color)
  g.fillStyle=grad;g.fillRect(0,0,1024,174)
  g.textAlign='center';g.textBaseline='middle';g.font='bold 97px Georgia, serif'
  g.strokeStyle='#6f4624';g.lineWidth=3
  g.strokeRect(16,11,992,152);g.lineWidth=2;g.strokeRect(26,21,972,132)
  for(let i=0;i<2;i++){
    g.fillStyle=i?'#312213':'#ffdd95'
    g.fillText('Nº  01    ✦    1972',512,99-i*4)
  }
  for(let i=0;i<1157;i++){
    const k=Math.sin(i*233.431)*5407.92,j=Math.sin(i*48.351)*14971.09
    g.fillStyle=i%5?'#6133121c':'#fff5d111'
    g.fillRect((k-Math.floor(k))*1024,(j-Math.floor(j))*174,2.+57.*Math.sin(i*.251)**12,.41+.73*(i%3))
  }
  const label=new T.CanvasTexture(canvas)
  label.colorSpace=T.SRGBColorSpace;label.anisotropy=6
  const mat=new T.MeshStandardMaterial({map:label,bumpMap:label,bumpScale:.0014,roughness:.49,metalness:.56,emissive:'#c97621',emissiveMap:label,emissiveIntensity:.265})
  const p=[],uv=[],idx=[],n=[]
  for(let i=0;i<=32;i++){
    let u=i/32,a=(u-.5)*.322
    for(let j=0;j<2;j++){
      const r=.536-(i===0||i===32?.007:0)
      p.push(r*Math.sin(a),(j-.5)*.03,r*Math.cos(a))
      n.push(Math.sin(a),0,Math.cos(a));uv.push(u,j)
    }
    const h=i*2
    if(i)idx.push(h-2,h,h+1,h-2,h+1,h-1)
  }
  const o=mesh(parent,dataGeo(p,n,uv,null,idx),mat,0,3.598,0)
  const fast=new T.MeshStandardMaterial({color:'#fdce85',roughness:.22,metalness:.81})
  for(let sign of [-1,1])mesh(o,'orb_16_8',fast,sign*.072,0,.531,.0073,.0073,.0037)
  w.detail.hide.push(o)
}
