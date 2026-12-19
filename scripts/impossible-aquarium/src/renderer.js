import * as T from 'three';
import {sightlines} from './sightlines.js';
import {earlyLinks} from './early.js';
import {passes} from './passes.js';
import {v,unit,put,params,floorY,rng,sat,clamp,smooth} from './base.js';
import {lighting,common} from './light.js';
import {photonMap,mipTarget,reservoir,horizon,quad,waterLens} from './water.js';
import {gallery} from './gallery.js';
import {beads} from './beads.js';
import {clearance,waterFront,readBoundary,crestLimit} from './surface.js';
import {trimCups} from './cups.js';
import {chooseGrowth} from './growth.js';
import {sandLight} from './penumbra.js';
import {upwelling} from './sandlight.js';
import {overhangs} from './daylight.js';

const filter=`
 varying vec2 tc;
 uniform sampler2D frame;
 uniform vec2 eyeSize;
 void main(){
  vec4 col=vec4(0.);
  vec2 px=1./eyeSize;
  for(int i=0;i<4;i++){
   for(int j=0;j<4;j++){
    vec4 s=texture2D(frame,tc+px*(vec2(float(i),float(j))-1.5)*1.82);
    col+=vec4(max(vec3(0.),s.rgb-.43),0.);
   }
  }
  gl_FragColor=vec4(col.rgb/16.,1.);
 }
`;
const film=common+readBoundary+`
 varying vec2 tc;
 uniform sampler2D frame,illum,lastView,entryMap;
 uniform float portGap;
 uniform float dissolve;
 uniform vec2 eyeSize;
 uniform float shotFocus,aperture,exposure,low,ev,photo;
 vec3 tonemap(vec3 x){
   x=max(vec3(0.),x);
   return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),.0,1.);
 }
 vec3 grade(vec3 c){
   c*=exposure*exp2(ev);
   c=tonemap(c);
   c=mix(vec3(lum(c)),c,1.07);
   c=pow(max(vec3(0.),c),vec3(.461));
   c=c*.987+vec3(.007,.012,.021);
   return c;
 }
 // Sample from a consistent side of a moving contour even for a
 // fractional pixel. Centre and two tangential taps share the weight.
 vec3 beside(vec2 p,vec2 tangent){
   vec3 center=texture2D(frame,p).rgb;
   vec3 a=texture2D(frame,p+tangent).rgb,b=texture2D(frame,p-tangent).rgb;
   return center*.392+(a+b)*.304;
 }
 float coverageAt(vec2 p){
   vec4 cell=texture2D(entryMap,p);
   return cell.a<.007?.0:clamp(floor(length(cell.rgb)*4.+.5),1.,4.)*.25;
 }
 // Integrate four progressively wider, prefiltered footprints. Direct
 // distant taps would repeat the silhouettes of bright point sources.
 vec3 haloRing(vec2 p,vec2 px,float lod){
   vec2 dx=vec2(.67,.24)*px*exp2(lod);
   vec2 dy=vec2(-.24,.67)*px*exp2(lod);
   return .25*(textureLod(illum,p+dx,lod).rgb+textureLod(illum,p-dx,lod).rgb+
              textureLod(illum,p+dy,lod).rgb+textureLod(illum,p-dy,lod).rgb);
 }
 vec3 halation(vec2 p){
   float gain=clamp(log2(eyeSize.y/900.),-.92,2.1);
   vec2 px=1./vec2(textureSize(illum,0));
   return .24*textureLod(illum,p,max(.0,gain)).rgb+
          .33*haloRing(p,px,1.12+gain)+.27*haloRing(p,px,2.54+gain)+.16*haloRing(p,px,3.91+gain);
 }
 void main(){
   vec2 pixel=1./eyeSize;
   vec4 eye=texture2D(frame,tc);
   vec3 c=eye.rgb;
   float rad=clamp(aperture*abs(eye.a-shotFocus)/max(.001,eye.a),.0,1.);
   if(rad>.035&&aperture>.001){
     float sum=1.;
     float seed=hash(gl_FragCoord.xy)*.6;
     int rings=photo>.5?74:22;
     for(int i=1;i<=rings;i++){
       float k=float(i),a=k*2.4+seed;
       vec2 d=vec2(cos(a),sin(a))*sqrt(k/float(rings));
       vec4 h=texture2D(frame,tc+d*rad*.0135*eyeSize.y*pixel);
       float diff=smoothstep(.028,.28,abs(h.a-eye.a)/max(.012,eye.a));
       float w=mix(1.,h.a<eye.a?.07:.88,diff);
       w*=1.+.4*min(2.,lum(h.rgb));
       c+=w*h.rgb; sum+=w;
     }
     c/=sum;
   }else if(low<.5){
     vec3 e=texture2D(frame,tc+vec2(.62,0.)*pixel).rgb;
     vec3 w=texture2D(frame,tc-vec2(.62,0.)*pixel).rgb;
     vec3 n=texture2D(frame,tc+vec2(0.,.62)*pixel).rgb;
     vec3 s=texture2D(frame,tc-vec2(0.,.62)*pixel).rgb;
     float g=length(vec2(lum(e-w),lum(n-s)));
     c=mix(c,(e+w+n+s)*.25,.48*smoothstep(.025,.5,g));
   }
   if(edgeSamples>.5&&portGap>.083&&rad<.094&&uMono<.5){
     float wet=coverageAt(tc);
     vec2 dx=vec2(pixel.x,.0),dy=vec2(.0,pixel.y);
     vec2 horizontal=vec2(coverageAt(tc-dx),coverageAt(tc+dx));
     vec2 vertical=vec2(coverageAt(tc-dy),coverageAt(tc+dy));
     float count=wet+dot(horizontal+vertical,vec2(1.));
     // Only the mixed footprint needs the diagonal taps and reconstruction.
     if(count>.001&&count<4.999){
       // Include the corners of the footprint so the estimate of the
       // tangent rotates smoothly across a diagonal run of pixels.
       vec4 q=vec4(coverageAt(tc-dx-dy),coverageAt(tc-dx+dy),
                   coverageAt(tc+dx-dy),coverageAt(tc+dx+dy));
       float frac=.512*wet+.098*dot(horizontal+vertical,vec2(1.))+.024*dot(q,vec4(1.));
       float margin=4.*frac*(1.-frac);
       vec2 slope=vec2(horizontal.x-horizontal.y,vertical.x-vertical.y)+
         .446*vec2(q.x+q.y-q.z-q.w,q.x-q.y+q.z-q.w);
       vec2 across=slope*inversesqrt(max(.00001,dot(slope,slope)));
       vec2 tangent=1.267*pixel*vec2(across.y,-across.x);
       vec3 outside=beside(tc+pixel*across*(.812+.788*frac),tangent);
       vec3 inside=beside(tc-pixel*across*(1.6-.788*frac),tangent);
       float r=sqrt((.289+lum(outside))/(.289+lum(inside)));
       float share=frac*r/(1.-frac+frac*r);
       vec3 edge=mix(sqrt(max(outside,vec3(.0))),sqrt(max(inside,vec3(.0))),share);
       c=mix(c,edge*edge,margin*(1.938-.938*margin));
     }
   }
   // Pairs of opposing depth taps approximate contact obscurance. Reject
   // opposite slopes on flat faces and very distant foreground objects.
   if(eye.a>0.&&low<.5){
     float oc=0.;
     float unitWorld=clamp(eye.a*.045,.021,.29);
     float pxRad=eyeSize.y*min(.048,unitWorld/eye.a);
     for(int j=0;j<9;j++){
        float u=float(j),ang=u*2.4;
        vec2 d=pixel*pxRad*(.086+.014*u*u)*vec2(cos(ang),sin(ang));
        float a=(eye.a-texture2D(frame,tc+d).a)/unitWorld;
        float b=(eye.a-texture2D(frame,tc-d).a)/unitWorld;
        float slope=a/(.25+sq(a)*2.)+b/(.25+sq(b)*2.);
        oc+=max(.0,slope-.09);
     }
     c*=exp(-oc*.081);
   }
   vec3 halo=halation(tc);
   c+=halo*(.195+.21*(1.-day))*(1.-uMono);
   float dist=length((tc-.5)*vec2(1.,.91));
   c*=1.-.31*smoothstep(.22,.73,dist);
   c=grade(c);
   if(uMono>.5)c=vec3(lum(c));
   float grain=(hash(gl_FragCoord.xy+floor(time*19.))-.5)*.017;
   c+=grain;
   // Blend in linear light. Keep both samplers active as the camera
   // crosses the cut so the driver can reuse the same program.
   vec3 prior=texture2D(lastView,tc).rgb;
   vec3 blend=sqrt(mix(c*c,prior*prior,dissolve));
   c=mix(c,blend,step(.0001,dissolve));
   gl_FragColor=vec4(c,1.);
 }`;

