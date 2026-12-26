import * as THREE from 'three';

// A small, deterministic alpine overlook. All distances are scene units.
// The view stays parked. Near vegetation, rocks and road furniture are real
// geometry, so the mirrors, side windows and moving viewpoints retain parallax.
export function buildOverlook(scene){
 let seed=2371;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const world=new THREE.Group();world.name='Alpine overlook';scene.add(world);
 const {sin,cos,PI}=Math, TAU=PI*2;
 const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.94,metalness:0,envMapIntensity:.09,...extra});
 function mesh(geometry,material){
  const m=new THREE.Mesh(geometry,material);world.add(m);return m;
 }
 const night={value:0};
 const sky=mesh(new THREE.SphereGeometry(248,48,28),new THREE.ShaderMaterial({
  uniforms:{night},depthWrite:false,side:THREE.BackSide,
  vertexShader:`varying vec3 v;void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
    uniform float night;varying vec3 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(119.3,267.1)))*24015.57);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(v);
      vec2 p=d.xz/(.18+max(0.,d.y))*vec2(3.,5.);
      float n=noise(p)*.55+noise(p*2.7)*.25+noise(p*6.5)*.14+noise(p*13.)*.06;
      float clouds=smoothstep(.49,.78,n)*smoothstep(0.,.17,d.y);
      float glow=pow(max(0.,dot(d,normalize(vec3(-.42,.48,1.)))),28.);
      vec3 day=mix(vec3(.78,.88,.96),vec3(.085,.36,.69),smoothstep(0.,.53,d.y));
      day=mix(day,vec3(.94,.96,.99),clouds*.85)+vec3(.7,.53,.30)*glow;
      vec3 dark=mix(vec3(.035,.063,.13),vec3(.001,.004,.024),smoothstep(0.,.6,d.y))*(1.-.6*clouds);
      float star=step(.998,h(floor(d.xy*380.)))*smoothstep(.085,.35,d.y);
      gl_FragColor=vec4(mix(day,dark+star*.5,night),1.);
      #include <colorspace_fragment>
    }`
 }));
 sky.renderOrder=-8;

 function vertices(pos,col,index){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  if(index)g.setIndex(index);
  g.computeVertexNormals();
  return g;
 }
 function instances(geometry,material,items){
  const m=new THREE.InstancedMesh(geometry,material,items.length),o=new THREE.Object3D();
  items.forEach(([x,y,z,sx,sy,sz,angle,color,tilt=0],i)=>{
   o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(tilt,angle,0,'YXZ');o.updateMatrix();
   m.setMatrixAt(i,o.matrix);
   if(color)m.setColorAt(i,color);
  });
  world.add(m);return m;
 }
 const stone=new THREE.Color('#657689'),snow=new THREE.Color('#eef8ff'),grass=new THREE.Color('#52634f');
 for(let ring=0;ring<3;ring++){
  const pos=[],col=[],idx=[],N=550,M=18;
  for(let a=0;a<=N;a++){
   const t=a*TAU/N,phase=ring*1.6;
   const crown=ring===0?43:ring===1?21:8;
   const ridge=crown*(1+.28*sin(6*t+phase+2.4)+.24*cos(11*t-phase)+.12*sin(25*t+phase)+.07*cos(47*t+phase)+.065*(rand()-.5));
   for(let j=0;j<=M;j++){
    const k=j/M,r=140-34*ring-(1-k)*(38-ring*7)+3*sin(16*t+phase)+rand()*.85;
    const y=-5+(ridge+5)*k+sin(72*t+phase+j*.43)*k;
    pos.push(sin(t)*r,y,cos(t)*r);
    const color=(ring===2?grass:stone).clone().multiplyScalar(.61+.24*sin(t*79)+rand()*.38);
    if(!ring)color.lerp(snow,THREE.MathUtils.smoothstep(y+rand()*6+2*sin(t*90),28,41));
    col.push(...color.toArray());
    const q=a*(M+1)+j;if(a&&j)idx.push(q,q-1,q-M-2,q,q-M-2,q-M-1);
   }
  }
  mesh(vertices(pos,col,idx),mat('#ffffff',{vertexColors:true,side:THREE.DoubleSide,flatShading:false}));
 }
 const water=mesh(new THREE.PlaneGeometry(240,240),mat('#4689a7',{roughness:.27,metalness:.26,envMapIntensity:.17}));
 water.rotation.x=-PI/2;water.position.y=-2.6;
 const bend=z=>z>10?Math.min(29,(z-10)**2*.012):z< -10?-Math.min(12,(z+10)**2*.009):0;
 const height=z=>z>5?.0024*(z-5)**2-.045:-.045;
 const slope=(x,z)=>height(z)-.14+(x>0?Math.max(0,x-5)*(.36+.09*cos(z*.41)):-Math.max(0,-x-5)*.86);
 // Tessellated roadside slopes and curving lane ribbons.
 function ribbon(from,to,material,vertical,surface=false){
  const pos=[],idx=[],col=[],slices=surface?18:1;
  for(let i=0;i<=96;i++){
   const z=i-42;
   for(let j=0;j<=slices;j++){
    const x=from+(to-from)*j/slices;
    const y=surface?slope(x,z)+(j&&j<slices?rand()*.32:0):height(z);
    pos.push(x+bend(z),y+vertical,z);
    const v=surface?.58+rand()*.63:1;
    col.push(v,v,v);
    const n=i*(slices+1)+j;if(i&&j)idx.push(n,n-slices-2,n-1,n,n-slices-1,n-slices-2);
   }
  }
  const g=vertices(pos,col,idx),uv=[];
  for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*.29,pos[i+2]*.24);
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  material.side=THREE.DoubleSide;material.vertexColors=true;
  return mesh(g,material);
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d'),data=ctx.createImageData(256,256);
 for(let i=0;i<data.data.length;i+=4){
  const c=130+125*rand();data.data.set([c,c,c,255],i);
 }
 ctx.putImageData(data,0,0);
 const grit=new THREE.CanvasTexture(canvas);grit.wrapS=grit.wrapT=THREE.RepeatWrapping;grit.anisotropy=4;
 ribbon(-39,-4,mat('#607542',{map:grit}),-.03,true);
 ribbon(4,48,mat('#667741',{map:grit}),-.03,true);
 ribbon(-4.6,4.6,mat('#827b67',{map:grit}),-.02);
 ribbon(-3.82,3.82,mat('#343d43',{map:grit}),0);
 for(const x of [-3.52,3.42])ribbon(x,x+.10,mat('#dde0d3'),.008);
 for(const x of [1.24,1.4])ribbon(x,x+.075,mat('#dea54d'),.008);
 const poles=[],reflectors=[],rail=[];
 for(let z=-34;z<48;z+=3){
  const x=bend(z)-4.02,y=height(z);
  poles.push([x,y+.39,z,.09,.78,.12,0]);
  const dx=bend(z+3)-bend(z),dy=height(z+3)-y;
  for(const h of [.48,.61])rail.push([x+.07+dx/2,y+h+dy/2,z+1.5,.07,.125,Math.hypot(3,dx,dy)+.07,Math.atan2(dx,3),null,-Math.atan2(dy,Math.hypot(3,dx))]);
  if(z%2===0)reflectors.push([x+.145,y+.66,z,.075,.09,.085,0]);
 }
 const cube=new THREE.BoxGeometry();
 instances(cube,mat('#495660'),poles);
 instances(cube,mat('#a9b5be',{metalness:.45,roughness:.5}),rail);
 const catEyes=mat('#ffad44',{emissive:'#ff8a2a',emissiveIntensity:.28});
 instances(cube,catEyes,reflectors);

 // A bough is a tapered strip with a forked stem and several thousand
 // needle strokes. All trees share one local alpha map and three small
 // instanced meshes. Inclined branches retain depth through the side glass.
 function needleSpray(){
  const sheet=document.createElement('canvas');sheet.width=512;sheet.height=384;
  const c=sheet.getContext('2d');
  c.lineCap='round';
  const stroke=(x,y,a,b,w,tone)=>{
   c.strokeStyle='rgb('+tone+','+tone+','+tone+')';c.lineWidth=w;
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  };
  function fork(x,y,angle,len,n){
   const dx=len*cos(angle),dy=len*sin(angle);
   stroke(x,y,x+dx,y+dy,n===2?5:2.8,n===2?141:187);
   for(let i=0;i<24;i++){
    const side=i%2?1:-1;
    const k=i/26+rand()*.06,a=angle+side*(.52+rand()*.74);
    const xx=x+dx*k,yy=y+dy*k;
    if(n===2){
     fork(xx,yy,a,len*(.19+rand()*.15)*(1-.5*k),1);
    }else{
     const r=(.16+rand()*.39)*len*(1-.53*k);
     stroke(xx,yy,xx+r*cos(a),yy+r*sin(a),1.8+rand()*1.6,125+Math.floor(130*rand()));
    }
   }
  }
  stroke(0,192,499,192,8,100);
  for(let i=0;i<39;i++){
   const side=i%2?1:-1,f=i/40;
   fork(5+f*460,192+rand()*10-5,side*(.54+rand()*.87),(103+rand()*68)*(1-.7*f),2);
  }
  const tex=new THREE.CanvasTexture(sheet);
  tex.anisotropy=4;
  return tex;
 }
 const leafMat=new THREE.MeshLambertMaterial({
  map:needleSpray(),side:THREE.DoubleSide,vertexColors:true,alphaTest:.29
 });
 function pine(count,shrub=false){
  const p=[],c=[],idx=[],uv=[];
  for(let i=0;i<count;i++){
   const f=(i+rand()*.63)/count,h=shrub?.01:.13+.86*f;
   const length=shrub?.4+.5*rand():(.14+.096*rand())*(1-.92*f)**.85;
   const angle=i*2.39996+rand()*.67,tilt=rand()*1.54-.77;
   const drop=shrub?-.29-rand()*.45:length*(.22-.49*f+rand()*.6);
   const k=p.length/3;
   const dx=sin(angle),dz=cos(angle);
   for(const u of [0,1])for(const edge of [-1,1]){
    const spread=edge*length*(u?.32:.58);
    const x=length*u,t=spread*cos(tilt);
    p.push(dx*x+dz*t,h-drop*u+spread*sin(tilt),dz*x-dx*t);
    const tint=(.32+.58*u+.21*f+rand()*.15)*(.9+.21*dz);
    c.push(tint*.95,tint,tint*.81);
    uv.push(u,edge>0?1:0);
   }
   idx.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  const g=vertices(p,c,idx);
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  return g;
 }
 const trees=[[],[],[]],trunks=[],rocks=[],brush=[];
 for(let i=0;i<360;i++){
  const z=-35+rand()*88,offset=4.94+rand()**1.35*24;
  const x=bend(z)+offset,y=slope(offset,z)-.15;
  const size=(3.5+rand()*9.4)*(offset<7?.8:1);
  const color=new THREE.Color().setHSL(.24+rand()*.154,.30+rand()*.18,.26+rand()*.16);
  if(offset<7&&z<8&&z>-6)continue;
  trees[i%3].push([x,y,z,size,size,size,rand()*TAU,color]);
  trunks.push([x,y+size*.46,z,size*.011,size*.94,size*.011,0]);
 }
 for(let i=0;i<120;i++){
  const z=13+rand()*33,offset=-5-rand()*3,x=bend(z)+offset,y=slope(offset,z)-1;
  const size=3+rand()*6;
  if(z<28&&rand()<.88)continue;
  trees[i%3].push([x,y,z,size,size,size,rand()*TAU,new THREE.Color().setHSL(.294+rand()*.105,.28+rand()*.2,.235+rand()*.12)]);
  trunks.push([x,y+size*.46,z,size*.012,size*.94,size*.012,0]);
 }
 for(let i=0;i<480;i++){
  const z=-29+rand()*78,x=(4.6+rand()*7)*(rand()>.35?1:-1),y=slope(x,z),s=.15+rand()*.85;
  const isRock=i%4===0;
  const color=isRock?new THREE.Color('#837e74'):new THREE.Color().setHSL(.20+rand()*.12,.40,.26+rand()*.16);
  (isRock?rocks:brush).push([bend(z)+x,y,z,s*1.4,s*.76,s,rand()*TAU,color,rand()*.5]);
 }
 for(let i=0;i<trees.length;i++)instances(pine(106+i*13),leafMat,trees[i]);
 instances(new THREE.CylinderGeometry(.1,1,1,6),mat('#5d4837'),trunks);
 instances(new THREE.DodecahedronGeometry(1),mat('#ffffff',{map:grit}),rocks);
 instances(pine(34,true),leafMat,brush);
 scene.fog=new THREE.Fog('#c3dfeb',10,196);
 return dark=>{
  night.value=dark?1:0;
  scene.fog.color.set(dark?'#0f2137':'#c3dfeb');
  catEyes.emissiveIntensity=dark?.92:.28;
 };
}
