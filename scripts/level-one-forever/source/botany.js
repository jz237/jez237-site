import * as T from 'three'
import {C,V,tint} from './forms.js'
import {seedRandom} from './world.js'
const {sin,cos,PI}=Math

// Derive leaf transmission from the neutral studio surround at the current
// mip level. A nearer view can resolve individual needles and seed heads.
function botanical(texture,clock,kind,motion,canopy){
  const mat=new T.MeshLambertMaterial({map:texture,vertexColors:true,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>kind
  mat.onBeforeCompile=shader=>{
    shader.uniforms.breeze=clock
    shader.uniforms.displacementGain={value:motion}
    shader.uniforms.canopy={value:canopy}
    shader.vertexShader='uniform float breeze,displacementGain;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=position.x*1.92+position.z*.976;
      float gust=.22+.56*sin(phase+breeze*1.816)+.23*sin(2.3*phase-breeze*3.17);
      float lean=displacementGain*uv.y*uv.y;
      transformed.x+=lean*gust;
      transformed.z+=lean*.39*sin(phase+breeze*2.21);`)
    shader.fragmentShader='uniform float canopy;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 st=vMapUv;
      vec3 photo=texture2D(map,st,-.58).rgb;
      float chip=min(photo.r,min(photo.g,photo.b));
      float cover=1.-chip;
      float pixel=max(length(dFdx(st)),length(dFdy(st)));
      float broad=smoothstep(.008,.075,pixel);
      float cut=mix(.265,.128,broad);
      float reed=.0;
      #ifdef FLOWERBED
        // Preserve the stalk under each calyx even beyond the last useful
        // texture mip. Its projected width is at least part of a pixel.
        vec3 bases=vec3(.335,.501,.664);
        vec3 tops=vec3(.181,.51,.861);
        vec3 stem=abs(vec3(st.x)-mix(bases,tops,clamp(st.y*1.40,.0,1.)));
        float d=min(stem.x,min(stem.y,stem.z));
        float radius=.0054+.29*pixel;
        reed=(1.-smoothstep(radius*.71,radius*1.36,d))*(1.-smoothstep(.654,.716,st.y));
        reed*=smoothstep(.11,.28,st.y);
        cover=max(cover,reed);
      #endif
      if(cover<cut)discard;
      vec3 tintLeaf=max(vec3(.0),photo-(1.-cover)*(.977+.021*broad))/max(.011,cover);
      float translucence=max(.0,dot(vec3(.226,.696,.078),tintLeaf.rgb));
      float f=.37+.78*smoothstep(.017,.796,st.y);
      vec3 transmission=vec3(.052,.086,.025)*(.65+.35*st.y);
      vec3 pigments=tintLeaf+transmission*(1.-clamp(translucence*2.,.0,1.));
      #ifdef FLOWERBED
        pigments=mix(pigments,photo*.62,smoothstep(.051,.46,photo.r-photo.g));
        pigments=mix(pigments,vec3(.095,.163,.024),reed);
      #endif
      pigments*=mix(1.,.83,canopy*broad);
      diffuseColor.rgb*=f*pigments;
    `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float sunlit=.137+.187*smoothstep(.36,.97,st.y);
      totalEmissiveRadiance+=diffuseColor.rgb*sunlit*(1.-canopy*.44);`)
  }
  if(kind==='petal')mat.defines={FLOWERBED:1}
  return mat
}
export function botany(w){
  const {tex,m,time}=w
  m.spruce=botanical(tex.pine,time,'spruce',.049,.89)
  m.needles=botanical(tex.bough,time,'needles',.024,.17)
  m.sedge=botanical(tex.fescue,time,'sedge',.085,.0)
  m.poppy=botanical(tex.flowers,time,'petal',.054,.0)
}
const upright=V(0,1,0),spin=new T.Quaternion(),turn=new T.Quaternion()
function twig(b,pt,tip,w,color,roll){
  const d=tip.clone().sub(pt)
  const len=d.length()
  turn.setFromUnitVectors(upright,d.normalize())
  turn.multiply(spin.setFromAxisAngle(upright,roll))
  const middle=pt.clone().lerp(tip,.5)
  b.add('plane','needles',color,...middle.toArray(),w,len,1,turn)
}

// Radially growing boughs on a tapered trunk. Each spray is curved outwards
// and its local face rolls with the wood, so the tree holds its volume in orbit.
export function spruce(b,x,y,z,h,seed){
  const r=seedRandom(seed),lean=(r()-.5)*.104,dir=(r()-.5)*.073
  const at=u=>V(x+h*(lean*u+.011*sin(u*4.)),y+h*u,z+h*dir*u)
  const width=h*(.158+.069*r()),bark='#4c3b2a'
  b.beam('wood','#8a654e',at(-.035).toArray(),at(1.004).toArray(),h*.039,'cone_9_0.05')
  const c=C('#588559').lerp(C('#bdd37d'),.41+r()*.5)
  for(let i=0;i<62;i++){
    const ang=2.399963*i+.21*r(),ex=cos(ang),ez=sin(ang)
    const u=.088+.891*(i+.59*r())/62
    const S=width*(.67+.64*r())*(1.067-u**1.31)
    const pt=at(u)
    const slope=-.482+.244*r()+.71*u*u
    const q=(v,w)=>pt.clone().add(V(ex*v+ez*w,v*(slope-.138+v*.32),ez*v-ex*w).multiplyScalar(S))
    const end=q(.936,0)
    b.beam('solid',bark,pt.toArray(),end.toArray(),h*.0098*(1.-.41*u),'cone_5_0.19')
    const shade=tint(c,.77+r()*.68+.77*u)
    twig(b,pt,q(1.18,0),.76*S,shade,ang)
    twig(b,pt,q(1.15,.02),.78*S,shade,ang+PI/2)
    for(let j=0;j<(u<.74?8:4);j++){
      const t=.11+.48*((j>>1)/3),side=j%2?-1:1
      const tip=q(.57+t,side*(.26+r()*.236)*(1.-.42*t))
      tip.y+=S*(r()*.39-.22+.15*t)
      twig(b,q(t,0),tip,(.39-t*.22)*S,shade,ang+1.6*r())
    }
  }
  for(let j=0;j<3;j++)twig(b,at(.832),at(1.056),width*.79,c,j*PI/3)
}
export function copse(b,x,y,z,h,r){
  const lean=(r()-.5)*.178,rot=PI*r()
  const light=tint(C('#576f59').lerp(C('#bace9d'),r()),1.06+r()*.71)
  const width=h*(.49+.19*r())
  for(let i=0;i<2;i++){
    const a=rot+i*PI/2
    b.add('plane','spruce',light,x,y+h*.43,z,width,h,1,.027,a,lean)
  }
}

export function grasses(b,x,y,z,h,r,front=false){
  const size=h*(1.06+.629*r())
  const col=C('#77aa5f').lerp(C('#ffe39e'),r()*.914)
  const dir=PI*r()
  const stalk=(t,w,H,side)=>b.add('plane','sedge',tint(col,.769+r()*.631),
     x+side*H*.078,y+H*.414,z,H*w,H,1,-.16+.26*r(),t,(r()-.5)*.19)
  stalk(dir,1.29,size,1)
  stalk(dir+PI*.5,1.23,size*.936,-1)
  if(!front&&r()>.41)stalk(dir+.63,1.32,size*1.03,0)
  if(size>.185&&r()>(front?.913:.878)){
    const height=Math.min(.696,Math.max(.206,size*.896))
    const side=r()-.5
    b.add('plane','poppy',r()<.46?tint('#ffad59',.78+r()*.45):tint('#ffeccc',.47+r()*.651),x+side*.19,y+height*.472,z+.031,
      height*(1.01+.16*r()),height,1,-.11,side*1.8,.21*side)
  }
}
