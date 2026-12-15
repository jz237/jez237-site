// Generate the rocks and their light-space visibility in parallel with the prologue.
import {field} from './regolith.js?v=70'
import {T} from './atelier.js?v=70'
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
import {basin,B,N,step,path} from './geology.js?v=70'
import {grid} from './atelier.js?v=70'
let terrain=basin()
const relief=grid(B,N-1,terrain.heights,-12)
const {center,radius}=relief.boundingSphere
const {array:pos}=relief.attributes.position,{array:norm}=relief.attributes.normal,index=relief.index.array
terrain.surface={pos,norm,index,center:center.toArray(),radius}
terrain.path=path((x,z)=>terrain.heights[Math.round((z+62)/step)*N+Math.round((x+50)/step)])
self.postMessage({terrain},[terrain.heights.buffer,terrain.atlas.buffer,pos.buffer,norm.buffer,index.buffer])
