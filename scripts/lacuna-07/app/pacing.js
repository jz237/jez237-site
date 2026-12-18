import {clamp} from './core.js'
export class Cadence{
 constructor(world){
 this.world=world;this.gpu=world.renderer.getContext()
 this.desktop=!globalThis.matchMedia?.('(pointer:coarse)').matches&&(globalThis.navigator?.hardwareConcurrency??8)>=6
 this.window=[];this.cpu=[];this.mode='auto';this.factor=1;this.cool=0;this.slow=0;this.fast=0;this.base=1
 this.resize()
 }
 resize(){
  let cap=this.mode==='high'?4400000:2160000
  this.base=Math.min(devicePixelRatio,2,Math.sqrt(cap/(innerWidth*innerHeight)))
  this.res=this.base*(this.mode==='high'?1:this.mode==='low'?.62:this.factor)
  this.world.resize(this.res)
  let rt=this.world.optics.target,ms=(this.mode==='high'||this.mode==='auto'&&this.desktop&&this.factor>.96)?Math.min(4,this.world.renderer.capabilities.maxSamples):0
  if(rt.samples!==ms){rt.samples=ms;rt.dispose()}
 }
 sample(dt,cpu,t){
  if(dt>.4||dt<.001){this.window=[];this.cpu=[];return}
  this.window.push(dt*1000);this.cpu.push(cpu)
  if(this.window.length<120)return
  let copy=this.window.sort((a,b)=>a-b)
  let avg=copy.reduce((a,b)=>a+b,0)/copy.length
  this.stats={fps:1000/avg,p50:copy[60],p95:copy[114],worst:copy[119],cpu:this.cpu.reduce((a,b)=>a+b,0)/this.cpu.length}
  this.window=[];this.cpu=[]
  if(this.mode!=='auto'||t<this.cool)return
  if(avg>21&&this.stats.p95>25){this.slow++;this.fast=0}
  else if(avg<17.45&&this.stats.p95<19.5){this.fast++;this.slow=0}
  else this.slow=this.fast=0
  if(this.slow>=2||this.fast>=6){
   let before=this.factor
   this.factor=clamp(this.factor+(this.slow?-.12:.06),.55,1)
   this.slow=this.fast=0;this.cool=t+6
   if(this.factor!==before)this.resize()
  }
 }
}
