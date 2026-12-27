import * as T from 'three'
import {fixedLayout} from './layout.js'
import {V,C,dataGeo,mesh} from './forms.js'
import {mend,floss} from './purl.js'
import {seedRandom,smooth} from './world.js'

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
    shader.uniforms.down={value:tex.spindle}
    const line='varying vec2 threadTurns;\n'
    shader.vertexShader=line+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      threadTurns=uv;`)
    shader.fragmentShader='uniform sampler2D flaxCard,down;\n'+line+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 yarn=threadTurns;
        float spin=yarn.x+.297*yarn.y+.022*sin(yarn.y*6.33);
        vec2 comb=vec2(yarn.y*.43,spin+.018*sin(12.56637*yarn.x+2.92*yarn.y));
        float raw=texture2D(down,comb).r;
        float high=textureLod(down,comb+vec2(.0,.00216),.86).r;
        float len=length(fwidth(comb));
        float visible=1.-smoothstep(.012,.053,len);
        float staple=clamp((raw-textureLod(down,comb,3.8).r)*2.36,-.427,.517)*visible;
        float lift=clamp((raw-high)*2.78,-.63,.812)*visible;
        float tooth=spin*5.+staple*.069;
        float fade=1.-smoothstep(.15,.48,fwidth(tooth));
        float curl=cos(tooth*6.2831853);
        float twist=sin(tooth*6.2831853);
        float join=pow(.5-.5*curl,3.)*fade;
        float lint=texture2D(flaxCard,vec2(yarn.x,yarn.y*.079+yarn.x*.22)).g;
        float hairs=tooth*3.+.097*sin(yarn.y*13.);
        float rim=sin(hairs*6.2831853)*(1.-smoothstep(.23,.49,fwidth(hairs)));
        diffuseColor.rgb*=clamp(.99+.094*fade-.274*join+.622*(lint-.47)+.114*rim,.33,1.45);
        float under=16.*spin+.34*staple+.084*cos(yarn.y*41.);
        float ply=(.5+.5*cos(under*6.28318))*(1.-smoothstep(.14,.66,fwidth(under)));
        float fibres=72.*spin+.27*sin(tooth*2.51)+staple;
        float hairsplit=sin(6.283*fract(fibres))*(1.-smoothstep(.12,.54,fwidth(fibres)));
        diffuseColor.rgb*=clamp(1.039+1.13*staple-.149*ply+.116*hairsplit+.24*lift,.289,1.717);
        diffuseColor.rgb+=vec3(.026,.015,.006)*(.5+.5*rim)*fade;`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        // A view-space gradient works on the cuff and on a lacing knot,
        // irrespective of how many turns the yarn has made in free space.
        vec2 change=vec2(dFdx(tooth),dFdy(tooth));
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 side=cross(dy,normal),up=cross(normal,dx);
        vec3 dir=side*change.x+up*change.y;
        dir*=sign(dot(side,dx))*inversesqrt(max(1.e-28,dot(dir,dir)));
        normal=normalize(normal+dir*(.178*twist*fade+.104*rim+.073*hairsplit+.42*staple+.55*lift));`)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float silk=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
        // The fine highlight follows the fibre rather than the triangle.
        vec3 wo=normalize(vViewPosition);
        vec3 tangent=normalize(cross(normal,dir)+vec3(.000001,0.,.0));
        vec3 halfL=normalize(wo+normalize(vec3(-.364,.739,.381)));
        float pennant=pow(max(.0,1.-pow(abs(dot(tangent,halfL)),2.)),21.);
        float loft=(.154+.963*silk)*(.36+ply+1.173*staple+.19*hairsplit+.489*lift);
        vec3 yarnGlow=mix(vec3(.14,.093,.042),diffuseColor.rgb,.66);
        reflectedLight.indirectSpecular+=yarnGlow*(loft+.267*pennant)*(.94-.65*join);
        float dye=smoothstep(.03,.26,diffuseColor.r-1.9*diffuseColor.g);
        float white=pow(max(.0,dot(normal,normalize(vec3(-.434,.617,.656)))),6.);
        float bristle=pow(max(0.,.55*rim+.44*hairsplit+.417),7.);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.052+.183*dye)*(.52+silk+.684*white);
        reflectedLight.indirectSpecular+=vec3(1.,.76,.54)*(.022+.027*bristle)*white*(.6+.4*pennant);
        reflectedLight.indirectSpecular+=vec3(.081,.055,.029)*pow(max(.0,raw),4.)*(.439+1.77*silk+1.71*pennant)*visible;`)
  }
  mat.customProgramCacheKey=()=> 'cotton'
}

