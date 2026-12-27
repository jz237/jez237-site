import * as T from 'three'
import {dataGeo,mesh,standard} from './forms.js'
import {seedRandom} from './world.js'
import liquid from './liquid.glsl'

// Capillary surfaces on the actual 4.6-power visor. The footprints follow
// its curvature, down to the thin, pinned contact line around each bead.
function beads(){
  const positions=[],index=[],uv=[],radius=[],normals=[]
  const {sin,cos,abs,sqrt,PI}=Math,random=seedRandom(4923)
  function drop(y,z,size,tall,spin,lean,n){
    const steps=n/4,start=positions.length/3
    for(let j=0;j<=steps;j++){
      const t=1.444*j/steps,r=sin(t)*1.008094,dr=cos(t)*1.008094
      for(let i=0;i<n;i++){
        const a=2*PI*i/n,cy=cos(a),cz=sin(a)
        const pin=.021*sin(3*a+spin)+.012*sin(5*a+spin*3)+.004*sin(11*a-1.2)
        const m=r*(1+r*r*pin)
        const py=y+cy*m*size*tall,pz=z+size*m*(cz*(1-.134*cy*m)+lean*cy)
        const f=((abs(py)/.19)**4.6+(abs(pz)/.345)**4.6)**(1/4.6)
        const cap=(cos(t)-.12645)*.837,h=size*cap*(1-.22*r*cy)
        // Parametric derivatives with respect to meridian and azimuth.
        // Divide the azimuthal tangent by r analytically. Even at the pole
        // all spokes have the same normal, with no fan of tiny reflections.
        const mt=dr*(1+3*r*r*pin),ma=r*r*(.063*cos(3*a+spin)+.06*cos(5*a+spin*3)+.044*cos(11*a-1.2))
        const yt=cy*mt,ya=cy*ma-cz*(1+r*r*pin)
        const zt=cz*mt*(1-.268*cy*m)+lean*yt
        const za=(cz*ma+cy*(1+r*r*pin))*(1-.134*cy*m)+(lean-.134*cz*m)*ya
        const ht=-.837*sin(t)*(1-.22*r*cy)-.22*cy*cap*dr,ha=.22*cz*cap
        const dx=tall*(yt*za-zt*ya),dy=zt*ha-ht*za,dz=tall*(ht*ya-yt*ha)
        const sy=Math.sign(py)*.6*(abs(py)/.19)**3.6*f**-2.6
        const sz=Math.sign(pz)*(.114/.345)*(abs(pz)/.345)**3.6*f**-2.6
        const length=sqrt(dx*dx+(dy+sy*dx)**2+(dz+sz*dx)**2)
        normals.push(dx/length,(dy+sy*dx)/length,(dz+sz*dx)/length)
        const x=.575-.057*f*f+h-.000013
        positions.push(x,py,pz);uv.push(cz*r,cy*r);radius.push(size)
        if(j===steps)continue
        const p=start+j*n+i,q=start+j*n+(i+1)%n
        index.push(p,p+n,q+n)
        if(j)index.push(p,q+n,q)
      }
    }
  }
  for(const side of [-1,1]){
    drop(.083,.224*side,.00728,1.19,.4,.086*side,208)
    drop(.078,.2127*side,.00227,1.083,1.91,.063*side,56)
    drop(.0867,.2375*side,.00167,1.135,.1,-.14*side,48)
    drop(.0939,.2286*side,.00093,1.16,1.87,.01,40)
    drop(.0696,.222*side,.00142,1.25,2.7,.118,40)
    for(let i=0;i<55;i++){
      const a=random()*6.283,d=.0094+random()*.0142
      const y=.083+cos(a)*d*1.17,z=.224+sin(a)*d
      if(Math.hypot(y-.078,z-.2127)<.00299||Math.hypot(y-.0867,z-.2375)<.00232)continue
      drop(y,z*side,.000068+.000543*random()**2,1+random()*.1,random()*7,0,20)
    }
  }
  const geo=dataGeo(positions,normals,uv,null,index)
  geo.setAttribute('radius',new T.Float32BufferAttribute(radius,1))
  return geo
}
// As a film dries, clusters of halite collect along the old waterline.
// Keep the cubic cleavage, with a shallow square depression in the larger
// faces. Local glass coordinates keep their feet on the visor at any angle.
function halite(parent){
  const pos=[],col=[],idx=[],rand=seedRandom(18177)
  const {PI,abs,sin,cos}=Math
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(const side of [-1,1])for(let k=0;k<39;k++){
    const a=rand()*2*PI,d=.00855+rand()**2*.00356+.00071*sin(3*a)
    const y=.083+.00042+d*1.144*sin(a),z=.224+d*cos(a)
    const count=1+17*rand()**3,base=rand()*1.57
    for(let i=0;i<count;i++){
      const h=.000008+.000054*rand()**4
      const py=y+(rand()-.5)*.00074,pz=side*(z+(rand()-.5)*.00092)
      const x=.575-.057*((abs(py)/.19)**4.6+(abs(pz)/.345)**4.6)**(2/4.6)
      const angle=base+rand()**2*1.46,u=cos(angle),v=sin(angle)
      const warp=.63+.432*rand(),tip=(rand()-.5)*.46,tint=.36+.64*rand(),height=.48+.65*rand()
      let j=pos.length/3
      for(const [r,b,brightness] of [[1,-.71,.051],[.94,height,.58],[.74,height+.129,.96],[.32+(k%4)*.061,height-.08,.394+.474*rand()]]){
        for(const [l,t] of corners){
          const dy=h*r*(l*u+warp*t*v),dz=h*r*(warp*t*u-l*v)
          pos.push(x+h*b+dy*tip-dz*side*.124,py+dy,pz+dz)
          const c=brightness*tint*(.71+.37*rand())
          col.push(.93*c,.974*c,c)
        }
      }
      for(let m=0;m<12;m++){
        const p=j+m,q=m%4===3?p-3:p+1
        idx.push(p,q,q+4,p,q+4,p+4)
      }
      idx.push(j+12,j+13,j+14,j+12,j+14,j+15)
    }
  }
  const mat=standard('#c7d6d7',.238,.096)
  mat.vertexColors=true;mat.flatShading=true
  const salt=mesh(parent,dataGeo(pos,null,null,col,idx),mat)
  salt.castShadow=salt.receiveShadow=false
}
export function seaSpray(w,shell,neck){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:true,
    uniforms:{bay:w.lookout.reflection,strength:w.lookout.strength,night:w.sea.params.night,
      lightfield:{value:w.tex.sound},film:{value:w.tex.saltline}},
    vertexShader:`
      attribute float radius;
      varying vec3 toEye,N,baseN,up,across;
      varying vec2 st,zone;
      varying float size;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        toEye=-eye.xyz;N=normalMatrix*normal;
        vec2 f=abs(position.yz)/vec2(.19,.345);
        float d=pow(dot(pow(f,vec2(4.6)),vec2(1.)),1./4.6);
        vec2 t=sign(position.yz)*pow(f,vec2(3.6))*pow(max(.001,d),-2.6)*vec2(.6,.33043);
        baseN=normalMatrix*normalize(vec3(1.,t));
        up=normalize(normalMatrix[1]);across=normalize(normalMatrix[2]);
        st=uv;zone=position.yz;size=radius;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:liquid
  })
  const group=mesh(shell,beads(),mat,0,neck,0)
  group.castShadow=group.receiveShadow=false
  halite(group)
  group.visible=false
  w.dynamic.push((s,v)=>{group.visible=!!v.fixed&&v.height<2.5})
}
