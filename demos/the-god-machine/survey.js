// Generate the rocks and their light-space visibility in parallel with the prologue.
import {field} from './regolith.js?v=60'
import {T} from './atelier.js?v=60'
const scene=new T.Scene,transfer=[]
field(scene,{})
const bodies=scene.children.map(o=>{
 const attributes={}
 for(const [name,a] of Object.entries(o.geometry.attributes)){
 attributes[name]=[a.array,a.itemSize,a.isInstancedBufferAttribute]
 transfer.push(a.array.buffer)
 }
 const matrix=o.instanceMatrix?.array
 if(matrix)transfer.push(matrix.buffer)
 return {attributes,matrix,count:o.count}
})
self.postMessage(bodies,transfer)
import {basin} from './geology.js?v=60'
let terrain=basin()
self.postMessage({terrain},[terrain.heights.buffer,terrain.atlas.buffer])
