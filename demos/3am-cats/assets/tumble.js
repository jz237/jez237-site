// The row and the planter fall in the vertical plane along the wall.
// SI units. Four convex vertices, corner impulses against the boards,
// SAT + a clipped contact pair between books. No keyed fall animation.
const h=1/360;
const dot=(a,b,x,y)=>a*x+b*y;
const bound=(a,k)=>Math.max(-k,Math.min(a,k));
function body(key,x,z,W,H,D,m,foot=1){
  const w=W/2,y=H/2;
  const b={key,x,z,y,w,H,D,m,x0:x,spin:0,angle:0,dx:0,dy:0,
    inv:1/m,I:12/(m*(W*W+H*H)),v:[],inset:foot,shape:[[-w*foot,-y],[w*foot,-y],[w,y],[-w,y]]};
  for(let i=0;i<4;i++)b.v.push([0,0]);
  vertices(b);return b;
}
function vertices(b){
  let s=Math.sin(b.angle),c=Math.cos(b.angle);
  for(let i=0;i<4;i++){
    let p=b.shape[i],v=b.v[i];
    v[0]=b.x+c*p[0]-s*p[1];v[1]=b.y+s*p[0]+c*p[1];
  }
}
function hit(b,x,y,fx,fy){
  b.dx+=fx*b.inv;b.dy+=fy*b.inv;
  b.spin+=((x-b.x)*fy-(y-b.y)*fx)*b.I;
}
const fixed={x:0,y:0,spin:0,inv:0,I:0,dx:0,dy:0};
function solve(a,b,x,y,nx,ny,penetration,mu){
  const ax=x-a.x,ay=y-a.y,bx=x-b.x,by=y-b.y;
  const k=ax*ny-ay*nx,l=bx*ny-by*nx;
  const relative=dot(a.dx-b.dx,a.dy-b.dy,nx,ny)+k*a.spin-l*b.spin;
  const aim=Math.max(Math.min(.14,Math.max(0,penetration-.00012)*.214/h),relative<-.43?-relative*.131:0);
  if(relative>=aim)return;
  const j=(aim-relative)/(a.inv+b.inv+a.I*k*k+b.I*l*l);
  hit(a,x,y,j*nx,j*ny);
  if(b!==fixed)hit(b,x,y,-j*nx,-j*ny);
  const u=ax*nx+ay*ny,v=bx*nx+by*ny;
  const slide=dot(a.dx-b.dx,a.dy-b.dy,-ny,nx)+u*a.spin-v*b.spin;
  const tau=bound(-slide/(a.inv+b.inv+a.I*u*u+b.I*v*v),mu*j);
  hit(a,x,y,-ny*tau,nx*tau);
  if(b!==fixed)hit(b,x,y,ny*tau,-nx*tau);
}
function contacts(a,b,manifold){
  if(Math.abs(a.x-b.x)>.283||Math.abs(a.y-b.y)>.285)return;
  let min=1,owner,other,edge,nx,ny;
  for(let pass=0;pass<2;pass++){
    const p=pass?b:a,q=pass?a:b;
    for(let i=0;i<4;i++){
      const v=p.v[i],w=p.v[(i+1)%4];
      let x=w[1]-v[1],y=v[0]-w[0];
      const L=Math.hypot(x,y);x/=L;y/=L;
      let depth=-Infinity;
      for(const u of q.v)depth=Math.max(depth,dot(v[0]-u[0],v[1]-u[1],x,y));
      if(depth<-.00005)return;
      if(depth<min){min=depth;owner=p;other=q;edge=i;nx=x;ny=y}
    }
  }
  // Clip the most opposed face to the tangent range of the reference.
  let u,v,k=2;
  for(let i=0;i<4;i++){
    const s=other.v[i],t=other.v[(i+1)%4],x=t[1]-s[1],y=s[0]-t[0];
    let m=dot(nx,ny,x,y)/Math.hypot(x,y);
    if(m<k){k=m;u=s;v=t}
  }
  const r=owner.v[edge],e=owner.v[(edge+1)%4];
  const lo=dot(-ny,nx,...r),hi=dot(-ny,nx,...e);
  const d=dot(-ny,nx,...u),f=dot(-ny,nx,...v)-d;
  let left=0,right=1;
  if(Math.abs(f)>1e-7){
    const cut=(lo-d)/f,end=(hi-d)/f;
    left=Math.max(0,Math.min(cut,end));right=Math.min(1,Math.max(cut,end));
  }
  if(left>right)return;
  for(const t of [left,right]){
    let x=u[0]+(v[0]-u[0])*t,y=u[1]+(v[1]-u[1])*t;
    let depth=dot(nx,ny,r[0]-x,r[1]-y);
    if(depth>=-.00005)manifold.push([other,owner,x,y,nx,ny,depth,.45]);
  }
}
export function falling(){
  let list=[],carry=0,left=0,quiet=0,strikes=0,hits=0,fall=0,peak=0;
  const pairs=[],floor=[];
  function reset(){
    list=[body('books',1.932,-.748,.048,.243,.168,.26),
      body('books',2.017,-.746,.058,.218,.149,.32),
      body('books',2.115,-.754,.046,.258,.172,.245),
      body('plant',-1.747,-.575,.178,.205,.178,.41,.687)];
    left=carry=quiet=strikes=hits=fall=peak=0;
  }
  function strike(b,side=1,strength=1){
    const pot=b.key==='plant',top=Math.max(...b.v.map(v=>v[1]));
    const j=side*b.m*(pot?.75:.651)*strength;
    hit(b,b.x-side*b.w,b.y+.85*(top-b.y),j,b.m*.061);
    b.spin=bound(b.spin,14);b.dx=bound(b.dx,1.12);
    left=5.5;strikes++;quiet=0;
  }
  function substep(){
    floor.length=pairs.length=0;
    for(let a of list){
      a.dy-=9.81*h;a.spin*=.99738;a.dx*=.999;
      a.x+=a.dx*h;a.y+=a.dy*h;a.angle+=a.spin*h;
      vertices(a);
      const pot=a.key==='plant';
      const l=pot?-2.464:1.311,r=pot?-1.144:2.925;
      for(let [x,y] of a.v){
        if(y<.00005){
          const speed=-a.dy-a.spin*(x-a.x);
          if(speed>.48)fall=Math.max(fall,speed);
          peak=Math.max(peak,-y);
          floor.push([a,fixed,x,y,0,1,-y,pot?.68:.59]);
        }
        if(x<l)floor.push([a,fixed,x,y,1,0,l-x,.5]);
        else if(x>r)floor.push([a,fixed,x,y,-1,0,x-r,.5]);
      }
    }
    for(let i=0;i<2;i++)for(let j=i+1;j<3;j++)contacts(list[i],list[j],pairs);
    if(pairs.length)hits++;
    for(let j=0;j<11;j++){
      for(let p of floor)solve(...p);
      for(let p of pairs)solve(...p);
    }
    left-=h;
    if(list.every(a=>Math.abs(a.dx)+Math.abs(a.dy)+Math.abs(a.spin)*.11<.004))quiet+=h;
    else quiet=0;
    if(quiet>.16||left<=0){
      left=carry=0;
      for(let a of list){a.dx=a.dy=a.spin=0}
    }
  }
  function advance(dt){
    fall=0;
    if(left<=0)return 0;
    carry+=dt;
    while(left>0&&carry>=h-1e-9){carry-=h;substep()}
    return fall;
  }
  reset();
  return {reset,advance,strike,get list(){return list},get awake(){return left>0},
    report:()=>({strikes,contacts:hits,peak,awake:left>0,bodies:list.map(a=>[a.x,a.y,a.angle])})};
}
