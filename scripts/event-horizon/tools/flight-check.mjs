import {Voyage} from '../src/course.js'
import {readFileSync} from 'node:fs'
import {decodeTable} from '../src/tables.js'
import {DEG,angles,toDir} from '../src/kerr.js'
const read=(p,n)=>decodeTable(readFileSync(new URL('../assets/'+p+'.f64',import.meta.url)).buffer,n)
const rows=read('geodesics')
const tables={approach:read('approach'),station:read('station',59)}
for(const [point,mode,speed,steps,firing] of [
  [360,'fall',60,280],[373,'hover',60,125],[420,'ship',1,320,[0,0,-1]],[592,'ship',1,120,[0,0,-1]],
  [433,'ship',1,440,[-.2,.85,.3]],[635,'ship',1,520,[0,0,1]],
  [250,'hover',60,40],[290,'orbit',60,160],[15,'ship',10,40,[0,0,-1]],[678,'fall',60,80]
]){
  const v=new Voyage(rows,tables);v.start('film',point)
  v.fork(mode);v.speed=speed
  if(v.free.F.r>1.61)v.addDrop()
  let dropped=0,images=0,bad=0,total=0,samples=[],shown,peak=null
  for(let i=0;i<steps && !v.ended;i++){
    const start=performance.now(),r=v.free.F.r
    v.advance(1/60,firing||null)
    const s=v.scene()
    const ms=performance.now()-start
    samples.push(ms)
    if(r<=1.6&&s.F.r>r)bad++
    if(s.lamps.filter(l=>!l.n).length<7)images++
    shown=s.lamps.find(l=>l.n)
    if(v.customDrops.length&&!shown)dropped++
    if(shown)peak=Math.max(peak,shown.g)
    total++
  }
  const stat=samples.sort((a,b)=>a-b)
  console.log(point,mode,speed,'r',v.free.F.r.toFixed(4),'burn reversals',bad,'missed',dropped,images,'of',total,'ms',stat[total>>1]?.toFixed(1),stat[Math.floor(total*.95)]?.toFixed(1),'peak',peak?.toFixed(2))
}
