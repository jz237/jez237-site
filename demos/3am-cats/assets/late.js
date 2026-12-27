// The lamps and their projection use one trajectory and one clock.
import * as T from './three.module.min.js';
import {group,mesh,model,glow,unlit,clamp,sin,cos,PI,step} from './shapes.js';
import {roadLight} from './relight.js';
export function stragglers(scene){
  const streets=[[.38,-5.6,0],[3.8,3.11,-PI/2],[-8.2,-2.99,PI/2]];
  const road=group(scene),car=group(road);
  car.name='Far road';road.name='Street lanterns';car.visible=false;
  model(car,({box,ball,add})=>{
    box('#101b28',0,.45,0,3.86,.56,1.46);
    ball('#233348',-.25,.718,0,1.491,.578,.676);
    box('#0a1117',0,.39,0,4.01,.107,1.49);
    box('#2f4154',-.09,.596,.737,3.019,.036,.018);
    box('#39475a',-.073,.829,.684,2.137,.163,.019,[-.263,0,.031]);
    box('#16212b',-.343,.801,.706,.063,.411,.051);
    box('#1b3344',1.074,.743,.691,.256,.068,.216);
    for(let i=0;i<2;i++)box('#556479',-.914+1.203*i,.559,.749,.178,.029,.018);
    box('#71829a',-.313,1.267,0,1.67,.046,1.29);
    for(let s of [-1,1]){
      ball('#09101a',s*1.237,.184,.558,.315,.324,.227);
      ball('#31404b',s*1.237,.191,.739,.181,.181,.032);
      const rim=new T.TorusGeometry(.224,.018,6,21);
      // Wheel wells, hubcaps and snow clinging to the lower sill.
      ball('#172434',s*1.237,.191,.778,.105,.105,.029);
      ball('#66788b',s*1.237,.191,.817,.052,.052,.019);
      add(rim,'#293644',s*1.237,.191,.747);
      box('#253444',.849*s-.19,.881,.613,1.13,.314,.012);
      box('#365269',-.19,.894,.694,.084,.384,.026);
      box('#081220',-.137,.729,.697,2.277,.044,.084);
    }
    box('#495970',1.397,.787,0,1.034,.033,1.367,[-.03,0,-.138]);
    ball('#e9c785',1.89,.536,.673,.138,.073,.124);
    ball('#af1912',-1.926,.579,.684,.095,.088,.08);
  },unlit);
  glow(car,[1.912,.537,.716],'#ffdfa3',1.133,.566);
  glow(car,[-1.922,.59,.755],'#ff4224',.546,.361);
  // A dark, intermittent silhouette in the light reflected from the snow.
  const sky=group(scene),bird=group(sky),wings=[];
  bird.scale.set(1.29,1.29,1.29);
  bird.name='Over the roof';bird.visible=false;
  model(bird,({ball})=>ball('#0d1721',0,0,0,.171,.046,.051),unlit);
  for(let s of [-1,1]){
    const f=group(bird);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([
      .105,.0,0,-.112,.0,0,-.029,.021,.215*s,.076,.0,.293*s,-.128,-.01,.478*s,-.129,.0,.154*s
    ],3));
    g.setIndex([0,1,2,0,2,3,3,2,4,2,5,4,1,5,2]);
    mesh(f,g,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x0e141c}));wings.push(f);
  }
  const late=roadLight.value;
  const trace=scene.userData.crossing={lamps:-1,passage:-1,flight:-1};
  return time=>{
    late.set(-1,0,0,0);car.visible=bird.visible=false;
    trace.lamps=trace.passage=trace.flight=-1;
    if(time<.01)return;
    const cycle=Math.floor(time/32.73),t=time%32.73;
    for(let i=0;i<3;i++){
      const u=t-[8.92,18.32,27.91][i],s=(cycle+i)%2?-1:1;
      const [x,z,angle]=streets[i];
      if(Math.abs(u)<3.88){
        const a=s*(u*3.467+.178*sin(.809*u)),r=.237*sin(.834*u);
        road.rotation.y=angle;road.position.set(x,0,z);
        car.visible=true;car.scale.x=s;car.rotation.y=-s*.147;
        car.position.set(a,-.085+.012*sin(6.1*u),-6.37+r);
        late.set(i,a+s*1.9,1.-step(2.09,3.69,Math.abs(u)),s);
        trace.lamps=i;trace.passage=a;
      }
      const q=(time+21.23*i)%64.91-14.4;
      if(Math.abs(q)<2.713){
        sky.position.set(x,0,z);sky.rotation.y=angle;
        bird.visible=true;trace.flight=i;
        bird.position.set(q*3.94+(i===0?.637:i===1?1.619:1.309),3.671+(i===2?.716:0)+.618*sin(q*.693)+.031*sin(18.*q),-6.767+1.221*sin(q*.863));
        bird.rotation.set(.343+.166*sin(q*2),.262+.346*sin(q),.086*cos(q*1.61));
        const wing=.161+.693*sin(18.05*q)*(.24+.76*step(-.39,.21,cos(q*3.784)));
        wings[0].rotation.x=wing;wings[1].rotation.x=-wing;
      }
    }
  };
}
