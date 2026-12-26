import * as T from 'three'
import {mesh} from './forms.js'
import {fullV} from './sea.js'

// Sample the lens only after the camera comes to rest. A single image stores
// the running average. Never reuse a sample across input, poses or focus moves.
export class Still{
  constructor(small,qualityFloat){
    this.limit=small?8:16
    this.result=new T.WebGLRenderTarget(1,1,{
      type:small||!qualityFloat?T.UnsignedByteType:T.HalfFloatType,
      depthBuffer:false,stencilBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter
    })
    this.output=new T.Scene()
    const mat=new T.ShaderMaterial({
      uniforms:{print:{value:this.result.texture}},
      vertexShader:fullV,
      fragmentShader:'varying vec2 vUv; uniform sampler2D print; void main(){gl_FragColor=vec4(texture2D(print,vUv).rgb,1.);}',
      depthTest:false,depthWrite:false
    })
    mesh(this.output,'plane',mat).frustumCulled=false
    this.reset()
  }
  reset(){this.count=0;this.active=false;this.key=''}
  begin(d,s){
    const v=d.view
    if(!v.fixed||!v.settled||!d.stages[4]||v.compare||s.era!==4||v.zoom<1.14||d.quality==='light'||d.scale<.64){
      this.reset();return
    }
    this.active=true
    const key=[s.time,s.phase,s.night,v.subject,v.zoom,v.peekX,v.peekY,v.orbit,v.pitch,
      v.manualFocus,v.focusX,v.focusY,v.blur,v.reduce,d.w,d.h,d.scale,d.quality].join(':')
    if(this.key!==key){
      this.key=key;this.count=0
      this.result.setSize(d.w,d.h)
    }
    if(this.count===this.limit){
      this.show(d);return true
    }
    this.count++
  }
  sample(d,stage,s){
    if(!this.active)return
    const c=stage.camera,v=d.view,n=this.count
    const jx=(.5+n*.754877666)%1-.5,jy=(.5+n*.569840296)%1-.5
    const m=c.projectionMatrix.elements
    m[8]+=jx*2/d.modernRT.width
    m[9]+=jy*2/d.modernRT.height
    // Small off-axis aperture with the same focal plane for every ray.
    // The broader circle of confusion is integrated by the depth filter.
    if(v.blur&&!v.manualFocus){
      const arm=v.height/(2*Math.tan(c.fov*Math.PI/360))
      const focus=d.negative.focusDistance(v,s,arm)
      const r=.0057*v.height*focus/arm*Math.sqrt((n*.618033989)%1)
      const dx=r*Math.cos(2.39996*n),dy=r*Math.sin(2.39996*n)
      c.translateX(dx);c.translateY(dy)
      m[8]-=dx*m[0]/focus;m[9]-=dy*m[5]/focus
    }
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  }
  composite(d){
    const r=d.r,n=this.count,mat=d.quad.material
    const a=2.3999632*n+.261799
    d.u.shutter.value.set(1/n,Math.cos(a),Math.sin(a),n)
    r.setRenderTarget(this.result)
    // Source alpha is 1/n. The old image contributes (n-1)/n.
    mat.transparent=true
    r.autoClear=n===1
    r.render(d.scene,d.ortho)
    r.autoClear=true;mat.transparent=false
    d.u.shutter.value.set(1,.965926,.258819,0)
    this.show(d)
  }
  show(d){
    d.r.setRenderTarget(null)
    d.r.render(this.output,d.ortho)
  }
}
