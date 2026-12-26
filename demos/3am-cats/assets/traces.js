import * as T from './three.module.min.js';
import {vec,step,sin,cos,PI,bearing} from './shapes.js';
import {breeds,roomAt} from './walk.js';
export const leads={
  luca:[
    {title:'Brass and gears',p:[-1.89,1.92,-4.995],go:[-1.886,-4.08],clip:'clock',gain:.129,detail:'Tick. Tick. Always the same gap. The scratch slips in between.'},
    {title:'Hearth',p:[3.001,.441,-2.6],go:[2.231,-2.63],clip:'amb',gain:.78,detail:'The timber sighs as it cools. The faster sound came from the clock wall.'}
  ],
  cosmo:[
    {title:'Cold glass',p:[3.736,1.184,2.847],go:[2.713,2.817],clip:'whisker',gain:1.69,detail:'Cold air slides straight down the window. Nothing interrupts it.'},
    {title:'Door jamb',p:[.84,.493,.182],go:[.628,.849],clip:'door',gain:.261,detail:'Warm air from the hearth, slow and even. At the grille it comes in bursts.'}
  ],
  taco:[
    {title:'Three bowls',p:[-4.475,.063,-.41],go:[-4.481,-.977],clip:'purr',gain:.521,detail:'Dinner, then Luca. He checked all three bowls before bed.'},
    {title:'Washed dishes',p:[-7.493,.932,-3.03],go:[-6.932,-3.311],clip:'scent',gain:.456,detail:'Soap on human hands. That trace is much older than the one by the oats.'}
  ]
};
export function traces(scene,walk,night){
  // A short spatial memory: old prints are recycled, never kept in storage.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff';c.shadowColor='#fff';c.shadowBlur=4;
  for(let [x,y,w,h]of [[32,39,13,10],[15,26,4,6],[27,17,4,6],[38,17,4,6],[49,26,4,6]]){
    c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill();
  }
  const paws=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(canvas),depthWrite:false,transparent:true,opacity:.66,blending:T.AdditiveBlending
  }),128);
  paws.frustumCulled=false;scene.add(paws);
  const obj=new T.Object3D(),ink=new T.Color(),last={},prints=[];
  const history={luca:[],taco:[],cosmo:[]};
  const near=[];
  function add(){
    const id=night.cat,p=walk.p,t=night.time;
    if(walk.jumping||p.ledge||id==='taco')return;
    let prev=last[id];
    const d=prev?Math.hypot(p.x-prev.x,p.z-prev.z):0;
    if(!prev||d>1.35){last[id]={x:p.x,z:p.z,step:1};return}
    if(d<.153)return;
    const a=bearing(p.x-prev.x,p.z-prev.z);
    let x=p.x+cos(a)*prev.step*.041,z=p.z+sin(a)*prev.step*.041;
    prints.push({t,x,z,a,id});if(prints.length>128)prints.shift();
    last[id]={x:p.x,z:p.z,step:-prev.step};
  }
  function tick(){
    add();near.length=0;
    const t=night.time;
    while(prints.length&&t-prints[0].t>68)prints.shift();
    paws.visible=night.cat==='taco';
    if(!paws.visible)return;
    let i=0,dist={};
    for(let e of prints){
      const age=t-e.t,life=1-step(0,68,age);
      obj.position.set(e.x,.021,e.z);obj.rotation.set(-PI*.5,-e.a,0,'YXZ');
      obj.scale.setScalar(.081+age*.00063);obj.updateMatrix();
      paws.setMatrixAt(i,obj.matrix);
      ink.set(breeds[e.id].tint).multiplyScalar(life*.77);paws.setColorAt(i++,ink);
      let d=Math.hypot(walk.p.x-e.x,walk.p.z-e.z);
      if(d>.84&&d<2.761&&age<53&&(!dist[e.id]||d<dist[e.id].d)&&roomAt(e.x,e.z)===roomAt(walk.p.x,walk.p.z)){
        dist[e.id]={d,pos:[e.x,.126,e.z],id:e.id,age};
      }
    }
    paws.count=i;paws.instanceMatrix.needsUpdate=true;
    if(paws.instanceColor)paws.instanceColor.needsUpdate=true;
    for(let e of Object.values(dist))near.push(e);
  }
  function record(id,lead){
    if(!history[id].includes(lead.title))history[id].push(lead.title);
  }
  function clear(){
    prints.length=0;
    for(let id of Object.keys(history)){history[id].length=0;delete last[id]}
  }
  return {clear,record,tick,paws,history,near,prints};
}
