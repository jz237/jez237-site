// One occupant. The player's pillow view is from the near side of this
// same bed. Only the head is hidden in first person; the quilt still moves.
import * as T from './three.module.min.js';
import {model,group,vec,clamp,mix,step,sin,cos,PI} from './shapes.js';
import {knocks} from './sound.js';
const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const span=(x,a,b,c,d)=>step(a,b,x)*(1-step(c,d,x));
const tilt=.004;
// Precompute the drape and first partials on the original chart. The
// vertices move in the room itself: shadows, reflections and the indexed
// triangles used by the paw solver all see the new positions.
function shape(x,z,h,cloth){
  const body=span(x,-3.019,-2.749,-1.599,-1.152);
  const u=z-2.819-.061*sin(5.36*x+.26);
  const edge=step(2.269,2.516,z)*step(3.276,2.992,z)*step(.655,.756,h);
  const side=bell(u,0,.292);
  const trunk=bell(x,-2.496,.455),knee=bell(x,-1.807,.249),foot=bell(x,-1.352,.149);
  const lift=side*(.042+.125*trunk+.079*knee)+.058*foot*bell(u,.023,.215);
  const pinch=.017*sin(23*u+11*x)*bell(Math.abs(u),.262,.089);
  // Breathing changes the thorax first. Shoulders and crooked knees
  // move to one side when the weight turns through the hip.
  const amplitude=body*edge;
  const base=amplitude*(lift+pinch);
  const lung=amplitude*trunk*side;
  const roll=amplitude*(.146*trunk*(bell(u,.114,.218)-.781*bell(u,-.118,.215))-.075*knee*u*side*5.5+.019*sin(x*21+u*16)*side);
  const start=amplitude*side*bell(x,-2.694,.286);
  // Permanent pull on the eiderdown near the foot and a different set
  // of buckles at the shoulder, without lowering a cat through a seam.
  let rumple=cloth?step(.598,.781,h)*bell(x,-1.555,.339)*bell(z,3.339,.628):0;
  rumple*=.029*sin(22*x+8.4*z+.74*cos(14*z))+.013*sin(9.7*x-24.6*z);
  const shrug=amplitude*(.024*sin(23*u+2*x)*trunk+.016*sin(22*x-6*u)*knee);
  return [base,lung,roll,start,rumple,shrug];
}
function folds(geo,cloth){
  const pos=geo.attributes.position,normal=geo.attributes.normal;
  const data=[],ix=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    if(x< -3.02||x> -1.02||z<2.232||z>4.33||y<.599)continue;
    if(!cloth&&(x> -2.631||y<.709))continue;
    const a=shape(x,z,y,cloth),b=shape(x+tilt,z,y,cloth),c=shape(x,z+tilt,y,cloth);
    if(!a.some(v=>Math.abs(v)>.00001))continue;
    ix.push(i);data.push(y,normal.getX(i),normal.getY(i),normal.getZ(i));
    for(let k=0;k<6;k++)data.push(a[k],(b[k]-a[k])/tilt,(c[k]-a[k])/tilt);
  }
  const coef=new Float32Array(data);
  pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
  geo.computeBoundingSphere();geo.boundingSphere.radius+=.391;
  return (stimulus)=>{
    const xyz=pos.array,n=normal.array;
    for(let k=0,j=0;k<ix.length;k++){
      const index=3*ix[k];
      let y=coef[j++],x=coef[j++],Y=coef[j++],z=coef[j++];
      for(let d=0;d<6;d++){
        const w=stimulus[d];
        y+=w*coef[j++];x-=Y*w*coef[j++];z-=Y*w*coef[j++];
      }
      xyz[index+1]=y;
      const scale=127/Math.max(.01,Math.sqrt(x*x+Y*Y+z*z));
      n[index]=Math.round(x*scale);n[index+1]=Math.round(Y*scale);n[index+2]=Math.round(z*scale);
    }
    pos.needsUpdate=normal.needsUpdate=true;
  };
}
function dreamer(scene,material){
  const person=group(scene);person.name='On the pillow';person.userData.reflect=true;
  const head=group(person);
  const skin='#b07962',rim='#9b5946',shade='#743d35',brown='#422920',warm='#63382b';
  model(head,({ball,cord,add})=>{
    // Local axes: nose +z, chin -y. The face turns into the pillow.
    ball(skin,0,.008,0,.084,.111,.087);
    ball(skin,0,-.047,.021,.073,.071,.067);
    ball(skin,0,-.096,.054,.039,.023,.029);
    ball(skin,0,-.024,.083,.012,.037,.017,[.275,0,0]);
    ball('#ac715d',0,-.045,.098,.013,.012,.011);
    for(let s of [-1,1]){
      ball(skin,s*.029,-.042,.059,.039,.026,.019);
      ball(rim,s*.079,-.029,-.003,.015,.031,.019,[.23,0,.13*s]);
      ball(shade,s*.091,-.025,-.003,.005,.018,.012);
      cord(skin,[[.09*s,-.047,-.014],[.092*s,-.011,-.019],[.088*s,-.006,.007],[.094*s,-.022,.009]],.004,14,6);
      cord('#613531',[[.013*s,-.022,.087],[.029*s,-.023,.083],[.047*s,-.019,.074]],.0013,12,4);
      cord(brown,[[.014*s,-.003,.088],[.029*s,.004,.083],[.053*s,.002,.071]],.0027,15,5);
    }
    cord('#895048',[[-.023,-.073,.081],[.001,-.074,.083],[.023,-.073,.081]],.0017);
    ball(brown,0,.031,-.021,.095,.107,.093,[-.073,.02,0]);
    ball(brown,0,-.032,-.062,.079,.061,.054);
    // Curved brown tufts, parting along a soft off-centre crown.
    for(let i=0;i<303;i++){
      const a=i*2.399963+.168,t=.061+.875*(i*.607691%1);
      const p=[],r=i%4===0?.0014:.00295;
      for(let j=0;j<7;j++){
        const v=j/6,f=a+.32*v+.059*sin(i+6*v);
        const l=t*(1.398-.493*cos(a))+.466*v;
        const w=1.032+.064*sin(i*5.711)*sin(v*3.14);
        p.push([.097*sin(l)*sin(f)*w,.029+.112*cos(l)*w,-.021+.095*cos(f)*sin(l)*w]);
      }
      cord(i%11===0?'#87634a':i%4===0?warm:i%2?'#4f3226':'#35251f',p,r,7,4);
    }
    // The dark hem of the nightshirt at the collar.
    ball('#354358',0,-.126,-.031,.105,.061,.106);
  },material).name='Hair and cheek';
  const hand=group(person);
  model(hand,({ball,cord,add})=>{
    ball('#465970',-.092,-.035,.018,.129,.051,.072,[-.19,-.048,.158]);
    for(let j=0;j<4;j++){
      const low=j===3?.013:0;
      const width=.0089-.00065*j,z=.019*(j-1.42);
      const start=.022-.005*j;
      const x=.105-(j===3?.025:j===2?.006:j===0?.013:0);
      cord(skin,[[start,0,z],[.056,.001,z],[x-.011,-.006-low,z+.003],[x,-.031-low,z+.006]],width,13,8);
      ball(skin,x,-.031-low,z+.006,width*.986,width,width);
      ball('#be8877',x-.009,-.006-low,z+.005,.0055,.003,.0057);
    }
    ball(skin,.023,-.012,.001,.046,.022,.042);
    ball(skin,-.016,-.023,.002,.03,.024,.038);
    cord('#bc8873',[[.012,-.022,-.029],[.044,-.031,-.042],[.061,-.043,-.037]],.0106);
    for(let i=0;i<5;i++)cord('#778498',[[-.067+i*.005,.014,-.015],[-.064+i*.005,.017,.018],[-.061+i*.005,.006,.05]],.0012,8,4);
  },material).name='Folded hand';
  return {person,head,hand};
}
export function sleeper(scene,roots,material){
  const panels=roots.bed.children.filter(o=>/ · (quilt|linen)$/.test(o.name));
  const change=panels.map(o=>folds(o.geometry,o.name.endsWith('quilt')));
  const {head,hand,person}=dreamer(scene,material);
  const current=new Float32Array(6),last=new Float32Array(6);last[0]=-1;
  const sheet=panels.find(o=>o.name.endsWith('linen')).geometry.attributes.position;
  const grip=[];
  for(let k=0;k<sheet.count;k++)if(sheet.getX(k)>-2.824&&sheet.getX(k)<-2.672&&sheet.getY(k)>.778&&Math.abs(sheet.getZ(k)-3.005)<.075)grip.push(k);
  function edge(x,z){
    let nearest=.899;
    for(const k of grip){
      const distance=Math.hypot(x-sheet.getX(k),z-sheet.getZ(k));
      nearest=Math.max(nearest,sheet.getY(k)-.477*distance);
    }
    return nearest;
  }
  let phase=0,disturb=0,press=0,trace=0,shift=0,alarm=0,turn=0,shiver=0;
  let nudge=0,weight=false,impact=0;
  function flinch(size){nudge=0;impact=clamp(size);disturb=Math.max(disturb,.573*impact)}
  function reset(){weight=false;impact=nudge=0;phase=disturb=press=trace=shift=alarm=turn=shiver=0}
  function update(dt,clock,quiet,elapsed=-1,occupied=false){
    const movie=elapsed>=0;
    if(!quiet)phase+=dt;
    const cycle=1.484*phase+.112*sin(.431*phase);
    const breathe=quiet?0:(sin(cycle)-.183*sin(2*cycle+.4))*.0091;
    const roll=quiet?0:span((phase+4.7)%29.91,10.1,12.35,19.41,22.21);
    alarm=0;let jerk=0;
    if(movie)for(let i=0;i<4;i++){
      const t=elapsed-knocks[i];if(t<0)continue;
      alarm++;
      const weight=[.24,.371,.668,1][i];
      jerk+=weight*Math.exp(-3.33*t)*sin(t*11.21);
      if(i===1)press=Math.max(press,.61);
      if(i===3)disturb=1;
    }
    if(occupied&&!weight)flinch(.618);
    weight=occupied;
    if(impact>0&&!movie){
      nudge+=dt;jerk+=impact*Math.exp(-2.04*nudge)*sin(nudge*7.16);
      if(nudge>3.51)impact=0;
    }
    if(occupied)press=Math.min(1,press+.85*dt);
    trace=quiet?0:Math.max(trace,press);
    shiver=quiet?0:jerk;
    if(!quiet)shift=Math.max(shift,.086*alarm,disturb*.573);
    turn=quiet?0:clamp(.92*roll+.36*shiver+.55*shift);
    current.set([1,breathe,turn,.143*shiver,trace,quiet?0:shift]);
    if(current.some((v,i)=>v!==last[i])){
      for(const bend of change)bend(current);last.set(current);
    }
    // During the first-person account the viewer occupies this head.
    // At the other times a covered head turns on the actual pillow.
    person.visible=!movie;
    head.position.set(-2.978+.024*turn,.994+breathe*.318+.095*shiver,2.803+.072*turn);
    head.rotation.set(.101+.156*turn,3.073-.37*turn,1.499+.047*turn,'ZXY');
    const x=-2.766+.016*turn,z=3.002+.012*turn;
    hand.position.set(x,edge(x+.028,z)+.022+.043*Math.max(0,shiver),z);
    hand.rotation.set(-.116-.143*turn,.167,.066-.073*turn);
  }
  function state(){return {breath:current[1],turn,jerk:shiver,reactions:alarm,crease:trace,shift:current[5],bedside:person.visible}}
  return {update,reset,flinch,state,person,head,hand};
}
