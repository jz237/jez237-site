import * as THREE from 'three';
import {sidewall} from './wheel-wear.js';
import { paintSheet } from './traffic-lettering.js';

export const STEEL = 0xb8b9b1, BRASS = 0xd6a966, IRON = 0x242222;
export const SIDES = [-1, 1];
const white = [16/2048,1-16/1024];
const cache = new Map();
const tau = Math.PI * 2;
const diff = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function unit(p) {
  const len = Math.hypot(...p) || 1;
  return p.map(d => d/len);
}

// Continuous normals across a loft, split at hard edges. Fourth coordinate is
// baked linear occlusion. Each batch has its own compact indexed buffers.
export class Batch {
  constructor() {
    this.p=[]; this.c=[]; this.uv=[]; this.finish=[]; this.index=[]; this.far=[]; this.small=[];
  }
  add([x,y,z,shade=1], color, gloss, uv=white) {
    let col = cache.get(color);
    if (!col) cache.set(color, col = new THREE.Color(color));
    this.p.push(x,y,z);
    this.c.push(col.r*shade,col.g*shade,col.b*shade);
    this.uv.push(...uv);
    this.finish.push(gloss);
    return this.finish.length-1;
  }
  face(points,c,g=0,tex) {
    const start=this.finish.length;
    const m=points.length;
    const edges=cross(diff(points[Math.round(m/3)],points[0]),diff(points[Math.round(2*m/3)],points[0]));
    const broad=this.panes||tex||Math.abs(edges[0])+Math.abs(edges[1])+Math.abs(edges[2])>.00195;
    for(let i=0;i<points.length;i++){
      this.add(points[i],c,g,tex?.[i]);
      if(i>1) {this.index.push(start,start+i-1,start+i);this.far.push(start,start+i-1,start+i);
        if(broad)this.small.push(start,start+i-1,start+i)}
    }
  }
  surface(rows,c,g=0,wrap=true,sampling=0,contour) {
    const n=rows[0].length, offset=this.finish.length;
    for(let k=0;k<rows.length;k++) for(let i=0;i<n;i++){
      const a=this.add(rows[k][i],c,g);
      if(!k || (!wrap && i===n-1)) continue;
      const b=i+1<n?a+1:a-n+1;
      this.index.push(a-n,b-n,b,a-n,b,a);
      if (!sampling) {
        this.far.push(a-n,b-n,b,a-n,b,a);
        if(!contour)this.small.push(a-n,b-n,b,a-n,b,a);
      }
    }
    if(contour){
      // A second, independent sample along each axis lets a wheel have
      // many more compass points than radial bands at reading distance.
      const ladder=(out,across,along)=>{
        const segments=across.length-(wrap?0:1);
        for(let k=1;k<along.length;k++)for(let i=0;i<segments;i++){
          const p=offset+n*along[k-1],delta=(along[k]-along[k-1])*n;
          const a=p+across[i],b=p+across[(i+1)%across.length];
          out.push(a,b,b+delta,a,b+delta,a+delta)
        }
      };
      ladder(this.small,contour[0],contour[1]);
      if(sampling===3)ladder(this.far,contour[2],contour[3])
    }
    // At the scale of a wet street reflection, the grille wires,
    // inside handles and rims of the instruments are below one pixel.
    // Keep the body buck, paint and all decals, and the axle radii.
    if(sampling===1){
      let diameter2=0;
      for(const row of rows){
        const lo=row[0],hi=row[n>>1];
        const x=lo[0]-hi[0],y=lo[1]-hi[1],z=lo[2]-hi[2];
        diameter2=Math.max(diameter2,x*x+y*y+z*z)
      }
      if(diameter2>.00258){
        const sides=Math.min(n,diameter2>.28?11:diameter2>.041?7:4);
        const step=n>=12&&rows.length>=4?2:1;
        for(let k=0;k<rows.length-1;k+=step){
          const next=Math.min(k+step,rows.length-1);
          for(let i=0;i<sides;i++){
            const a=offset+k*n+Math.round(i*n/sides),b=offset+k*n+Math.round((i+1)*n/sides)%n;
            const d=(next-k)*n;
            this.small.push(a,b,b+d,a,b+d,a+d)
          }
        }
      }
    }
    // Reuse exact positions, UVs and full-mesh normals. A second set of
    // indices connects fewer samples around round stock below a few pixels.
    if (sampling===1) {
      const sides=Math.min(n,Math.max(4,Math.ceil(n*.45)));
      for(let k=1;k<rows.length;k++)for(let i=0;i<sides;i++){
        const at=offset+k*n;
        const a=at+Math.round(i*n/sides),b=at+Math.round((i+1)*n/sides)%n;
        this.far.push(a-n,b-n,b,a-n,b,a);
      }
    }
  }
  box(x,y,z,w,h,d,c,g=0) {
    const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,r=z-d/2,f=z+d/2;
    const p=[[a,l,r,.76],[a,l,f,.76],[b,l,f,.76],[b,l,r,.76],
      [a,u,r],[a,u,f],[b,u,f],[b,u,r]];
    this.face(p.slice(0,4).reverse(),c,g);
    this.face(p.slice(4),c,g);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      this.face([p[i],p[j],p[j+4],p[i+4]],c,g);
    }
  }
  // Rotational section in local X (wheel), Y (dome) or Z (lamp).
  turn(axis,x,y,z,profile,c,g=0,n=16,ratio=1) {
    const rows=profile.map(([v,r,a=1])=>{
      const row=[];
      for(let i=0;i<n;i++){
        const b=r*Math.cos(tau*i/n), d=r*Math.sin(tau*i/n)*ratio;
        row.push(axis==='x'?[x+v,y+b,z+d,a]:axis==='y'?
          [x+b,y+v,z+d,a]:[x+b,y+d,z+v,a]);
      }
      return row;
    });
    this.surface(rows,c,g,true,1);
  }
  egg(x,y,z,rx,ry,rz,c,g=0,n=10,m=6) {
    const profile=[];
    for(let j=0;j<=m;j++){
      const t=Math.PI*(j/m-.5);
      profile.push([ry*Math.sin(t),Math.max(.0001,rx*Math.cos(t)),.76+.24*j/m]);
    }
    this.turn('y',x,y,z,profile,c,g,n,rz/rx);
  }
  rod(a,b,r,c,g=0,n=6,r2=r,cap=false) {
    const t=unit(diff(b,a));
    const u=unit(cross(t,Math.abs(t[1])>.92?[0,0,1]:[0,1,0]));
    const v=cross(t,u);
    const ends=[ring(a,u,v,r,n),ring(b,u,v,r2,n)];
    this.surface(ends,c,g,true,Math.max(r,r2)<.007?2:1);
    if(cap) {
      this.face(ends[0].reverse(),c,g);
      this.face(ends[1],c,g);
    }
  }
  line(points,r,c,g=0,n=5,closed=false) {
    const rows=[], l=points.length;
    let prev;
    for(let j=0;j<l;j++){
      const t=unit(diff(points[j+1]??points[closed?0:l-1],points[j-1]??points[closed?l-1:0]));
      let v=cross(t,prev ?? [0,1,0]);
      if(Math.hypot(...v)<.001) v=cross(t,[0,0,1]);
      v=unit(v);
      prev=cross(v,t);
      rows.push(ring(points[j],prev,v,r,n));
    }
    if(closed) rows.push(rows[0]);
    this.surface(rows,c,g,true,r<.008?2:1);
  }
  // Flat decal: vector from left edge to right edge as viewed from outside.
  print(uv,x,y,z,dx,h,dz=0,g=.04,tilt=0) {
    const [u,v,U,V]=uv;
    this.face([[x-dx/2,y-h/2,z-dz/2-tilt/2],[x+dx/2,y-h/2,z+dz/2-tilt/2],
      [x+dx/2,y+h/2,z+dz/2+tilt/2],[x-dx/2,y+h/2,z-dz/2+tilt/2]],
      0xffffff,g,[[u,v],[U,v],[U,V],[u,V]]);
  }
  mesh(material,name,shadow=true) {
    const geo=new THREE.BufferGeometry();
    for(const [key,values,n] of [['position',this.p,3],['color',this.c,3],
      ['uv',this.uv,2],['finish',this.finish,1]]) {
      geo.setAttribute(key,new THREE.Float32BufferAttribute(values,n));
    }
    geo.setIndex(this.index);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=name;
    if(this.far.length<this.index.length*.933||this.small.length<this.index.length*.89){
      const count=this.index.length,far=this.far.length,tiny=this.small.length;
      geo.setIndex(this.index.concat(this.far,this.small));
      geo.setDrawRange(0,count);
      mesh.userData.section=(near,age,coarse)=>coarse?
        geo.setDrawRange(count+far,tiny):geo.setDrawRange(near?0:count,near?count:far)
    }
    mesh.castShadow=mesh.receiveShadow=shadow;
    return mesh;
  }
}

