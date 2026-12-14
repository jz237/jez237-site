// Local remeshing for the three foreground workers. Keep the boundary at the
// sleeve and the webs of the fitted model. Rebuild the high-curvature areas
// in bone coordinates so that the same construction fits different hands.
import {T,V,s,clamp,rng,shader} from './stage.js'
const digits=['index','middle','ring','pinky','thumb']
const bell=x=>Math.exp(-x*x)
const unit=v=>v.normalize()
function blueprint(side,r,end){
 const wrist=r['hand_'+side],origin=k=>r[k+'_01_'+side]
 const radial=unit(origin('index').clone().sub(origin('pinky')))
 const long=unit(origin('middle').clone().sub(wrist))
 const back=unit(radial.clone().cross(long)).multiplyScalar(side==='l'?1:-1)
 const mm=1000*.1065/origin('middle').distanceTo(wrist)
 const shapes=digits.map((key,d)=>{
  const ids=[1,2,3].map(i=>key+'_0'+i+'_'+side)
  const joints=ids.map(k=>r[k]).concat(end[ids[2]])
  const thumb=d===4
  const bones=ids.map((_,k)=>{
   const start=joints[k],tangent=joints[k+1].clone().sub(start)
   const length=tangent.length()*mm
   tangent.normalize()
   const nail=thumb?radial.clone().addScaledVector(back,.13):back.clone()
   const across=unit(nail.cross(tangent)),dorsal=tangent.clone().cross(across)
   return {start,tangent,dorsal,across,length}
  })
  return {joints,bones,thumb,width:[5.39,5.72,5.32,4.09,6.87][d],d}
 })
 return {mm,wrist,back,radial,long,shapes}
}
export function sculpt(g,names,r,end,refine){
 const hands={l:blueprint('l',r,end),r:blueprint('r',r,end)}
 const bones=names.map(k=>{
  let side=hands[k.at(-1)]
  if(!side)return null
  const [name,id]=k.split('_'),f=digits.indexOf(name)
  if(name==='hand')return {side}
  if(f<0)return null
  return {side,digit:side.shapes[f],j:Number(id)-1}
 })
 const local=V(),n=V(),p=V(),a=V(),v=V()
 function remesh(tips){
  const {skinIndex,position,normal}=g.attributes
  const mask=new Uint8Array(position.count)
  for(let i=0;i<mask.length;i++){
   const item=bones[skinIndex.getX(i)]
   if(!item)continue
   if(!tips){mask[i]=1;continue}
   if(item.j!==2)continue
   const b=item.digit.bones[2]
   const front=n.fromBufferAttribute(normal,i).dot(b.dorsal)
   mask[i]=front>.12&&p.fromBufferAttribute(position,i).sub(b.start).dot(b.tangent)*item.side.mm>5?1:0
  }
  refine(g,mask)
 }
 remesh(false)
 remesh(true)
 const {position,normal,skinIndex}=g.attributes
 const surface=new Float32Array(4*position.count)
 let plates=0,points=0
 for(let i=0;i<position.count;i++){
  const info=bones[skinIndex.getX(i)]
  if(!info)continue
  const {side,digit,j}=info,{mm,wrist,back,long,radial}=side
  p.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i).normalize()
  local.copy(p).sub(wrist).multiplyScalar(mm)
  const y=local.dot(radial),z=local.dot(long),up=n.dot(back)
  const dorsal=s(.04,.86,up),palm=s(.04,.91,-up)
  let move=0,groove=0
  // Extensor tendons fan out from a narrow wrist to separate metacarpals.
  if(z>0&&z<130){
   for(let f=0;f<4;f++){
    let m=side.shapes[f].joints[0]
    v.copy(m).sub(wrist).multiplyScalar(mm)
    const t=clamp(z/v.dot(long)),delta=y-v.dot(radial)*(.31+.69*t)
    const run=s(2,28,z)*(1-s(85,113,z))
    move+=dorsal*run*(.89*bell(delta/3.6)-.28*bell((delta-5.1)/3.6))
    move+=dorsal*1.31*bell(p.distanceTo(m)*mm/9)
   }
   // Thenar pad, heel of the palm and the creases where fingers fold.
   const web=bell((y-22)/18)*bell((z-52)/28)
   const arch=bell((y+24)/13)*bell((z-56)/31)
   const life=z-81+.31*y+.005*y*y
   move+=palm*(1.18*web+.72*arch-.43*bell(life/1.7))
   groove+=palm*.62*bell(life/2.2)*bell(y/43)
   move-=.53*bell((z-6+.04*y)/2)*palm
  }
  if(digit){
   const {bones:axis,width:w,thumb}=digit
   const b=axis[j]
   v.copy(p).sub(b.start).multiplyScalar(mm)
   const along=v.dot(b.tangent),h=v.dot(b.dorsal)
   const face=s(-.05,.87,n.dot(b.dorsal))
   const pad=s(.1,.9,-n.dot(b.dorsal))
   const u=along/b.length
   // Taper between joints. The bony crest and the compressible palmar pad
   // have separate cross sections. Preserve the web at the base.
   const shaft=s(0,.33,u)*(1-s(.66,1,u))
   move-=shaft*(.56+.21*face)*(j===0?.77:j===1?1:.38)
   if(j===2)move+=.62*pad*bell((u-.63)/.25)
   for(let k=1;k<=2;k++){
    const joint=axis[k]
    a.copy(p).sub(joint.start).multiplyScalar(mm)
    if(a.lengthSq()>395)continue
    let dist=a.dot(joint.tangent)+.45*Math.sin(a.dot(joint.across)*.39)
    const jointMask=bell(a.length()/(w*2.65))
    const incision=bell(dist/1.04)+.58*bell((dist+2.6)/.87)
    move+=jointMask*((.54+.26*face)*bell(dist/5.75)-.49*incision)
    groove+=incision*jointMask*(.47+.25*face+.16*pad)
   }
   if(j===2){
    // A curved integrated nail plate. Cross section is flattened over the
    // bed with a recessed fold, raised cuticle and thin projecting free edge.
    const across=v.dot(b.across)/w
    const apex=thumb?.667:.688
    const ratio=(along-b.length*apex)/(w*1.22)
    const ny=ratio+.067*across*across
    const nx=across*(1+.055*ny)
    const field=(nx**4+ny**4)**.25
    const sideMask=s(.06,.47,h/w)*s(-.19,.43,n.dot(b.dorsal))
    const nail=(1-s(.92,1.055,field))*sideMask
    const seat=s(.91,1.15,field)*(1-s(1.15,1.46,field))*sideMask
    const rim=bell((field-1.051)/.085)*sideMask
    const ramp=s(.62,1,ny)
    move+=seat*.32-rim*.35
    if(nail>0){
     const bed=(thumb?.62:.75)*w+.43-.81*nx*nx-.22*ny*ny+.31*ramp
     const lift=clamp(bed-h,-1.11,1.26)
     p.addScaledVector(b.dorsal,nail*(lift+.35)/mm)
     plates++
    }
    if(field<2.7&&sideMask>0){
     surface[4*i]=nx;surface[4*i+1]=ny
     surface[4*i+2]=sideMask
    }else if(pad>.1){
     surface[4*i]=across;surface[4*i+1]=ratio;surface[4*i+2]=-pad
    }
   }
  }
  p.addScaledVector(n,move/mm).toArray(position.array,3*i)
  surface[4*i+3]=groove
  points++
 }
 // Average the new surface normal with the original at UV seams, leaving
 // the face and the sleeve junction untouched.
 const previous=normal.array.slice()
 g.computeVertexNormals()
 for(let i=0;i<normal.count;i++){
  const b=bones[skinIndex.getX(i)]
  const blend=b?(b.j===2?.72:.5):0
  v.fromArray(previous,i*3).lerp(n.fromBufferAttribute(normal,i),blend).normalize().toArray(normal.array,i*3)
 }
 g.setAttribute('cuticle',new T.BufferAttribute(surface,4))
 g.userData.sculpt={points,plates}
}

