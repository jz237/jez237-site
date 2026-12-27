import * as T from 'three'
import {smooth,lerp,SEA} from './world.js'
const {cos,sin,sqrt,abs,PI}=Math

// +X points down the bill, +Z is the right wing. All birds share the
// same indexed skin. The wrist splits the wing in two, with the long
// primaries overlapping the outer edge of the shorter secondaries.
export function gull(){
  const geo=new T.InstancedBufferGeometry()
  const xyz=[],tint=[],wing=[],tri=[],marking=[]
  const point=(x,y,z,ink,arm=0,r=x,h=y,kind=0)=>{
    xyz.push(x,y,z)
    tint.push(ink.r,ink.g,ink.b)
    wing.push(arm)
    marking.push(r,h,kind)
  }
  const face=(p,q,r,s,side=1)=>{
    if(side>0)tri.push(p,q,r,r,q,s)
    else tri.push(p,r,q,r,s,q)
  }
  const color=hex=>new T.Color(hex)
  const white=color('#efeadf'),pale=color('#c1c7c9'),back=color('#798896'),shadow=color('#424e5a')
  const ink=color('#181e28'),gold=color('#eba337'),red=color('#a83e21')
  const loft=(rings,n,z=0)=>{
    const start=wing.length
    for(let j=0;j<rings.length;j++){
      const [x,y,h,w,dorsal,ventral=dorsal]=rings[j]
      for(let i=0;i<n;i++){
        const a=i*2*PI/n
        point(x,y+h*cos(a),z+w*sin(a),cos(a)>.22?dorsal:ventral)
        const p=start+n*j+i,q=start+n*j+(i+1)%n
        if(j)face(p-n,q-n,p,q)
      }
    }
  }
  // The shoulder runs into the nape. The underside of the bill has an
  // orange gonys spot, with a short downturned tip projecting past it.
  loft([[-.325,.032,.009,.021,back],[-.208,.014,.051,.066,back,pale],
    [-.071,-.006,.084,.087,back,white],[.044,-.007,.093,.087,back,white],
    [.118,.002,.077,.069,pale,white],[.176,.028,.059,.057,white],
    [.191,.045,.063,.06,white],[.207,.051,.067,.065,white],
    [.225,.054,.069,.066,white],[.241,.055,.068,.064,white],
    [.258,.055,.063,.059,white],[.272,.054,.056,.054,white],
    [.281,.053,.047,.046,white],[.291,.051,.034,.032,white],
    [.298,.048,.021,.018,white],[.301,.048,.001,.001,white]],16)
  loft([[.267,.039,.019,.031,gold],[.307,.04,.018,.021,gold],
    [.349,.04,.015,.015,gold],[.369,.036,.017,.013,gold,red],
    [.386,.032,.009,.009,gold],[.392,.024,.001,.001,gold]],8)
  for(const d of [-1,1]){
    loft([[.234,.069,.002,.002,ink],[.237,.069,.007,.007,ink],
      [.243,.069,.011,.01,ink],[.248,.069,.011,.01,ink],
      [.254,.069,.007,.007,ink],[.257,.069,.002,.002,ink]],10,d*.059)
    // Tail vanes fan out behind the tapered body.
    for(let j=0;j<6;j++){
      for(let k=0;k<3;k++){
        const i=wing.length,q=(j+k*.56)/6
        point(-.201,.019+.015*q,d*.043*q,back)
        point(-.39-.021*cos(q*2.4)-.006*(k%2),.045+.012*q*q+.003*(k%2),d*.111*q,pale)
        if(k)face(i-2,i-1,i,i+1,d)
      }
    }
    let prev
    const stations=[
      // span, height, leading edge, chord
      [.016,.024,.118,.288],[.101,.035,.108,.3],[.209,.05,.072,.272],
      [.294,.057,.077,.245],[.382,.058,.106,.239],[.462,.055,.128,.228],
      [.522,.049,.131,.22],[.606,.033,.108,.199],[.701,.012,.068,.143],
      [.782,-.008,.015,.082],[.829,-.018,-.018,.04]]
    for(const [z,y,x,l] of stations){
      const i=wing.length
      const mark=z>.77?ink:z>.68?shadow:back
      for(let k=0;k<6;k++){
        const r=[.016,0,.061,.299,.748,1][k]
        const col=k<2?(z>.73?ink:pale):k===5&&z<.511?pale:mark
        const h=k===0?-.014:k===1?-.002:.021*sin((r**.69)*PI)-.01*r
        point(x-l*r,y+h*l/.27,d*z,col,1,r,z,1)
        if(prev!==undefined&&k)face(prev+k-1,prev+k,i+k-1,i+k,d)
      }
      prev=i
    }
    // Shorter secondaries overlap at the elbow. Each shaft reaches the
    // coverts, with the individual trailing edges raised into the light.
    for(let j=0;j<12;j++){
      const f=j/12
      for(let k=0;k<3;k++){
        const i=wing.length,r=f+k*.053,z=.069+.451*r
        const edge=-.17-.024*sin(PI*r)+.079*r*r
        const y=.03+.016*sin(PI*r)
        for(const a of [0,.55,1]){
          const h=-.018*a*a+.003*(k%2)
          point(edge+.134-.179*a-.009*a*(k%2),y+h,d*(z+.035*a),
             a<1?back:k%2?white:pale,1,k*.5,a,2)
        }
        if(k)for(let m=0;m<2;m++)face(i-3+m,i-2+m,i+m,i+1+m,d)
      }
    }
    // The inner flights emerge from beneath the coverts. The longest
    // ones narrow to a tip just beyond the black subterminal band.
    for(let j=0;j<9;j++){
      const r=j/8,tip=.615+.415*r-.087*r**9,lead=-.156+.083*r
      for(let k=0;k<3;k++){
        let p
        const t=(k-1)*.6
        for(const a of [0,.40,.674,.846,.937,1]){
          const w=(1.-.86*a**7)*t
          const x=lerp(.122-.216*(1-r),lead,a)+w*(.061-.019*r)+.022*sin(PI*a)*r
          const z=lerp(.458+.044*r,tip,a)-w*.024-.012*(1-k%2)*a
          const y=.055-.025*(1-r)-.026*a-.069*a*r+.003*(k%2)-j*.00062
          const i=wing.length,c=a<.33?back:j<2?a===1?white:back:a===1||j>6&&a===.846&&k===1?white:ink
          point(x,y,d*z,c,1,k*.5,a,3)
          if(k&&p!==undefined)face(p-6,p,i-6,i,-d)
          p=i
        }
      }
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.setAttribute('feather',new T.Float32BufferAttribute(wing,1))
  geo.setAttribute('plume',new T.Float32BufferAttribute(marking,3))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  return geo
}

const featherMotion=`
  attribute float feather;
  attribute vec3 plume;
  varying vec3 vane,contour;
  attribute vec4 resting,track,arc,stroke;
  mat3 wings(out vec3 positionOnWing){
    vane=plume;contour=position;
    float dir=sign(position.z);
    float u=abs(position.z);
    float a=min(u,.51),b=max(0.,u-.51);
    float base=position.y-.032;
    vec2 turn=mix(arc.zw,stroke.xy,smoothstep(.435,.57,u));
    vec2 guide=a*arc.zw+b*stroke.xy;
    vec3 shape=vec3(position.x-stroke.z*b*b,
        .032+guide.y+base*turn.x,dir*(guide.x-base*turn.y));
    // Blend the bases into the body and bank around its long axis.
    positionOnWing=mix(position,shape,feather);
    float c=mix(1.,turn.x,feather),s=dir*turn.y*feather;
    mat3 flex=mat3(1.,0.,0., 0.,c,-s, 0.,s,c);
    mat3 roll=mat3(1.,0.,0., 0.,arc.x,-arc.y, 0.,arc.y,arc.x);
    vec3 fwd=vec3(track.x*track.z,track.w,track.y*track.z);
    vec3 side=vec3(-track.y,0.,track.x);
    mat3 fly=mat3(fwd,cross(side,fwd),side);
    positionOnWing=resting.xyz+resting.w*(fly*roll*positionOnWing);
    return fly*roll*flex;
  }
`

const plumage=`
  #include <color_fragment>
  vec3 p=vec3(contour.xy,abs(contour.z));
  float across=vane.x,along=vane.y;
  float fine=1.-smoothstep(.001,.009,length(fwidth(contour)));
  float edge=0.;
  if(vane.z>1.5){
    // Lines of barbs change direction on either side of the rachis.
    float mid=abs(across-.5-.067*sin(3.14*along));
    float pen=1.-smoothstep(.009,.049,mid);
    float vaneEdge=smoothstep(.34,.61,mid);
    float stria=sin(along*219.-mid*30.);
    diffuseColor.rgb*=1.+fine*(stria*.046+.21*pen-.42*vaneEdge);
    diffuseColor.rgb+=fine*vec3(.035,.029,.012)*pen;
    edge=smoothstep(.71,1.,along);
  }else if(vane.z>.5){
    // Overlapping tiers of coverts follow the bend at the wrist.
    vec2 coord=vec2(p.z*43.-across*.68,across*4.3);
    float j=floor(coord.y);
    float arc=fract(coord.x+.363*j)-.5;
    float band=fract(coord.y)-.91+arc*arc;
    float scallop=1.-smoothstep(.01,.094,abs(band));
    float lines=sin(p.z*2316.+p.x*806.);
    float tier=smoothstep(.22,.85,across);
    diffuseColor.rgb*=1.+fine*(.031*lines-.086*tier+.116*scallop-.053*abs(arc));
  }else{
    // Skimming light on the face, the dark pupil and the catchlight.
    vec2 axis=vec2(p.x,p.y+.35*(p.x-.03)*(p.x-.03)+p.z*.247);
    float w=sin(dot(axis,vec2(172.,746.))+sin(axis.x*183.)*1.32);
    float down=sin(axis.x*268.+axis.y*1149.+w);
    diffuseColor.rgb*=1.+fine*(.029*down+.026*w);
    float eye=length((p.xy-vec2(.245,.069))*vec2(1.06,1.));
    if(eye<.012&&p.z>.062){
      diffuseColor.rgb=mix(vec3(.007,.009,.012),vec3(.47,.285,.084),smoothstep(.006,.009,eye));
      float k=length(p.xy-vec2(.248,.072));
      totalEmissiveRadiance+=vec3(1.7)*(1.-smoothstep(.0005,.0024,k));
    }
    if(p.x>.297){
      float jaw=abs(p.y-.037+.08*(p.x-.312));
      diffuseColor.rgb*=.35+.65*smoothstep(.0004,.0026,jaw);
    }
  }
`

// One instance per bird. Derive attitude from the tangent and normal
// acceleration of the actual ellipse, including the tighter turns at
// either end. Only the four pose vectors need to cross to the GPU.
export class Gulls{
  constructor(scene,count){
    this.clip=new T.Frustum()
    this.ball=new T.Sphere()
    this.matrix=new T.Matrix4()
    const g=this.geometry=gull()
    const attribute=name=>{
      const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
      g.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
      return a
    }
    this.origin=attribute('resting');this.course=attribute('track')
    this.bank=attribute('arc');this.tip=attribute('stroke')
    g.instanceCount=0
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    mat.onBeforeCompile=s=>{
      s.fragmentShader='varying vec3 vane,contour;\n'+s.fragmentShader
        .replace('#include <color_fragment>',plumage)
        .replace('#include <opaque_fragment>',`
          outgoingLight+=vec3(.036,.029,.019)*edge*diffuseColor.rgb;
          #include <opaque_fragment>`)
      s.vertexShader=featherMotion+s.vertexShader
        .replace('#include <beginnormal_vertex>',`
          vec3 inFlight;
          mat3 pose=wings(inFlight);
          vec3 objectNormal=pose*normal;`)
        .replace('#include <begin_vertex>','vec3 transformed=inFlight;')
    }
    this.buffers=[this.origin,this.course,this.bank,this.tip]
    this.mesh=new T.Mesh(g,mat)
    this.mesh.frustumCulled=false
    scene.add(this.mesh)
  }
  place(birds,t,camera,v,cube){
    let n=0
    const {clip,ball,matrix}=this
    const sea=v.y-SEA<v.height*.8+2
    if(!cube){
      camera.updateMatrixWorld()
      clip.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    const {x,z}=camera.position
    const reach=Math.min(191,Math.max(116,Math.abs(z)+51))
    for(const q of birds){
      const r=q.excursion
      if(abs(q.x-x)>reach+r)continue
      const u=q.phase+t*q.v,a=cos(u),b=sin(u),dx=a,dz=-.36*b
      const px=q.x+r*b
      if(abs(px-x)>reach)continue
      const py=q.y+1.7*q.size*sin(.91*u),pz=q.z+r*.36*a
      // The reflection uses a mirrored camera. Reflect the bound in the
      // sea instead, so a bird above the screen can still reach the water.
      // Keep the whole neighbourhood when exposing the six sides of glass.
      if(!cube){
        ball.center.set(px,py,pz)
        ball.radius=1.24*q.size+.058
        if(!clip.intersectsSphere(ball)){
          if(!sea)continue
          ball.center.y=2*SEA-py
          if(!clip.intersectsSphere(ball))continue
        }
      }
      const speed=sqrt(dx*dx+dz*dz)
      const pitch=.049+Math.atan(.91*1.7*q.size*cos(.91*u)/(r*speed))*.74
      const roll=Math.atan(.36*r*q.v*q.v/(9.81*speed))+.039*sin(u*3)
      // A gliding gull bends at the elbow. On the upstroke, the wrist
      // follows the shoulder with a delay and sweeps the tips aft.
      const cycle=t*(14.7+q.v*8.3-3.7*q.size)+q.phase*17.7+.49*sin(2*u)
      const flap=smooth(.54+.86*sin(u*1.71+.14*q.phase)+.31*sin(2.8*u))
      const heave=flap*cos(cycle)
      const humerus=.112+.029*sin(u*4.12)+flap*(.101+.647*sin(cycle))
      const hand=-.091+.042*sin(2.17*u)+flap*(.191+.777*sin(cycle-.701))-.10*heave
      this.origin.setXYZW(n,px,py-.018*q.size*heave,pz,q.size)
      this.course.setXYZW(n,dx/speed,dz/speed,cos(pitch),sin(pitch))
      this.bank.setXYZW(n,cos(roll),sin(roll),cos(humerus),sin(humerus))
      this.tip.setXYZW(n,cos(hand),sin(hand),.021+.36*Math.max(0,heave),0)
      n++
    }
    this.mesh.visible=n>0
    this.geometry.instanceCount=n
    if(n)for(const a of this.buffers){
      a.clearUpdateRanges()
      a.addUpdateRange(0,n*4)
      a.needsUpdate=true
    }
  }
}
