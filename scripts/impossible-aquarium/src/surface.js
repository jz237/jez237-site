// Displace the actual water boundary. Express waves on the surface normal,
// so neither a longitude seam nor a pinched pole interrupts their travel.
import * as T from 'three';
import {v,put,unit,clamp,smooth,PI,radius} from './base.js';
import {common} from './light.js';

// Each mode spans an integer number of wavelengths along a diameter.
// Its area-weighted mean on a sphere is zero, even as its phase changes.
// A softer restoring force than terrestrial gravity suits a suspended ocean.
const waves=[
 [ .67, .96, .21, 1,.118, 1.4, 1],
 [-.93, .23, .38, 2,.126, 4.1,-1],
 [ .16,-.77, .61, 2,.096, 2.0, 1],
 [ .71, .36,-.84, 3,.081, 1.6, 1],
 [-.35, .85,-.31, 4,.068, 5.4,-1],
 [ .79, .56, .33, 5,.058, 2.3, 1],
 [ .23, .74,-.83, 6,.056, 4.9,-1],
 [ .86,-.43,-.39, 8,.035, 3.5, 1],
 [-.41, .63, .18,11,.019, 1.6,-1],
 [ .34, .29,-.83,13,.011, 4.7,-1],
 [-.52,-.78,-.36,16,.008, .96, 1],
 [ .62, .17,-.57,19,.007, 2.3,-1],
 [ .32,-.92, .35,23,.005, 5.6,-1],
 [ .87,-.21, .17,27,.004, 4.8, 1],
 [ .11, .94, .51,12,.013, 1.2,-1],
 [-.38,-.52,-.66,15,.009, 2.8, 1],
 [ .37, .43,-.61,21,.007, 5.2,-1],
 [-.69, .23, .09,24,.0061, 3.2,-1],
 [ .17, .27,-.61,32,.0049, 1.7, 1],
 [ .86, .55, .19,36,.0035, 2.8,-1]
].map(([x,y,z,m,a,phase,s])=>{
 const k=m*PI/radius;
 const axis=v(x,y,z).normalize().multiplyScalar(m*PI);
 const steepness=Math.min(.206,.046+m*.023);
 return {axis,a:a*(m>=11?1.25:1.),phase,steepness,rate:s*Math.sqrt(.694*k+.0023*k*k*k)};
});
export const maxJets=23;
const limit=.339;
export const crestLimit=.495;
const number=x=>x.toFixed(8);
const sum=waves.map(({axis,a,phase,rate,steepness})=>
 `  accumulate(gradient,height,n,vec3(${axis.toArray().map(number)}),${number(a)},${number(steepness)},${number(phase)}+(${number(rate)})*time);`).join('\n');

