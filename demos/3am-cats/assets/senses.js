import * as T from './three.module.min.js';
import {group,mesh,glow,gradient,vec,clamp,step,mix,PI,sin,cos} from './shapes.js';
import {footfalls} from './sound.js';
const tau=PI*2;
export function beat(t){
  let v=0;
  for(const at of footfalls){
    const d=t-at;
    v+=step(-.018,.045,d)*(1-step(.046,.193,d));
  }
  return v;
}
// A softly feathered world-space strip. Move one row of points; no transient scene objects.
function ribbon(parent,color,width,n=92){
  let geo=new T.BufferGeometry(),p=new Float32Array((n+1)*6),uv=[],idx=[],a=new Float32Array(2*(n+1));
  for(let i=0;i<=n;i++){
    uv.push(i/n,0,i/n,1);
    let j=2*i;
    if(i<n)idx.push(j,j+1,j+2,j+2,j+1,j+3);
  }
  geo.setIndex(idx);geo.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('alpha',new T.BufferAttribute(a,1).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  let mat=new T.ShaderMaterial({
    uniforms:{ink:{value:new T.Color(color).convertLinearToSRGB()}},
    vertexShader:`attribute float alpha;varying float fade,edge;
      void main(){fade=alpha;edge=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 ink;varying float fade,edge;
      void main(){float q=abs(edge-.5)*2.;float d=.59*exp(-q*q*42.)+.41*exp(-q*q*4.);
        gl_FragColor=vec4(ink,fade*d);}`,
    depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true
  });
  const m=mesh(parent,geo,mat);m.frustumCulled=false;m.renderOrder=4;
  const line=Array.from({length:n+1},()=>vec()),toward=vec(),side=vec();
  return (camera,shape,scale=1)=>{
    for(let i=0;i<=n;i++)a[i*2]=a[i*2+1]=shape(i/n,line[i]);
    for(let i=0;i<=n;i++){
      toward.subVectors(camera.position,line[i]);
      side.subVectors(line[Math.min(i+1,n)],line[Math.max(0,i-1)]).cross(toward).normalize();
      side.multiplyScalar(width*scale*Math.max(.31,Math.min(2.3,toward.length()*.63)));
      for(let s of [0,1]){
        let j=6*i+3*s,d=s?1:-1;
        p[j]=line[i].x+side.x*d;p[j+1]=line[i].y+side.y*d;p[j+2]=line[i].z+side.z*d;
      }
    }
    geo.attributes.position.needsUpdate=true;geo.attributes.alpha.needsUpdate=true;
  };
}
function echoes(parent,at,tint,n,period,gain,sideways=false){
  const lines=Array.from({length:n},()=>ribbon(parent,tint,.018,187));
  const [x,y,z]=at;
  return (camera,t,b,stretch,level,cue=-1)=>{
    for(let j=0;j<n;j++){
      let s=cue>=0?clamp((cue-footfalls[j])/.626):(t/period+j/n)%1;
      const phase=step(0,.08,s)*(1-step(.59,1,s));
      const energy=cue>=0?.88:level(s*.84);
      b=Math.max(0,b);
      lines[j](camera,(u,p)=>{
        let a=u*tau;
        let carrier=.59*sin(a*9+t*4.71)+.41*sin(a*15-t*7);
        let r=(.047+.634*s)*stretch*(1+carrier*(.031+.098*energy)*gain+.085*energy);
        const out=.062+s*.26+cos(a*7)*.015*gain;
        if(sideways)p.set(x-out,y+r*sin(a),z+r*cos(a));
        else p.set(x+r*cos(a),y+r*sin(a),z+out);
        return phase*b*(.266+energy*.932)*(.757+.207*carrier);
      });
    }
  };
}
function motes(root,color,count){
  let g=new T.BufferGeometry(),p=new Float32Array(count*3);
  g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  let m=new T.Points(g,new T.PointsMaterial({size:Math.min(14,8*devicePixelRatio),sizeAttenuation:false,map:gradient(),color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  m.frustumCulled=false;root.add(m);
  let v=vec();
  return (strength,fn)=>{
    m.material.opacity=strength;
    for(let i=0;i<count;i++){
      fn(i,v);
      v.toArray(p,i*3);
    }
    g.attributes.position.needsUpdate=true;
  };
}
function hearing(root,a,audio){
  let scratch=echoes(root,a.luca,'#ffcf6c',4,2.89,1);
  let clock=echoes(root,a.dial,'#93d5ff',2,2,0);
  const fire=echoes(root,[3.026,.415,-2.55],'#ff9278',2,4.115,.636,true);
  let dots=motes(root,'#fff1b8',47);
  return (camera,t,dist,f,seconds,cue)=>{
    const rhythm=cue>=0?beat(cue):audio.energy('mouse');
    scratch(camera,t,.765+f*.56,clamp(dist*.286,.493,1.01),s=>audio.energy('mouse',s),cue);
    clock(camera,t,.34+f*.335,.854,s=>audio.energy('clock',s));
    const h=camera.position,d=Math.hypot(h.x-3,h.z+2.55);
    fire(camera,t,(.271+f*.533)*(1-step(.91,3.08,d)),.56,s=>audio.energy('amb',s));
    dots(.266+rhythm*.539+f*.171,(i,v)=>{
      let u=(i*.2357+t*.55)%1;
      v.set(a.luca[0]-.039-.7*u,a.luca[1]+.086*sin(u*13+i*.05)+.093*u,a.luca[2]+.099+.054*cos(i*2));
    });
    return .08;
  };
}
function drafts(root,a){
  const [x,y,z]=a.cosmo;
  const thread=ribbon(root,'#befff5',.0045,26);
  const windowAir=Array.from({length:4},()=>ribbon(root,'#b3ddff',.013,44));
  const crosswind=Array.from({length:4},()=>ribbon(root,'#efd3a0',.0101,44));
  const lines=Array.from({length:8},(_,i)=>ribbon(root,i%2?'#64dabd':'#a9ffe3',.011+i%3*.002,44));
  const dust=motes(root,'#9df8ff',48);
  let feel=glow(root,a.cosmo,'#79e9cf',.258,.21);
  feel.position.z+=.064;
  function path(p,u,i,t){
    let theta=t*2.13+u*6.8+i*.799,w=.032+u*.096;
    p.set(x+(i-3.5)*.019+cos(theta)*w-.114*u,y+.014+sin(theta)*w+.04*u,z+.035+u*.848);
  }
  return (camera,t,d,f,seconds,cue)=>{
    let gust=cue>=0?.105+1.26*beat(cue):.63+.29*sin(t*3.67+.47*sin(t*1.66))+.061*sin(t*10.2);
    let near=1-step(.43,1.625,d),str=(.093*f+near*.862)*gust;
    feel.material.opacity=.159+.235*gust;
    for(let i=0;i<8;i++)lines[i](camera,(u,p)=>{
      path(p,u,i,t);
      const puff=cue<0?str:(near+.2)*(.04+1.38*beat(cue-u*.4));
      return puff*(.53+sin(u*18-t*7+i*.47)*.41)*(1-step(.49,1,u));
    });
    thread(camera,(u,p)=>{
      p.set(x+.046+.024*sin(u*3.16+t*3.67)*u,y+.114-.093*u+gust*.037*u,z-.065+u*(.053+.108*gust));
      return .62-.26*u;
    });
    dust((.166+near*.54)*(cue<0?1:gust),(i,p)=>path(p,(i*.199+t*.581)%1,i%8,t));
    const p=camera.position;
    let cold=1-step(.69,1.724,Math.hypot(p.x-3.671,p.z-3.045));
    let warm=1-step(.45,1.382,Math.hypot(p.x-.571,p.z-.095));
    for(let j=0;j<4;j++){
      windowAir[j](camera,(u,q)=>{
        let drift=.028*sin(t*.687+j+u*9);
        q.set(3.658-.091*u-.372*u**3+drift,1.98-u*1.847,2.546+j*.313+.076*sin(u*7+t+j));
        return (.14+cold*.66)*(.36+f*.54)*sin(u*PI)*(.637+.34*cos(u*15.-t*3.5+j));
      });
      crosswind[j](camera,(u,q)=>{
        q.set(.514+.241*sin(u*3.91+j*.67)+.326*cos(u*5.44),.144+u*.217+.094*j+.051*sin(t*1.466+u*7+j),-1.029+2.236*u);
        return (.077+warm*.56)*(.37+f*.63)*sin(u*PI)*(.6+.353*sin(u*21.-t*3.95+j));
      });
    }
    return Math.max((1-step(.23,.852,d))*gust,cold*.536,warm*.416);
  };
}
export const scents=[
  {label:'Oats · just now',color:'#ff936b',age:.01,path:[[-5.86,.125,-5.1],[-5.651,.085,-4.974],[-5.472,.099,-4.986],[-5.264,.083,-5.227],[-5.218,.111,-5.438]]},
  {label:'Luca · earlier',color:'#e9c46b',age:.53,path:[[-4.249,.09,-.435],[-4.48,.134,-1.19],[-4.59,.089,-2.612],[-3.84,.13,-2.779],[-2.6,.078,-2.91],[-1.291,.075,-4.94]]},
  {label:'Human · hours ago',color:'#b4a8f5',age:.79,path:[[-7.47,.159,-3.55],[-6.93,.091,-3.67],[-5.57,.13,-3.538],[-4.42,.17,-3.131],[-3.3,.174,-2.65],[-1,.17,-1.46],[-.37,.085,-.093],[.201,.155,1.34],[-.081,.141,2.36],[-1.234,.22,2.964]]}
];
// The tracks are on the tiles, rather than projected over the pantry door.
// Taco resolves each impression in sequence when she picks up the scent.
function flour(root){
  const stamp=document.createElement('canvas');stamp.width=stamp.height=128;
  const c=stamp.getContext('2d');
  let seed=31;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [x,y,w,h,a] of [[62,82,24,21,.18],[24,53,7,12,-.55],[46,29,7,13,-.21],[72,25,7,14,.13],[96,44,8,12,.48]]){
    c.save();c.translate(x,y);c.rotate(a);
    c.fillStyle='#fff9e9';c.beginPath();c.ellipse(0,0,w,h,0,0,tau);c.fill();
    for(let i=0;i<135;i++){
      let phi=random()*tau,r=.84+random()**3*.97;
      c.globalAlpha=.24+.73*random();
      c.fillRect(w*cos(phi)*r,h*sin(phi)*r,1+random()*3,1+random()*3);
    }
    c.restore();
  }
  const tex=new T.CanvasTexture(stamp);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const face=new T.PlaneGeometry(.052,.069);
  const marks=[[-5.357,-5.204,.57],[-5.298,-5.242,.36],[-5.305,-5.336,.5],[-5.249,-5.381,.24]].map(([x,z,a])=>{
    const m=mesh(root,face,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,.004,z);
    m.rotation.set(-PI*.5,-a,0,'YXZ');m.renderOrder=2;return m;
  });
  return (d,f,cue)=>{
    for(let i=0;i<marks.length;i++){
      const m=marks[i],age=cue-footfalls[i];
      m.material.opacity=cue<0?(.32+.41*f)*(1-step(.87,1.7,d)):.075+.90*step(-.015,.045,age);
      m.material.color.setScalar(cue<0?.81:1+.88*(1-step(.05,.26,age)));
      m.visible=m.material.opacity>.01;
    }
  };
}
function smell(root){
  const prints=flour(root);
  const trails=scents.map(({path,color,age},i)=>{
    let c=new T.CatmullRomCurve3(path.map(p=>vec(...p)));
    let lines=Array.from({length:i?3:5},()=>ribbon(root,color,i?.031:.038,82));
    const pollen=motes(root,color,i?62:78);
    return (camera,t,focus,ageSeconds)=>{
      // Older traces disperse higher, fray and vanish sooner; the freshest keeps renewing.
      const life=t*(.07+age*.037);
      const diffuse=age?Math.exp(-ageSeconds*age*.017):1;
      const weight=(1-age*.81)*(.49*diffuse+.53*focus*Math.max(.426,diffuse));
      for(let [j,line] of lines.entries())line(camera,(u,p)=>{
        c.getPoint(u,p);
        let a=u*(i?27:9)+j*1.67+t*.87;
        let w=.039+.033*age+.032*cos(8*u+t);
        p.x+=w*sin(a);p.y+=.066+cos(a)*w+.061*sin(a*.7+t)+age*.086;p.z+=cos(a*.5)*w;
        const since=(1+life-u*.334+j*.119)%1;
        return weight*(.2+.8*sin(PI*since)**2)*(.65+.29*sin(u*PI*11-t*2+j))*step(0,.04,u)*(1-step(.958,1,u));
      });
      pollen(weight,(j,p)=>{
        let u=(j*.173+t*.128)%1,v=(j*.797+t*.43)%1;
        c.getPoint(u,p);p.x+=.095*sin(j)+v*.062;p.y+=v*v*.274;p.z+=.054*cos(t+j*13);
      });
    };
  });
  return (cam,t,d,f,seconds,cue)=>{
    prints(d,f,cue);
    for(let trail of trails)trail(cam,t,cue<0?f:.24*f,seconds);
    return .051;
  };
}
export function senses(scene,a,audio){
  const all={};
  for(let [name,fn]of Object.entries({luca:hearing,cosmo:drafts,taco:smell})){
    const root=group(scene);root.name='Sense · '+name;
    all[name]={root,tick:fn(root,a,audio)};
  }
  const goto=mesh(scene,new T.RingGeometry(.069,.082,36),new T.MeshBasicMaterial({color:0xffedb1,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false}));
  goto.rotation.x=-PI*.5;
  return (camera,t,id,d,f,goal,seconds,cue=-1)=>{
    let feel=0;
    for(let [key,o]of Object.entries(all)){
      o.root.visible=key===id;
      if(o.root.visible)feel=o.tick(camera,t,d,f,seconds,cue);
    }
    goto.visible=!!goal&&!!id;
    if(goto.visible){goto.position.set(goal.x,.026,goal.z);goto.scale.setScalar(1+.105*sin(t*4.4))}
    return feel;
  };
}
