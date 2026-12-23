import {gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {tables} from '../src/data.js'

// Take finite differences in the unsigned bit patterns, modulo the word
// size. No floating-point operations touch the bits of a photon table.
export function packData(dir){
  const chunks=[]
  for(const {file,Type,stride,order} of tables){
    const bytes=new Uint8Array(readFileSync(resolve(dir,file)))
    const words=new Type(bytes.buffer)
    if(words.length%stride)throw Error('Incomplete data row in '+file)
    for(let k=0;k<order;k++){
      for(let i=words.length-1;i>=stride;i--)words[i]-=words[i-stride]
    }
    // Fold small negative and positive PCM residuals next to zero.
    if(Type===Uint16Array){
      const signed=new Int16Array(bytes.buffer)
      for(let i=0;i<words.length;i++)words[i]=(signed[i]<<1)^(signed[i]>>15)
    }
    const pitch=stride*Type.BYTES_PER_ELEMENT
    const rows=bytes.length/pitch
    const chunk=Buffer.alloc(bytes.length+4)
    chunk.writeUInt32LE(rows,0)
    for(let j=0;j<pitch;j++)for(let i=0;i<rows;i++)chunk[4+j*rows+i]=bytes[i*pitch+j]
    chunks.push(chunk)
  }
  const output=gzipSync(Buffer.concat(chunks),{level:9})
  output[9]=255 // Platform-independent OS byte
  return output
}