export const surfaceField=/*glsl*/`
 uniform vec4 fountain[${maxJets}];
 uniform vec2 wake[${maxJets}];
 uniform int releasing;
 uniform float compensation;
 uniform vec4 pressureCap;
 void accumulate(inout vec3 g,inout float h,vec3 n,vec3 axis,float size,float steepness,float t){
   // Bound second harmonic. The trailing trough rounds out while
   // the crest grows steeper. Keep the derivative in phase with it.
   float phase=dot(axis,n)+t,s=sin(phase);
   h+=size*(s+steepness*(2.*s*s-1.));
   g+=axis*(size*cos(phase)*(1.+4.*steepness*s));
 }
 // xyz are derivatives on the unit sphere, w the displacement in metres.
 vec4 tideAt(vec3 n){
   vec3 gradient=vec3(0.);
   float height=-compensation;
   // A fish pushing water ahead of its head lifts a small cap with
   // a surrounding trough. Its integral over the sphere is near zero.
   if(pressureCap.w>.00001){
     float q=max(0.,1.-dot(pressureCap.xyz,n))*159.;
     float rise=pressureCap.w*exp(-q);
     height+=rise*(1.-q);
     gradient+=159.*rise*(2.-q)*pressureCap.xyz;
   }
${sum}
   for(int i=0;i<8;i++){
     if(i>=pulseCount)break;
     vec3 centre=pulses[i].xyz;
     float t=pulseTime-pulses[i].w;
     float h=clamp(dot(centre,n),-.999999,.999999);
     float a=acos(h)*R;
     vec2 dist=vec2(a,2.*PI*R-a)-3.66*t;
     vec2 crest=cos(9.71*dist)*exp(-.843*dist*dist);
     vec2 slope=-9.71*sin(9.71*dist)*exp(-.843*dist*dist)-1.686*dist*crest;
     float strength=.123*impulses[i]*exp(-t*.27);
     height+=strength*(crest.x+crest.y);
     gradient+=centre*(-R*strength*(slope.x-slope.y)*inversesqrt(max(.009,1.-h*h)));
   }
   // A crest pinches into a drop. Its returning capillary ring runs
   // out from the same drifting attachment point on the surface.
   for(int j=0;j<${maxJets};j++){
     #ifdef USE_INSTANCING
       // For drops and their focus pass, a changing integer loop limit
       // can trigger new driver programs during the pullback. Read the
       // same active prefix directly from the crest data.
       if(fountain[j].w<0.)break;
     #else
       if(j>=releasing)break;
     #endif
     vec4 site=fountain[j];
     vec3 wing=n-site.xyz;
     float chord=dot(wing,wing)*R*R;
     if(chord>2.89)continue;
     // Feed the rising neck from a wider annular hollow. These
     // three Gaussians have almost zero area on the tangent plane.
     float water=site.w*exp(-chord*22.87);
     float skirt=exp(-chord*2.743);
     float bulge=.707*site.w*skirt*skirt;
     float trough=.47345*site.w*skirt;
     float mound=water+bulge-trough;
     float r=sqrt(chord+.0013);
     float x=r-wake[j].x;
     float wave=wake[j].y*exp(-x*x*10.76);
     height+=mound+wave*cos(x*14.71);
     float slope=wave*(-14.71*sin(x*14.71)-21.52*x*cos(x*14.71));
     gradient+=wing*(R*R*(-45.74*water-10.972*bulge+5.486*trough+slope/r));
   }
   // Leave the resting drop clear of the stone floor at the south pole.
   float calm=sat((n.y+1.)/.112);
   float monitor=1.-.997*reveal;
   float strength=monitor*calm*calm*(3.-2.*calm);
   // Where the film of water over the shelf is thin, the bottom
   // limits the amplitude of a trough. Include its derivative too.
   float depth=sat((n.y+.508)/.262);
   float envelope=height>=.0?${number(crestLimit)}:mix(.042,${number(limit)},depth*depth*(3.-2.*depth));
   float compressed=tanh(height/envelope);
   float delta=envelope*compressed;
   float gradientY=height>=.0?.0:(${number(limit)}-.042)*6.*depth*(1.-depth)/.262;
   gradient*=strength*(1.-compressed*compressed);
   gradient.y+=strength*gradientY*(compressed-height/envelope*(1.-compressed*compressed));
   gradient.y+=monitor*delta*6.*calm*(1.-calm)/.112;
   return vec4(gradient-n*dot(n,gradient),delta*strength);
 }
 vec3 waterNormal(vec3 n,vec4 sample0){
   return normalize(n-sample0.xyz/(R+sample0.w));
 }
`;

