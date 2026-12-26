import {Journey} from '../source/world.js'
import {runPlayer} from './path.mjs'
let s=new Journey(),run=runPlayer(process.argv.includes('hunt')),dt=1/120
let last='',fall=0
for(let f=0;f<120*130;f++){
 let {axis,jump,held,era}=run(s)
 if(s.phase==='start'&&axis)s.start()
 if(era!=null)s.setEra(era,era===-1?'auto':'dial')
 if(jump)s.jump()
 s.tick(dt,axis,held)
 let h=s.hero
 let next=[s.phase,h.feet,h.carry,h.jumps,!!s.sink].join(' ')
 if(next!==last){console.log(s.time.toFixed(1),next,h.x.toFixed(2),h.y.toFixed(2),s.gates,s.stars);last=next}
 if(s.falls>1||s.phase==='end')break
}
console.log(s.save(),s.phase,s.hero)
