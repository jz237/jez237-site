import { fringe } from './fringe.js';
// Inside the exhibit there is no cabinet. Continue its terrain beyond the cut, and wrap the
// existing valley painting around the horizon instead of showing the edges of three flat panels.
import {
  Vector2,
  Group,
  Mesh,
  SphereGeometry,
  ShaderMaterial,
  BackSide,
  BufferGeometry,
  Float32BufferAttribute,
  DoubleSide,
} from 'three';

// The last ground rings sample the *same* sky ray as the dome. Even a high
// camera looking down over the forest sees no seam where the terrain ends.
const atmosphere = `
uniform sampler2D uValley;
uniform vec3 uDay;
uniform vec3 uLightDir;
uniform float uStorm, uGolden, uNight;
varying vec3 point;

// Extend the weather past the enclosure. Sample the cloud system's tiling
// volume on an upper layer, separate from the clouds in reach of the hand.
// The fade below treetop level rejoins the distant valley painting.
#ifdef JT_SKY_DECK
uniform highp sampler3D uDeck;
uniform float uTime, uFlash;
vec3 highSky(vec3 v, vec3 base){
  float curtain=smoothstep(.042,.354,v.y);
  if(curtain<.002)return base;
  float storm=clamp(uStorm,0.,1.);
  float dusk=uGolden*(1.-uNight);
  vec2 uv=v.xz/(.39+max(.0,v.y));
  vec3 q=vec3(uv.x*.31+.013,uv.y*.49,.49)+vec3(-.0014,.0011,.00018)*uTime;
  vec4 low=texture(uDeck,q);
  vec4 detail=texture(uDeck,q*2.47+.12*low.gab);
  float fine=texture(uDeck,q*5.24-.084*detail.bra).b;
  float density=.48*low.r+.18*low.g+.21*detail.g+.085*detail.a+.045*fine;
  float cover=smoothstep(.52-.26*storm,.81-.20*storm,density);
  float hole=smoothstep(.11,.67,low.a*.51+low.r*.49);
  float glare=pow(max(0.,dot(v,uLightDir)),9.);
  float up=smoothstep(.04,.66,v.y);
  vec3 blue=mix(vec3(.54,.72,.87),vec3(.05,.24,.52),up);
  blue+=vec3(1.,.74,.48)*glare*.69;
  vec3 fair=vec3(.85,.91,.985)*(1.24-.4*density)+glare*vec3(.53,.33,.14);
  vec3 sky=mix(blue,fair,cover*(.56+.24*hole));
  sky=mix(sky,base,.34+(1.-up)*.32);
  sky=mix(sky,mix(vec3(.67,.32,.18),vec3(.215,.235,.39),up)+vec3(.74,.46,.29)*cover,dusk*.66);
  sky=mix(sky,base*vec3(.91,1.01,1.13)+vec3(.07,.12,.24)*cover*(.3+glare),uNight);
  vec3 highlight=vec3(.32,.405,.55)*(.52+hole*.52+glare*.29);
  vec3 overcast=mix(highlight,vec3(.038,.059,.112)*(.83+.31*fine),cover);
  overcast=mix(overcast,base,.12+.39*(1.-up));
  sky=mix(sky,overcast,storm*.95);
  sky+=vec3(.37,.52,.83)*uFlash*(.23+cover*.65);
  return mix(base,sky,curtain);
}
#endif
vec3 beyond(vec3 v) {
  float lon=fract(atan(v.x,-v.z)*.477464829+.506+.026*v.z-.024*v.x);
  float y=clamp(.315+v.y*1.41,.007,.997);
  // Wrap in a short overlap instead of reflecting whole mountain ranges.
  vec2 uv=vec2(.92*lon+.08,y);
  vec3 paint=texture2D(uValley,uv).rgb;
  if(lon>.913)paint=mix(paint,texture2D(uValley,vec2(uv.x-.92,y)).rgb,smoothstep(.913,.999,lon));
  float gold=uGolden*(1.-uNight);
  float lit=pow(max(0.,dot(uLightDir,v)),6.);
  vec3 sky=mix(vec3(.47,.68,.87),vec3(.07,.25,.54),smoothstep(.13,.89,v.y));
  sky=mix(sky,vec3(.26,.32,.41),uStorm*.87);
  float clouds=smoothstep(.54,.98,paint.r);
  float blue=.14+.54*smoothstep(.15,.36,v.y)*(1.-.61*clouds);
  vec3 col=mix(paint,sky,blue*(1.-gold*.78));
  col=mix(col,sky,smoothstep(.34,.49,v.y));
  col=mix(col,vec3(.085,.126,.087),1.-smoothstep(-.33,-.12,v.y));
  col=mix(col,vec3(.25,.32,.39)*(.65+col.g),uStorm*.76);
  col+=lit*(.09+gold*.52)*vec3(1.,.74,.42)*(1.-uStorm)*(1.-uNight);
  col=mix(col,vec3(.93,.51,.27),gold*.3*(1.-smoothstep(.04,.41,abs(v.y-.125))));
  col*=mix(vec3(1.),vec3(.46,.69,.99),uNight);
  #ifdef JT_SKY_DECK
    col=highSky(v,col);
  #endif
  return col*uDay;
}`;

