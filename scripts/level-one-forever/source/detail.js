import * as T from 'three'
import {shape} from './forms.js'
// Concentrate triangles where the waves meet the causeway, and open up
// the spacing gently toward the horizon. Maintain a broad off-axis view.
export function seaMesh(compact=false){
  const width=compact?102:154,depth=compact?78:121
  const g=new T.PlaneGeometry(2,2,width,depth)
  const v=g.attributes.position
  for(let j=0;j<v.count;j++){
    const x=v.getX(j),z=-v.getY(j)
    const px=157*(x*.159+x*x*x*.841)
    const pz=z<0?170*(z*.171+z*z*z*.829):54*(z*.511+z*z*z*.489)
    v.setXYZ(j,px,0,pz+58)
  }
  return g
}
// Keep high-resolution originals for inspection. Alternate meshes share the
// material, transform and animation, including the wake and the moving sea.
export class Detail {
  constructor(compact){
    this.mobile=compact;this.variants=[];this.hide=[];this.reduced=null
  }
  add(object,coarse,ocean=false){
    this.variants.push({object,fine:object.geometry,coarse,ocean})
  }
  rig(root){
    root.traverse(item=>{
      if(!item.isMesh)return
      const g=item.geometry
      if(g===shape('cap')){
        this.add(item,shape('tile'))
      }else if(g===shape('orb_24_18')){
        const d=Math.max(item.scale.x,item.scale.y,item.scale.z)
        if(d<.05)this.hide.push(item)
        else this.add(item,d<.16?shape('orb_8_6'):shape('orb_14_9'))
      }else if(g===shape('pipe_20')){
        this.add(item,shape('pipe_10'))
      }
    })
  }
  update(v,quality,scale){
    // On the crossing a buckle or air valve projects to a few pixels.
    // Keep the sea continuous, and restore all hardware before the lens
    // reaches the keeper. Keep the extra lens subdivisions for the
    // inspection camera. High retains the original full running mesh.
    const walking=!v.fixed&&v.zoom<1.61
    const reduced=walking&&quality!=='fine'
    const oceanLow=reduced&&(quality==='light'||this.mobile||scale<.75)
    if(this.reduced===reduced&&this.oceanLow===oceanLow&&this.walking===walking)return
    this.walking=walking
    this.reduced=reduced;this.oceanLow=oceanLow
    for(const {object,fine,coarse,ocean} of this.variants)object.geometry=(ocean?oceanLow:reduced)?coarse:walking&&fine.travel?fine.travel:fine
    for(const item of this.hide)item.visible=!reduced
  }
  coast(scene){
    this.water=[]
    const paired=new Set(this.variants.map(({object})=>object))
    scene.traverse(node=>{
      if(paired.has(node))return
      const model=node.geometry
      if(model?.underwaterShape)this.water.push({node,model,simple:model.underwaterShape})
    })
  }
  reflected(enabled){
    for(let i=0;i<this.water.length;i++){
      const a=this.water[i]
      a.node.geometry=enabled?a.simple:a.model
    }
  }
  sea(object){
    this.add(object,seaMesh(true),true)
  }
}
