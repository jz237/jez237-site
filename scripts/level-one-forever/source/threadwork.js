import * as T from 'three'
import {V,C,dataGeo,mesh} from './forms.js'
import {seedRandom} from './world.js'

const {sin,cos,abs,PI}=Math,tau=2*PI

// Transport an orthogonal pair along the seam. The same frame supports
// both the cord itself and yarns which wind around it.
function course(n,at,fn){
  let u=V(),axis=V(),point=V(),v=V()
  for(let i=0;i<=n;i++){
    const t=i/n,p=at(t)
    axis.fromArray(at(Math.min(1,t+.5/n))).sub(point.fromArray(at(Math.max(0,t-.5/n)))).normalize()
    if(!i){u.set(0,1,0);if(abs(axis.y)>.9)u.set(0,0,1)}
    v.crossVectors(axis,u).normalize()
    u.crossVectors(v,axis).normalize()
    fn(t,point.fromArray(p),u,v,i)
  }
}
// A slot of darker thread recurs between each pair of plies. Use a continuous
// circumference/length chart and smoothly drop the relief below one pixel.
function threadFinish(mat,tex){
  mat.onBeforeCompile=shader=>{
    shader.uniforms.flaxCard={value:tex.welt}
    const line='varying vec2 threadTurns;\n'
    shader.vertexShader=line+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      threadTurns=uv;`)
    shader.fragmentShader='uniform sampler2D flaxCard;\n'+line+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 yarn=threadTurns;
        float tooth=yarn.x*5.+yarn.y*2.39+.083*sin(yarn.y*6.33);
        float fade=1.-smoothstep(.15,.48,fwidth(tooth));
        float curl=cos(tooth*6.2831853);
        float twist=sin(tooth*6.2831853);
        float join=pow(.5-.5*curl,3.)*fade;
        float lint=texture2D(flaxCard,vec2(yarn.x,yarn.y*.079+yarn.x*.22)).g;
        float hairs=tooth*3.+.097*sin(yarn.y*13.);
        float rim=sin(hairs*6.2831853)*(1.-smoothstep(.23,.49,fwidth(hairs)));
        diffuseColor.rgb*=clamp(.99+.098*fade-.41*join+.87*(lint-.47)+.172*rim,.33,1.45);
        diffuseColor.rgb+=vec3(.035,.024,.009)*(.5+.5*rim)*fade;`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        // A view-space gradient works on the cuff and on a lacing knot,
        // irrespective of how many turns the yarn has made in free space.
        vec2 change=vec2(dFdx(tooth),dFdy(tooth));
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 side=cross(dy,normal),up=cross(normal,dx);
        vec3 dir=side*change.x+up*change.y;
        dir*=sign(dot(side,dx))*inversesqrt(max(1.e-28,dot(dir,dir)));
        normal=normalize(normal+dir*(.318*twist*fade+.182*rim));`)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float silk=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
        reflectedLight.indirectSpecular+=vec3(.074,.057,.039)*silk*(1.-.62*join);`)
  }
  mat.customProgramCacheKey=()=> 'cotton'
}

export class Yarn{
  constructor(plied=false){
    this.uv=plied?[]:null
    this.rand=seedRandom(75351)
    this.idx=[];this.P=[];this.N=[];this.tint=[]
  }
  sew(n,at,width,ink,ends=.41,sides=4){
    const c=C(ink),old=V()
    const stride=this.uv?sides+1:sides
    let length=this.rand()*2
    if(this.uv)c.multiplyScalar(.83+.29*this.rand())
    course(n,at,(t,p,u,v,i)=>{
      const r=width*(ends+(1-ends)*Math.min(1,5*t,5*(1-t)))
      const begin=this.P.length/3
      if(this.uv&&i)length+=old.distanceTo(p)/(width*tau)
      old.copy(p)
      const shade=this.uv?(.92+.12*this.rand())*(.64+.36*Math.min(1,6*t,6*(1-t))):1
      for(let j=0;j<stride;j++){
        const a=tau*j/sides,x=cos(a),y=sin(a)
        const nx=u.x*x+v.x*y,ny=u.y*x+v.y*y,nz=u.z*x+v.z*y
        this.P.push(p.x+nx*r,p.y+ny*r,p.z+nz*r)
        this.N.push(nx,ny,nz);this.tint.push(c.r*shade,c.g*shade,c.b*shade)
        if(this.uv)this.uv.push(j/sides,length)
        if(i&&j<sides){
          const k=begin+j,l=begin+(j+1)%stride
          this.idx.push(k-stride,l-stride,k,l-stride,l,k)
        }
      }
    })
  }
  cord(n,at,width,turns){
    // Three tightly packed strands around a waxed core.
    const paths=[[],[],[]]
    n=Math.ceil(n*1.59)
    width*=.798
    course(n,at,(t,p,u,v,i)=>{
      for(let j=0;j<3;j++){
        const a=tau*(turns*t+j/3)
        paths[j].push([p.x+width*(u.x*cos(a)+v.x*sin(a)),p.y+width*(u.y*cos(a)+v.y*sin(a)),p.z+width*(u.z*cos(a)+v.z*sin(a))])
      }
    })
    for(let i=0;i<3;i++){
      const path=paths[i]
      this.sew(n,t=>{
        const a=t*n,k=Math.min(n-1,Math.floor(a)),f=a-k
        return path[k].map((p,d)=>p+(path[k+1][d]-p)*f)
      },width*.887,['#c79352','#e2b974','#d9a762'][i],.45,8)
    }
  }
  attach(w,parent,roughness=.797,subject=1){
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness:.005})
    if(this.uv)threadFinish(mat,w.tex)
    const o=mesh(parent,dataGeo(this.P,this.N,this.uv,this.tint,this.idx),mat)
    o.castShadow=false
    w.dynamic.push((s,v)=>{o.visible=v.fixed&&v.zoom>2.77&&s.era>3&&(!s.rise||v.subject===subject)})
    return o
  }
}

