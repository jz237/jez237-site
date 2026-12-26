import * as T from 'three'
import {Bake,group,mesh,dataGeo} from './forms.js'
import {Yarn} from './threadwork.js'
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
  const eye=new T.MeshStandardMaterial({color:'#15171b',roughness:.168,metalness:.216})
  eye.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 ommatidia;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ommatidia=uv;`)
    s.fragmentShader='varying vec2 ommatidia;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=ommatidia*vec2(127.,73.);
      vec2 stepSize=vec2(1.,1.7320508);
      vec2 a=mod(p,stepSize)-.5*stepSize;
      vec2 b=mod(p-.5*stepSize,stepSize)-.5*stepSize;
      vec2 facet=dot(a,a)<dot(b,b)?a:b;
      float dist=length(facet);
      diffuseColor.rgb+=vec3(.021,.029,.033)*(1.-smoothstep(.27,.52,dist));`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+vec3(.163*facet,.0));
        `)
  }
  const b=new Bake({silk,shell,eye}),fur=nap(w,observer),r=seedRandom(11702)
  const black='#201a17'
  const legs=(v,end,width=.32,tone=black)=>b.beam('shell',tone,v,end,width,'pipe_7')
  function jointed(start,end,r0,r1,coat=75,shade='#302119'){
    const along=t=>start.map((a,i)=>a+(end[i]-a)*t)
    // Broad tibia, rounded hinge and a thinner tarsal joint.
    const steps=5
    for(let j=0;j<steps;j++){
      const q=(j+.5)/steps
      legs(along(j/steps),along((j+1)/steps),(r0*(1.-q)+r1*q)*2.05*(1+.16*sin(PI*q)),shade)
    }
    b.add('orb_12_9','shell',shade,...end,r1*2.11,r1*2.23,r1*2.13)
    const dir=new T.Vector3(...end).sub(new T.Vector3(...start)).normalize()
    const u=new T.Vector3(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u)
    for(let i=0;i<coat;i++){
      const q=r(),a=2*PI*r(),n=u.clone().multiplyScalar(sin(a)).addScaledVector(v,cos(a))
      const w=(r0*(1.-q)+r1*q)*(.94+.137*sin(PI*q))
      const root=new T.Vector3(...along(q)).addScaledVector(n,w)
      const p=n.multiplyScalar(.087+.247*r()),t=dir.clone().multiplyScalar(.184+r()*.22)
      fur.lay(root.x,root.y,root.z,p.x,p.y,p.z,t.x,t.y,t.z,.011+r()*.009,r()<.11?'#bb833e':'#331f13')
    }
  }
  // Head, thorax and segmented abdomen.
  b.add('orb_28_16','silk',black,.12,0,0,4.6,4.7,4.6)
  b.add('orb_32_22','silk','#382517',4.13,.39,0,6.41,6.56,6.71)
  b.add('orb_36_24','silk','#181310',10.61,-.21,0,9.53,6.073,6.227)
  for(let i=0;i<7;i++){
    const x=7.91+i*1.11,t=(x-10.75)/4.673,a=6.23*sqrt(Math.max(0.,1-t*t))
    b.add('orb_24_14','silk',i===1||i===2||i===3?'#ac6612':i>4?'#eeddbf':black,x,-.213,0,1.91,a,a,0,0,-.083)
  }
  legs([-1.3,-1.,-.33],[-2.7,-2.,-3.7],.42)
  for(let s of [-1,1]){
    b.add('orb_42_27','eye','#e9efef',-.691,.48,1.87*s,2.38,3.04,1.73,.117,.42*s,-.3)
    b.add('orb_13_7','shell','#eee5bc',-1.271,1.287,2.495*s,.339,.168,.104)
    const elbow=[-2.43,2.168,1.631*s],tip=[-4.472,1.576,2.72*s]
    legs([-.88,.9,s*.69],elbow,.226);legs(elbow,tip,.187)
    b.add('orb_10_6','shell',black,...tip,.65,.323,.31)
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
