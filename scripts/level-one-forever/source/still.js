import * as T from 'three'
import {mesh} from './forms.js'
import {fullV} from './sea.js'
import {splitId} from './prints.js'

// Sample the lens only after the camera comes to rest. A single image stores
// the running average. Never reuse a sample across input, poses or focus moves.
export class Still{
  constructor(small,qualityFloat){
    this.limit=small?8:16
    this.linear=!small&&qualityFloat
    this.projection=new T.Matrix4()
    this.position=new T.Vector3()
    this.result=new T.WebGLRenderTarget(1,1,{
      type:small||!qualityFloat?T.UnsignedByteType:T.HalfFloatType,
      depthBuffer:false,stencilBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter
    })
    this.output=new T.Scene()
    this.region=new T.Vector3(0,0,1)
    this.raw={value:false}
    const mat=new T.ShaderMaterial({
      uniforms:{raw:this.raw,region:{value:this.region},print:{value:this.result.texture},linearPrint:{value:this.linear}},
      vertexShader:fullV,
      fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D print;
        uniform bool linearPrint,raw;
        uniform vec3 region;
        vec3 readAt(vec2 p){
          vec3 sampleValue=texture2D(print,p).rgb;
          return linearPrint?sqrt(max(vec3(0.),sampleValue)):sampleValue;
        }
        void main(){
          vec2 texel=1./vec2(textureSize(print,0));
          vec2 u=vec2(texel.x,0.),v=vec2(0.,texel.y);
          vec2 q=vUv*region.z+region.xy;
          if(raw){gl_FragColor=texture2D(print,q);return;}
          vec3 c=readAt(q),n=readAt(q+v),s=readAt(q-v),e=readAt(q+u),w=readAt(q-u);
          vec3 top=max(c,max(max(n,s),max(e,w)));
          vec3 bottom=min(c,min(min(n,s),min(e,w)));
          vec3 delta=c-.25*(n+s+e+w);
          // Recover local contrast lost to pixel integration. Limit the
          // correction at silhouettes, points of light and black edges.
          float range=dot(top-bottom,vec3(.24,.69,.07));
          float gain=(1.-smoothstep(.064,.31,range))*.61;
          vec3 clean=c+clamp(delta*gain,vec3(-.029),vec3(.029));
          gl_FragColor=vec4(clamp(clean,bottom-.012,top+.012),1.);
        }`,
      depthTest:false,depthWrite:false
    })
    mesh(this.output,'plane',mat).frustumCulled=false
    this.reset()
  }
  reset(){this.count=0;this.active=false;this.key='';this.strips=0;this.part=null;this.cutting=false}
  prepare(d){
    // Compile the actual blended, half-float path with real depth and
    // colour attachments. Linking the opaque path alone misses this cost.
    // At 4K the negative and the blended print alone can occupy more
    // than 170 MB. Link the same shaders and blend state on a thumbnail.
    // Full-sized attachments are reserved for an actual inspection.
    if(d.w*d.h>4590000)this.result.setSize(64,36)
    else this.result.setSize(d.w,d.h)
    this.count=1
    this.composite(d)
    this.count=2
    this.composite(d)
    this.reset()
  }
  begin(d,s){
    const v=d.view
    if(!v.fixed||!v.settled||!d.stages[4]||v.compare||s.era!==4||v.zoom<1.14||d.quality==='light' ){
      this.reset();return
    }
    this.active=true
    const key=[s.time,s.phase,s.night,v.subject,v.pin?.key,v.zoom,v.peekX,v.peekY,v.orbit,v.pitch,
      v.manualFocus,v.focusX,v.focusY,v.blur,v.reduce,d.w,d.h,d.scale,d.quality].join(':')
    if(this.key!==key){
      this.key=key;this.count=0;this.strips=0;this.cutting=false
      this.result.setSize(d.w,d.h)
    }
    // The compositor keeps the last completed canvas until a new draw.
    if(this.count===this.limit){
      if(this.cutting&&this.strips<4)this.section(d)
      else if(this.strips===4&&v.primePreview)this.show(d)
      return true
    }
    this.count++
  }
  sample(d,stage,s){
    if(!this.active)return
    const c=stage.camera,v=d.view,n=this.count
    if(n===1){
      this.position.copy(c.position)
      this.projection.copy(c.projectionMatrix)
    }else{
      c.position.copy(this.position)
      c.projectionMatrix.copy(this.projection)
    }
    const jx=(.5+n*.754877666)%1-.5,jy=(.5+n*.569840296)%1-.5
    const m=c.projectionMatrix.elements
    m[8]+=jx*2/d.modernRT.width
    m[9]+=jy*2/d.modernRT.height
    // Small off-axis aperture with the same focal plane for every ray.
    // The broader circle of confusion is integrated by the depth filter.
    if(v.blur&&!v.manualFocus){
      const arm=v.height/(2*Math.tan(c.fov*Math.PI/360))
      const focus=d.negative.focusDistance(v,s,arm)
      const aperture=(v.pin?.00132:.0023)+.0021*Math.min(1,Math.max(0,(v.height-.93)*.7))
      const r=aperture*v.height*focus/arm*Math.sqrt((n*.618033989)%1)
      const dx=r*Math.cos(2.39996*n),dy=r*Math.sin(2.39996*n)
      c.translateX(dx);c.translateY(dy)
      m[8]-=dx*m[0]/focus;m[9]-=dy*m[5]/focus
    }
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  }
  composite(d){
    const r=d.r,n=this.count,mat=d.quad.material
    const a=2.3999632*n+.261799
    d.u.shutter.value.set(1/n,Math.cos(a),Math.sin(a),this.linear?n:-n)
    r.setRenderTarget(this.result)
    // Source alpha is 1/n. The old image contributes (n-1)/n.
    mat.transparent=true
    r.autoClear=n===1
    r.render(d.scene,d.ortho)
    r.autoClear=true;mat.transparent=false
    d.u.shutter.value.set(1,.965926,.258819,0)
    if(d.deferPrint){
      if(n===this.limit&&d.splitPrint&&d.canvas.width*2===d.w&&d.canvas.height*2===d.h)this.cutting=true
      if(n!==this.limit||this.cutting){
        // A sequence of offscreen-only draws does not trigger a page swap.
        // Submit each sample now so it cannot pile up at the last one.
        r.setRenderTarget(null)
        r.getContext().flush()
        return
      }
      d.output(true)
    }
    this.show(d)
  }
  capturePair(d){
    // The comparison shader already supplies the correct display colour.
    // Keep its moving gold border intact, with no exposure or sharpening.
    this.result.setSize(d.w,d.h)
    d.r.setRenderTarget(this.result)
    d.r.render(d.scene,d.ortho)
    d.r.setRenderTarget(null)
    d.r.getContext().flush()
  }
  section(d){
    this.raw.value=d.view.compare
    const index=this.strips
    this.region.set((index%2)*.5,index<2?.5:0,.5)
    this.show(d)
    try{
      this.part={index,split:splitId(d.view),image:d.canvas.transferToImageBitmap()}
      this.strips++
    }catch{
      d.splitPrint=false;this.strips=0;this.cutting=false
      d.output(true)
    }
    // Leave a complete preview behind the print. A turn of the camera
    // can interrupt this sequence without ever showing a partial image.
    this.region.set(0,0,1)
    this.show(d)
    this.raw.value=false
  }
  show(d){
    d.r.setRenderTarget(null)
    d.r.render(this.output,d.ortho)
  }
}
