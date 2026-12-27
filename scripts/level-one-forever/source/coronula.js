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
    // Pairs from the same group retain different iron and algal stains.
    const mineral=id?sin(phase*13.66):.05
    const copper=.14*mineral+.128*(1-size)
    const bleach=id ? .91+.201*cos(phase*3) : 1
    const gap=id ? .69+.451*(.5+.5*sin(phase*1.37)) : 1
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
      // One shared floor vertex closes the cup. Duplicating the origin
      // once per flute made the normals converge in a dark starburst.
      if(!width){
        const center=p.length/3
        point(0,0,.431,.008,.006,.007,-2,.431)
        for(let j=0;j<n;j++)idx.push(center-n+j,center-n+(j+1)%n,center)
        continue
      }
      // Below the last fold the lining becomes flexible. Let the two
      // innermost rings follow one shallow bowl instead of the flutes.
      if(near&&i>=rings.length-3){
        const radius=i===rings.length-3 ? .461 : .306
        const center=p.length/3
        for(let j=0;j<n;j++){
          const a=j*2*PI/n
          const x=radius*cos(a),y=.91*radius*sin(a)
          const level=.431+.123*(x*x+y*y)+.021*x*y
          const L=.008+.018*(x*x+y*y)
          point(x,y,level,L,.711*L,.792*L,-2,level)
          const k=center+j,q=center+(j+1)%n
          idx.push(k-n,q-n,k,q-n,q,k)
        }
        continue
      }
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
        const colour=ao*bleach,edge=1-smooth((level-.16)*1.25)
        point(s,t,level,c.r*colour*(1+copper),c.g*colour*(1-.16*patina),
          c.b*colour*(1-.29*patina-copper*.47-.12*edge),cos(stripe),level)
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
          const x=d*(.008+.029*gap*sin((t+.16)*PI)**3+.024*(1.-t)+u*half)+flex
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
          point(x,y,z,(.69-.22*eye+copper*.43)*f,(.519-.27*eye)*f,(.362-.219*eye-copper*.24)*f,2+u,t)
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
    const head='varying vec3 shellP,shellN; varying vec2 shellU;\n'
    shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nshellP=position; shellN=normal; shellU=uv;')
    shader.fragmentShader=head+'uniform sampler2D grit,wash; uniform float inspectShell;\n'+`
// Weighted projections keep the pores round across a ridge. The texture
// has a light mount along its border, so roll over just inside the stone.
vec2 insideStone(vec2 p) {
  return .055+.89*abs(2.*fract(p*.5+.5)-1.);
}
vec3 shellSurvey(vec2 p, float level) {
  vec2 d=vec2(max(.00089,exp2(level)*.00082),0.);
  float a=sqrt(textureLod(grit,insideStone(p-d.xy),level).g);
  float b=sqrt(textureLod(grit,insideStone(p+d.xy),level).g);
  float c=sqrt(textureLod(grit,insideStone(p-d.yx),level).g);
  float e=sqrt(textureLod(grit,insideStone(p+d.yx),level).g);
  return vec3((b-a)*.5,(e-c)*.5,(a+b+c+e)*.25);
}
// Use a distinct part of the sample at each scale. The scratch texture
// contains small pits as well as long hairline cuts.
vec3 shellRock(vec3 p, vec3 w, float level){
  return sqrt(w.x*textureLod(grit,insideStone(p.yz+.36),level).rgb+
              w.y*textureLod(grit,insideStone(p.zx+.61),level).rgb+
              w.z*textureLod(grit,insideStone(p.xy+.47),level).rgb);
}
float shellCuts(vec3 p, vec3 w, float level){
  return w.x*textureLod(wash,p.yz+.583,level).r+
         w.y*textureLod(wash,p.zx+.721,level).r+
         w.z*textureLod(wash,p.xy+.348,level).r;
}
`+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float widthP=length(fwidth(shellP));
        float closeup=inspectShell*(1.-smoothstep(.00015,.00079,widthP));
        float shellFilm=0.;
        float shellShine=0.;
        vec3 shellSlope=vec3(0.);
        float scaleH=0.;
        float cavity=smoothstep(1.,1.95,-shellU.x);
        float valve=step(1.5,shellU.x);
        float age=mix(shellU.y,.694,valve);
        if(closeup>.0001) {
          vec3 P=shellP, N=abs(shellN);
          vec3 W=N*N*N;
          W/=max(.00001,dot(W,vec3(1.)));
          float mip=max(0.,log2(max(.0001,widthP*6260.)));
          vec3 coarse=shellRock(P*3.657,W,max(0.,mip-1.85));
          vec3 mineral=shellRock(P*9.6+vec3(.17,.32,.087),W,mip);
          float cut=shellCuts(P*17.4,W,mip+.31);
          float salt=shellCuts(P*39.82,W,mip+1.);
          vec3 g=shellP*13.4;
          vec3 yz=shellSurvey(g.yz+vec2(.811,.426),mip);
          vec3 zx=shellSurvey(g.zx+vec2(.389,.147),mip);
          vec3 xy=shellSurvey(g.xy+vec2(.185,.357),mip);
          float chalk=dot(vec3(yz.z,zx.z,xy.z),W);
          vec3 grad=W.x*vec3(0.,yz.xy)+W.y*vec3(zx.y,0.,zx.x)+W.z*vec3(xy.xy,0.);
          float u=shellU.x-2.,v=shellU.y;
          float rim=1.-smoothstep(0.,.13,u);
          float root=smoothstep(.82,1.,u);
          float young=valve*(1.-root)*(.44+.56*smoothstep(.05,.32,1.-v));
          // The fine lines run across the valves and follow the outer
          // growth rings on the sides, intersected by pits and abrasions.
          float stride=mix(age*241.+shellU.x*1.18+2.62*sin(P.y*72.),
                       u*104.+18.*v*v+9.*sin(v*3.6+u*2.8)+1.8*sin(23.*v+u*4.)+1.3*cos(u*38.+v*7.),valve);
          float t=stride+1.62*coarse.g+.457*mineral.g;
          float fine=t*4.94+.99*sin(t*1.82)+1.9*chalk;
          float line=sin(t)+.23*sin(t*2.32-.7)+.39*sin(fine);
          float rib=pow(.5-.5*cos(t*.37+.6*sin(3.*t)),4.);
          float split=pow(.5-.5*sin(fine),4.)*smoothstep(.27,.52,mineral.r);
          float pock=(coarse.g-.509)*1.53+(mineral.g-.503)*.772+(chalk-.496)*1.064;
          float hollow=1.-smoothstep(.232,.395,chalk*.32+.68*mineral.r);
          float chalkPit=1.-smoothstep(.22,.342,chalk);
          float ochre=smoothstep(.107,.23,coarse.r-coarse.b+.024*line+.036*rib);
          float ghost=.22*smoothstep(.43,.75,sin(.193*t+2.18*coarse.r));
          float acid=smoothstep(.066,.388,cut)*smoothstep(.15,.64,coarse.g);
          // Scrapes expose fresh calcite. The dark, broken edge of
          // an older deposit follows each interval in the plate's growth.
          float chip=smoothstep(.16,.55,cut+.17*salt)*smoothstep(.28,.6,mineral.g);
          float crust=smoothstep(.47,.8,coarse.g+.19*sin(.207*t+.6*mineral.g)+.31*salt);
          float lip=pow(smoothstep(.45,1.,sin(.284*t+2.1*coarse.g)),3.);
          float weather=crust*lip*mix(.3,1.,valve);
          float layer=clamp(.885*pock-.153*rib-.112*split+.106*line-.487*hollow-.215*chalkPit+.21*acid+.41*(salt-.065)+.103*weather,-.67,.65);
          float base=(1.-smoothstep(.064,.42,age))*(1.-smoothstep(.15,.44,coarse.r));
          float rust=smoothstep(.14,.55,coarse.r-coarse.b*.604+.068*line);
          float stain=(.146+.116*valve)*rust+.096*ochre;
          float patina=.98*layer+.186*(coarse.r-.47);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.+patina,1.+patina-.51*stain,.992+patina-stain),closeup);
          diffuseColor.rgb+=closeup*(vec3(.112,.096,.083)*max(0.,layer+.069*line)+
            vec3(.118,.078,.036)*young*smoothstep(.43,.82,rib)+vec3(.17,.114,.054)*max(.0,.51-rust)*ghost);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.073,.047,.017),.47*base*closeup);
          diffuseColor.rgb*=1.-.43*valve*(.79*rim+.57*root)*closeup;
          float wax=clamp(.071+1.24*coarse.r-.096*line-.81*salt+.143*valve,.031,.97);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.823,.732,.583),(.367*chip+.093*weather)*closeup);
          diffuseColor.rgb=max(diffuseColor.rgb,vec3(.001));
          shellFilm=closeup*wax*(1.-cavity);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.007,.011)*(.92+.4*mineral.g),cavity);
          shellShine=(.081*layer+.13*hollow+.35*cavity)*closeup;
          shellSlope=grad*1.78*closeup*(1.-.62*cavity);
          scaleH=(.0000046*line-.0000068*rib-.000014*hollow+.000014*coarse.r-.000011*chip+.000009*weather)*closeup;
        }
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.419+shellShine-.234*shellFilm,.182,.81);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
        vec3 U=cross(dy,normal),V=cross(normal,dx);
        float D=dot(dx,U);
        float sx=dFdx(scaleH)+dot(shellSlope,dFdx(shellP));
        float sy=dFdy(scaleH)+dot(shellSlope,dFdy(shellP));
        vec3 G=(U*sx+V*sy)*sign(D);
        normal=normalize(normal-G/max(1.e-13,max(abs(D),3.12*length(G))));
      `)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float translucent=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(.229,.147,.083)*
          (.313+translucent)*smoothstep(.62,.865,age);
      `)
  }
  const fine=shellBed(true,surface),patch=mesh(cluster,fine,mat)
  fine.travel=shellBed(false,surface)
  w.detail.add(patch,fine.travel)
}
