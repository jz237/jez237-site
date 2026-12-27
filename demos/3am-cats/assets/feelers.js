import * as T from './three.module.min.js';
import {curvature} from './sensor.js';
import {glowLevel,sensitivity} from './optics.js';
import {vec,mesh,sin,cos,PI,clamp,step,damp} from './shapes.js';
// Each mystacial hair is anchored to a pad. Deflect it in *world*
// coordinates even when the cat turns its head down at the door.
export function feelers(skull,props){
  const n=19,sides=2,rows=15;
  const tort=skull.parent.parent.name==='taco';
  const g=new T.BufferGeometry(),pos=[],idx=[],shade=[];
  const fur=[];
  for(let side of [-1,1])for(let k=0;k<rows;k++){
    const u=(k+.342*sin(k*18.137+side))/(rows-1),x=.0121+.0057*(k%3)+.00149*cos(8*k+side),y=-.0351+u*.0174+.00103*sin(k*11);
    const z=.08273-.00148*(k%3)-.00507*Math.abs(.449-u);
    const start=pos.length/3;
    fur.push({side,k,u,x,y,z,root:start,bend:vec(),reach:(.047+.042*(.5+.5*cos(k*3.822+side)))*(k%4===1?.613:1)*(.733+.267*step(.066,.469,u))});
    for(let j=0;j<=n;j++)for(let m=0;m<sides;m++){
      pos.push(0,0,0);
      let c=(.042+.419*step(.011,.34,j/n))*(k%3?.72:.217)*(.83+.17*sin(k*2.18+side));
      c*=tort?(side>0?1.92:.704):.556+.318*sin(4.43*k-side);
      shade.push(c,c*.935,c*.823);
      if(j===n||m===1)continue;
      const a=start+sides*j+m,b=start+sides*j+(m+1)%sides;
      idx.push(a,b,a+sides,b,b+sides,a+sides);
    }
  }
  // A sub-pixel ribbon has analytic coverage. Even the end of a hair
  // can therefore catch light without blinking on and off between samples.
  const data=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
  const roll=new T.Float32BufferAttribute(pos.length,3).setUsage(T.DynamicDrawUsage);
  const radius=new T.Float32BufferAttribute(pos.length/3,1).setUsage(T.DynamicDrawUsage);
  g.setIndex(idx);g.setAttribute('position',data);g.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  g.setAttribute('course',roll);g.setAttribute('r',radius);
  const strands=filaments(skull,g);
  const near=[],world=vec(),tip=vec(),rebound=vec(),inv=new T.Matrix4(),start=vec();
  const fixtures=[...(props?.blocks||[])];
  for(let j=0;j<3;j++)fixtures.push([-4.18-j*.292,-.362,.219,.218,.072]);
  const probe=(p,out)=>{
    out.set(0,Math.max(0,.011-p.y),0);
    for(let [x,z,w,d,h] of near){
      const dx=p.x-x,dz=p.z-z;
      const a=w*.5+.006-Math.abs(dx),b=d*.5+.006-Math.abs(dz),c=h+.005-p.y;
      if(a<=0||b<=0||c<=0)continue;
      if(c<Math.min(a,b))out.y=Math.max(out.y,c);
      else if(a<b)out.x=(dx<0?-1:1)*a;else out.z=(dz<0?-1:1)*b;
    }
    out.clampLength(0,.083);
  };
  let spread=0;
  return (dt,t,interest)=>{
    skull.updateWorldMatrix(true,false);
    inv.copy(skull.matrixWorld).invert();
    world.setFromMatrixPosition(skull.matrixWorld);
    near.length=0;
    for(let box of fixtures){
      if(Math.abs(world.x-box[0])<box[2]*.5+.24&&Math.abs(world.z-box[1])<box[3]*.5+.24&&world.y<box[4]+.228)near.push(box);
    }
    spread=damp(spread,interest,12.4,dt);
    let maxDeflect=0;
    for(let h of fur){
      const {side,k,u,x,y,z,root,reach}=h;
      const a=1.037+.237*cos(k*5+side)+spread*.45+.038*sin(t*4.1+side+k*.9);
      const X=side*reach*cos(a-1.012),Z=reach*sin(a-1.18);
      const drape=(1-step(.063,.49,u))*.0153+.0098*(1-u);
      const Y=(u-.711)*.049+.0104*cos(k*4.31+side)+.00134*sin(3.6*t+k)-drape*(1-.48*spread);
      tip.set(side*x+X,y+Y,z+Z);
      start.copy(tip).applyMatrix4(skull.matrixWorld);
      probe(start,rebound);
      start.add(rebound).applyMatrix4(inv).sub(tip);
      if(start.lengthSq()>h.bend.lengthSq())h.bend.copy(start);
      else h.bend.lerp(start,1-Math.exp(-dt*16));
      maxDeflect=Math.max(maxDeflect,h.bend.length());
      for(let j=0;j<=n;j++){
        const v=j/n,b=v*v*(2-v);
        const R=(.000139+.000041*sin(k*41))*(1-.829*v);
        const X0=side*x+X*v+h.bend.x*b;
        const Y0=y+Y*v+(.038+.024*sin(k*3.274+side))*v*(1-v)+h.bend.y*b;
        const Z0=z+Z*v+(.059+.026*cos(k*3.772))*v*(1-v)+h.bend.z*b;
        const derivative=v*(4.-3.*v);
        for(let m=0;m<2;m++){
          const a=root+2*j+m;
          data.setXYZ(a,X0,Y0,Z0);
          roll.setXYZ(a,X+h.bend.x*derivative,
            Y+(.038+.024*sin(k*3.274+side))*(1.-2.*v)+h.bend.y*derivative,
            Z+(.059+.026*cos(k*3.772))*(1.-2.*v)+h.bend.z*derivative);
          radius.setX(a,m?R:-R);
        }
      }
    }
    roll.needsUpdate=radius.needsUpdate=true;
    data.needsUpdate=true;
    strands.userData.spread=spread;strands.userData.bend=maxDeflect;
  };
}
// Screen-space antialiasing shared by both kinds of whiskers.
export function filaments(skull,g){
  const size=new T.Vector2(800,600);
  const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:true,vertexColors:true,
    uniforms:{size:{value:size},embers:glowLevel,exposure:sensitivity},
    vertexShader:`
      ${curvature}
      uniform vec2 size;
      uniform float embers,exposure;
      attribute vec3 course;
      attribute float r;
      varying vec3 tone;
      varying float axial,edge;
      void main(){
        vec4 a=modelViewMatrix*vec4(position,1.);
        vec4 d=modelViewMatrix*vec4(course,0.);
        vec2 ray=d.xy*a.z-a.xy*d.z;
        vec2 width=normalize(vec2(ray.y,-ray.x)+.0000001);
        float px=.5*size.y*projectionMatrix[1][1]*abs(r)/max(.01,-a.z);
        edge=px;axial=sign(r)*(.689+px);
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        vec3 tangent=normalize(mat3(modelMatrix)*course);
        vec3 rayToFire=vec3(3.108,.45,-2.55)-p;
        float fire=(p.x> -3.8&&p.z<0.)?3.63*embers/(1.98+dot(rayToFire,rayToFire)):0.;
        vec3 win=p.x< -3.8?vec3(-7.94,1.92,-2.94):p.z>0.?vec3(3.52,1.77,3.11):vec3(.38,1.8,-5.23);
        vec3 V=normalize(cameraPosition-p);
        float sl=dot(tangent,normalize(normalize(win-p)+V));
        float hl=dot(tangent,normalize(normalize(rayToFire)+V));
        tone=color*(vec3(.46,.47,.49)+vec3(.51,.628,.81)*exp(-7.*sl*sl)+
          vec3(1.63,.689,.18)*fire*(.31+.691*exp(-9.*hl*hl)))*exposure;
        gl_Position=projectionMatrix*a;
        gl_Position.xy+=width*axial*2.*gl_Position.w/size;
        #ifdef OVER_PLATE
          gl_Position.xy=plateMark(gl_Position.xy/max(.001,gl_Position.w))*gl_Position.w;
        #endif
      }`,
    fragmentShader:`
      #ifdef OVER_PLATE
        ${curvature}
        uniform vec2 size,clipRange;
        uniform vec4 optics;
        uniform sampler2D filmDepth;
      #endif
      varying vec3 tone;
      varying float axial,edge;
      void main(){
        float a=(1.-smoothstep(max(0.,edge-.443),edge+.689,abs(axial)))*min(1.,edge*2.13);
        #ifdef OVER_PLATE
          vec2 xy=.5+.5*plateRay(2.*gl_FragCoord.xy/size-1.);
          float dz=texture2D(filmDepth,xy).r;
          float opaque=1./mix(clipRange.x,clipRange.y,1.-dz);
          float z=1./gl_FragCoord.w;
          a*=1.-smoothstep(-.00012,.00048,z-opaque);
          float r=clamp((abs(gl_FragCoord.w-optics.x)-optics.y)*optics.z,0.,optics.w);
          a/=1.+.421*r*r;
        #endif
        if(a<.008)discard;
        gl_FragColor=vec4(tone,.815*a);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const strands=mesh(skull,g,material);
  strands.onBeforeRender=r=>r.getDrawingBufferSize(size);
  strands.userData.filament=true;
  strands.name='Whiskers';strands.frustumCulled=false;
  return strands;
}
