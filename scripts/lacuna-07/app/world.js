import {Nursery} from './nursery.js'
import {Young} from './young.js'
import {Anatomy} from './morph.js'
import {Fauna} from './fauna.js'
import {Medium,Condensate} from './liquid.js'
import {Collector} from './probe.js'
import {Roots} from './incident.js'
import {AnnexReflection} from './reflection.js'
import {Discoveries} from './discoveries.js'
import {Scanner} from './section.js'
import {Bay} from './bay.js'
import {Eversion,CylinderColony} from './eversion.js'
import {Fluid} from './water.js'
import {T,V,U,gate,smooth,setU,group,mesh,TAU,sin,cos,clamp,seed,PI} from './core.js'
import {tissueMap} from './maps.js'
import {Well} from './set.js'
import {Optics} from './optics.js'
import {Ribbon,SEAM,BROW} from './rig.js'
import {flesh} from './tissue.js'
import {Colony} from './eyes.js'
import {Organs} from './organs.js'
import {conduct,shot,memory} from './director.js'
export class World{
 constructor(canvas){
 const r=this.renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false})
 const scene=this.scene=new T.Scene(),camera=this.camera=new T.PerspectiveCamera(36,1,.013,23)
 const rig=this.rig=new Ribbon(),m=memory(),s=conduct(0,0,m);rig.update(s)
 // Bounded light-volume proxy for the soft penumbra that one translucent
 // fold casts on another. The anatomy is the moving source, not a baked UV.
 this.lightBodies=Array.from({length:21},()=>new T.Vector4())
 this.shadowCentre=V()
 this.water=new Medium();this.drops=new Condensate()
 this.sources=Array.from({length:4},()=>new T.Vector4())
 this.marks=Array.from({length:6},()=>new T.Vector4())
 let u=this.u=U({currents:this.water.tex,condensate:this.drops.target.texture,heatSource:this.sources,spectral:0,spill:0,phantom:0,afterlight:0,peel:new T.Vector4(0,0,1,2),scar:this.marks,markCount:0,mottle:.53,alternate:0,communication:0,shadeBodies:this.lightBodies,time:0,lit:1,heat:0,pulse:0,white:1,lamp:V(),env:null,mapBio:tissueMap(),lesson:null,flatMode:0,rig:rig.texture,recoil:0,stretch:0,still:0,reveal:0,seamPulse:0,flow:0,unzip:0,filmSkin:0,opacityBody:1,signet:0,touchPoint:V(),touchGlow:0,gaze:V(),lookAway:0})
 let well=this.well=new Well(scene,u)
 const creature=this.creature=group(scene),vessels=this.vessels=flesh(creature,u)
 this.eyes=new Colony(creature,u,rig);this.organs=new Organs(creature,u,rig,vessels)
 this.anatomy=new Anatomy(creature,u,rig)
 this.fauna=new Fauna(creature,u,rig,vessels)
 this.probe=new Collector(this);this.roots=new Roots(this)
 this.fluid=new Fluid(scene,u,rig)
 this.optics=new Optics(r,u);u.lesson.value=this.optics.ink
 this.discoveries=new Discoveries(scene,u,rig)
 this.bay=new Bay(scene,u,well,this.optics.u.ridges.value)
 this.eversion=new Eversion(scene,u,rig);this.wall=new CylinderColony(scene,u,this.eyes)
 this.young=new Young(this)
 this.nursery=new Nursery(this)
 this.scanner=new Scanner(scene,this,document.querySelector('#section'))
 this.reflector=new AnnexReflection(scene,u)
 this.optics.u.annex.value=this.reflector.target.texture
 this.bay.update(s);well.update(s);well.capture(r)
 this.resize(1)
 }
 resize(q=1){
 const w=innerWidth,h=innerHeight
 this.renderer.setPixelRatio(q);this.renderer.setSize(w,h,false);this.camera.aspect=w/h
 }
 draw(s,m,override){
 const {camera:c,rig,u,well,eyes,organs,optics}=this
 s.low=m.small
 const dt=s.dt??0
 rig.update(s);well.update(s);eyes.update(s);organs.update(s)
 this.water.step(dt,s,organs.hearts)
 this.drops.draw(this.renderer,s,dt)
 this.fluid.update(s,this.renderer.domElement.height)
 this.anatomy.update(s);this.fauna.update(s);this.probe.update(s);this.roots.update(s)
 const wounds=s.wounds||[]
 for(let i=0;i<wounds.length;i++){
  let {a,b,size,age}=wounds[i];this.marks[i].set(a,b,size*(1.-smooth(3,37,age)),size*smooth(9,32,age))
 }
 let cut=s.dissection
 u.peel.value.set(sin(cut?.angle||0),0,cos(cut?.angle||0),cut?cut.depth:2)
 setU(u,{spectral:s.spectral||0,communication:s.communication||0,alternate:s.alternate||0,mottle:s.hue??.5,markCount:wounds.length,spill:s.spill||0,afterlight:s.infest||0,phantom:s.ghost||0})
 for(let j=0;j<18;j++){
   const a=j*TAU/18,p=rig.at(a,0,0,this.shadowCentre)
   const src=rig.data,k=(256+Math.floor(256*j/18))*4
   const r=Math.hypot(src[k],src[k+1],src[k+2])
   this.lightBodies[j].set(p.x,p.y,p.z,.069+.62*r)
 }
 for(let i=0;i<3;i++){
   const h=organs.hearts[i],p=h.position
   this.sources[i].set(p.x,p.y,p.z,s.beats[i]-(i===1?(s.heatLoss||0)*1.16:0))
   this.lightBodies[18+i].set(p.x,p.y,p.z,.039+.63*h.scale.x)
 }
 this.bay.update(s);this.discoveries.update(s,m);this.eversion.update(s);this.wall.update(s)
 this.young.updateStory(s,m);this.nursery.update(s)
 const child=this.young,point=child.navel
 this.sources[3].set(point.x,point.y,point.z,child.body.visible?s.after.larva*(.51+.35*s.after.childBeat+.35*s.after.stolen):0)
 this.creature.visible=s.flatten<.995
 this.scanner.update(s,m)
 const frame=s.incident!=null?s.story.camera(s,this,m.reduced):shot(s,this),view=override?.(frame,s,this)||frame
 // A spar may cross the lens, but it must never blink out of existence.
 // Director paths and rail timing keep all near planes clear of hardware.
 c.position.copy(view.eye);c.fov=2*Math.atan(Math.tan(view.fov*PI/360)*Math.max(1,1.03/c.aspect))*180/PI;c.lookAt(view.aim)
 if(c.aspect<=.93&&s.tray>.0005)c.setViewOffset(c.aspect,1,0,s.tray,c.aspect,1)
 else if(c.view?.enabled)c.clearViewOffset()
 c.updateProjectionMatrix();c.updateMatrixWorld()
 this.reflector.update(this.renderer,this.scene,s,m.small)
 setU(u,{filmSkin:s.filmSkin,stretch:s.heave,time:s.t,white:s.white,pulse:s.beats[0],lit:s.lit,heat:s.pressure,recoil:s.startle,still:s.still,seamPulse:s.seamPulse,flow:s.flow,opacityBody:s.opacityBody,unzip:s.unzip,signet:s.signet,touchPoint:m.point,touchGlow:s.pressure,gaze:c.position,lookAway:s.lookAway,flatMode:+!!m.flat})
 optics.draw(this.scene,c,{focus:m.focus||view.focus||view.eye.distanceTo(view.aim),aperture:m.sharp?0:view.aperture??1,trace:s.trace,wipe:m.mirror!=null&&s.t>=m.mirror&&s.t-m.mirror<16?smooth(11,16,s.t-m.mirror):s.wipe,smear:s.smear,echo:s.echo,contactAge:s.age,drawFog:s.dew||0,fog:s.fog,last:s.last,annexLevel:Math.max(smooth(520,523,s.f)*(.81-.45*smooth(534,540,s.f)),(s.ghost||0)*.69),shiver:s.shake,recoilAge:s.recoilAge,inkFade:1.-smooth(519,523,s.f),prints:1.-.88*gate(469,475,499,517,s.f),grade:m.raw?0:1,small:+!!m.small,clearSpot:s.clearSpot})
 this.view=view
 }
}
