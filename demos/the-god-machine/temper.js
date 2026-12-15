// The wear mask lives on the blank, never in screen space. Tooth pitch is passed
// per casting so the polished shoulders stay registered to the moving teeth.
import * as T from './vendor/three.module.js'
export const oilTime={value:0}
let atlas
function patina(){
 const N=1024,canvas=document.createElement('canvas')
 canvas.width=canvas.height=N
 const c=canvas.getContext('2d'),im=c.createImageData(N,N)
 let seed=817312
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let lattice=Float32Array.from({length:256*256},r)
 function value(x,y,m){
  x*=m;y*=m
  let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
  a*=a*(3-2*a);b*=b*(3-2*b)
  let p=(j%m)*256,q=((j+1)%m)*256,x1=(i+1)%m
  return (1-b)*((1-a)*lattice[p+i]+a*lattice[p+x1])+b*((1-a)*lattice[q+i]+a*lattice[q+x1])
 }
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++){
  let x=i/N,y=j/N
  let g=.33*value(x,y,4)+.24*value(x,y,8)+.18*value(x,y,16)+.11*value(x,y,32)+.08*value(x,y,64)+.06*value(x,y,128)
  im.data[k++]=255*Math.min(1,Math.max(0,(g-.22)*1.86))
  im.data[k++]=255*r()
  im.data[k++]=255*(.43+.41*r())
  im.data[k++]=255
 }
 c.putImageData(im,0,0)
 for(let j=0;j<710;j++){
  let a=6.283*r(),x=r()*N,y=r()*N,d=3+140*r()**5
  for(let i=0;i<2;i++){
   c.strokeStyle=i?'#836c08':'#8395ff';c.globalAlpha=.24+.51*r()
   c.lineWidth=.5+1.15*r();c.beginPath();c.moveTo(x,y+i);c.lineTo(x+d*Math.cos(a),y+i+d*Math.sin(a));c.stroke()
  }
 }
 let tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 return tex
}
export function temper(mat,nominal=0,sign=1){
 atlas??=patina()
 mat.customProgramCacheKey=()=>'alloy/v1'
 mat.onBeforeCompile=s=>{
  s.uniforms.skin={value:atlas};s.uniforms.oilAge=oilTime
  s.uniforms.blank={value:new T.Vector2(nominal,sign)}
  s.vertexShader='varying vec3 blankP;varying vec3 sideN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n blankP=position; sideN=normal;')
  s.fragmentShader='uniform sampler2D skin;uniform vec2 blank;uniform float oilAge;varying vec3 blankP,sideN;\n'+s.fragmentShader.replace('#include <color_fragment>', `
   #include <color_fragment>
   vec2 texP=blankP.xy+blankP.z*vec2(.713,.427);
   vec3 mott=texture2D(skin,texP*.77).rgb;
   vec3 grain=texture2D(skin,texP*3.04).rgb;
   float radius=length(blankP.xy);
   float fine=1.-smoothstep(.0013,.006,fwidth(radius));
   float radial=sin(1520.*radius+1.9*mott.g)*fine;
   float oil=blank.x>0.?1.-smoothstep(-.038,-.009,(radius-blank.x)*blank.y+.02*(mott.r-.5)):0.;
   float polish=blank.x>0.?smoothstep(.015,.039,(radius-blank.x)*blank.y):.3*(1.-abs(sideN.z));
   float age=smoothstep(.60,.94,mott.r+.23*(grain.r-.5))*(1.-polish);
   // Thin-film interference follows radial wear channels. The wash moves
   // slowly, the microscopic machining grooves stay fixed to the blank.
   float viewTilt=abs(dot(normalize(vViewPosition),normalize(vNormal)));
   float well=(1.-smoothstep(.15,.36,grain.b))*.5+.5*mott.r;
   float rivulet=texture2D(skin,texP*1.71+vec2(.012*sin(oilAge*.23),.004*oilAge)).r;
   float meniscus=(.32+.68*oil)*smoothstep(.3,.68,rivulet+.16*well);
   float thickness=210.+254.*grain.g+111.*rivulet+67.*sin(66.*radius+4.*mott.b-.15*oilAge);
   vec3 interference=.5+.5*cos(12.56637*1.462*thickness*sqrt(.517+.483*viewTilt*viewTilt)/vec3(634.,538.,454.));
   vec3 oxid=mix(vec3(.29,.19,.11),vec3(.087,.47,.41),smoothstep(.6,1.,age));
   diffuseColor.rgb*=mix(vec3(1.),oxid,age*.87)*mix(vec3(1.),vec3(.26,.14,.09),oil);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.64,.69)+interference*.81,.61*meniscus);
   diffuseColor.rgb*=.96+.1*grain.g+.043*radial+.18*(grain.b-.62)+polish*.32;
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.17*age-.062*oil-.048*meniscus+.047*radial+.23*(grain.b-.62)-polish*.074,.115,.63);
  `)
 }
 return mat
}
const castings=new Map()
export function wheelFinish(m,r,internal){
 const id=m.id+'-'+r+'-'+internal
 if(!castings.has(id))castings.set(id,temper(m.clone(),r,internal?-1:1))
 return castings.get(id)
}
export function keyShadow(light,span){
 light.castShadow=true
 const s=light.shadow
 Object.assign(s.camera,{left:-span,right:span,bottom:-span,top:span,near:.2,far:66});s.camera.updateProjectionMatrix()
 s.mapSize.set(1536,1536);s.normalBias=.004;s.bias=-.000053;s.radius=1.35
 return s
}
