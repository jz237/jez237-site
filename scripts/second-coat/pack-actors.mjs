// Keep the glTF originals lossless. Compress position and UV data for the offline build.
// Z offsets stay below 0.04 mm. First differences let DEFLATE compress the smooth surfaces.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
const directory=fileURLToPath(new URL('./assets/people/',import.meta.url))
const load=key=>readFileSync(directory+key)
const wardrobe={},cast={}
for(let file of readdirSync(directory).filter(n=>n.endsWith('.gltf')).sort()){
 const data=JSON.parse(load(file))
 const raw=load(data.buffers[0].uri)
 for(let {uri} of data.images)if(!wardrobe[uri])wardrobe[uri]='data:image/'+(uri.endsWith('.png')?'png':'jpeg')+';base64,'+load(uri).toString('base64')
 const list=[]
 let size=0
 function add(b){
  if(size%4){let pad=4-size%4;size+=pad;list.push(Buffer.alloc(pad))}
  const start=size;list.push(b);size+=b.length
  return start
 }
 function block(i){
  let {byteOffset:o=0,byteLength:s}=data.bufferViews[i]
  return raw.subarray(o,o+s)
 }
 const access=(id,step=0)=>{
  const a=data.accessors[id]
  let buf=block(a.bufferView)
  if(!step)return add(buf)
  let n=buf.length/4,vals=new Float32Array(buf.buffer,buf.byteOffset,n)
  let out=step===127?new Int8Array(n):new Int16Array(n),width=a.type==='VEC2'?2:3
  for(let c=0;c<width;c++){
   let m=0
   for(let i=c;i<n;i+=width){
    let v=Math.round(vals[i]*step)
    if(step!==127&&Math.abs(v)>32767)throw Error('Value exceeds packed range '+file+' '+v)
    out[i]=v-m;m=v
   }
  }
  return add(Buffer.from(out.buffer))
 }
 let rig=data.skins[0].joints.map(j=>{
  let n=data.nodes[j],par=data.nodes.findIndex(x=>x.children?.includes(j))
  return [n.name,par-1,n.translation,n.extras?.end]
 })
 let pieces=data.meshes.map(m=>{
  let p=m.primitives[0],a=p.attributes,mat=data.materials[p.material]
  let tex=t=>t&&data.images[data.textures[t.index].source].uri
  let shapes={}
  for(let [i,k] of (m.extras?.targetNames||[]).entries()){
   const s=data.accessors[p.targets[i].POSITION].sparse
   if(s)shapes[k]=[s.count,add(block(s.indices.bufferView)),add(block(s.values.bufferView))]
  }
  return {name:m.name,...mat.extras,map:tex(mat.pbrMetallicRoughness.baseColorTexture),relief:tex(mat.normalTexture),
   count:data.accessors[a.POSITION].count,length:data.accessors[p.indices].count,tri:access(p.indices),
   pos:access(a.POSITION,15600),uv:access(a.TEXCOORD_0,30000),normal:access(a.NORMAL,127),joints:access(a.JOINTS_0),weights:access(a.WEIGHTS_0),occlusion:a.COLOR_0!==undefined?access(a.COLOR_0):-1,shapes}
 })
 cast[file.split('.')[0]]={rig,pieces,details:data.extras,packet:gzipSync(Buffer.concat(list),{level:8}).toString('base64')}
}
for(let [file,data] of [['players',cast],['wardrobe',wardrobe]]){
 let src='window.'+file+'='+JSON.stringify(data)
 if(src.length>24000000)throw Error(file+' exceeds the deploy limit')
 writeFileSync(new URL('./'+file+'.js',import.meta.url),src)
}
