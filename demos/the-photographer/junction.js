import * as T from 'three';

// A relief map for each contact print. Reproject the distant portion
// across the image plane. Near wheels, storefronts and curb stay anchored.
// Without it the two tracks change heading at the last pair of posts.
export function leaf(width,height,hx,hy,dir){
 const rows=[-12,-1,-.1,0,.03,.08,.16,.23,.312,.42,.53,.64,.76,.89,1,1.1,1.23,1.32,1.43,1.54,1.64,2,2.78,4.2,6,12,20];
 const depth=[],count=80,g=new T.PlaneGeometry(width,height,count,rows.length-1);
 const {position:p,uv}=g.attributes;
 for(let i=0;i<p.count;i++){
  const y=rows[rows.length-1-Math.floor(i/(count+1))];
  const v=T.MathUtils.clamp(1-hy+(y-1.64)/height,0,1);
  const x=Math.abs((uv.getX(i)-hx)*width);
  p.setY(i,(v-.5)*height);uv.setY(i,v);
  // The second car is parked in a much nearer layer on the west plate.
  const lane=dir<0?.571:.11;
  const floor=1-Math.exp(-Math.max(0,y-.012)/lane);
  const wings=1-T.MathUtils.smoothstep(x,3.48,11.12);
  const paved=1-T.MathUtils.smoothstep(x,.997,1.906);
  depth.push(wings*(1-(1-floor)*paved)*(dir<0?.416:.069))
 }
 g.setAttribute('depthShare',new T.Float32BufferAttribute(depth,1));
 g.computeBoundingSphere();
 return g
}
export function slide(s,sign){
 s.vertexShader='attribute float depthShare;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float travel=1.435*tanh(cameraPosition.x/1.435);
   transformed.x+=${sign.toFixed(1)}*travel*depthShare;`)
}
