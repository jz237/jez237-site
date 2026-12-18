// The near field has actual chipped planes, clefts and cavities. World-light terms
// use the same solar vector as the atmosphere. Texture coordinates never leave the rock.
import {T,V,tau,pi,sin,cos,rng,group,obj,shader,rail,clouds,smooth} from './atelier.js?v=70'
const sun=new V(-.61,.107,-1).normalize()
const skyTrack=[[0,11,6,34,0,0,0,-.35],[12,-3,3.6,23,0,1,0,-.08],
 [19,-7,.32,19,-1,.1,0,.025],[22,-9,.002,17,-1,0,0,0],[24,-10,.025,16,-2,.02,1,.005],
 [28,-8,.14,13.6,0,.24,5,.09],[32,-5.7,.08,12.7,1,.1,8,.028],
 [35,-4,.12,12,1.35,.13,7,.02],[37,-3.37,.19,11.87,-.52,.01,8,0],
 [38,-3.024,.19,11.87,-1.29,-.07,8.93,0],[39.5,-1.93,.066,11.74,-2.3,.09,8.8,-.012],
 [42,.54,.08,11.34,-2.59,.48,5,0],[45,2.7,.18,11.41,2.42,.81,5.45,.055],
 [49,3.6,1.38,12.64,3.16,1.05,5.55,.08],[52,4,2,13,2.95,1.23,6.9,.1],
 [56,2.5,1.76,12.7,1.3,1.32,10,.05],[60,1.3,1.36,11.3,1.3,1.32,10,0],[64,1.3,1.32,9.4,1.3,1.3,2,0]]
export function flight(t){return rail(t,skyTrack)}
const fract=x=>x-Math.floor(x)
function noise(x,y,z){
 let X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),a=smooth(x-X),b=smooth(y-Y),c=smooth(z-Z),out=0
 for(let i=0;i<8;i++){
 let h=Math.imul(X+(i&1),73856093)^Math.imul(Y+((i>>1)&1),19349663)^Math.imul(Z+(i>>2),83492791)
 h=Math.imul(h^(h>>>13),1597334677)
 out+=((h^(h>>>16))>>>0)/4294967296*(i&1?a:1-a)*(i&2?b:1-b)*(i&4?c:1-c)
 }
 return out-.5
}
export function stone(seed,family,detail,hero=false){
 let random=rng(seed),g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position
 const planes=Array.from({length:17},()=>[new V(random()-.5,random()-.5,random()-.5).normalize(),.63+random()*.33])
 const axis=new V(.16+random()*.4,.9,random()*.36).normalize()
 let point=new V,cache=new Map,attr=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i++){
 point.fromBufferAttribute(p,i)
 let key=point.toArray().map(k=>Math.round(k*1e5)).join(',')
 let v=cache.get(key)
 if(!v){
 let {x,y,z}=point,k=seed*3.123
 let l=noise(2.9*x+k,y*2.9,z*2.9),m=noise(8*x,8*y+k,z*8),h=noise(x*21,y*21,z*21+k)
 let a=point.dot(axis),q=1
 for(let [n,r] of planes){let d=point.dot(n);if(d>.5)q=Math.min(q,r/d)}
 let cut=Math.abs(a+.075+.131*l+.069*m),scar=Math.hypot(x-.24,y-.18,z-.952)
 let split=Math.max(0,1-cut*17)*(.129+.091*l)
 let f=q+.24*l+.096*m+.048*h-split
 if(family===2)f+=.23*Math.abs(x)-.21*Math.exp(-x*x*19)+.125*m
 if(hero||seed%4===0)f+=.044*Math.exp(-((scar-.31)**2)/.003)-.106*smooth(.3-scar,0,.235)
 if(hero)f+=noise(x*54,y*54,z*54)*.032+noise(x*97,y*97,z*97)*.017
 let pocket=Math.min(1,split*5+Math.max(0,-m)*.57+Math.max(0,-l)*.43)
 v=[x*f*(family===2?1.58:1.13),y*f*(family===0?.39:.93),z*f*.89,pocket,random()]
 cache.set(key,v)
 }
 p.setXYZ(i,v[0],v[1],v[2]);attr.set([v[3],v[4]],i*2)
 }
 g.setAttribute('silt',new T.BufferAttribute(attr,2))
 if(family===2&&detail>=8){
 // Boulders locked into the waist of a loose double-lobed aggregate.
 let xyz=Array.from(p.array),deposits=Array.from(attr)
 let grain=new T.IcosahedronGeometry(1,0).attributes.position
 for(let j=0;j<52;j++){
 let a=random()*tau,x=(random()-.5)*1.61,d=.46+.24*random(),w=.07+.142*random()**2
 for(let v=0;v<grain.count;v++){
 xyz.push(x+w*grain.getX(v),cos(a)*d+w*.78*grain.getY(v),sin(a)*d+w*grain.getZ(v))
 deposits.push(.23+random()*.28,random())
 }}
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('silt',new T.Float32BufferAttribute(deposits,2))
 }
 g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