export class Yarn{
  constructor(plied=false){
    this.uv=plied?[]:null
    this.rand=seedRandom(75351)
    this.idx=[];this.P=[];this.N=[];this.tint=[]
    this.courses=[];this.radius=0
  }
  sew(n,at,width,ink,ends=.41,sides=4,pinched=false){
    const c=C(ink),old=V()
    const stride=this.uv?sides+1:sides
    this.courses.push(this.P.length/3,n,sides,stride)
    this.radius=Math.max(width,this.radius)
    let length=this.rand()*2
    if(this.uv)c.multiplyScalar(.83+.29*this.rand())
    course(n,at,(t,p,u,v,i)=>{
      const waviness=this.uv?.991+.012*cos(length*36.)+.009*sin(length*17.):1
      const grip=pinched?smooth((Math.min(t,1-t)-.027)/.074):1
      const r=width*waviness*(pinched?.548+.452*grip:ends+(1-ends)*Math.min(1,5*t,5*(1-t)))
      const begin=this.P.length/3
      if(this.uv&&i)length+=old.distanceTo(p)/(width*tau)
      old.copy(p)
      const shade=this.uv?(.948+.071*this.rand())*(.64+.36*Math.min(1,6*t,6*(1-t))):1
      for(let j=0;j<stride;j++){
        const a=tau*j/sides,x=cos(a),y=sin(a)
        const nx=u.x*x+v.x*y,ny=u.y*x+v.y*y,nz=u.z*x+v.z*y
        this.P.push(p.x+nx*r,p.y+ny*r,p.z+nz*r)
        this.N.push(nx,ny,nz)
        const dyed=shade*(.099+.901*grip)
        this.tint.push(c.r*dyed,c.g*dyed,c.b*dyed)
        if(this.uv)this.uv.push(j/sides,length)
        if(i&&j<sides){
          const k=begin+j,l=begin+(j+1)%stride
          this.idx.push(k-stride,l-stride,k,l-stride,l,k)
        }
      }
    })
  }
  cord(n,at,width,turns,near=false){
    const smoothEnd=t=>t-.0114*sin(tau*t)
    // Three tightly packed strands around a waxed core.
    const paths=[[],[],[]]
    n=Math.ceil(n*(near?3.26:1.59))
    width*=.798
    course(n,at,(t,p,u,v,i)=>{
      for(let j=0;j<3;j++){
        const slow=near?smoothEnd(t):t
        const a=tau*(turns*slow+j/3)
        const rad=width*(near?.528+.472*smooth((Math.min(t,1-t)-.027)/.074):1)
        paths[j].push([p.x+rad*(u.x*cos(a)+v.x*sin(a)),p.y+rad*(u.y*cos(a)+v.y*sin(a)),p.z+rad*(u.z*cos(a)+v.z*sin(a))])
      }
    })
    for(let i=0;i<3;i++){
      const path=paths[i]
      const strand=t=>{
        const a=Math.min(1,t)*n,k=Math.min(n-1,Math.floor(a)),f=a-k
        return path[k].map((p,d)=>p+(path[k+1][d]-p)*f)
      }
      this.sew(n,strand,width*.928,['#c79352','#e2b974','#d9a762'][i],near?.694:.45,near?26:9,near)
      if(!this.loose)this.loose=new Yarn()
      floss(this.loose,strand,width,near?47:13,['#ecbf80','#c09262','#f7d097','#81542c'],this.rand,.44,.217)
    }
  }
  attach(w,parent,roughness=.797,subject=1,range=Infinity){
    if(this.loose)this.loose.attach(w,parent,.82,subject,.42)
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness:.005})
    if(this.uv)threadFinish(mat,w.tex)
    const whole=this.idx.length
    // One upload. The travelling lens can cross a long run of wool
    // before an individual twist is visible. Join the very same strands
    // with a lighter index, preserving their ends, dyes and UV seams.
    if(whole>120000){
      for(let k=0;k<this.courses.length;k+=4){
        const start=this.courses[k],n=this.courses[k+1],sides=this.courses[k+2],stride=this.courses[k+3]
        const along=this.uv?(n>=8?2:1):(n>=15?3:n>=6?2:1)
        const around=sides>=7?2:1
        for(let i=0;i<n;i+=along){
          const a=start+stride*i,b=start+stride*Math.min(n,i+along)
          for(let j=0;j<sides;j+=around){
            const next=Math.min(sides,j+around)%stride
            this.idx.push(a+j,a+next,b+j,a+next,b+next,b+j)
          }
        }
      }
    }
    const travel=this.idx.length-whole,fineHeight=Math.max(.081,216*this.radius)
    const shape=fixedLayout(dataGeo(this.P,this.N,this.uv,this.tint,this.idx))
    shape.setDrawRange(0,whole)
    const o=mesh(parent,shape,mat)
    o.castShadow=false
    w.dynamic.push((s,v)=>{
      o.visible=v.fixed&&v.height<range&&v.zoom>2.77&&s.era>3&&(!s.rise||v.subject===subject)
      if(!o.visible||!travel)return
      if(!v.settled&&!v.compare&&!v.lighting&&v.height>fineHeight)shape.setDrawRange(whole,travel)
      else shape.setDrawRange(0,whole)
    })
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
  mend(w,parent,sample,Yarn,course)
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
  const y=new Yarn(true),lint=new Yarn(),r=seedRandom(200+side)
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
        const lift=.00074+.00029*r(),phase=r()*tau
        const turn=t=>start.map((x,k)=>x+(far[k]-x)*t+sin(t*PI)*
          (k===2?side*(lift+.000146*sin(phase+4.6*t)):.000176*cos(phase+3.94*t+k)))
        y.sew(8,turn,.00048+.000072*r(),color,.51,7)
        if(j%2===0)floss(lint,turn,.000539,2,[color,color,main?'#fbb357':'#83b7b3'],r)
      }
    }
  }
  for(let i=0;i<15;i++){
    const a=i*tau/15
    const turn=t=>polar(a+.41*t,.00074+.00516*t,.00448+.00192*sin(PI*t))
    y.sew(25,turn,.000741,i%3?'#d96b27':'#fcad53',.34,12)
    floss(lint,turn,.00079,15,['#ee8328','#aa541a','#edb757','#f3aa68'],r)
  }
  for(let k=0;k<2;k++)for(let ply=0;ply<2;ply++){
    const edge=t=>polar(t*tau,.00613+k*.00109+.00029*sin(t*tau*23+ply*PI),
      .00547+.000246*cos(50.27*t)+.000317*cos(t*tau*23+ply*PI))
    y.sew(288,edge,.000412,k?(ply?'#ffcf60':'#d9a042'):(ply?'#ae562a':'#783816'),1,8)
    floss(lint,edge,.000364,32,['#ffd781','#d06c2e','#c18549'],r)
  }
  // A single silk thread winds round a raised core. Sink both ends
  // of the wrap and the core into the backing between the anchor stitches.
  const knot=(along,across,h)=>[
    along*.89443+across*.44721,-.074-along*.44721+across*.89443,side*(.128+h)]
  const crown=t=>.00408+.00239*(1.-(2.*t-1.)**6)
  const core=t=>knot((t-.5)*.00455,.00006*sin(t*5.),crown(t))
  y.sew(46,core,.000521,'#da822b',.74,17)
  const wrap=t=>{
    const a=PI+tau*3*(t+.008*sin(2.*PI*t))
    const x=(t-.5)*.00253+.00007*sin(1.98*a)
    const taper=1.-.183*(2.*t-1.)**4
    const settle=.00134*(2.*t-1.)**8
    return knot(x,.000833*taper*sin(a)+.00009*sin(t*7.),crown(x/.00455+.5)+.000886*taper*cos(a)-settle)
  }
  y.sew(204,wrap,.000399,'#ffce71',.34,21)
  floss(lint,wrap,.000407,26,['#ffedae','#ec9838','#fccc66'],r,.61,.28)
  y.attach(w,arm,.69).castShadow=true
  lint.attach(w,arm,.86,1,.327)
}
