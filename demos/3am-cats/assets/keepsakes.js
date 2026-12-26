import * as T from './three.module.min.js';
import {model,mesh,gradient,cos,sin,PI,group,shadow} from './shapes.js';

export function winter(scene){
  // Snow occupies space between the sashes and the painted skyline.
  const sash=[[.38,1.791,-5.6,0],[3.8,1.875,3.11,-PI/2],[-8.2,1.96,-2.99,PI/2]];
  const flakes=sash.map(([x,y,z,a])=>{
    const n=356,panes=new T.BufferGeometry();
    const p=new Float32Array(n*3);
    panes.setAttribute('position',new T.BufferAttribute(p,3));
    panes.boundingSphere=new T.Sphere(new T.Vector3(0,0,-.8),3.55);
    const dust=new T.Points(panes,new T.PointsMaterial({map:gradient(),size:.022,
      transparent:true,color:'#c4ecfd',opacity:.74,depthWrite:false,blending:T.AdditiveBlending}));
    dust.position.set(x,y,z);dust.rotation.y=a;scene.add(dust);
    for(let i=0;i<n;i++)p[i*3+2]=-.096-1.446*((i*.324847)%1);
    return t=>{
      const u=.14*sin(t*.639+z);
      for(let i=0;i<n;i++){
        p[i*3]=((i*.893621+t*.026)%1-.5)*5.33+.11*sin(i*131.+t*.931)+u;
        p[i*3+1]=2.05-((i*.6827+t*(.069+.0094*(i%7)))%1)*4.1;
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
      let theta=(j/24-.5)*1.359,r=.1217-.0071*k;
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
  mesh(scene,g,new T.MeshBasicMaterial({map,transparent:true,color:0xb39c8f,depthWrite:false}));
}
export function supper(scene,clock){
  enamel(scene);
  let seed=478,random=()=>(seed=Math.imul(1103515245,seed)+12345>>>0)/4294967296;
  for(let j=0;j<3;j++){
    const holder=group(scene,-4.18-.292*j,0,-.362);
    const shade=shadow(holder,.489,.54);shade.position.y=.006;
  }
  model(scene,({add,ball})=>{
    const crumb=new T.DodecahedronGeometry(1,0);
    const crust=['#ac662c','#995930','#cea16a','#723d27','#87421e'];
    function bit(x,y,z,r=1){
      add(crumb,crust[Math.floor(random()*5)],x,y,z,.0113*r,.0077*r,.0109*r,[random()*.72,random()*6,.22]);
    }
    for(let i=0;i<71;i++){
      let u=i*2.399963,r=.00928*Math.sqrt(i);
      bit(-4.764+r*cos(u),.073-r*.255+random()*.006,-.362+r*sin(u));
    }
    for(let i=0;i<11;i++)bit(-4.17-.039*i-.041*random(),.0096,-.488-.076*random(),i%3?.779:1);
    for(let i=0;i<7;i++)bit(-4.492+.062*random(),.029,-.305-.089*random());
  });
  const water=mesh(scene,new T.CircleGeometry(.086,36),new T.ShaderMaterial({
    uniforms:{clock},
    vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 q;
      uniform float clock;
      void main(){
        vec2 p=q;
        float w=length(q);
        p.x+=.036*sin(w*24.-clock*2.8);
        p.y+=.019*sin(w*35.-clock*2.);
        float line=step(.066,abs(p.x))*step(.04,abs(p.y))*step(abs(p.y),.645)*step(abs(p.x),.537);
        vec3 color=vec3(.064,.106,.179)+vec3(.32,.506,.64)*line*(.76-.242*w);
        color+=vec3(.268,.219,.107)*smoothstep(.84,.965,w);
        gl_FragColor=vec4(color,1.);
      }
    `
  }),-4.18,.054,-.362);
  water.rotation.x=-PI*.5;
}
