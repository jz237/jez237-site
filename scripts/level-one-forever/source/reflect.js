import * as T from 'three'
import {SEA,lands} from './world.js'

// A second, lower-resolution view reflected across the mean water plane.
// Oblique near clipping keeps the submerged parts of towers out of their reflections.
export class Mirror{
  constructor(type){
    this.target=new T.WebGLRenderTarget(48,48,{type,depthBuffer:true})
    this.camera=new T.PerspectiveCamera()
    this.plane=new T.Plane()
    this.clip=new T.Vector4()
    this.farCorner=new T.Vector4()
    this.up=new T.Vector3(0,1,0)
    this.origin=new T.Vector3(0,SEA,0)
    this.color=new T.Color()
    this.frame=0
  }
  resize(w,h,small){
    const scale=Math.min(small?.36:.58,1040/w,680/h)
    this.target.setSize(Math.max(8,Math.round(w*scale)),Math.max(8,Math.round(h*scale)))
    this.frame=0
  }
  paint(r,stage,v,small,active,running=false){
    this.fresh=false
    const {scene,camera,sea}=stage
    const uniforms=sea.params
    const dy=camera.position.y-SEA
    const allowed=active&&dy>.3&&v.y-SEA<v.height*.8+2
    uniforms.reflectAmount.value=allowed?1:0
    if(!allowed){this.frame=0;return}
    // The ocean samples the last view in world space. It stays registered
    // while the camera moves. Don't retain a stale reflection after a jump,
    // a turn, a change of era or the start of an inspection.
    const older=stage.time.value-this.time
    // The water shader projects the previous surface back into world
    // space. At speed a one-frame glide is about 0.4 m. Limit reuse to
    // the inner footprint of the reflection and refresh on every turn.
    const close=older>=0&&older<(running?.071:v.recover?.052:small?.058:.0301)&&
      Math.abs(v.x-this.x)<(running?1.32:v.recover?.87:.487)&&Math.abs(v.y-this.y)<.27&&Math.abs(v.height-this.height)<.46
    if(!v.fixed&&this.frame&&close&&uniforms.reflection.value)return
    this.fresh=true
    this.frame++
    this.time=stage.time.value;this.x=v.x;this.y=v.y;this.height=v.height
    const mirror=this.camera
    mirror.copy(camera,false)
    mirror.position.y=SEA-dy
    mirror.up.set(0,-1,0)
    mirror.lookAt(v.x,2*SEA-v.y,v.z)
    mirror.updateMatrixWorld()
    const plane=this.plane.setFromNormalAndCoplanarPoint(this.up,this.origin).applyMatrix4(mirror.matrixWorldInverse)
    const k=this.clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    const m=mirror.projectionMatrix.elements
    const q=this.farCorner.set((Math.sign(k.x)+m[8])/m[0],(Math.sign(k.y)+m[9])/m[5],-1,(1+m[10])/m[14])
    k.multiplyScalar(2/k.dot(q))
    m[2]=k.x;m[6]=k.y;m[10]=k.z+1-.001;m[14]=k.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    uniforms.mirrorPV.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const auto=r.shadowMap.autoUpdate,alpha=r.getClearAlpha()
    r.getClearColor(this.color)
    r.shadowMap.autoUpdate=false
    sea.ocean.visible=false;sea.sky.visible=false
    // Airborne particles belong to the main camera only.
    mirror.layers.disable(2)
    r.setRenderTarget(this.target)
    r.setClearColor(0,0)
    const coarse=!v.fixed&&stage.detail.walking
    if(coarse)stage.detail.reflected(true)
    r.render(scene,mirror)
    if(coarse)stage.detail.reflected(false)
    r.setClearColor(this.color,alpha)
    sea.ocean.visible=true;sea.sky.visible=true
    r.shadowMap.autoUpdate=auto
    uniforms.reflection.value=this.target.texture
  }
}

// Bake a continuous coastal distance field. Querying this texture lets each
// wave break against nearby basalt, harbour piles or a distant bridge foot.
export function shoreTexture(){
  const W=2944,H=640,scale=8,buf=new Uint8Array(W*H)
  const add=(cx,cz,hx,hz,falloff)=>{
    cx=(cx+36)*scale;cz=(cz+65)*scale
    hx*=scale;hz*=scale;falloff*=scale
    const left=Math.max(0,Math.floor(cx-hx-falloff)),right=Math.min(W-1,Math.ceil(cx+hx+falloff))
    const top=Math.max(0,Math.floor(cz-hz-falloff)),end=Math.min(H-1,Math.ceil(cz+hz+falloff))
    for(let y=top;y<=end;y++)for(let x=left;x<=right;x++){
      const u=Math.max(0,Math.abs(x-cx)-hx),v=Math.max(0,Math.abs(y-cz)-hz)
      const f=1-Math.sqrt(u*u+v*v)/falloff
      const i=x+y*W
      if(f*255>buf[i])buf[i]=Math.round(f*255)
    }
  }
  for(const p of lands){
    if(p.kind==='dock'||p.kind==='lift'){
      for(const a of [-1,1])for(const b of [-1,1])add(p.x+(p.w/2-.23)*a,b*.95,.1,.1,1.4)
    }else if(p.checkpoint&&p.i!==0)add(p.x,0,p.w*.5-.12,1.86,3.15)
  }
  const result=new T.DataTexture(buf,W,H,T.RedFormat)
  result.magFilter=result.minFilter=T.LinearFilter
  result.needsUpdate=true
  return {result,add}
}
