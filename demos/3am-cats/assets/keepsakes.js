import * as T from './three.module.min.js';
import {reflectionFields,polishGLSL} from './polish.js';
import {gust as squall} from './squall.js';
import {model,mesh,gradient,cos,sin,PI,group,shadow} from './shapes.js';

export function winter(scene){
  // Snow occupies space between the sashes and the painted skyline.
  const sash=[[.38,1.791,-5.6,0],[3.8,1.875,3.11,-PI/2],[-8.2,1.96,-2.99,PI/2]];
  const flakes=sash.map(([x,y,z,a])=>{
    const n=957,panes=new T.BufferGeometry();
    const p=new Float32Array(n*3);
    panes.setAttribute('position',new T.BufferAttribute(p,3));
    panes.boundingSphere=new T.Sphere(new T.Vector3(0,0,-3.44),8.54);
    const dust=new T.Points(panes,new T.PointsMaterial({map:gradient(),size:.022,
      transparent:true,color:'#c4ecfd',opacity:.74,depthWrite:false,blending:T.AdditiveBlending}));
    dust.position.set(x,y,z);dust.rotation.y=a;scene.add(dust);
    dust.name='Snowfall '+x;
    for(let i=0;i<n;i++)p[i*3+2]=-.096-(i<356?1.446:7.84)*((i*.324847)%1);
    return t=>{
      const u=.14*sin(t*.639+z)+.296*squall(t);
      for(let i=0;i<n;i++){
        const d=-p[i*3+2],w=4.571+1.39*d,h=4.22+.877*d;
        const y=h*.665-((i*.6827+(t+.493*sin(.397*t))*(.297+.047*(i%7))/h)%1)*h;
        const gust=.312*sin(.73*t+.931*d+.584*y)+.071*cos(1.731*d-2.713*t+i);
        p[i*3]=((i*.893621+t*(.073+.014*(i%3))/w)%1-.5)*w+.071*sin(i*131.+t*.931)+u+gust;
        p[i*3+1]=y+.036*sin(1.931*t+16.64*i+d);
      }
      panes.attributes.position.needsUpdate=true;
    };
  });
  return t=>{for(let f of flakes)f(t)};
}
function enamel(scene){
  const a=document.createElement('canvas');a.width=512;a.height=384;
  const c=a.getContext('2d');
  c.textAlign='center';c.textBaseline='middle';c.font='bold 83px Georgia,serif';
  let g=new T.BufferGeometry(),uv=[],pos=[],idx=[];
  for(let [i,id] of ['TACO','COSMO','LUCA'].entries()){
    let y=i*128+64;
    c.fillStyle=['#deb581','#ffd5a0','#793e28'][i];
    c.fillText(id,256,y+3);
    for(let x of [43,469]){
      c.beginPath();
      for(let j=0;j<8;j++){
        const r=j%2?6:24;
        c.lineTo(x+r*cos(j*PI*.25),y+r*sin(j*PI*.25));
      }
      c.fill();
    }
    let start=pos.length/3;
    for(let j=0;j<=24;j++)for(let k=0;k<2;k++){
      let theta=(j/24-.5)*1.359,r=.12192-.0071*k;
      pos.push(-4.18-.292*i-sin(theta)*r,.012+k*.0355,-.362-cos(theta)*r);
      uv.push(j/24,1-(i+1-k)/3);
      let m=start+j*2;
      if(j&&!k)idx.push(m-2,m,m-1,m-1,m,m+1);
    }
  }
  let map=new T.CanvasTexture(a);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);
  mesh(scene,g,new T.MeshBasicMaterial({map,transparent:true,color:0xa58e75,depthWrite:false}));
}
export function supper(scene,clock){
  enamel(scene);
  let seed=478,random=()=>(seed=Math.imul(1103515245,seed)+12345>>>0)/4294967296;
  for(let j=0;j<3;j++){
    const holder=group(scene,-4.18-.292*j,0,-.362);
    const shade=shadow(holder,.489,.54);shade.position.y=.006;
  }
  const crumbs=group(scene);
  // Rounded triangular biscuits, slightly cupped in the middle. Use a
  // separate receiver mesh for the tiny contact shadows rather than 11 draws.
  const marks=[];
  model(crumbs,({add})=>{
    const crust=['#8a4f29','#835032','#b88643','#754127','#854727'];
    const skins=[];
    for(let j=0;j<5;j++){
      const g=new T.SphereGeometry(1,15,9),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),q=p.getY(i);
        const a=Math.atan2(x,z),r=Math.hypot(x,z);
        const bulge=1+.127*cos(3*a+j)+.047*sin(j*42-a*5);
        const f=bulge*Math.pow(Math.max(r,.001),-.27);
        p.setXYZ(i,x*f,Math.sign(q)*(Math.pow(Math.abs(q),.672)-.172*Math.pow(q,8))+.05*sin(i*37.),z*f);
      }
      g.computeVertexNormals();skins.push(g);
    }
    const shade=new T.Color(),paint=new T.Color();
    function piece(x,y,z,r=1,loose=false){
      const k=Math.floor(random()*5);
      const h=r*(.0049+.0012*random());
      const geometry=skins[k];
      const angular=loose?.102*random():random()*.717;
      const height=loose?h*.92:y;
      shade.set(crust[k]);
      add(geometry,crust[k],x,height,z,r*.0094,h,r*.0074,[angular,random()*6,loose?.061:.21],
        (v,src,i)=>paint.copy(shade).multiplyScalar((.38+.72*Math.max(.02,Math.min(1,.48+(v.y-height)/h*.56)))*(.82+.357*random())));
      if(loose)marks.push([x,z,.0191*r]);
    }
    for(let i=0;i<103;i++){
      let u=i*2.399963,r=.00796*Math.sqrt(i);
      piece(-4.764+r*cos(u),.074-r*.255+random()*.006,-.362+r*sin(u));
    }
    for(let i=0;i<14;i++){
      const x=-4.163-.034*i-.036*random(),z=-.504-.069*random();
      piece(x,0,z,i%3?.76:1,true);
      if(i%3===0)piece(x+.015,0,z-.004,.29,true);
    }
    for(let i=0;i<5;i++)piece(-4.492+.062*random(),.023,-.305-.089*random());
  });
  const geom=new T.BufferGeometry(),p=[],idx=[],uv=[];
  for(const [x,z,r] of marks){
    const k=p.length/3;
    for(let i=0;i<4;i++){
      const a=i%2,b=i>>1;
      p.push(x+r*(2*a-1),.00066,z+r*(2*b-1));
      uv.push(a,b);
    }
    idx.push(k,k+2,k+1,k+1,k+2,k+3);
  }
  geom.setIndex(idx);
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh(crumbs,geom,new T.MeshBasicMaterial({map:gradient(),color:'#150e16',transparent:true,opacity:.86,depthWrite:false}));
  const surface=new T.CircleGeometry(.091,74);
  const water=mesh(scene,surface,new T.ShaderMaterial({
    uniforms:{clock,...reflectionFields},
    vertexShader:`
      varying vec2 q;varying vec3 location;
      void main(){
        q=uv*2.-1.;
        location=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(location,1.);
      }`,
    fragmentShader:`
      uniform float clock,embers,exposure;
      varying vec2 q;varying vec3 location;
      ${polishGLSL}
      void main(){
        float w=length(q);
        float radial=cos(w*14.-clock*3.1)*.0043+.0039*cos(19.*w+clock*2.56);
        vec2 d=q*(radial-.149*smoothstep(.901,.998,w));
        d.y+=.0026*sin(clock*2.47+q.x*4.);
        vec3 n=normalize(vec3(d.x,1.,-d.y));
        vec3 v=normalize(cameraPosition-location);
        vec3 image=environmentAt(location,reflect(-v,n),.874,false);
        float edge=pow(1.-clamp(dot(v,n),0.,1.),4.);
        vec3 deep=vec3(.124,.084,.065)*(.64+.36*w);
        vec3 color=mix(deep,image,.31+.653*edge);
        color+=vec3(.13,.128,.104)*smoothstep(.928,.984,w);
        gl_FragColor=vec4(color,1.);
      }
    `
  }),-4.18,.054,-.362);
  water.rotation.x=-PI*.5;
}
