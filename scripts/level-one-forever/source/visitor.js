import * as T from 'three'
import {Bake,group,mesh,dataGeo,lathe} from './forms.js'
import {Yarn} from './threadwork.js'
import {grains} from './anthers.js'
import {compound} from './compound.js'
import {nap} from './pile.js'
import {seedRandom} from './world.js'
const {sin,cos,sqrt,PI}=Math

// A little visitor to the windward window box. The bee and all its pollen
// loads, veins and guard hairs are modelled in millimetres on the same stem.
export function pollinator(w,parent,point){
  const observer=group(parent,point[0]+.0014,point[1]+.003,point[2]+.00822)
  observer.scale.setScalar(.001)
  observer.name='Pollen visitor'
  w.visitor=observer
  const silk=new T.MeshStandardMaterial({vertexColors:true,roughness:.721})
  const shell=new T.MeshStandardMaterial({vertexColors:true,roughness:.297,metalness:.183})
  shell.onBeforeCompile=s=>{
    s.uniforms.cuticle={value:w.tex.outer}
    s.vertexShader='varying vec3 chitin;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      chitin=position;`)
    s.fragmentShader='uniform sampler2D cuticle;varying vec3 chitin;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 chart=chitin.xy*vec2(.52,.38)+chitin.z*vec2(.53,.39);
        vec3 g=texture2D(cuticle,chart).rgb;
        float pit=clamp((g.g-.37)*2.41+.43*g.b,0.,1.);
        float striae=cos(chitin.y*64.+chitin.x*11.+.62*cos(11.*chitin.z));
        diffuseColor.rgb*=.611+.61*g.b+.522*g.r+.171*striae;
        diffuseColor.rgb+=vec3(.042,.018,.007)*pit;`)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.34+.21*pit+.162*(g.b-.5)+.021*striae,.23,.674);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+vec3(.183*(g.g-.23),.132*(g.r-.51),.039*striae));`)
  }
  const eye=compound(w)
  const b=new Bake({silk,shell,eye}),fur=nap(w,observer),r=seedRandom(11702)
  const black='#201a17'
  const legs=(v,end,width=.32,tone=black)=>b.beam('shell',tone,v,end,width,'pipe_26')
  function jointed(start,end,r0,r1,coat=75,shade='#302119'){
    const along=t=>start.map((a,i)=>a+(end[i]-a)*t)
    // Broad tibia, rounded hinge and a thinner tarsal joint.
    const dir=new T.Vector3(...end).sub(new T.Vector3(...start))
    const length=dir.length(),outline=[]
    dir.normalize()
    const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir)
    const shape=t=>(r0*(1.-t)+r1*t)*(1.+.143*sin(PI*t)+.067*Math.cos(14.7*t)**8)
    for(let k=0;k<=21;k++){
      const t=k/21
      const cuff=.089*Math.exp(-(((t-.922)/.036)**2))
      outline.push([shape(t)*(1-cuff),length*t])
    }
    const section=lathe(outline,w.detail.mobile?16:31)
    b.add(section,'shell',shade,...start,.972,1,1,rot)
    section.dispose()
    b.add('orb_38_25','shell',shade,...end,r1*2.19,r1*2.21,r1*2.18)
    const u=new T.Vector3(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u)
    for(let i=0;i<coat*1.82;i++){
      const q=r(),a=2*PI*r(),n=u.clone().multiplyScalar(sin(a)).addScaledVector(v,cos(a))
      const w=shape(q)*.981
      const root=new T.Vector3(...along(q)).addScaledVector(n,w)
      const p=n.multiplyScalar(.057+.172*r()),t=dir.clone().multiplyScalar(.101+r()*.251)
      fur.lay(root.x,root.y,root.z,p.x,p.y,p.z,t.x,t.y,t.z,.006+r()*.007,r()<.073?'#bb833e':'#331f13')
    }
  }
  // Head, thorax and segmented abdomen.
  b.add('orb_97_68','shell',black,.12,0,0,4.6,4.7,4.6)
  b.add('orb_32_22','silk','#382517',4.13,.39,0,6.41,6.56,6.71)
  b.add('orb_36_24','silk','#181310',10.61,-.21,0,9.53,6.073,6.227)
  for(let i=0;i<7;i++){
    const x=7.91+i*1.11,t=(x-10.75)/4.673,a=6.23*sqrt(Math.max(0.,1-t*t))
    b.add('orb_24_14','silk',i===1||i===2||i===3?'#ac6612':i>4?'#eeddbf':black,x,-.213,0,1.91,a,a,0,0,-.083)
  }
  legs([-1.3,-1.,-.33],[-2.7,-2.,-3.7],.42)
  for(let s of [-1,1]){
    b.add('orb_88_56','eye','#e9efef',-.691,.48,1.87*s,2.38,3.04,1.73,.117,.42*s,-.3)
    // A flexible flagellum hangs from the hard first segment. Leave the
    // ring of cuticle and bristles at each joint visible against the petals.
    const elbow=[-2.62,2.06,1.627*s]
    jointed([-.88,.9,s*.69],elbow,.143,.104,42)
    const antenna=t=>[-2.62-2.28*t,2.06-.41*t-.412*t*t+.178*sin(PI*t),s*(1.627+1.19*t+.136*sin(PI*t))]
    // Sweep one continuous surface over all eleven sections. Each has
    // a collar and a recessed dark band where the next one hinges.
    const rings=11*12,n=36,P=[],I=[],C=[]
    for(let i=0;i<=rings;i++){
      const t=i/rings,f=(i%12)/12
      const dir=new T.Vector3(...antenna(t+.001)).sub(new T.Vector3(...antenna(t-.001))).normalize()
      const a=new T.Vector3(0,1,0).cross(dir).normalize()
      const c=dir.clone().cross(a)
      const p=new T.Vector3(...antenna(t))
      const groove=Math.exp(-(Math.min(f,1-f)**2)*124.)
      const cuff=Math.exp(-((f-.786)**2)*103.)
      const girth=(.097+.041*t*t)*(1.-.178*groove+.051*cuff)
      for(let j=0;j<n;j++){
        const angle=j*PI*2/n
        const pt=p.clone().addScaledVector(a,girth*cos(angle)).addScaledVector(c,girth*sin(angle))
        P.push(pt.x,pt.y,pt.z)
        const value=.911-.67*groove+.88*cuff
        C.push(value+.39*cuff,value,value-.132*cuff)
        if(i){
          const m=i*n+j,k=i*n+(j+1)%n
          I.push(m-n,k-n,m,k-n,k,m)
        }
      }
    }
    const segments=dataGeo(P,null,null,C,I)
    b.add(segments,'shell','#3e291f',0,0,0)
    segments.dispose()
    b.add('orb_36_24','shell',black,...antenna(1),.393,.302,.297,0,s*.56,.43)
    for(let j=0;j<3;j++){
      const x=2.401+1.9*j
      const knee=[x+2.52*j-2.71,-1.39+.43*j,s*3.56-.471]
      const joint=[x+2.822*j-3.41,-3.47-1.43*j,s*1.7-2.93]
      const claw=[joint[0]-.95,joint[1]-.02,-6.22+.54*s-j*.97]
      jointed([x,-.86,s*1.94],knee,.346,.232,83,black)
      jointed(knee,joint,.211,j===2?.502:.311,j===2?192:121)
      jointed(joint,claw,j===2?.26:.197,.128,85,black)
      const bend=[claw[0]-.383,claw[1]+.053,claw[2]-.203]
      jointed(claw,bend,.143,.097,14)
      jointed(bend,[claw[0]-.817,claw[1]+.402,claw[2]-.43],.094,.039,11,'#52311d')
      if(j===2){
        const middle=knee.map((a,i)=>.39*a+.61*joint[i])
        b.add('orb_18_11','silk','#eba119',...middle,2.178,2.622,1.941,0,.083,-.43)
        for(let i=0;i<423;i++){
          const a=2*PI*r(),z=2*r()-1,d=sqrt(1-z*z)*(.891+r()*.168),seed=.092+.213*r()**2
          const u=cos(a)*d,v=sin(a)*d
          b.add('orb_6_4','silk',r()>.63?'#f7cb36':r()>.38?'#ff9916':'#db7813',
            middle[0]+.989*u+.511*v,middle[1]-.445*u+1.18*v,middle[2]+z*.97,seed,.83*seed,.94*seed)
        }
      }
    }
    const wing=group(observer,4.4,2.748,s*1.264)
    wing.rotation.set(.139*s,s>0?-.412:-.29,s>0?.318:.624)
    const uv=[],p=[],idx=[]
    const along=(t,a)=>{
      const edge=.004+Math.pow(Math.max(.0,sin(PI*t**1.41)),.542)
      const wave=.043*sin(a*11.4+t*7.1)+.022*sin(a*19.-t*6.)
      return [11.79*t+.29*a*edge,.71*t+a*2.191*edge,s*(.277*a*a*edge+1.347*t+wave)]
    }
    for(let j=0;j<=52;j++)for(let i=0;i<=14;i++){
      const v=i/7-1
      p.push(...along(j/52,v));uv.push(j/52,i/14)
      const n=j*15+i
      if(i&&j)idx.push(n-16,n-1,n,n-16,n,n-15)
    }
    const mat=membrane(w.tex)
    mat.forceSinglePass=true
    const pane=mesh(wing,dataGeo(p,null,uv,null,idx),mat)
    pane.castShadow=false
    const veins=new Yarn()
    for(let i of [-1,1])veins.sew(55,t=>along(t,i*.995),.029,'#70431f')
    const cell=(path,width=.021,tone='#815930')=>{
      for(let j=1;j<path.length;j++){
        const [x,a]=path[j-1],[u,c]=path[j]
        veins.sew(8,t=>along(x+(u-x)*t,a+(c-a)*t-.029*sin(PI*t)),width,tone,.77)
      }
    }
    cell([[.04,.53],[.3,.592],[.512,.682],[.647,.76],[.787,.732],[.924,.86]],.056,'#463621')
    cell([[.04,-.13],[.285,.183],[.417,.22],[.517,.372],[.635,.264],[.787,.732]],.036)
    cell([[.04,-.62],[.332,-.532],[.432,-.287],[.417,.22]])
    cell([[.432,-.287],[.593,-.232],[.66,-.352],[.813,-.163],[.979,.17]])
    cell([[.593,-.232],[.635,.264],[.75,.263],[.813,-.163]])
    cell([[.332,-.532],[.424,-.661],[.516,-.989]])
    cell([[.285,.183],[.3,.592]])
    cell([[.517,.372],[.512,.682]])
    cell([[.66,-.352],[.762,-.976]])
    cell([[.75,.263],[.86,.455],[.949,.97]])
    cell([[.43,-.66],[.538,-.519],[.593,-.232]])
    veins.attach(w,wing,.39,3)
  }
  // The instanced coat follows the body at every angle.
  b.flush(observer,false)
  w.dynamic.push((s,v)=>{
    observer.visible=v.fixed&&v.zoom>4&&v.subject===3&&s.rise>.78
    observer.rotation.set(-.061,-.649,.626+.033*sin(s.time*3.413))
  })
  grains(w,parent,point,observer)
}

function membrane(tex){
  const m=new T.MeshStandardMaterial({color:'#797767',roughness:.176,metalness:.13,depthWrite:false,opacity:.29,transparent:true,side:T.DoubleSide})
  m.onBeforeCompile=shader=>{
    shader.uniforms.skinCard={value:tex.welt}
    shader.vertexShader='varying vec2 fibre;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fibre=uv;`)
    shader.fragmentShader='uniform sampler2D skinCard;varying vec2 fibre;\n'+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float grain=texture2D(skinCard,fibre*vec2(.88,.271)).g;
        float incidence=abs(dot(normal,normalize(vViewPosition)));
        float phase=incidence*24.+fibre.x*8.+sin(fibre.y*22.+fibre.x*3.)+grain*1.;
        vec3 dispersion=.5+.5*cos(phase+vec3(1.,3.,5.));
        totalEmissiveRadiance+=vec3(.068,.114,.147)+dispersion*vec3(.19,.26,.33)*(.39+.61*grain);
        diffuseColor.a=clamp(.16+.41*pow(1.-min(1.,incidence),2.)+.27*grain,.15,.68);`)
  }
  m.customProgramCacheKey=()=> 'membrane'
  return m
}
