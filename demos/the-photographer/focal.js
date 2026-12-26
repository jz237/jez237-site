// Two runs of indices, one set of positions, UVs, colours and normals.
// Never swap or re-upload an element buffer as the eye moves. The caster
// must always render the original object, not the preceding mirror pass.
export function runs(g,full,sketch){
 if(sketch.length>=full.length*.87){g.setIndex(full);return}
 g.setIndex(full.concat(sketch));
 const cut=full.length;
 g.setDrawRange(0,cut);
 g.userData.outline={cut,left:sketch.length}
}
export function aperture(object,limit,region){
 const g=object.geometry,span=g.userData.outline;
 if(!span)return;
 const {cut,left}=span;
 const sphere=region||g.boundingSphere;
 const center=sphere.center;
 let last=false;
 object.onBeforeShadow=()=>g.setDrawRange(0,cut);
 object.onBeforeRender=(renderer,scene,cam)=>{
  let reduced=cam.layers.isEnabled(6)||cam.layers.isEnabled(4)||cam.layers.isEnabled(7);
  if(cam.userData.negative&&center.distanceToSquared(cam.position)>(sphere.radius+4)**2)reduced=true;
  if(!reduced&&limit>0){
   // Give a close lens the same size on the negative as stepping closer.
   const d=limit*(last?1:1.14)/Math.tan(cam.fov*Math.PI/360)+sphere.radius;
   reduced=last=cam.position.distanceToSquared(center)>d*d
  }
  if(reduced)g.setDrawRange(cut,left);
  else g.setDrawRange(0,cut)
 }
}

// Connect fewer stations on an existing woven or revolved surface.
// Keep both end rows and the UV seam. The winding matches the source.
export function grid(ix,start,n,m,u,v,flip=false){
 const station=(x,y)=>start+Math.round(x*n/u)+Math.round(y*m/v)*(n+1);
 for(let j=0;j<v;j++)for(let i=0;i<u;i++){
  const a=station(i,j),b=station(i+1,j),c=station(i,j+1),d=station(i+1,j+1);
  if(flip)ix.push(a,b,c,b,d,c);
  else ix.push(a,c,b,b,c,d)
 }
}
function pattern(geo){
 const p=geo.parameters,out=[];
 const quarter=n=>Math.max(1,Math.ceil(n*.375));
 if(geo.isBufferGeometry&&geo.type==='LatheGeometry'){
  const n=p.points.length-1;
  grid(out,0,n,p.segments,n,Math.max(7,quarter(p.segments)))
 }else if(geo.type==='TorusGeometry'){
  grid(out,0,p.tubularSegments,p.radialSegments,Math.max(7,quarter(p.tubularSegments)),Math.min(4,p.radialSegments),true)
 }else if(geo.type==='PlaneGeometry'){
  grid(out,0,p.widthSegments,p.heightSegments,quarter(p.widthSegments),quarter(p.heightSegments))
 }else if(geo.type==='SphereGeometry'){
  grid(out,0,p.widthSegments,p.heightSegments,Math.min(7,p.widthSegments),Math.min(4,p.heightSegments))
 }else return null;
 return out
}
export function lines(geo,out,first,sx,sy,sz){
 if(geo.type==='SphereGeometry'&&Math.max(sx,sy,sz)<.014)return;
 if(geo.type==='CylinderGeometry'&&geo.parameters.openEnded&&Math.max(sx,sz)<.0047)return;
 if(geo.userData.pencil===undefined)geo.userData.pencil=pattern(geo);
 const samples=geo.userData.pencil||geo.index?.array;
 if(samples){for(const i of samples)out.push(first+i)}
 else for(let i=0;i<geo.attributes.position.count;i++)out.push(first+i)
}
