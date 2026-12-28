import * as T from 'three'
import {mesh} from './forms.js'
import {farV} from './sea.js'

// Six views from the polished surface under the lens. The scene is frozen by
// Inspect, so these stay valid through an orbit, zoom or change of focus.
// Each frame exposes just one face. The lens never sees a partial cube.
export class Lookout{
  constructor(w,compact){
    // Only RGB reaches the glass. Reinvest the fourth channel and half
    // floats in a finer reflection without enlarging the depth + colour
    // allocation. Use the same device capability check as the main scene.
    const fine=!compact&&w.tex.packed
    const side=compact?256:fine?800:640
    const cube=this.cube=new T.WebGLCubeRenderTarget(side,{
      format:fine?T.RGBFormat:T.RGBAFormat,
      type:fine?T.UnsignedInt101111Type:w.tex.hdr&&!compact?T.HalfFloatType:T.UnsignedByteType,
      generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
      depthBuffer:true,stencilBuffer:false
    })
    this.camera=new T.CubeCamera(.027,192,cube)
    this.camera.coordinateSystem=T.WebGLCoordinateSystem
    this.camera.updateCoordinateSystem()
    this.face=0
    this.reflection={value:cube.texture}
    this.strength={value:0}
    this.channel=[{value:0},this.strength,{value:0},{value:0}]
    this.glazed=[]
    this.axes={value:new T.Matrix3()}
    this.horizon=mesh(w.scene,'plane',new T.ShaderMaterial({
      depthTest:true,depthWrite:false,
      uniforms:{axes:this.axes,mountains:{value:w.tex.sound},hills:{value:w.tex.peak},dark:w.sea.params.night},
      vertexShader:farV,
      fragmentShader:`
      varying vec2 vUv;
      uniform mat3 axes;
      uniform sampler2D mountains,hills;
      uniform float dark;
      void main(){
        vec3 r=normalize(axes*vec3(1.-2.*vUv,-1.));
        float t=atan(r.x,r.z)*.318309886;
        vec2 uv=vec2(.57+t,.143+r.y*.974);
        vec3 sky=mix(texture2D(mountains,uv).rgb,texture2D(hills,vec2(.44-t,uv.y)).rgb,
              smoothstep(.34,.73,abs(t)));
        sky=mix(sky,vec3(.231,.427,.764),smoothstep(.437,.836,r.y));
        sky=mix(vec3(.024,.087,.12),sky,smoothstep(-.098,.031,r.y));
        float sun=max(0.,dot(r,normalize(vec3(.37,.247,-.861))));
        sky+=vec3(1.,.749,.426)*(.83*pow(sun,53.)+4.3*pow(sun,470.)+15.6*pow(sun,3500.));
        vec3 glow=vec3(.047,.414,.27)*exp(-15.*abs(r.y-.57-.14*sin(9.*r.x+5.*r.z)));
        vec3 light=mix(sky*1.37,sky*vec3(.07,.16,.29)+glow,dark);
        gl_FragColor=vec4(light,1.);
      }`
    }))
    this.horizon.frustumCulled=false
    this.horizon.visible=this.horizon.castShadow=this.horizon.receiveShadow=false
    this.horizon.renderOrder=4000
  }
  register(id,mat){
    this.glazed.push(mat)
    mat.uniforms.coastProbe=this.reflection
    mat.uniforms.exposure=this.channel[id]
  }
  zero(){
    for(const u of this.channel)u.value=0
    this.face=0
  }
  // The six views are used exclusively by an inspection. In a crowded
  // 4K crossing the cold colour faces, mip chain and six depth buffers
  // would be occupying more space than another full desktop image.
  release(){
    if(this.reflection.value===null)return
    this.zero()
    this.time=null
    this.reflection.value=null
    this.cube.dispose()
  }
  begin(s,v,quality){
    if(!v.fixed||s.era!==4||v.compare||v.lighting||quality==='light'){
      this.time=null;this.zero();return false
    }
    this.reflection.value=this.cube.texture
    const id=s.phase==='end'||s.phase==='reveal'?v.subject:1
    if(this.time!==s.time||this.night!==s.night||id!==this.subject){
      this.time=s.time;this.night=s.night;this.subject=id;this.zero()
    }
    return this.face<6
  }
  prepare(r,stage){
    this.subject=1
    this.expose(r,stage,5)
    this.zero()
  }
  expose(r,stage,id=this.face){
    const {scene,sea,keeper}=stage,cam=this.camera
    const at=cam.position
    if(this.subject===0)at.set(0,0,.413).applyMatrix4(this.cornea.matrixWorld)
    else if(this.subject===2)at.set(0,0,.516).applyMatrix4(this.prism.matrixWorld)
    else if(this.subject===3)at.set(-1.033,stage.lantern.root.position.y+1.042,-.994)
    else at.set(.575,.12,0).applyMatrix4(keeper.helm.matrixWorld)
    cam.updateMatrixWorld(true)
    const eye=cam.children[id],texture=this.cube.texture
    this.axes.value.setFromMatrix4(eye.matrixWorld)
    const previous=r.getRenderTarget(),auto=r.shadowMap.autoUpdate
    const old=sea.params.reflectAmount.value,hero=keeper.rig.visible,near=scene.fog.near,far=scene.fog.far
    // The source object is excluded. Reuse the world's existing lighting.
    // Never sample a probe while writing its faces. Keep real frames,
    // sills and the metal cage, excluding only the reflective surfaces.
    keeper.rig.visible=false
    for(const part of this.glazed)part.visible=false
    this.horizon.visible=true
    sea.sky.visible=false
    sea.params.reflectAmount.value=0;sea.params.survey.value=1
    scene.fog.near=2;scene.fog.far=104
    r.shadowMap.autoUpdate=false
    texture.generateMipmaps=id===5
    try{
      r.setRenderTarget(this.cube,id)
      r.render(scene,eye)
    }finally{
      r.setRenderTarget(previous)
      r.shadowMap.autoUpdate=auto
      sea.sky.visible=true;this.horizon.visible=false
      for(const part of this.glazed)part.visible=true
      keeper.rig.visible=hero;sea.params.reflectAmount.value=old;sea.params.survey.value=0
      scene.fog.near=near;scene.fog.far=far
    }
    this.face=id+1
    this.channel[this.subject].value=id===5?1:0
  }
}
