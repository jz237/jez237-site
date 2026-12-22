import * as T from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { optics } from './optics';
import type { Settings } from './engine-scene';
import type { Room } from '@/lib/dyno';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const quad = `varying vec2 tex;
void main(){tex=uv; gl_Position=vec4(position.xy,1.,1.);}`;

// Soft-focus workshop panorama. Repeat whole tool bays at the seam so a
// complete orbit is continuous. Shelf contents are seeded, not per-frame.
function garagePanorama() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 768;
  const ctx = c.getContext('2d')!;
  let seed = 182;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const gradient = ctx.createLinearGradient(0, 0, 0, 768);
  for (const [p, color] of [
    [0, '#171a1c'],
    [0.29, '#3c4144'],
    [0.5, '#525459'],
    [0.69, '#282a2c'],
    [0.7, '#514e49'],
    [1, '#151719'],
  ] as const)
    gradient.addColorStop(p, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, c.width, c.height);
  for (let x = 0; x < 2048; x += 256) {
    fill(x, 0, 15, 539, '#101720');
    fill(x + 16, 118, 220, 120, '#a0b3bb');
    for (let i = 0; i < 5; i++) fill(x + 51 + 44 * i, 113, 7, 136, '#47525a');
    fill(x + 15, 167, 220, 9, '#5a6364');
    fill(x + 9, 235, 240, 19, '#10151b');
    if (x % 768 === 0) {
      for (let k = 0; k < 19; k++) fill(x + 20, 255 + 15 * k, 225, 12, '#727477');
    } else {
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 11; i++) {
          const h = rand() * 29;
          fill(
            x + 25 + i * 20,
            286 + k * 50 - h,
            8 + rand() * 12,
            11 + h,
            ['#151a22', '#a84b28', '#5a666b', '#cac3a1', '#354047'][Math.floor(rand() * 5)],
          );
        }
        fill(x + 12, 297 + k * 50, 240, 8, '#10161c');
      }
      for (let j = 0; j < 2; j++) {
        fill(x + 19 + j * 115, 418, 111, 116, x % 512 ? '#82231b' : '#192a37');
        for (let i = 0; i < 7; i++) fill(x + 23 + j * 115, 426 + i * 14, 101, 3, '#929291');
      }
    }
    ctx.shadowColor = '#ffe4c2';
    ctx.shadowBlur = 28;
    fill(x + 13, 409, 213, 5, '#ffeec8');
    fill(x + 31, 93, 194, 12, '#fff9ea');
    ctx.shadowBlur = 0;
  }
  for (let y = 531; y < 768; y++)
    for (let i = 0; i < 2400; i++) {
      fill(rand() * 2048, y, 1, 1, rand() > 0.5 ? '#ffffff0c' : '#0708081a');
    }
  const texture = new T.CanvasTexture(c);
  texture.wrapS = T.RepeatWrapping;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

const wallShader = `
varying vec2 tex;
uniform int room;
uniform float yaw, aspect, elevation;
uniform sampler2D garage;
float gauss(vec2 x) {return exp(-dot(x,x));}
void main(){
  vec2 p=tex-.5;
  vec2 v=vec2(p.x*aspect,p.y);
  float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
  float halo=gauss((v-vec2(.0,.04))*vec2(1.25,2.4));
  vec3 c=vec3(.005,.009,.016)+vec3(.052,.084,.134)*halo;
  c+=vec3(.012,.017,.023)*gauss((v+vec2(.4,.31))*vec2(1.3,8.));
  c+=.004*grain;
  if(room==1){
    vec2 uv=vec2(tex.x*.53+yaw,.475+p.y*.77-elevation*.15);
    c=textureLod(garage,uv,3.1).rgb*.65;
    c+=vec3(.19,.13,.06)*gauss((p-vec2(.32,.08))*vec2(4.,3.));
    c+=.005*grain;
  }else if(room==2){
    c=mix(vec3(.55,.64,.76),vec3(2.6),gauss(v*vec2(.9,1.7)));
    c+=.52*smoothstep(.0,.8,tex.y);
  }else if(room==3){
    c=vec3(.002,.004,.014)+vec3(.006,.053,.235)*halo;
    float strip=abs(fract(tex.x*2.+yaw*5.)-.5);
    c+=vec3(.016,.16,.56)*exp(-strip*14.)*smoothstep(.22,.66,tex.y);
    c+=vec3(.18,.51,1.3)*exp(-strip*130.)*smoothstep(.46,.57,tex.y);
    c+=vec3(.01,.024,.15)*exp(-abs(tex.y-.27)*120.);
  }else if(room==4){
    c=vec3(.009,.036,.096)+vec3(.01,.036,.076)*halo;
    vec2 grid=mod(gl_FragCoord.xy,30.);
    c+=vec3(.005,.013,.023)*(1.-step(1.,min(grid.x,grid.y)));
  }
  gl_FragColor=vec4(c,1.);
}`;

