import {DEG,angles,clamp} from './kerr.js'
import {curve,rad,smooth} from './composition.js'
import {observatory,platform} from './station.js'
import {lookup} from './tables.js'
import {splitAspect} from './experiments.js'

// The first minute cuts between different events on the full tour.
// From 01:00 onward the falling watch runs continuously for two minutes.
export const reel=[
  [0,'The bent star',18,35],
  [17,'In the glass',53,63],
  [27,'Over the rim',91,131],
  [38,'The eruption',162.65,175.4],
  [54,'Release',290,360],
  [60,'The plunge',360,378],
  [78,'Eight',378,396],
  [96,'The seven',396,405.5],
  [105.5,'Your lantern',405.5,411],
  [111,'Two witnesses',411,420],
  [120,'The crossing',420,429],
  [129,'Look back',429,444],
  [144,'The outside sky',444,461],
  [161,'The choice',461,480]
]
export const endings={
  descent:[[480,'Into the dark'],[543,'Turn to the light'],[565,'The brass plate'],[600,'Beneath the disk'],[632,'Last seconds']],
  station:[[660,'From the station'],[675,'Light from 8'],[687,'The last ember'],[704,'Return to the stars']]
}
export const sceneIndex=t=>Math.max(0,reel.findLastIndex(k=>k[0]<=t))
export function filmTime(t){
  if(t>=60)return 300+t
  const i=sceneIndex(t),[start,,a,b]=reel[i]
  return a+(b-a)*clamp((t-start)/(reel[i+1][0]-start),0,1)
}
// Unwrapped local angles. No tween between cuts. In the tight shots the
// original camera tracks the same direction at fixed magnification.
const ring=[[0,6,.8,72,-7],[3,9,.4,63,-4],[7.2,12.1,0,45,-1],[10,12.12,0,42.5,0],[13,12.1,0,43,1],[17,11,-1,55,4]]
const glass=[[17,-84.6,-5.6,12.9,0],[19.8,-86.9,-4,17,0],[23,-88.3,3.3,18,-1],[27,-89,5,12,-1]]
const far=[[27,0,2,57,-2],[31,2,.9,39,-6],[36,2.1,.5,27,-12],[38,2.6,1,25.3,-14]]
const release=[[54,-67,2,72,4],[56,-35,3,76,2],[58,-13,3,86,-5],[60,-4,1,104,-8]]
const plunge=[[60,-4,1,104,-8],[65,2,-1,99,-10],[71,11,-2,90,-11],[78,20,1,79,-7]]
const brass=[[78,-81,-2,34,3],[83,-87,1,22,0],[89,-91,5.5,18,-4],[96,-101,6,39,-5]]
const broad=[[96,1,0,112,1],[98.5,-1.5,1.1,106,-4.2],[101,-3.75,2.5,99,-9.2]]
const eighth=[[105.5,-85.3,-5.4,13.6,0],[106.4,-87,-4,18.2,-1],[107.5,-91.5,-.35,25.7,-1.5],
 [108.7,-96,2.9,31.8,-1.5],[110.5,-98.3,4,36.7,-.5],[111,-99.1,4.2,38.9,0]]
const turn=[[129,-36,3.8,88,-4.7],[131.5,-62,5,73,-5],[133.5,-82,5.4,65,-2],
 [135.5,-114,6,74,0],[138,-158,5,69,1],[140.3,-178.5,3,62,0],[142.9,-182.1,2,58,0],[146,-184,1.68,57,0]]
const sky=[[144,-184,1.7,57,0],[148,-193,4,52,2],[155,-206,9,38,2],[161,-213,11,27,0]]
const last=[[161,-47,3,90,-6],[168,-60,4,76,-5],[174,-68,4.7,64,-4],[180,-71,4,58,-4]]
export function cinemaAim(t,crossing,guide,comfort=false){
  const at=filmTime(t)
  if(t>=38&&t<54){
    const shot=guide(at,crossing)
    if(comfort){shot.roll=0;shot.fov=Math.max(42,shot.fov)}
    return shot
  }
  if(t>=101&&t<105.5||t>=111&&t<129){
    const [yaw,pitch]=curve(crossing,at)
    return rad(yaw,pitch,t<111?1.96:.78)
  }
  const move=t<17?ring:t<27?glass:t<38?far:t<60?release:t<78?plunge:t<96?brass:
    t<101?broad:t<111?eighth:t<144?turn:t<161?sky:last
  // On reduced motion keep each cut, with a steadier angle and no roll.
  const pivot=move===turn?(t<135?131.5:141):(move[0][0]+move.at(-1)[0])*.5
  const q=curve(move,comfort?pivot+(t-pivot)*.2:t)
  return rad(q[0],q[1],q[2],comfort?0:q[3])
}

// A vertical shot needs the entire stellar ring and the engraving on
// screen. Steer only the guided lens. A manual view never uses these keys.
export function cinematicFrame(eye,aspect,t){
  const q=framing(eye,aspect)
  if(aspect>=1||t>=101&&t<105.5||t>=111&&t<129)return q
  const weight=smooth((1-aspect)/.58)
  if(t<17||t>=27&&t<38){
    const width=t<17?.99:.86
    const field=2*Math.atan(Math.tan(eye.fov*DEG/2)*width/aspect)/DEG
    q.fov=clamp(Math.max(q.fov,field),q.fov,122)
  }
  if(t>=17&&t<27||t>=78&&t<96||t>=105.5&&t<111||t>=161){
    const aim=t<27?-85.1:-86
    const amount=t>=161?.48:t<27?.82:.76
    q.yaw+=(aim*DEG-q.yaw)*amount*weight
  }
  return q
}
export function framing(camera,aspect){
  const q={...camera}
  if(aspect<1.24){
    const p=1.24-aspect
    q.fov=clamp(q.fov*(1+p*(.46+.49*(1-smooth(q.fov/31)))),Math.min(122,1.44/aspect),122)
  }
  return q
}

// Same Kerr–Schild coordinate time for both cameras. Read the retarded
// image of 8 from the station's own past light cone. Never pass the
// falling lamp directions to the second eye.
export function witness(scene,table,aspect){
  const t=scene.F.t
  const light=lookup(table,t-platform.t).lamps[7]
  const [yaw,pitch]=angles(light.d)
  const width=splitAspect(aspect)
  const move=smooth((scene.F.t+.04)/.08)
  const lens=scene.comfort?83:96-22*move
  const field=2*Math.atan(Math.tan(lens*.5*DEG)/Math.min(1,width))/DEG
  const camera={yaw,pitch,fov:Math.min(field,118),roll:0}
  return {...scene,stationLight:light,remote:{
    F:observatory(t),camera,lamps:[light],companion:false,disk:scene.disk,
    time:scene.time,exposure:1.06,pulse:.106,bloom:scene.bloom,grid:scene.grid,
    trueLight:scene.trueLight,fade:1
  }}
}