// The orbit and the entry dolly can look back through the outer hills.
// Open a shallow foreground on the observer's side only. Treat the two
// axes separately so corners join as the camera rounds the enclosure.
// Use world distances, leaving the shared shoreline and far ridges intact.
const foreground = `
uniform vec2 uBounds;
float onNearSide(){
  vec2 over = cameraPosition.xz*sign(position.xz)-uBounds;
  vec2 bank = smoothstep(vec2(-.7),vec2(1.18),abs(position.xz)-uBounds);
  vec2 facing = smoothstep(vec2(.08),vec2(1.63),over)*bank;
  return max(facing.x,facing.y);
}
`;
const sky =
  atmosphere +
  `
void main() {
  gl_FragColor=vec4(beyond(normalize(point-cameraPosition)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// Both sides of the seam finish in the same world-space moss. Keep the
// detailed terrain shader on the narrow strip that touches the exhibit,
// including its snow, footprints, and moisture. Beyond it, the ridge uses
// just the ground noise and lighting at a fraction of the shading cost.
const moss = `
float jtHash(vec2 p){
  vec3 k=fract(p.xyx*vec3(.1031,.103,.0973));
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
}
float jtHill(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(jtHash(i),jtHash(i+vec2(1,0)),f.x),mix(jtHash(i+vec2(0,1)),jtHash(i+1.),f.x),f.y);
}
vec3 jtMoss(vec3 p, float q, vec3 sun) {
  vec2 xz=p.xz;
  float n=jtHill(1.6*xz)*.35+jtHill(6.1*xz)*.32+jtHill(23.*xz)*.21+jtHill(82.*xz)*.12;
  vec3 N=normalize(cross(dFdx(p),dFdy(p)));
  float diff=.39+.61*max(0.,dot(N*sign(N.y),sun));
  vec3 c=mix(vec3(.024,.047,.018),vec3(.15,.19,.064),smoothstep(.31,.74,n));
  c=mix(c,vec3(.107,.093,.079)*(.62+n),smoothstep(.052,.46,1.-abs(N.y)));
  c=mix(c,vec3(.031,.154,.136)*(.86+n),1.-smoothstep(-.016,.05,p.y));
  float speck=jtHill(xz*175.)-.5;
  vec3 lichen=mix(vec3(.056,.064,.029),vec3(.205,.201,.093),smoothstep(.18,.83,n+.076*speck));
  float shore=(1.-smoothstep(.05,.24,p.y+(n-.5)*.08))* (1.-smoothstep(.51,1.48,q));
  lichen=mix(lichen,vec3(.25,.218,.161),shore*.86);
  lichen*=.95+.23*speck+.14*(jtHill(xz*41.)-.5);
  return mix(lichen,c*diff,smoothstep(1.02,3.81,q));
}
`;
// Reuse the exhibit's compiled terrain on the apron. A narrow film of
// moss blends out its edges without compiling another full terrain program
// or dipping into the water surface in front of it.
function seam(geometry, uniforms) {
  const mat = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
    vertexShader: `
      varying vec3 point;
      void main() {
        point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:
      moss +
      `
      uniform vec2 uBounds;
      uniform vec3 uLightDir, uDay;
      varying vec3 point;
      void main(){
        vec2 outset=abs(point.xz)-uBounds;
        float q=max(outset.x,outset.y);
        vec3 c=jtMoss(point,q,uLightDir)*uDay;
        gl_FragColor=vec4(c,smoothstep(.065,.53,q));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const layer = new Mesh(geometry, mat);
  layer.name = 'valley-moss';
  layer.renderOrder = -6;
  return layer;
}

const ground =
  atmosphere +
  moss +
  `
varying float range;
void main(){
  vec3 far=beyond(normalize(point-cameraPosition));
  float valley=1.-smoothstep(.32,1.85,point.y);
  float fog=smoothstep(1.,10.4,range)*(.22+.34*valley);
  vec3 rgb=mix(jtMoss(point,range,uLightDir),vec3(.35,.46,.47),fog)*uDay;
  gl_FragColor=vec4(mix(rgb,far,smoothstep(4.2,14.,range)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const treeFragment =
  atmosphere +
  `
uniform sampler2D uTree;
varying vec4 vC;
varying vec2 vUV;
varying float range;
void main(){
  vec3 v=point-cameraPosition;
  float len=length(v);
  vec4 t=texture2D(uTree,vUV);
  // Use the painting's translucent crowns, keying out the pale air between
  // branches. This lets us layer real ridgeline silhouettes in a depth pass.
  float alpha= (1.-smoothstep(.046,.22,t.g))*smoothstep(.54,1.,t.a);
  alpha=max(alpha,1.-smoothstep(.26,.46,vUV.y));
  alpha*=smoothstep(1.4,3.7,len)*vC.a;
  alpha*=1.-smoothstep(.61,.72,vUV.y);
  alpha*=smoothstep(-.04,.14,vUV.y);
  if(alpha < .012) discard;
  float depth=smoothstep(.0,10.,range);
  float valley=1.-smoothstep(.2,1.91,point.y);
  vec3 col=vec3(.023,.034,.025)+(t.rgb*vec3(.91,1.09,.91)) * vC.rgb;
  col=mix(col,vec3(.30,.41,.416),.022+depth*(.18+.27*valley));
  vec3 far=beyond(normalize(v));
  gl_FragColor=vec4(mix(col*uDay,far,smoothstep(4.5,12.,range)),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function valleyRim(ctx) {
  const T = ctx.terrain,
    { halfW: w, halfD: d } = ctx.box;
  const a = [],
    index = [],
    r = [],
    low = ctx.quality.tier === 0;
  const count = low ? 106 : 168;
  const steps = [0, 0.07, 0.2, 0.38, 0.6, 0.88, 1.22, 1.6, 2, 2.55, 3.2, 4, 4.9, 6, 7.2, 8.6, 10.2, 12.2, 14.5, 18];
  const sides = [
    [w, -d, w, d],
    [w, d, -w, d],
    [-w, d, -w, -d],
    [-w, -d, w, -d],
  ];
  const pos = [],
    colour = [],
    uv = [],
    dist = [],
    ix = [];
  let seed = 3776;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function hill(x, z, h, q) {
    const ridges =
      Math.sin(x * 0.48 + Math.cos(z * 0.73)) * 0.3 +
      Math.sin(z * 0.75 - x * 0.35) * 0.21 +
      Math.cos(z * 2.3 + x * 1.7) * 0.052 +
      Math.sin(x * 1.24 - z * 0.45) * 0.09;
    const height = 0.24 + (0.48 + ridges) * Math.min(q * 0.32, 2.31);
    return Math.max(-0.014, h + (height - h) * (1 - Math.exp(-q * 0.62)) + Math.min(q, 0.36) * ridges);
  }
  // The terrain stops just inside the glass, and its snowy roof changes
  // height with the weather. Share its boundary vertices, normals and
  // shader so neither a gap nor a straight wall appears with the case off.
  const G = ctx.modules.terrain.grid;
  const edgeStride = 5;
  function verge() {
    const pos = [],
      normals = [],
      tri = [],
      stride = edgeStride;
    const near = [0, 0.097, 0.31, 0.61, 1.07];
    for (let side = 0; side < 4; side++) {
      const n = side % 2 === 0 ? G.segZ : G.segX;
      for (let j = 0; j <= n; j++) {
        const i = 3 * [j * G.nx + G.segX, G.nz * G.nx - 1 - j, (G.segZ - j) * G.nx, j][side];
        const x = G.pos[i],
          z = G.pos[i + 2],
          h = G.pos[i + 1];
        for (let k = 0; k < stride; k++) {
          const q = near[k];
          const x1 = x * (1 + q / w),
            z1 = z * (1 + q / d);
          const wave = Math.sin(x * 3 + z * 4.1) * 0.038 + Math.cos(z * 10.1 - x * 5.7) * 0.023;
          const drop = k === 0 ? 0 : k === 4 ? -0.18 : k === 3 ? wave - 0.013 : 0.025;
          const y = k === 0 ? h : hill(x1, z1, h, q) + drop;
          const a = pos.length / 3,
            b = a - stride;
          pos.push(x1, y, z1);
          normals.push(G.nrm[i], G.nrm[i + 1], G.nrm[i + 2]);
          if (k && j) tri.push(a, b, b - 1, a, b - 1, a - 1);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setIndex(tri);
    g.computeVertexNormals();
    const out = g.attributes.normal;
    for (let j = 0; j < out.count; j += stride) {
      out.setXYZ(j, normals[j * 3], normals[j * 3 + 1], normals[j * 3 + 2]);
    }
    return g;
  }
  for (const [x0, z0, x1, z1] of sides) {
    const n = x1 === x0 ? Math.ceil((count * d) / w) : count;
    const start = r.length;
    const xy = (j, q) => [(x0 + (x1 - x0) * j) * (1 + q / w), (z0 + (z1 - z0) * j) * (1 + q / d)];
    for (let j = 0; j <= n; j++) {
      const [x, z] = xy(j / n, 0),
        h = T.height(x, z);
      for (let k = 0; k < steps.length; k++) {
        const q = steps[k],
          [X, Z] = xy(j / n, q);
        const p = r.length;
        a.push(X, hill(X, Z, h, q) - (q < 0.59 ? 0.058 : 0), Z);
        r.push(q);
        if (k && j) {
          const v = p - steps.length;
          index.push(p, v, v - 1, p, v - 1, p - 1);
        }
      }
    }
    // Stands follow the actual triangulated surface, including the concave
    // sides of the hills. Every trunk reaches the surface below its own root.
    const stride = steps.length;
    function floor(f, k) {
      const j = Math.min(n - 1, Math.floor(n * f)),
        t = n * f - j;
      const a0 = start + j * stride + k;
      return a[3 * a0 + 1] * (1 - t) + a[3 * (a0 + stride) + 1] * t;
    }
    for (const k of low ? [16, 14, 12, 10, 8] : [16, 15, 14, 13, 12, 11, 10, 9, 7]) {
      const q = steps[k];
      const span = Math.hypot(...xy(0, q).map((x, i) => x - xy(1, q)[i]));
      const size = 1.8 + rand() * 1.25;
      const stands = Math.max(2, Math.ceil(span / (size * 1.15)));
      const wide = 1 / stands;
      for (let i = 0; i < stands; i++) {
        const f0 = i * wide,
          f1 = (i + 1) * wide;
        const [mx, mz] = xy(f0 + wide * 0.5, q);
        const open = Math.cos(mx * 0.96 + mz * 0.48) + Math.cos(mz * 0.83 - mx * 0.4);
        if ((q < 3 && open < 0.26) || (open < -0.93 && rand() < 0.6)) continue;
        const bottom = 0.14 + 0.15 * rand(),
          tall = size * (0.72 + rand() * 0.29) * Math.min(1, q * 0.35);
        const uvSize = (wide * span) / (tall * 6.4),
          u0 = rand() * (1 - uvSize);
        const tint = 0.46 + rand() * 0.67,
          g = 0.87 + rand() * 0.26;
        const cols = Math.ceil(n / stands);
        const level = floor(f0 + wide * 0.5, k);
        const drift = 0.2 * (rand() - 0.5);
        for (let j = 0; j <= cols; j++) {
          const f = f0 + ((f1 - f0) * j) / cols,
            [x, z] = xy(f, q),
            h = floor(f, k);
          const opening = smoothEdge(j / cols);
          const base = h - bottom - 0.056;
          // Maintain a constant texel scale on the slopes. Anchor the roots
          // below grade and clip the ends of each clump in the canopy.
          const centre = level + 0.22 * (h - level) + drift;
          const apex = Math.max(base + 0.05, centre + tall * 0.61);
          const p = dist.length;
          for (let v = 0; v < 2; v++) {
            pos.push(x, v ? apex : base, z);
            colour.push(tint, tint * g, tint, opening);
            uv.push(u0 + (j / cols) * uvSize, Math.min(0.989, 0.147 + (0.973 * ((v ? apex : base) - centre)) / tall));
            dist.push(q);
          }
          if (j) ix.push(p - 2, p, p + 1, p - 2, p + 1, p - 1);
        }
      }
    }
  }
  function smoothEdge(p) {
    const a = Math.min(1, p * 5.6, (1 - p) * 5.6);
    return a * a * (3 - 2 * a);
  }
  function geom(pos, r, index) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('aRange', new Float32BufferAttribute(r, 1));
    g.setIndex(index);
    return g;
  }
  const trees = geom(pos, dist, ix);
  trees.setAttribute('aTint', new Float32BufferAttribute(colour, 4));
  trees.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return { ground: geom(a, r, index), trees, verge: verge(), edgeStride };
}

export class Horizon {
  constructor(mod) {
    const { ctx, lamps, backdrop: b } = mod;
    this.hide = [
      ctx.modules.terrain?.skirt,
      ...(lamps?.group.children || []).filter((o) => o.isMesh || o.isSprite),
      b?.far,
      b?.near,
      ...(b?.sides || []),
      ...(b?.mists || []),
    ].filter(Boolean);
    if (!b) return;
    const { uLightDir, uGolden, uNight, uStorm } = ctx.uniforms;
    const rim = valleyRim(ctx);
    const uniforms = {
      uLightDir,
      uGolden,
      uNight,
      uStorm,
      uDay: { value: b.farMat.color },
      uValley: { value: b.farMat.map },
      uBounds: { value: new Vector2(ctx.box.halfW, ctx.box.halfD) },
    };
    const vista = new Group();
    vista.name = 'Beyond the valley';
    const dome = new Mesh(
      new SphereGeometry(120, 32, 16),
      new ShaderMaterial({
        uniforms: {
          ...uniforms,
          uDeck: ctx.modules.clouds?.shared?.uNoise || { value: null },
          uTime: ctx.uniforms.uTime,
          uFlash: ctx.uniforms.uFlash,
        },
        defines: ctx.modules.clouds?.shared?.uNoise ? { JT_SKY_DECK: 1 } : {},
        side: BackSide,
        depthWrite: false,
        fragmentShader: sky,
        vertexShader: `varying vec3 point;
        void main(){point=position+cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
      }),
    );
    dome.frustumCulled = false;
    dome.renderOrder = -10;
    const land = new Mesh(
      rim.ground,
      new ShaderMaterial({
        uniforms,
        side: DoubleSide,
        fragmentShader: ground,
        vertexShader:
          foreground +
          `attribute float aRange;
        varying vec3 point; varying float range;
        void main(){
          range=aRange; point=position;
          float k=onNearSide()*smoothstep(.63,2.15,range);
          point.y=mix(point.y,min(point.y,.024+.058*point.y),k);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);}`,
      }),
    );
    const forest = new Mesh(
      rim.trees,
      new ShaderMaterial({
        uniforms: { ...uniforms, uTree: { value: b.nearMat.map } },
        side: DoubleSide,
        // Draw the stands back to front with soft ends where each meets its neighbours.
        transparent: true,
        depthWrite: false,
        forceSinglePass: true,
        fragmentShader: treeFragment,
        vertexShader:
          foreground +
          `attribute float aRange;attribute vec4 aTint;
        varying vec3 point;varying vec2 vUV; varying vec4 vC; varying float range;
        void main(){point=position;vUV=uv;vC=aTint;range=aRange;
        vC.a*=1.-onNearSide();
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      }),
    );
    forest.name = 'valley-forest';
    forest.renderOrder = -3;
    const edge = new Mesh(rim.verge, ctx.modules.terrain.mesh.material);
    edge.name = 'valley-verge';
    edge.receiveShadow = true;
    vista.add(dome, land, edge, seam(rim.verge, uniforms), forest);
    fringe(vista, mod.flora, rim.verge, rim.edgeStride);
    this.group = vista;
    ctx.scene.add(vista);
    // This group is constructed after the initial scene warm-up. Link its
    // programs in parallel before the visitor asks to enter the valley.
    void mod.warm?.(vista);
  }
  display(inside) {
    if (this.group) this.group.visible = inside;
    for (const object of this.hide) object.visible = !inside;
  }
}
