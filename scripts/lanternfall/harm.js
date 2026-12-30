// What each weapon does to two dummies in a bare room, with the same dice every time: node shot.cjs "q=low&scale=0.2" OUT "$(cat harm.js)" 320 180. The 20 weapons of 1.4, or ids=burningglass,handful. A change of the engine must not move a number: compare with a snapshot of the last release (kindle, darts and vesper scatter by a tenth or so by themselves).
// Ten shots each, a lamp held .8 s of every 1.3; the dummies stand 20 m off and never die, so this is harm landed, not the balance against machines that fly.
const IDS=new URLSearchParams(location.search).get('ids')?.split(',');
const T=G.THREE,V3=T.Vector3,out={};let sd=1;const rand=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};const R0=Math.random;
G.save.progress.upgrades={};G.save.progress.tempers={};G.save.progress.hand={};
const PH=[];
await G.start('campaign',{index:0});G.gfx.post.fade=0;G.player.god=true;const L=G.level,W=G.weapons,P=G.player,C=G.enemies;
const n=L.nodeList.slice().sort((a,b)=>b.r-a.r)[0],c=new V3(...n.pos);G.enemies.spawn=()=>null;
let best=0,D=new V3();for(let k=0;k<48;k++){const a=k/48*6.283,q=new V3(Math.cos(a),0,Math.sin(a)),h=G.world.raycast(c,q,120,1);const h2=h<0?120:h;if(h2>best){best=h2;D.copy(q)}}
out.room=[n.id,best|0];
const keys={};G.input.held=k=>!!keys[k];const pr={};G.input.pressed=k=>{const v=pr[k];pr[k]=false;return !!v;};G.input.read=()=>({x:0,y:0,z:0,yaw:0,pitch:0,roll:0,boost:false});
const wipe=()=>{for(const e of C.list.slice()){e.alive=false;}C.list.length=0;G.targets.length=0;G.colliders.length=0;for(const p of G.pickups.list)p.age=0;G.pickups.list.length=0;};
const dummy=(p,log)=>{const t={pos:p.clone(),home:p.clone(),vel:new V3(),quat:new T.Quaternion(),fwd:D.clone().negate(),radius:2.4,r:2.4,scale:1,alive:true,type:'burr',kind:'burr',T:{mass:2,score:0,col:new T.Color(1,1,1)},a:{open:0,charge:0,flash:0},hp:1e7,hpMax:1e7,charge:0,wp:p.clone(),seed:.5,state:'hunt',id:9e5,hit(n,q,d,k){log[k||'?']=(log[k||'?']||0)+n;t.hp-=n;return 'hurt';},push(){}};G.targets.push(t);return t;};
W.load(L);for(const w of [...W.list,...W.alts])w.unlocked=true;
out.keys=[...W.list,...W.alts].slice(0).map(w=>w.id+':'+W.slot(w.id).key+W.slot(w.id).place).join(' ');
const run=(id,heavy,ids)=>{sd=12345;Math.random=rand;W.reset();for(const w of [...W.list,...W.alts]){w.unlocked=true;}wipe();const log={},near=/auger|kindle/.test(id)?8:id==='stillwater'?12:20;P.place(c.clone(),D.clone());P.vel.set(0,0,0);P.god=true;P.hull=100;
 const right=new V3().crossVectors(D,new V3(0,1,0)).normalize(),a=dummy(c.clone().addScaledVector(D,near),log),b=dummy(c.clone().addScaledVector(D,near).addScaledVector(right,8),log);
 for(const k in keys)keys[k]=false;G.time=100;G.gfx.time=100;G.weapons.kit.noise.clear();G.state='play';W.select('pulse');W.select(id);
 const step=(k=1)=>{for(let i=0;i<k;i++){P.light=100;P.place?.call;P.pos.copy(run.pos||c);P.vel.set(0,0,0);G.slowmo=0;for(const t of [a,b]){t.pos.copy(t.home);t.vel.set(0,0,0);}if(C.list.length)wipe2();G.step(1/30,false);}};
 const wipe2=()=>{for(const e of C.list){const i=G.targets.indexOf(e);if(i>=0)G.targets.splice(i,1);}C.list.length=0;};
 run.pos=null;step(4);
 if(id==='drawstring'){keys.fire=true;for(let i=0;i<30*24;i++){const q=i/30*1.7;run.pos=a.home.clone().addScaledVector(right,Math.sin(q)*13).addScaledVector(D,-Math.cos(q)*13);step();}keys.fire=false;run.pos=null;step(60);}
 else if(!heavy){for(let j=0;j<10;j++){keys.fire=true;if(id==='parasol')for(let q=0;q<4;q++)W.enemyShot({pos:c.clone().addScaledVector(D,16),dir:D.clone().negate(),speed:40,damage:5,kind:q%2?'bolt':'orb',size:.4});step(24);keys.fire=false;step(16);}step(60);}
 else{const w=W.alts.find(w=>w.id===id);for(let j=0;j<10;j++){w.ammo=Math.max(1,w.ammo);if(w.id==='lamp')w.ammo=12;if(id==='couplet'){const q=j%2?b:a;P.fwd.copy(q.home).sub(P.pos).normalize();P.quat.setFromUnitVectors(new V3(0,0,-1),P.fwd);P.axes?.();}pr.alt=true;step(id==='kinsong'?5:45);if(id==='stillwater'){keys.fire=true;step(20);keys.fire=false;}if(id==='couplet'&&j%2){W.kit.strike(a,50,a.pos.clone(),D,'pulse');step(10);}}step(200);}
 Math.random=R0;const r={};for(const k in log)r[k]=+log[k].toFixed(3);return r;};
out.harm={};for(const [L2,heavy] of [[W.list,false],[W.alts,true]])for(const w of L2.filter((w,i)=>IDS?IDS.includes(w.id):i<10)){out.harm[w.id]=run(w.id,heavy);await new Promise(r=>setTimeout(r,0));}
out.err=G.errors||0;return out;
