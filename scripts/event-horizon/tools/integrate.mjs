import {solveFall,lookup} from '../src/tables.js'
import {writeFileSync} from 'node:fs'
import {M_SEC} from '../src/kerr.js'
import {spread} from '../src/lantern-paths.js'
console.time('retarded')
const table=solveFall()
console.timeEnd('retarded')
writeFileSync(new URL('../assets/geodesics.f64',import.meta.url),Buffer.from(new Float64Array(table.flat()).buffer))
for(const t of [-3663,-1465,-183,-46,0,54,126,198,234]){
  const d=lookup(table,t/M_SEC)
  console.log(t,spread(d.lamps),d.pg,d.phase*M_SEC)
}
