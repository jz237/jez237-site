import {vec,clamp,damp,sin,cos,step} from './shapes.js';
// Shared by the room, eyes and coats. These are display responses, not
// changes to the story clock or the level of the recorded fireplace.
export const rodWeight={value:0};
export const glowLevel={value:.9},sensitivity={value:1};
export function fireAt(t){
  return .92+.121*Math.sin(3.145*t)+.056*Math.sin(6.47*t+1.24)+.033*Math.cos(10.11*t-.86);
}

// Meter reflected light from the floor light map without reading pixels
// back from the GPU each frame. The kitchen has one continuous tile chart.
function incident(house){
  const {data,width,height}=house.materials.get('floor').uniforms.lux.value.image;
  const samples=[];
  for(const zone of ['parlour','bed','scullery']){
    const ground=house.roots[zone].children.find(m=>m.name.endsWith(zone==='scullery'?' · check':' · planks'));
    if(!ground)continue;
    const {position:p,chart:c}=ground.geometry.attributes;
    const stride=zone==='scullery'?1:3;
    for(let i=0;i<p.count;i+=stride){
      if(Math.abs(p.getY(i))>.002)continue;
      const x=Math.floor(c.getX(i)%16384*.5),y=Math.floor(c.getY(i)%16384*.5);
      if(x<0||y<0||x>=width||y>=height)continue;
      const at=4*(x+y*width);
      const light=(.2126*data[at]+.7152*data[at+1]+.0722*data[at+2])/255;
      samples.push(p.getX(i),p.getZ(i),light);
    }
  }
  const field=new Float32Array(samples);
  let lastX=-99,lastZ=-99,meter=.245;
  return (x,z)=>{
    if(Math.abs(lastX-x)+Math.abs(lastZ-z)<.088)return meter;
    lastX=x;lastZ=z;
    let light=.041,weight=.16;
    for(let i=0;i<field.length;i+=3){
      const u=field[i]-x,v=field[i+1]-z,d=u*u+v*v;
      if(d>.54)continue;
      const influence=(1-d/.54)**2;
      weight+=influence;light+=influence*field[i+2];
    }
    meter=clamp(light/weight,.046,.795);
    return meter;
  };
}
// Inertia keeps the folds moving after a draught. The two panes are
// coupled weakly through the open door; the clue enters at the east sash.
export function atmosphere(house,reduced){
  const meter=incident(house),view=vec(),to=vec(),wind=house.draft.value;
  let vx=0,vy=0,field=1;
  return (cam,t,dt,puff,asleep=false)=>{
    if(reduced){
      glowLevel.value=.92;sensitivity.value=1;rodWeight.value=0;wind.set(0,0);return;
    }
    glowLevel.value=fireAt(t);
    const east=.12+.14*sin(t*.844+.73*sin(1.15*t))+.073*sin(t*2.341)+puff*1.34;
    const north=.082+.122*cos(t*.576)+.084*sin(1.218*t)+.125*wind.y;
    for(let remain=dt;remain>0;remain-=1/120){
      const h=Math.min(1/120,remain);
      vx+=((north-wind.x)*41.-vx*7.7)*h;
      vy+=((east-wind.y)*98.-vy*11.6)*h;
      wind.x+=h*vx;wind.y+=h*vy;
    }
    if(asleep){sensitivity.value=field=1;rodWeight.value=0;return}
    const eye=cam.position,{x,z}=eye;
    cam.getWorldDirection(view);
    function source(X,Y,Z,power,radius){
      to.set(X,Y,Z).sub(eye);
      const d=to.lengthSq()/radius;
      const onAxis=step(.037,.943,view.dot(to.normalize()));
      return power*(.147+.853*onAxis)/(1+d);
    }
    let brightness=meter(x,z)*.66;
    if(x< -3.8)brightness+=.22+source(-8.15,1.96,-2.99,.546,5.6)+source(-6.15,2.085,-2.18,.574,4.6);
    else if(z>0)brightness+=.033+source(3.79,1.877,3.11,.601,7.2)+source(-3.12,1.18,1.55,.443,3.);
    else brightness+=.07+source(.38,1.8,-5.58,.626,7.6)+source(3.063,.509,-2.55,.874,3.8)+source(1.81,1.16,-3.92,.451,3.);
    // Adapt in log light, not display RGB. First filter the meter to keep
    // quick head turns and individual flame tongues from pumping the scene.
    field=damp(field,clamp(1.337-.751*brightness,.784,1.328),5.9,dt);
    const rods=step(.79,1.213,field);
    rodWeight.value=damp(rodWeight.value,rods,rodWeight.value<rods?.485:2.13,dt);
    const current=sensitivity.value,rate=field>current?.655:2.14;
    sensitivity.value=Math.exp(damp(Math.log(current),Math.log(field),rate,dt));
  };
}