function ring(p,u,v,r,n) {
  const row=[];
  for(let i=0;i<n;i++){
    const a=r*Math.cos(tau*i/n), b=r*Math.sin(tau*i/n);
    row.push([p[0]+a*u[0]+b*v[0],p[1]+a*u[1]+b*v[1],p[2]+a*u[2]+b*v[2]]);
  }
  return row;
}

// Re-use the real elevations across the street (same plate as the shops).
// The observer moves with the eye, but the reflection stays fixed in space.
const lightFinish = `
if (vFinish < -1.5) {
  // Headlights: -2 (south end), -3 (north). Red markers: -4, -5.
  bool tail = vFinish < -3.5;
  float endSign = mod(floor(.5-vFinish),2.) < .5 ? 1. : -1.;
  float power = max(0.,(tail ? -endSign : endSign)*trafficSignal);
  vec3 tint = tail ? vec3(1.) : vec3(1.,.86,.66);
  outgoingLight += diffuseColor.rgb*tint*(.22+1.28*power);
} else if (vFinish < 0.) {
  outgoingLight += diffuseColor.rgb * -vFinish;
} else if (vFinish>1.5&&vFinish<7.5) {
  ${sidewall}
} else if (vFinish > .001) {
  vec3 eyeDir = normalize(vViewPosition);
  float edge = clamp(1. - abs(dot(eyeDir, normal)),0.,1.);
  vec3 r = inverseTransformDirection(reflect(-eyeDir, normal), viewMatrix);
  vec3 p = cameraPosition - (vec4(vViewPosition,0.)*viewMatrix).xyz;
  float reach=(11.35-sign(r.x)*p.x)/max(abs(r.x),.024);
  vec2 wall=p.zy+r.zy*reach;
  float east=step(.0,r.x);
  float u=mix((16.-wall.x)/112.,(wall.x+96.)/112.,east);
  float h=wall.y/24.;
  float clear=1.-smoothstep(.084,.561,r.y);
  float contrast=smoothstep(.012,.031,abs(r.x));
  float line=smoothstep(0.,.071,min(u,1.-u))*contrast;
  float sky=max(smoothstep(.865,.998,h),1.-line);
  vec3 beam=mix(vec3(.844,.779,.634),vec3(.236,.464,.706),1.-clear);
  vec3 city=texture2D(streetLight,vec2(clamp(u,.002,.998),.5*(east+clamp(h,.004,.994))),.32).rgb;
  vec3 env=mix(city*vec3(1.234,1.227,1.263),beam,sky);
  vec3 below=vec3(.074,.078,.075);
  #ifdef USE_MAP
   if(r.y<-.018&&h<.014&&length(vViewPosition)<19.){
    float fall=max(.015,p.y)/max(.014,-r.y);
    vec2 hit=p.xz+r.xz*fall;
    vec3 wet=texture2D(stones,hit*vec2(1.,-1.)/1.94,1.62).rgb;
    float ambient=.47+.46*smoothstep(.04,.817,fall);
    float shine=pow(max(0.,1.+r.y),3.);
    float curb=smoothstep(6.348,6.59,abs(hit.x));
    vec3 roadTone=mix(wet*vec3(.93,.98,1.04),vec3(.182,.152,.121),curb*.617);
    vec3 glints=ambient*(roadTone+vec3(.12,.108,.079)*shine);
    below=mix(below,glints,1.-smoothstep(6.,17.,length(vViewPosition)));
   }
  #endif
  env=mix(below,env,smoothstep(-.047,.014,h));
  float farGlow=smoothstep(21.,92.,reach);
  env=mix(env,vec3(.54,.52,.425),farGlow*.144);
  float f = vFinish>9.5?.266:min(1.,vFinish);
  float spec = pow(max(0.,dot(r,normalize(vec3(-38.,43.,-28.)))),150.);
  float gloss = min(1., f*(.38+1.55*edge*edge));
  float metal = smoothstep(.46,.85,f);
  vec3 shine = env*mix(vec3(1.),diffuseColor.rgb*1.58,metal);
  outgoingLight = mix(outgoingLight,shine,mix(gloss,.91,metal));
  outgoingLight += vec3(1.,.9,.68)*spec*3.5*f;
  // The bottom few inches of old lacquer carry a light film of street dust.
  float chalk = (1.-metal)*(1.-smoothstep(.235,.68,p.y));
  outgoingLight = mix(outgoingLight,vec3(.085,.067,.043),.103*chalk);
  // Stipple, never screen noise. Fade to the mean when the oxide
  // specks get smaller than a pixel.
  vec2 mill=vec2(bodyPoint.z+bodyPoint.x*.79,bodyPoint.y-.23*bodyPoint.x);
  float nearby=1.-smoothstep(.002,.009,length(fwidth(mill)));
  vec3 hash=fract(vec3(floor(mill*341.),5.46)*vec3(.3133,.1811,.584));
  hash+=dot(hash,hash.yzx+15.764);
  float grit=fract((hash.x+hash.z)*hash.y);
  #ifdef USE_MAP
   float streaks=.54+.21*sin(mill.x*21.+.26*sin(mill.y*34.))+.22*sin(mill.x*66.);
   float dust=chalk*streaks+nearby*(grit-.5)*.16;
   outgoingLight*=1.-.122*dust;
   outgoingLight+=vec3(.235,.167,.095)*chalk*(.144*streaks+.136*nearby*grit);
   outgoingLight+=env*.19*f*edge;
   if(vFinish<1.5&&nearby>.001){
    // Polishing marks break the reflected light into short glints.
    // At the running board the same film is clouded with road spray.
    vec3 wax=texture2D(coachSkin,mill/.436).rgb-vec3(.5);
    float swirl=nearby*clamp(wax.g+.12*wax.r,-.36,.45);
    float silt=clamp(.12+.76*wax.b,.0,.51)*chalk*nearby;
    float glaze=mix(.066,.193,metal);
    outgoingLight*=1.+swirl*.39-.28*silt;
    outgoingLight+=vec3(.279,.213,.139)*silt*.416;
    outgoingLight+=(env+vec3(.102,.099,.083))*glaze*swirl;
    outgoingLight+=max(0.,swirl-.103)*vec3(.052,.042,.033)*(1.+2.*edge);
   }
   if(vFinish>9.5){
    float flare=pow(max(0.,dot(r,normalize(vec3(-.44,.1,.81)))),11.);
    vec3 bulb=vFinish>10.5?vec3(1.,.521,.171):vec3(1.,.91,.722);
    if(vFinish>11.5){
     vec2 ruby=vec2(abs(bodyPoint.x)-.695,(bodyPoint.y-.536)/1.36);
     float ridges=sin(length(ruby)*2210.);
     float facet=cos(ruby.x*857.)*sin(ruby.y*754.);
     float relief=1.-smoothstep(.0007,.0033,length(fwidth(ruby)));
     float hot=pow(clamp(dot(r,normalize(vec3(.26,.45,-.853))),.0,1.),14.);
     float prism=(.083*ridges+.071*facet)*relief;
     outgoingLight*=vec3(.69,.44,.485);
     outgoingLight+=vec3(.245,.009,.002)*(.53+prism*2.+hot);
     outgoingLight+=vec3(.831,.36,.213)*hot*(.55+prism*2.3);
    }
    outgoingLight+=bulb*(.071+.146*flare+.19*spec)*diffuseColor.rgb;
   }
  #else
   vec2 wiper=vec2(.362-abs(bodyPoint.x),(bodyPoint.y-1.032)*1.264);
   float sweep=length(wiper);
   float wiped=(1.-smoothstep(.304,.314,sweep))*smoothstep(.005,.021,wiper.y);
   float groove=.5+.5*cos(967.*sweep);
   float clearBand=wiped*smoothstep(.39,.49,bodyPoint.z)*(1.-smoothstep(1.14,1.21,bodyPoint.z));
   float dust=(.014+.008*nearby*(grit-.31))*(1.-clearBand);
   float bend=pow(edge,2.72);
   float faint=nearby*clearBand*groove*.007;
   vec3 blue=mix(env,vec3(.518,.547,.535),.095);
   outgoingLight=mix(outgoingLight*.178,blue,.815)+vec3(.025,.027,.025)*spec;
   diffuseColor.a=.103+.623*bend+dust+faint+.029*nearby;
  #endif
}
#include <opaque_fragment>
`;