// Four light-space height fields baked on the actual ridge. Blend visibility as it rolls.
function shadeRidge(g){
 const p=g.attributes.position,n=258,vis=new Float32Array(p.count*4),P=new V
 for(let frame=0;frame<4;frame++){
 let L=sun.clone().applyAxisAngle(new V(0,1,0),-(frame-1.5)*.37)
 let X=new V(0,1,0).cross(L).normalize(),Y=L.clone().cross(X)
 let depth=new Float32Array(n*n).fill(-3),indices=new Int32Array(p.count),z=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
 P.fromBufferAttribute(p,i);let j=Math.round(129+P.dot(X)*98)+n*Math.round(129+P.dot(Y)*98)
 indices[i]=j;z[i]=P.dot(L)
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){let id=j+a+b*n;depth[id]=Math.max(depth[id],z[i])}
 }
 for(let i=0;i<p.count;i++)vis[i*4+frame]=1-smooth(depth[indices[i]]-z[i],.021,.047)
 }
 g.setAttribute('shade',new T.BufferAttribute(vis,4))
}
const vert=`
attribute vec2 silt;varying vec3 P,N,W;varying float occl,dust,hue;
#ifdef USE_INSTANCING
attribute vec3 orbital;
#else
attribute vec4 shade;
#endif
void main(){
 P=position;dust=silt.x;vec3 v=position,n=normal;
 #ifdef USE_INSTANCING
 float a=orbital.y*(t-38.);
 v.xy*=rot(a);n.xy*=rot(a);v.xz*=rot(a*.73);n.xz*=rot(a*.73);
 v*=.037+.963*(1.-smoothstep(15.,21.95,t)+smoothstep(22.,27.,t));v=(instanceMatrix*vec4(v,1.)).xyz;n=mat3(instanceMatrix)*n;
 v.xz*=rot((t-38.)*orbital.x);n.xz*=rot((t-38.)*orbital.x);
 hue=orbital.z;occl=1.;
 #else
 hue=.18;float k=clamp(1.5+(t-38.)*.57,0.,3.);
 occl=dot(shade,max(vec4(0.),1.-abs(k-vec4(0.,1.,2.,3.))));
 #endif
 W=(modelMatrix*vec4(v,1.)).xyz;N=normalize(mat3(modelMatrix)*n);
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`
const frag=`
varying vec3 P,N,W;varying float occl,dust,hue;
void main(){
 vec3 L=normalize(vec3(-.61,.107,-1.)),V=normalize(cameraPosition-W);
 float pen=mix(1.,smoothstep(5.69,6.22,length(cross(W,L))),step(dot(W,L),0.));
 float dark=ramp(42.,45.,t);
 float near=1.-smoothstep(.45,2.,length(cameraPosition-W));
 vec3 n=normalize(N);
 float grain=noise3(P*43.+hue*76.);
 float vein=noise3(P*10.);
 float fine=noise3(P*157.+vein);
 float fold=abs(P.y+P.x*.3+(.21*vein)-.03);
 float stratum=smoothstep(.002,.021,fold)*.39+.61;
 float height=.025*grain+.005*fine+.039*vein;
 vec3 dx=dFdx(W),dy=dFdy(W),u=cross(dy,n),v=cross(n,dx);
 float det=dot(dx,u);
 vec3 G=(u*dFdx(height)+v*dFdy(height))*sign(det);
 n=normalize(n-.19*near*G/max(1.e-7,abs(det))*.28);
 vec3 base=mix(vec3(.24,.213,.184),vec3(.24,.295,.36),hue);
 base=mix(base,vec3(.46,.386,.32),dust*.48)*stratum*(.43+.73*grain+.39*fine)*(.76+.48*vein);
 float bounce=max(0.,dot(n,-normalize(W)));
 vec3 sunlight=vec3(1.24,1.05,.84)*2.12*pow(max(0.,dot(n,L)),1.11)*pen*occl;
 vec3 fill=(.021+vec3(.142,.081,.057)*bounce+vec3(.052,.075,.098)*(.5+.5*n.y))*(.37+.63*pen);
 #ifndef USE_INSTANCING
 sunlight*=2.7;
 fill+=vec3(.036,.024,.012)*(.28+.72*n.y);
 #endif
 float glint=pow(max(0.,dot(n,normalize(V+L))),38.)*smoothstep(.49,.85,fine)*pen*occl;
 vec3 c=base*(sunlight+fill)*(1.-.71*dust)+vec3(.43,.37,.32)*glint;
 c+=base*dark*vec3(.32,.145,.034)*max(0.,dot(n,normalize(vec3(3.,1.,6.)-W)));
 gl_FragColor=vec4(c,1.);`
