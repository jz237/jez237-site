import {V,scene,group,cam,box,rod,bake,animate,s} from './stage.js'
import {actor,euler,hold} from './anatomy.js'
import {axial} from './grips.js'
import {sides,sign} from './steps.js'
const pi=Math.PI
export function riders(){
 // A single seated ensemble travels in the active car. The ride camera has its own
 // empty seat. Every other sitter is tied to a real seat centre in transit.js.
 const car=group(scene)
 const rows=[
  ['nita',3,1,.24],['yan',8,-1,-.58],['roland',7,1,-.19],['cora',2,-1,.36],['sol',-1,1,0]
 ]
 const rail=group(car,5.401,0,.485,pi/2)
 for(let j of [-1,1]){
  rod(rail,[j*.18,1.791,.398],[j*.18,1.873,.358],.014,0x5e5141,'nickel')
  rod(rail,[j*.18-.078,1.869,.358],[j*.18+.078,1.869,.358],.014,0x302627,'rubber')
 }
 box(rail,0,1.57,-.07,.51,.11,.421,0x543e2b,'cloth')
 bake(rail)
 let driverSeat
 const cast=rows.map(([name,j,k,turn],i)=>{
  const a=actor(name,car),driver=j<0
  if(driver)driverSeat=a.g
  let x=driver?5.401:-5.31+j*.968-.103,z=driver?.485:.823*k
  let base=(driver?1.675:1.664)-a.rest.thigh_l.y
  a.g.position.set(x,base,z);a.g.rotation.y=pi*.5
  return t=>{
   let f=Math.sin(t*.77+i*3.14),g=Math.cos(t*1.84+2*i)
   a.torso(t,{pelvis:[0,0,0],tilt:[driver?.137:.068+.045*g,.056*f,.023*g],
    head:[(name==='yan'?.235:.058)+.046*g,turn+(driver?.084:.29)*f,.028*f],smile:i===0?.13:0})
   for(let side of sides){
    let sg=sign(side)
    a.leg(side,[sg*.123,1.114-base,.398+sg*.069],euler(0,.217*sg),[sg*.091,.55,1])
    if(driver){
     a.arm(side,axial('bar',side,[sg*.18,1.869-base,.358],[-sg,0,0],[0,.04,1],[sg*.43,-1,-.62]))
    }else{
     let h=hold('idle',[sg*(.118+i*.008),1.816-base,.226+.018*sg],[-sg*.22,-.231,1],[-sg,.466,.092],[sg*.57,-.85,-.8])
     a.arm(side,h)
    }
   }
   a.finish()
  }
 })
 animate(e=>{
  const x=e.tramX
  car.visible=Math.abs(x-cam.position.x)<25&&cam.position.y<19
  if(!car.visible)return
  car.position.set(x,Math.sin(x*2.53)*.006,1.65)
  const driver=!(e.futureTram||e.year>=2056)
  rail.visible=driver
  driverSeat.visible=driver
  for(let pose of cast)pose(e.time)
 })
}
