import * as T from 'three'
import {dataGeo,mesh} from './forms.js'
import {seedRandom} from './world.js'
import liquid from './liquid.glsl'

// Capillary surfaces on the actual 4.6-power visor. The footprints follow
// its curvature, down to the thin, pinned contact line around each bead.
function beads(){
  const positions=[],index=[],uv=[],radius=[]
  const {sin,cos,abs,sqrt,PI}=Math,random=seedRandom(4923)
  function drop(y,z,size,tall,spin,lean,n){
    const steps=n/4,start=positions.length/3
    for(let j=0;j<=steps;j++){
      const u=j/steps,r=sin(1.444*u)*1.008094
      for(let i=0;i<n;i++){
        const a=2*PI*i/n,cy=cos(a),cz=sin(a)
        const m=r*(1+r*r*(.021*sin(3*a+spin)+.012*sin(5*a+spin*3)+.004*sin(11*a-1.2)))
        const py=y+cy*m*size*tall,pz=z+size*m*(cz*(1-.134*cy*m)+lean*cy)
        const f=((abs(py)/.19)**4.6+(abs(pz)/.345)**4.6)**(1/4.6)
        const h=size*(cos(u*1.444)-.12645)*.837*(1-.22*r*cy)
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
    drop(.083,.224*side,.00728,1.19,.4,.086*side,128)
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
  const geo=dataGeo(positions,null,uv,null,index)
  geo.setAttribute('radius',new T.Float32BufferAttribute(radius,1))
  return geo
}
export function seaSpray(w,shell,neck){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:true,
    uniforms:{bay:w.lookout.reflection,strength:w.lookout.strength,night:w.sea.params.night,
      lightfield:{value:w.tex.sound},film:{value:w.tex.saltline}},
    vertexShader:`
      attribute float radius;
      varying vec3 toEye,N,baseN;
      varying vec2 st,zone;
      varying float size;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        toEye=-eye.xyz;N=normalMatrix*normal;
        vec2 f=abs(position.yz)/vec2(.19,.345);
        float d=pow(dot(pow(f,vec2(4.6)),vec2(1.)),1./4.6);
        vec2 t=sign(position.yz)*pow(f,vec2(3.6))*pow(max(.001,d),-2.6)*vec2(.6,.33043);
        baseN=normalMatrix*normalize(vec3(1.,t));
        st=uv;zone=position.yz;size=radius;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:liquid
  })
  const group=mesh(shell,beads(),mat,0,neck,0)
  group.castShadow=group.receiveShadow=false
  group.visible=false
  w.dynamic.push((s,v)=>{group.visible=!!v.fixed&&v.height<2.5})
}