function coat(map,fade,signal,plates) {
  const material=new THREE.MeshLambertMaterial({
    vertexColors:true, side:THREE.DoubleSide, map,
    transparent:!map, opacity:map?1:.32, alphaTest:map ? .44 : 0,
    depthWrite:!!map
  });
  material.forceSinglePass=true;
  material.onBeforeCompile=shader=>{
    const {street}=plates,road=map&&plates.road,skin=map&&plates.skin;
    shader.uniforms.trafficFade=fade;
    shader.uniforms.streetLight={value:street};
    shader.uniforms.stones={value:road||street};
    shader.uniforms.coachSkin={value:skin||road||street};
    shader.uniforms.trafficSignal=signal;
    shader.vertexShader='attribute float finish; varying float vFinish; varying vec3 bodyPoint;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',
        'vFinish = finish; bodyPoint=position;\n#include <begin_vertex>');
    shader.fragmentShader='uniform float trafficFade, trafficSignal; varying float vFinish; varying vec3 bodyPoint; uniform sampler2D streetLight,stones,coachSkin;\n'+
      shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if (trafficFade < .999) {
          float screenDot = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          if (screenDot > trafficFade) discard;
        }
      `).replace('#include <opaque_fragment>',lightFinish);
  };
  return material;
}

function softContact() {
  const n=64, bytes=new Uint8Array(4*n*n).fill(255);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const a=Math.abs((x+.5)*2/n-1), b=Math.abs((y+.5)*2/n-1);
    const r=Math.pow(a**3 + b**3,1/3);
    bytes[4*(x+y*n)+3]=Math.round(255*(1-THREE.MathUtils.smoothstep(r,.37,1)));
  }
  const map=new THREE.DataTexture(bytes,n,n);
  map.magFilter=map.minFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return map;
}

function underbody(texture,quads,fade) {
  const p=[], uv=[], c=[], indices=[];
  for(const [x,z,w,d,opacity,skew=0] of quads){
    const offset=p.length/3;
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      p.push(x+w*a*.5+skew*b,.012,z+d*b*.5);
      c.push(1,1,1,opacity);
      uv.push((a+1)*.5,(b+1)*.5);
    }
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(c,4));
  geo.setIndex(indices);
  const mat=new THREE.MeshBasicMaterial({map:texture,color:0x19120e,vertexColors:true,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const mesh=new THREE.Mesh(geo,mat);
  mesh.name='Pavement occlusion';
  mesh.onBeforeRender=()=>{ mat.opacity=fade.value; };
  mesh.renderOrder=-1;
  return mesh;
}

export function makeShop(fleet) {
  const plates={};
  function fit(street,road,skin){Object.assign(plates,{street,road,skin})}
  const { sheet, art }=paintSheet(fleet);
  const shade=softContact(), vehicles=[];
  function start(name,width,length,moving,radius) {
    const group=new THREE.Group(), fade={value:1}, signal={value:0}, axles=[];
    group.name=name;
    group.userData={width,length,moving,radius,fade,signal,axles};
    vehicles.push(group);
    const metal=coat(sheet,fade,signal,plates), body=new Batch(), glass=new Batch();
    glass.panes=true;
    const shadows=[];
    function mount(batch,name,x,y,z) {
      const m=batch.mesh(metal,name);
      m.position.set(x,y,z);
      group.add(m);
      return m;
    }
    function axle(rolling,z) {
      axles.push(mount(rolling,'Road wheels',0,radius,z));
    }
    function finish() {
      group.add(body.mesh(metal,'Coachwork'),
        glass.mesh(coat(null,fade,signal,plates),'Safety glass',false),
        underbody(shade,shadows,fade));
      return group;
    }
    return {body,glass,art,shadows,finish,axle,mount};
  }
  return {start,vehicles,fit};
}
