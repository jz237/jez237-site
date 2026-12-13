import {eyeBatch} from './eyes.js'
import {T,V} from './core.js'
// Local planar render for the annex. Reflected rays are bent again on the cylindrical front.
// Never render the tank into itself; the camera sees only the rigged bay.
export class AnnexReflection{
 constructor(scene,u){
  this.target=new T.WebGLRenderTarget(512,512,{depthBuffer:true,minFilter:T.LinearFilter})
  this.camera=new T.PerspectiveCamera(57,1,.12,12)
  this.camera.position.set(0,.013,1.1);this.camera.lookAt(0,-.086,5.03)
  this.objects=scene.children.filter(o=>!o.isLight&&!o.userData.inCube)
  this.visitor=eyeBatch(scene,u,1,72,1)
  this.visitor.inst.visible=false;this.matrix=new T.Matrix4()
  this.last=-99
 }
 update(r,scene,s,small){
  if(s.f<=520&&!(s.ghost>.001))return
  let step=small?.125:.066
  if(s.f>545)step=small?.34:.21
  if(Math.abs(s.t-this.last)<step)return
  this.last=s.t
  const hidden=this.objects.filter(o=>o.visible)
  for(let o of hidden)o.visible=false
  if(s.ghost>.002){
    this.visitor.inst.visible=true
    const d=s.ghost*.396
    this.visitor.put(0,this.matrix.makeScale(-2.04*d,.56*d,-d).setPosition(.24+.41*Math.sin(s.t*.39),.16,3.884),.85+.134*Math.sin(s.t*1.69),.325,1,.54)
    this.visitor.done()
  }
  r.setRenderTarget(this.target);r.render(scene,this.camera);r.setRenderTarget(null)
  this.visitor.inst.visible=false;for(let o of hidden)o.visible=true
 }
}
