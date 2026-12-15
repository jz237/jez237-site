import {escapement} from './escapement.js?v=70'
import * as T from './vendor/three.module.js'
import {tau,PI,group,polar,mesh,bar,bolt,rim,band,ball,wheel,batch,ink,steel,dial,gold,brass,bronze,glass,black,ember} from './forge.js?v=70'
export const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export function build(scene){
 const root=group(scene),face=group(root),arms=[],lids=[],orbits=[],gears=[],planets=[]
 // Open back: sightline to the universe through the bearing
 for(let z of [-.85,-.34]){
 band(face,1.94,.47,.3,z,ink);rim(face,1.74,.04,z+.16,brass)
 band(face,4,.32,.23,z,bronze);rim(face,4,.13,z,ink)
 band(face,5.94,.23,.28,z,brass)}
 for(let j=0;j<3;j++){
 let o=group(root);orbits.push(o)
 let r=6.46+j*.48
 band(o,r,j===0?.33:.157,.126,0,j===0?dial:bronze)
 for(let s of [-1,1])rim(o,r+s*(j===0?.17:.081),.035,0,gold)
 for(let i=0;i<48;i++){
 let a=polar(o,i*tau/48,r)
 if(i%6===0){
 band(a,.18,.085,.2,.06,brass);ball(a,ink,0,0,.09,.15);rim(a,.124,.015,.18,gold)
 if(i===0||i===24){ball(a,steel,0,0,0,.34);rim(a,.42,.024,0,gold).rotation.x=1.2;ball(a,gold,.46,0,0,.087)}
 }else bar(a,brass,0,0,0,.22,.048,.16)
 }}
 for(let j=0;j<6;j++){
 let a=polar(root,j*PI/3),p=group(a),counter=group(p,5.9,0,-.47),links=[]
 arms.push({p,counter,links})
 for(let s of [-1,1]){
 let l=group(a,2.05,s*.38,-.51);links.push(l)
 bar(l,brass,1.45,0,0,3,.135,.11);bar(l,black,1.45,0,.06,2.7,.065,.01)
 let tr=polar(p,s*.245)
 bar(tr,ink,3.99,0,-.19,3.77,.22,.34)
 bar(tr,gold,3.99,0,.002,3.68,.049,.035)
 for(let i=0;i<8;i++)bolt(tr,2.42+.44*i,0,.028,.046,steel)
 }
 let arch=polar(p,-.478)
 for(let [r,w,d,z,m] of [[5.98,.39,.49,0,ink],[5.97,.28,.06,.26,dial],[5.77,.07,.16,.18,gold],[6.19,.09,.24,.12,brass],[5.82,.06,.09,-.27,gold],[3,.09,.14,-.04,brass],[4.98,.13,.22,-.15,brass]])band(arch,r,w,d,z,m,.956)
 bar(counter,bronze,0,0,0,.52,.88,.55)
 for(let i=-3;i<=3;i++)bar(counter,brass,0,i*.12,0,.6,.06,.64)
 bar(p,black,3.95,0,-.057,4.1,.68,.18)
 for(let s of [-1,1]){
 bar(p,bronze,4,s*.33,.05,4,.05,.21)
 bar(p,glass,4,s*.43,.32,4,.085,.095)
 for(let i=0;i<9;i++)bar(p,gold,2.14+i*.47,s*.43,.32,.047,.119,.129)
 }
 // Sapphire bearing stones and engraved brass shoes at the joints
 for(let s of [-1,1]){
 let end=group(p,5.93,s*.67,.28)
 band(end,.133,.069,.083,0,gold)
 ball(end,glass,0,0,.034,.107)
 rim(end,.099,.014,.072,brass)
 }
 let row=[];gears.push(row)
 for(let [i,n,r] of [[0,16,2.34],[1,24,3.34],[2,24,4.54],[3,16,5.54]]){
 let g=group(p,r,0,.195);wheel(g,n,i%2?brass:gold);row.push(g)
 band(p,n*.025-.073,.084,.06,.07,bronze).position.x=r
 }
 let b=polar(p,PI/6,4.05,.055)
 band(b,1.25,.17,.29,-.09,ink);rim(b,1.32,.027,.08,gold)
 wheel(b,60,bronze,.04,true)
 let sun=group(b),carrier=group(b),sat=[]
 wheel(sun,20,gold,.04)
 for(let i=0;i<4;i++){
 let f=polar(carrier,i*PI/2,.8)
 let g=group(f);wheel(g,20,i%2?steel:brass,.04);sat.push(g)
 bar(f,brass,-.4,0,.158,.84,.075,.064);bolt(f,0,0,.209,.078)
 }
 ball(carrier,black,0,0,.17,.17);rim(carrier,.17,.025,.2,gold);planets.push({sun,carrier,sat})
 for(let [x,y,r] of [[2.29,1.32,.27],[4.93,2.85,.31]]){
 let f=group(p,x,y,.1);band(f,r,.105,.34,0,brass);ball(f,ink,0,0,.06,r*.83);rim(f,r*.73,.016,.18,gold)}
 }
 // The shutter tips slide back under a telescopic annular shroud.
 let lock=group(root),mantle=group(root)
 band(mantle,2.52,.99,.085,.564,ink)
 for(let r of [2.14,2.29,2.69,2.93,3])rim(mantle,r,.022,.617,brass)
 band(mantle,2.46,.275,.04,.62,dial)
 for(let i=0;i<36;i++){
 let g=polar(mantle,i*PI/18)
 bar(g,bronze,2.82,0,.631,.19,.083,.04)
 bolt(g,2.82,0,.664,.034)
 if(!(i%3))bolt(g,2.211,0,.62,.066,steel)
 }
 
 for(let [r,w,d,z,m] of [[1.84,.42,.62,.29,bronze],[1.87,.26,.05,.617,dial],[1.64,.14,.31,.51,ink],[1.57,.062,.15,.61,gold],[2.04,.07,.18,.56,gold]])band(lock,r,w,d,z,m)
 for(let i=0;i<48;i++){let a=polar(lock,tau*i/48);bolt(a,1.695,0,.67,.041,i%4?brass:steel)}
 for(let i=0;i<12;i++){
 let a=polar(root,i*PI/6),lid=group(a);lids.push(lid);let b=polar(lid,-PI/12)
 for(let [r,w,z,m] of [[.81,1.6,.36,ink],[1.36,.17,.45,dial],[1.2,.032,.46,gold],[1.49,.029,.46,gold],[.71,.043,.46,bronze],[.54,.22,.47,brass],[.36,.082,.5,gold],[.24,.15,.52,black]])band(b,r,w,.1,z,m,PI/6-.004)
 bar(b,bronze,.91,0,.427,1.24,.021,.04);bar(b,ember,.53,0,.451,.88,.009,.01)
 bar(lid,gold,.96,0,.447,.36,.026,.025);bolt(lid,.9,0,.473,.054)
 }
 let gem=group(root,0,0,.63);ball(gem,ember,0,0,0,.18);rim(gem,.237,.021,0,gold).rotation.x=.62
 let strike=escapement(root)
 // Sleeves and sprung guides for the descending weights
 for(let j=0;j<6;j++){
 let a=polar(arms[j].p,0,5.9)
 for(let s of [-1,1]){
 let guide=group(a,0,.32*s,-.94)
 band(guide,.064,.062,1.89,0,steel)
 for(let i=0;i<6;i++)rim(guide,.082,.016,-.9+i*.045,gold)
 }
 }
 let {sets,sync}=batch(root)
 function drive(time,t,hover,tickPhase,gaze,transmission=null){
 let open=ease((t-9)/5),iris=ease((t-13)/3),settle=.025*Math.sin((t-14)*6)*Math.exp(-Math.abs(t-14)*3)*open
 let idle=time, axle=transmission?transmission.hub:0
 mantle.scale.set(1,1,1);mantle.position.z=-1.7*(1-ease((t-10)/2.84))
 mantle.rotation.z=-open*.41-Math.min(1,Math.max(0,t/2))*.14
 lock.rotation.z=idle*.075-axle*.2
 strike(t<2.55?tickPhase:5.2)
 gem.scale.setScalar((1+hover*.24+.05*Math.sin(time*3))*(1-ease((t-12.8)/.6)))
 lids.forEach((l,i)=>{let k=ease((t-13-i*.056)/2.32);l.position.x=k*1.67;l.position.z=-k*.45;l.rotation.z=k*.33})
 orbits.forEach((o,i)=>{
 o.scale.setScalar(1+open*[.33,.34,.33][i])
 o.rotation.set([.12,1.06,-.81][i]+.12*Math.sin(idle*.14+i)* (1-ease(t/3)),[.06,-.44,.85][i],[0,.32,-.48][i]+Math.atan2(Math.sin(idle*[.024,-.035,.051][i]),Math.cos(idle*[.024,-.035,.051][i]))*(1-ease((t-.48*i)/1.6))+open*(i-1)*.32+axle*[.27,-.31,.39][i])
 })
 arms.forEach(({p,counter,links},j)=>{
 let uImpact=t-(4.51+.12*j),uBrake=t-(13.4+j*.09)
 let recoil=x=>x>0?Math.exp(-x*8)*Math.sin(79*x):0
 let k=ease((t-8.7-j*.09)/4.7)+settle+.0042*recoil(uImpact)+.016*recoil(uBrake)
 p.rotation.z=.00064*recoil(uImpact)-.0011*recoil(uBrake)
 let inspect=gaze&&t<0?.29*gaze.z*Math.pow(Math.max(0,gaze.x*Math.cos(j*PI/3)+gaze.y*Math.sin(j*PI/3)),4):0;p.position.set(k*1.73,0,k*.86+inspect);counter.position.z=-.47-ease((t-8-j*.13)/3)*1.46
 links.forEach((l,i)=>{l.rotation.z=(i?1:-1)*(.105+.055*k);l.rotation.y=-k*.22;l.scale.x=1+.59*k})
 let u=Math.max(0,t-4.55-j*.12),phase=idle*.83+(u<.6?u*u/.12*0.1:u-.3)*1.9
 // Indexing the pinion once moves every wheel in that train the same
 // pitch distance. Keep the planetary carrier and satellites on that shaft.
 let clutch=transmission?transmission.banks[j]:0
 phase+=clutch
 gears[j].forEach((g,i)=>{let n=[16,24,24,16][i];g.rotation.z=(phase*16*(i%2?-1:1)+(i%2?PI:0))/n})
 let {sun,carrier,sat}=planets[j],w=idle*.747+1.71*Math.max(0,u-1.37)+.8*clutch
 sun.rotation.z=w;carrier.rotation.z=w/4
 sat.forEach(g=>g.rotation.z=PI/20-w*.75)
 })
 sync()
 }
 return {drive,sets,gears,gem}
}
