import {T,scene,group,cam,animate,dated,frac,clamp,rng,s} from './stage.js'
import {noPuddle} from './renderer.js'
import {motor,fleetSpecs} from './motor.js'

const pi=Math.PI
const vintage=[
 ['touring',0x655640],['coupe',0xb34425],['wagon',0x714635],['pickup',0x557674],['panel',0xc4b99e],
 ['coupe',0x2a4a61],['touring',0x315555],['wagon',0x849982],['touring',0x9f833c],['pickup',0x76322b],
 ['coupe',0xdec599],['panel',0x4e6a7a],['touring',0xc2baa4],['wagon',0xd0c9a5],['pickup',0xae653b],
 ['coupe',0x394044],['touring',0x652e26],['pickup',0xa7b2ae],['coupe',0x6e7043],['touring',0x9d9c96]]
const late=[['saloon',0x727b7e],['fastback',0xf1eadb],['utility',0x314959],['utility',0xbabbbc],['saloon',0x641a13],
 ['fastback',0x949187],['utility',0x404747],['saloon',0x20282e],['fastback',0x395859],['utility',0xe0dacc]]
export const asphaltHeight=8.1165
export const laneCenter=(i)=>-49+(i<2?1:-1)*(i%2?4.977:1.996)
export function highwayFleet(){
 const rand=rng(74632)
 const movers=[],road=dated(group(),1972)
 noPuddle.push(road)
 for(let l=0;l<4;l++){
  const k=l<2?1:-1,N=[10,12,11,10][l],speed=[20.81,16.8,19.713,15.912][l]
  for(let i=0;i<N;i++){
   const step=304/N
   const dx=(i+.294*l)*step+(rand()-.5)*step*.386
   const id=l===1&&i===0?1:(l*6+Math.floor(rand()*20)+i*3)%20
   const now=late[Math.floor(rand()*late.length)]
   const yaw=k>0?0:pi,holder=group(road,0,asphaltHeight,laneCenter(l),yaw)
   const old=motor(holder,...vintage[id],id,l===1&&i===0?'lead':true),newer=motor(holder,...now,id)
   const seed={l,k,i,holder,old,newer,speed,at:l===1&&i===0?0:dx,phase:rand()*pi*2,transition:1986+rand()*18}
   holder.name='Lane '+l+' / '+i
   movers.push(seed)
  }
 }
 animate(e=>{
  if(e.directed&&e.t>=234&&e.t<245.8)road.visible=false
  if(!road.visible)return
  const t=e.directed?e.t:e.time
  let near=null,minimum=Infinity
  for(let {l,k,i,holder,old,newer,at,speed,phase,transition} of movers){
   const travel=(t-249)*speed+at
   const x=k*(frac(travel/304+.5)-.5)*304
   const z=laneCenter(l)+Math.sin(t*.523+phase)*.088+Math.cos(t*.321+phase)*.047
   holder.position.set(x,asphaltHeight,z)
   if(l===2&&Math.abs(x-cam.position.x)<minimum){
    minimum=Math.abs(x-cam.position.x)
    near={x,z,speed:k*speed}
   }
   let active=e.year>=transition?newer:old
   old.car.visible=old===active;newer.car.visible=newer===active
   active.turn(travel,t,holder.position.distanceTo(cam.position))
   // Tiny steering corrections within the lane, without changing axle length.
   const dz=.523*.088*Math.cos(t*.523+phase)-.321*.047*Math.sin(t*.321+phase)
   holder.rotation.y=(k>0?0:pi)-dz*k/speed
  }
  e.counterflow=near
 })
 // A truck and a shopkeeper's car at the kerb establish the scale before the
 // overpass arrives. They remain on the ground through the whole tilt up.
 const block=dated(group(),1959,1981)
 const truck=motor(block,'pickup',0x43605a,1,false),sedan=motor(block,'touring',0x8d7759,4,false)
 truck.car.position.set(-10.341,0,-13.015);truck.car.rotation.y=pi*.5
 sedan.car.position.set(-17.669,0,-29.949);sedan.car.rotation.y=-pi*.5
 const packing=dated(group(),1969,1996)
 const panel=motor(packing,'panel',0x867c6f,0,false)
 panel.car.position.set(26.92,-.026,-23.634)
 const today=dated(group(),1981)
 const machine=motor(today,'utility',0x445c60,2,false)
 machine.car.position.set(-17.661,0,-14.444);machine.car.rotation.y=-pi*.5
}
