import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {target,viewBasis,material,uniforms} from './gpu.js'
import {DEG,toDir,clamp,dot} from './kerr.js'
import vertex from './glsl/lantern.vert'
import field from './glsl/field.glsl'
import lantern from './glsl/lantern.frag'

export const companion={yaw:-86*DEG,pitch:5*DEG,fov:40,roll:0}
const PI=Math.PI, TAU=2*PI
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const world=([x,y,z])=>vec(x,y,-z)
const brass=0,bright=1,iron=2,silver=3,hot=4,stamp=5,knurl=6,glass=7,soot=8,repair=9
// A dimension is 90 mm. All parts are real surfaces in the observer's
// local orthonormal frame. Batch rigid pieces into two draws.
function makeLamp(){
  const solid=[],clear=[]
  function put(g,id=brass,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
    const h=g.index?g.toNonIndexed():g
    h.deleteAttribute('uv')
    h.setAttribute('alloy',new T.Float32BufferAttribute(new Float32Array(h.attributes.position.count).fill(id),1))
    ;(id===glass?clear:solid).push(h)
    return g
  }
  function lathe(points,id=brass,smooth=false,arcs=144){
    const path=points.map(([x,y])=>new T.Vector2(x,y))
    const section=smooth?new T.SplineCurve(path).getPoints(92):path
    put(new T.LatheGeometry(section,arcs),id)
  }
  function ring(y,r,d,id=bright){
    put(new T.TorusGeometry(r,d,10,136),id,0,y,0,PI/2)
  }
  function box(id,xyz,dims,bevel=.012,rx=0,ry=0,rz=0){
    put(new RoundedBoxGeometry(...dims,2,bevel),id,...xyz,rx,ry,rz)
  }
  function rod(id,A,B,r,n=12){
    const a=vec(...A),b=vec(...B),m=a.clone().lerp(b,.5)
    const g=new T.CylinderGeometry(r,r,a.distanceTo(b),n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),b.sub(a).normalize()))
    put(g,id,m.x,m.y,m.z)
  }
  function wire(id,points,r,segments=36,sides=9){
    const curve=new T.CatmullRomCurve3(points.map(v=>vec(...v)))
    put(new T.TubeGeometry(curve,segments,r,sides,false),id)
  }
  function bolt(id,x,y,z,r=.03,s=.82){
    const g=new T.SphereGeometry(r,22,14)
    g.scale(1,1,s)
    put(g,id,x,y,z)
  }
  // Spun oil reservoir with a rolled lower seam, turned grooves and foot.
  lathe([[0,-1.61],[.63,-1.61],[.686,-1.603],[.697,-1.576],[.698,-1.54],[.676,-1.51],
    [.69,-1.48],[.69,-1.44],[.665,-1.425],[.666,-1.397],[.684,-1.384],[.690,-1.34],
    [.693,-1.203],[.69,-1.187],[.667,-1.179],[.673,-1.155],[.72,-1.137],[.738,-1.104],
    [.736,-1.072],[.69,-1.04],[.646,-1.03],[.569,-.985],[.532,-.94],[.42,-.913],[0,-.913]])
  for(const [y,r,d,id] of [[-1.58,.689,.022,brass],[-1.49,.694,.015,bright],[-1.423,.672,.016,iron],
    [-1.395,.671,.012,bright],[-1.184,.685,.011,iron],[-1.114,.73,.014,bright],[-1.057,.70,.014,bright],
    [-.978,.561,.015,iron],[-.943,.535,.014,bright]])ring(y,r,d,id)
  for(let i=0;i<84;i++){
    const a=TAU*i/84
    box(iron,[.696*Math.sin(a),-1.524,.696*Math.cos(a)],[.012,.037,.009],.003,0,a)
  }
  // Cast enamel number plaque, bright rim and two domed fasteners.
  box(iron,[0,-1.286,.698],[.49,.245,.056],.045)
  box(bright,[0,-1.286,.719],[.46,.222,.042],.035)
  box(stamp,[0,-1.286,.735],[.427,.196,.026],.025)
  for(const sign of [-1,1]){
    bolt(bright,sign*.163,-1.285,.753,.023,.49)
    box(iron,[sign*.163,-1.285,.763],[.033,.005,.003],.001,0,0,sign*.67)
  }
  // Air chamber, wick rack and mica collar.
  lathe([[.05,-.93],[.483,-.931],[.494,-.89],[.474,-.864],[.443,-.83],[.416,-.822],
    [.404,-.796],[.41,-.768],[.323,-.73],[.301,-.713],[.298,-.684],[.263,-.673],
    [.220,-.66],[.176,-.613],[.159,-.575],[.16,-.54],[.12,-.523],[0,-.52]],iron)
  for(const y of [-.80,-.771,-.733])ring(y,y===-.733?.325:.411,.013,brass)
  for(let i=0;i<38;i++){
    const a=TAU*i/38
    box(brass,[.274*Math.sin(a),-.684,.274*Math.cos(a)],[.015,.104,.03],.006,0,a)
  }
  ring(-.638,.254,.016,bright);ring(-.575,.175,.016,brass)
  // Heat-darkened cap and perforated chimney. Empty spaces between tabs
  // reveal the hot inner sleeve.
  lathe([[0,.815],[.435,.815],[.473,.843],[.524,.851],[.535,.871],[.54,.904],[.52,.928],
    [.566,.946],[.567,.977],[.542,.990],[.466,1.017],[.433,1.059],[.40,1.08],[0,1.08]],soot)
  for(const [y,r,d,id] of [[.839,.495,.016,iron],[.88,.534,.018,bright],[.923,.535,.017,iron],[.976,.56,.013,brass],
    [1.055,.427,.015,bright],[1.095,.417,.018,brass],[1.29,.418,.016,bright]])ring(y,r,d,id)
  lathe([[.27,1.05],[.345,1.058],[.35,1.118],[.349,1.31],[.30,1.327]],iron)
  for(let i=0;i<32;i++){
    const a=TAU*i/32
    box(brass,[.41*Math.sin(a),1.193,.41*Math.cos(a)],[.043,.203,.039],.012,0,a)
  }
  lathe([[0,1.268],[.407,1.27],[.437,1.302],[.455,1.328],[.562,1.366],[.608,1.381],[.614,1.393],
    [.613,1.417],[.55,1.455],[.408,1.522],[.33,1.549],[.258,1.566],[.217,1.586],
    [.215,1.605],[.16,1.62],[.102,1.625],[.08,1.65],[0,1.65]],brass)
  ring(1.406,.608,.015,bright);ring(1.542,.34,.012,iron);ring(1.614,.177,.015,bright)
  put(new T.TorusGeometry(.117,.025,14,50),brass,0,1.735,0)
  // Glass body of revolution. The shoulder and lip are thicker than the belly.
  lathe([[.345,-.825],[.468,-.800],[.568,-.711],[.675,-.552],[.746,-.382],
    [.766,-.169],[.747,-.019],[.688,.143],[.586,.308],[.485,.448],[.446,.571],
    [.454,.68],[.488,.819],[.488,.90]],glass,true,160)
  // Side brackets, hinge barrels, clevis pins, bail and a soldered splice.
  for(const s of [-1,1]){
    const x=s*.816
    wire(brass,[[.56*s,-1.12,0],[.733*s,-.962,0],[.813*s,-.735,0],[x,-.03,0],[.775*s,.715,0],[.659*s,.932,0],[.508*s,1.017,0]],.052,62,15)
    wire(iron,[[.595*s,-1.12,-.02],[.797*s,-.97,-.02],[.867*s,-.73,-.02],[.87*s,.135,-.02],[.812*s,.736,-.02],[.566*s,1.026,-.02]],.019)
    box(brass,[s*.785,.777,0],[.146,.27,.159],.03,0,0,s*.086)
    rod(iron,[s*.788,.839,-.115],[s*.788,.839,.107],.079,24)
    bolt(bright,.788*s,.839,.102,.057,.52)
    box(iron,[s*.788,.839,.132],[.084,.012,.005],.002,0,0,-.33*s)
    for(let j=0;j<3;j++){
      const y=-.94+j*.097
      rod(j===1?iron:brass,[s*.775,y,.074],[s*.775,y+.082,.074],.064,22)
    }
    rod(silver,[s*.775,-.979,.074],[s*.775,-.651,.074],.022)
    bolt(bright,s*.775,-.96,.074,.037)
  }
  const loop=[]
  for(let i=0;i<=48;i++){
    const u=PI*i/48
    loop.push([.80*Math.cos(u),.84+1.45*Math.pow(Math.sin(u),.75),-.05-.236*Math.sin(u)])
  }
  wire(iron,loop,.023,112,12)
  for(const s of [-1,1])wire(brass,[[s*.787,.834,.051],[s*.803,1.16,.013],[s*.72,1.731,-.083],[s*.44,2.086,-.141]],.012)
  for(let i=0;i<6;i++){
    const a=TAU*(i+.5)/6
    const rail=(y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r]
    wire(i%2?brass:iron,[rail(-1.055,.65),rail(-.78,.772),rail(-.329,.806),rail(.2,.731),rail(.67,.598),rail(.969,.553)],.017,36,9)
    bolt(bright,...rail(-1.08,.73),.034)
    bolt(brass,...rail(.967,.562),.028)
  }
  ring(-.74,.781,.014,iron);ring(.61,.637,.013,brass)
  rod(brass,[.42,-1.006,.11],[.881,-1.022,.219],.03)
  rod(knurl,[.859,-1.022,.219],[.958,-1.022,.219],.127,48)
  bolt(bright,.956,-1.022,.219,.059)
  for(let j=0;j<17;j++){
    const a=j*2.4
    bolt(repair,-.804+.017*Math.cos(a),-.574+j*.011,.037+.009*Math.sin(a),.028+.006*Math.sin(a))
  }
  // The filament has two return leads, ceramic supports and a fine coil.
  for(const s of [-1,1]){
    wire(iron,[[s*.079,-.58,0],[s*.094,-.358,0],[s*.081,-.20,0],[s*.041,-.164,0]],.009)
    rod(silver,[s*.078,-.516,0],[s*.086,-.35,0],.016)
    wire(hot,[[s*.041,-.164,0],[s*.049,-.069,0],[s*.034,.043,0],[s*.003,.129,0]],.0067)
  }
  const coil=[]
  for(let i=0;i<=126;i++){
    const t=i/126,r=.049*Math.pow(1.-t,.64)+.003
    coil.push([Math.sin(t*TAU*9.)*r,-.155+t*.288,Math.cos(t*TAU*9.)*r])
  }
  wire(hot,coil,.0043,186,6)
  function batch(arr){
    const g=mergeGeometries(arr)
    for(const part of arr)part.dispose()
    return g
  }
  return [batch(solid),batch(clear)]
}
const pre=`precision highp float;
precision highp int;
precision highp sampler2D;
const float PI=3.14159265359, TAU=6.28318530718;
float sq(float x){return x*x;}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
`
export class Lantern {
  constructor(engine,small) {
    this.engine=engine
    const w=small?512:1024
    this.env=target(w,w/2,{type:T.HalfFloatType,filter:T.LinearFilter,wrapS:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
    this.env.texture.generateMipmaps=true
    this.traceMap=target(w,w/2,{count:4})
    this.copy=target(1,1,{type:T.HalfFloatType,filter:T.LinearFilter})
    this.u=uniforms({uEnv:this.env.texture,uNoise:engine.u.uNoise.value,uOpaque:this.copy.texture,
      uScreen:new T.Vector2(),uFocal:0,uFlicker:1,uPlain:false})
    const [opaque,transparent]=makeLamp()
    const mat=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:this.u,vertexShader:vertex,
      fragmentShader:pre+field+lantern,side:T.DoubleSide,blending:T.NoBlending})
    this.metal=new T.Mesh(opaque,mat)
    const back=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:this.u,vertexShader:vertex,
      fragmentShader:pre+field+lantern,side:T.FrontSide,depthWrite:false,blending:T.NoBlending})
    this.glass=new T.Mesh(transparent,back)
    this.eye=new T.PerspectiveCamera(40,1,.05,20)
    this.eye.matrixAutoUpdate=false
    this.lastCapture=''
  }
  visible(camera,aspect,companionYaw=0) {
    const [r,u,f]=viewBasis(camera), aim=toDir(companion.yaw+companionYaw,companion.pitch)
    const z=dot(f,aim), sx=Math.tan(camera.fov*DEG/2)
    return z>-.28 && Math.abs(dot(r,aim))<z*sx*aspect+.48*Math.hypot(sx*aspect,1)
      && Math.abs(dot(u,aim))<z*sx+.48*Math.hypot(sx,1)
  }
  covers(d){
    const ray=this.ray??=new T.Raycaster()
    ray.set(vec(0,0,0),world(d))
    return ray.intersectObject(this.glass,false).length>0||ray.intersectObject(this.metal,false).length>0
  }
  capture(cfg){
    const {F,trueLight,grid,disk,lamps=[],pulse}=cfg
    const tag=[F.r,F.theta,F.psi,...F.u,Math.round(F.t*33),trueLight,grid,disk,Math.round((pulse||0)*8),lamps.length].join(':')
    if(tag===this.lastCapture)return
    const e=this.engine,t=this.env
    e.bind(F,companion,t.width,t.height,{mode:2,step:.215,limit:103,disk,timed:true})
    e.u.uTraceSize.value.set(t.width,t.height)
    e.trace(t.width,t.height,this.traceMap)
    e.useMap(this.traceMap)
    e.illuminate(e.light,t)
    e.useMap(e.map)
    e.renderer.setRenderTarget(null)
    this.lastCapture=tag
  }
  draw({camera,w,h,F,trueLight,time=0,companionYaw=0}){
    const {renderer,sceneColor}=this.engine
    const [r,u,f]=viewBasis(camera).map(world)
    const eye=this.eye
    eye.fov=camera.fov
    eye.aspect=w/h
    eye.updateProjectionMatrix()
    eye.matrix.makeBasis(r,u,f.negate())
    eye.matrixWorldNeedsUpdate=true
    const d=world(toDir(companion.yaw+companionYaw,companion.pitch))
    const mesh=this.metal
    mesh.position.copy(d).multiplyScalar(6.70)
    mesh.lookAt(0,0,0)
    // A little residual motion about its own centre of mass. The cage
    // and glass are rigidly attached and always share the same pose.
    const sway=Math.sin(.46*time+.32*Math.sin(.17*time))
    mesh.rotateY(.208+.112*Math.sin(.059*time)+.041*sway)
    mesh.rotateX(-.104+.065*Math.sin(.081*time)+.016*Math.cos(.39*time))
    mesh.rotateZ(-.048+.013*Math.cos(.076*time)+.022*sway)
    this.glass.position.copy(mesh.position)
    this.glass.quaternion.copy(mesh.quaternion)
    this.u.uScreen.value.set(w,h)
    this.u.uFocal.value=h/(2*Math.tan(camera.fov*DEG/2))
    this.u.uPlain.value=!!trueLight
    // A double surge followed by a longer quiet breath. This clock
    // follows the local shot, independent of frame cadence or seeking.
    const phase=1.63*time+.35*Math.sin(.62*time)+.17*Math.cos(.45*time)
    const surge=x=>(.5+.5*Math.cos(x))**17
    const heat=.64+.11*Math.cos(.57*time)+.9*surge(phase)+.44*surge(phase-1.17)
    const tremor=.023*Math.sin(13.17*time)*Math.cos(9.7*time)+.017*Math.cos(21.41*time)
    this.u.uFlicker.value=(trueLight?1.:heat)+tremor
    renderer.autoClear=false
    renderer.setRenderTarget(sceneColor)
    renderer.clearDepth()
    renderer.render(mesh,eye)
    this.copy.setSize(w,h)
    renderer.initRenderTarget(this.copy)
    renderer.copyTextureToTexture(sceneColor.texture,this.copy.texture)
    renderer.setRenderTarget(sceneColor)
    renderer.render(this.glass,eye)
    renderer.autoClear=true
  }
}