// The camera, contact picking and sound read the same moving waterline.
export function altitude(U,n){
 const time=U.time.value;
 let height=-U.compensation.value;
 const cap=U.pressureCap?.value;
 if(cap?.w>.00001){
   const q=Math.max(0,1-cap.x*n.x-cap.y*n.y-cap.z*n.z)*159;
   height+=cap.w*Math.exp(-q)*(1-q);
 }
 for(const wave of waves){
   const s=Math.sin(wave.axis.dot(n)+wave.phase+wave.rate*time);
   height+=wave.a*(s+wave.steepness*(2*s*s-1));
 }
 const shape=x=>Math.cos(x*9.71)*Math.exp(-.843*x*x);
 for(let i=0;i<U.pulseCount.value;i++){
   const p=U.pulses.value[i],t=U.pulseTime.value-p.w;
   const a=Math.acos(clamp(p.x*n.x+p.y*n.y+p.z*n.z,-.999999,.999999))*radius;
   height+=.123*U.impulses.value[i]*Math.exp(-t*.27)*(shape(a-3.66*t)+shape(2.*PI*radius-a-3.66*t));
 }
 const W=U.wake?.value;
 for(let j=0;j<(U.releasing?.value||0);j++){
   const p=U.fountain.value[j],chord=(n.x-p.x)**2+(n.y-p.y)**2+(n.z-p.z)**2;
   if(chord*36>2.89)continue;
   const r=Math.sqrt(chord*36+.0013)-W[j].x;
   const skirt=Math.exp(-chord*36*2.743);
   height+=p.w*(Math.exp(-chord*36*22.87)+(.707*skirt-.47345)*skirt)+W[j].y*Math.exp(-10.76*r*r)*Math.cos(14.71*r);
 }
 const extent=height>=0?crestLimit:inwardBound(n.y);
 return extent*Math.tanh(height/extent)*smooth(-1,-.888,n.y)*(1.-.997*U.reveal.value);
}
export const inwardBound=y=>.042+(limit-.042)*smooth(-.508,-.246,y);

// Keep the displaced body close to its original volume. Although each
// mode has zero spherical mean, the shallow shelf clips troughs and a
// crest adds more volume than a matching trough takes away. Solve for a
// small uniform pressure before applying those limits. At a new time the
// solution is independent of frame rate, skipped frames or previous views.
export function equilibrium(U){
 const count=1640,turn=PI*(3-Math.sqrt(5));
 const field=new Float32Array(count),bound=new Float32Array(count),strength=new Float32Array(count);
 const normals=Array.from({length:count},(_,i)=>{
   const y=(2*i+1)/count-1,r=Math.sqrt(1-y*y);
   bound[i]=inwardBound(y);strength[i]=smooth(-1,-.888,y);
   return v(r*Math.cos(i*turn),y,r*Math.sin(i*turn));
 });
 // Cache two spatial phases per mode. Only the phase in time needs
 // evaluating each frame. Small, local capillary waves remain free.
 function sample(mode){
   const values=Float32Array.from(normals,mode);
   // The analytic integral is zero. Remove the small sampling bias
   // before compression, especially for the shortest wavelengths.
   const bias=values.reduce((a,b)=>a+b,0)/count;
   for(let i=0;i<count;i++)values[i]-=bias;
   return values;
 }
 const basis=waves.flatMap(({axis,a,phase,rate,steepness})=>[{
   rate,s:sample(p=>a*Math.sin(axis.dot(p)+phase)),
   c:sample(p=>a*Math.cos(axis.dot(p)+phase))
 },{
   rate:2*rate,s:sample(p=>-a*steepness*Math.cos(2*(axis.dot(p)+phase))),
   c:sample(p=>a*steepness*Math.sin(2*(axis.dot(p)+phase)))
 }]);
 let priorTime=NaN,priorReveal=NaN;
 return ()=>{
   const t=U.time.value,reveal=U.reveal.value;
   if(priorTime===t&&priorReveal===reveal)return;
   priorTime=t;priorReveal=reveal;
   field.fill(0);
   for(let k=0;k<basis.length;k++){
     const {rate,s,c}=basis[k],u=Math.cos(rate*t),v=Math.sin(rate*t);
     for(let j=0;j<count;j++)field[j]+=s[j]*u+c[j]*v;
   }
   const gain=1-.997*reveal;
   let shift=0;
   // Newton solve for the integral of r³ over equal solid angles.
   // Divide through by the common gain to stay stable at the reveal.
   for(let step=0;step<2;step++){
     let excess=0,slope=0;
     for(let j=0;j<count;j++){
       const h=field[j]-shift,l=h>=0?crestLimit:bound[j];
       const a=Math.tanh(h/l),d=l*a*strength[j],r=radius+gain*d;
       excess+=d*(r*r+r*radius+radius*radius);
       slope+=3*r*r*strength[j]*(1-a*a);
     }
     shift+=excess/slope;
   }
   U.compensation.value=shift;
 };
}
const aim=v();
export function clearance(U,eye){
 return eye.length()-radius-altitude(U,aim.copy(eye).normalize());
}
// Bounded ray march only on pointer events. Check the crests that extend
// outside the old circular silhouette as well as the troughs just inside it.
export function touchWater(U,ray){
 const centre=-ray.direction.dot(ray.origin),outer=radius+crestLimit+.001;
 const square=outer*outer-ray.origin.lengthSq()+centre*centre;
 if(square<0)return null;
 const half=Math.sqrt(square),end=centre+half,hit=v();
 let t=Math.max(0,centre-half);
 for(let i=0;i<138&&t<end;i++){
   const h=clearance(U,ray.at(t,hit));
   if(h<.00163)return hit;
   t+=Math.max(.0014,h*.539);
 }
 return null;
}
export const surfaceVertex=common+surfaceField+`
 varying vec3 wp,wn;
 void main(){
   vec3 n=normalize(position);
   vec4 water=tideAt(n);
   wp=(R+water.w)*n;
   wn=waterNormal(n,water);
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }
`;

