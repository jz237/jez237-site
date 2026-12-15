import {ball,glass,group,bar,bolt,band,rim,wheel,steel,gold,brass,bronze,ink,black,PI} from './forge.js?v=70'
export function escapement(root){
 const mount=group(root,0,-1.55,.794),fork=group(mount),escape=group(mount,0,.498,0)
 wheel(escape,18,brass,.026)
 let hub=group(mount,0,.498,-.095)
 band(hub,.235,.063,.036,0,ink);rim(hub,.248,.008,.028,gold)
 bar(fork,steel,0,.102,.018,.072,.289,.06)
 bar(fork,gold,0,.116,.051,.019,.204,.008)
 bar(fork,bronze,0,.203,0,.42,.056,.076)
 for(let s of [-1,1]){
 let tip=group(fork,s*.19,.204,0);tip.rotation.z=s*.22
 bar(tip,gold,0,.046,.004,.044,.12,.069)
 bar(tip,steel,0,.091,0,.039,.029,.08)
 bolt(fork,s*.155,.205,.047,.023)
 }
 band(mount,.09,.06,.11,0,brass);rim(mount,.069,.008,.06,gold);bolt(mount,0,0,.072,.054,steel)
 // The jeweled endstone: ruby inside a knurled chaton with two retaining dogs.
 band(mount,.053,.029,.036,.097,bronze);rim(mount,.054,.0026,.118,gold)
 rim(mount,.036,.004,.114,brass)
 ball(mount,black,0,0,.11,.035).scale.z=.012
 ball(mount,glass,0,0,.113,.033).scale.z=.018
 const ruby=ball(mount,glass.clone(),0,0,.117,.028)
 ruby.material.color.set(0xb61137);ruby.material.opacity=.87;ruby.scale.z=.016
 for(let n=0;n<32;n++){
  let r=group(mount);r.rotation.z=n*PI/16
  bar(r,n%4?brass:gold,.045,0,.116,.009,.0025,.003)
  if(n%16===0){bar(r,steel,.068,0,.105,.035,.013,.007);bolt(r,.077,0,.111,.009)}
 }
 for(let k=0;k<18;k++){
  let f=group(escape);f.rotation.z=k*PI/9
  bar(f,gold,.174,0,.055,.031,.005,.004)
  if(k%3===0)bolt(f,.139,0,.045,.015,steel)
 }
 let plate=group(root,.233,-1.548,.724);plate.rotation.z=.15
 bar(plate,bronze,0,0,0,.286,.15,.077)
 bar(plate,brass,0,0,.044,.275,.138,.022)
 for(let s of [-1,1])bolt(plate,s*.108,0,.06,.018,steel)
 for(let [x,y,len,a] of [[-.055,.005,.113,-.43],[-.009,.009,.073,-.3],[.047,-.008,.096,-.56]]){
 let slot=group(plate,x,y,.056);slot.rotation.z=a
 bar(slot,black,0,0,0,.0055,len,.002)
 bar(slot,gold,.003,.003,.001,.0016,len*.92,.002)
 bar(slot,bronze,-.004,-.003,.001,.002,len*.82,.002)
 }
 return phase=>{
 let beat=phase*2,n=Math.floor(beat),age=(beat-n)*.5,side=n%2===0?1:-1
 let x=Math.max(0,Math.min(1,age/.066)),k=x*x*(3-2*x)
 let ring=Math.max(0,age-.066),bounce=Math.sin(185*ring)*Math.exp(-ring*56)
 fork.rotation.z=side*(.102-.204*k-.015*bounce)
 escape.rotation.z=PI/18*(n+k+.039*bounce)
 }
}
