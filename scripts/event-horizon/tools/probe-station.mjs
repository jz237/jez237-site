import {stationTrack,release} from '../src/station.js'
import {decodeTable} from '../src/tables.js'
import {readFileSync} from 'node:fs'
import {angles,DEG} from '../src/kerr.js'
const data=readFileSync(new URL('../assets/geodesics.f64',import.meta.url))
const rows=decodeTable(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
console.log(release)
for(const sign of [-1,1]){
  try{
    const track=stationTrack(rows,sign,sign<0?+(process.argv[2]||6):+(process.argv[3]||43),.125,+(process.argv[4]||.019))
    for(const {offset,images} of track.filter((r,i)=>i%24===0||i===2)){
      const c=images.at(-1)
      console.log(offset.toFixed(1),images.map(p=>angles(p.d).map(x=>(x/DEG).toFixed(1)).join('/')).join(' '),
        'g',images.map(p=>p.g.toFixed(3)).join(' '),'last',c.r.toFixed(3),c.beam.toFixed(3))
    }
  }catch(e){console.log(e.message)}
}
