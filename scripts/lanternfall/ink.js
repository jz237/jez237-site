// Rooms of the Covered House as a drawing and in their true colours: node shot.cjs "q=medium&scale=0.6&room=hall,piano" OUT "$(cat ink.js)" 720 405, then python3 bright.py ink OUT (pictures OUT-<room>-ink, -ring, -full)
// room: ids, all of them without it · deg=90 looks another way than straight across the longest view · up=.1 · at=x,y,z from the room's middle · hud=1 leaves the words on. Nothing sleeps or flies in the pictures.
// Limits: median 80 to 115, p95 under 185, p5 over 40, under 1 % above 215, in ink and in colour alike, and paint moves the median by 3 at most.
const q=new URLSearchParams(location.search),V3=G.THREE.Vector3;await G.start('campaign',{index:+(q.get('lv')||12)});G.gfx.post.fade=0;G.player.god=true;const L=G.level,paint=()=>G.twists.current?.paint,out={},wait=(n,every=0)=>{for(let i=0;i<n;i++)G.step(1/30,every>0&&i%every===0);};
if(!q.has('hud'))document.getElementById('ui').style.visibility='hidden';wait(20);const gone=()=>{G.enemies.clear();G.weapons.clearShots?.();};
for(const id of (q.get('room')?.split(',')||L.nodeList.map(n=>n.id))){const n=L.nodes[id],c=new V3(...n.pos);let best=null,bd=-1;for(let i=0;i<24;i++){const a=i/24*6.283,d=new V3(Math.cos(a),0,Math.sin(a)),t=G.world.raycast(c,d,120),h=t<0?120:t;if(h>bd){bd=h;best=d;}}
 const turn=+(q.get('deg')||0)*Math.PI/180;best.applyAxisAngle(new V3(0,1,0),turn);const own=q.get('at')?.split(',').map(Number),p=own?c.clone().add(new V3(...own)):c.clone().addScaledVector(best,Math.max(4,Math.min(bd,n.r*1.1)-6)),dir=(own?c.clone().sub(p):best.clone().negate()).normalize();dir.y+=+(q.get('up')||0);
 const put=()=>{G.player.place(p,dir);G.gfx.cut();gone();};
 // enough of time for the last paint to go, then the drawing
 G.hear.wipe(c,n.r*2+60);put();wait(16,4);gone();G.hear.wipe(c,n.r*2+60);wait(8,2);await shot(id+'-ink');
 {const far=G.world.raycast(p,dir,200);G.hear.ring(p.clone().addScaledVector(dir,(far<0?40:far)-1),26,'gold');} /* on the wall one looks at */ wait(14,2);await shot(id+'-ring');wait(36,6);G.hear.ring(c,120,'ivory',60);wait(90,9);gone();wait(4,1);await shot(id+'-full');out[id]=[G.rooms.name,p.toArray().map(Math.round)];}
return {out,backs:paint()?.backs,err:G.errors||0};
