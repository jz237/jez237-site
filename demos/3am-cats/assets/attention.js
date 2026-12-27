// Opportunities, not a playlist. Only companions at rest in exploration
// can be distracted. Nothing here moves a root, spends a clue or steers.
import {clamp,step,sin} from './shapes.js';
export function curiosity(id,reduced){
  let state,wait,kind,phase,angle,lift,span;
  const bag=id==='luca'?['squint','squint','ceiling','jolt','follow']:
    id==='cosmo'?['ceiling','follow','slow','slow','jolt']:['follow','jolt','jolt','ceiling','slow'];
  function random(){
    state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;
  }
  function reset(seed=Math.random()*4294967295){
    state=(seed>>>0)^Math.imul(id.charCodeAt(0),147931);
    wait=3.25+random()*6;kind=null;phase=0;angle=lift=0;span=1;
  }
  reset();
  function tick(c,dt,allowed,relative){
    const head=c.skull,info=head.userData;
    info.fixX=info.fixY=info.sleep=0;
    if(reduced)return;
    const m=c.root.userData.mood;
    if(!allowed||!m||m.alert>.046||m.listening||m.groom>.02||m.stretch>.02||m.lick>.02||m.pause>.07){
      if(kind)wait=2.52+random()*4.927;
      kind=null;info.reaction=null;return;
    }
    if(!kind){
      wait-=dt;
      if(wait>0)return;
      kind=bag[Math.floor(random()*bag.length)];
      span=(kind==='jolt'?.714:kind==='ceiling'?2.74:1.477)*(.8+.44*random());
      phase=0;angle=(random()<.5?-1:1)*(.338+.479*random());
      if(kind==='squint'||kind==='slow')angle=clamp(relative,-.34,.34);
      lift=kind==='ceiling'?-.42:kind==='follow'?.24:-.06;
    }
    phase+=dt;
    const u=phase/span;
    if(u>=1){
      wait=4.58+10.19*random();kind=null;info.reaction=null;return;
    }
    const pop=kind==='jolt',slow=kind==='slow'||kind==='squint';
    const gate=(a,b,c,d)=>step(a,b,u)*(1.-step(c,d,u));
    const eyes=gate(0,.056,.709,.946);
    const neck=gate(pop?.032:.074,pop?.156:.292,.722,1);
    const target=angle+(kind==='follow'?.286*sin(4.212*u):0);
    info.fixX=eyes*clamp(.367*target-.219*neck*target,-.29,.29);
    info.fixY=-eyes*lift*.67;
    info.sleep=slow?gate(.201,.475,.518,.88)*(kind==='squint'?.548:.938):0;
    if(info.sleep)c.blink.scale.y=Math.max(.042,c.blink.scale.y*(1.-info.sleep));
    head.rotation.y+=neck*target;
    head.rotation.x+=neck*lift;
    head.rotation.z+=neck*(kind==='ceiling'?-.129:.049)*Math.sign(target);
    const ears=head.getObjectsByProperty('name','Pinna');
    for(let i=0;i<2;i++){
      const side=i===0?1:-1;
      ears[i].rotation.z+=side*neck*(kind==='squint'?.531:pop?.251:0);
      ears[i].rotation.y+=target*gate(i===0?.021:.063,.171,.634,.913)*.47;
    }
    if(pop){
      const startle=gate(.019,.115,.189,.56);
      head.position.z-=startle*.029;head.position.y+=startle*.016;
      c.tail.rotation.z+=.411*startle*Math.sign(angle);
    }
    info.reaction={kind,phase:u,gaze:info.fixX};
  }
  return {reset,tick};
}
