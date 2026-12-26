import * as T from 'three'
import {cottage} from './cottage.js'
import {livingIvy} from './garden.js'
import {headland} from './headland.js'
import {Bake,group,tint,mesh,standard,rope,V,C,halo,lathe,dataGeo} from './forms.js'
import {lands,terrain,levelY,seedRandom,clamp,lerp,smooth,SEA,beacons,windZones,trials,DRUM,BELL,SQUARE,BOX} from './world.js'
const {sin,cos,PI,abs,max,min}=Math,TAU=PI*2
const hue=(a,b,r)=>C(a).lerp(C(b),r)
const slate='#84958b',ropeColor='#735441',gold='#cf8d44',dark='#303a43'
const randomRange=(r,n)=>n*(r()-.5)
// A faceted stone column with eroded, slanted lips, continuous UVs and a darker wet base.
function basalt(n,rand){
  const pos=[],idx=[],uv=[],col=[],rings=[[-.56,.82],[-.4,1],[.35,.94],[.49,.78],[.5,.03]]
  const profile=[]
  for(let i=0;i<n;i++)profile.push([i/n*TAU+rand()*.22,.83+.29*rand(),randomRange(rand,.12)])
  for(let j=0;j<rings.length;j++){
    const [h,r]=rings[j]
    for(let i=0;i<=n;i++){
      const [a,u,z]=profile[i%n],R=u*r*.57
      pos.push(sin(a)*R,h+z*min(1,(j+1)/3),cos(a)*R)
      uv.push(1.7*i/n,h+.5)
      const f=[.27,.43,.93,1,.95][j]
      col.push(f,f,f)
      const k=j*(n+1)+i
      if(j>0&&i>0)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  let g=dataGeo(pos,null,uv,col,idx)
  return g
}
export function pine(b,x,y,z,h,r,low,far=false){
  const tilt=randomRange(r,.17),w=h*(.115+.13*r()),q=.6+r()*.6
  const key=far?'solid':'grass'
  b.add(low?'cone_5_0.08':'cone_7_0.09','solid','#49382d',x+tilt*h*.46,y+h*.46,z,h*.061,h*.96,h*.061,0,0,-tilt)
  if(low||far){
    const n=low?3:5
    for(let i=0;i<n;i++){
      let f=i/n,s=(1-f*.72)*w
      b.add(low?'cone_5':'cone_7','solid',tint(low?['#0e4948','#20644f','#5c9662'][i]:'#1d4139',q*(.88+f*.49)),x+h*tilt*(f*.72+.29),y+h*(f*.69+.3),z,s*1.9,h*(.52-f*.24),s*1.9,.03,r()*5,-tilt)
    }
    return
  }
  const c=hue('#14312c','#517947',r()*.67)
  const n=68
  for(let i=0;i<n;i++){
    const u=i/n,S=(.71+r()*.58),a=2.399*i
    const depth=h*(.14+.855*u),dx=x+tilt*depth,dy=y+depth
    const l=w*(.93-.91*u)*S,ex=cos(a)*l,ez=sin(a)*l
    const rise=(r()*.22-.45+u*.54)*l
    if(i%3===0)b.beam('solid','#392720',[dx,dy,z],[dx+ex*.9,dy+rise,z+ez*.9],h*.009,'pipe_4')
    const t=tint(c,q*(.65+.63*r()+u*.65))
    for(let j=0;j<5;j++){
      const v=j/5
      const px=dx+ex*v,py=dy+rise*v,pz=z+ez*v
      for(let s of [-1,1]){
        const side=s*(.14+.21*(1-v))*S,k=.18+r()*.29
        b.face(key,t,[px-ex*.13,py-h*.014,pz-ez*.13],[px+ex*k,py+rise*k,pz+ez*k],
          [px+ex*k+ez*side,py+rise*k+(.17*r()-.09)*l,pz+ez*k-ex*side],.61)
        b.face(key,t,[px,py,pz],[px+ex*.24,py+rise*.24,pz+ez*.24],
          [px+ex*k+ez*side*.78,py+rise*k+h*(r()-.08)*.047,pz+ez*k-ex*side*.78],.78)
      }
    }
  }
}
function meadow(b,x,y,z,size,r,low,c){
  const blades=low?4:12
  for(let i=0;i<blades;i++){
    const a=r()*TAU,base=x+.17*r()*cos(a),zz=z+r()*.18*sin(a)
    const h=size*(.47+r()*.67),w=size*(low?.21:.067),s=h*(.22+r()*.63)
    const tinting=tint(c,r()*.75+.57)
    const sx=sin(a)*w,sz=-cos(a)*w
    b.face('grass',tinting,[base+sx,y,zz+sz],[base-sx,y,zz-sz],[base+cos(a)*s+.055,y+h,zz+sin(a)*s],.25)
  }
}
function fern(b,x,y,z,size,r){
  for(let j=0;j<7;j++){
    let a=j*2.39,dx=cos(a),dz=sin(a),L=size*(r()*.5+.58)
    const at=(u,w)=>[x+L*(u*dx+w*dz),y+L*(u*1.11-u*u*.85),z+L*(u*dz-w*dx)]
    b.face('grass','#6d9145',at(0,-.03),at(0,.03),at(1,0))
    for(let i=1;i<8;i++){
      const t=.106*i
      for(let s of [-1,1])b.face('grass',hue('#347044','#97ac3f',r()),at(t,0),at(t+.15,0),at(t+.17,s*sin(t*PI)*.168),.54)
    }
  }
}
function flower(b,x,y,z,color,size,r,low){
  let dx=randomRange(r,.15),a=r()*PI
  b.face('grass','#86a44a',[x-.021,y,z],[x+.02,y,z],[x+dx,y+size,z],.46)
  b.face('grass','#859540',[x,y+size*.23,z],[x,y+size*.45,z],[x-.14,y+size*.4,z+.054],.51)
  if(low){b.add('rock_0','solid',color,x+dx,y+size,z,.135,.136,.13);return}
  const R=size*.17,px=x+dx,py=y+size
  for(let j=0;j<5;j++){
    const t=j*TAU/5+a
    b.face('grass',color,[px+R*cos(t-.86),py+R*sin(t-.86)*.59+.025,z+R*sin(t-.86)],[px+R*cos(t+.86),py+R*sin(t+.86)*.59+.025,z+R*sin(t+.86)],[px,py,z],1)
  }
  b.add('rock_0','solid','#ffcd51',px,py+.025,z,.051,.043,.048)
}
function house(b,x,y,z,q,r,low){
  const h=q*(.98+r()*.53)
  b.box('stone',tint('#d6bca2',1.69),x,y+h/2,z,q,h,q*.78)
  for(let s of [-1,1]){
    b.box('solid','#743930',x+s*q*.266,y+h+.201*q,z,q*.805,q*.094,q*.92,0,0,-s*.66)
    b.box('solid','#47342c',x+s*q*.458,y+h*.5,z+q*.41,q*.074,h,q*.078)
    if(!low)for(let j=0;j<3;j++)b.box('wood','#eee1be',x,y+j*h*.5,z+q*.408,q,q*.061,q*.059)
  }
  b.box('wood','#89909a',x,y+h,z,q*.67,q*.67,q*.771,0,0,PI/4)
  b.box('solid','#4d3330',x+q*.24,y+h*1.2,z-q*.14,q*.19,q*.65,q*.18)
  for(let a=0;a<2;a++)for(let c=0;c<3;c++){
    const dx=x+(c-1)*q*.28,dy=y+h*(.24+a*.48)
    b.box('solid','#251c25',dx,dy,z+q*.414,q*.183,h*.27,.09)
    b.box('lit',tint('#ff9f44',2.4),dx,dy,z+q*.431+.048,q*.112,h*.18,.04)
  }
}
function wooden(b,p,w,r,low){
  const n=Math.ceil(w/.46),raft=p.kind==='raft',loft=p.kind==='loft'
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n-w/2,wide=w/n*.958
    b.box('wood',tint('#ffe1b0',1.58+r()*.8),x,-.1+randomRange(r,.037),0,wide,.185,2.4+r()*.21,0,randomRange(r,.036),0)
    if(!low)for(let s of [-1,1])b.add('pipe_7','gold',gold,x,.011,s*.94,.053,.026,.053)
  }
  for(let s of [-1,1]){
    b.add('pipe_10','wood','#fff3d8',0,-.32,s*.88,.37,w+.26,.37,0,0,PI/2)
    for(let j of [-1,1]){
      const x=(w/2-.23)*j,z=s*.95
      if(raft||loft){
        for(let m=0;m<4;m++)b.add('crown_12_0.039','solid','#a08059',x+m*.035,-.32,z,.411,.411,.4,0,PI/2)
        if(loft){
          const top=[x*1.45,4.85,-2]
          rope(b,'solid',ropeColor,[x,-.28,z],top,.12,.057,4)
          b.add('pipe_8','gold',gold,x,.08,z,.17,.18,.17)
          if(s===-1)b.add('pipe_8','wood','#e6d7c7',top[0],-1,top[2],.21,12,.21)
        }
      }else{
        b.add('pipe_9','wood','#ede1d4',x,-3.23,z,.34,7.96,.34)
        for(let m=0;m<4;m++)b.add('pipe_9','solid','#8d704e',x,.36+.061*m,z,.38,.055,.38)
      }
    }
    if(!loft&&!raft)rope(b,'solid',ropeColor,[-w/2+.23,.41,s*.95],[w/2-.23,.41,s*.95],.41,.047)
    if(loft)b.box('wood','#ebe4d2',0,4.76,-2,w*1.72,.22,.23)
  }
}
function grounded(b,p,w,r,low,forms,air){
  const h=p.kind==='home'?1.76:p.y-SEA+1.2,D=p.kind==='home'?4.52:3.84
  const count=Math.max(5,Math.ceil(w/.93))
  const stone=(...args)=>b.add(low?'cube':forms[Math.floor(r()*forms.length)],...args)
  const mainC=low?'#71828c':'#c6cbd6'
  b.box('stone',mainC,0,-h*.5-.17,-.12,w-.15,h-.2,D-.87,0,0,0,max(1,w/4))
  for(let s of [-1,1])for(let j=0;j<count;j++){
    let x=-w/2+(j+.5)*w/count,q=w/count,z=s*(D*.391+r()*.076)
    const height=h*(.86+r()*.32),col=tint(mainC,.78+r()*.57)
    stone('stone',col,x,-height*.5-.29,z,q*(1.15+r()*.46),height,.78+1.14*r(),randomRange(r,.043),r()*2.8,randomRange(r,.13),1.22)
    if(!low){
      for(let i=0;i<2;i++){
        const sz=.43+r()*.47
        stone('stone',tint('#c6d0ce',.55+.71*r()),x+r()*.48,-height*(.15+.85*r())-.35,z+s*.26,.65+sz,sz*2.53,sz,randomRange(r,.34),r()*1.7,.063)
      }
    }
  }
  const slabs=Math.round(w/.91)
  const cap=low?'cube':'tile'
  for(let i=0;i<slabs;i++){
    const x=-w/2+(i+.5)*w/slabs
    for(let a=0;a<(low?1:3);a++){
      const z=low?0:D/3*(a-1),c=low?tint('#88a58c',.81+r()*.4):tint('#eddfca',.72+r()*.46)
      b.add(cap,low?'stone':'paving',c,x,-.205-r()*.026,z,w/slabs-.009,.431,low?D:D/3+.01,.01*r(),.021*r(),randomRange(r,.045))
      if(!low&&a===1&&r()>.39){
        b.box('gold','#a57647',x,.012,z+.43,w/slabs-.04,.021,.029)
        if(i%3===0)b.box('gold','#c4a365',x,.016,z+.175,.157,.016,.157,0,PI/4)
      }
    }
    for(let s of [-1,1]){
      const z=s*(D*.41+.022*r()),q=.61+r()*.55
      b.add(low?'cube':'rock_1','moss',low?'#91b153':tint('#c4e574',.91+.6*r()),x,-.17,z,1.32*q,.45+q*.14,1.02*q,0,r()*.8,randomRange(r,.12))
    }
  }
  if(!low){
    for(let i=0;i<w*6;i++){
      const size=.02+r()**2*.19,z=(.52+r()*1.12)*(r()>.5?1:-1)
      b.add('rock_0','solid',hue('#4c5458','#b0af98',r()),randomRange(r,w),.007,z,size,.48*size,size*1.24,r()*.3,r()*TAU,.07)
    }
  }
  for(let i=0;i<w*(low?5:27);i++){
    let x=randomRange(r,w-.11),z=(.71+r()*(D*.5-.69))*(r()>.43?1:-1)
    const lawn=.45+sin(.95*x+z+.46*sin(x*1.26))*.4
    const h=(z>.24?.16:.33)*(.18+r()*.8+lawn*.92)
    const color=hue('#235d41','#e2c749',clamp(lawn*.51+r()*.38,0,1))
    meadow(b,x,.021,z,max(h,.036),r,low,color)
    if(r()<.15)flower(b,x,.024,z,['#f83918','#eda037','#f8ead1','#ee4b32'][Math.floor(r()*4)],h+.12,r,low)
  }
  for(let i=0;i<w*1.9;i++){
    const x=randomRange(r,w-.2),z=D*.5+.22,H=Math.min(h,(.24+r()**2*2.2))
    if(low){b.add('cone_4','solid','#436f3d',x,-H*.5,z,.12,H,.12,0,0,PI);continue}
    livingIvy(b,x,.047,z,H,Math.round(x*7934+172*i+917*p.i))
    if(i%5===0)fern(b,x,0,z-.45,.3+r()*.27,r)
  }
  const trees={0:[[-5.9,3.4],[-4.63,2.7],[5.63,1.69]],1:[[-1.6,2.5],[3.1,1.12]],3:[[-3.1,4.3],[-2.11,2.93],[3.6,1.6]],5:[[1.2,2.24]],7:[[1.4,3.76],[2.3,2.12]],9:[[-2.75,2.5],[3.47,4.3]],11:[[-4,3.8],[-3.27,2.74],[-1,1.33]],13:[[2.12,3.36],[3.23,2.37]],14:[[-1.3,2.7]],15:[[-1.7,1.95],[1.69,3.6],[2.72,2.8]],17:[[4.7,3.14]],21:[[-4,3.81],[4,2.45]],22:[[-2.1,2.97]],23:[[-2.7,3.4],[-1.7,2.36]],24:[[-3.4,2.6],[5,3.64],[5.9,2.18]]}
  for(const [x,H] of trees[p.i]||[])pine(b,x,.04,-D*.39,H,r,low)
  if(p.i===0){
    // The houses and their festoon lights travel with the first ledge.
    for(let i=0;i<4;i++){
      const xx=-4.45+i*1.16,q=.884+r()*.115
      if(low)house(b,xx,.028,-1.43,q,r,true)
      else{
        const [cx,cy,cz]=cottage(b,xx,.033,-1.43,q,q*(1.17+.36*r()),i)
        air.chimneys.push([cx+p.x,cy,cz])
      }
    }
    for(let i=0;i<2;i++){
      const x=i?-4.89:4.9
      b.add('pipe_9','wood','#e4d9be',x,1.1,-1.41,.109,2.27,.11)
    }
    rope(b,'solid',ropeColor,[-4.89,2.17,-1.41],[4.9,2.17,-1.41],1.29)
    for(let i=0;i<23;i++){
      let f=i/22
      b.add('rock_0','lit',tint(i%3?'#ffc65c':'#b4fdf1',3.8),lerp(-4.89,4.9,f),2.09-sin(f*PI)*1.29,-1.41,.1,.125,.1)
    }
  }
}
export function makeIsland(w,p){
  const {low,m,scene}=w
  const r=seedRandom(48735+p.i*477)
  const g=group(scene,p.x,p.y,0);g.name='land '+p.i
  const b=new Bake(m)
  if(!w.forms)w.forms=Array.from({length:7},()=>basalt(8,r))
  if(['dock','raft','loft','lift'].includes(p.kind))wooden(b,p,p.w,r,low)
  else grounded(b,p,p.w,r,low,w.forms,w.air)
  b.flush(g)
  if(p.i===0){
    // Before the tide rises a skirt of wet basalt extends through the foam.
    // As the back breaks the surface, it closes the gap under the island.
    const skirt=group(g,0,-1.02,0)
    b.box('stone','#646a73',0,-2.1,0,p.w-.24,4.2,3.66,0,0,0,3)
    for(let i=0;i<21;i++){
      const x=(i-10)*p.w/21
      const depth=3.69+r()*.65
      for(let side of [-1,1])b.add(low?'cube':w.forms[i%7],'stone',tint('#818c95',.81+r()*.31),
        x,-depth*.5,side*(1.78+r()*.16),1.04,depth,1.09+.39*r(),0,2*r(),.07*(r()-.5),1.35)
    }
    b.flush(skirt)
    w.dynamic.push(s=>{
      const lift=s.rise>0?smooth((s.t-2.06)/1.67):0
      skirt.scale.y=1-lift*.96;skirt.visible=lift<1
    })
  }
  return g
}
export function makeStacks(w){
  const {low,scene,m,forms}=w
  const r=seedRandom(493)
  const layers=[]
  const ridge=[
    [-36,-51,9,8],[-22,-34,13,9],[21,-35,5,9],[36,-49,13,5],[53,-22,8,6],
    [65,-42,12,10],[72,-46,5,5],[88,-35,8,6],[97,-31,15,8],[107,-43,6,9],
    [128,-28,5,5],[135,-46,9,5],[148,-31,17,8],[173,-36,11,14],[186,-40,7,7],
    [211,-35,13,9],[233,-34,13,5],[252,-47,9,9],[274,-42,11,8],[284,-33,15,7],[311,-41,13,7],[335,-29,10,7]
  ]
  for(let i=0;i<ridge.length;i++){
    let [X,Z,H,W]=ridge[i]
    if(!low){
      layers.push(headland(w,X,Z,H,W,i,[1,4,8,12,15,19,21].includes(i),house))
      continue
    }
    const g=group(scene,X,SEA,Z)
    const b=new Bake(m)
    const n=low?6:11
    for(let j=0;j<n;j++){
      const u=j/n*TAU,X=cos(u)*W*.39,z=sin(u)*W*.39
      const h=H*(.25+r()*.61),q=W*(.37+r()*.37)
      b.add(forms[j%forms.length],'stone',low?'#475a6b':tint('#818b98',.73+r()*.48),X,h*.46-.4,z,q,h,q,randomRange(r,.17),r()*PI,randomRange(r,.2),2.82)
      b.add('rock_0','moss',low?'#405963':'#658868',X,h*.89,z,q*.65,q*.36,q*.64,r()*.31,r()*3,.04)
      if(j%3===1)pine(b,X,h*.83,z,H*.17,r,true,true)
    }
    b.add(forms[3],'stone',low?'#768d92':'#a8b0af',0,H*.46-.56,0,W,H,W,.07,r()*PI,.021,2.8)
    b.add('rock_1','moss',low?'#528372':'#92ac7f',0,H*.88,0,W*.79,.22*H,W*.86,0,r()*PI,.05,1.9)
    const village=[1,4,8,12,15,19,21].includes(i)
    for(let j=0;j<(low?11:96);j++){
      let a=r()*TAU,rad=.34*W*Math.sqrt(r())
      pine(b,rad*cos(a),H*.89-rad*.057,rad*sin(a),.65+Math.pow(r(),2)*2.61,r,low,true)
    }
    if(village){
      const h=3.1+3.5*r()
      b.add('cone_10_0.71','stone','#efdec2',0,H*.9+h*.5,0,2.34,h,2.34)
      b.add('pipe_10','gold','#5d4540',0,H*.9+h,0,2.22,.23,2.22)
      b.add('pipe_10','lit',tint('#ffae4c',5.5),0,H*.9+h+.54,0,1.41,.91,1.41)
      b.add('cone_10','solid','#8c3a20',0,H*.9+h+1.86,0,2.16,1.94,2.16)
      for(let j=0;j<7;j++){
        let a=j*TAU/7
        b.add('pipe_5','gold','#714c30',.79*cos(a),H*.9+h+.54,.79*sin(a),.062,1,.062)
      }
      for(let z=-1;z<=1;z++)house(b,z*1.21,H*.92,1.18,1.12+r()*.12,r,true)
    }
    b.flush(g,false);layers.push(g)
  }
  return layers
}
