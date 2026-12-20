import * as T from '../../vendor/three.module.min.js?v=21';
import { buildHeroCraft } from './craft.js?v=21';
import { glowBegin, glowAdd, glowEnd } from './glow.js?v=21';
import { natural, rockGeometry } from './surface.js?v=21';
import { buildAirModelV2 } from './units.js?v=21';
import { MAT, Kit, box, cyl, torus, sph, lamp } from './kit.js?v=21';
import { basis, createHorizonWorld, relayTower } from './horizonWorld.js?v=21';
import { createCourse, frame as legacyFrame } from './vesper.js?v=21';
import { CITADEL, WINGS, clamp } from '../arcade.js?v=21';

const {cos,sin,PI}=Math, V=T.Vector3, ease=t=>t*t*(3-2*t), mix=T.MathUtils.lerp;
const glow=lamp(0xff9926,3.4),red=lamp(0xff2037,3),blue=lamp(0x47dfff,4);
const palettes=[[0xd62b13,0xff9a3a],[0x0267bf,0x2beaff],[0x7827ab,0xff55bc],[0x147765,0x60ff97]];

function ark(){
  const k=new Kit();
  for(let j=0;j<3;j++){
    k.add(torus(20+j*2.7,2.3,64),j%2?MAT.brass:MAT.steelDark,0,0,-j*3);
    k.add(torus(19+j*2.7,.28,64),j%2?glow:red,0,0,2-j*3);
  }
  for(let i=0;i<32;i++){
    const t=i*PI/16;
    k.add(box(3,8,9),MAT.plate,24*cos(t),24*sin(t),-2,0,0,t+PI/2);
    k.add(box(.5,4,.2),i%2?glow:red,24*cos(t),24*sin(t),2.6,0,0,t+PI/2);
    if(i%4===0){
      k.add(box(7,24,14),MAT.steelDark,34*cos(t),34*sin(t),-5,0,0,t+PI/2);
      k.add(box(4,20,1),MAT.steel,34*cos(t),34*sin(t),2.1,0,0,t+PI/2);
      k.add(cyl(2,4,12),MAT.brass,33*cos(t),33*sin(t),4,PI/2);
      k.add(cyl(1.55,1.55,1),red,33*cos(t),33*sin(t),10,PI/2);
    }
  }
  return k.build();
}
function target(){
  const k=new Kit();
  k.add(cyl(4.6,5.4,4,10),MAT.steelDark,0,0,-2,PI/2);
  k.add(torus(3.7,.42,32),MAT.brass);
  k.add(torus(3.25,.21,32),red);
  k.add(sph(2.35),glow);
  for(let j=0;j<8;j++){
    const t=PI*j/4;
    k.add(box(.86,2,1.8),MAT.bone,3.4*cos(t),3.4*sin(t),.7,0,0,t+PI/2);
  }
  return k.build();
}
function makeMarker(kind){
  const k=new Kit();
  if(kind==='hoop'){
    k.add(torus(3.55,.18,36),MAT.brass); k.add(torus(3.55,.094,40),glow,0,0,.17);
    for(let i=0;i<8;i++){const t=i*PI/4;k.add(box(.36,.77,.43),MAT.amber,3.58*cos(t),3.58*sin(t),0,0,0,t);}
  }else if(kind==='gate'){
    k.add(box(28,.38,.42),red);k.add(box(28,.13,.2),red,0,.83);k.add(box(28,.13,.2),red,0,-.83);
    for(let i=-3;i<=3;i++)k.add(box(.2,1.7,.32),MAT.white,i*4,0,0,0,0,.6);
  }else if(kind==='fire'||kind==='bolt'){
    for(let i=0;i<12;i++){
      const x=kind==='bolt'?sin(i*7.34)*1.1:sin(i*3.6)*.35;
      k.add(cyl(kind==='bolt'?.21:1.6,kind==='bolt'?.31:2.2,3,7),kind==='bolt'?blue:glow,x,-8+i*2,0,0,0,cos(i*7.34)*.48);
    }
  }else{
    k.add(cyl(1.2,1.75,18,7),MAT.steelDark);
    for(let j=-3;j<=3;j++){
      k.add(cyl(1.5-j*.05,1.54-j*.05,1.25,7),MAT.steel,0,j*2.38);
      k.add(cyl(1.58-j*.05,1.58-j*.05,.21,7),red,0,j*2.38+.55);
    }
  }
  if(kind!=='hoop'&&kind!=='gate'){
    const hug=kind==='bolt'||kind==='fire'?1:.66;   // solid pillars: the warning trim hugs the column
    k.add(torus(2.7*hug,.12,24),red,0,-6.9,0,PI/2);
    for(const m of [-1,1]) k.add(box(.08,15,.12),red,m*2.48*hug,0,0);
  }
  return k.build();
}
export function createArcadeScene(host,audio,horizon=false){
  const {renderer,post}=host, scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.32,620);
  const frame=horizon?(s=>basis(s,previous)):legacyFrame;
  const lite=(host.qualityTier||"high")!=="high", noise=post.U.uNoise.value;
  const course=horizon?createHorizonWorld(scene,noise,frame,lite):createCourse(scene,noise,lite);
  // v5.5: an asteroid is a lumpy rock with strata and bump, not a twelve-sided block
  const rockGeo=rockGeometry(lite?2:3,9.3,.02).scale(3.05,3.05,3.05);
  const rockMat=natural(new T.MeshStandardMaterial({color:0x6d655c,roughness:.9}),noise,{kind:'rock',scale:2,bump:1.5,top:0x9a958c,topAmount:.3});
  // A soft shadow under the craft wherever there is water or ground close below it.
  const shade=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{k:{value:.5}},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 u;uniform float k;void main(){
      float wing=smoothstep(1.,.55,length(u*vec2(1.,2.6)))+smoothstep(1.,.4,length(u*vec2(4.,1.05)));
      gl_FragColor=vec4(0.,.01,.02,min(1.,wing)*k);}`}));
  shade.renderOrder=2;scene.add(shade);
  const flashes=[];
  const ally=horizon?buildHeroCraft(1):null;
  let ghost;
  if(ally){
    ally.scale.setScalar(.84);ally.userData.paint(0x029766,0x71ffbb);scene.add(ally);
    ghost=ally.clone(true);scene.add(ghost);
    const ghostMat=new T.MeshBasicMaterial({color:0x6effed,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending});
    ghost.traverse(o=>{if(o.isMesh)o.material=ghostMat;});
  }
  const hero=buildHeroCraft(),flames=hero.children.filter(o=>o.name==='exhaust');
  scene.add(hero);
  const ring=ark(),nodes=Array.from({length:4},target);
  scene.add(ring,...nodes);
  const pools={},used={};
  function get(type,make){
    const pool=pools[type] ||= [],i=used[type]||0;used[type]=i+1;
    if(!pool[i]){const obj=make();scene.add(obj);pool.push(obj);}
    pool[i].visible=true;return pool[i];
  }
  const markers=Object.fromEntries(['hoop','gate','fire','bolt','spire','debris'].map(t=>[t,makeMarker(t)]));
  const laser=new Kit().pair(box(.098,.098,2.9),blue,.55).build();
  const plasma=new Kit().add(sph(.63),red).add(torus(.74,.11,12),MAT.white).build();
  const fragments=new T.InstancedMesh(box(1,1,1),new T.MeshBasicMaterial(),520);
  fragments.frustumCulled=false;scene.add(fragments);
  const particles=[],dummy=new T.Object3D(),color=new T.Color();
  const trailGeo=new T.BufferGeometry(),trailPoints=new Float32Array(96*6);
  trailGeo.setAttribute('position',new T.BufferAttribute(trailPoints,3));
  const trails=new T.LineSegments(trailGeo,new T.LineBasicMaterial({color:0xafffff,opacity:0.5,transparent:true,blending:T.AdditiveBlending}));
  trails.frustumCulled=false;scene.add(trails);
  // A short ribbon of past wingtip positions traces the actual path through a roll.
  const wakes=[-1,1].map(sign=>{
    const geo=new T.BufferGeometry(), pos=new T.BufferAttribute(new Float32Array(20*6),3);
    const indices=[], colors=[];
    for(let j=0;j<20;j++){
      const f=(1-j/19)**2,k=j*2;
      colors.push(f,f,f,f,f,f);
      if(j)indices.push(k-2,k-1,k,k-1,k,k+1);
    }
    geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);
    const ribbon=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
      depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
    ribbon.frustumCulled=false;scene.add(ribbon);
    return {ribbon,pos,sign};
  });
  const blast=new T.PointLight(0xff9135,0,38);
  const search=new T.SpotLight(0x9dcfff,2300,90,.14,.55);
  scene.add(blast,search,search.target);
  let previous=null,viewS=0;
  const sunNight=a=>T.MathUtils.clamp(T.MathUtils.smoothstep(a.s,1450,2390)+0.62*(a.branch<0&&a.s>760&&a.s<1700?1:0),0,1)*(1-T.MathUtils.smoothstep(a.s,4200,4375));
  const rgb=[0xffcb66,0xfe4405,0xff8522,0x303544,0x141927];
  function effects(a,dt){
    blast.intensity*=Math.exp(-dt*7);
    for(const e of a.fx){
      const snd=({gun:'gun',ring:'salvage',pulse:'special',burst:e.size>1?'boss_boom':'air_pop',tower:'chain_boom',bridge:'ground_kill',warning:'warden_alarm',hurt:'shield_hit',collapse:'boss_boom',salvo:'warden_fire',scrape:'shield_hit'})[e.kind];
      if(snd)audio.playSfx(snd,{volume:e.kind==='gun'?.29:.75,jitter:.06});
      if(e.kind==='boss')audio.ensureActMusic(4,true);
      if(e.kind==='roll')audio.playSfx('gate_pass',{volume:.57,rate:.83});
      if(e.kind==='boost')audio.playSfx('zone_sky',{volume:.36,rate:1.26});
      if(e.kind==='scrape')audio.playSfx('ground_kill',{volume:.5,rate:.7,jitter:.05});
      if(!['burst','spark','ring','bridge','collapse','tower','scrape'].includes(e.kind))continue;
      const origin=frame(e.s,a.branch).point(e.x,e.y);
      const size=e.kind==='collapse'?4:e.kind==='tower'?2.4:e.kind==='bridge'?1.7:e.kind==='spark'?.28:e.kind==='scrape'?.55:e.size;
      blast.position.copy(origin);blast.intensity=Math.min(1700,size*700);
      flashes.push({p:origin.clone(),size,t:0,ring:e.kind==='ring',scrape:e.kind==='scrape'});
      for(let j=0;j<Math.round(37*size);j++){
        const p=origin.clone(),speed=4+Math.random()*15;
        if(e.kind==='bridge')p.x+=Math.random()*30-15;
        const v=new V(Math.random()-.5,Math.random()-.28,Math.random()-.28).normalize().multiplyScalar(speed*size);
        if(e.kind==='scrape'){v.z+=9;v.multiplyScalar(2.2);}
        particles.push({p,v,t:0,life:.32+Math.random()*1.13,r:(.13+Math.random()*.66)*size,c:e.kind==='ring'?0xffb61a:e.kind==='scrape'?(j%3?0xffd27a:0xffffff):rgb[j%5]});
      }
    }
    a.fx.length=0;
    while(particles.length>520)particles.shift();
    for(let i=particles.length-1;i>=0;i--){
      const b=particles[i]; b.t+=dt;
      if(b.t>b.life){particles.splice(i,1);continue;}
      b.p.addScaledVector(b.v,dt);b.v.y-=21*dt;
    }
    particles.forEach((b,i)=>{
      dummy.position.copy(b.p);dummy.rotation.set(i+b.t*5,b.t*7,i+b.t*2);
      const r=b.r*(1-b.t/b.life);
      dummy.scale.set(r,.52*r,1.5*r);dummy.updateMatrix();fragments.setMatrixAt(i,dummy.matrix);
      fragments.setColorAt(i,color.set(b.c).multiplyScalar(i%5<3?2.6:1));
    });
    fragments.count=particles.length;fragments.instanceMatrix.needsUpdate=true;
    if(fragments.instanceColor)fragments.instanceColor.needsUpdate=true;
  }
  function render(a,dt,paint,opts){
    if(a!==previous||Math.abs(viewS-a.s)>60){
      for(const {ribbon} of wakes)ribbon.geometry.setDrawRange(0,0);
      previous=a;particles.length=0;blast.intensity=0;
      hero.userData.setWing(a.wing);hero.userData.paint(...palettes[paint]);viewS=a.s;
    }
    if(horizon){
      hero.userData.dive(a.sub);
      hero.userData.landingGear(a.loop?0:1-T.MathUtils.smoothstep(a.s,78,132)+T.MathUtils.smoothstep(a.s,4960,5050));
      hero.userData.dress(a.config.finish,a.config.badge);
      const friend=a.wingman;
      ally.visible=!!friend;
      if(friend){
        const f=frame(friend.s);ally.position.copy(f.point(friend.x,friend.y));ally.quaternion.copy(f.q);
        ally.rotateZ(.21*sin(a.time*1.6));
      }
      const sample=a.config.ghost?.[Math.floor(a.ticks/6)-1];
      ghost.visible=!!sample && (a.s<815||a.s>1660||a.branch===sample[6]) && Math.abs(a.s-sample[0])<180;
      if(ghost.visible){
        const [s,x,y,bank,pitch,roll]=sample,f=frame(s);
        ghost.position.copy(f.point(x,y));ghost.quaternion.copy(f.q);ghost.rotateX(pitch);ghost.rotateZ(bank+roll);
      }
    }
    const side=ease(a.side),eye=ease(a.eye),top=ease(a.top);
    const craft=frame(a.s+a.z,a.branch);
    const reentry=horizon&&!a.loop?T.MathUtils.smoothstep(a.s,4290,4500)*(1-T.MathUtils.smoothstep(a.s,4780,4920)):0;
    const px=a.x*(1-side);
    hero.position.copy(craft.point(px,a.y));
    hero.quaternion.copy(craft.q); hero.rotateX(a.pitch);hero.rotateZ(a.bank+a.rollAngle);
    const aspect=cam.aspect=innerWidth/innerHeight;
    const narrow=1-T.MathUtils.smoothstep(aspect,.48,1.3);
    const profile=1+side*(.18+.38*narrow);
    const model=WINGS[a.wing];
    hero.scale.set(model.width*1.18*profile,1.18*profile,model.length*1.18*profile);
    hero.visible=eye<.79 && a.phase!=='lost';
    hero.userData.setShield(0,a.inv>.05||a.rolling>.1,a.time,opts.reducedFlash);
    for(const o of flames)o.scale.z=1.6+sin(a.time*42)*.2+a.thrust*4.6;
    for(const {ribbon,pos,sign} of wakes){
      ribbon.visible=hero.visible && a.speed>0;
      const times=ribbon.geometry.drawRange;
      if(!ribbon.visible){times.count=0;continue;}
      const swift=a.wing===1;
      const tip=a.wing===2?2.11:swift?1.38:1.92;
      pos.array.copyWithin(6,0,pos.array.length-6);
      for(let i=0;i<2;i++){
        const edge=(i-.5)*(.055+reentry*.27+.096*a.thrust+(a.rolling?.06:0));
        const v=new V(sign*(tip+edge),.02,swift?1.53:1.18);
        v.multiply(hero.scale).applyQuaternion(hero.quaternion).add(hero.position).toArray(pos.array,i*3);
      }
      times.count=Math.min(times.count+6,19*6);
      if(times.count===6)pos.array.copyWithin(6,0,6);
      pos.needsUpdate=true;
      ribbon.material.color.setHex(reentry>.2?0xff5621:palettes[paint][1]);
      ribbon.material.opacity=.25+.65*reentry+.57*a.thrust+(a.rolling?.4:0);
    }
    cam.fov=61+16*narrow+eye*12+(opts.reducedFlash?4:11)*a.thrust;
    const dist=11+5*narrow;
    const boom=mix(dist,-.74,eye), lift=mix(dist*.49,.56,eye);
    const launch=opts.view==='top'||horizon&&(a.loop||a.mode==='free'&&a.config.chapter||a.config.restart)?0:1-T.MathUtils.smoothstep(a.time,0,2.5);
    const over=Math.max(launch,top);
    viewS=mix(viewS,a.s,1-Math.exp(-dt*22));
    const cf=frame(a.s+a.z,a.branch);
    const pan=clamp((a.s-viewS)-1.2,0,2.4);
    const away=1-side;
    const localX=(px-a.vx*.069*(1-eye))*(1-over);
    // Compress the boom under a tunnel roof as the player climbs.
    const enclosed=horizon?(a.sub>0||!a.loop&&a.s>850&&a.s<1650):(a.s>1710&&a.s<2270)||(a.s>3780&&a.s<4300);
    const ceiling=enclosed?7.45:22;
    const eyePos=cf.point(clamp(localX,-11.6,11.6),Math.min(ceiling,a.y+lift),boom+pan*(1-eye));
    const centre=frame(a.s,a.branch);
    eyePos.lerp(centre.point(0,31+narrow*15,16),over);
    const yaw=side*PI*.5;
    // Frame a shorter stretch in portrait while preserving room ahead of the ship.
    const arm=mix(boom,Math.max(29,(40-15*narrow)/aspect),side);
    const sideCam=centre.point(sin(yaw)*arm,5,cos(yaw)*arm);
    if(side)eyePos.lerp(sideCam,side);
    const ahead=frame(a.s+a.z+mix(22,13,eye),a.branch);
    const aim=ahead.point(px*.84,a.y*.87-.6);
    aim.lerp(centre.point(0,0,-12),over).lerp(centre.point(0,0,-10+narrow*4),side);
    if(horizon&&!a.loop&&a.s>4850&&a.hp<=2){
      cam.fov+=.8*sin(a.time*7);
      eyePos.y+=.28*sin(a.time*4);
    }
    if(horizon&&a.fly){
      const q=ease(a.fly), swing=sin(a.time*1.18)*.95, radius=dist*1.36;
      eyePos.lerp(cf.point(clamp(px+radius*swing,-12,12),Math.min(ceiling,a.y+4),radius*(1-.73*Math.abs(swing))),q);
      aim.lerp(cf.point(px,a.y,-4),q);
    }
    if(a.jolt&&!opts.reducedFlash){   // v5.5: an impact on a solid obstacle shakes the view
      const k=a.jolt*a.jolt*.55;eyePos.add(new V(sin(a.time*71)*k,cos(a.time*53)*k,0).applyQuaternion(cf.q));
    }
    cam.position.copy(eyePos);
    cam.up.set(-a.bank*.11,1,0).applyQuaternion(cf.q);
    cam.lookAt(aim);
    if(!opts.reducedFlash)cam.rotateZ(eye*(a.bank*.2+sin(a.rollAngle)*.35));
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    course(a,cam,hero,opts);
    scene.environment=host.scene.environment;
    scene.environmentIntensity=.48;
    search.visible=!horizon&&a.s>2180;
    search.position.copy(centre.point(-17,20,-38));
    search.target.position.copy(centre.point(sin(a.time*1.6)*16,-5,-25));
    for(const t in used)used[t]=0;
    const place=(o,e)=>{
      const f=frame(e.s,a.branch);o.position.copy(f.point(e.x*away,e.y));o.quaternion.copy(f.q);return o;
    };
    for(const e of a.hoops){
      const m=place(get(e.secret?'secret':e.rescue?'rescue':'hoop',()=>{
        if(!e.secret&&!e.rescue)return markers.hoop.clone();
        const k=new Kit(),mat=e.secret?MAT.cyan:MAT.green;
        k.add(torus(3.62,.2,48),mat).add(torus(3.96,.06,48),mat);
        if(e.rescue){
          k.add(sph(.8),MAT.ivory).add(box(1.25,.32,.16),MAT.green,0,0,.8).add(box(.32,1.25,.16),MAT.green,0,0,.8);
        }
        return k.build();
      }),e);
      m.rotateY(-side*PI/2);m.rotateZ(a.time*1.3);
    }
    for(const e of a.hazards){
      if(e.s<a.s-1.8)continue;
      if(e.type==='rock'){
        const m=place(get('rock',()=>new T.Mesh(rockGeo,rockMat)),e);
        m.rotateX(a.time*.61);m.rotateY(e.s+a.time*.36);continue;
      }
      const o=place(get(e.type,()=>markers[e.type].clone()),e);
      if(e.type==='bolt'||e.type==='fire')o.rotation.y+=a.time*4;
      if(e.type==='debris')o.position.y+=clamp((e.s-a.s-15)*.38,0,9);
    }
    for(const e of a.enemies){
      if(e.dead || e.s<a.s+a.z-2.5 && side<.2)continue;
      if(e.structure){place(get('tower',relayTower),e);continue;}
      const m=place(get(e.ace||e.kind,()=>{
        const fighter=buildAirModelV2(e.kind);
        if(e.ace){
          const k=new Kit(),stripe=e.ace==='VEX'?MAT.cyan:MAT.glassRed;
          k.pair(box(.13,.14,2.15),stripe,1.13,.32,0,0,.19);
          k.pair(box(.14,.73,.86),MAT.ochre,.77,.42,-.7,.27,0,-.48);
          k.build(fighter);
        }
        return fighter;
      }),e);
      m.scale.setScalar((e.ace?2.1:1.5)*profile);
      if(e.rear)m.rotateY(PI);
      m.rotateZ(.35*sin(a.time*3+e.phase));
    }
    for(const e of a.shots)place(get(e.foe?'shot':'laser',()=>e.foe?plasma.clone():laser.clone()),e);
    for(const type in used)for(let i=used[type];i<pools[type].length;i++)pools[type][i].visible=false;
    ring.visible=!horizon&&a.s>3540&&a.s<3870;
    if(ring.visible){
      ring.position.set(0,0,-CITADEL);ring.rotation.z=a.time*.14;
      if(a.phase==='escape')ring.position.y-=Math.max(0,a.s-3750)*.08;
    }
    if(horizon)for(const node of nodes)node.visible=false;
    a.targets.forEach((e,i)=>{
      const node=nodes[i];
      if(horizon){
        node.visible=!e.dead;
        if(node.visible){place(node,e);node.rotation.z+=a.time;node.scale.setScalar(e.core?2:1.1);}
        return;
      }
      node.visible=ring.visible && e.hp>0 && (!e.core||a.targets.slice(0,3).every(o=>o.hp<=0));
      if(node.visible){place(node,e);node.rotation.z=a.time*(i%2?-1:1);node.scale.setScalar(e.core?1.6:.93);}
    });
    trails.material.color.setHex(palettes[paint][1]);
    trails.visible=a.thrust>.05;
    if(trails.visible){
      trails.material.opacity=a.thrust*.5;
      for(let i=0;i<96;i++){
        const t=i*9.71,d=((i*19.17+a.time*80)%65)-54;
        const x=cos(t)*(8+i%10),y=sin(t)*(5+i%5);
        centre.point(x,y,d).toArray(trailPoints,i*6);centre.point(x,y,d+6*a.thrust).toArray(trailPoints,i*6+3);
      }
      trailGeo.attributes.position.needsUpdate=true;
    }
    effects(a,dt);
    const P=post.U;
    P.uTime.value=a.time;P.uBloom.value=opts.cinematic?.56:.14;P.uExposure.value=1.05;
    P.uTint.value.set(1+.32*reentry,1-.1*reentry,1-.2*reentry);P.uContrast.value=1.06;P.uSat.value=1.12;
    P.uHurt.value=a.hit;P.uHaze.value=0;P.uVig.value=.48;P.uTilt.value=0;P.uCA.value=a.thrust*.003;
    P.uFlash.value.w=a.flash*(opts.reducedFlash?.06:.35);P.uShotDensity.value=0;
    for(const u of P.uShock.value)u.set(0,0,0,0);
    // v5.5: what glows lights the course: explosions, the craft's engines, lasers and enemy plasma
    glowBegin(cam.matrixWorldInverse,horizon&&a.orbit>.5?.8:1);
    for(let i=flashes.length-1;i>=0;i--){
      const f=flashes[i];f.t+=dt;
      const life=.25+.22*f.size;
      if(f.t>life){flashes.splice(i,1);continue;}
      const k=(1-f.t/life)**2*Math.min(2.2,.8+f.size*.7);
      if(f.ring)glowAdd(f.p.x,f.p.y,f.p.z,1.4*k,1.0*k,.35*k,9);
      else if(f.scrape)glowAdd(f.p.x,f.p.y,f.p.z,2*k,1.4*k,.7*k,10);
      else glowAdd(f.p.x,f.p.y,f.p.z,2.2*k,1.15*k,.4*k,10+f.size*9);
    }
    if(hero.visible){
      const c=new T.Color(palettes[paint][1]),k=.7+1.1*a.thrust;
      const tail=new V(0,.1,2.6).multiply(hero.scale).applyQuaternion(hero.quaternion).add(hero.position);
      glowAdd(tail.x,tail.y,tail.z,c.r*k,c.g*k,c.b*k,7+5*a.thrust);
    }
    let lit=0;
    for(const e of a.shots){
      if(lit++>7)break;
      const p=frame(e.s,a.branch).point(e.x*away,e.y);
      if(e.foe)glowAdd(p.x,p.y,p.z,1.6,.25,.45,6);else glowAdd(p.x,p.y,p.z,.35,.9,1.6,5);
    }
    glowEnd();
    // Depth shading is worked out from what is solid, so under translucent cloud layers it would draw the hidden
    // ground's creases on top of the cloud. Fade it out there.
    const sm=T.MathUtils.smoothstep,cloudy=horizon?(a.loop?0:sm(a.s,1440,1520)*(1-sm(a.s,2580,2660))+sm(a.s,4140,4220)*(1-sm(a.s,5080,5160))):sm(a.s,2560,2640)*(1-sm(a.s,3150,3230));
    post.plain(cam,0.7*(1-Math.min(1,cloudy)));
    // the sun's flare, when it is in the picture (desktop tier: it uses depth to know when the sun is hidden)
    const sunDir=horizon?(a.orbit>.5?new V(.77,.34,-1):new V(.26,.115,-1)):new V(-.42,.24,-1);
    const sp=sunDir.normalize().multiplyScalar(500).add(cam.position).project(cam);
    const dark=horizon?Math.max(a.storm||0,a.sub||0,a.loop?0:T.MathUtils.smoothstep(a.s,3400,3520)*(1-T.MathUtils.smoothstep(a.s,4250,4320))):Math.max(sunNight(a),enclosed?1:0);
    const sunOn=post.hasDepth&&sp.z<1&&Math.abs(sp.x)<1.15&&Math.abs(sp.y)<1.15?(1-dark)*T.MathUtils.clamp(1.6-Math.max(Math.abs(sp.x),Math.abs(sp.y))*1.4,0,1):0;
    P.uSun.value.set(sp.x*.5+.5,sp.y*.5+.5,0,sunOn*.55);
    P.uSunCol.value.set(1,.82,.6);
    P.uHeat.value=horizon?reentry*.8:(a.branch===1&&a.s>800&&a.s<1700?.7:0);
    P.uStreak.value=(horizon?(a.loop?0:T.MathUtils.smoothstep(a.s,820,900)*(1-T.MathUtils.smoothstep(a.s,1600,1700))*(a.branch>0?1:0)):(a.s>2240&&a.s<2620||a.s>3180&&a.s<3530||enclosed?1:0))*.6;
    // craft shadow on the sea, the carrier deck, or the course floor
    shade.visible=false;
    if(hero.visible&&!top){
      let gap=Infinity;
      if(horizon){
        const deckOn=!a.loop&&(a.s<120||a.s>4960);
        if(deckOn||(a.sub<.1&&(a.orbit||0)<.1)){
          const floor=deckOn?-.62:-7.5;
          gap=hero.position.y-floor;
          shade.position.set(hero.position.x,floor,hero.position.z);
          const f=frame(a.s+a.z),fw=f.point(0,0,-1).sub(f.at);
          shade.quaternion.setFromAxisAngle(new V(0,1,0),Math.atan2(-fw.x,-fw.z));
        }
      }else if(!(a.s>=2620&&a.s<3180||a.s>=3530&&a.s<3820||a.s>=4280)){
        gap=a.y+7.94;shade.position.copy(craft.point(px,-7.94));shade.quaternion.copy(craft.q);
      }
      if(gap>0&&gap<16){
        shade.visible=true;
        const span=WINGS[a.wing].width*hero.scale.y*2.68*2*Math.max(.25,Math.abs(Math.cos(a.bank+a.rollAngle)));
        shade.scale.set(span*(1+gap*.03),1,4.9*WINGS[a.wing].length*(1+gap*.03));
        shade.material.uniforms.k.value=.55*(1-gap/16)*(1-eye);
      }
    }
    renderer.setRenderTarget(post.target);renderer.clear();renderer.render(scene,cam);post.render();
    return (x,y,s)=>frame(s,a.branch).point(x*away,y).project(cam);
  }
  return {render};
}

// The title redraws immediately after this pass. Reuse its WebGL context and
// copy just the strip occupied by the model into the loadout panel.
export function hangar(host, canvas) {
  const {renderer}=host, src=renderer.domElement, ctx=canvas.getContext('2d');
  const scene=new T.Scene(), craft=buildHeroCraft(), cam=new T.PerspectiveCamera(38,1,.1,60);
  const key=new T.DirectionalLight(0xffebc8,3.6), rim=new T.DirectionalLight(0x63cfff,4);
  key.position.set(-4,6,-2);rim.position.set(1,2,4);
  scene.background=new T.Color(0x06192a);
  scene.add(key,rim,new T.HemisphereLight(0xeeffff,0x94bbff,1.7),craft);
  cam.position.set(-7,4.3,-3.2);cam.lookAt(0,.1,0);
  let clock=0, last=-1;
  return (dt,index,paint,custom)=>{
    clock+=dt;
    if(clock-last<1/24||!canvas.clientHeight)return;
    last=clock;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    const sw=Math.min(src.width,src.height*w/h),sh=sw*h/w;
    cam.aspect=src.width/src.height;
    cam.fov=Math.atan(1.83*src.height/sh/cam.position.length())*360/Math.PI;
    cam.updateProjectionMatrix();
    const wing=WINGS[index];
    craft.userData.setWing(index);craft.userData.paint(...palettes[paint]);
    craft.scale.set(wing.width,1,wing.length);craft.rotation.y=custom?.spin??Math.sin(clock*.5)*.62;
    craft.rotation.x=custom?.tilt||0;
    if(custom){craft.userData.dress(custom.finish,custom.badge);key.color.set(custom.light);}
    scene.environment=host.scene.environment;
    renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,cam);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.drawImage(src,(src.width-sw)/2,(src.height-sh)/2,sw,sh,0,0,w,h);
    const glow=ctx.createRadialGradient(w/2,h/2,8,w/2,h/2,w/2);
    glow.addColorStop(0,'#66baf91c');glow.addColorStop(1,'#1673ae00');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#82dffe16';
    for(let x=w/2%24;x<w;x+=24)ctx.fillRect(x,0,1,h);
    for(let y=h/2%24;y<h;y+=24)ctx.fillRect(0,y,w,1);
    ctx.font='bold 11px monospace';ctx.fillStyle='#99faff';ctx.fillText('0'+(index+1)+' / '+wing.name.toUpperCase(),10,17);
    ctx.font='10px monospace';
    for(const [i,str,n,max] of [[0,'AGILITY',wing.speed,24],[1,'SHIELD',wing.armor,9]]){
      const x=i?w-64:10;
      ctx.fillStyle='#e4f7ff';ctx.fillText(str,x,h-15);
      ctx.fillStyle='#30526b';ctx.fillRect(x,h-10,54,3);
      ctx.fillStyle=i?'#6cfcfe':'#ffb83e';ctx.fillRect(x,h-10,54*n/max,3);
    }
  };
}
