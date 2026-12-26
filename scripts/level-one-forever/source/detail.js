import * as T from 'three'
import {shape} from './forms.js'
// Keep high-resolution originals for inspection. Alternate meshes share the
// material, transform and animation, including the wake and the moving sea.
export class Detail {
  constructor(compact){
    this.mobile=compact;this.variants=[];this.hide=[];this.reduced=null
  }
  add(object,coarse){
    this.variants.push({object,fine:object.geometry,coarse})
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
    const reduced=v.zoom<1.61&&(quality==='light'||quality!=='fine'&&(this.mobile||scale<.75))
    if(this.reduced===reduced)return
    this.reduced=reduced
    for(const {object,fine,coarse} of this.variants)object.geometry=reduced?coarse:fine
    for(const item of this.hide)item.visible=!reduced
  }
  sea(object){
    const g=new T.PlaneGeometry(314,224,this.mobile?112:132,this.mobile?84:99)
    g.rotateX(-Math.PI/2)
    this.add(object,g)
  }
}
