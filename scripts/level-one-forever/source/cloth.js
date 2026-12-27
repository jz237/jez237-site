// Both cloth grids keep their index, UVs and material. Only the positions
// and the area-weighted normals change. Work on the two float streams in
// place, in the original face order, even for an edge folded back on itself.
export function sew(g){
  const {position,normal}=g.attributes
  const p=position.array,n=normal.array,ix=g.index.array
  n.fill(0)
  for(let j=0;j<ix.length;j+=3){
    const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3
    const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2]
    const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2]
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
    n[a]+=nx;n[a+1]+=ny;n[a+2]+=nz
    n[b]+=nx;n[b+1]+=ny;n[b+2]+=nz
    n[c]+=nx;n[c+1]+=ny;n[c+2]+=nz
  }
  for(let i=0;i<n.length;i+=3){
    const x=n[i],y=n[i+1],z=n[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1)
    n[i]=k*x;n[i+1]=k*y;n[i+2]=k*z
  }
  position.needsUpdate=normal.needsUpdate=true
}
const {sin,cos}=Math
export function ribbon(g,N,W,k,low){
  // Split the travelling wave into static spatial coefficients and a
  // single pair of sine and cosine values for each driving frequency.
  const bias=new Float64Array(W*3),shape=new Float64Array((N+1)*W*4)
  for(let j=0;j<W;j++){
    const u=j/(W-1)
    bias[j*3]=(low?[-.06,-.045,.084,.1][j]:u*.176-.081)*(k?.76:1)
    if(low)continue
    bias[j*3+1]=.018*cos(u*3)
    bias[j*3+2]=.018*sin(u*3)
    for(let i=0;i<=N;i++){
      const a=i/N,p=(i*W+j)*4,b=a*6-u*4.8
      shape[p]=.05*sin(Math.PI*u)*a**6
      shape[p+1]=.024*sin(b)
      shape[p+2]=.024*cos(b)
      shape[p+3]=.006*cos(a*8+u*15)
    }
  }
  return (t,moving,fall)=>{
    const p=g.attributes.position.array
    const c=cos(t*2.3),s=sin(t*2.3),ct=cos(t),st=sin(t)
    const drift=low?0:.12*cos(t*2.1+k)*(1-moving)**2
    const lag=k*.27
    const length=(.76+.64*moving)*(k?.73:1),luff=.1*sin(t*2.9)
    for(let i=0,r=0,d=0;i<=N;i++){
      const a=i/N
      const wave=.16*sin(a*6.6-t*6+lag)+.048*sin(10*a-t*10.8)+luff
      const y=-fall*a*a+wave*a-.11*k*a
      const z=.07+.12*a*sin(a*6+t*3.8)-a*.27*k+a*drift
      for(let j=0;j<W;j++,r+=3,d+=4){
        const b=j*3,off=bias[b]
        const flex=shape[d+1]*c+shape[d+2]*s+shape[d+3]+a*(bias[b+1]*ct-bias[b+2]*st)
        p[r]=-a*length+off*.4*a+shape[d]
        p[r+1]=y+off+flex*.21
        p[r+2]=z+.06*off+flex
      }
    }
    sew(g)
  }
}
