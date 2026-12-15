// Voyager 1 / PWS, 29 Apr 2013 04:25:03.621 – 04:27:43.621 UTC.
// [3110 Hz, 562 Hz] electric fields in µV/m, 16 s cadence. University of Iowa / NASA PDS.
export const electric=[[2.01, 1.02], [2.16, 1.16], [2.53, 1.02], [2.34, 0.843], [2.38, 0.785], [2.46, 0.968], [2.25, 0.996], [2.64, 0.76], [2.09, 0.785], [2.2, 0.857], [1.86, 0.878]]
export function instrument(r){
 const finish=Math.min(r.duration*.76,r.duration-r.cross-.52),start=finish*.572
 return electric.map(([p,b],i)=>({
   at:start+(finish-start)*i/(electric.length-1),
   pitch:57+(p-1.85)*13.5,
   power:Math.min(1,Math.max(.05,(b-.65)*2.05))
 }))
}
