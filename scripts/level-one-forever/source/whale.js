import * as T from 'three'
import {applyPigment,finMaterial} from './pigment.js'
import {runoff} from './runoff.js'
import {crown} from './coronula.js'
import {colonies} from './encrust.js'
import {buildEye} from './blink.js'
import {group,mesh,C,tint,dataGeo,lit,Bake,halo} from './forms.js'
import {clamp,smooth,lerp,seedRandom} from './world.js'
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,exp}=Math
import {section,mouth} from './silhouette.js'
function skin(x,a,r=0){
  const [,y,h,w]=section(x)
  const latitude=Math.acos(clamp(cos(a),-1,1))
  const groove=latitude-mouth(x),head=smooth((x-5.8)/1.9)
  let bump=(-.175*exp(-groove*groove*1250)+.069*exp(-((groove-.051)**2)*947)+.04*exp(-((groove+.06)**2)*600))*head
  const fold=(latitude-.056*cos(.66*x)+.011*sin(2*x+latitude*5))*54
  bump-=(.05*cos(fold)+.012*cos(2*fold+.411*sin(x)))*(1+.136*cos(.38*x+latitude*13))*smooth((latitude-1.79)/.46)*smooth((x+2)/7)
  // The root of the flipper lies inside this broad deltoid.
  const arm=latitude-1.84+.069*(x-2.54)
  bump+=.324*exp(-(((x-2.38)*.561)**2+arm*arm*21))
  bump+=.032*sin(x*2.39+sin(a*15))*cos(a*16)*smooth((x+13)/5)
  bump*=smooth((16.3-x)/.79)*smooth((x+17.8)/.81)
  return [x,y+(h+bump+r)*cos(a),(w+bump+r)*sin(a)]
}
function torso(low,coarse=false){
  const pos=[],uv=[],colors=[],idx=[],n=low?32:coarse?101:242,m=low?18:coarse?94:218
  for(let i=0;i<=n;i++){
    const u=i/n,x=lerp(-17.8,16.3,u)
    for(let j=0;j<=m;j++){
      const v=j/m,a=v*TAU,lat=Math.acos(clamp(cos(a),-1,1)),p=skin(x,a)
      pos.push(...p);uv.push(u*2.6,v*1.9)
      let high=lerp(1,.45,(1-cos(a))*.5)
      const belly=smooth((lat-(1.94+.12*sin(x*.5)+.038*sin(x*5.6)))*14)*smooth((x+13)/8)
      let col=C(low?'#254763':'#284659').multiplyScalar(high).lerp(C('#c0d4cf'),belly)
      col.multiplyScalar(1+.04*cos(x*6.4)+.05*cos(13*a+x*.5)-.14*belly*(1-cos(a*58)))
      if(lat>mouth(x)&&lat<mouth(x)+.055&&x>6.5)col.multiplyScalar(.14)
      if(!low){
        const groove=lat-mouth(x),crease=smooth((x-5.8)/1.93)*Math.exp(-groove*groove*594)
        const k=(1-.72*crease)*(.89+.031*sin(11*a+x)+.045*cos(.77*x-a*8))
        col=C('#f7feff').multiplyScalar(k)
      }
      colors.push(col.r,col.g,col.b)
      const k=i*(m+1)+j
      if(i<n&&j<m)idx.push(k,k+1,k+m+1,k+m+1,k+1,k+m+2)
    }
  }
  return dataGeo(pos,null,uv,colors,idx)
}
function fin(kind,s,low,coarse=false){
  const pos=[],uv=[],idx=[],col=[]
  const n=low?10:coarse?56:174,m=low?8:coarse?18:36
  for(let i=0;i<=n;i++){
    const u=i/n,tail=kind==='fluke'
    const lobe=Math.pow(Math.sin(PI*(.006+.988*u)),.64)
    const width=tail?1.68*lobe+.72*(1-u):1.19*(.34+.82*lobe)*Math.pow(1-u,.21)+.06+.38*(1-u)**7
    const heel=low?0:Math.pow(1-u,6)
    const thick=(tail?.12+.51*(1-u):.079+.52*(1-u)+.56*heel)*(1-smooth((u-.928)/.072))
    const und=tail?0:Math.pow(Math.max(0,cos(u*PI*22+.781*sin(22*u+s)+.416*cos(13*u))),1.7)*(.134+.061*sin(39*u))
    const trail=(.91+.51*sin(21*u+s))*Math.pow(Math.max(0,cos(u*PI*35+1.3*sin(26*u))),2.6)
    const tip=1-smooth((u-.976)/.024)
    for(let j=0;j<=m;j++){
      const v=j/m,a=TAU*v
      const trailing=low?0:Math.pow(Math.max(0,-cos(a)),5)
      const serration=trailing*(tail?.084:.061)*trail
      const ax=cos(a)*(width+und*Math.max(0,cos(a))+.713*heel*(tail?.12:1)-serration)*tip
      const y=sin(a)*thick+(low?0:sin(76*u+sin(14*u))*.046*trailing*tip)
      const p=tail?[-u*u*5+.85*sin(u*PI)+ax,y+.95*u*u+ax*.22,s*u*7.9]:
        [ax-8.3*u,y-4.2*u-1.72*sin(PI*u)+.2*ax,s*(6.64*u+1.02*sin(u*PI)+.24*ax)]
      pos.push(...p);uv.push(u,low?v:s*(v+.125))
      const k=i*(m+1)+j
      if(i<n&&j<m){
        const v0=[k,k+m+1,k+1,k+1,k+m+1,k+m+2]
        if(s===1)v0.reverse()
        idx.push(...v0)
      }
      const edge=smooth((u*.87+cos(a)*.42+sin(a*3.2+17*u)*.085-.51)*6)
      const leading=trailing*(.53+.26*sin(u*25)+.14*sin(65*u+s))
      const pad=smooth((.17-u)*7)
      const flash=tail?Math.min(1,.087*edge+.565*leading+.65*smooth(-sin(a)*1.21)*smooth(u*5)):
        edge*(1-pad)
      const color=C(low?'#2e4855':'#2b414d').lerp(C('#e1e7d7'),low?tail?edge*.28:edge:flash)
      if(!low)color.multiplyScalar(.94+.062*cos(a*7+u*15)+.08*und-.12*pad)
      col.push(color.r,color.g,color.b)
    }
  }
  const geo=dataGeo(pos,null,uv,col,idx)
  if(!low){
    // Meet across the UV seam before animating. Both sides have the same
    // displacement and need to carry the same highlight.
    const normals=geo.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
    for(let i=0;i<n;i++){
      const k=i*(m+1)
      a.fromBufferAttribute(normals,k).add(b.fromBufferAttribute(normals,k+m)).normalize()
      for(const j of [k,k+m])normals.setXYZ(j,a.x,a.y,a.z)
    }
  }
  return geo
}
export class Leviathan{
  constructor(w){
    const {scene,m,low,tex}=w,rand=seedRandom(94571)
    this.root=group(scene);this.night={value:0};this.clock={value:0};this.fins=[];this.eyes=[];this.sparks=[];this.gifts=[]
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.025,bumpMap:low?null:tex.whaleskin,bumpScale:.044,flatShading:low,side:T.DoubleSide})
    const deform=material=>{
      let q=material.clone()
      q.customProgramCacheKey=()=>material===mat&&!low?'whale-hide':'whale-accessory'
      q.onBeforeCompile=shader=>{
        shader.uniforms.whaleT=this.clock
        shader.vertexShader='uniform float whaleT;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          float k=clamp((-position.x-1.2)/15.4,0.,1.);
          transformed.y+=sin(whaleT+position.x*.143)*3.7*k*k;
          transformed.z+=.67*k*k*sin(.51*whaleT+position.x*.089);
        `)
        shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          float f=clamp((-position.x-1.2)/15.4,0.,1.);
          float df=f>=1.?0.:-2.*f/15.4;
          float a=whaleT+position.x*.143;
          float b=.51*whaleT+position.x*.089;
          float dydx=3.7*(cos(a)*.143*f*f+sin(a)*df);
          float dzdx=.67*(cos(b)*.089*f*f+sin(b)*df);
          objectNormal.x-=dydx*objectNormal.y+dzdx*objectNormal.z;
        `)
        if(material===mat&&!low)applyPigment(shader,w,this.night)
      }
      return q
    }
    const dmat=deform(mat),body=mesh(this.root,torso(low),dmat)
    body.frustumCulled=false
    if(!low)w.detail?.add(body,torso(false,true))
    if(!low)body.customDepthMaterial=deform(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}))
    const finmat=low?mat.clone():finMaterial(mat,w,this.clock)
    const tailmat=low?finmat:finMaterial(mat,w,this.clock,true)
    const b=new Bake({solid:deform(m.solid),glass:deform(m.glass),lit:deform(m.lit),gold:deform(m.gold)})
    for(let side of [-1,1]){
      const fluke=mesh(this.root,fin('fluke',side,low),tailmat,-16.4,-3.45,0)
      const wing=mesh(this.root,fin('wing',side,low),finmat,3.3,-5.12,side*3.43)
      if(!low)for(const part of [fluke,wing]){
        const travel=fin(part===wing?'wing':'fluke',side,false,true)
        part.geometry.travel=travel;w.detail.add(part,travel)
        const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
        depth.onBeforeCompile=part.material.onBeforeCompile
        depth.customProgramCacheKey=part.material.customProgramCacheKey
        part.customDepthMaterial=depth
      }
      this.fins.push({side,fluke,wing})
      if(low)for(let i=0;i<39;i++){
        let u=i/39,x=6.65+u*9.63,n=6.65+(i+1)/39*9.63
        b.beam('solid','#071520',skin(x,mouth(x)*side,.135),skin(n,mouth(n)*side,.135),.038+.084*smooth(u*6)+sin(u*PI)*.032)
        b.beam('solid','#62737b',skin(x,(mouth(x)+.074)*side,.009),skin(n,(mouth(n)+.074)*side,.009),.022+.027*smooth(u*4))
      }
      const xx=6.81,a=1.426*side
      const ep=skin(xx,a,.03),eye=group(this.root,...ep)
      eye.rotation.order='YXZ'
      eye.rotation.y=side>0?.12:Math.PI-.12
      eye.rotation.x=-.12
      this.eyes.push(buildEye(w,eye,skin))
      if(!low)colonies(b,skin,rand,side,w,this.root,dmat)
      else for(let i=0;i<10;i++){
        const u=rand(),x=9+u*6.87,a=(rand()*.9+.14)*side
        const radius=.04+.13*rand()**2
        const p=skin(x,a,.013)
        b.add('rock_1','solid',tint('#415564',.8+.5*rand()),...p,radius*1.7,radius,radius*1.4)
        if(i%6===0)b.add('crown_9_0.1','solid','#ccbd9f',p[0],p[1]+radius*.35,p[2]+radius*.33*side,radius,radius,radius,-1.56+a)
      }
      if(low)for(let i=0;i<50;i++){
        const x=-14+rand()*24,u=(x+14)/24
        const a=side*(1.28+.28*sin(x*.5)+.16*cos(x*1.2)+.32*(rand()-.5))
        const rad=.016+rand()**5*.076,pt=skin(x,a,.012)
        b.add(low?'rock_0':'orb_6_4',i%5?'lit':'glass',i%5?tint('#67ded9',.5+rand()*2.1):'#e2b055',...pt,rad*1.71,rad,rad*.77)
      }
      if(low)for(let i=0;i<15;i++){
        const x=-10+i*1.04,a=(1.05+.24*sin(x*.7))*side,q=skin(x,a,.034)
        b.add('orb_10','lit',tint('#ffcf6b',2.6),...q,.113,.113,.113)
        if(i%3===0&&x>0)this.sparks.push(halo(this.root,...q,1.23,'#ffc572',.84))
      }
    }
    if(!low){crown(w,this.root,skin);this.flow=runoff(w,this.root,skin)}
    const anchors=[[-10.7,1.6],[-7,1.12],[-3.6,1.48],[.11,1.13],[3.65,1.22]]
    for(let [i,[x,a]] of anchors.entries()){
      const [u,y,z]=skin(x,a,.18)
      const star=group(this.root,u,y,z)
      const mat=lit('#ffeb9d',4.7)
      for(let j=0;j<4;j++){
        const angle=j*PI/2
        const R=j%2?.33:.46
        mesh(star,'cone_5',mat,-sin(angle)*R*.51,cos(angle)*R*.51,0,.203,R,.193,0,0,angle)
      }
      mesh(star,'orb_8',mat,0,0,0,.24,.21,.2)
      const glow=halo(star,0,0,.14,3.61,'#ffb43b',1.57)
      this.gifts.push({star,i,x,y,z,glow})
    }
    b.flush(this.root,false)
    this.root.visible=false
  }
  update(s,v){
    const t=s.time,w=s.rise
    this.root.visible=(s.phase==='reveal'||s.phase==='end')&&s.t>.58
    if(!this.root.visible)return
    this.night.value=s.night
    const a=this.clock.value=t*.79+sin(t*.49)*.31+sin(t*.162)*.98
    this.root.position.set(0,s.carryHeight-4.45*(1-smooth((s.t-1)/2.7)),0)
    this.flow?.(s,this.root.position.y)
    for(let {side,fluke,wing} of this.fins){
      const u=15.2/15.4,phase=a-16.4*.143
      fluke.position.y=section(-16.4)[1]+sin(phase)*3.7*u*u
      fluke.position.z=.67*u*u*sin(.51*a-16.4*.089)
      fluke.rotation.z=Math.atan(3.7*(.143*cos(phase)*u*u-2*u/15.4*sin(phase)))
      fluke.rotation.x=.057*sin(a)+side*.19*cos(a*.94+side*.08)
      wing.rotation.x=side*(.12+.24*sin(a*.9+side*.29))
      wing.rotation.z=.12*sin(a*1.2+1.9)+.09*cos(t*.73+side)
      wing.rotation.y=side*(.15*sin(a*.53)-.18)
    }
    const flutter=(t+.64*sin(.338*t)+.27*sin(t*.72))%10.2
    const blink=1.-smooth((flutter-.1)/.22)*(1-smooth((flutter-.36)/.34))*(1.-smooth(((v?.zoom||1)-1.5)/2.6))
    for(let update of this.eyes)update(.002+.998*smooth((s.t-3.62)/1.35)*blink,s.night)
    for(const {star,i,x,y,z,glow} of this.gifts){
      const f=s.t-5.1-i*.55
      star.visible=f>0&&(s.stars>>i&1)===1
      if(!star.visible)continue
      const k=clamp((-x-1.2)/15.4,0,1)**2
      star.position.set(x,y+sin(a+x*.143)*3.7*k+.089*sin(i+t*1.8),z+.67*k*sin(a*.51+x*.089))
      star.scale.setScalar(smooth(f/.41)*(.93+.077*sin(t*2.2+i)+.29*Math.exp(-f*1.21)))
      star.rotation.z=.053*sin(t*.87+i*1.23)
      const near=smooth(((v?.zoom||1)-1.08)/3.72)
      const clip=smooth((abs(v?.azimuth||0)-.87)/.59)
      glow.material.depthTest=clip>.99
      glow.material.opacity=(1.22+.28*sin(t*1.91+i)+2.56*Math.exp(-f*1.3))*(1-.668*near)*(1-clip)
    }
    this.sparks.forEach((p,i)=>p.material.opacity=.59+sin(t*2.32+i)*.34)
  }
}
