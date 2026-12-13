import {T,V,PI,TAU,sin,cos} from './core.js'
// Bake the material folds in local space. Contraction remains a transform; the scanner and observed
// surface share the very same indexed vertex buffer at every point in the performance.
export function chamberShell(kind=0){
 const geo=new T.SphereGeometry(1,kind?104:72,kind?66:54),p=geo.attributes.position,st=geo.attributes.uv
 for(let i=0;i<p.count;i++){
   let a=st.getX(i)*TAU,b=st.getY(i)*PI
   let f=kind?.088*sin(16*a+1.3*sin(b*3)):.036*sin(8*a+b*4)+.018*cos(15*b+3*a)
   let r=1.+f*sin(b),x=p.getX(i)*r,z=p.getZ(i)*r
   p.setXYZ(i,x+.056*sin(b*4)*sin(b),p.getY(i)*r+.1*Math.abs(z)**3,z)
 }
 geo.computeVertexNormals()
 return geo
}
// Intersect a world plane with a transformed shell. Plane tests are done in local coordinates.
// Per-vertex signed distances are shared across incident triangles.
const scratch=new WeakMap()
export function cutMesh(geometry,matrix,n,d,emit){
 let h=V().setFromMatrixPosition(matrix),dist=h.dot(n)-d
 let a=V().setFromMatrixColumn(matrix,0).dot(n),b=V().setFromMatrixColumn(matrix,1).dot(n),c=V().setFromMatrixColumn(matrix,2).dot(n)
 if(Math.abs(dist)>1.31*Math.hypot(a,b,c))return 0
 const p=geometry.attributes.position,index=geometry.index.array
 if(!scratch.has(geometry))scratch.set(geometry,new Float64Array(p.count))
 const signed=scratch.get(geometry)
 for(let i=0;i<p.count;i++)signed[i]=a*p.getX(i)+b*p.getY(i)+c*p.getZ(i)+dist
 let count=0
 function intersect(i,j){
   let t=signed[i]/(signed[i]-signed[j])
   return V(p.getX(i)+(p.getX(j)-p.getX(i))*t,p.getY(i)+(p.getY(j)-p.getY(i))*t,p.getZ(i)+(p.getZ(j)-p.getZ(i))*t).applyMatrix4(matrix)
 }
 for(let k=0;k<index.length;k+=3){
   let i=index[k],j=index[k+1],l=index[k+2]
   let u=signed[i]<0,v=signed[j]<0,w=signed[l]<0
   if(u===v&&v===w)continue
   if(u===v)emit(intersect(i,l),intersect(j,l))
   else if(v===w)emit(intersect(i,j),intersect(i,l))
   else emit(intersect(i,j),intersect(j,l))
   count++
 }
 return count
}
