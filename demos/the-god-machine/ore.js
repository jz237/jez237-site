// Spherical, periodic terrain. Densest sampling along the northbound
// path. This is the same lump of oxidised copper from orbit down to the rill.
const {sin,cos,abs,floor,PI}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
function sm(x){x=clamp(x);return x*x*(3-2*x)}
function hash(i,j,k){
 let n=Math.imul(864691,i)^Math.imul(195431993,j)^Math.imul(97500277,k)
 n=Math.imul(n^(n>>>16),0x85ebca6b)
 return ((n^(n>>>12))>>>0)/4294967296
}
function value(x,y,z){
 let i=floor(x),j=floor(y),k=floor(z),a=sm(x-i),b=sm(y-j),c=sm(z-k)
 return (1-c)*((1-b)*(hash(i,j,k)*(1-a)+hash(i+1,j,k)*a)+b*(hash(i,j+1,k)*(1-a)+hash(i+1,j+1,k)*a))+
 c*((1-b)*(hash(i,j,k+1)*(1-a)+hash(i+1,j,k+1)*a)+b*(hash(i,j+1,k+1)*(1-a)+hash(i+1,j+1,k+1)*a))
}
export function seam(t){return .435*sin(4*t+.5)+.214*sin(9*t-.17)+.081*sin(17*t)}
export function assay(x,y,z,theta=Math.atan2(z,y)){
 const run=6.1*x-seam(theta)
 const base=value(5*x+8,y*6,6*z+.5)
 const vein=value(12*x+2.2*base,13*y,13*z)
 const f=value(32*x,32*y+.435*base,32*z-1.2)
 const fine=value(79*x+11,79*y,79*z+.37)
 const d=abs(run)+.16*(vein-.5)
 const wall=sm((d-.39)/.78)
 const ridge=1-abs(vein*2-1)
 let h=.48*base+.21*ridge+.09*f+.03*fine-.33
 // The terraces are actual steps in the silicate layers, not a normal map.
 h=.7*h+.3*floor(h*21)/21
 const rill=sm((d-.093)/.21)
 const rise=(.28+1.09*base+.31*ridge+.26*f)*wall*(1.-.52*sm((d-1.4)/1.37))
 let height=6.04+.079*rill+h*(.205+.8*wall)+rise+.067*(fine-.54)*rill
 return [height,vein,base,wall]
}
export function landmark(theta,edge=0,added=0){
 const x=(seam(theta)+edge)/6.1,f=Math.sqrt(1-x*x),y=f*cos(theta),z=f*sin(theta)
 let r=assay(x,y,z,theta)[0]+added
 return [x*r,y*r,z*r]
}
export function geology(cols=456,rows=618){
 const w=cols+1,n=w*(rows+1),pos=new Float32Array(n*3),ink=new Float32Array(n*3),index=new Uint32Array(cols*rows*6)
 for(let j=0,k=0;j<=rows;j++){
  let b=(j/rows-.5)*2,theta=.52+PI*(.48*b+.52*b*b*b)
  for(let i=0;i<=cols;i++){
   const a=(i/cols-.5)*2,lambda=(.31*a+.69*a*a*a)*PI*.5
   const x=sin(lambda),f=cos(lambda),y=f*cos(theta),z=f*sin(theta)
   let [r,v,b0,d]=assay(x,y,z,theta),at=(j*w+i)
   pos[at*3]=x*r;pos[at*3+1]=y*r;pos[at*3+2]=z*r
   ink[at*3]=v;ink[at*3+1]=b0;ink[at*3+2]=d
   if(i<cols&&j<rows){
    index[k++]=at;index[k++]=at+w;index[k++]=at+1;index[k++]=at+1;index[k++]=at+w;index[k++]=at+w+1
   }
  }
 }
 return {pos,ink,index}
}

// Bake an orthographic sundial into the deposit while the main thread plays.
// Storing penumbra on the rock means no shadow-map swimming over the flight.
export function solar(pos,index){
 const N=1000,scale=N/16.8,depth=new Float32Array(N*N).fill(-99)
 const projected=new Float32Array(pos.length),marks=new Float32Array(pos.length/3)
 const sx=-.714,sy=.643,sz=.278,l=Math.hypot(sx,sy)
 for(let i=0;i<pos.length;i+=3){
  const x=pos[i],y=pos[i+1],z=pos[i+2]
  projected[i]=scale*(sy*x-sx*y)/l+.5*N
  projected[i+1]=scale*(sz*(sx*x+sy*y)/l-l*z)+.5*N
  projected[i+2]=x*sx+y*sy+z*sz
 }
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
  let x=projected[a],y=projected[a+1],u=projected[b],v=projected[b+1],m=projected[c],n=projected[c+1]
  const x0=Math.ceil(Math.min(x,u,m)),x1=Math.floor(Math.max(x,u,m)),y0=Math.ceil(Math.min(y,v,n)),y1=Math.floor(Math.max(y,v,n))
  const d=(u-x)*(n-y)-(v-y)*(m-x)
  if(Math.abs(d)<.0001)continue
  for(let j=y0;j<=y1;j++)for(let k=x0;k<=x1;k++){
   let h=((k-x)*(n-y)-(j-y)*(m-x))/d,g=((u-x)*(j-y)-(v-y)*(k-x))/d
   if(h<0||g<0||h+g>1)continue
   const z=projected[a+2]*(1-h-g)+h*projected[b+2]+g*projected[c+2]
   const off=j*N+k
   if(z>depth[off])depth[off]=z
  }
 }
 for(let i=0;i<pos.length;i+=3){
  let x=Math.round(projected[i]),y=Math.round(projected[i+1]),z=projected[i+2]
  let k=0
  for(let j=-2;j<=2;j++)for(let a=-2;a<=2;a++){
   k+=sm((z-depth[N*(y+j)+x+a]+.096)/.086)
  }
  marks[i/3]=k/25
 }
 return marks
}
