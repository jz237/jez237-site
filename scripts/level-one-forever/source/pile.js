import * as T from 'three'
import {C,V,mesh} from './forms.js'
import {seedRandom} from './world.js'

// A blade in millimetres, swept in the view direction around a curved
// centre line. Pack the roots instead of baking thousands of tiny tubes.
// Reuse the same roots for both the flying view and the inspection lens.
export class Pile{
  constructor(w,root,n){
    const g=new T.InstancedBufferGeometry(),p=[],index=[]
    const sections=w.detail.mobile?8:12
    for(let j=0;j<=sections;j++)p.push(-1,j/sections,0,1,j/sections,0)
    // Both paths include exactly the same roots, quarter points and tips.
    for(const step of [sections/4,1]){
      for(let j=0;j<sections;j+=step){
        const a=2*j,b=a+2*step
        index.push(a,a+1,b,a+1,b+1,b)
      }
    }
    g.setIndex(index);g.setDrawRange(0,24)
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    for(const [attr,num] of [['startRadius',4],['direction',3],['finish',3],['pigment',3]]){
      this[attr]=new Float32Array(n*num)
      g.setAttribute(attr,new T.InstancedBufferAttribute(this[attr],num))
    }
    g.instanceCount=0
    this.g=g
    this.tint=C('#ffffff')
    this.r=seedRandom(75393)
    g.boundingSphere=new T.Sphere(V(6.,0,0),18.)
    const night={value:0}
    const material=new T.ShaderMaterial({
      uniforms:{night},
      side:T.DoubleSide,
      vertexShader:`
        attribute vec4 startRadius;
        attribute vec3 direction,finish,pigment;
        varying vec3 tint;
        varying vec2 flank;
        uniform float night;
        void main(){
          float q=position.y;
          vec3 cur=startRadius.xyz+q*mix(direction,finish,q);
          vec3 d=mix(direction,finish,q*2.);
          vec4 mv=modelViewMatrix*vec4(cur,1.);
          vec3 tangent=normalize(mat3(modelViewMatrix)*d);
          vec3 ray=normalize(-mv.xyz);
          vec3 crossDir=normalize(cross(tangent,ray)+vec3(1.e-8,0.,0.));
          float taper=1.-.586*q*q-.387*pow(q,6.);
          mv.xyz+=crossDir*length(modelViewMatrix[0].xyz)*position.x*startRadius.w*taper;
          vec3 axis=normalize(mat3(modelMatrix)*d);
          vec3 L=normalize(vec3(11.,19.,-14.));
          vec3 H=normalize(normalize(cameraPosition-(modelMatrix*vec4(cur,1.)).xyz)+L);
          float cosTheta=dot(axis,H);
          float strand=pow(max(0.,1.-cosTheta*cosTheta),42.);
          float lit=smoothstep(-.45,.79,dot(L,normalize(mat3(modelMatrix)*direction)));
          float up=axis.y*.5+.5;
          vec3 sky=mix(vec3(.235,.163,.113),vec3(.67,.827,.99),up);
          vec3 sun=vec3(1.,.803,.587);
          flank=vec2(position.x,dot(L,(vec4(crossDir,0.)*viewMatrix).xyz));
          vec3 hair=pigment*(sky+.893*lit*sun)+(.004+(.032+.083*lit)*strand)*sun;
          tint=hair*mix(.31,1.19,pow(q,.65))*mix(vec3(1.),vec3(.34,.292,.241),night);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`varying vec3 tint;
        varying vec2 flank;
        void main(){
          // Model the roll across each shaft, including a sun-facing edge.
          // Fade it away where the individual hair is narrower than a pixel.
          float x=flank.x;
          float a=1.-smoothstep(.39,1.24,fwidth(x));
          float arch=sqrt(max(.0,1.-x*x));
          float gloss=arch*pow(max(0.,1.-abs(x-.64*flank.y)),6.);
          float shade=.47+.61*arch+.24*x*flank.y;
          gl_FragColor=vec4(mix(tint,tint*shade+sqrt(tint)*vec3(.27,.21,.18)*gloss,a),1.);
        }`
    })
    const bristles=mesh(root,g,material)
    bristles.name='Guard hairs';bristles.castShadow=bristles.receiveShadow=false
    w.dynamic.push((s,v)=>{
      night.value=s.night
      if(v.fixed&&v.height<.012)g.setDrawRange(24,6*sections)
      else g.setDrawRange(0,24)
    })
  }
  lay(x,y,z,dx,dy,dz,cx,cy,cz,radius,ink){
    const i=this.g.instanceCount++,a=i*3,b=i*4
    if(b>=this.startRadius.length)throw Error('Pile overflow')
    const tint=this.tint.set(ink).multiplyScalar(.7+this.r()*.56)
    this.startRadius[b]=x;this.startRadius[b+1]=y;this.startRadius[b+2]=z;this.startRadius[b+3]=radius
    this.direction[a]=dx;this.direction[a+1]=dy;this.direction[a+2]=dz
    this.finish[a]=dx+cx;this.finish[a+1]=dy+cy;this.finish[a+2]=dz+cz
    this.pigment[a]=tint.r;this.pigment[a+1]=tint.g;this.pigment[a+2]=tint.b
  }
}

// A single instanced draw for the small sockets in the head. The discs
// share the actual hair roots. Seat them on the local tangent plane of
// the ellipsoid so they also line up in a side view.
function sockets(w,root,fur,start){
  const end=fur.g.instanceCount
  const g=new T.InstancedBufferGeometry()
  const shape=new T.PlaneGeometry(2,2)
  g.setIndex(shape.index)
  g.setAttribute('position',shape.attributes.position)
  g.setAttribute('socket',new T.InstancedBufferAttribute(fur.startRadius.subarray(start*4,end*4),4))
  g.instanceCount=end-start
  g.boundingSphere=new T.Sphere(V(.12,0,0),2.6)
  const night={value:0}
  const mat=new T.ShaderMaterial({
    uniforms:{night},transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 socket;
      varying vec2 disk;
      varying vec3 lamp;
      void main(){
        vec3 origin=vec3(.12,0.,0.),rad=vec3(2.3,2.35,2.3);
        vec3 at=normalize((socket.xyz-origin)/rad);
        vec3 n=normalize(at/rad);
        vec3 u=normalize(cross(n,vec3(.001,1.,0.))),v=cross(n,u);
        vec3 L=(vec4(normalize(vec3(11.,19.,-14.)),0.)*modelMatrix).xyz;
        lamp=vec3(dot(u,L),dot(v,L),dot(n,L))*1000.;
        disk=position.xy;
        vec3 plane=origin+at*rad+n*.00021;
        plane+=(u*disk.x+v*disk.y)*socket.w*3.17;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(plane,1.);
      }`,
    fragmentShader:`
      varying vec2 disk;
      varying vec3 lamp;
      uniform float night;
      void main(){
        float r=length(disk);
        float rim=exp(-69.*(r-.456)*(r-.456));
        float a=(1.-smoothstep(.297,.994,r))*(.713+.14*rim);
        float glint=max(0.,.45-.334*lamp.z+dot(lamp.xy,disk));
        vec3 color=vec3(.002,.001,.001)+vec3(.057,.035,.018)*glint*rim*(1.-.68*night);
        gl_FragColor=vec4(color,a);
      }`
  })
  const collars=mesh(root,g,mat)
  collars.castShadow=collars.receiveShadow=false
  w.dynamic.push((s,v)=>{night.value=s.night;collars.visible=v.fixed&&v.height<.012})
}

export function nap(w,root){
  const count=w.detail.mobile?8650:21500
  const fur=new Pile(w,root,count+10900)
  const r=seedRandom(11702)
  const dark=['#211813','#2a2016','#533c26','#190f0d']
  const yellow=['#fbc02b','#e49a19','#ffdb6b','#ffbb29']
  const pale=['#d5c39a','#fceec8','#fffcdc','#fff6da']
  let first=-1
  for(let j=0;j<count;j++){
    const back=j<count*.513,head=j>count*.893
    if(head&&first<0)first=fur.g.instanceCount
    const h=2*r()-1,ang=r()*Math.PI*2,v=Math.sqrt(1-h*h)
    const u=Math.cos(ang)*v,k=Math.sin(ang)*v
    const x=back?10.67+h*4.72:head?.12+h*2.294:4.13+h*3.19
    if(head&&Math.abs(k)>.68&&x<.8&&x> -1.96&&u>-.44&&u<.71)continue
    const y=back?-.213:head?0:.391
    const edge=.39*(r()-.5)
    const light=back?x>12.56+edge+.29*u:!head&&x<4.36+.21*Math.cos(ang*2)+edge
    const band=back&&x>8.74+.34*k+edge&&x<11.41+.371*u+edge
    const palette=light&&back?pale:light||band?yellow:dark
    const tuft=.12*Math.sin(x*12+ang*11)+.097*Math.sin(3*x+ang*4)
    const L=(head?.17:back?.37:.61)+r()*(head?.19:.49)+.446*r()**7+tuft
    const rad=head?2.294:back?3.157:3.245
    const spread=back?.58:.74
    const wisp=Math.sin(ang*4+x*2)+.53*(r()-.48)
    const tint=palette[Math.floor(4*r())]
    const brush=head?.25:back?.81:.627
    fur.lay(x,y+u*(head?2.344:rad),k*rad,(h*spread+.27*(r()-.5))*L,
      L*(u+.16*(r()-.5)),L*(k+.22*(r()-.5)),
      L*(brush+.11*wisp+.391*(r()-.5)),L*(.063-.247*u+.21*wisp*k+.21*(r()-.5)),
      L*(-.251*k-.19*wisp*u+.19*(r()-.5)),(.009+.0137*r())*(head?.641:1)*(w.detail.mobile?1.54:1),tint)
  }
  // Short ruff around the compound eyes and mouth. Lay each hair flat
  // along the cuticle first, then turn its tip out towards the pollen.
  for(let i=0;i<(w.detail.mobile?1800:4480);i++){
    const a=2*r()*Math.PI,h=1.88*r()-.98,f=Math.sqrt(1-h*h)
    const u=f*Math.cos(a),k=f*Math.sin(a)
    const x=.12+h*2.294,y=u*2.344,z=k*2.294
    const eye=(x+.684)*(x+.684)/1.367+(y-.477)*(y-.477)/2.17
    if(eye<1.02&&Math.abs(k)>.54)continue
    const rim=1.-Math.min(1,Math.abs(eye-1.11))
    const light=r()<.053+.136*rim
    const L=.081+.23*r()**2+.11*rim
    const color=light?r()<.35?'#c49352':'#916b45':dark[Math.floor(4*r())]
    fur.lay(x,y,z,h*L*.62,u*L*.68,k*L*.7,
        L*(.93+.256*(r()-.5)),L*(.4*r()-.17*u+.41*h-.28),L*(-.43*k+.39*r()-.21),
        .004+.006*r(),color)
  }
  sockets(w,root,fur,first)
  return fur
}
