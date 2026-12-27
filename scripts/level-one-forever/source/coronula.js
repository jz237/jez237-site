import * as T from 'three'
import {axes} from './encrust.js'
import {C,mesh,group,dataGeo,V} from './forms.js'
import {smooth,seedRandom} from './world.js'

const {sin,cos,abs,max,min,pow,PI}=Math
// Calcareous walls fold over the broken rim, then descend into the
// aperture. The dark floor and the two pairs of valves sit below it.
const profile=[
  [1.15,-.42,'#452912'],[1.12,-.026,'#443c26'],[1.071,.03,'#574128'],
  [1.03,.092,'#94744c'],[1.01,.116,'#d1ad7b'],[.993,.174,'#aa8d6c'],
  [.981,.198,'#d0b088'],[.929,.275,'#c7ae88'],[.912,.306,'#ebd3ac'],
  [.912,.349,'#b8a088'],[.866,.44,'#f2e7c8'],[.839,.533,'#e2d4bc'],
  [.787,.614,'#c9bba2'],[.745,.685,'#efdfbc'],[.683,.766,'#ede6d4'],
  [.636,.811,'#f2e9d2'],[.611,.861,'#f8eed4'],[.588,.882,'#fff9ed'],
  [.548,.873,'#fdeac8'],[.537,.843,'#d2aa7c'],[.516,.798,'#907059'],
  [.49,.754,'#60504a'],[.485,.734,'#ad7f63'],[.477,.705,'#4f392b'],
  [.475,.633,'#393137'],[.492,.511,'#231c22'],[.454,.36,'#1b1718'],[.346,.493,'#442d26'],[0,.526,'#271d1c']
].map(([r,h,t])=>[r,h,C(t)])
const sections=[[0,0,1,1,.69],[-1.337,-.799,.733,.92,-.91],
  [1.146,.986,.669,.98,.331],[-1.402,.748,.585,.64,-.27],
  [.336,-1.319,.516,.77,1.07],[1.023,-.927,.39,.6,.46],
  [1.641,.056,.609,.56,-1.03],[-.536,1.234,.519,.66,-2.11],
  [-1.113,1.56,.254,.53,-.664],[-1.916,-.053,.323,.865,.765],
  [.383,1.718,.231,.679,.807],[-1.18,-1.486,.199,.68,-.73]]