function target(w,h,depth=true,hdr=true){
 return new T.WebGLRenderTarget(w,h,{depthBuffer:depth,type:hdr?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat});
}
export function stage(canvas,{test=false}={}){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 renderer.info.autoReset=false;renderer.setClearColor(0,0);
 const gl=renderer.getContext();
 const metrics=passes(gl,params.has('profile'));
 const photoEdge=Math.min(3840,renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
 // Cache this synchronous driver query before the shader queue fills.
 renderer.capabilities.getMaxAnisotropy();
 const label=gl.getParameter(gl.RENDERER);
 const ext=(!label||label==='WebKit WebGL')&&gl.getExtension('WEBGL_debug_renderer_info');
 const gpu=(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):label)||'WebGL 2';
 const mobile=matchMedia('(pointer: coarse)').matches||/swiftshader|llvmpipe/i.test(gpu);
 const hdr=!!gl.getExtension('EXT_color_buffer_float');
 const U=lighting();
 // A single frozen frame supports discontinuous changes of viewpoint.
 const still=target(2,2,false,false);
 U.lastView=unit(null);U.dissolve=unit(0);
 U.low.value=mobile?1:0;
 U.showTest.value=+test;
 const scene=new T.Scene(),air=new T.Group(),ocean=new T.Group(),land=new T.Group(),fauna=new T.Group(),mist=new T.Group();
 scene.add(air,ocean);ocean.add(land,fauna,mist);
 const camera=new T.PerspectiveCamera(44,1,.013,115);
 const reflected=camera.clone(),sunCam=new T.OrthographicCamera(-6.8,6.8,6.8,-6.8,1,24);
 const source=v();
 function placeLight(){
   source.copy(U.sun.value);
   sunCam.position.copy(source).multiplyScalar(12);sunCam.lookAt(0,0,0);sunCam.updateMatrixWorld();
   U.sunMat.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
 }
 placeLight();
 // Refract the gallery in detached drops only after the larger
 // surface has been resolved. A drop can no longer refract its own
 // image back into the water beside it.
 const spray=new T.Scene();
 const ripples=beads(U,spray);
 const caustics=photonMap(U,mobile,renderer);
 const waves=reservoir(U),lens=waterLens(U),composite=quad(U,film),bright=quad(U,filter);
 const {floor,walls}=gallery(U,air,test);
 const sky=horizon(U,scene);
 const interfacePass=waterFront(U,sky.geometry,hdr,renderer,mobile);
 const main=target(2,2,true,hdr),mirror=target(2,2,true,hdr),water=target(2,2,true,hdr),refraction=target(2,2,true,hdr),bloom=target(2,2,false,hdr);
 bloom.texture.minFilter=T.LinearMipmapLinearFilter;
 U.mirror.value=refraction.texture;
 U.dryFrame.value=mirror.texture;
 const smap=(n)=>{
   const a=new T.WebGLRenderTarget(n,n);
   a.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);
   a.depthTexture.minFilter=a.depthTexture.magFilter=T.LinearFilter;
   a.depthTexture.compareFunction=T.LessEqualCompare;
   return a;
 };
 const plants=smap(mobile?1024:2048),swimmers=smap(mobile?512:1024);
 // The fin focus meshes reuse the visible fin triangles. They affect
 // the lens only. A second copy in the sun map writes identical depth.
 const optical=[];
 const depthMat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
 function shadows(bake){
   scene.overrideMaterial=depthMat;sky.visible=air.visible=mist.visible=false;land.visible=bake;fauna.visible=!bake;
   if(bake)api.garden?.detail(sunCam,0,true,true,true);
   if(bake&&api.reef?.detail)api.reef.detail(sunCam,true);
   if(bake&&api.plants)for(const item of api.plants.list){
     const g=item.geometry;
     if(g.midIndex)g.setIndex(g.midIndex);
     if(item.userData.buds)item.userData.buds.visible=false;
   }
   if(!bake)for(const mesh of optical)mesh.visible=false;
   if(bake&&!U.skyOcclusion.value)overhangs(renderer,scene,U,smap,mobile);
   renderer.setRenderTarget(bake?plants:swimmers);renderer.render(scene,sunCam);
   scene.overrideMaterial=null;sky.visible=air.visible=mist.visible=fauna.visible=land.visible=true;
   if(bake)U.shadow.value=plants.depthTexture;else U.swimmerShadow.value=swimmers.depthTexture;
   if(!bake)for(const mesh of optical)mesh.visible=true;
 }
 const cube=n=>mipTarget(renderer,new T.WebGLCubeRenderTarget(n,{type:hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearMipmapLinearFilter}));
 const chamber=cube(mobile?256:512),reef=cube(mobile?128:256);
 let bounce;
 // The reef uses one WebGL renderer. Once a static attribute is on
 // the GPU, retain its layout and count but release its CPU buffer.
 // Switching detail only exchanges immutable element buffers. Animated
 // attributes, the contact mesh and the sand height field stay readable.
 // The page rebuilds the scene on context restoration.
 function submitted(){this.array=null}
 function immutable(g){
   if(!g)return;
   if(!g.boundingSphere)g.computeBoundingSphere();
   const streams=[...Object.values(g.attributes),g.index,g.farIndex,g.midIndex,g.nearIndex];
   for(const a of streams){
     if(!a||a.usage!==T.StaticDrawUsage||a.isInstancedBufferAttribute||a===api.reef?.geo.index)continue;
     a.onUpload(submitted);
   }
 }
 // Link the gallery, surface and fish programs while the CPU
 // assembles the limestone and colonies. Flush only between batches.
 let pending;
 function prepare(first=false){
   renderer.setRenderTarget(main);
   renderer.compile(scene,camera);
   if(first){
     renderer.compile(spray,camera);
     caustics.compile(renderer);
     interfacePass.compile(renderer,camera);
     lens.compile(renderer);bright.compile(renderer);
   }
   renderer.setRenderTarget(null);
   if(first){
     // The film pass has separate canvas and texture output programs.
     // Link both during reef construction, before the first dissolve.
     composite.compile(renderer);renderer.setRenderTarget(still);
     composite.compile(renderer);renderer.setRenderTarget(main);
     pending=earlyLinks(mobile);renderer.compile(pending,camera);
     renderer.setRenderTarget(null);
   }
   gl.flush();
 }
 // Each job submits a single close-up resource to the existing small
 // target. Never queue another transfer behind an unfinished one.
 const uploads=[];
 let fence=null,previousUpload=-100;
 function stream(){
   if(!uploads.length||!api.canWarm||frames<12||frames-previousUpload<13)return;
   if(fence){
     if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return;
     gl.deleteSync(fence);fence=null;
   }
   const previous=renderer.getRenderTarget();
   renderer.setRenderTarget(scratch);
   try{uploads.shift()()}finally{renderer.setRenderTarget(previous)}
   previousUpload=frames;
   fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 }
 function bake(mode){
   if(api.life){
     api.localShade=sandLight(api);
     optical.length=0;
     for(const f of api.arrivals?.responders||api.life.portraits)optical.push(f.edge);
     for(const g of api.life.groups)optical.push(g.paths,g.close.paths);
   }
   immutable(sky.geometry);
   for(const patch of api.plants?.list||[])immutable(patch.geometry);
   for(const patch of api.fragments||[])immutable(patch.geometry);
   if(api.reef?.display!==api.reef?.geo)immutable(api.reef?.display);
   // Prepare even the hidden residents before the first frame. In particular,
   // the scallop's shader would otherwise link as the lens dives.
   // Use the scene target's colour space, just as in draw().
   renderer.setRenderTarget(main);
   renderer.compile(scene,camera);
   if(pending){
     for(const m of pending.children)m.material.dispose();
     pending=null;
   }
   caustics.render(renderer);shadows(true);shadows(false);U.shOn.value=1;
   bounce=upwelling(api);bounce?.();
   api.localShade?.update(true);
   U.capture.value=1;sky.visible=false;
   ocean.visible=false;
   new T.CubeCamera(.04,70,chamber).update(renderer,scene);
   U.room.value=chamber.texture;
   air.visible=false;ocean.visible=true;mist.visible=fauna.visible=false;
   renderer.setClearColor(new T.Color(.018,.13,.227),1);
   new T.CubeCamera(.025,30,reef).update(renderer,scene);
   U.garden.value=reef.texture;
   U.capture.value=0;air.visible=sky.visible=mist.visible=fauna.visible=true;
   // The file clam enters the frame at the first dive and the octopus
   // appears on the turn into the cleft. Submit both on the small bake
   // target so the first material uploads happen before playback.
   const mount=api.encounters?.den?.mount;
   if(mount){
     const lens=new T.PerspectiveCamera(62,1,.013,15);
     renderer.setRenderTarget(main);
     const primeActor=actor=>{
        lens.position.copy(actor.position);lens.position.z+=1.21;
        lens.lookAt(actor.position);
        const was=actor.visible;
        actor.visible=true;
        renderer.render(actor,lens);
        actor.visible=was;
     };
     primeActor(api.visitors.flame.root);
     if(mode==='tiny'||mode==='endless'||mode==='gallery')uploads.push(()=>primeActor(mount));else primeActor(mount);
     // The grazing angle of the feeding shot just catches suspended
     // sand too. Exercise the instanced attribute with one grain.
     const sand=api.sift.grains,food=api.hosts.meal.state.food;
     const grains=sand.count;
     sand.count=1;
     for(const item of [food,sand]){
        const visible=item.visible,original=item.position.clone();
        item.visible=true;item.position.copy(mount.position);
        renderer.render(item,lens);
        item.visible=visible;item.position.copy(original);item.updateMatrixWorld();
     }
     sand.count=grains;
     api.garden?.shelves.warm(renderer,lens);
     // The manta can arrive during any camera path. Exercise its
     // dynamic position and normal buffers before the first fly-by.
     const ray=api.encounters.ray;
     ray.pose(.2);
     ray.fish.geometry.setDrawRange(0,3);
     renderer.render(ray.fish,lens);
     ray.fish.geometry.setDrawRange(0,Infinity);ray.pose(-83);
     // Upload both close surfaces with one triangle apiece. Restore the
     // original geometry before the first visible frame or shadow pass.
     for(const {body,near} of [api.benthos.clam,api.benthos.urchin]){
       const submit=()=>{
       const far=body.geometry,culled=body.frustumCulled;
       const {start,count}=near.drawRange;
       try{
         body.geometry=near;body.frustumCulled=false;
         near.setDrawRange(0,3);renderer.render(body,lens);
       }finally{
         body.geometry=far;body.frustumCulled=culled;
         near.setDrawRange(start,count);
       }
       };
       if(mode==='tiny'||mode==='gallery'||mode==='endless')uploads.push(submit);else submit();
     }
   }
   renderer.setClearColor(0,0);renderer.setRenderTarget(null);
 }
 let W=0,H=0,pixel=1,frames=0;
 function size(width=innerWidth,height=innerHeight,scale=pixel){
   if(width===W&&height===H&&scale===pixel)return;
   W=width;H=height;pixel=scale;
   const w=Math.max(4,Math.round(W*scale)),h=Math.max(4,Math.round(H*scale));
   camera.aspect=W/H;camera.updateProjectionMatrix();
   renderer.setSize(w,h,false);
   main.setSize(w,h);water.setSize(w,h);
   renderer.initRenderTarget(water);
   still.setSize(w,h);renderer.initRenderTarget(still);
   mirror.setSize(Math.ceil(w*.52),Math.ceil(h*.52));
   refraction.setSize(mirror.width,mirror.height);bloom.setSize(Math.ceil(w*.2),Math.ceil(h*.2));
   mipTarget(renderer,bloom);
 }
 function view(pose){
   const c=camera;
   c.position.copy(pose.pos);c.lookAt(pose.aim);c.fov=pose.fov;
   c.near=pose.near||Math.min(.012,Math.max(.0008,pose.iris>.1?.0015:.007));
   c.updateProjectionMatrix();
   if(pose.shift){
     c.projectionMatrix.elements[8]=-pose.shift;
     c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
   }
   c.updateMatrixWorld(true);
   U.shotFocus.value=pose.focus||c.position.distanceTo(pose.aim);
   U.aperture.value=pose.iris||0;
 }
 // A nearby transparent shell can bend the living reef behind it.
 // Reuse the water pass target before that pass starts. At this point
 // the opaque reef, eyes and the animal's internal organs are drawn.
 function through(cam){
   if(cam!==camera||renderer.getRenderTarget()!==main)return null;
   renderer.copyFramebufferToTexture(water.texture);
   return water.texture;
 }
 function draw(cam,raw,out){
   U.invP.value.copy(cam.projectionMatrixInverse);U.wCam.value.copy(cam.matrixWorld);
   U.eyeSize.value.set(raw.width,raw.height);
   U.airLens.value=+(cam.position.lengthSq()>=36);
   interfacePass(renderer,cam,raw,cam===reflected);
   renderer.setRenderTarget(raw);renderer.render(scene,cam);
   if(cam===camera)metrics.mark(5);
   U.frame.value=raw.texture;lens(renderer,out);
   if(U.portGap.value>.014&&(ripples.drops.visible||ripples.flow.mesh.visible)){
     const clear=renderer.autoClear;
     renderer.autoClear=false;
     renderer.render(spray,cam);
     renderer.autoClear=clear;
   }
 }
 const dir=v(),volume=new T.Frustum(),proj=new T.Matrix4(),ball=new T.Sphere(v(),6.05+crestLimit);
 // A ray bundle to a bounded object narrows towards the eye. Cull
 // only if one entire cross-section lies inside solid limestone.
 function blocked(eye,x,y,z,r){
   if(x*x+y*y+z*z<.81||r>.75||!api.reef)return false;
   const field=api.reef.distance;
   for(let k=1;k<5;k++){
     const u=k*.2;
     if(field(eye.x+x*u,eye.y+y*u,eye.z+z*u)<-.259-u*r)return true;
   }
   return false;
 }
 const sight={intersectsSphere(s){
   const eye=camera.position,c=s.center;
   // The fish selector reuses a single sphere for many moving fish.
   return volume.intersectsSphere(s)&&!blocked(eye,c.x-eye.x,c.y-eye.y,c.z-eye.z,s.radius);
 }};
 const cupsSight={intersectsSphere(s){
   if(!volume.intersectsSphere(s))return false;
   const c=s.center;
   // These spheres enclose static strips of corallites. A conservative
   // margin covers eye motion up to the next occlusion test.
   const {eye:occlusionEye,serial:epoch}=rays.groups[s.groupIndex??=(nextBundle++&7)];
   if(s.rockEpoch!==epoch){
     s.rockEpoch=epoch;
     s.obscured=blocked(occlusionEye,c.x-occlusionEye.x,c.y-occlusionEye.y,c.z-occlusionEye.z,s.radius+.061);
   }
   return !s.obscured;
 }};
 // Only a static colony may reuse a limestone test. The 4 cm
 // clearance margin exceeds the displacement allowed before expiry.
 const rays=sightlines(),wideBound=new T.Sphere();
 let nextBundle=0;
 function detail(cam,distant,secondary){
   // Pick a ring density by projected edge size. The small hysteresis gap
   // keeps a swaying observer from flicking back and forth between meshes.
   // At the minimum auto scale under sustained load.
   // Reduce distant tessellation without changing the simulation, fish
   // portraits or the camera's physical resolution. Bypass for photos.
   volume.setFromProjectionMatrix(proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   const lean=api.conserve&&!U.photo.value;
   const pixels=Math.abs(cam.projectionMatrix.elements[5])*(secondary?mirror.height:main.height)*(lean?(secondary?.49:.65):1);
   const quality=secondary?.58:U.low.value?.65:1;
   const limit=clamp(pixels*.00324*quality,.98,7.4);
   const clipStatic=cam===camera&&!distant&&!secondary&&cam.position.lengthSq()<32;
   if(clipStatic)rays.advance(cam.position);
   const configure=patch=>{
     const g=patch.geometry,s=g.boundingSphere;
     // Use the point-to-eye volume test only on static, world-space
     // colonies. Release the visibility override before lighting passes.
     if(clipStatic&&!patch.isInstancedMesh&&s&&patch.visible){
       const data=patch.userData,buds=data.buds;
       wideBound.copy(s);wideBound.radius+=.135;
       const off=!volume.intersectsSphere(wideBound);
       const {eye:occlusionEye,serial:epoch}=rays.groups[patch.id&7];
       if(!off&&data.rockEpoch!==epoch){
         data.rockEpoch=epoch;
         data.behindStone=s.radius<.63&&blocked(occlusionEye,s.center.x-occlusionEye.x,s.center.y-occlusionEye.y,s.center.z-occlusionEye.z,s.radius+.111);
       }
       if(off||data.behindStone){
         hidden.push(patch);patch.visible=false;
         if(buds?.visible){hidden.push(buds);buds.visible=false}
         return;
       }
     }
     if(g.ranges){
       // The feeding cups sit on the full-resolution triangle pairs.
       if(patch.userData.sheet?.feeding)g.setIndex(g.nearIndex);
       else chooseGrowth(g,cam,pixels,quality,secondary||lean&&U.shotFocus.value>.12);
       const cups=patch.userData.buds;
       if(cups){
         const h=cups.geometry;
         const metric=pixels*quality*s.radius/Math.max(.063,s.center.distanceTo(cam.position)-s.radius*.653);
         cups.visible=!distant&&metric>(cups.visible?227:283);
         if(cups.visible&&cups.userData.detail)cups.userData.detail(cam,pixels*quality,g);
         else if(cups.visible){
           h.setIndex(metric>1540&&!secondary?h.nearIndex:metric>726?h.midIndex:h.farIndex);
           if(cups.isInstancedMesh&&cups.name==='Radial corallites')trimCups(cups,clipStatic?cupsSight:volume);
         }
       }
       patch.frustumCulled=!distant;
       return;
     }
     const d=s.center.distanceTo(cam.position)-s.radius*.75;
     const full=(!lean||U.shotFocus.value<.15)&&d<limit*(g.index===g.nearIndex?1.14:1);
     g.setIndex(full?g.nearIndex:g.farIndex);
     patch.frustumCulled=!distant;
   };
   if(api.reef?.detail)api.reef.detail(cam,secondary);
   api.grazing?.(cam,secondary);
   api.doris?.detail(cam,secondary);
   api.benthos?.detail(cam,secondary);api.jellies?.detail(cam,secondary);
   api.garden?.detail(cam,pixels,secondary,distant);
   api.filaments?.detail(cam,secondary||distant);
   if(api.plants)api.plants.list.forEach(configure);
   if(api.fragments)api.fragments.forEach(configure);
   if(api.loose)api.loose.visible=!secondary&&cam.position.distanceToSquared(api.loose.boundingSphere.center)<1.991;
   if(api.life)for(const f of api.life.portraits)f.edge.visible=!secondary;
   ocean.visible=!distant||volume.intersectsSphere(ball);

 }
 function crossesHorizon(camera,dist){
   if(Math.abs(dist-6)>=.069)return false;
   // A lens pointing directly into the reef cannot see the horizon.
   // Bound the corners even for the offset and portrait frusta.
   const a=camera.getWorldDirection(dir).dot(camera.position)/dist;
   const p=camera.projectionMatrix.elements;
   const corner=Math.hypot((1+Math.abs(p[8]))/p[0],1/p[5]);
   return a+corner*Math.sqrt(Math.max(0,1-a*a))>-.29*Math.hypot(1,corner);
 }
 // Link and upload only the draws used on the first dive, with the
 // full camera's culling and tessellation. Nothing samples these pixels.
 // No need to compute a floor mirror, shadows, glare or focus for them.
 function prime(jets){

   renderer.setRenderTarget(scratch);
   if(jets){
     detail(camera,clearance(U,camera.position)>.01,false);
     U.frame.value=main.texture;
     renderer.render(spray,camera);
   }else{
     for(const g of api.life.groups)g.select(camera);
     air.visible=sky.visible=false;
     detail(camera,false,false);
     renderer.render(scene,camera);
     for(const patch of hidden)patch.visible=true;hidden.length=0;
     air.visible=sky.visible=true;
   }
   renderer.setRenderTarget(null);
 }
 const hidden=[],lastEye=v(1e3,0,0);
 let lastCast=-100,lastBounce=-100;
 function render(out=null){
   metrics.begin(frames,api.subject,api.touring);
   U.airLens.value=0;ripples();renderer.info.reset();caustics.render(renderer);
   // Keep both projections registered, including while scrubbing through sunset.
   const sunMoved=source.distanceToSquared(U.sun.value)>2.5e-7;
   const y=camera.position.y,dist=6+clearance(U,camera.position);
   // Static macro views keep the full shadow map. A moving light,
   // close swimmer, photo or cut always gets a fresh one. Bound the
   // lifetime of a reused distant projection to two display refreshes.
   metrics.mark(1);
   const clock=U.time.value;
   const macro=api.touring&&dist<5.64&&U.shotFocus.value<.49&&!out&&!U.photo.value;
   const quick=macro&&lastEye.distanceToSquared(camera.position)<.00049&&
     !api.arrivals.responders.some(f=>f.root.visible&&f.p.distanceToSquared(camera.position)<.84);
   const cast=sunMoved||!quick||frames%2===0||Math.abs(clock-lastCast)>.028;
   lastEye.copy(camera.position);
   const clip=dist<=5.93&&volume.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   if(api.life)for(const g of api.life.groups)g.select(camera,api.conserve&&!U.photo.value?0:2,clip&&sight,cast);
   if(sunMoved){placeLight();shadows(true)}
   if(cast){shadows(false);lastCast=clock}
   if(clip&&cast&&api.life)for(const g of api.life.groups)g.trim();
   metrics.mark(2);
   if(!quick||sunMoved||frames%2!==0||Math.abs(clock-lastBounce)>.028){
     bounce?.();lastBounce=clock;
   }
   api.localShade?.update();
   frames++;
   // Skip the floor reflection if the lower ray of the view clears
   // the opposite side of the gallery.
   const bottom=Math.asin(camera.getWorldDirection(dir).y)-camera.fov*Math.PI/360;
   const needMirror=dist>5.93&&bottom<.03-Math.atan((y-floorY)/57);
   air.visible=dist>5.93;
   if(needMirror){
     reflected.copy(camera);
     reflected.position.y=2*floorY-y;
     reflected.up.set(0,-1,0);
     dir.y=-dir.y;reflected.lookAt(dir.add(reflected.position));
     reflected.updateMatrixWorld(true);
     U.mirrorVP.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
     floor.visible=mist.visible=false;
     detail(reflected,true,true);draw(reflected,mirror,refraction);
     floor.visible=mist.visible=true;
   }
   // The reflected floor has already been resolved into refraction. While
   // the pupil straddles the surface, reuse the raw mirror target for the
   // view through the dry part of the aperture. It has the same parallax as
   // the real room even when a ray starts a few millimetres underwater.
   U.airLens.value=+(camera.position.lengthSq()>=36);
   if(crossesHorizon(camera,dist)){
     ocean.visible=sky.visible=false;
     renderer.setRenderTarget(mirror);renderer.render(scene,camera);
     ocean.visible=sky.visible=true;
     U.splitEye.value=1;
   }
   metrics.mark(3);
   detail(camera,dist>6.01,false);
   metrics.mark(4);draw(camera,main,water);
   for(const patch of hidden)patch.visible=true;hidden.length=0;
   metrics.mark(6);
   U.splitEye.value=0;
   ocean.visible=true;
   U.frame.value=water.texture;bright(renderer,bloom);
   U.illum.value=bloom.texture;composite(renderer,out);metrics.end();
   air.visible=true;
 }
 // Reuse the already resolved colour, depth-of-field inputs and bloom
 // on tour changes. Re-running the world here doubled the heaviest frame.
 function remember(){
   U.lastView.value=null;U.dissolve.value=0;
   still.setSize(main.width,main.height);
   U.frame.value=water.texture;
   composite(renderer,still);renderer.setRenderTarget(null);
   U.lastView.value=still.texture;
 }
 // Preload one not-yet-uploaded patch at a time into an eight pixel
 // target. Use a separate projection and leave the active lens alone.
 const scout=new T.PerspectiveCamera(),frustum=new T.Frustum(),scratch=target(8,8,true,hdr);
 const jobs=[];
 // Only speculate on geometry already in the scene. Reuse the final
 // vertex buffers and cap additional speculative uploads for the session.
 const reserve=(mobile?14:(navigator.deviceMemory||4)>=8?96:40)*1048576;
 let speculative=0;
 const planned=new Set(),resident=new WeakSet();

 let scan=null,indexToScan=0;
 function nextSlice(){
   if(!scan)return;
   const list=api.plants.list,extra=api.fragments;
   const end=list.length+extra.length,stop=Math.min(end,indexToScan+32);
   while(indexToScan<stop){
     const i=indexToScan++;
     scan(i<list.length?list[i]:extra[i-list.length]);
   }
   if(indexToScan>=end)scan=null;
 }
 let primeHost=false,hostResident=false;
 function anticipate(pose){
   jobs.length=0;planned.clear();

   for(const fish of api.arrivals?.responders||api.life.portraits){
     if(!fish.root.visible||fish.p.distanceToSquared(pose.pos)>3.24)continue;
     for(const mesh of [fish.body,fish.fins]){
       const detail=mesh?.geometry?.index;
       if(detail?.array&&!resident.has(detail)&&!planned.has(detail)){
         jobs.push({mesh,detail});planned.add(detail);
       }
     }
   }
   primeHost=!hostResident&&pose.pos.distanceToSquared(api.hosts.root)<2.88;
   scout.position.copy(pose.pos);scout.lookAt(pose.aim);
   scout.fov=Math.min(113,pose.fov+12);scout.aspect=camera.aspect;
   scout.near=.00018;scout.far=13;scout.updateProjectionMatrix();scout.updateMatrixWorld();
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(scout.projectionMatrix,scout.matrixWorldInverse));
   function enqueue(mesh){
     const g=mesh.geometry,b=g.boundingSphere;
     if(!b||!frustum.intersectsSphere(b))return;
     const range=b.center.distanceTo(scout.position)-b.radius;
     if(range>3.7)return;
     if(g.midIndex?.array&&range<2.75&&!resident.has(g.midIndex)&&!planned.has(g.midIndex)){
       jobs.push({mesh,geometry:g,detail:g.midIndex});planned.add(g.midIndex);
     }
     if(g.nearIndex?.array&&!resident.has(g.nearIndex)&&!planned.has(g.nearIndex)){
       jobs.push(mesh);planned.add(g.nearIndex);
     }
     const buds=mesh.userData.buds;
     if(buds?.isMesh&&buds.geometry&&buds!==mesh&&range<1.6&&buds.geometry.nearIndex?.array&&!resident.has(buds.geometry.nearIndex)&&!planned.has(buds.geometry.nearIndex)){
       jobs.push(buds);planned.add(buds.geometry.nearIndex);
     }
   }
   scan=enqueue;indexToScan=0;
   nextSlice();
 }
 function warmNext(){
   if(frames-previousUpload<4||uploads.length)return true;
   if(fence){
     if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return true;
     gl.deleteSync(fence);fence=null;
   }
   nextSlice();
   // Exercise the contact-texture path on a single triangle. Keep the
   // working set of instance matrices and the current view untouched.
   if(primeHost){
     primeHost=false;
     const m=api.garden.patches[2].levels[4].m,g=m.geometry;
     const {start,count}=g.drawRange,instances=m.count,visible=m.visible;
     const depth=U.shelterDepth.value,contact=U.contactDetail.value;
     try{
       m.visible=true;m.count=1;g.setDrawRange(0,3);
       U.shelterDepth.value=U.contactDetail.value=1;
       renderer.setRenderTarget(scratch);renderer.render(m,scout);
       hostResident=true;
     }finally{
       renderer.setRenderTarget(null);g.setDrawRange(start,count);
       m.count=instances;m.visible=visible;
       U.shelterDepth.value=depth;U.contactDetail.value=contact;
     }
     return !!scan||jobs.length>0;
   }
   const job=jobs.pop();
   if(!job)return !!scan;
   const m=job.mesh||job,g=m.geometry,index=g.index,detail=job.detail||g.nearIndex;
   if(detail.array){
     const cost=detail.array.byteLength;
     if(speculative+cost>reserve)return !!scan||jobs.length>0;
     speculative+=cost;
     const {start,count}=g.drawRange,visible=m.visible,culled=m.frustumCulled;
     try{
       g.setIndex(detail);g.setDrawRange(0,3);
       m.visible=true;m.frustumCulled=false;
       renderer.setRenderTarget(scratch);
       renderer.render(m,scout);resident.add(detail);
       fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);previousUpload=frames;
     }finally{
       renderer.setRenderTarget(null);g.setIndex(index);g.setDrawRange(start,count);
       m.visible=visible;m.frustumCulled=culled;
     }
   }
   return !!scan||jobs.length>0;
 }
 // Submit the first view and allow pending buffer transfers to retire.
 // Poll without blocking input. A lost context must not trap the opening UI.
 async function settled(){
   const mark=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(!mark)return;
   gl.flush();
   const deadline=performance.now()+1350;
   try{
     while(gl.clientWaitSync(mark,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<deadline)
       await new Promise(resolve=>setTimeout(resolve,6));
   }finally{gl.deleteSync(mark)}
 }
 function captureView(pose){
   U.lastView.value=null;U.dissolve.value=0;
   still.setSize(main.width,main.height);
   view(pose);render(still);
   U.lastView.value=still.texture;
 }
 // Read the very same distance used in the focus pass, after refraction.
 // Encode one texel at logarithmic precision for portable RGBA8 readback.
 const chip=target(1,1,false,false),uv=unit(new T.Vector2()),bytes=new Uint8Array(4);
 const sample=quad({photoFrame:unit(water.texture),where:uv},`
   uniform sampler2D photoFrame;
   uniform vec2 where;
   void main(){
    float d=texture2D(photoFrame,where).a;
    float x=floor(clamp((log2(max(d,.001))+10.)/17.,0.,1.)*65535.+.5);
    gl_FragColor=vec4(floor(x/256.)/255.,mod(x,256.)/255.,0.,1.);
   }`);
 function meter(x,y){
   if(!hdr)return null;
   uv.value.set(x,1-y);
   sample(renderer,chip);
   renderer.readRenderTargetPixels(chip,0,0,1,1,bytes);
   renderer.setRenderTarget(null);
   return 2**((bytes[0]*256+bytes[1])/65535*17-10);
 }
 const api={stream,metrics,photoEdge,conserve:false,spray,through,refreshSurface:ripples,gap:eye=>clearance(U,eye),captureView,meter,U,scene,air,land,fauna,mist,ocean,remember,anticipate,warmNext,settled,renderer,camera,gpu,mobile,hdr,waves,prepare,bake,prime,primeCover:()=>detail(camera,true,false),view,render,size,
  get scale(){return pixel},get frames(){return frames}};
 api.blocked=blocked;
 return api;
}
