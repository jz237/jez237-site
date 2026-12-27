import * as T from 'three'
import {seaLight} from './beam.js'
import {navigator,tower} from './horology.js'
import {group,mesh,tint,halo,Bake,lit} from './forms.js'
import {SQUARE,smooth} from './world.js'
const PI=Math.PI,{sin,cos}=Math
export class Lantern{
  constructor(w){
    const {m,scene,low}=w,b=new Bake(m)
    this.low=low
    const root=this.root=group(scene,SQUARE,0,0)
    const head=this.head=group(root),shaft=this.shaft=group(root),light=this.light=group(root)
    const gold='#ffbe60',dark='#3b3933',copper='#b66931'
    if(!low)navigator(w,head)
    else{
      b.add('cube','metal',tint('#ffb76c',1.37),0,.76,0,1.51,1.41,1.51)
      for(let s of [-1,1]){
        b.box('solid',dark,0,.745,s*.754,1.22,1.22,.064)
        for(let i=0;i<4;i++){
          const a=i*PI/2
          b.add('cube','gold',gold,.501*sin(a),.765+cos(a)*.501,s*.789,.957,.056,.053,0,0,a)
        }
        for(let q of [-1,1]){
          b.add('pipe_9','gold',gold,q*.687,.793,s*.689,.134,1.31,.134)
        }
        b.add('crown_32_0.036','metal','#ffe892',0,.77,s*.799,.98,.98,.98)
        b.add('crown_24_0.026','gold',gold,0,.77,s*.841,.71,.71,.71)
        for(let q=0;q<12;q++){
          const a=q*PI/6
          b.add('cube','gold',q%3?copper:gold,.408*sin(a),.77+cos(a)*.408,s*.804,.031,.071,.035,0,0,-a)
        }
        b.add('cube','gold',gold,s*.75,.76,0,.07,.8,.8,PI/4)
      }
      b.add('cube','lit',tint('#ffcb5d',2.8),0,.775,.847,.392,.392,.13,0,0,PI/4)
      b.add('cube','gold',dark,0,.775,.925,.2,.2,.035,0,0,PI/4)
      b.add('cube','lit',tint('#ffe598',4.2),0,.775,.949,.115,.115,.04,0,0,PI/4)
      for(let u of [.077,1.485])b.add('cube','gold',gold,0,u,0,1.58,.143,1.58)
      b.flush(head)
    }
    this.lens=halo(head,0,.76,1.03,2.77,'#ffb94f',.7)
    this.emblems=[]
    for(let j=0;j<5;j++){
      const mat=lit('#ffe8ad',2.4)
      this.emblems.push(mesh(head,'orb_12',mat,-.405+j*.203,low?.128:.113,low?.816:.803,.082,low?.083:.066,.044))
    }
    if(!low)tower(w,shaft)
    else{
      b.add('cone_24_0.65','stone',tint('#e4e1c8',1.6),0,.365,0,1.89,.73,1.89)
      for(let j=0;j<3;j++){
        b.add('cone_24_0.94','solid',j===1?'#bc3b1e':'#8b5133',0,.18+j*.216,0,1.77-j*.189,.08,1.77-j*.189)
        b.add('pipe_22','gold',gold,0,.14+j*.213,0,1.84-j*.18,.016,1.84-j*.18)
      }
      b.add('pipe_24','solid',dark,0,.74,0,1.92,.051,1.92)
      b.add('pipe_24','lit',tint('#ffdd72',4.4),0,.856,0,1.15,.235,1.15)
      for(let i=0;i<12;i++){
        const a=i*PI/6
        b.add('pipe_7','gold',dark,sin(a)*.75,.864,cos(a)*.75,.039,.282,.039)
      }
      for(let i=0;i<6;i++)b.add('crown_24_0.016','gold',gold,0,.79+.037*i,0,1.26,1.26,.19,PI/2)
      b.flush(shaft)
    }
    this.glow=halo(light,0,0,0,low?9.4:6.8,'#ffba4a',1.44)
    const beamGeometry=low?new T.CylinderGeometry(3.66,.23,29,28,6,true):
      new T.CylinderGeometry(.27+.149*29,.27,29,56,1,false)
    const beamMat=low?new T.ShaderMaterial({
      uniforms:{proximity:{value:0}},transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`varying vec2 u;varying vec3 n,ray;
        void main(){
          u=uv;
          vec4 p=modelViewMatrix*vec4(position,1.);
          n=normalMatrix*normal;ray=-p.xyz;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`uniform float proximity;varying vec2 u;varying vec3 n,ray;
        void main(){
          float edge=smoothstep(.03,.86,abs(dot(normalize(n),normalize(ray))));
          float taper=pow(1.-u.y,3.)*(.31+.009*sin(u.x*87.));
          gl_FragColor=vec4(1.,.7,.35,taper*edge*(1.-proximity*.87));
        }`}):seaLight(w)
    for(let i of [-1,1])mesh(light,beamGeometry,beamMat,i*14.5,.5,0,1,1,1,0,0,-i*1.536)
    this.cones=light.children.slice(1)
    this.lamp=new T.PointLight('#ffbd5a',2,7)
    this.lamp.position.set(0,1.18,1.24);root.add(this.lamp)
  }
  update(s,v){
    const a=s.tower
    this.root.position.y=s.carryHeight
    this.head.position.y=a
    this.head.rotation.y=smooth(a/4.2)*2*PI
    this.shaft.visible=a>.01;this.shaft.scale.y=Math.max(.001,this.low?a:a/4.2)
    this.light.position.y=a*(this.low?.87:.856)
    this.light.visible=a>.78
    this.light.rotation.y=(s.ambient??s.time)*.91
    const close=!this.low&&v?smooth((5.8-v.height)/4.1):0
    for(const beam of this.cones)beam.material.uniforms.proximity.value=close
    this.glow.material.opacity=smooth(a/3.21)*(this.low?1.84:.876-.67*close)
    this.lens.material.opacity=(s.phase==='home'?1.95:.54)+sin((s.ambient??s.time)*3)*.27
    if(!this.low)this.lens.material.opacity*=.431-.22*close
    this.lamp.position.y=this.low?1.24+a*.84:1.24+a*.628
    this.lamp.intensity=s.phase==='home'?5.3:a>1?(this.low?13.44:7.44):1.06
    this.emblems.forEach((e,i)=>e.visible=!!(s.stars>>i&1))
  }
}