// Measure contact against the actual triangles. Within this patch a plane
// can cut through the smaller shells or leave a visible gap under them.
function bedding(skin,{P,X,Y,Z}){
  const patch=[],dx=34.1/242,da=2*PI/218
  for(let i=199;i<=204;i++)for(let j=38;j<=44;j++){
    const corner=(a,b)=>V(...skin((i+a)*dx-17.8,(j+b)*da))
    const p=corner(0,0),q=corner(0,1),m=corner(1,0),n=corner(1,1)
    patch.push([p,q,m],[m,q,n])
  }
  const ray=new T.Ray(V(),Z.clone().negate()),hit=V()
  return (x,y)=>{
    ray.origin.copy(P).addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,1)
    for(const [a,b,c] of patch){
      if(ray.intersectTriangle(a,b,c,false,hit))return hit.sub(P).dot(Z)
    }
    return 0
  }
}
function shellBed(near,surface){
  const p=[],col=[],uv=[],idx=[],seed=seedRandom(19811)
  for(const [id,[cx,cy,size,stature,bearing]] of sections.entries()){
    const r=size*.063
    const phase=seed()*42.,skew=seed()*.24-.11
    const ht=stature*r,x0=cx*.063,y0=cy*.063
    const tx=cos(bearing),ty=sin(bearing)
    const base=surface(x0,y0)+r*.016
    const tiltX=(surface(x0+.48*r,y0)-surface(x0-.48*r,y0))/.96
    const tiltY=(surface(x0,y0+.48*r)-surface(x0,y0-.48*r))/.96
    const n=near?id===0?360:id<5?114:60:18
    function point(x,y,z,R,G,B,u,v){
      p.push(x0+r*(tx*x-ty*y+z*skew),y0+r*(tx*y+ty*x-.084*z),base+ht*z+tiltX*(tx*x-ty*y)+tiltY*(tx*y+ty*x))
      col.push(R,G,B);uv.push(u,v)
    }
    function strip(m,a,b){
      idx.push(m-a-b,m-a,m-b,m-a,m,m-b)
    }
    const rings=near?profile:[0,4,10,16,18,21,25,28].map(k=>profile[k])
    const offset=p.length/3
    for(const [i,[width,h,c]] of rings.entries()){
      for(let j=0;j<n;j++){
        const a=2*PI*j/n
        const u=a+.061*sin(a*3+phase)+.031*cos(a*2-phase)
        const ragged=sin(15*u+phase)+.66*sin(36*u+2*phase)+.356*cos(56*u-phase)
        const plate=u*6-.129*h+.09*sin(9*u+phase)
        const tooth=.5+.5*cos(plate)
        const slot=pow(tooth,111)
        const stripe=plate*4+.96*sin(11*u+1.63*phase)+.74*h
        const flutes=cos(stripe)+.44*cos(1.5*stripe+.44*sin(33*u)+phase)
        const lip=smooth((h-.47)*2.37)
        const out=smooth((width-.472)/.227)
        const broken=pow(.5+.5*sin(u*7+phase),10)
        const level=h+smooth(width*3.)*(.031*cos(5*u-phase)+.018*ragged+.019*cos(8*u+phase)+.037*cos(2*u))*(.34+.79*lip)
          -(.062*tooth+.11*slot+.124*broken)*lip+.0071*smooth(width*3.)*sin(71*u+phase+h*23)
        const wall=.053*sin(3*a+phase)+.069*cos(a*2-phase)+.013*ragged
        const curve=1+wall-(.082*tooth+.046*slot)*out+.024*flutes*(.35+.65*out)-.033*broken*lip
        const radial=width*curve
        const a0=.78+.126*sin(u+phase)+.079*cos(23*u+phase*2)+.062*sin(8*u)+.034*ragged
        const patina=pow(.5+.5*cos(plate*2.5+.462*phase+cos(4*u)),5)*out
        const ao=max(.07,(a0+.091*flutes)*(1-.63*slot-.13*tooth))*(1-.17*patina)
        const s=radial*cos(a),t=radial*sin(a)*(.872+.11*lip)
        point(s,t,level,c.r*ao,c.g*ao*(1-.16*patina),c.b*ao*(1-.29*patina),cos(stripe),level)
        if(i){
          const k=offset+i*n+j,q=offset+i*n+(j+1)%n
          idx.push(k-n,q-n,k,q-n,q,k)
        }
      }
    }
    const length=near?(id?34:103):10,breadth=near?(id?13:32):4
    // Each opposed pair follows its own fan of growth lines. A thin central
    // slit remains between them. Tilt and wear vary across the colony.
    for(let d of [-1,1])for(const s of [-1,1]){
      const light=seed()*.29+.49
      for(let j=0;j<=length;j++){
        const t=j/length
        const a=(.497*PI)*t
        const half=.481*cos(a)
        const flex=.023*sin(4*t+phase)+.014*sin(6*t+phase)+.041*cos(3.41*t)
        for(let k=0;k<=breadth;k++){
          const u=k/breadth
          const x=d*(.008+.029*sin((t+.16)*PI)**3+.024*(1.-t)+u*half)+flex
          const y=s*(sin(a)*.464+.003)+(.21-.431*abs(x)+.063*cos(11*x+phase))*(1-t)
          const meet=pow(1-t,29)
          const growth=sin((abs(x)*.36+y*y*.481)*174.+1.9*sin(y*15)+phase+1.34*sin(27*x+13*y))
          const tip=smooth((.061-u)/.061)
          const root=smooth((u-.71)/.24)
          const z=.438+cos(a)*(.153+.134*pow(max(0,sin(PI*(.15+.86*u))),.76))+.018*d+.044*s+.026*flex
             -.039*meet-.091*tip-.061*root+.0041*growth+.023*sin(11*u+t*9+phase*s)+.017*sin(12*y+phase+d*2)
          const eye=pow(1-u,2)
          const v=max(.1,light+.114*sin(11*u+phase*s)+.069*growth+.074*sin(25*u+phase)-.21*root-.15*t)
          const f=v*(1-.73*tip)*(1-.44*meet)
          point(x,y,z,(.69-.22*eye)*f,(.519-.27*eye)*f,(.362-.219*eye)*f,growth,z)
          if(k&&j)strip(p.length/3-1,...(d===s?[breadth+1,1]:[1,breadth+1]))
        }
      }
    }
  }
  return dataGeo(p,null,uv,col,idx)
}

