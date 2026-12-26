import * as T from 'three';

// Project the copper as connected tension spans. A 7 mm dropper can
// pass entirely between two samples, so carry its true projected width
// and shade a pixel by coverage instead of fattening the distant wires.
const vertex=`
 attribute vec3 startPoint, endPoint, wireTint;
 attribute vec2 edge;
 attribute float radius;
 uniform vec4 screen;
 varying vec2 field;
 varying vec3 tint;
 #include <fog_pars_vertex>
 void main(){
  vec4 a=projectionMatrix*modelViewMatrix*vec4(startPoint,1.);
  vec4 b=projectionMatrix*modelViewMatrix*vec4(endPoint,1.);
  tint=wireTint;
  if(a.w<.05&&b.w<.05){gl_Position=vec4(0.,0.,2.,1.);return;}
  if(a.w<.05)a=mix(a,b,(.05-a.w)/(b.w-a.w));
  if(b.w<.05)b=mix(b,a,(.05-b.w)/(a.w-b.w));
  vec4 p=mix(a,b,edge.x);
  vec2 dir=(b.xy/b.w-a.xy/a.w)*screen.zw;
  dir/=max(.0001,length(dir));
  vec2 normal=vec2(-dir.y,dir.x);
  float r=abs(.5*projectionMatrix[1][1])*screen.w*radius/p.w;
  float offset=edge.y*(r+1.);
  // A tiny overlap conceals the bevel between adjoining curved spans.
  p.xy+=(normal*offset+dir*(edge.x-.5)*.28)*2.*p.w/screen.zw;
  field=vec2(offset,r)*p.w;
  #ifdef USE_FOG
   vFogDepth=p.w;
  #endif
  gl_Position=p;
 }`;
const fragment=`
 varying vec2 field;
 varying vec3 tint;
 #include <fog_pars_fragment>
 void main(){
  vec2 d=field*gl_FragCoord.w;
  float r=d.y;
  float alpha=clamp(min(2.*r,r+.5-abs(d.x)),0.,1.);
  // Lift the dark line on backlit skies after linear-light blending.
  alpha*=1.+.47*(1.-alpha);
  float axis=d.x/max(r,.7);
  float wear=1.-smoothstep(.025,.31,abs(axis+.37));
  vec3 metal=tint*(.92-.26*clamp(axis,-1.,1.));
  metal+=vec3(.122,.098,.061)*wear*smoothstep(.48,1.92,r);
  gl_FragColor=vec4(metal,alpha);
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`;

export function stringLine(){
 const start=[],end=[],side=[],tints=[],sizes=[],points=[],indices=[];
 function lay(hex,a,b,r){
  const base=sizes.length,color=new T.Color(hex);
  for(let i=0;i<4;i++){
   const next=i>=2;
   start.push(...a);end.push(...b);points.push(...(next?b:a));
   tints.push(color.r,color.g,color.b);
   sizes.push(r);side.push(+next,i%2?1:-1)
  }
  indices.push(base,base+2,base+1,base+1,base+2,base+3)
 }
 function hang(street,{fog=true,order=-3,label}={}){
  const g=new T.BufferGeometry();
  for(const [name,data,n] of [['position',points,3],['startPoint',start,3],
   ['endPoint',end,3],['wireTint',tints,3],['edge',side,2],['radius',sizes,1]]){
   g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  }
  g.setIndex(indices);g.computeBoundingSphere();
  const screen=new T.Vector4();
  const material=new T.ShaderMaterial({
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),screen:{value:screen}},
   fog,transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:vertex,fragmentShader:fragment
  });
  material.forceSinglePass=true;
  const net=new T.Mesh(g,material);
  net.name=label||'Trolley • contact, messenger and droppers';
  net.renderOrder=order;
  // The pavement, cab windows and press camera each own their resolution.
  net.onBeforeRender=renderer=>renderer.getCurrentViewport(screen);
  street.add(net)
 }
 return {lay,hang}
}
