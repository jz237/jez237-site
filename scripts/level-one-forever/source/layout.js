import * as T from 'three'
// Only rigid batches and yarn call this, before their alternative indices
// are built. Positions stay Float32 even at the closest lens. The fourth
// lane aligns vectors to native four-component GPU formats on D3D.
export function fixedLayout(g){
  const {normal,color,uv}=g.attributes
  if(normal?.itemSize===3){
    const n=normal.array,packed=new Int16Array(normal.count*4)
    for(let j=0,p=0;j<n.length;j+=3,p+=4){
      packed[p]=Math.round(n[j]*32767)
      packed[p+1]=Math.round(n[j+1]*32767)
      packed[p+2]=Math.round(n[j+2]*32767)
    }
    g.setAttribute('normal',new T.BufferAttribute(packed,4,true))
  }
  if(color?.itemSize===3&&typeof Float16Array!=='undefined'){
    // Floating point preserves the emissive beacons above white as well
    // as detail in the darkest folds, where a linear byte loses steps.
    const c=color.array,out=new Float16Array(color.count*4)
    for(let j=0,p=0;j<c.length;j+=3,p+=4){
      out[p]=c[j];out[p+1]=c[j+1];out[p+2]=c[j+2];out[p+3]=1
    }
    g.setAttribute('color',new T.BufferAttribute(out,4))
  }
  if(uv?.itemSize===2){
    // Keep repeating maps (thread turns, timber, the machined metal
    // strips) unmodified. Unit charts have 32 stops per 2K texel.
    const a=uv.array
    for(let i=0;i<a.length;i++)if(a[i]<0||a[i]>1)return g
    const out=new Uint16Array(a.length)
    for(let i=0;i<a.length;i++)out[i]=Math.round(a[i]*65535)
    g.setAttribute('uv',new T.BufferAttribute(out,2,true))
  }
  return g
}
