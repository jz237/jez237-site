import * as T from 'three'
import {mesh} from './forms.js'
import {seedRandom,SEA} from './world.js'

// Narrow sheets of seawater and the individual beads breaking away from
// them. Evaluate the tail and the lift at the instant each drop left the
// skin. The ribbons narrow as they accelerate. No particle upload per frame.
export function runoff(w,parent,skin){
  const p=[],u=[],release=[],velocity=[],index=[]
  const rand=seedRandom(76233)
  const compact=w.detail.mobile
  for(let side of [1,-1]){
    for(let i=0;i<(compact?29:58);i++){
      const x=-13.43+28.57*rand(),base=1.415+.381*rand()
      const start=2.13+.732*rand(),duration=2.89+1.46*rand()
      const width=.071+.392*rand()**2
      const count=compact?11:24
      for(let j=0;j<=count;j++){
        const veil=j===0
        const q=x+(rand()-.5)*width
        const orig=skin(q,side*(base+rand()*.18),veil?-.107:.012)
        const along=(rand()-.632)*(veil?1.07:1.74)
        const out=side*(.516+rand()*(veil?.65:1.39))
        const down=.37+rand()*(veil?.99:2.13)
        const radius=veil?width:.0034+rand()**3*.009
        const seed=rand(),lifetime=1.13+.75*rand(),n=veil?27:1
        for(let k=0;k<=n;k++){
          const a=p.length/3
          for(let e of [-1,1]){
            p.push(...orig);u.push(e,k/n)
            release.push(start,duration,seed,veil?-lifetime:lifetime)
            velocity.push(along,down,out,radius)
          }
          if(k)index.push(a-2,a-1,a,a,a-1,a+1)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [key,array,size] of [['position',p,3],['uv',u,2],['release',release,4],['speed',velocity,4]]){
    g.setAttribute(key,new T.Float32BufferAttribute(array,size))
  }
  g.setIndex(index)
  const moment={value:0},clock={value:0},rise={value:0}
  const m=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    uniforms:{moment,clock,rise,waterline:{value:SEA},night:w.sea.params.night,foam:{value:w.tex.swell}},
    vertexShader:`
      attribute vec4 release,speed;
      varying vec4 stream;
      varying vec3 wet;
      uniform float moment,clock,rise;
      float lifted(float t,float now){
        float r=smoothstep(1.6,8.6,t);
        return (17.+sin(now*.9)*.44)*r-4.45*(1.-smoothstep(1.,3.7,t));
      }
      vec2 wave(float x,float t){
        float a=t*.79+sin(t*.49)*.31+sin(t*.162)*.98;
        float k=clamp((-x-1.2)/15.4,0.,1.);
        return k*k*vec2(3.7*sin(a+x*.143),.67*sin(.51*a+x*.089));
      }
      void main(){
        float sheet=step(release.w,0.);
        float life=abs(release.w);
        float u=fract(moment/life+release.z);
        float age=mix(u*life+(.006+.009*release.z)*uv.y,uv.y*1.36,sheet);
        float t=moment-age,now=clock-age;
        float f=clamp((t-release.x)/release.y,.0,1.);
        float volume=smoothstep(.0,.127,f)*(1.-smoothstep(.19,1.,f));
        float level=lifted(t,now);
        vec2 curve=wave(position.x,now);
        vec2 deriv=(vec2(lifted(t+.01,now+.01)-level,0.)+wave(position.x,now+.01)-curve)*100.;
        vec3 pos=position;
        pos.yz+=curve+deriv*age;
        pos.y+=level-rise-(speed.y+4.905*age)*age;
        pos.z+=speed.z*age;
        pos.x+=speed.x*age-.229*age*age;
        float width=speed.w*mix(1.,(.293+.707*volume)/(1.+.936*age),sheet);
        float curl=.27*sin(7.39*t+release.z*71.)+.134*cos(15.8*t+6.*release.z);
        pos.x+=width*uv.x*(1.+.156*cos(t*9.+release.z*132.));
        pos.x+=sheet*age*curl*(.127+speed.w*.5);
        pos.z+=sheet*.081*age*sin(7.1*t+release.z*19.);
        float height=pos.y+rise;
        float fade=mix(smoothstep(.0,.082,u)*(1.-smoothstep(.68,1.,u)),1.-smoothstep(.49,1.,uv.y),sheet);
        stream=vec4(uv,volume*fade,sheet);
        wet=vec3(height,t+19.*release.z,release.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec4 stream;
      varying vec3 wet;
      uniform float night,waterline;
      uniform sampler2D foam;
      void main(){
        float power=stream.z*smoothstep(waterline-.15,waterline+.36,wet.x);
        if(power<.001)discard;
        vec2 loc=stream.xy;
        float glint=pow(max(.0,sin(92.*wet.y+wet.z*24.)),11.);
        vec3 c=mix(vec3(.82,1.13,1.31),vec3(.741,.92,.99),stream.w);
        float shine=mix(1.18,.42,stream.w);
        if(stream.w>.5){
          // Distort the sheet at three scales before it tears into
          // filaments. Sample the same gradient field as the sea.
          vec3 small=texture2D(foam,vec2(loc.x*.055+wet.z,wet.y*.191)).rgb-.5;
          float twist=loc.x+.387*small.x+.11*sin(wet.y*29.);
          vec4 strand=texture2D(foam,vec2(twist*.312+wet.z,wet.y*.267)+.028*small.zy);
          float bubble=texture2D(foam,vec2(twist*.76+wet.z,wet.y*1.217)).r;
          float edge=abs(twist);
          float pinch=smoothstep(.52,.894,strand.r+.248*small.x);
          float aspect=smoothstep(.03,.31,loc.y);
          float breaks=smoothstep(.223,.639,.71*bubble+.64*strand.r-.496*loc.y);
          float film=(.031+.811*pow(bubble,4.)+.19*pinch+.336*strand.a)*breaks;
          power*=film*(1.-smoothstep(.32+.27*small.g,1.,edge))*aspect;
          shine*=.48+1.19*strand.r+2.21*pinch;
        }else{
          float tip=length(vec2(loc.x,loc.y*2.-1.));
          power*=1.-smoothstep(.34,1.,tip);
        }
        c+=vec3(1.,.803,.491)*glint*shine;
        c*=mix(vec3(1.),vec3(.113,.32,.53),night);
        gl_FragColor=vec4(c,power*mix(.917,.523,stream.w));
      }`
  })
  const flow=mesh(parent,g,m)
  flow.visible=flow.frustumCulled=flow.castShadow=flow.receiveShadow=false
  return (s,base)=>{
    flow.visible=s.t>2.1&&s.t<9.88
    if(!flow.visible)return
    moment.value=s.t;clock.value=s.time;rise.value=base
  }
}
