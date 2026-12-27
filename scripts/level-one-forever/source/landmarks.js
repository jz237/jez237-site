import * as T from 'three'
import {sew} from './cloth.js'
import {castBell} from './foundry.js'
import {fallingWater} from './cascade.js'
import {livingIvy} from './garden.js'
import {Bake,group,tint,mesh,standard,rope,V,C,halo,lathe,dataGeo,lit,glowTex} from './forms.js'
import {lands,terrain,levelY,seedRandom,clamp,lerp,SEA,beacons,windZones,trials,lessons,secretData,DRUM,BELL,SQUARE,BOX,smooth} from './world.js'
const {sin,cos,PI,abs,max,min}=Math,TAU=2*PI
const gold='#ebb970',shadow='#372b2a',iron='#2d4044',oak='#ffe6b6',light='#ffc458'
function pillar(b,x,y,z,h,r,low){
  const n=low?4:10
  const k=low?'cube':'tile'
  for(let j=0;j<n;j++){
    const q=.41*(1-.29*j/n)+r()*.061
    b.add(k,low?'stone':'paving',tint('#d1cabb',.87+.7*r()),x,y+(j+.5)*h/n,z,q,h/n-.012,q,0,r()*.066,0)
  }
  for(let v of [0,.13,.8,.94,1])b.add(k,'metal','#e3c289',x,y+v*h,z,.51,.097,.53)
}
function arch(b,x,y,z,r,width,key='stone',col='#e9d9c6',n=16){
  for(let j=0;j<n;j++){
    const a=(j+.5)*PI/n
    b.add('cube',key,col,x+cos(a)*r,y+sin(a)*r,z,r*PI/n*.981,width,width*1.16,0,0,a-PI/2)
  }
}
export function makeFlag(w,parent,x,y,z,length,height,seed){
  const pos=[],uv=[],idx=[],c=[],n=w.low?5:19,m=w.low?3:8
  const random=seedRandom(seed*587+13)
  const fray=Array.from({length:m+1},()=>random()*.078)
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const a=i/n,v=j/m,k=i*(m+1)+j
    pos.push(a*length,-v*height,0);uv.push(a,v)
    if(i===1||j===1||j===m-1)c.push(.96,.43,.087)
    else c.push(.86,.053,.017)
    if(i<n&&j<m)idx.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)
  }
  const g=dataGeo(pos,null,uv,c,idx)
  mesh(parent,g,w.m.cloth,x,y,z)
  const shape=new Float64Array((m+1)*(n+1)*4)
  for(let i=0,p=0;i<=n;i++)for(let j=0;j<=m;j++,p+=4){
    const q=i/n,v=j/m
    shape[p]=q*(1-(.23*sin(v*PI)+fray[j])*q**4)
    shape[p+1]=-v*height;shape[p+2]=q;shape[p+3]=9*shape[p]-v
  }
  w.dynamic.push((s)=>{
    // The phase is absolute, so hidden crossings can rejoin the wind
    // on the first visible frame without integrating the time away.
    if(!parent.visible&&g.attributes.position.version)return
    const t=(s.ambient??s.time)*4+seed,vert=g.attributes.position.array
    const swell=.06*sin(t*.65)-.039
    for(let i=0,j=0;i<shape.length;i+=4,j+=3){
      const a=shape[i],q=shape[i+2]
      vert[j]=a*length*(1+.045*sin(t*1.1-a*2))
      vert[j+1]=shape[i+1]+q*(.092*sin(6*a-t)+swell)
      vert[j+2]=q*.18*sin(shape[i+3]-t*1.78)
    }
    sew(g)
  })
}
function crossing(w,x,n){
  const {m,low,scene}=w
  const y=terrain(x,0)
  const g=group(scene,x,y,-1.04),b=new Bake(m),r=seedRandom(748+n)
  for(let d of [-1,1]){
    const px=d*1.54
    pillar(b,px,0,0,2.45,r,low)
    if(!low){
      b.box('metal',gold,px,1.25,.23,.21,1.63,.083)
      for(let j=0;j<6;j++)b.add('cube','gold',gold,px,.65+j*.23,.29,.078,.078,.071,0,0,PI*.25)
    }
    b.add('cone_7','gold',gold,px,2.94,0,.27,.95,.27)
  }
  arch(b,0,2.45,0,1.53,.344,'stone','#ebd9ad',low?10:21)
  arch(b,0,2.45,.167,1.37,.085,'metal','#fff4bf',24)
  arch(b,0,2.45,.186,1.29,.021,'lit',tint(light,1.9),24)
  b.add('crown_24_0.069','gold',gold,0,4.05,.25,.82,.82,.82)
  b.add('cube','lit',tint('#ffe8a3',2.8),0,4.05,.25,.31,.31,.31,0,0,PI/4)
  b.add('pipe_7','wood',oak,-1.54,3.74,0,.067,2.84,.067)
  b.flush(g)
  makeFlag(w,g,-1.54,5.1,0,1.46,.72,n)
  halo(g,0,4.05,.52,2.56,'#ffac4e',.96)
  return g
}
function mill(w,x,y,z,radius){
  const {m,low,scene}=w
  const mount=group(scene,x,y,z),g=group(mount),b=new Bake(m),h=y-SEA+.7
  // Timber trestles carry the two bearings. Only the shaft turns.
  for(let side of [-1,1]){
    const az=side*1.01
    for(let si of [-1,1]){
      const dx=si*radius*.48
      b.beam('wood',oak,[dx,-h,az],[si*.08,-.11,az],.29,'pipe_7')
      b.add('pipe_8','wood','#ffeacc',dx,-h+.77,az,.41,1.67,.41)
      for(let j=0;j<2&&!low;j++)b.add('pipe_9','metal',gold,dx,-h+1.37+j*.135,az,.437,.057,.437)
      if(!low)w.sea.shore?.add(x+dx,z+az,.25,.25,.6)
    }
    b.box('wood',oak,0,-h*.72,az,radius*.87,.22,.29)
    b.box('metal',iron,0,-.19,az,.96,.45,.24)
    b.add('pipe_12','metal',gold,0,0,az,.83,.235,.83,PI/2)
  }
  b.flush(mount)
  b.add('pipe_16','metal','#a5a294',0,0,0,.47,2.54,.47,PI/2)
  for(let side of [-1,1]){
    for(let f of [.73,1])b.add('crown_32_0.018','wood',oak,0,0,side*.7,2*radius*f,2*radius*f,2*radius*f)
    b.add('pipe_16','gold',gold,0,0,side*.69,radius*.29,.38,radius*.29,PI/2)
    if(!low){
      b.add('crown_32_0.025','metal','#ffd99b',0,0,side*1.145,.73,.73,.78)
      b.add('pipe_8','gold',iron,0,0,side*1.28,.313,.133,.313,PI/2)
      b.add('pipe_7','metal','#ffc980',0,0,side*1.37,.19,.058,.19,PI/2)
      for(let j=0;j<12;j++){
        const a=PI*j/6
        b.add('pipe_6','gold',j%2?gold:iron,.308*cos(a),.308*sin(a),side*1.145,.070,.095,.070,PI/2)
      }
    }
  }
  for(let i=0;i<20;i++){
    const a=i*TAU/20
    b.box('wood',oak,sin(a)*radius*.92,cos(a)*radius*.92,0,.28,.54,1.5,0,0,-a)
    if(!low)for(const side of [-1,1]){
      const u=radius*.926
      b.box('metal','#d79861',sin(a)*u,cos(a)*u,.756*side,.25,.46,.055,0,0,-a)
      b.add('pipe_7','gold',gold,sin(a)*u,cos(a)*u,.817*side,.105,.094,.105,PI/2)
      if(i%2===1){
        b.box('wood',oak,sin(a)*radius*.49,cos(a)*radius*.49,.69*side,.137,radius*.97,.182,0,0,-a)
        b.add('pipe_7','metal',gold,sin(a)*radius*.728,cos(a)*radius*.728,.787*side,.164,.184,.164,PI/2)
      }
    }
    if(i%2===1){
      b.box('wood',oak,sin(a)*radius*.5,cos(a)*radius*.5,0,.19,radius,.26,0,0,-a)
      if(!low)b.add('pipe_8','metal','#ffe288',sin(a)*radius,cos(a)*radius,.84,.186,.146,.186,PI/2)
    }
  }
  b.flush(g)
  w.dynamic.push(s=>g.rotation.z=x===179.3?-s.mill*3.4-s.wheelAngle:-(s.ambient??s.time)*.31)
  return mount
}
function pie(b,x,y,z,r,h,mat,color,low){
  b.add(low?'pipe_9':'pipe_30',mat,color,x,y,z,r*2,h,r*2)
}
function marker(w,q,i){
  const {m,scene,low}=w
  const g=group(scene,q.x,q.y,0),b=new Bake(m)
  if(i===3){
    pie(b,0,.033,0,1.48,.076,'metal','#ebc189',low)
    pie(b,0,.074,0,1.19,.08,'solid',iron,low)
    for(let j=0;j<24;j++){
      const a=j*PI/12
      b.add('tile','gold',gold,1.35*cos(a),.103,1.35*sin(a),.17,.077,.17)
    }
    pie(b,0,.115,0,.91,.064,'gold','#b9793b',low)
  }
  for(let s of [-1,1]){
    b.box('gold',gold,0,.039,s*.79,2.55,.03,.14)
    b.box('lit',tint('#ffcd68',2.6),0,.059,s*.79,2.52,.019,.034)
    for(let j=0;j<3;j++)b.box('lit',tint('#ffbc52',1.7),-.68+j*.61,.07,s*.32,.12,.031,.71,0,-.6*s,0)
  }
  const z=-1.29
  b.add('pipe_7','gold',iron,0,1.06,z,.08,2.15,.08)
  pie(b,0,.33,z,.19,.66,'metal',gold,low)
  const badge=group(g,0,2.145,z)
  b.flush(g)
  b.add('pipe_18','solid',iron,0,0,0,1.12,.168,1.12,PI/2)
  b.add('crown_24_0.046','gold',gold,0,0,.094,1.08,1.08,1.1)
  const icon=tint('#ffda83',3.2)
  for(let s of [-1,1]){
    if(i===0){
      for(let j=0;j<10;j++){
        const a=PI*j/10,d=PI*(j+1)/10
        b.beam('lit',icon,[.31*cos(a),.42*sin(a)-.19,.13],[.31*cos(d),.42*sin(d)-.19,.13],.06)
      }
    }else if(i===2){
      for(let j=0;j<3;j++)b.beam('lit',icon,[s*(.016+j*.072),-.19+j*.055,.13],[s*.355,.19-j*.13,.13],.057)
    }else{
      const d=i===3?-1:1
      for(let j=0;j<(i===1?2:1);j++)b.beam('lit',icon,[0,(.233-j*.22)*d,.13],[s*.24,(.032-j*.22)*d,.13],.078)
      if(i===3)b.beam('lit',icon,[0,.21,.13],[0,-.18,.13],.08)
    }
  }
  b.flush(badge)
  let glow=halo(badge,0,0,.243,2.26,'#ffac43',.65)
  w.dynamic.push(s=>{badge.position.y=2.145+sin((s.ambient??s.time)*3+i)*.064;glow.material.opacity=s.gates>>i&1?.06:.49+.14*sin(4*(s.ambient??s.time))})
  return g
}
function cascade(w,x,y,z,width){
  w.air.cascades.push([x,y,z,width])
  fallingWater(w,x,y,z,width)
}
function hangingGarden(b,x,y,z,len,r){
  livingIvy(b,x,y,z,len,Math.floor(r()*65536))
}
function aqueduct(w,b,px,y,z,r,span,overgrown){
  const foot=SEA-.68,h=y-foot
  const outward=x=>r()>.5?x:-x
  const N=max(4,Math.floor(h/.71))
  for(let j=0;j<N;j++){
    const v=(j+.5)/N
    const radius=1.44+(1-v)*.65+(j%4===0?.18:0)+r()*.067
    const tinting=tint(j<2?'#899791':j%4===0?'#efe1c8':'#dcccb2',.72+r()*.54)
    b.add('cone_11_0.97','stone',tinting,px+.024*sin(j*12),foot+(j+.5)*h/N,z,radius,h/N+.008,radius,0,j*.82,0,1.72)
    if(r()>.65)b.add('pipe_11','stone','#d4c9ac',px,foot+j*h/N,z,radius+.14,.079,radius+.14)
  }
  b.add('pipe_11','stone','#918c7b',px,SEA+.015,z,2.59,.59,2.59)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    b.add('rock_0','stone','#9e9b87',px+cos(a)*1.06,SEA-.21+r()*.32,z+sin(a)*1.06,.48+r()*.53,r()*.89+.32,.34+r()*.91,0,a,.24)
  }
  for(let k=0;k<3;k++){
    const size=1.49+k*.31
    b.add('tile','stone',k===1?'#f2cfa3':'#dcc7a7',px,y-.77+k*.31,z,size,.3,size,0,.043*r())
  }
  for(let s of [-1,1]){
    b.box('stone','#e4c799',px+s*.61,y-.035,z,.46,.24,2.01)
    b.box('stone','#d8c396',px+s*.61,y+.16,z,.47,.27,1.75)
    b.box('metal','#786444',px+s*.64,y-.42,z+1.05,.08,.65,.08)
  }
  if(span){
    const n=27
    for(let i=0;i<n;i++){
      const a=(i+.5)*PI/n,keystone=i===13
      const x=px+3.14+cos(a)*3.112,yy=y-.127+sin(a)*3.112
      const warm=keystone?'#ffe7b0':r()>.33?'#d2c8ad':'#a3917f'
      b.add('tile','paving',tint(warm,.85+r()*.37),x,yy,z,.394,keystone?1.25:.81+r()*.11,1.46+r()*.076,0,.02*r(),a-PI/2)
      if(keystone||i%3===1)b.box('stone','#ccb997',x,yy,z+.765,.33,.68,.126,0,0,a-PI/2)
      if(keystone){
        b.add('crown_12_0.067','gold','#9c683c',x,yy,z+.841,.245,.245,.245)
        b.add('cube','lit',tint('#feb353',2.3),x,yy,z+.877,.067,.067,.063,0,0,PI/4)
      }
    }
    arch(b,px+3.14,y-.107,z+.562,2.62,.18,'stone','#fce8c5',31)
    for(let i=0;i<9;i++){
      const x=px+.34+i*.697
      b.add('tile','stone',tint('#edcfab',.79+r()*.51),x,y+3.64+.04*r(),z,.701,.66,1.67,0,.019*r(),.034*(r()-.5))
      b.box('stone','#b29977',x,y+3.96,z,.702,.12,1.87)
      const a=Math.sqrt(max(0,3.45**2-(x-px-3.14)**2)),e=3.38-a
      if(e>.14)b.box('stone','#bba991',x,y+3.4-e*.5,z,.705,e,1.08)
      if((i%2===1||r()>.61)&&i>0)b.add('cube','stone',tint('#c2b8a5',.73+r()*.62),x,y+4.14,z+.447,.37,.27+r()*.47,.36,.02,.036,r()*.14-.07)
      if(overgrown&&r()>.35){
        b.add('rock_1','moss','#8aaf50',x,y+4.03,z+.47,.79+r()*.48,.27+r()*.28,1.07)
        if(r()>.28)hangingGarden(b,x,y+4,z+.96,.43+r()*2.52,r)
      }
    }
    if(overgrown)for(let i=0;i<13;i++){
      const x=px+r()*6.08,s=.05+r()*.44
      b.face('grass','#b6bf64',[x,y+4,z+.61],[x+.09,y+4,z+.56],[x-.15,y+4+s,z+.52])
    }
  }else{
    const height=overgrown?.65+r()*2.19:3.39
    for(let j=0;j<2;j++){
      b.add('tile','stone',j?'#bfaf9c':'#e2cbb0',px+outward(.39),y+height*.44,z,.94,height,1.37,.07,.05,.02*r())
    }
    for(let i=0;i<7;i++){
      const dx=r()*1.43-.7
      b.add('rock_0','stone',tint('#c1b19e',.65+r()*.71),px+dx,y+height*(.83+.17*r()),z+.64*(r()-.5),.45,.3+.76*r(),.72,.15,.24,r()*.31)
    }
    if(overgrown)hangingGarden(b,px+.27,y+height,z+.81,height+2,r)
  }
  if(overgrown)for(let i=0;i<6;i++){
    const x=px+r()*2.05-.96
    b.add('rock_0','moss','#adbb6a',x,y-.086,z+.97,.36+r()*.49,.24+r()*.29,.43)
    if(i%2===0)hangingGarden(b,x,y-.08,z+1.09,min(h-.58,.94+r()**2*3.57),r)
  }
}
function arcades(w){
  const r=seedRandom(991),low=w.low
  for(let [x,y,z,n] of [[7,1,-24,3],[52,3.1,-18,4],[102,3,-14,4],[160,2,-19,4],[197,1.75,-12,3],[225,3.15,-16,4],[257,6.3,-22,5],[288,5.9,-15,3]]){
    const b=new Bake(low?w.m:{...w.m,stone:w.m.ashlar}),g=group(w.scene)
    for(let j=0;j<n;j++){
      const px=x+6.27*(j-n/2),h=y+3.7,span=j<n-1&&!(x===197&&j===1||x===102&&j===1||x===288&&j===0)
      w.sea.shore?.add(px,z,.87,.87,2.48)
      if(!low)aqueduct(w,b,px,y,z,r,span,(x+j)%3!==0)
      else{
        b.add('cone_9_0.65','stone','#b3b5a9',px,y-h*.505,z,2.07,h*1.112,2.07)
        for(let c=0;c<4;c++)b.add('pipe_9','stone',c?'#b8b5a9':'#e9d8b0',px,y-h*.21*c-.41,z,1.58+c*.157,.186,1.58+c*.157)
        b.add('cube','stone','#cccdc7',px,y+.05,z,1.58,1.22,1.58)
        if(span){
          arch(b,px+3.14,y-.22,z,3.13,.97,'stone','#d8d4bf',13)
          b.box('stone','#b1c6bd',px+3.14,y+3.13,z,6.28,.54,1.71)
          for(let v=0;v<8;v++)b.box('stone','#d8d8b7',px+v*.815,y+3.6,z+.56,.37,.52,.52)
        }else pillar(b,px,y+.66,z,1.07+r()*2.4,r,true)
      }
      if(j===n-1&&x!==7||span&&j===0&&[102,257].includes(x)){
        const f=low?3.36:3.88
        if(j>0&&!span){
          b.box('stone','#9d9078',px,y+.91,z,1.42,2.34,1.71)
          b.box('stone','#d8c3a2',px,y+1.92,z+.54,1.38,.35,1.59)
          cascade(w,px,y+2.08,z+1.38,.77)
        }else cascade(w,px+3.15,y+f,z+.96,1.4)
      }
    }
    b.flush(g,false)
  }
  if(!low){
    // A spillway cantilevers out of the cliff behind the double jump.
    const b=new Bake(w.m),sluice=group(w.scene,230.74,5.04,-1.916)
    b.add('tile','ashlar','#ddd3c1',.51,-.131,-.249,2.38,.273,1.086)
    for(let side of [-1,1]){
      b.box('ashlar','#d3be96',side*.659,.056,-.216,.155,.249,1.225)
      b.beam('wood','#eed8bc',[.701,-1.39,side*.391],[-.502,-.219,side*.391],.142,'pipe_6')
      b.box('copper','#a76a33',-.475,-.077,side*.391,.058,.364,.129)
    }
    b.box('glass','#43645f',.0,.02,-.165,1.143,.057,.99)
    b.flush(sluice)
  }
  cascade(w,230.74,5.1,-1.61,1.14)
  mill(w,107.1,.71,-4.3,3.8);mill(w,179.3,1.18,-5.45,4.55);mill(w,268.1,4.82,-6.56,5.14)
}
function lock(w){
  const b=new Bake(w.m),archRoot=group(w.scene,282,6.68,0)
  for(let s of [-1,1]){
    const z=s*1.42
    b.add('pipe_8','stone','#d4c4a8',0,3.31,z,.62,6.82,.61)
    for(let j=0;j<=8;j++)b.add('pipe_8','gold',gold,0,.79*j,z,.74,.118,.76)
  }
  b.box('stone','#e7d7c8',0,6.33,0,1.21,.82,3.82)
  b.flush(archRoot)
  const bars=group(archRoot)
  for(let j=-3;j<4;j++){
    b.add('cone_8_0.39','metal','#9c8d6b',0,3.4,j*.35,.15,6.32,.15)
    b.add('cone_8','metal',gold,0,.31,j*.35,.27,.61,.27,PI)
  }
  for(let j=1;j<5;j++)b.box('gold','#c4884a',0,1.27*j,0,.26,.16,2.53)
  b.flush(bars)
  w.dynamic.push(s=>bars.position.y=smooth(s.chimes)*5.27)
  const tower=group(w.scene,BELL,6.68,-.95)
  const rand=seedRandom(321)
  for(let d of [-1,1]){
    pillar(b,d*2.06,0,0,5.4,rand,w.low)
    pillar(b,d*2.06,0,-1.72,5.4,rand,w.low)
    b.box('wood',oak,2*d,5,0,.72,.53,4.25)
    b.add('cone_8','metal',gold,d*2.06,6.5,0,.64,2.58,.64)
    makeFlag(w,tower,d*2.06,7.5,0,1.37,.73,412+d)
  }
  arch(b,0,4.67,-.2,2.08,.58,'stone','#ecd5b4',17)
  b.box('wood',oak,0,5,0,5.41,.5,.43)
  b.add('pipe_24','gold',gold,0,4.61,0,.13,.54,.13)
  b.flush(tower)
  const bell=group(tower,0,4.51,0)
  if(!w.low)castBell(w,tower,bell)
  else{
    let form=lathe([[0,-.02],[.41,-.04],[.45,-.21],[.75,-.31],[.89,-.54],[1.01,-1.8],[1.15,-2.14],[1.35,-2.32],[1.39,-2.48],[1.16,-2.48],[.69,-1.27],[0,-1.06]],10)
    b.add(form,'metal',tint('#ffdc91',1.56),0,0,0)
    b.add('pipe_10','solid',shadow,0,-2.1,0,.091,1.24,.091)
    b.add('orb_18','gold',gold,0,-2.8,0,.53,.53,.53)
    for(let [r,y] of [[.86,-.47],[.94,-.81],[1.098,-2],[1.41,-2.4]])b.add('crown_40_0.019','gold','#c89136',0,y,0,r*2,r*2,r*2,PI/2)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      b.add('cube','lit',tint('#ffe0a2',2.4),cos(a)*.993,-1.42,sin(a)*.993,.19,.21,.19,0,0,PI/4)
    }
    b.flush(bell)
  }
  const glow=halo(bell,0,-2.77,.7,7,'#ff9f3e',.49)
  w.dynamic.push((s,v)=>{
    const rung=s.phase==='return'&&s.t<12
    bell.rotation.z=rung?sin(s.t*4.28)*.77*Math.exp(-s.t*.21):sin((s.ambient??s.time)*1.3)*.052
    const light=rung?.7+.49*sin(s.t*4):.33+.18*sin((s.ambient??s.time)*2)
    // Keep the distant call to the bell. Let the player see the strike
    // face of the clapper through the flare at close quarters.
    glow.material.opacity=light*(w.low||!v?.fixed?1:.042+.958*smooth((v.height-2.11)/9))
  })
}
function jewel(w,p){
  const g=group(w.scene,p.x,p.y,0),b=new Bake(w.m)
  if(p.i===0)g.userData.rider=true
  for(let j=0;j<4;j++){
    const a=j*PI*.5
    for(let sign of [-1,1])b.face('lit',tint(sign<0?'#ffb230':'#fff2a1',3.46),
        [cos(a)*.49,sin(a)*.49,0],[cos(a+PI/4)*.16,sin(a+PI/4)*.16,0],[0,0,sign*.163])
    for(let sign of [-1,1])b.face('lit',tint(sign>0?'#ffcb45':'#fff899',2.56),
        [cos(a)*.49,sin(a)*.49,0],[cos(a-PI/4)*.16,sin(a-PI/4)*.16,0],[0,0,sign*.163])
  }
  b.add('crown_28_0.012','gold',gold,0,0,0,.91,.91,.91)
  b.flush(g,false);halo(g,0,0,0,2.85,'#ffae31',1.18)
  w.dynamic.push(s=>{g.visible=!(s.stars>>p.i&1);g.rotation.y=.46*sin((s.ambient??s.time)*2+p.i);g.rotation.z=sin((s.ambient??s.time)*1.6)*.12;g.position.y=p.y+.13*sin((s.ambient??s.time)*3)+(p.i===0?s.carryHeight:0)})
}
export function landmarks(w){
  const near=[]
  beacons.forEach((x,i)=>near.push(crossing(w,x,i)))
  trials.forEach((p,i)=>near.push(marker(w,p,i)))
  lessons.forEach(p=>near.push(marker(w,p,p.key)))
  arcades(w);lock(w)
  secretData.forEach(p=>jewel(w,p))
  return near
}