// Anchor tapered individual strands at covered points on the hair surface.
// Positions are relative to the head bone, with a shared rest mesh per actor.
export function comb(piece,head,tex,eyes,name){
 if(!piece.strands){
  const {position,normal,uv}=piece.geometry.attributes,tri=piece.geometry.index.array
  const canvas=document.createElement('canvas'),image=tex.image
  const w=canvas.width=image.width,h=canvas.height=image.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0)
  const pixels=ctx.getImageData(0,0,w,h).data
  const strand=rng(503+name.charCodeAt(0)*71)
  const xyz=[],tint=[],normals=[],coords=[],index=[]
  const sample=(buf,k)=>V().fromBufferAttribute(buf,k)
  const c=new T.Color(parseInt(piece.tint,16))
  for(let j=0;j<3700;j++){
   const i=3*Math.floor(strand()*tri.length/3),a=tri[i],b=tri[i+1],d=tri[i+2]
   const u=Math.sqrt(strand()),v=strand()*u
   const interp=buf=>sample(buf,a).multiplyScalar(1-u).addScaledVector(sample(buf,b),u-v).addScaledVector(sample(buf,d),v)
   const root=interp(position),normal0=interp(normal).normalize()
   if(root.y<eyes.y-.047||Math.abs(root.x)>.114)continue
   const pixel=k=>uv[k](a)*(1-u)+uv[k](b)*(u-v)+uv[k](d)*v
   const s0=Math.floor(pixel('getX')*w),s1=Math.floor(pixel('getY')*h)
   if(!(pixels[4*(s0+w*s1)+3]>158))continue
   if(root.clone().sub(eyes).dot(normal0)<-.013)continue
   const axis=V(-root.x*2+.49*(strand()-.5),.12+.57*(strand()-.5)+Math.min(0,(root.z-eyes.z+.055)*12),-1)
   axis.addScaledVector(normal0,-axis.dot(normal0)).normalize()
   const across=axis.clone().cross(normal0).normalize()
   const length=.006+.022*strand(),thickness=.00024+.00034*strand()
   const loose=strand()<.069,arch=(loose?.0047:.0016)*(.39+.61*strand())
   const curl=(strand()-.5)*.006,color=c.clone().multiplyScalar(.41+1.25*strand())
   root.sub(head)
   for(let i=0;i<=5;i++){
    let p=i/5,id=xyz.length/3
    const center=root.clone().addScaledVector(axis,length*p)
     .addScaledVector(normal0,.00022+arch*Math.sin(Math.PI*p)-.005*p*p+Number(loose)*.004*p*p)
     .addScaledVector(across,curl*p*p)
    for(const k of [-1,1]){
     xyz.push(...center.clone().addScaledVector(across,k*thickness*(.95-.91*p)).toArray())
     tint.push(...color.toArray());normals.push(...normal0.toArray());coords.push(k,p)
    }
    if(i<5)index.push(id,id+1,id+2,id+1,id+3,id+2)
   }
  }
  const geo=piece.strands=new T.BufferGeometry()
  for(let [k,array,n] of [['position',xyz,3],['normal',normals,3],['tint',tint,3],['uv',coords,2]])geo.setAttribute(k,new T.Float32BufferAttribute(array,n))
  geo.setIndex(index)
 }
 const material=shader(`
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  float rim=pow(max(0.,1.-abs(dot(n,v))),2.);
  float visibility=1.-smoothstep(1.46,3.32,distance(cameraPosition,P));
  float alpha=(.67-.37*st.y)*(1.-.44*abs(st.x))*visibility;
  gl_FragColor=vec4(fog(C*lightAt(n)+vec3(.022,.017,.012)*rim),alpha);
 }`,{},{transparent:true,depthWrite:false})
 const mesh=new T.Mesh(piece.strands,material)
 mesh.name='Combed strands'
 return mesh
}
