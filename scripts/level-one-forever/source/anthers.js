import * as T from 'three'
import {group} from './forms.js'
import {seedRandom} from './world.js'

// Intersect each pollen ellipsoid in the grain's own frame. All the
// grains turn with the flower or the moving face. Two triangles bound
// the whole solid. Write its true depth among the hairs and anthers.
function coat(night){
  return new T.ShaderMaterial({
    uniforms:{night},
    vertexShader:`
      varying vec3 start,dir,dye;
      varying mat3 unitFrame;
      varying vec4 zClip;
      void main(){
        mat4 pose=modelViewMatrix*instanceMatrix;
        vec3 centre=pose[3].xyz;
        mat3 axes=mat3(pose);
        vec3 lens=vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
        float r=sqrt(max(lens.x,max(lens.y,lens.z)));
        vec3 normal=normalize(-centre);
        vec3 side=normalize(cross(vec3(0.,1.,0.),normal));
        vec3 offset=(position.x*side+position.y*cross(normal,side))*r;
        vec3 eye=centre+offset,towards=normalize(-eye);
        unitFrame=transpose(mat3(axes[0]/lens.x,axes[1]/lens.y,axes[2]/lens.z));
        start=unitFrame*offset;
        dir=unitFrame*towards;
        dye=instanceColor;
        gl_Position=projectionMatrix*vec4(eye,1.);
        zClip=vec4(gl_Position.zw,projectionMatrix[2].zw*towards.z/length(dir));
      }`,
    fragmentShader:`
      uniform float night;
      varying vec3 start,dir,dye;
      varying mat3 unitFrame;
      varying vec4 zClip;
      void main(){
        vec3 ray=normalize(dir);
        float centre=-dot(ray,start);
        vec3 p=start+centre*ray;
        float h=1.-dot(p,p);
        if(h<.0)discard;
        float t=centre+sqrt(h);
        vec2 clip=zClip.xy+zClip.zw*t;
        gl_FragDepth=.5+.5*clip.x/clip.y;
        p=start+t*ray;
        // Three soft furrows meet near the poles. Smaller beads on
        // the outer wall interrupt the glint from the sun.
        float axis=1.-p.y*p.y;
        float seam=pow(max(.0,.5+.5*cos(3.*atan(p.z,p.x))),12.)*min(1.,axis*3.);
        vec3 grain=sin(23.*p+1.36*cos(12.*p.zxy));
        float knob=grain.x*grain.y*grain.z;
        vec3 n=normalize(transpose(unitFrame)*(p+.186*grain.yzx));
        vec3 world=normalize((vec4(n,0.)*viewMatrix).xyz);
        vec3 key=normalize(vec3(11.,19.,-14.));
        vec3 gold=vec3(1.,.76,.49);
        float incidence=dot(world,key);
        float sun=max(.0,(incidence+.32)/1.32);
        float gleam=pow(max(.0,dot(n,normalize(mat3(viewMatrix)*key+vec3(.0,.0,1.)))),12.);
        vec3 sky=mix(vec3(.143,.19,.246),vec3(.253,.366,.511),world.y*.5+.5);
        vec3 salt=dye*(.983+.23*knob-.384*seam);
        vec3 glow=gold*(.158*gleam+.021)*(1.-seam);
        vec3 color=salt*(sky+gold*(1.14*sun+.249))+.033*salt+glow;
        gl_FragColor=vec4(color*mix(vec3(1.),vec3(.36,.382,.52),night),1.);
      }`
  })
}

// The grains on the flower and the grains sticking to the visitor share a
// shell. Keep their positions relative to the stem and the face separately.
export function grains(w,parent,flower,head){
  if(!flower.anthers)return
  const r=seedRandom(35711)
  const stem=group(parent,...flower)
  stem.scale.setScalar(.001)
  const night={value:0}
  const mat=coat(night),g=new T.PlaneGeometry(2.04,2.04)
  const pose=new T.Object3D(),v=new T.Vector3(),hue=new T.Color()
  function spray(at,n){
    const dust=new T.InstancedMesh(g,mat,n)
    dust.count=0
    at.add(dust)
    const colors=['#f2b22a','#ffce45','#d18d0b','#ffda52','#e29120','#ffcc17','#f6b801','#ffd65e']
    return (x,y,z,d)=>{
      pose.position.set(x,y,z)
      pose.rotation.set(r()*3,r()*3,r()*3)
      pose.scale.set(d,d*(.661+.274*r()),d*(.83+.41*r()))
      pose.updateMatrix()
      dust.setMatrixAt(dust.count,pose.matrix)
      hue.set(colors[Math.floor(8*r())]).multiplyScalar(.74+.61*r())
      dust.setColorAt(dust.count++,hue)
    }
  }
  const count=w.detail.mobile?83:166
  const set=spray(stem,count*flower.anthers.length)
  const spin=new T.Euler()
  for(const {tip,angle,w,lean,tilt} of flower.anthers){
    const a=tip.map((x,i)=>(x-flower[i])*1000)
    spin.set(lean,tilt,angle)
    for(let j=0;j<count;j++){
      const q=(r()*2.-1.)*.993
      const arch=Math.sqrt(Math.max(0,1.-q*q))
      const side=r()<.5?1:-1
      const theta=(r()**2)*3.88-.97
      const bulb=.371+.05*r()
      v.set(side*(.215+Math.sin(theta)*arch*.277),q*.618,.097+Math.cos(theta)*arch*bulb)
      v.multiplyScalar(1000*w).applyEuler(spin)
      set(a[0]+v.x,a[1]+v.y,a[2]+v.z,.018+.036*r()**1.78)
    }
  }
  const fleck=spray(head,300)
  for(let i=0;i<70;i++){
    const a=6.283*r(),z=r()*.86
    const f=Math.sqrt(1-z*z)
    const x=.12+2.367*Math.cos(a)*f,y=2.45*Math.sin(a)*f
    if(x>1.27||y>1.4||((x+.69)**2/1.4+(y-.48)**2/2.41<1.11&&z>.49))continue
    const n=1+Math.floor(3.91*r())
    for(let j=0;j<n;j++)fleck(x+.138*(r()-.5),y+.114*(r()-.5),2.369*z+.051*r(),.014+.032*r())
  }
  w.dynamic.push(s=>{night.value=s.night;stem.visible=head.visible})
}