// A depth-aware, opposed-sample contact term: opposing slopes on a planar
// face cancel. Nearby occluders at concave corners darken both sides.
const imageShader = `
varying vec2 vUv;
uniform sampler2D tDiffuse, tDepth;
uniform vec2 pixel, clip;
uniform vec3 vents[8];
uniform float heat, phase, ao;
uniform bool blueprint,cell;
float zAt(vec2 uv){
  float d=textureLod(tDepth,uv,.0).x;
  return (clip.x*clip.y)/(clip.y-d*(clip.y-clip.x));
}
${optics}
float occ(float dz,float radius) {
  return clamp((dz-.0015)/(radius*.48),-1.,1.)*(1.-smoothstep(radius*.3,radius*2.,abs(dz)));
}
void main(){
  vec2 uv=vUv;
  float z=zAt(uv);
  if(heat>.01){
    float plume=0.;
    for(int i=0;i<8;i++){
      vec2 delta=uv-vents[i].xy;
      delta.x*=pixel.y/pixel.x;
      delta.y-=.067;
      float depth=smoothstep(vents[i].z-.12,vents[i].z+.09,z);
      plume+=depth*exp(-dot(delta*vec2(17.,9.),delta*vec2(17.,9.)));
    }
    uv.x+=min(1.,plume)*heat*.0029*(sin(uv.y*177.-phase+sin(uv.x*31.))*sin(uv.y*81.+phase*.49));
  }
  vec3 rgb=texture2D(tDiffuse,uv).rgb;
  vec3 world=worldAt(uv);
  vec3 norms=cross(dFdx(world),dFdy(world));
  vec3 n=norms*inversesqrt(max(1e-16,dot(norms,norms)));
  if(z<clip.y*.99){
    if(rayPhoto){
      vec4 traced=textureLod(indirect,uv,.0);
      rgb=rgb*(1.-traced.a)+traced.rgb;
    } else if(polish>.01 && world.y> -1.42 && length(world)<5.85 && dot(n,n)>.8) {
      rgb=nearby(uv,world,n,rgb);
    }
    if(shutter>.008)rgb=exposure(uv,world,rgb,z);
    float occlusion=0., edge=0.;
    float r=clamp(111./max(z,.1),4.,18.);
    float radius=max(.024,z*.016);
    vec2 dir=vec2(.92388,.38268);
    for(int i=0;i<6;i++){
      vec2 stepUv=pixel*dir*(blueprint?1.35:r*(.19+.15*float(i)));
      float a=z-zAt(uv+stepUv), b=z-zAt(uv-stepUv);
      occlusion+=max(0.,occ(a,radius)+occ(b,radius));
      if(blueprint)edge=max(edge,smoothstep(.002*z,.015*z,abs(a+b)));
      dir=mat2(.5,.866025,-.866025,.5)*dir;
    }
    rgb*=1.-min(.57,ao*occlusion/9.);
    if(cell)rgb=mix(rgb,vec3(.028,.046,.072),.55*smoothstep(15.,30.,z));
    if(blueprint){
      float luma=dot(rgb,vec3(.2126,.7152,.0722));
      rgb=mix(vec3(.013,.06,.155),vec3(.09,.36,.66),min(1.,luma));
      rgb+=vec3(.72,1.75,2.1)*edge;
    }
  }
  gl_FragColor=vec4(rgb,1.);
}`;

