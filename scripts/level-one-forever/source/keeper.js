import * as T from 'three'
import {coatKit,limbKit,pennant} from './outfit.js'
import {silkwings} from './glider.js'
import {buildHelmet} from './divingbell.js'
import {suitMaterials} from './patina.js'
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
    this.blinks=[]
    this.low=low;this.soleshade=world.soleshade
    const bag=group(ch,-.29,.658,0)
    if(!low){
      suitMaterials(world.m,tex)
      buildHelmet(world,shell,bag)
      coatKit(world,ch,bag)
    }else{
      const ell=(o,m,x,y,z,a,b,d)=>mesh(o,ball,m,x,y,z,a,b,d)
      const band=(o,m,x,y,z,w,h,d)=>mesh(o,pip,m,x,y,z,w,h,d)
      mesh(ch,low?'cone_6_0.74':'cone_20_0.78',coat,0,.605,0,.51,.43,.65)
      band(ch,copper,0,.425,0,.493,.028,.634)
      band(ch,leather,0,.549,0,.505,.093,.634)
      mesh(ch,cap,brass,.256,.55,0,.04,.106,.119)
      mesh(ch,cap,leather,-.039,.53,.3,.144,.127,.077)
      mesh(ch,cap,brass,-.039,.541,.34,.029,.03,.021)
      mesh(bag,cap,leather,-.04,.005,0,.26,.438,.427)
      for(let s of [-1,1]){
        band(bag,copper,-.113,.024,s*.11,.164,.367,.164)
        ell(bag,brass,-.113,.19,s*.11,.16,.121,.16)
        for(let i of [-1,1])band(bag,rubber,-.113,i*.093,s*.11,.17,.042,.17)
      }
      mesh(bag,cap,fire,-.205,.041,0,.025,.16,.075)
      for(let i=0;i<2;i++)mesh(ch,low?'pipe_6':'crown_26_0.13',red,0,.814+i*.036,0,.6,.55,.55,PI/2,0,-.08)
      ell(ch,red,-.342,.835,.11,.24,.2,.183)
      ell(shell,sun,0,.12,0,.864,.824,.868)
      mesh(shell,cap,copper,.232,.112,0,.499,.538,.855)
      mesh(shell,cap,brass,.258,.126,0,.49,.501,.816)
      mesh(shell,cap,rubber,.294,.117,0,.478,.469,.792)
      mesh(shell,cap,visor,.307,.13,0,.48,.419,.751)
      for(let s of [-1,1]){
        const eye=mesh(shell,cap,glow,.547,.112,s*.144,.023,.146,.066)
        this.blinks.push(eye)
        mesh(shell,pip,rubber,-.055,.112,s*.429,.31,.065,.31,PI/2)
        mesh(shell,pip,copper,-.055,.112,s*.46,.25,.05,.25,PI/2)
        mesh(shell,pip,brass,-.055,.112,s*.492,.157,.029,.157,PI/2)
        mesh(shell,pip,dark,-.055,.112,s*.511,.081,.015,.081,PI/2)
      }
    }
    this.limbs=[]
    for(let s of [-1,1]){
      const arm=group(ch,-.01,.726,s*.306),wrist=group(arm,0,-.193,0)
      const hip=group(ch,0,.398,s*.139),knee=group(hip,0,-.168,0)
      if(!low)limbKit(world,arm,wrist,hip,knee,s)
      else{
        mesh(arm,cap,coat,0,-.095,0,.197,.264,.182)
        mesh(wrist,pip,copper,0,-.037,0,.174,.048,.174)
        mesh(wrist,ball,leather,0,-.119,.005*s,.193,.181,.181)
        mesh(wrist,ball,leather,.061,-.081,-.01*s,.1,.097,.109)
        mesh(hip,cap,dark,0,-.078,0,.206,.201,.192)
        mesh(knee,cap,leather,0,-.085,0,.185,.202,.18)
        mesh(knee,pip,copper,0,-.05,0,.196,.03,.196)
        mesh(knee,cap,leather,.046,-.147,0,.303,.134,.205)
        mesh(knee,cap,rubber,.047,-.215,0,.31,.055,.22)
      }
      this.limbs.push({arm,wrist,hip,knee,s})
    }
    this.scarf=group(ch,-.29,.847,.148)
    this.strip=[]
    for(let k=0;k<2;k++){
      const pos=[],idx=[],uv=[],colors=[]
      const N=low?6:44,W=low?4:13
      for(let i=0;i<=N;i++){
        for(let j=0;j<W;j++){
          pos.push(0,0,0);uv.push(i/N,j/(W-1))
          if(low&&i>=N-2&&i<N)colors.push(1,.61,.12)
          else if(low)colors.push(...(j===0?[.45,.012,.008]:j===3?[1,.18,.018]:[.92,.034,.008]))
          else colors.push(...(j===0||j===W-1?[.23,.011,.007]:[.79,.038,.012]))
          let a=i*W+j
          if(i<N&&j<W-1)idx.push(a,a+1,a+W,a+1,a+W+1,a+W)
        }
      }
      const g=dataGeo(pos,null,uv,colors,idx)
      const material=low?new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:'#450400'}):pennant(tex)
      const strip=mesh(this.scarf,g,material)
      strip.frustumCulled=false;strip.castShadow=false
      this.strip.push({N,W,g})
    }
    const canopy=this.canopy=group(rig,0,1.83,0)
    if(!low)silkwings(world,canopy)
    else{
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
    }
    this.shadow=mesh(scene,'plane',new T.MeshBasicMaterial({transparent:true,map:glowTex(64,true),opacity:.72,color:'#05060a',depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),0,0,0,1.4,.73,1,-PI/2)
    if(!low){
      // Keep a short contact shadow under each welt even in a close side view.
      for(const limb of this.limbs){
        const pad=limb.pad=mesh(scene,'plane',this.shadow.material.clone(),0,0,0,.583,.341,1,-PI/2)
        pad.renderOrder=1
      }
    }
    this.angle=-.5;this.run=0;this.spread=0;this.lastTime=0
  }
  update(s){
    const h=s.hero, t=s.ambient??s.time, dt=clamp(t-this.lastTime,0,.1)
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
      const {g,N,W}=this.strip[k],v=g.attributes.position
      for(let i=0;i<=N;i++){
        const a=i/N,wave=sinusoid(t,a,k)
        const fall=.54*(1-moving)-.08+clamp(h.vy*.035,-.52,.47)*(fly?1:0)
        for(let j=0;j<W;j++){
          const u=j/(W-1)
          const off=(this.low?[-.06,-.045,.084,.1][j]:u*.176-.081)*(k?.76:1)
          const flex=this.low?0:.024*Math.sin(a*6-u*4.8+t*2.3)+.006*Math.cos(a*8+u*15)+.018*a*Math.cos(u*3+t)
          const drift=this.low?0:.12*a*Math.cos(t*2.1+k)*Math.pow(1-moving,2)
          const fringe=this.low?0:.05*Math.sin(Math.PI*u)*a**6
          v.setXYZ(i*W+j,-a*(.76+.64*moving)*(k?.73:1)+off*.4*a+fringe,-fall*a*a+wave*a+off-.11*k*a+flex*.21,.07+.12*a*Math.sin(a*6+t*3.8)-a*.27*k+.06*off+flex+drift)
        }
      }
      v.needsUpdate=true;g.computeVertexNormals()
    }
    const ground=s.rise>0?h.y:terrain(h.x,t,h.y+.25,s.mill)
    const above=Math.max(0,h.y-ground)
    this.shadow.position.set(h.x,ground+.082,.04)
    this.shadow.visible=ground>-3&&this.rig.visible
    this.shadow.material.opacity=(this.low?.79:.52)/(1+above*1.8)
    if(!this.low)for(let limb of this.limbs){
      const pad=limb.pad
      pad.visible=this.shadow.visible&&above<.37
      const base=(limb.s<0?this.soleshade.leftSole:this.soleshade.rightSole).value
      if(!pad.visible){base.w=0;continue}
      const bend=limb.hip.rotation.z,knee=bend+limb.knee.rotation.z
      const dx=.041+.168*Math.sin(bend)+.203*Math.sin(knee)
      const dz=.139*limb.s
      const c=Math.cos(this.angle),sin=Math.sin(this.angle)
      pad.position.set(h.x+dx*c+dz*sin,ground+.023,dz*c-dx*sin)
      this.soleshade.footAxis.value.set(c,-sin)
      base.set(pad.position.x,pad.position.z,ground,Math.max(0,1-above*6-1.49*(1-Math.cos(knee))))
      pad.rotation.set(-PI/2,this.angle,0,'YXZ')
      pad.material.opacity=.78*Math.max(0,1-above*2.7)*(1-Math.min(.8,1.56*(1-Math.cos(knee))))
    }
  }
}
function sinusoid(t,a,k){return .16*Math.sin(a*6.6-t*6+k*.27)+.048*Math.sin(10*a-t*10.8)+.1*Math.sin(t*2.9)}
