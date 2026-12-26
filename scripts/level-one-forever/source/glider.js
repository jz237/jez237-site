import * as T from 'three'
import {Hardware} from './hardware.js'
import {C,tint,mesh,dataGeo} from './forms.js'
const {PI,cos,sin,pow}=Math
const segments=14
function point(panel,u,v){
  const a=(panel+v)*2*PI/segments
  const side=sin(v*PI),seam=sin(v*6*PI+.55*u)
  const rim=u+.013*pow(u,4)*side-.0047*seam*u
  const y=.58*(1.-pow(u,2.352))+.091*side*u+.028*sin(11*u+.32*panel)*u*side+.008*seam*u
  return [1.537*rim*cos(a),y,1.173*rim*sin(a)]
}
function panels(){
  const pos=[],uv=[],idx=[],col=[]
  const n=14,m=12
  for(let j=0;j<segments;j++){
    const first=pos.length/3
    for(let i=0;i<=n;i++){
      const u=Math.max(.001,i/n)
      for(let k=0;k<=m;k++){
        const v=k/m
        pos.push(...point(j,u,v));uv.push(u,v)
        const c=C(j%4<2?'#de3f14':'#ffae21').multiplyScalar(.79+.2*sin(v*PI)+.21*u)
        col.push(c.r,c.g,c.b)
        const p=first+i*(m+1)+k
        if(i<n&&k<m)idx.push(p,p+1,p+m+1,p+1,p+m+2,p+m+1)
      }
    }
  }
  return dataGeo(pos,null,uv,col,idx)
}
export function silkwings(w,parent){
  const b=new Hardware(w)
  for(let i=0;i<segments;i++){
    for(let j=0;j<8;j++){
      b.beam('copper','#7d4023',point(i,j/8,0),point(i,(j+1)/8,0),.019,'pipe_6')
      b.beam('solid','#8d482c',point(i,1,j/8),point(i,1,(j+1)/8),.013,'pipe_5')
    }
    const end=point(i,1,0)
    b.add('orb_9_6','copper','#ebb35e',...end,.061,.059,.061)
    if(i%2===0)continue
    const side=i===7?0:Math.sign(end[2])
    const joint=[side?end[0]*.314-.109:-.84,-.483,side*(.451+Math.abs(end[2])*.147)]
    const yoke=[side?-.238:-.49,-1.112,side*.357]
    b.beam('solid','#dcaf68',end,joint,.013)
    b.beam('solid','#a1774c',point(i,.691,0),joint,.013)
    b.add('pipe_7','copper','#f8b45c',...joint,.044,.056,.044)
    b.beam('solid','#ae7048',joint,yoke,.022)
    b.beam('copper','#745546',yoke,[-.274,-1.188,side*.222],.027)
    b.add('orb_9_6','copper','#f1b954',...yoke,.06,.055,.055)
  }
  b.add('orb_14_9','copper','#b57439',0,.594,0,.146,.117,.146)
  b.add('pipe_12','copper','#ce9b5a',0,.658,0,.076,.137,.076)
  b.add('orb_9_5','lit',tint('#ffe89e',2.246),0,.731,0,.083,.079,.083)
  b.flush(parent)
  const sail=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.72,map:w.tex.twill,bumpMap:w.tex.twill,bumpScale:.0017})
  sail.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=vMapUv;
      vec3 cloth=texture2D(map,p*vec2(1.76,.714)).rgb;
      float weave=clamp(.603+cloth.r*1.08,.58,1.508);
      float edge=min(p.y,1.-p.y);
      float seam=1.-smoothstep(.026,.039,edge);
      float border=smoothstep(.919,.937,p.x)*(1.-smoothstep(.944,.956,p.x));
      float line=1.-smoothstep(.023,.031,abs(p.x-.994));
      float stitch=step(.12,cos(191.*p.x))*(1.-smoothstep(.0031,.011,abs(edge-.047)));
      vec3 sunset=vec3(.89,.406,.097);
      float fabricPanel=1.-smoothstep(.197,.211,abs(p.y-.5)*.409+abs(p.x-.743));
      diffuseColor.rgb*=weave;
    `).replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb*=1.+.16*fabricPanel;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.223,.047,.021),.81*(seam+line-.83*line*seam));
      diffuseColor.rgb=mix(diffuseColor.rgb,sunset,.881*border+.96*stitch);
    `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.166,.073,.022);
    `)
  }
  mesh(parent,panels(),sail)
}
