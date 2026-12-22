// Offline integration. Adapted from CIE (2019), CIE 1931 2-degree observer,
// DOI 10.25039/CIE.DS.xvudnb9b, Creative Commons Attribution-ShareAlike 4.0.
// Both the table and the integrated lookup values retain CC BY-SA 4.0.
import {readFileSync,writeFileSync} from 'node:fs'
const file=new URL('CIE_xyz_1931_2deg.csv',import.meta.url)
const samples=readFileSync(file,'utf8').trim().split(/\r?\n/).map(line=>line.split(',').map(Number))
function integrate(T){
  let x=0,y=0,z=0
  for(const [nm,X,Y,Z] of samples){
    const B=(550/nm)**5/Math.expm1(14387768.775/(nm*T))
    x+=B*X;y+=B*Y;z+=B*Z
  }
  return [x,y,z]
}
const norm=integrate(6000)[1]
const n=2048, data=new Float32Array(n*2*4)
for(let i=0;i<n;i++){
  const T=400*Math.pow(12500,i/(n-1))
  const xyz=integrate(T).map(v=>v/norm)
  data.set([...xyz,(T/6000)**4],4*i)
  const [nm,x,y,z]=samples[Math.min(i,samples.length-1)]
  data.set([x,y,z,0],4*(n+i))
}
writeFileSync(new URL('../assets/spectra.f32',import.meta.url),Buffer.from(data.buffer))
