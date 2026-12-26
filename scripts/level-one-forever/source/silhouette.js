import {clamp,lerp,smooth} from './world.js'
const {sin}=Math
// Humpback. Each section is [axial position, centre height, vertical and transverse radii].
const sections=[[-17.8,-3.13,.06,.08],[-16.6,-3.44,.63,.56],[-14.8,-3.85,.71,.65],
  [-13,-4.1,.9,.84],[-10.9,-4.36,1.3,1.21],[-9.1,-4.5,1.85,1.78],[-7.2,-4.46,2.42,2.52],
  [-5.5,-4.4,3.15,3.2],[-2.3,-4.34,3.93,4.04],[.5,-4.4,4.14,4.56],[4,-4.38,4.18,4.69],
  [6.5,-4.4,4.06,4.51],[9,-4.4,3.92,4.17],[11.1,-4.36,3.34,3.68],[13.5,-4.22,2.26,2.89],
  [15,-4,1.36,1.95],[15.85,-3.76,.77,1.07],[16.17,-3.63,.34,.54],[16.3,-3.59,.04,.04]]
export function section(x){
  let i=0
  while(i<sections.length-2&&x>sections[i+1][0])i++
  const a=sections[i],b=sections[i+1],t=clamp((x-a[0])/(b[0]-a[0]),0,1)
  const out=[x]
  for(let j=1;j<4;j++){
    const A=sections[Math.max(0,i-1)],B=sections[Math.min(sections.length-1,i+2)]
    let u=(b[j]-A[j])/(b[0]-A[0]),v=(B[j]-a[j])/(B[0]-a[0])
    out.push(lerp(a[j],b[j],smooth(t))+t*(1-t)*(u*(1-t)-v*t)*(b[0]-a[0]))
  }
  return out
}
export const mouth=x=>1.645+.103*sin((x-7)*.52+.45)-.1*smooth((x-10)/4)