export function createStudio(
  scene: T.Scene,
  engine: T.Group,
  camera: T.PerspectiveCamera,
  renderer: T.WebGLRenderer,
  platform: T.Mesh,
  contact: T.Mesh,
  rim: T.Mesh,
) {
  const bg = new T.ShaderMaterial({
    uniforms: {
      room: { value: 0 },
      yaw: { value: 0 },
      aspect: { value: 1 },
      elevation: { value: 0 },
      garage: { value: null as T.Texture | null },
    },
    vertexShader: quad,
    fragmentShader: wallShader,
    depthWrite: false,
    depthTest: false,
  });
  const wall = new T.Mesh(new T.PlaneGeometry(2, 2), bg);
  wall.renderOrder = -1000;
  wall.frustumCulled = false;
  scene.add(wall);
  const floor = platform.material as T.MeshPhysicalMaterial;
  floor.roughness = 0.49;
  const accent = new T.MeshBasicMaterial({ color: 0xec7335 });
  const band = new T.Mesh(new T.TorusGeometry(4.446, 0.012, 8, 144), accent);
  band.rotation.x = Math.PI / 2;
  platform.add(band);
  const groove = new T.Mesh(
    new T.TorusGeometry(4.13, 0.008, 6, 144),
    new T.MeshStandardMaterial({ color: 0x57606b, metalness: 0.8, roughness: 0.34 }),
  );
  groove.rotation.x = Math.PI / 2;
  groove.position.y = 0.043;
  platform.add(groove);
  // Low-resolution mirror photographed from below the turntable. A softened,
  // premultiplied reflection keeps the platform subordinate to the engine.
  const reflection = new T.WebGLRenderTarget(512, 320, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const reflectedView = new T.PerspectiveCamera();
  const reflectionMatrix = new T.Matrix4();
  const film = new T.ShaderMaterial({
    uniforms: { reflected: { value: reflection.texture }, projector: { value: reflectionMatrix } },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    vertexShader: `varying vec4 uvMirror;uniform mat4 projector;
      void main(){vec4 world=modelMatrix*vec4(position,1.);uvMirror=projector*world;gl_Position=projectionMatrix*viewMatrix*world;}`,
    fragmentShader: `varying vec4 uvMirror; uniform sampler2D reflected;
      void main(){vec2 uv=uvMirror.xy/uvMirror.w*.5+.5;
        if(uvMirror.w<=0.||min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)discard;
        vec4 c=textureLod(reflected,uv,1.8);
        gl_FragColor=vec4(c.rgb,.23*c.a);}`,
  });
  const mirror = new T.Mesh(new T.CircleGeometry(4.31, 128), film);
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = 0.043;
  platform.add(mirror);
  const vents = Array.from({ length: 8 }, () => V(-10, -10, 0));
  const post = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      worldFromNdc: { value: new T.Matrix4() },
      ndcFromWorld: { value: new T.Matrix4() },
      eyePosition: { value: V() },
      shutter: { value: 0 },
      spool: { value: 0 },
      polish: { value: 0 },
      hasTurbo: { value: false },
      hasBlower: { value: false },
      indirect: { value: null },
      rayPhoto: { value: false },
      pixel: { value: new T.Vector2() },
      clip: { value: new T.Vector2() },
      heat: { value: 0 },
      phase: { value: 0 },
      vents: { value: vents },
      blueprint: { value: false },
      cell: { value: false },
      ao: { value: 1 },
    },
    vertexShader:
      'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: imageShader,
  });
  type Trace = (gl: T.WebGLRenderer, source: T.WebGLRenderTarget) => T.Texture | null;
  let trace: Trace | undefined;
  const render = post.render.bind(post);
  post.render = (gl, write, read, dt, mask) => {
    post.uniforms.tDepth.value = read.depthTexture;
    post.uniforms.pixel.value.set(1 / read.width, 1 / read.height);
    post.uniforms.clip.value.set(camera.near, camera.far);
    post.uniforms.ndcFromWorld.value.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    post.uniforms.worldFromNdc.value.copy(post.uniforms.ndcFromWorld.value).invert();
    post.uniforms.eyePosition.value.copy(camera.position);
    const result = trace?.(gl, read) ?? null;
    post.uniforms.indirect.value = result;
    post.uniforms.rayPhoto.value = Boolean(result);
    render(gl, write, read, dt, mask);
  };
  let prev = '',
    tick = 0,
    clock = 0;
  return {
    post,
    lens(settings: Settings, photo?: Trace) {
      trace = photo;
      const u = post.uniforms;
      const speed =
        settings.realTime ||
        settings.drive.mode === 'starting' ||
        settings.drive.mode === 'stopping'
          ? 1
          : settings.speed / 60;
      u.shutter.value =
        settings.motionBlur &&
        settings.playing &&
        settings.showTime === null &&
        settings.quality !== 'performance' &&
        settings.view !== 'exploded'
          ? Math.min(0.56, (settings.drive.rpm * speed * Math.PI) / 30 / 320)
          : 0;
      u.hasTurbo.value = settings.build === 'turbo';
      u.hasBlower.value = settings.build === 'roots';
      u.spool.value = 4.7 + 12 * settings.drive.boost;
      u.polish.value =
        settings.quality === 'performance' ||
        settings.room === 'blueprint' ||
        settings.transparent ||
        settings.isolate
          ? 0
          : (settings.build === 'chrome' ? 1.1 : settings.build === 'patina' ? 0.13 : 0.58) *
            (settings.quality === 'ultra' ? 1 : 0.72);
    },
    update(
      room: Room,
      quality: string,
      chamber: boolean,
      heat: number,
      dt: number,
      targets: T.Mesh[],
      target: T.Vector3,
    ) {
      const light = room === 'lab',
        blueprint = room === 'blueprint';
      if (prev !== room) {
        bg.uniforms.room.value = ['studio', 'garage', 'lab', 'dyno', 'blueprint', 'cell'].indexOf(
          room,
        );
        if (room === 'garage' && !bg.uniforms.garage.value)
          bg.uniforms.garage.value = garagePanorama();
        floor.color.set(
          light ? 0xb7c3cc : room === 'garage' ? 0x514a41 : room === 'dyno' ? 0x141e36 : 0x18222e,
        );
        floor.metalness = room === 'garage' ? 0.15 : 0.59;
        accent.color.set(room === 'dyno' ? 0x258aff : light || blueprint ? 0x69c5fb : 0xf07838);
        prev = room;
      }
      const view = camera.position.clone().sub(target).normalize();
      bg.uniforms.yaw.value = (Math.atan2(view.x, view.z) / Math.PI) * 0.5;
      bg.uniforms.elevation.value = view.y;
      bg.uniforms.aspect.value = camera.aspect;
      post.enabled = quality !== 'performance' || blueprint || Boolean(trace);
      post.uniforms.blueprint.value = blueprint;
      post.uniforms.cell.value = room === 'cell';
      post.uniforms.ao.value = quality === 'ultra' ? 1.28 : 0.96;
      post.uniforms.heat.value = chamber ? 0 : heat;
      post.uniforms.phase.value = clock += dt * 9;
      if (heat > 0.01 && !chamber) {
        engine.updateMatrixWorld();
        targets.forEach((o, i) => {
          const point = post.uniforms.vents.value[i] as T.Vector3;
          const path = (o.geometry as T.TubeGeometry).parameters.path;
          o.localToWorld(point.copy(path.getPoint(0.28)));
          const depth = -point.applyMatrix4(camera.matrixWorldInverse).z;
          point.applyMatrix4(camera.projectionMatrix).multiplyScalar(0.5).addScalar(0.5);
          point.z = depth;
        });
      }
      const show = room !== 'cell' && !chamber && camera.position.y > platform.position.y + 0.05;
      platform.visible = contact.visible = rim.visible = show;
      mirror.visible = show && !blueprint && quality !== 'performance';
      if (!mirror.visible) return;
      if (quality === 'ultra' && reflection.width !== 768) reflection.setSize(768, 512);
      else if (quality !== 'ultra' && reflection.width !== 512) reflection.setSize(512, 320);
      const y = platform.position.y + 0.042;
      reflectedView.copy(camera);
      reflectedView.position.y = 2 * y - camera.position.y;
      reflectedView.up.set(0, -1, 0);
      reflectedView.lookAt(target.x, 2 * y - target.y, target.z);
      reflectedView.updateMatrixWorld();
      if (quality !== 'ultra' && ++tick % 3 !== 1) return;
      reflectionMatrix.multiplyMatrices(
        reflectedView.projectionMatrix,
        reflectedView.matrixWorldInverse,
      );
      const old = renderer.getRenderTarget(),
        clear = scene.background;
      platform.visible = contact.visible = rim.visible = wall.visible = false;
      scene.background = null;
      try {
        renderer.setRenderTarget(reflection);
        renderer.clear();
        renderer.render(scene, reflectedView);
      } finally {
        renderer.setRenderTarget(old);
        scene.background = clear;
        platform.visible = contact.visible = rim.visible = wall.visible = true;
      }
    },
    dispose() {
      bg.uniforms.garage.value?.dispose();
      reflection.dispose();
    },
  };
}
