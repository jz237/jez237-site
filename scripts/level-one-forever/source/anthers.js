import * as T from 'three'
import {group} from './forms.js'
import {seedRandom} from './world.js'

// The grains on the flower and the grains sticking to the visitor share a
// shell. Keep their positions relative to the stem and the face separately.
export function grains(w,parent,flower,head){
  if(!flower.anthers)return
  const r=seedRandom(35711)
  const stem=group(parent,...flower)
  stem.scale.setScalar(.001)
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.739,flatShading:true})
  const g=new T.IcosahedronGeometry(1,0)
  const pose=new T.Object3D(),v=new T.Vector3(),hue=new T.Color()
  function spray(at,n){
    const dust=new T.InstancedMesh(g,mat,n)
    dust.count=0;dust.receiveShadow=true
    at.add(dust)
    const colors=['#f2b22a','#ffce45','#d18d0b','#ffda52','#e29120','#ffcc17','#f6b801','#ffd65e']
    return (x,y,z,d)=>{
      pose.position.set(x,y,z)
      pose.rotation.set(r()*3,r()*3,r()*3)
      pose.scale.set(d,d*(.661+.274*r()),d*(.83+.41*r()))
      pose.updateMatrix()
      dust.setMatrixAt(dust.count,pose.matrix)
      hue.set(colors[Math.floor(8*r())]).multiplyScalar(.74+.61*r())
      dust.setColorAt(dust.count++,hue)
    }
  }
  const count=w.detail.mobile?83:166
  const set=spray(stem,count*flower.anthers.length)
  const spin=new T.Euler()
  for(const {tip,angle,w,lean,tilt} of flower.anthers){
    const a=tip.map((x,i)=>(x-flower[i])*1000)
    spin.set(lean,tilt,angle)
    for(let j=0;j<count;j++){
      const q=(r()*2.-1.)*.993
      const arch=Math.sqrt(Math.max(0,1.-q*q))
      const side=r()<.5?1:-1
      const theta=(r()**2)*3.88-.97
      const bulb=.371+.05*r()
      v.set(side*(.215+Math.sin(theta)*arch*.277),q*.618,.097+Math.cos(theta)*arch*bulb)
      v.multiplyScalar(1000*w).applyEuler(spin)
      set(a[0]+v.x,a[1]+v.y,a[2]+v.z,.018+.036*r()**1.78)
    }
  }
  const fleck=spray(head,300)
  for(let i=0;i<70;i++){
    const a=6.283*r(),z=r()*.86
    const f=Math.sqrt(1-z*z)
    const x=.12+2.367*Math.cos(a)*f,y=2.45*Math.sin(a)*f
    if(x>1.27||y>1.4||((x+.69)**2/1.4+(y-.48)**2/2.41<1.11&&z>.49))continue
    const n=1+Math.floor(3.91*r())
    for(let j=0;j<n;j++)fleck(x+.138*(r()-.5),y+.114*(r()-.5),2.369*z+.051*r(),.014+.032*r())
  }
  w.dynamic.push(()=>{stem.visible=head.visible})
}
