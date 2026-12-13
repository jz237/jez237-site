const N=Number(process.argv[3])||612,M=Number(process.argv[4])||96,K=Number(process.argv[5])||120;
let errors=0,least=10,overlap=0,imax=[],worst=[],s=r.sand.geometry.attributes.position;
for(let i=0;i<N;i++){
 let n=0,under=0;
 for(let j=1;j<K;j++){
  let k=i+N*(M+j),x=s.getX(k),z=s.getZ(k),y=s.getY(k),h=r.sandTop(x,z);
  let space=h-y;
  if(space<0){n++;errors++;if(space<least){least=space;imax=[i,j,pt(v(x,y,z)),round(h)]}}
  if(i===0&&j<=K*.34&&j%6===1)console.log(i,j,[x,y,z].map(round),round(space));
 }
 if(n>overlap){worst=[i,n];overlap=n}
}
console.log({errors,least,imax,worst,indices:s.count})
