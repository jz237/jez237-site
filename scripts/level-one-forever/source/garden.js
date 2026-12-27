import * as T from 'three'
import {dataGeo,C,tint} from './forms.js'
import {seedRandom} from './world.js'
const {sin,cos,max,min,round}=Math

// Lobed ivy with a folded central rib, a cupped face and a tip that curls out.
const blades=[]
function ivy(style=0){
  if(blades[style])return blades[style]
  const bend=sin(style*5.178),cup=cos(style*2.541)
  const pos=[],uv=[],col=[],idx=[]
  const outline=[[0,.021],[.068,.32],[.134,.49],[.29,.35],[.337,.424],[.426,.546],
    [.508,.325],[.535,.244],[.668,.235],[.833,.139],[1,.01]]
  for(let [j,[y,wide]] of outline.entries()){
    for(let i=0;i<5;i++){
      const t=i*.5-1,w=t*wide*(.826+.144*bend+.114*t*cup+.102*sin(j*3+style))
      const vein=.091*sin(y*3.76)+(.216+.177*bend)*y*y
      const roll=.121*cup*t*y+.088*t*t*sin(4.9*y+.41*style)
      pos.push(w+.13*cup*y*y,-y-.076*t*bend*sin(2.93*y),vein+roll+.069*Math.abs(t)*sin(y*3.01))
      uv.push(.494+t*wide*(.773+.089*cup),y)
      const a=.69+.401*y+.129*t
      col.push(a*(1.+.27*bend),a,a*(1.+.143*cup))
      if(j&&i){
        const v=j*5+i
        idx.push(v-6,v-5,v,v-6,v,v-1)
      }
    }
  }
  return blades[style]=dataGeo(pos,null,uv,col,idx)
}
// At running distance a leaf is only a few pixels across. Follow the
// original lobes, tips and centre rib with a smaller set of triangles.
// Both versions share the same vertex buffers and leaf positions.
export function ivyAtDistance(w){
  const leaf=ivy(),stride=leaf.attributes.position.count
  const rows=[0,1,2,3,5,7,9,10]
  w.scene.traverse(part=>{
    if(!part.isMesh||part.name!=='ivy')return
    const fine=part.geometry
    const count=fine.attributes.position.count
    if(!count||count%stride!==0||fine.index.count!==count/stride*leaf.index.count)return
    const g=new T.BufferGeometry()
    for(const [key,attr] of Object.entries(fine.attributes))g.setAttribute(key,attr)
    const indices=[]
    for(let i=0;i<count;i+=stride){
      for(let j=1;j<rows.length;j++)for(let k of [0,2]){
        const a=i+rows[j-1]*5+k,b=i+rows[j]*5+k
        indices.push(a,a+2,b+2,a,b+2,b)
      }
    }
    g.setIndex(indices)
    fine.travel=g
    w.detail.add(part,g)
  })
}
export function livingIvy(b,x,y,z,height,seed){
  const r=seedRandom(seed),sag=.066+r()*.091,phi=r()*4,side=(r()-.5)*.51
  const point=f=>[x+sag*sin(3.46*height*f+phi)+side*f,y-height*f,z+.039*sin(6*f+phi)]
  const count=min(26,max(4,round(height*10)))
  let prev=point(0)
  b.beam('solid','#605136',[prev[0],y+.004,z-.32],prev,.017,'pipe_4')
  const fresh=r()
  for(let j=0;j<count;j++){
    const f=j/count,pt=point(f),size=(.136+.148*r())*(1-.47*f*f)
    const s=j%2?-1:1,a=s*(.47+.995*r())
    const tone=C('#8d9b61').lerp(C('#f9d880'),r()*.63+.36*fresh)
    const [xx,yy,zz]=pt
    if(j)b.beam('solid','#71723a',prev,pt,.012*(1-.534*f),'pipe_4')
    prev=pt
    const lean=.151+.656*r()
    b.add(ivy(j%9),'ivy',tint(tone,2.16+r()*1.51),xx,yy,zz,size*(.74+r()*.41),size,size,lean-.515,(r()-.5)*1.217,a)
    if(j%4===1){
      b.add(ivy((j+1)%9),'ivy',tint('#bdcb71',2.78+r()*1.39),xx,yy,zz,size*.57,size*.652,size,-.416,lean-.86,-a*.37)
    }
  }
}

// A thin, bright growing edge and the backlit veins of younger leaves.
// Sample the blade in its own coordinate system so the pattern and the
// curled face travel together in the wind.
export function ivyLight(w){
  const m=w.m.ivy
  m.bumpScale=.0043
  m.roughness=.514
  m.customProgramCacheKey=()=>'climber'
  m.onBeforeCompile=shader=>{
    shader.uniforms.breeze=w.time
    shader.uniforms.leaf=w.tex.close
    shader.uniforms.lamina={value:w.tex.chlorophyll}
    shader.vertexShader='varying float youth; uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=position.x*3.4+position.z*4.23;
      youth=.5+.5*sin(phase-.61*position.y);
      float wind=sin(phase*.71+2.1*breeze)+.42*sin(phase+breeze*3.65);
      transformed.x+=.027*wind*uv.y*uv.y;
      transformed.z+=.014*sin(phase+2.19*breeze)*uv.y;`)
    shader.fragmentShader='varying float youth; uniform sampler2D lamina; uniform float leaf;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 st=vMapUv;
        vec3 hue=texture2D(map,st).rgb;
        vec2 copy=vec2(.5+(st.x-.5)*.89,.129+.723*st.y);
        vec3 light=texture2D(lamina,copy).rgb;
        float fall=1.-smoothstep(.035,.154,abs(st.x-.5));
        float age=smoothstep(.16,.96,youth);
        vec3 green=mix(hue,light,age*(.53-.21*fall));
        float veins=smoothstep(.068,.251,green.g);
        float mottling=clamp(texture2D(lamina,vec2(st.x*3.03,st.y*1.7)).g-.122,-.09,.146);
        green*=1.+mottling*(.64+1.42*leaf);
        green=mix(green,vec3(.098,.079,.014),.13*(1.-age)+.103*veins);
        diffuseColor.rgb*=green*vec3(1.43,1.29,.974);`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float sun=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),1.8);
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(.67,.453,.111)*(.28+.34*veins+.58*sun+.21*age);`)
  }
}
