// The well is cleaned regularly, except where a seal, collar or fixture
// covers the surface. These are local material maps, never a camera overlay.
import {T,V,TAU,PI,sin,cos,seed,mesh,group,canvasMap,pipe} from './core.js'
import {std,box,drum,ring,around,ball} from './set.js'

export function panelSkins(m){
 const out=[]
 for(let j=0;j<3;j++){
   let rand=seed(928+j*975)
   let map=canvasMap(480,1200,(ctx,w,h)=>{
     ctx.fillStyle='#e8e9e6';ctx.fillRect(0,0,w,h)
     // Occlusion underneath the corner extrusion and horizontal seam ties.
     const seal=(y,d,alpha)=>{
      let grad=ctx.createLinearGradient(0,y-d,0,y+d)
      for(let [k,v] of [[0,0],[.33,.21],[.46,.52],[.5,1],[.54,.64],[.67,.23],[1,0]])grad.addColorStop(k,'rgba(11,14,12,'+(v*alpha)+')')
      ctx.fillStyle=grad;ctx.fillRect(0,y-d,w,2*d)
     }
     for(let y of [1.81,1.28,-.96,-1.35])seal(h*(1.97-y)/3.48,65,.74)
     for(let q of [-1,1]){
       ctx.save();ctx.translate(q===1?0:w,0);ctx.scale(q,1)
       let grad=ctx.createLinearGradient(0,0,68,0)
       grad.addColorStop(0,'#101815bf');grad.addColorStop(.22,'#10181541');grad.addColorStop(1,'#10181500')
       ctx.fillStyle=grad;ctx.fillRect(0,0,68,h)
       if(j!==0){
         ctx.fillStyle='#29251b43';ctx.fillRect(29,265,12,675)
         ctx.fillStyle='#20262823';ctx.fillRect(22,269,23,641)
       }
       ctx.restore()
     }
     if(j===0){
       ctx.shadowBlur=46;ctx.shadowColor='#050b0bf1'
       ctx.fillStyle='#545953';ctx.fillRect(61,338,358,561)
       ctx.shadowBlur=0
     }
     // Long tool strokes and short oxidised runs origin at the seams.
     for(let i=0;i<1650;i++){
       let y=rand()*h
       ctx.fillStyle=rand()<.5?'#3436310b':'#ffffff31'
       ctx.fillRect(rand()*w,y,24+rand()*311,.63+rand()*.93)
     }
     for(let i=0;i<46;i++){
       let x=rand()**2*109,j0=(rand()>.5?.69:2.93)*h/3.48,l=rand()**3*193+9
       if(rand()>.5)x=w-x
       let grad=ctx.createLinearGradient(0,j0,0,j0+l)
       grad.addColorStop(0,'#6143332d');grad.addColorStop(1,'#55433300')
       ctx.fillStyle=grad;ctx.fillRect(x,j0,.36+rand()**3*5,l)
     }
     for(let i=0;i<155;i++){
       let x=rand()*w,y=rand()*h
       ctx.fillStyle='#4c443307';ctx.beginPath();ctx.ellipse(x,y,2+rand()*15,11+rand()*54,.32,0,TAU);ctx.fill()
     }
   },false)
   let mat=m.paint.clone();mat.map=map;out.push(mat)
 }
 return out
}
export function returnAir(s,m){
 const {brushed,dark,black,bronze,nickel}=m
 // recessed clamping rim, drainage notches and retaining cams
 for(let side of [-1,1]){
   box(s,dark,.474*side,.174,-.209,.018,1.427,.024)
   for(let y of [-.449,.818]){
    box(s,dark,side*.417,y,-.232,.093,.077,.029,.008)
    drum(s,nickel,side*.417,y,-.255,.021,.022,6).rotation.x=PI/2
    box(s,black,side*.417,y,-.267,.021,.004,.003).rotation.z=side*.96
   }
   box(s,dark,.411*side,1.399,-.162,.044,.061,.081,.008)
 }
 // Matte recessed upper panel rather than a featureless area of black.
 box(s,dark,0,.516,-.203,.791,.373,.017,.014)
 box(s,black,0,.516,-.214,.752,.337,.009,.009)
 box(s,brushed,0,.33,-.218,.803,.013,.042)
 for(let i of [-1,1])box(s,bronze,.338*i,.333,-.238,.048,.008,.023)
}
export function grille(g,m){
 const {dark,brushed,gasket,nickel}=m
 let flange=mesh(g,new T.TorusGeometry(.892,.026,10,100),dark,0,0,.165)
 let band=mesh(g,new T.CylinderGeometry(.883,.887,.236,100,1,true),gasket,0,0,.098)
 band.rotation.x=PI/2;band.material=band.material.clone();band.material.side=T.DoubleSide
 let mount=group(g,0,0,.23);mount.rotation.x=PI/2
 around(mount,12,.88,(s,i)=>{
   box(s,dark,0,-.011,-.019,.065,.062,.113,.006)
   drum(s,nickel,0,.021,-.028,.019,.031,6)
   if(i%2===0){
    box(s,brushed,0,.003,-.418,.017,.017,.72)
    box(s,dark,0,.005,-.76,.041,.028,.069)
   }
 },.18)
 ring(mount,brushed,.119,.011,.012,57)
 drum(mount,gasket,0,.005,0,.098,.022,62)
 drum(mount,nickel,0,.019,0,.078,.023,62)
 drum(mount,dark,0,.035,0,.042,.022,8)
}
function shadowMap(xscale,zscale,color,spots){
 return canvasMap(1024,288,(c,w,h)=>{
  c.fillStyle=color;c.fillRect(0,0,w,h)
  c.translate(w*.5,h*.5);c.scale(w/xscale,h/zscale)
  for(let [x,z,r,k] of spots){
    let grad=c.createRadialGradient(x,z,r*.27,x,z,r)
    grad.addColorStop(0,'rgba(7,10,12,'+k+')');grad.addColorStop(.62,'rgba(13,15,16,'+(k*.52)+')');grad.addColorStop(1,'rgba(14,16,17,0)')
    c.fillStyle=grad;c.fillRect(x-r,z-r,r*2,r*2)
  }
  let coin=seed(313)
  for(let i=0;i<1180;i++){
    c.fillStyle=coin()>.41?'#43392e21':'#ffffff2a';c.fillRect(coin()*xscale-xscale*.5,coin()*zscale-zscale*.5,.016+coin()**3*.236,.0006+coin()*.002)
  }
 },false)
}
export function workstation(set,m){
 const {brushed,dark,nickel,black,bronze,paint,gasket,ceramic}=m
 const desk=group(set,2.65,0,-2.13);desk.rotation.y=-.79
 box(desk,brushed,0,-.568,0,2.88,.109,.78,.028)
 box(desk,paint,0,-1.065,0,2.63,.9,.715)
 for(let i of [-1,0,1])for(let j=0;j<4;j++){
   let s=group(desk,i*.847,-.73-j*.203,.36)
   box(s,dark,0,0,0,.827,.19,.017,.007)
   for(let dx of [-.112,.112])box(s,black,dx,.028,.018,.032,.051,.036)
   box(s,brushed,0,.027,.05,.251,.026,.031,.006)
   if(!j){box(s,gasket,-.307,.027,.009,.102,.036,.014);box(s,ceramic,-.307,.027,.017,.093,.021,.004)}
 }
 const spots=[[0,0,.367,.91],[.711,-.06,.492,.6],[.412,0,.29,.42],[1.036,-.024,.31,.42],[-.79,-.091,.32,.54]]
 const table=shadowMap(2.826,.73,'#a6ada7',spots)
 const top=std(0xcacdc5,.61,.53,{map:table,bumpMap:brushed.map,bumpScale:.001,roughnessMap:brushed.map})
 mesh(desk,new T.PlaneGeometry(2.826,.73),top,0,-.51315,0).rotation.x=-PI/2
 box(desk,gasket,0,-.501,-.363,2.789,.027,.028,.007)
 // Counterweighted lamp, cord bent around the back rather than through the top.
 drum(desk,gasket,0,-.501,0,.205,.022);drum(desk,dark,0,-.48,0,.189,.042)
 drum(desk,brushed,0,-.45,0,.121,.021)
 ring(desk,nickel,.18,-.463,.004,64)
 drum(desk,gasket,0,-.416,0,.046,.064)
 drum(desk,bronze,-.089,-.431,.044,.016,.026,18)
 const arm=[V(0,-.427,0),V(.136,-.083,0),V(.118,.21,0),V(.072,.361,0),V(-.085,.463,.025),V(-.288,.48,.04),V(-.31,.438,.04)]
 const joint=mesh(desk,pipe(arm,.019,12,69),bronze)
 const line=joint.geometry.parameters.path
 for(let k of [0,.027,.056,.31,.34,.638,.654,.921,.935,.965]){
   let c=mesh(desk,new T.TorusGeometry(.021,.004,7,26),dark)
   c.position.copy(line.getPointAt(k));c.quaternion.setFromUnitVectors(V(0,0,1),line.getTangentAt(k))
 }
 mesh(desk,pipe([V(-.07,-.48,-.164),V(-.129,-.5,-.218),V(-.384,-.501,-.227),V(-.501,-.501,-.257),V(-.674,-.498,-.254),V(-.812,-.465,-.38),V(-.845,-.655,-.456),V(-.892,-1.46,-.508)],.0083,8,53),gasket)
 const head=group(desk,-.31,.378,.04)
 let shade=new T.LatheGeometry([[.205,-.078],[.189,-.033],[.162,.012],[.125,.052],[.081,.078],[.043,.093],[.038,.119],[0,.119]].map(([x,y])=>new T.Vector2(x,y)),72)
 let outside=bronze.clone();outside.side=T.DoubleSide;mesh(head,shade,outside)
 ring(head,nickel,.205,-.078,.006,72);ring(head,dark,.041,.095,.006,54)
 drum(head,gasket,0,.117,0,.026,.036,42)
 drum(head,ceramic,0,-.067,0,.181,.003,56)
 const bulb=m.pilot.clone();ball(head,bulb,0,-.077,0,.128,.034,.128)
 // Five different, closed specimen carriers. Threaded retaining caps,
 // capture rings and a steel insert instead of flat cylinders.
 const shelf=group(desk,.747,-.512,-.014)
 const rack=[[-.319,-.071,.071,.283],[-.146,-.077,.059,.226],[.026,-.069,.081,.302],[.237,-.08,.064,.24],[.139,.102,.054,.149]]
 box(shelf,dark,0,.009,0,.959,.018,.496,.007)
 const plate=shadowMap(.936,.486,'#999e98',rack.map(([x,z,r])=>[x,z,r*1.79,.93]))
 mesh(shelf,new T.PlaneGeometry(.934,.479),std(0xb3b8aa,.47,.51,{map:plate}),0,.0184,0).rotation.x=-PI/2
 for(let i of [-1,1]){
  box(shelf,brushed,0,.028,.24*i,.955,.039,.012,.005)
  box(shelf,brushed,.474*i,.028,0,.014,.039,.493,.005)
 }
 const seal=std(0x553825,.42,.234,{bumpMap:brushed.map,bumpScale:.00018})
 rack.forEach(([x,z,r,h],j)=>{
   let b=group(shelf,x,.019,z)
   const profile=[[0,0],[.92,0],[1,.035],[1,.63],[.986,.721],[.903,.778],[.663,.829],[.487,.863],[.487,.95],[0,.95]]
   const geo=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u*r,v*h)),42)
   mesh(b,geo,[seal,paint,brushed,seal,ceramic][j])
   ring(b,nickel,r*.96,.034*h,.003,44);ring(b,dark,r*.562,.906*h,.004,41)
   drum(b,j%2?dark:gasket,0,.992*h,0,.582*r,.121*h,36)
   ring(b,brushed,r*.577,.96*h,.002,32)
   drum(b,brushed,0,1.057*h,0,.473*r,.01*h,36)
   drum(b,black,0,1.063*h,0,.295*r,.013*h,24)
   around(b,18,.58*r,p=>box(p,dark,0,.996*h,0,.0031,h*.071,.002))
   drum(b,j===4?dark:ceramic,0,.455*h,0,r*1.005,h*.197,44)
   for(let i=0;i<5+j;i++){
    let q=group(b);q.rotation.y=i*.071-.28+.124*cos(j*.31)
    box(q,dark,0,.474*h,r*1.01,i%3?.002:.0034,.079*h,.002)
   }
   ring(b,j===2?bronze:dark,r*.996,.296*h,.0024,40)
 })
 // A closed notebook, one clean clip and a single rubber pad.
 let log=group(desk,-.799,-.513,.013);log.rotation.y=.202
 box(log,gasket,0,.007,0,.434,.014,.289,.007)
 box(log,ceramic,.002,.016,.001,.421,.013,.281,.005)
 box(log,dark,0,.025,0,.434,.009,.288,.004)
 box(log,brushed,-.183,.033,0,.042,.007,.155,.003)
 return bulb
}
