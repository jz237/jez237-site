import * as T from 'three'
import {patch} from './projection.js'
import {dataGeo,group,mesh,lathe} from './forms.js'
import {mechanism} from './balance.js'
import {SEA,clamp} from './world.js'
const {sin,cos,PI,sqrt}=Math
const circle=PI*2
// Each head has a curved nickel crown and two actual slot walls. The dark
// undercut below them stays visible from a grazing view.
let driver
function crown(){
  if(driver)return driver
  const p=[],uv=[],idx=[],tint=[],steps=16,walk=[]
  const push=(x,y,z,shade)=>{
    p.push(x,y,z);uv.push(y+.5,z+.5);tint.push(shade,shade,shade)
  }
  for(let half of [-1,1]){
    const start=p.length/3
    for(let row=0;row<=steps;row++){
      const v=row/steps,angle=v*1.463
      const y=.052+.448*sin(angle),span=sqrt(.25-y*y)
      for(let j=0;j<=steps;j++){
        const z=sin(PI*(j/steps-.5))*span,r2=(y*y+z*z)*4
        const sag=.058*(1.-r2)+.119*sqrt(Math.max(.0,1.-r2*r2))+.015
        push(sag,y*half,z*half,.61+.39*(1.-r2**7))
        if(row&&j){
          const n=start+row*(steps+1)+j
          idx.push(n-steps-2,n-1,n,n-steps-2,n,n-steps-1)
        }
      }
    }
    for(const i of patch(steps,steps,6,4,true))walk.push(start+i)
    const wall=p.length/3
    for(const i of patch(1,steps,1,6))walk.push(wall+i)
    for(let i=0;i<=steps;i++){
      const t=(start+i)*3
      push(-.009,p[t+1],p[t+2],.11)
      push(p[t],p[t+1],p[t+2],.67)
      const a=wall+i*2
      if(i)idx.push(a-2,a-1,a,a,a-1,a+1)
    }
  }
  driver=dataGeo(p,null,uv,tint,idx)
  driver.userData.walk=walk
  return driver
}
export function capBolt(b,x,y,z,side,d,angle,azimuth=0){
  const q=new T.Quaternion()
  // Rotate about the fastener's own axis before turning the tool to the cup.
  q.setFromEuler(new T.Euler(angle,azimuth-side*PI*.5,0,'YXZ'))
  const axis=new T.Quaternion().setFromEuler(new T.Euler(PI/2,azimuth,0,'YXZ'))
  const dx=sin(azimuth)*side,dz=cos(azimuth)*side
  b.add('pipe_24','solid','#12110f',x+.008*dx,y,z+.008*dz,d,.003,d,axis)
  b.add(crown(),'copper','#fff0ce',x+.0094*dx,y,z+.0094*dz,d,d,d,q)
}
export function slot(b,x,y,z,scale,orientation){
  b.add('pipe_26','solid','#1b1b1d',x-.0018,y,z,scale*1.38,.004,scale*1.38,0,0,-PI/2)
  b.add('crown_28_0.052_7','copper','#9b643e',x-.0006,y,z,scale*1.12,scale*1.12,scale*1.12,0,PI/2)
  b.add('pipe_24','solid','#281e16',x+.0003,y,z,scale,.002,scale,0,0,-PI/2)
  b.add(crown(),'copper','#fff0c9',x+.00127,y,z,scale,scale,scale,orientation)
}

