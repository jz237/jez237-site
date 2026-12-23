// Row lengths are in words. Differencing operates on the bit patterns of
// the doubles and floats. All original sample bits survive the round trip.
export const tables=[
  {file:'geodesics.f64',Type:globalThis.BigUint64Array,stride:52,order:6},
  {file:'approach.f64',Type:globalThis.BigUint64Array,stride:52,order:5},
  {file:'station.f64',Type:globalThis.BigUint64Array,stride:59,order:6},
  {file:'spectra.f32',Type:Uint32Array,stride:4,order:3},
  {file:'instrument.pcm',Type:Uint16Array,stride:1,order:4}
]
export function unpack(buffer){
  const source=new Uint8Array(buffer),header=new DataView(buffer)
  let pos=0
  const files={}
  for(const {file,Type,stride,order} of tables){
    const pitch=Type.BYTES_PER_ELEMENT*stride
    const rows=header.getUint32(pos,true)
    pos+=4
    if(!rows||pos+rows*pitch>source.length)throw Error('Incomplete '+file)
    const bytes=new Uint8Array(rows*pitch)
    for(let j=0;j<pitch;j++)for(let i=0;i<rows;i++)bytes[i*pitch+j]=source[pos++]
    const words=new Type(bytes.buffer)
    if(Type===Uint16Array){
      for(let i=0;i<words.length;i++)words[i]=(words[i]>>>1)^-(words[i]&1)
    }
    for(let k=0;k<order;k++)for(let i=stride;i<words.length;i++)words[i]+=words[i-stride]
    files[file]=bytes.buffer
  }
  if(pos!==source.length)throw Error('Unknown data format')
  return files
}
export async function loadData(build){
  if(typeof DecompressionStream==='function'&&globalThis.BigUint64Array){
    try{
      const response=await fetch('./flight.bin?v='+build)
      if(response.ok){
        const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
        return unpack(await new Response(stream).arrayBuffer())
      }
    }catch{
      // A stale or interrupted download can still use the original files.
    }
  }
  const entries=await Promise.all(tables.map(async({file})=>{
    const res=await fetch('./'+file+(file==='spectra.f32'?'?v=3':''))
    if(!res.ok)throw Error('Unavailable data file '+file)
    return [file,await res.arrayBuffer()]
  }))
  return Object.fromEntries(entries)
}