export function crown(w,root,skin){
  const frame=axes(skin,10.65,1.19),{P,X,Y,Z}=frame
  const surface=bedding(skin,frame)
  const cluster=w.lookout.encrust=group(root,...P.toArray())
  cluster.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.396,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.grit={value:w.tex.granules}
    shader.uniforms.wash={value:w.tex.scour}
    shader.uniforms.inspectShell=w.tex.close
    const head='varying vec3 shellP; varying vec2 shellU;\n'
    shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nshellP=position; shellU=uv;')
    shader.fragmentShader=head+'uniform sampler2D grit,wash; uniform float inspectShell;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float closeup=inspectShell*(1.-smoothstep(.00011,.00068,length(fwidth(shellP))));
        vec2 stoneST=vec2(shellP.xy+vec2(.617,.824)*shellP.z)*13.94;
        vec3 gritC=sqrt(texture2D(grit,stoneST*.204+.413).rgb);
        vec2 scalePoint=vec2(.051)+.898*abs(fract(stoneST*.497+.178)*2.-1.);
        float crystal=sqrt(texture2D(grit,scalePoint).r);
        float cut=texture2D(wash,stoneST*1.832).r;
        float salt=texture2D(wash,stoneST*4.651+.71).r;
        float pock=clamp((gritC.g-.498)*1.49+(crystal-.511)*1.06+(cut-.084)*.36,-.49,.51);
        float t=shellU.y*246.+3.12*gritC.r+3.61*cut+3.1*sin(27.*shellP.y);
        float strata=(.5+.5*cos(t))*(.5+.5*sin(t*.13+1.63*shellU.x));
        float scour=pow(abs(sin(t*1.34)),9.)*smoothstep(.11,.46,cut);
        float hollow=1.-smoothstep(.143,.308,crystal+.036*salt);
        float layer=pock+.49*(salt-.062)-.187*strata-.087*scour;
        float base=(1.-smoothstep(.047,.38,shellU.y))*(1.-smoothstep(.085,.39,gritC.r));
        diffuseColor.rgb*=vec3(1.,.986,.916)+closeup*(layer*.96-hollow*.36);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.119,.074,.008),.49*base);
        diffuseColor.rgb+=vec3(.094,.083,.044)*max(0.,layer)*closeup;
        float film=closeup*clamp(1.29-.94*gritC.r-.65*salt,.12,.9);
        float scaleH=(layer*.000067+.000031*shellU.x-.000057*hollow)*closeup;
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.375+.22*layer-.207*film,.13,.572);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
        vec3 U=cross(dy,normal),V=cross(normal,dx);
        float D=dot(dx,U);
        vec3 G=(U*dFdx(scaleH)+V*dFdy(scaleH))*sign(D);
        normal=normalize(normal-G/max(1.e-13,max(abs(D),2.6*length(G))));
      `)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float translucent=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(.229,.147,.083)*
          (.313+translucent)*smoothstep(.62,.865,shellU.y);
      `)
  }
  const fine=shellBed(true,surface),patch=mesh(cluster,fine,mat)
  fine.travel=shellBed(false,surface)
  w.detail.add(patch,fine.travel)
}