// Place the roots directly on the two triangles of each wrinkle. A few
// threads pull away from the knitted collar and catch rim light.
export function scarfNap(w,parent,g){
  const r=seedRandom(71229),ink=['#c84b29','#73140a','#cb3820','#af2118','#db6247','#ef8551']
  const [width,rows]=g.userData.grid,points=g.attributes.position,normals=g.attributes.normal
  const a=V(),b=V(),p=V(),q=V()
  function sample(u,v,h){
    const x=(u-Math.floor(u))*width,y=Math.min(.99999,Math.max(v,.0))*rows
    const j=Math.floor(x),i=Math.floor(y),k=i*(width+1)+j
    const dx=x-j,dy=y-i,upper=dx+dy>1
    const l=upper?k+width+2:k,s1=upper?1-dy:dx,s2=upper?1-dx:dy
    const f=(target,field)=>{
      target.fromBufferAttribute(field,l).multiplyScalar(1-s1-s2)
      target.addScaledVector(a.fromBufferAttribute(field,k+1),s1)
      target.addScaledVector(b.fromBufferAttribute(field,k+width+1),s2)
    }
    f(p,points);f(q,normals)
    return p.addScaledVector(q.normalize(),h).toArray()
  }
  const yarn=new Yarn(),n=w.detail.mobile?670:1750
  for(let i=0;i<n;i++){
    const u=r(),v=r()*.823+.07,turn=r()*tau,t=r(),reach=.0023+.0067*r()+.013*t**9
    const dx=cos(turn)*reach/2.2,dy=sin(turn)*reach/.235
    const curl=(r()-.5)*.026,loop=r()>.37
    const lift=.001+.156*reach+.006*r()**8
    const at=f=>sample(u+dx*f+.063*curl*sin(PI*f),v+dy*f+curl*sin(2*PI*f),-.00037+lift*sin(PI*f*(loop?1:.57)))
    yarn.sew(4,at,.000118+.000137*r(),ink[Math.floor(r()*ink.length)],.13,3)
  }
  // Faded saffron whipstitches where the knitted fabric folds under.
  for(let i=0;i<161;i++){
    const from=i/161,v=.199+.014*sin(44*from)+.004*r()
    yarn.sew(7,f=>sample(from+f*.0049,v+.015*sin(PI*f),.00164*sin(PI*f)-.00039),.00076,i%6?'#d36230':'#e67936',.235)
  }
  const item=yarn.attach(w,parent)
  item.rotation.set(.02,0,-.022)
}

// Satin stitches are laid across each point, changing direction at the
// central ridge. The navy backing shows between the blanket stitches.
export function rose(w,arm,side){
  const y=new Yarn(true),r=seedRandom(200+side)
  const polar=(a,l,d=0)=>[l*sin(a),-.074+l*cos(a),side*(.128+d)]
  for(let i=0;i<92;i++){
    const a=i*tau/92
    y.sew(5,t=>polar(a+.023*t,.049+.0087*t,.0017*sin(t*PI)+.00115),.000676,i%9?'#ffc055':'#fff4bf')
    if(i%2===0)y.sew(5,t=>polar(a-.02+.082*t,.0455,.00065*sin(PI*t)),.00044,'#f9e0ab')
  }
  for(let i=0;i<8;i++){
    const axis=PI*.25*i,main=i%2===0,count=main?47:30
    for(let dir of [-1,1]){
      const color=main?(dir===1?'#ffe9bd':'#ee9a3e'):(dir===1?'#71b7bb':'#457d88')
      for(let j=0;j<count;j++){
        const v=(j+.33*r())/count,reach=(main?.041:.027)*v
        const start=polar(axis,reach,.0037-.0016*v+(main?.0007:-.0007))
        const far=polar(axis+dir*Math.atan2((1-v)*(main?.0098:.0081),reach),Math.hypot((1-v)*(main?.0098:.0081),reach),.00113)
        const lift=.00073+.00025*r()
        y.sew(6,t=>start.map((x,k)=>x+(far[k]-x)*t+(k===2?side*lift*sin(t*PI):0)),.00053,color,.51,6)
      }
    }
  }
  for(let i=0;i<15;i++){
    const a=i*tau/15
    y.sew(7,t=>polar(a+.35*t,.0059*t,.00467+.00186*sin(PI*t)),.000803,i%3?'#d96b27':'#fcad53')
  }
  for(let k=0;k<2;k++)y.sew(49,t=>polar(t*tau,.006+k*.001,.0054+.00024*cos(51.*t)),.000646,k?'#ffcd67':'#964524',1)
  y.attach(w,arm,.69)
}
