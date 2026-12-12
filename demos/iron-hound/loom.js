import {V,group,cyl,panel,part,rod,sides,Z,black,brass,iron,pewter,hot,hex,tube,glow,sin,cos} from './forge.js?v=3';
// Articulated lines: two anchors per hose, with gravity, slack and a damped
// travelling wave. Section transforms are batched with the leg rams.
export function fittings(body,legs){
 const cables=[],fins=[],ports=[];
 for(const l of legs){
  const {s,upper,lower}=l;
  const a=group(upper,.03,-.16,s*.22),b=group(lower,.01,-.12,s*.163);
  const line=[];
  for(let i=0;i<16;i++){
   const g=group(upper);g.userData.zone=0;
   cyl(g,i%5?black:brass,0,.5,0,.024,1.075,null,tube);
   line.push(g);
  }
  cables.push({upper,a,b,line,s});
 }
 for(let s of sides){
  const port=group(body,.73,2.97,s*.493);port.userData.zone=3;
  port.rotation.z=-.53;
  cyl(port,black,0,.027,0,.126,.46);
  for(let j=0;j<7;j++)cyl(port,j===5?brass:iron,0,j*.06-.09,0,.142,.024);
  cyl(port,black,0,.276,0,.124,.045);
  cyl(port,0xffffff,0,.3,0,.105,.007,null,hex,hot);
  const exhaust=group(port,0,.33,0);
  ports.push(exhaust);
  glow(port,0,.33,0,.58,0xff520a,.6);
  for(let i=0;i<8;i++){
   const p=group(body,-.57+i*.148,2.86+.14*cos((i-3)*.42),s*.47);
   p.userData.zone=0;
   panel(p,iron,0,-.132,0,.158,.293,.053,[0,0,.28]);
   panel(p,pewter,.041,-.255,s*.03,.119,.028,.018);
   cyl(p,brass,0,0,0,.031,.113,Z,hex);fins.push([p,s,i]);
   rod(body,0xffffff,[-.53+i*.147,2.58,s*.396],[-.58+i*.147,2.9,s*.39],.027,tube);
   cyl(body,0xffffff,-.545+i*.147,2.689,s*.421,.028,.202,null,tube,hot);
  }
 }
 const end=V(),p=V(),q=V(),up=V(0,1,0);
 function update(a){
  for(const [g,s,i] of fins)g.rotation.x=-s*(.17+a.heat*.45+.08*sin(a.shaft*3+i*.73)+a.vent*.76);
  for(const line of cables){
   const {upper,a:start,b,line:parts,s}=line;
   upper.worldToLocal(b.getWorldPosition(end));
   p.copy(start.position);
   for(let i=0;i<parts.length;i++){
    const u=(i+1)/parts.length,bow=sin(u*Math.PI),g=parts[i];
    q.lerpVectors(start.position,end,u);
    q.x+=bow*(.21+.08*sin(6.28*a.phase-u*2)*a.move+.035*a.roll);
    q.y-=bow*.18;q.z+=s*bow*(.092+.043*sin(a.shaft*4-u*5));
    g.position.copy(p);g.scale.y=q.distanceTo(p);
    g.quaternion.setFromUnitVectors(up,p.subVectors(q,p).normalize());p.copy(q);
   }
  }
 }
 return {ports,update};
}