export function field(scene,u){
 let r=rng(803),m=shader(u,vert,frag)
 if(prepared){
 let hero
 for(let {attributes,matrix,count} of prepared){
 let g=new T.BufferGeometry()
 for(let [name,[array,size,instanced]] of Object.entries(attributes))
 g.setAttribute(name,instanced?new T.InstancedBufferAttribute(array,size):new T.BufferAttribute(array,size))
 if(!matrix){hero=obj(scene,g,m);continue}
 let o=new T.InstancedMesh(g,m,matrix.length/16)
 o.instanceMatrix.array.set(matrix);o.count=count;o.frustumCulled=false;scene.add(o)
 }
 return orbitRidge(hero)
 }
 let heroGeo=stone(34,1,72,true)
 shadeRidge(heroGeo);let hero=obj(scene,heroGeo,m);hero.scale.setScalar(.355)
 const path=Array.from({length:193},(_,i)=>new V(...flight(16+i*.25).slice(0,3)))
 for(let j=0;j<28;j++){
 let fine=j>=16,g=stone(317+j*29,j%3,fine?9:2),count=fine?51:294
 let attr=new Float32Array(count*3),batch=new T.InstancedMesh(g,m,count),marker=new T.Object3D()
 let placed=0
 for(let tr=0;placed<count&&tr<count*5;tr++){
 let d=fine?9+r()*5:7.1+r()*8.05
 if(Math.abs(d-11.3)<.25||Math.abs(d-8.48)<.088||Math.abs(d-13.67)<.135)continue
 let a=fine?1.03+r()*1.43:r()*tau,belt=.024+.09*Math.pow(.5+.5*sin(13*d),3.)
 let y=(r()+r()-1)*belt*2.8,scale=(fine?.026:.005)+(fine?.122:.064)*r()**4
 let speed=.0096*(11/d)**1.5
 let min=100
 for(let i=0;i<path.length;i+=2){
 let p=path[i],angle=a-speed*(16+i*.25-38)
 let dd=(p.x-d*cos(angle))**2+(p.y-y)**2+(p.z-d*sin(angle))**2;min=Math.min(min,dd)
 }
 if(min<(scale*(j%3===2?2.8:2.35)+.16)**2)continue
 marker.position.set(d*cos(a),y,d*sin(a));marker.rotation.set(r()*6,r()*6,r()*6);marker.scale.setScalar(scale)
 marker.updateMatrix();batch.setMatrixAt(placed,marker.matrix)
 attr.set([speed,(r()-.5)*.31,r()],placed*3);placed++
 }
 g.setAttribute('orbital',new T.InstancedBufferAttribute(attr,3));batch.count=placed;batch.frustumCulled=false;scene.add(batch)
 }
 return orbitRidge(hero)
}
function orbitRidge(hero){
 return t=>{
 let a=1.802+(t-38)*.0081
 hero.position.set(11.59*cos(a),.073,11.59*sin(a));hero.scale.setScalar(.355*smooth(t,22.1,29));hero.rotation.y=(t-38)*.211
 }
}

let prepared
export function survey(){
 if(location.protocol==='file:'||!globalThis.Worker)return
 try {
 const worker=new Worker(new URL('./survey.js?v=70',import.meta.url),{type:'module'})
 worker.onmessage=e=>{if(e.data.terrain){land=e.data.terrain;worker.terminate()}else prepared=e.data}
 worker.onerror=()=>worker.terminate()
 } catch { /* sandboxed embeds and the offline page generate synchronously */ }
}
export let land