// A hand graduated, 32 metre dial, drawn in its own plane in the housing.
// Match the dial zero to the surface of the sea, not the platform.
function face(){
  const n=2048
  const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(n,n):document.createElement('canvas')
  canvas.width=canvas.height=n
  const g=canvas.getContext('2d')
  g.scale(n/1024,n/1024)
  g.translate(512,512)
  const paper=g.createRadialGradient(-34,-61,28,0,0,515)
  for(const [t,ink] of [[0,'#f8e1ae'],[.64,'#ffecc6'],[.81,'#e8cd99'],[.87,'#c4a076'],[1,'#38241c']])paper.addColorStop(t,ink)
  g.fillStyle=paper;g.fillRect(-512,-512,1024,1024)
  function arc(r,w,c,begin=0,end=circle){
    g.beginPath();g.strokeStyle=c;g.lineWidth=w
    g.arc(0,0,r,begin,end);g.stroke()
  }
  function mark(a,b,w,c){
    g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(0,-a);g.lineTo(0,-b);g.stroke()
  }
  const ink='#1c282d',warn='#9e3220',sepia='#845c33'
  g.textAlign='center';g.textBaseline='middle'
  arc(443,8,ink);arc(340,3,sepia);arc(330,1,ink);arc(181,3,sepia)
  for(let i=0;i<160;i++){
    g.save()
    g.rotate(2*PI*i/160+5*PI/4)
    const large=i%20===0,mid=i%5===0
    mark(440,large?344:mid?371:406,large?13:mid?7:3,i>=139?warn:ink)
    if(large){
      g.translate(0,-269);g.rotate(-2*PI*i/160-5*PI/4)
      g.fillStyle=i===140?warn:ink;g.font='bold 97px Georgia, serif';g.fillText(''+(i/5),0,1)
    }
    g.restore()
  }
  arc(420,17,'#b8402c',.49*PI,.736*PI)
  for(let a=0;a<8;a++){
    g.save();g.rotate(PI*.25*a);mark(180,155,3,ink);g.restore()
  }
  g.fillStyle=ink;g.font='bold 43px Georgia, serif';g.fillText('METRES',0,-95)
  // Small seconds aperture and the two halves of the instrument serial.
  g.fillStyle='#2d2b27'
  g.beginPath();g.arc(0,147,78.5,0,circle);g.fill()
  g.save();g.translate(0,147);arc(82,1.8,sepia);arc(85,.74,ink);g.restore()
  for(let i of [-1,1]){
    const x=i*113
    g.font='bold 16px Georgia, serif'
    g.fillText(i===-1?'Nº 01':'1972',x,176)
    g.strokeStyle=sepia;g.lineWidth=.9
    g.beginPath();g.moveTo(x-15,164);g.lineTo(x+15,164);g.moveTo(x-15,189);g.lineTo(x+15,189);g.stroke()
  }
  let seed=37
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let i=0;i<13000;i++){
    g.fillStyle=i%5?'#3c230821':'#fff7dd2d'
    g.beginPath();g.arc(random()*1030-515,random()*1030-515,.31+1.58*random()**7,0,circle);g.fill()
  }
  for(let i=0;i<58000;i++){
    g.fillStyle=i%2?'#7d401414':'#fffeff2b'
    g.fillRect(random()*1024-512,random()*1024-512,.13+random()*.91,.13+random()*.68)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
  const dial=new T.MeshStandardMaterial({map,roughness:.53,metalness:.036,emissive:'#ffe0a4',emissiveMap:map,emissiveIntensity:.167})
  dial.onBeforeCompile=h=>{
    h.fragmentShader=h.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 st=vMapUv-vec2(.5,.35632);
      float lower=length(st);
      float border=exp(-abs(lower-.0791)*384.);
      vec2 r=vMapUv-.5;
      float wheel=length(r);
      float engine=sin(lower*4301.)*.016+sin(atan(r.y,r.x)*92.+wheel*1644.)*.017;
      float fine=1.-smoothstep(.00041,.00112,fwidth(r.x));
      diffuseColor.rgb*=1.+engine*fine-.44*border;
    `)
  }
  return dial
}
function crystal(w){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{sky:{value:w.tex.sound},salt:{value:w.tex.scour},bay:w.lookout.reflection,strength:w.lookout.strength},
    vertexShader:`varying vec3 norm,v;varying vec2 p;
      void main(){
        vec4 pos=modelViewMatrix*vec4(position,1.);
        v=-pos.xyz;norm=normalMatrix*normal;p=position.xz/.09;gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 norm,v;varying vec2 p;
      uniform sampler2D sky,salt;
      uniform float strength;
      uniform samplerCube bay;
      void main(){
        vec3 n=normalize(norm),toEye=normalize(v);
        vec3 toward=normalize((vec4(reflect(-toEye,n),0.)*viewMatrix).xyz);
        float r=length(p);
        vec3 light=mix(texture2D(sky,toward.xy*.43+.5).rgb,textureLod(bay,toward,.64).rgb,strength*.79);
        light+=vec3(.22,.36,.41)*smoothstep(.1,.61,toward.y);
        float line=pow(max(0.,1.-abs(r-.965)*32.),3.);
        float dust=.56*texture2D(salt,p*.161+.18).r+.29*texture2D(salt,p*1.7-.166).r;
        float a=.046+.32*pow(1.-clamp(dot(toEye,n),0.,1.),2.2)+.098*smoothstep(.35,.947,r);
        gl_FragColor=vec4(light*1.37+line*.96+dust,.95*a+.28*dust);
      }`
  })
}
// Two radial windows on the communications cups. The pointer is a rigid
// enamelled part above the dial. It turns as the keeper changes height.
export function gauge(w,b,shell){
  const dial=face(),glass=crystal(w),movement=mechanism(w)
  const crystalShape=lathe([[.089,0],[.083,.0017],[.072,.004],[.049,.0056],[.022,.0064],[.0,.0067]],80)
  const stem=new T.MeshStandardMaterial({color:'#693616',roughness:.371,metalness:.62})
  const red=new T.MeshStandardMaterial({color:'#ab2815',roughness:.33,metalness:.184,emissive:'#3c0801'})
  const gold=new T.MeshStandardMaterial({color:'#efbf72',roughness:.24,metalness:.75})
  const center=new T.MeshStandardMaterial({color:'#18212a',roughness:.24,metalness:.62})
  const shadow=new T.MeshBasicMaterial({color:'#461a09',opacity:.34,transparent:true,depthWrite:false})
  const pointerFace=dataGeo([-.0042,-.021,0,.0042,-.021,0,.0029,.031,0,0,.072,0,-.0029,.031,0],null,null,null,[0,1,2,0,2,4,2,3,4])
  for(const s of [-1,1]){
    const pod=group(shell,-.052,.12,.521*s)
    pod.rotation.y=s<0?PI:0
    w.detail.hide.push(pod)
    b.add('crown_80_0.021_8','copper','#eed299',-.052,.12,.532*s,.18,.18,.18)
    b.add('crown_72_0.012_7','solid','#271c16',-.052,.12,.531*s,.172,.172,.162)
    mesh(pod,'pipe_56',stem,0,0,.001,.18,.015,.18,PI/2)
    const dialFace=mesh(pod,new T.CircleGeometry(.087,88),dial,0,0,.0092)
    dialFace.castShadow=false
    movement(pod)
    const needle=group(pod,0,0,.012)
    const penumbra=group(pod,.00187,-.00205,.00955)
    const cast=mesh(penumbra,pointerFace,shadow,0,0,0,1.36,.99,1)
    cast.receiveShadow=false
    const dart=mesh(needle,pointerFace,red)
    dart.castShadow=false
    mesh(needle,'pipe_64',red,0,-.0205,0,.012,.002,.012,PI/2)
    mesh(pod,'pipe_96',center,0,0,.013,.0195,.004,.0195,PI/2)
    mesh(pod,'crown_96_0.021_8',gold,0,0,.015,.0185,.0185,.021)
    mesh(pod,'orb_58_26',gold,0,0,.015,.012,.012,.004)
    mesh(pod,'crown_64_0.019_7',stem,0,0,.0162,.0091,.0091,.013)
    mesh(pod,'pipe_40',center,0,0,.01697,.0032,.0008,.0032,PI/2)
    mesh(pod,'tile',gold,0,0,.01739,.00305,.0005,.00016,0,0,-.43)
    const front=mesh(pod,crystalShape,glass,0,0,.018,1,1,1,PI/2)
    front.renderOrder=9
    front.castShadow=front.receiveShadow=false
    w.dynamic.push(state=>{
      penumbra.rotation.z=needle.rotation.z=-PI*1.25-clamp((state.hero.y-SEA+.013*sin(state.time*4.13))/32,0,.995)*circle
    })
  }
}