// In the multisampled pass a fragment stores a unit-length signed
// normal. Its length after resolving over the black clear colour gives
// the fraction of the pixel covered by the water. Round to a quarter
// to reject tiny variations in length from the curvature of the mesh.
export const readBoundary=/*glsl*/`
 uniform float edgeSamples;
 float waterFootprint(inout vec4 hit){
   if(edgeSamples<.5||hit.a<.007)return 1.;
   float cover=clamp(floor(length(hit.rgb)*4.+.5),1.,4.)*.25;
   hit.a/=cover;
   hit.rgb=.5+.5*hit.rgb/cover;
   return cover;
 }
`;

// The first intersection can lie either side of the ideal sphere.
// Rasterize its normal and signed position on the ray at the same resolution
// as the final image. The far crossing uses the same displaced triangles.
export function waterFront(U,mesh,hdr,renderer,mobile){
 const gl=renderer.getContext();
 const multi=hdr&&!mobile&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)?.includes(4);
 U.edgeSamples=unit(0);
 const view=new T.Scene();
 const shape=new T.ShaderMaterial({
   uniforms:U,vertexShader:surfaceVertex,
   fragmentShader:`
    uniform float edgeSamples;
    varying vec3 wp,wn;
    void main(){
      vec3 n=normalize(wn);
      vec3 d=normalize(wp-cameraPosition);
      gl_FragColor=vec4(edgeSamples>.5?n:.5+.5*n,.52-.066*dot(wp,d));
    }`
 });
 const boundary=put(view,mesh,shape,'Near water');
 boundary.frustumCulled=false;
 const make=()=>new T.WebGLRenderTarget(2,2,{
   type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,
   minFilter:T.NearestFilter,magFilter:T.NearestFilter
 });
 const big=make(),small=make();
 U.entryMap=unit(big.texture);
 U.portGap=unit(0);
 const draw=(renderer,camera,screen,secondary)=>{
   const target=secondary?small:big;
   U.portGap.value=clearance(U,camera.position);
   // Every view, including reflections and photos, uses its own eye.
   // Complete the change within the thickness of the moving meniscus.
   U.immersed.value=smooth(0,-.034,U.portGap.value);
   U.entryMap.value=target.texture;
   if(U.portGap.value<-.169)return;
   // Restrict the extra samples to the primary silhouette in the
   // gallery. Avoid allocating a second multisample surface for the
   // floor reflection or an eight-megapixel photo.
   const samples=multi&&!secondary&&U.low.value<.5&&screen.width*screen.height<=2420000?4:0;
   if(target.samples!==samples){
     target.dispose();
     target.samples=samples;
     target.resolveDepthBuffer=false;
   }
   U.edgeSamples.value=samples;
   target.setSize(screen.width,screen.height);
   renderer.setRenderTarget(target);
   renderer.render(view,camera);
 };
 draw.compile=(renderer,camera)=>renderer.compile(view,camera);
 return draw;
}
