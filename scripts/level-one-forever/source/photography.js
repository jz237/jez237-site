import * as T from 'three'
import contacts from './contacts.glsl'
import {fullV} from './sea.js'
import {clamp,lerp,smooth} from './world.js'
import {mesh} from './forms.js'

// Turn the fjord panorama into a light probe. Lift the luminance of the low
// sun, preserve the cold sky overhead and reflect the horizon in the water.
export function makeProbe(renderer,tex,compact){
  const probe=new T.PMREMGenerator(renderer)
  const sky=new T.Scene()
  const mat=new T.ShaderMaterial({
    uniforms:{ridge:{value:tex.sound},hills:{value:tex.peak}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D ridge;
      uniform sampler2D hills;
      varying vec3 direction;
      void main(){
        vec3 v=normalize(direction);
        float x=atan(v.x,-v.z)*.31831;
        float y=v.y;
        vec2 uv=vec2(.5+x,.164+.93*abs(y));
        vec3 sky=mix(texture2D(ridge,uv).rgb,texture2D(hills,uv).rgb,smoothstep(.46,.85,abs(x)));
        vec3 high=vec3(.23,.442,.721);
        sky=mix(sky,high,smoothstep(.53,1.,abs(y)));
        sky*=vec3(1.24,1.28,1.37);
        float sun=max(0.,dot(v,normalize(vec3(.355,.158,-.933))));
        float rim=max(0.,dot(v,normalize(vec3(-.86,.51,.33))));
        vec3 water=sky*vec3(.22,.35,.43)+vec3(.013,.041,.052);
        sky=mix(water,sky,smoothstep(-.052,.009,y));
        sky+=vec3(1.,.724,.397)*(pow(sun,32.)*.92+pow(sun,296.)*3.7+pow(sun,3100.)*51.);
        sky+=vec3(.74,.86,1.)*pow(rim,46.)*2.8;
        gl_FragColor=vec4(sky,1.);
      }`
  })
  const shell=new T.BoxGeometry(5,5,5)
  sky.add(new T.Mesh(shell,mat))
  const baked=probe.fromScene(sky,0,.05,10,{size:compact?256:512})
  probe.dispose();shell.dispose();mat.dispose()
  return baked.texture
}

export class Negative {
  constructor(target,u,small){
    this.small=small
    target.depthTexture=new T.DepthTexture(target.width,target.height,T.UnsignedIntType)
    target.depthTexture.name='Fjord depth'
    target.depthTexture.minFilter=target.depthTexture.magFilter=T.NearestFilter
    this.contact=this.liveContact=new T.WebGLRenderTarget(16,16,{depthBuffer:false,stencilBuffer:false})
    this.stillContact=this.contact.clone()
    this.u=Object.assign(u,{
      photo:{value:new T.Vector4(.04,300,20,12)},
      depthImage:{value:target.depthTexture},contactImage:{value:this.contact.texture},
      pixelSize:{value:new T.Vector2(1/1280,1/720)},
      contactStep:{value:new T.Vector2(1/640,1/360)},
      focusPoint:{value:new T.Vector2(.5,.5)},
      sunlight:{value:new T.Vector3()},rotation:{value:0},
      lensInfo:{value:new T.Vector4(0,0,0,0)}
    })
    const mat=new T.ShaderMaterial({defines:{PROBES:small?8:14,RAYS:small?8:17},
      uniforms:{photo:u.photo,aspect:u.aspect,depthImage:u.depthImage,pixelSize:u.pixelSize,sunlight:u.sunlight,rotation:u.rotation},
      vertexShader:fullV,fragmentShader:contacts,depthWrite:false,depthTest:false})
    this.pass=new T.Scene()
    mesh(this.pass,'plane',mat).frustumCulled=false
  }
  resize(target,still=false){
    // Keep separate depth guides when a device uses two resolutions.
    // Going in and out of inspection must not reallocate either surface.
    this.contact=still?this.stillContact:this.liveContact
    this.u.contactImage.value=this.contact.texture
    this.u.depthImage.value=target.depthTexture
    // The edge-aware reconstruction in the final pass is guided by the
    // entire depth buffer. Spend the extra shadow samples on stills.
    const r=this.small?.4:still?.53:Math.min(.53,682/target.height)
    this.contact.setSize(Math.round(target.width*r),Math.round(target.height*r))
    this.u.pixelSize.value.set(1/target.width,1/target.height)
    this.u.contactStep.value.set(1/this.contact.width,1/this.contact.height)
  }
  focusDistance(v,s,distance){
    if(v.pin)return distance
    const preset=s.phase==='end'||s.phase==='reveal'?[.18,.31,.71-.55*smooth((5.87-v.height)/4.19),.438-.296*smooth((3.39-v.height)/2.38)-.08*smooth((1.013-Math.min(v.width,v.height))/.435)][v.subject]:.25
    const suit=s.phase!=='end'||v.subject===1
    const tilt=suit?smooth((-.23-v.peekY)/.37):0
    const offset=tilt*(.218+.083*Math.max(0,Math.cos(v.azimuth)))
    return Math.max(.19,distance-(preset-offset)*smooth((v.zoom-1.12)/1.48))
  }
  expose(renderer,ortho,stage,v,s,enabled,sample=0){
    const u=this.u,c=stage.camera
    const distance=v.height/(2*Math.tan(c.fov*Math.PI/360))
    u.photo.value.set(c.near,c.far,distance,v.height)
    const z=smooth((v.zoom-1.12)/1.48)
    const sun=stage.sea.sun
    u.sunlight.value.set(sun.x,sun.y,(1.-s.night)*(1.-z*.964)*(1.-smooth((Math.abs(v.azimuth)-.81)/.34)))
    const nearWing=v.pin?.key==='bee'?smooth((.026-v.height)/.019):0
    const aperture=v.blur===false||!enabled?0:z*((this.small?.017:v.pin?.027:.022)+.139*nearWing)
    u.focusPoint.value.set(v.focusX??.5,v.focusY??.5)
    u.lensInfo.value.set(enabled?1:0,aperture,this.focusDistance(v,s,distance),v.manualFocus?1:0)
    if(!enabled)return
    u.rotation.value=(sample*.618033989)%1
    renderer.setRenderTarget(this.contact)
    renderer.render(this.pass,ortho)
  }
}

// Use a smaller footprint and a correspondingly smaller normal offset for
// macro shots. Snap the shadow camera to texels in its own light space.
const right=new T.Vector3(),up=new T.Vector3(),center=new T.Vector3()
const toward=new T.Vector3(.62,1,-.76).normalize(),vertical=new T.Vector3(0,1,0)
right.crossVectors(vertical,toward).normalize()
up.crossVectors(toward,right).normalize()
export function frameSun(light,v){
  let width=clamp(v.width*1.2,v.pin?.key==='bee'?.015:v.pin?.052:3.6,58)
  if(v.zoom<=1.1)width=Math.max(width,25)
  width=width<.3?Math.ceil(width*128)/128:Math.round(width*12)/12
  const shadow=light.shadow,cam=shadow.camera,extent=width*.5
  if(cam.right!==extent){
    cam.left=cam.bottom=-extent;cam.right=cam.top=extent
    cam.updateProjectionMatrix()
    shadow.normalBias=width*.0007+Math.min(.0008,width*.00063)
    shadow.bias=-Math.min(.000015,width*.000018)-width*.0000029
    shadow.radius=1.64+smooth((v.zoom-1)/3)*1.48
  }
  const texel=width/shadow.mapSize.x
  center.set(v.x,v.y,v.z)
  for(const axis of [right,up]){
    const s=center.dot(axis)
    center.addScaledVector(axis,Math.round(s/texel)*texel-s)
  }
  light.target.position.copy(center)
  light.position.copy(center).addScaledVector(toward,30)
}
