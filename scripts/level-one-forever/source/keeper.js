import * as T from 'three'
import {helmetKit,bootKit,surfaceDetail} from './outfit.js'
import {group,mesh,Bake,V,tint,standard,lit,halo,glowTex,dataGeo} from './forms.js'
import {clamp,lerp,smooth,terrain,ease} from './world.js'
const PI=Math.PI
// The same little diver throughout. Rig is jointed at the neck, hips, knees, ankles and shoulders.
export class Keeper{
  constructor(world){
    const {low,scene,tex}=world
    const rig=this.rig=group(scene),ch=this.body=group(rig),shell=this.helm=group(ch,0,1.035,0)
    const make=(color,rough=.8,metal=0)=>low?new T.MeshLambertMaterial({color,flatShading:true}):standard(color,rough,metal)
    const sun=make('#ffac17',.45,.15),copper=make('#ce762c',.39,.66),brass=make('#ffd474',.3,.65),leather=make('#45252a',.82),rubber=make('#14202c',.68)
    const coat=make('#f29e0c',.86),dark=make('#34414a',.78),red=make('#d92d17',.77)
    const visor=make('#092631',.15,.58),ivory=make('#fff5cd',.38,.17),glow=lit('#adffff',3),fire=lit('#ffbe58',3.9)
    const cap=low?'cube':'cap',ball=low?'rock_0':'orb_24_18',pip=low?'pipe_6':'pipe_20'
    this.dark=dark
    if(!low){
      sun.roughness=.29;sun.metalness=.32
      visor.roughness=.109;visor.metalness=.58;visor.envMapIntensity=1.52
      if(tex.bronze){
        brass.bumpMap=copper.bumpMap=sun.bumpMap=tex.bronze
        brass.bumpScale=.017;copper.bumpScale=.021;sun.bumpScale=.009
      }
      for(let fabric of [red,coat,dark])surfaceDetail(fabric,'thread')
      for(let metal of [copper,sun,leather])surfaceDetail(metal,'grain')
    }
    const ell=(o,m,x,y,z,a,b,d)=>mesh(o,ball,m,x,y,z,a,b,d)
    const band=(o,m,x,y,z,w,h,d)=>mesh(o,pip,m,x,y,z,w,h,d)
    mesh(ch,low?'cone_6_0.74':'cone_20_0.78',coat,0,.605,0,.51,.43,.65)
    band(ch,copper,0,.425,0,.493,.028,.634)
    band(ch,leather,0,.549,0,.505,.093,.634)
    mesh(ch,cap,brass,.256,.55,0,.04,.106,.119)
    mesh(ch,cap,leather,-.039,.53,.3,.144,.127,.077)
    mesh(ch,cap,brass,-.039,.541,.34,.029,.03,.021)
    const bag=group(ch,-.29,.658,0)
    mesh(bag,cap,leather,-.04,.005,0,.26,.438,.427)
    for(let s of [-1,1]){
      band(bag,copper,-.113,.024,s*.11,.164,.367,.164)
      ell(bag,brass,-.113,.19,s*.11,.16,.121,.16)
      for(let i of [-1,1])band(bag,rubber,-.113,i*.093,s*.11,.17,.042,.17)
    }
    mesh(bag,cap,fire,-.205,.041,0,.025,.16,.075)
    if(!low){
      for(let s of [-1,1]){
        mesh(ch,'cap',leather,.178,.655,.176*s,.069,.22,.062,0,0,.2)
        mesh(ch,'cube',brass,.222,.697,.154*s,.023,.04,.058,0,0,.2)
      }
      const l=new T.PointLight('#ff9936',.35,2.1)
      l.position.set(-.4,.7,.33);ch.add(l)
    }
    for(let i=0;i<2;i++)mesh(ch,low?'pipe_6':'crown_26_0.13',red,0,.814+i*.036,0,.6,.55,.55,PI/2,0,-.08)
    ell(ch,red,-.342,.835,.11,.24,.2,.183)
    ell(shell,sun,0,.12,0,.864,.824,.868)
    mesh(shell,cap,copper,.232,.112,0,.499,.538,.855)
    mesh(shell,cap,brass,.258,.126,0,.49,.501,.816)
    mesh(shell,cap,rubber,.294,.117,0,.478,.469,.792)
    mesh(shell,cap,visor,.307,.13,0,.48,.419,.751)
    this.blinks=[]
    for(let s of [-1,1]){
      const eye=mesh(shell,cap,glow,.547,.112,s*.144,.023,.146,.066)
      this.blinks.push(eye)
      mesh(shell,pip,rubber,-.055,.112,s*.429,.31,.065,.31,PI/2)
      mesh(shell,pip,copper,-.055,.112,s*.46,.25,.05,.25,PI/2)
      mesh(shell,pip,brass,-.055,.112,s*.492,.157,.029,.157,PI/2)
      mesh(shell,pip,dark,-.055,.112,s*.511,.081,.015,.081,PI/2)
      if(!low){
        for(let j=0;j<6;j++){
          const a=j*PI/3
          ell(shell,ivory,-.055+.103*Math.sin(a),.112+.103*Math.cos(a),s*.489,.029,.029,.033)
        }
        ell(shell,ivory,.485,.247,s*.285,.03,.029,.11)
      }
    }
    if(!low){
      mesh(shell,'crown_36_0.014',copper,-.104,.119,0,.84,.84,.84,0,PI/2)
      for(let i=0;i<5;i++)mesh(shell,'cap',copper,-.377,.17+i*.031,0,.062,.012,.24)
      const lens=group(shell,.224,.457,0)
      mesh(lens,'pipe_20',leather,0,0,0,.179,.128,.179,0,0,PI/2)
      mesh(lens,'pipe_20',brass,.068,0,0,.168,.049,.168,0,0,PI/2)
      ell(lens,fire,.094,0,0,.045,.121,.121)
      halo(lens,.145,0,.03,.62,'#ffc044',.78)
    }
    if(!low)helmetKit(world,ch,shell,bag)
    this.limbs=[]
    for(let s of [-1,1]){
      const arm=group(ch,-.01,.726,s*.306),wrist=group(arm,0,-.193,0)
      mesh(arm,cap,coat,0,-.095,0,.197,.264,.182)
      band(wrist,copper,0,-.037,0,.174,.048,.174)
      ell(wrist,leather,0,-.119,.005*s,.193,.181,.181)
      ell(wrist,leather,.061,-.081,-.01*s,.1,.097,.109)
      const hip=group(ch,0,.398,s*.139),knee=group(hip,0,-.168,0)
      mesh(hip,cap,dark,0,-.078,0,.206,.201,.192)
      mesh(knee,cap,leather,0,-.085,0,.185,.202,.18)
      band(knee,copper,0,-.05,0,.196,.03,.196)
      mesh(knee,cap,leather,.046,-.147,0,.303,.134,.205)
      mesh(knee,cap,rubber,.047,-.215,0,.31,.055,.22)
      if(!low)bootKit(world,knee,wrist,s)
      this.limbs.push({arm,wrist,hip,knee,s})
    }
    this.scarf=group(ch,-.29,.847,.148)
    this.strip=[]
    for(let k=0;k<2;k++){
      const pos=[],idx=[],uv=[],colors=[]
      const N=low?6:24
      for(let i=0;i<=N;i++){
        for(let j=0;j<4;j++){
          pos.push(0,0,0);uv.push(i/N,j/3)
          if(i>=N-2&&i<N)colors.push(1,.61,.12)
          else colors.push(...(j===0?[.45,.012,.008]:j===3?[1,.18,.018]:[.92,.034,.008]))
          let a=i*4+j
          if(i<N&&j<3)idx.push(a,a+1,a+4,a+1,a+5,a+4)
        }
      }
      const g=dataGeo(pos,null,uv,colors,idx)
      const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:'#450400'})
      if(!low)surfaceDetail(material,'thread')
      const strip=mesh(this.scarf,g,material)
      strip.frustumCulled=false;strip.castShadow=false
      this.strip.push({N,g})
    }
    const canopy=this.canopy=group(rig,0,1.83,0)
    let b=new Bake(world.m)
    for(let i=0;i<14;i++){
      const a=i/14*2*PI,c=(i+1)/14*2*PI
      const p0=[1.48*Math.cos(a),0,1.09*Math.sin(a)],p1=[1.48*Math.cos(c),0,1.09*Math.sin(c)]
      const k0=[p0[0]*.67,.34,p0[2]*.67],k1=[p1[0]*.67,.34,p1[2]*.67]
      const col=i%4<2?'#dc4124':'#ffbc42'
      b.face('cloth',col,p0,p1,k0);b.face('cloth',col,p1,k1,k0);b.face('cloth',col,k0,k1,[0,.46,0])
      b.beam('gold','#7a4425',p0,k0,.027);b.beam('gold','#915320',k0,[0,.47,0],.021)
      if(i%2===0)b.beam('gold','#b47946',p0,[.01,-1.18,p0[2]*.26],.021)
    }
    b.flush(canopy)
    this.shadow=mesh(scene,'plane',new T.MeshBasicMaterial({transparent:true,map:glowTex(64,true),opacity:.72,color:'#05060a',depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),0,0,0,1.4,.73,1,-PI/2)
    this.angle=-.5;this.run=0;this.spread=0;this.lastTime=0
  }
  update(s){
    const h=s.hero, t=s.time, dt=clamp(t-this.lastTime,0,.1)
    this.lastTime=t
    const fly=h.feet<0, stride=Math.sin(h.walk),step=Math.cos(h.walk)
    this.run=ease(this.run,clamp(Math.abs(h.vx)*.165,0,1),12,dt)
    const moving=this.run
    this.angle=ease(this.angle,h.face===1?-.63:-PI+.63,16,dt)
    this.spread=ease(this.spread,h.glide?1:0,17,dt)
    this.rig.visible=s.sink<=0
    this.rig.position.set(h.x,h.y,0)
    this.rig.rotation.y=this.angle
    const bounce=fly?0:Math.abs(step)*moving*.046
    this.body.scale.y=1-h.squish*.7;this.body.scale.x=1+h.squish*.45
    this.body.position.y=bounce+Math.sin(t*2.35)*.009
    this.body.rotation.z=h.dive?-.8:h.glide?.19:-moving*.1+Math.sin(t*2.3)*.016
    this.helm.rotation.z=.038*Math.cos(h.walk)*moving+.062*Math.sin(t*1.5)-.045+clamp(h.vy*.018,-.17,.18)
    this.helm.rotation.y=.2*Math.sin(.85*t)*(1-moving)
    for(let e of this.blinks)e.scale.y=(t%4.3<.086&&t>1)?.013:.146
    for(let {arm,wrist,hip,knee,s:side} of this.limbs){
      const swing=side*stride*moving
      hip.rotation.z=fly?(h.dive?.1:side*.55+.16):swing*.94+.12
      knee.rotation.z=fly?(side<0?-.72:-.34):-.15-.83*moving*Math.max(0,step*side)
      arm.rotation.z=fly?(h.glide?2.89:1.82*side):-.9*swing-.08+.08*Math.sin(t*2+side)
      arm.rotation.x=fly?-.4*side:-.16*side
      wrist.rotation.z=.4+(fly?.15:moving*.36)
    }
    this.canopy.visible=this.spread>.03
    this.canopy.scale.setScalar(Math.max(.01,this.spread))
    this.canopy.rotation.z=.065*Math.sin(t*2.5)
    for(let k=0;k<2;k++){
      const {g,N}=this.strip[k],v=g.attributes.position
      for(let i=0;i<=N;i++){
        const a=i/N,wave=sinusoid(t,a,k)
        const fall=.54*(1-moving)-.08+clamp(h.vy*.035,-.52,.47)*(fly?1:0)
        for(let j=0;j<4;j++){
          const off=[-.06,-.045,.084,.1][j]*(k?.76:1)
          v.setXYZ(i*4+j,-a*(.76+.64*moving)*(k?.73:1)+off*.4*a,-fall*a*a+wave*a+off-.11*k*a,.07+.12*a*Math.sin(a*6+t*3.8)-a*.27*k+.06*off)
        }
      }
      v.needsUpdate=true;g.computeVertexNormals()
    }
    const ground=s.rise>0?h.y:terrain(h.x,t,h.y+.25,s.mill)
    const above=Math.max(0,h.y-ground)
    this.shadow.position.set(h.x,ground+.082,.04)
    this.shadow.visible=ground>-3&&this.rig.visible
    this.shadow.material.opacity=.79/(1+above*1.8)
  }
}
function sinusoid(t,a,k){return .16*Math.sin(a*6.6-t*6+k*.27)+.048*Math.sin(10*a-t*10.8)+.1*Math.sin(t*2.9)}
