import {world,bake} from './matter.js'
import {tidal,titan} from './ocean.js'
import {earth,sun,mountain,jupiter,boundary} from './stellar.js'
import {moon,mars,io,frost,dwarf} from './ground.js'
import {saturn} from './saturn.js'
import {nursery,pulsar,galactic} from './cosmos.js'
import {twin,m87,lensing,field} from './horizon.js'
import {web,silence,scatter,shore} from './limit.js'
import {rogue,cities,tides,shell,harvest,arks} from './forges.js'
import {crystal,living,leviathan,fleet,inland} from './life.js'
import {reef,orchard,rain,engine,array,observer} from './witness.js'
import {river,reverse,membrane,horizon,stair,dark} from './chronos.js'
import {between,choir,edge,reply} from './return.js'
import {wander} from './wander.js'
export const scenes=[null,tidal,earth,moon,sun,mars,mountain,jupiter,io,frost,saturn,titan,frost,boundary,dwarf,nursery,nursery,nursery,pulsar,galactic,galactic,galactic,galactic,galactic,m87,lensing,field,web,silence,scatter,shore,rogue,cities,tides,shell,harvest,arks,crystal,twin,living,leviathan,fleet,inland,reef,orchard,rain,engine,array,observer,river,reverse,membrane,horizon,stair,dark,between,choir,web,edge,reply,tidal]
export function build(row,trace){
 let w=world({...row,trace})
 scenes[row.id](w)
 if(w.endless){
    if(w.terrain)clearRidges(w)
    wander(w)
 }
 return w
}

// Varying terrain needs a route, not a frame-by-frame reaction to rocks.
// Inflate an elevation profile in both directions and smooth it, so the
// ascent precedes a summit and has a long, continuous recovery on exit.
function clearRidges(w){
 const hz=12,left=3,n=(w.duration+left)*hz+2
 const curve=bake('clearance',()=>{
   const raw=new Float32Array(n),safe=new Float32Array(n)
   for(let i=0;i<n;i++){
     const t=i/hz-left
     w.update(t,t)
     const {x,y,z}=w.pos
     const h=Math.max(w.terrain(x,z),w.heightOnMesh(x,z))
     const gain=Math.max(0,h+.72-y)
     if(!gain)continue
     const radius=hz*(2.36+gain*.68)
     for(let j=Math.max(0,Math.floor(i-radius));j<Math.min(n,i+radius);j++){
       const g=Math.max(0,1-((i-j)/radius)**2)
       raw[j]=Math.max(raw[j],gain*g*g)
     }
   }
   for(let i=0;i<n;i++){
     for(let j=-7;j<=7;j++)safe[i]+=raw[Math.max(0,Math.min(n-1,i+j))]*(8-Math.abs(j))/64
   }
   return safe
 })
 w.clearance=t=>{
   const f=Math.max(0,Math.min(n-1.001,(t+left)*hz)),i=Math.floor(f)
   return curve[i]+(curve[i+1]-curve[i])*(f-i)
 }
 w.update(0,0)
}
