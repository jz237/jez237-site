import * as T from 'three'
import {fixedLayout} from './layout.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {outline,simplerIndex} from './dispatch.js'
const geometries=new Map()
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const C=(c)=>new T.Color(c)
export const up=V(0,1,0),forward=V(0,0,1)
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  if(parent)parent.add(g)
  return g
}
export function shape(name){
  if(geometries.has(name))return geometries.get(name)
  const [type,n,a,b]=name.split('_')
  let g
  switch(type){
    case 'cube':g=new T.BoxGeometry();break
    case 'tile':g=new RoundedBoxGeometry(1,1,1,1,.073);break
    case 'cap':g=new RoundedBoxGeometry(1,1,1,2,.24);break
    case 'orb':g=new T.SphereGeometry(.5,+(n||16),+(a||12));break
    case 'rock':g=new T.IcosahedronGeometry(.56,+(n||0));break
    case 'cone':g=new T.CylinderGeometry(.5*(+(a||0)),.5,1,+(n||8));break
    case 'pipe':g=new T.CylinderGeometry(.5,.5,1,+(n||12));break
    case 'crown':g=new T.TorusGeometry(.5,+(a||.03),+(b||6),+(n||24));break
    case 'plane':g=new T.PlaneGeometry(1,1);break
    default:throw new Error('Unknown geometry '+name)
  }
  geometries.set(name,g);return g
}
export function mesh(parent,geo,mat,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const m=new T.Mesh(typeof geo==='string'?shape(geo):geo,mat)
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz)
  m.castShadow=!mat.transparent;m.receiveShadow=true;parent.add(m);return m
}
export function dataGeo(pos,nor,uv,col,idx){
  const g=new T.BufferGeometry()
  for(let [name,array,n] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])if(array?.length)g.setAttribute(name,new T.Float32BufferAttribute(array,n))
  if(idx)g.setIndex(idx)
  if(!nor?.length)g.computeVertexNormals()
  return g
}
// Bake an island's masonry, vegetation, fixtures etc. into one indexed draw per surface.
export class Bake{
  constructor(materials){this.m=materials;this.parts=new Map();this.matrix=new T.Matrix4();this.N=new T.Matrix3();this.q=new T.Quaternion();this.euler=new T.Euler();this.ve=V();this.color=C('#fff')}
  part(key){
    if(!this.parts.has(key))this.parts.set(key,{p:[],n:[],u:[],i:[],c:[]})
    return this.parts.get(key)
  }
  add(geo,key,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,repeat=1){
    const g=typeof geo==='string'?shape(geo):geo
    const obj=this.part(key),v=this.ve,M=this.matrix,N=this.N
    const p=obj.p,n=obj.n,uv=obj.u,c=obj.c,idx=obj.i,offset=p.length/3
    if(rx?.isQuaternion)this.q.copy(rx)
    else this.q.setFromEuler(this.euler.set(rx,ry,rz))
    M.compose(V(x,y,z),this.q,V(w,h,d));N.getNormalMatrix(M)
    const P=g.attributes.position,A=g.attributes.normal,U=g.attributes.uv,col=this.color.set(color)
    const src=g.attributes.color
    // Grain follows each piece of joinery. Give the jambs, sills and
    // clapboards independent starting positions on the same timber.
    const wood=key==='siding'&&geo==='cube'
    const jamb=h>1.39*Math.max(w,d)
    const along=w>d
    const start=wood?Math.sin(71*x+9*y+28*z)*.764:0
    for(let j=0;j<P.count;j++){
      v.fromBufferAttribute(P,j).applyMatrix4(M);p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(A,j).applyNormalMatrix(N);n.push(v.x,v.y,v.z)
      if(src)c.push(col.r*src.getX(j),col.g*src.getY(j),col.b*src.getZ(j))
      else c.push(col.r,col.g,col.b)
      if(wood){
        const a=P.getX(j)*w,b=P.getY(j)*h,f=P.getZ(j)*d
        if(jamb)uv.push(b+start,f+a*.88+start*.531)
        else uv.push((along?a:f)+start,b+.82*(along?f:a)+start*.531)
      }
      else if(U)uv.push(U.getX(j)*repeat,U.getY(j)*repeat)
      else uv.push(0,0)
    }
    const from=idx.length
    if(g.index)for(let j=0;j<g.index.count;j++)idx.push(offset+g.index.getX(j))
    else for(let j=0;j<P.count;j++)idx.push(offset+j)
    const walk=g.userData.walk??this.runner?.(g,geo,key,Math.max(w,h,d))
    if(walk)(obj.travel??=[]).push([from,idx.length,offset,walk])
    if(idx.length-from>=144){
      const outlineIndices=(geo==='tile'||geo==='cap')?outline(g,shape('cube')):g.underwater
      if(outlineIndices)(obj.spans??=[]).push([from,idx.length,offset,outlineIndices])
    }
  }
  box(...a){this.add('cube',...a)}
  beam(key,col,start,end,diam=.055,type='pipe_6'){
    const a=V(...start),b=V(...end),m=V().lerpVectors(a,b,.5),l=a.distanceTo(b)
    if(l<.0001)return
    const q=new T.Quaternion().setFromUnitVectors(up,b.sub(a).normalize())
    this.add(type,key,col,m.x,m.y,m.z,diam,l,diam,q)
  }
  face(key,col,a,b,c,tint=1){
    const z=this.part(key),n=z.p.length/3
    const v=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize()
    const k=this.color.set(col)
    z.p.push(...a,...b,...c);z.n.push(v.x,v.y,v.z,v.x,v.y,v.z,v.x,v.y,v.z)
    z.u.push(0,0,1,0,.5,1);z.c.push(k.r*tint,k.g*tint,k.b*tint,k.r*tint,k.g*tint,k.b*tint,k.r,k.g,k.b);z.i.push(n,n+1,n+2)
  }
  flush(parent,cast=true){
    for(const [key,obj] of this.parts){
      const g=fixedLayout(dataGeo(obj.p,obj.n,obj.u,obj.c,obj.i))
      if(obj.travel)g.travel=simplerIndex(g,obj.travel)
      if(obj.spans&&obj.i.length>=2200)g.underwaterShape=simplerIndex(g,obj.spans)
      let mat=this.m[key]||key
      const o=mesh(parent,g,mat);o.castShadow=cast&&!['lit','grass','ivy','spray','spruce','needles','sedge','poppy','pane'].includes(key);o.receiveShadow=cast
      // Vertices are already expressed in the parent frame. Only the
      // rigid parent moves, even for the articulated suit and lantern.
      o.matrixAutoUpdate=false
      o.name=typeof key==='string'?key:'ornament'
    }
    this.parts.clear()
  }
}
export function rope(b,key,col,p0,p1,sag,r=.038,count=12){
  const at=a=>[p0[0]+(p1[0]-p0[0])*a,p0[1]+(p1[1]-p0[1])*a-Math.sin(a*Math.PI)*sag,p0[2]+(p1[2]-p0[2])*a]
  for(let i=0;i<count;i++)b.beam(key,col,at(i/count),at((i+1)/count),r,'pipe_5')
}
export function lathe(points,sides=24){
  return new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),sides)
}
export function glowTex(size=128,hard=false){
  const canvas=typeof document==='undefined'?new OffscreenCanvas(size,size):document.createElement('canvas');canvas.width=canvas.height=size
  const c=canvas.getContext('2d'),r=size/2,g=c.createRadialGradient(r,r,0,r,r,r)
  ;(hard?[[0,1],[.48,.8],[.8,.19],[1,0]]:[[0,1],[.085,.68],[.19,.39],[.4,.135],[.72,.036],[1,0]]).forEach(([u,a])=>g.addColorStop(u,'rgba(255,255,255,'+a+')'))
  c.fillStyle=g;c.fillRect(0,0,size,size)
  return new T.CanvasTexture(canvas)
}
let soft
export function halo(root,x,y,z,d,col,strength=1){
  if(!soft)soft=glowTex()
  const mat=new T.SpriteMaterial({color:col,map:soft,transparent:true,blending:T.AdditiveBlending,opacity:strength,depthWrite:false,fog:false})
  const m=new T.Sprite(mat)
  m.position.set(x,y,z);m.scale.setScalar(d);root.add(m);return m
}
export function tint(color,bright){return new T.Color(color).multiplyScalar(bright)}
export function standard(color,roughness=.8,metalness=0,map=null){
  return new T.MeshStandardMaterial({color,roughness,metalness,map})
}
export function lit(color,f=1){
  return new T.MeshBasicMaterial({color:tint(color,f),fog:false})
}
export function surfaceSet(low,tex,time){
  const m={}
  function add(key,rough=1,metal=0,map=null,bump=0,side=T.FrontSide){
    let cfg={vertexColors:true,flatShading:low,side}
    if(low)m[key]=new T.MeshLambertMaterial(cfg)
    else m[key]=new T.MeshStandardMaterial({...cfg,map,roughness:rough,metalness:metal,bumpMap:bump?map:null,bumpScale:bump})
  }
  add('solid',.85);add('gold',.53,.56);add('glass',.33,.43)
  add('paving',.83,.02,tex.paving,.084);add('ivy',.61,0,tex.ivy,.028,T.DoubleSide)
  add('stone',.93,.025,tex.rock,.115);add('moss',.96,0,tex.moss,.09)
  add('wood',.78,0,tex.cedar,.095);add('metal',.55,.53,tex.bronze,.024)
  add('grass',.88,0,null,0,T.DoubleSide);add('cloth',.83,0,null,0,T.DoubleSide)
  if(!low){
    add('floret',.634,0,null,0,T.DoubleSide)
    m.floret.onBeforeCompile=shader=>{
      shader.uniforms.bloomPhoto={value:tex.bloomskin}
      shader.uniforms.leafPhoto={value:tex.chlorophyll}
      shader.uniforms.proximity=tex.close
      shader.vertexShader='varying vec2 petal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npetal=uv;')
      shader.fragmentShader='varying vec2 petal;uniform sampler2D bloomPhoto,leafPhoto;uniform float proximity;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          float leaf=step(diffuseColor.r,diffuseColor.g*.82);
          float mid=abs(petal.x-.5);
          float rib=1.-smoothstep(.017,.064,mid);
          float v=fract(petal.y*5.1-mid*2.13);
          float branch=1.-smoothstep(.034,.17,abs(v-.5));
          float layer=mix(sin(petal.x*46.+petal.y*1.74)*.11,.44*rib+.23*branch,leaf);
          diffuseColor.rgb*=1.+layer*clamp(1.-fwidth(petal.x)*6.1,0.,1.);
          diffuseColor.rgb+=vec3(.051,.083,.012)*leaf*rib;
          vec2 surface=.046+.907*petal;
          vec3 picture=leaf>.5?texture2D(leafPhoto,surface).rgb:texture2D(bloomPhoto,surface).rgb;
          float sap=sqrt(picture.g);
          float fire=sqrt(picture.r);
          float veins=clamp(mix(.61*(fire-.773)+1.31*(sap-.177),2.1*(sap-.234),leaf),-.43,.78);
          float lip=smoothstep(.638,1.,petal.y);
          float clarity=proximity*(1.-smoothstep(.043,.181,fwidth(petal.x)));
          diffuseColor.rgb*=1.+clarity*(veins*.927+.04*lip-.111);
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.12,.36,.08)+picture*.55,leaf*clarity*.32);
          diffuseColor.rgb+=vec3(.122,.105,.041)*leaf*max(0.,veins)*clarity;
          float paper=veins*.49+.16*layer+.03*sin(84.*petal.x+petal.y*9.);
          float veinHeight=paper*clarity*.000142;
        `)
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 d1=-dFdx(vViewPosition),d2=-dFdy(vViewPosition);
          vec3 rx=cross(d2,normal),ry=cross(normal,d1);
          float determinant=dot(rx,d1);
          vec3 bump=(rx*dFdx(veinHeight)+ry*dFdy(veinHeight))*sign(determinant);
          normal=normalize(normal-bump/max(max(1.e-13,abs(determinant)),2.8*length(bump)));`)
        .replace('#include <emissivemap_fragment>',`
          #include <emissivemap_fragment>
          float transmission=.23+.68*lip+.91*pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
          vec3 dye=mix(vec3(.52,.187,.108),vec3(.201,.294,.122),leaf);
          totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.106,.059,.022)+transmission*clarity*dye);
          totalEmissiveRadiance+=diffuseColor.rgb*dye*max(0.,veins)*.37*clarity;
        `)
    }
  }
  m.forest=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  if(!low)for(const surface of [m.stone,m.wood]){
    surface.onBeforeCompile=shader=>{
      shader.uniforms.tideTime=time
      shader.vertexShader='varying vec3 vRock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRock=(modelMatrix*vec4(transformed,1.)).xyz;')
      shader.fragmentShader='varying vec3 vRock; uniform float tideTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float reach = vRock.y + .23*sin(vRock.x*1.9+vRock.z*.72+tideTime*.9) + .085*sin(vRock.z*5.38+vRock.x*3.5);
        if(vRock.y< -3.62)discard;
        float damp=1.-smoothstep(-3.2,-1.28,reach);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.21,.47,.47),damp);
      `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.22,damp);')
    }
  }
  m.lit=new T.MeshBasicMaterial({vertexColors:true,fog:true,side:T.DoubleSide})
  m.ivy.onBeforeCompile=m.grass.onBeforeCompile=shader=>{
    shader.uniforms.flowClock=time
    shader.vertexShader='uniform float flowClock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=uv.y*(.044*sin(position.x*1.67+flowClock*2.3+position.z*1.65)+.021*sin(flowClock*3.9+position.x*2.3));')
  }
  return m
}
