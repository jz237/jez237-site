import {Gulls} from './gulls.js'
import * as T from 'three'
import {lands,terrain,levelY,seedRandom,clamp,lerp,SEA,beacons,windZones,trials,DRUM,BELL,SQUARE,BOX,smooth} from './world.js'
import {Bake,group,mesh,C,V,tint,glowTex,lit,dataGeo} from './forms.js'
import skyFrag from './sky.glsl'
import seaFrag from './ocean.glsl'
import {seaMesh} from './detail.js'
import {shoreTexture} from './reflect.js'
const {sin,cos,PI,abs,max,min}=Math
export const fullV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,0.,1.);}'
export const farV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,1.,1.);}'
export class Sea{
  constructor(w){
    const {scene,texture,low,tex}=w
    this.clock=w.time
    this.view=new T.Vector4()
    this.offset=new T.Vector2()
    this.sun=V()
    const params={clock:w.time,travel:{value:new T.Vector2()},view:{value:this.view},offset:{value:this.offset},sun:{value:this.sun},age:{value:low?0:1},sky:{value:tex.sound},sound:{value:tex.sound},peak:{value:tex.peak},arm:{value:1}}
    if(!low)this.shore=shoreTexture()
    Object.assign(params,{coast:{value:this.shore?.result||null},swell:{value:low?tex.sound:tex.swell},surf:{value:low?tex.sound:tex.seafoam},micro:tex.close,reflection:{value:null},mirrorPV:{value:new T.Matrix4()},reflectAmount:{value:0},survey:{value:0},lift:{value:0},heave:{value:0},night:{value:0}})
    this.params=params
    const sky=new T.ShaderMaterial({vertexShader:farV,fragmentShader:skyFrag,uniforms:params,depthWrite:false,depthTest:true,depthFunc:T.LessEqualDepth})
    this.sky=mesh(scene,'plane',sky)
    this.sky.frustumCulled=this.sky.castShadow=this.sky.receiveShadow=false
    // Fill untouched samples last. The sky is expensive at 4K and usually
    // hidden behind the terrain. The sea still blends over its horizon.
    this.sky.renderOrder=4000
    const mat=new T.ShaderMaterial({uniforms:params,side:T.DoubleSide,fragmentShader:seaFrag,vertexShader:`
      uniform float clock;
      uniform vec2 travel;
      uniform float age;
      varying vec3 worldP;
      varying vec4 projected;
      varying float wave;
      void main(){
        vec3 p=position;
        worldP=(modelMatrix*vec4(p,1.)).xyz;
        worldP.xz-=travel;
        float a=worldP.x*.53+worldP.z*1.3;
        float b=worldP.z*.92-worldP.x*.27;
        float v=.12*sin(a+clock*1.54)+.064*cos(b-clock)+.048*sin(clock*1.95+worldP.x*2.7);
        if(age>.5){
          v+=.038*sin(worldP.x*1.64-worldP.z*1.68+clock*2.47+sin(b)*.76)
            +.026*cos(a*2.17+clock*2.79)+.042*sin(.385*worldP.x+clock*.53+.09*worldP.z);
        }
        worldP.xz+=travel;
        wave=v;worldP.y+=v;
        projected=projectionMatrix*viewMatrix*vec4(worldP,1.);
        gl_Position=projected;
      }`,transparent:!low,depthWrite:low})
    const surface=low?new T.PlaneGeometry(314,224,108,93):seaMesh()
    if(low)surface.rotateX(-PI/2)
    // A single continuous height field is always seen from above.
    mat.forceSinglePass=true
    this.ocean=mesh(scene,surface,mat,0,SEA,-58)
    this.ocean.castShadow=this.ocean.receiveShadow=false
    this.ocean.renderOrder=-100
    if(!low)w.detail.sea(this.ocean)
    if(low){
      const b=new Bake(w.m),r=seedRandom(903)
      for(let i=0;i<84;i++){
        const x=i*7-157,z=-70-r()*50,h=12+r()*29,f=.44+r()*.66
        b.add('cone_6','solid',tint('#7a899e',f),x,h*.35,z,h*1.35,h,29,.07,r()*PI,.21)
        b.add('cone_6','solid','#fff7e2',x-h*.08,h*.736,z,h*.398,h*.235,8,.07,r()*PI,.19)
      }
      for(let j=0;j<27;j++){
        const x=-90+j*18,z=-26-r()*46,y=14+r()*16
        for(let i=0;i<7;i++)b.add('rock_0','solid','#fff4e7',x+i*3,y+r()*.78,z,6+5*r(),2+r()*4,5.3)
      }
      b.flush(scene,false)
    }
  }
  update(v,s){
    this.view.set(v.aspect,v.x,v.azimuth,v.elevation)
    const arm=.5*v.height/Math.tan(17*PI/180)
    this.params.arm.value=arm;this.params.lift.value=s.rise;this.params.heave.value=s.carryHeight;this.params.night.value=s.night
    const level=v.elevation-Math.atan2(arm*sin(v.elevation)+v.y-SEA,arm*cos(v.elevation)+52)
    const shore=clamp(.5+Math.tan(level)*1.635,.155,.53)
    this.offset.set(.071*sin((v.x-80)*.014)+v.azimuth*.235,-.162-(shore-.5)*min(.89,1.85/v.aspect))
    this.sun.set(.5+(.119-this.offset.x)/min(.94,v.aspect*.45),.5+(.161-this.offset.y)/min(.89,1.85/v.aspect),0)
    this.ocean.position.x=v.x
    // When portrait pulls far back, the lower rays intersect the plane well in
    // front of the platform. Follow those rays instead of exposing the far edge.
    const extent=Math.max(1,arm/48)
    this.ocean.scale.set(extent,1,extent)
    this.ocean.position.z=this.params.age.value>0?-58*extent:-58
  }
}
function pointCloud(scene,n,size,low=false){
  const p=new Float32Array(n*3),colors=new Float32Array(n*3),g=new T.BufferGeometry()
  const pos=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)
  const rgb=new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',pos);g.setAttribute('color',rgb)
  const mat=new T.PointsMaterial({vertexColors:true,size,depthWrite:false,transparent:true,blending:T.AdditiveBlending,map:low?null:glowTex(64)})
  const o=new T.Points(g,mat);o.frustumCulled=false
  o.layers.set(2)
  scene.add(o)
  let i=0
  return {o,add(x,y,z,c,a){
    if(i>=n*3)return
    p[i]=x;colors[i++]=c.r*a;p[i]=y;colors[i++]=c.g*a;p[i]=z;colors[i++]=c.b*a
  },done(){
    o.visible=i>0
    if(!i)return
    g.setDrawRange(0,i/3)
    pos.clearUpdateRanges();rgb.clearUpdateRanges()
    pos.addUpdateRange(0,i);rgb.addUpdateRange(0,i)
    pos.needsUpdate=rgb.needsUpdate=true
    i=0
  }}
}
export class Air{
  constructor(w){
    const {scene,low}=w
    this.low=low
    w.camera.layers.enable(2)
    this.spark=pointCloud(scene,low?342:1800,low?.068:.18,low)
    this.water=pointCloud(scene,low?740:2900,low?.12:.225,low)
    this.mist=pointCloud(scene,low?6:144,low?1.07:8.9)
    this.shine=pointCloud(scene,low?90:710,low?.12:.34,low)
    let rand=seedRandom(737)
    this.birds=[];this.cascades=[];this.chimneys=[]
    if(!low)this.smoke=pointCloud(scene,56,1.31)
    const count=low?19:45
    if(low){
      const pos=new Float32Array(18*count*2),g=new T.BufferGeometry()
      g.setAttribute('position',new T.BufferAttribute(pos,3))
      const mat=new T.MeshBasicMaterial({color:'#284455',side:T.DoubleSide})
      this.flock=mesh(scene,g,mat)
      this.flock.frustumCulled=this.flock.castShadow=this.flock.receiveShadow=false
    }else{
      this.stage=w
      this.gulls=new Gulls(scene,count)
    }
    for(let i=0;i<count;i++){
      this.birds.push({x:Math.floor(i/5)*37-5,y:3+10*rand(),z:-9-rand()*18,phase:rand()*30,size:.2+rand()*.63,v:.19+rand()*.26,excursion:9+16*rand()})
    }
    this.sun=C('#ffb24f');this.cool=C('#6df5ff');this.drops=C('#c3f3ff');this.ivory=C('#fff6ba')
    this.motes=Array.from({length:3000},()=>[rand(),rand(),rand(),rand()])
    this.breeze=new Float32Array(450)
    for(let i=0;i<450;i++)this.breeze[i]=.27+.35*this.motes[i][1]
    this.mist.o.material.blending=T.AdditiveBlending
    this.mist.o.material.opacity=.53
    this.mist.o.material.fog=false
  }
  update(v,s,slide=0,away=0){
    const t=s.ambient??s.time,h=s.hero,k=this.low
    if(k){
      const g=this.flock.geometry,p=g.attributes.position
      let f=0
      for(const q of this.birds){
        const u=q.phase+t*q.v,dx=cos(u),dz=sin(u)
        const x=q.x+q.excursion*dz,y=q.y+q.size*sin(u*.91)*1.7,z=q.z+dx*q.excursion*.36,l=q.size
        const wing=.51*sin(u*18.1)*smooth(.34+.58*sin(u*1.5))+.12
        for(let side of [-1,1]){
          const w=side*l,tipY=y+(wing+.27*dx*side)*l
          p.setXYZ(f++,x,y,z);p.setXYZ(f++,x-.36*l*dx,y-.032,z+.25*l*dz);p.setXYZ(f++,x+w*.51*dz,tipY,z+w*.51*dx)
          p.setXYZ(f++,x+w*.51*dz,tipY,z+w*.51*dx);p.setXYZ(f++,x+w*.44*dz-.14*l*dx,tipY-.052,z+w*.44*dx)
          p.setXYZ(f++,x+w*dz-.23*l*dx,y+(wing*1.52+.46*dx*side-.05)*l,z+w*dx+.23*l*dz)
        }
      }
      p.needsUpdate=true
    }else this.gulls.place(this.birds,t,this.stage.camera,v,v.fixed&&this.stage.lookout.face<6)
    const lum=this.spark,water=this.water,large=this.shine,smoke=this.mist
    if(!k&&v.x<v.width+15){
      for(let [n,[x,h,z]] of this.chimneys.entries())for(let j=0;j<(n===1?0:15);j++){
        const w=(t*(.47+n*.04)+j*.0666667+n*.19)%1
        const dx=w*w*.73+.041*w*cos(9*w+n+t*4)
        this.smoke.add(x+dx,h+w*1.9+s.carryHeight,z-w*.12,this.ivory,.134*sin(w*PI)*(1-w*.51))
      }
    }
    this.smoke?.done()
    if(!k)for(let i=0;i<450;i++){
      const m=this.motes[i]
      const x=((m[0]*49-v.x+t*this.breeze[i]+4900)%49)-24.5+v.x
      const y=v.y+15*(m[2]-.5)+sin(t*1.58+2.7*i)*.39
      lum.add(x,y,-5+11*m[3],this.sun,.46*(sin(t*1.7+i)+1.16)*(.18+m[1]))
    }
    for(let [l,r,target] of windZones){
      if(l>v.x+v.width||r<v.x-v.width)continue
      for(let i=0;i<(k?49:230);i++){
        let [a,b,c,d]=this.motes[375+i],u=(t*(.31+.17*d)+b)%1
        const x=lerp(l,r,a)+sin(t*1.7+u*12+i)*.22,y=target-8.1+u*9.9,z=(c-.5)*2.9
        for(let j=0;j<(k?1:3);j++)lum.add(x,y-j*.069,z,this.cool,sin(u*PI)*(3-j)*1.12)
      }
    }
    for(const b of s.bursts){
      const age=s.time-b.t,dust=b.kind==='dust',spray=b.kind==='spray'
      for(let i=0;i<b.n;i++){
        const [a,e,d,f]=this.motes[(b.seed+27*i)%2900],life=(dust?.29:.59)+.49*d
        if(age>life)continue
        const u=age/life,dist=(dust?.6:2.72)*(1-(1-u)**3),x=b.x+dist*(a-.5)*2
        const y=b.y+u*(dust?.5:2.6)*(e+.4)-u*u*(dust?.28:1.56)
        large.add(x,y,.54+dist*(f-.5),spray?this.drops:dust?this.ivory:b.kind==='spark'?this.sun:this.cool,(1-u)*(dust?.58:3.7))
      }
    }
    for(let [x,y,z,wide] of this.cascades){
      x+=slide;z+=away
      if(abs(x-v.x)>v.width*.86+5)continue
      for(let i=0;i<(k?129:657);i++){
        const [a,b,c,d]=this.motes[i],u=(b+t*(.59+.24*d))%1
        const px=x+(a-.5)*wide*(.99+u*.42)+sin(u*2.+x)*.098
        water.add(px,y-(y-SEA)*u*u,z+(c-.5)*.41+u*.95,this.drops,(.44+d*.57)*(k?1:.38+.43*u*u))
        if(i<17&&!k)smoke.add(x+(b-.5)*3+u*.41,SEA+c*1.39+u*.64,z+1+u*.34,this.drops,.123+.069*sin(PI*u))
      }
    }
    if(!k)for(let i=0;i<40;i++){
      const [a,b,c,d]=this.motes[563+i]
      smoke.add(v.x+(a-.5)*70,SEA+.4+b*4.1,-11-c*18,this.drops,.112)
    }
    if(s.phase==='return'||s.phase==='reveal'||s.phase==='end'){
      for(let i=0;i<(k?41:200);i++){
        const [a,b,c,d]=this.motes[396+i]
        const u=(b+t*(.35+d*.44))%1
        if(s.phase==='return'){
          const x=h.x+u*14,y=h.y+.47+sin(7*a+u*9)*.38+u*1.32
          large.add(x,y,1-2*c,this.ivory,(1-u)*2.4)
        }else{
          let x=-2+(a-.5)*46
          const y=s.carryHeight-6+8*cos(4.1*u+3*a)+5*b
          large.add(x,y,(c-.5)*17,this.ivory,2.18*sin(PI*u)*s.rise)
        }
      }
    }
    if(s.rise>0){
      for(let i=0;i<(k?351:1642);i++){
        const [a,b,c,d]=this.motes[i]
        const u=s.t-1.7-3.4*a
        if(u<=0||u>3.5)continue
        const x=(b-.5)*(27.4+u*3.4),z=(c>.5?1:-1)*(3+2*d+u*1.7)
        water.add(x,SEA+(5.5+7.9*d)*u-4.85*u*u,z,this.drops,.97)
        if(i%22===0&&!k)smoke.add(x,SEA+2.68*sin(u),z,this.drops,.34*max(0,1-u*.35))
      }
    }
    lum.done();water.done();large.done();smoke.done()
  }
}
