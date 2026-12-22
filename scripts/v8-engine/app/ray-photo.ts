import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { BVHShaderGLSL, MeshBVH, MeshBVHUniformStruct, type SerializedBVH } from 'three-mesh-bvh';
import type { Piece } from './trace-worker';

type Snapshot = {
  positions: Float32Array;
  paint: Uint8Array;
  size: number;
  tree: SerializedBVH;
  count: number;
};

// The primary ray is the normal studio render, including all of its normal,
// roughness, stencil and combustion shaders. Secondary rays can leave the
// frame and still see the rest of the assembly. Alternate glossy bounces
// and cosine-weighted diffuse probes, averaging in linear HDR space.
const fragment = `
precision highp usampler2D;
precision highp isampler2D;
#define BVH_STACK_DEPTH 44
${BVHShaderGLSL.common_functions}
${BVHShaderGLSL.bvh_struct_definitions}
${BVHShaderGLSL.bvh_ray_functions}
uniform BVH tree;
uniform sampler2D paint, film, depthMap, previous;
uniform float iteration, gloss;
uniform mat4 toWorld,toClip;
uniform vec3 eye;
varying vec2 coord;
vec3 surface(vec2 uv) {
  vec4 p=toWorld*vec4(uv*2.-1.,textureLod(depthMap,uv,0.).x*2.-1.,1.);
  return p.xyz/p.w;
}
vec2 randomPair() {
  vec3 p=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.xx+p.yz)*p.zy+floor(iteration*.5)*vec2(.75487767,.569840296));
}
vec3 hemisphere(vec3 n,vec2 xi){
  vec3 axis=abs(n.z)<.98?vec3(0.,0.,1.):vec3(1.,0.,0.);
  vec3 b=normalize(cross(axis,n));
  float a=xi.x*6.2831853;
  return (cos(a)*b+sin(a)*cross(n,b))*sqrt(xi.y)+n*sqrt(1.-xi.y);
}
vec4 trace(vec3 p,vec3 normal) {
  vec3 v=normalize(eye-p);
  vec3 n=faceforward(normal,-v,normal);
  float f=pow(1.-clamp(dot(v,n),0.,1.),3.);
  vec3 h=hemisphere(n,randomPair());
  bool specular=mod(iteration,2.)<.5;
  vec3 dir=specular?normalize(reflect(-v,n)+h*mix(.31,.055,gloss)):h;
  vec3 start=p+n*.0035;
  uvec4 ids=uvec4(0u);
  vec3 hitNormal=vec3(0.),bary=vec3(0.);
  float side=0.,dist=0.;
  if(!bvhIntersectFirstHit(tree,start,dir,ids,hitNormal,bary,side,dist) || dist<.001)return vec4(0.);
  vec4 tint=texelFetch1D(paint,ids.x);
  vec3 hit=start+dir*dist;
  vec4 clipPoint=toClip*vec4(hit,1.);
  vec2 q=clipPoint.xy/clipPoint.w*.5+.5;
  float lit=.22+.94*max(0.,dot(hitNormal,vec3(.36,.8,.48)));
  vec3 radiance=tint.rgb*tint.rgb*lit;
  if(clipPoint.w>0. && min(q.x,q.y)>.0 && max(q.x,q.y)<1.){
    // On a visible hit reuse the detailed, textured lighting of that part.
    float separation=distance(hit,surface(q));
    vec3 measured=textureLod(film,q,0.).rgb;
    radiance=mix(radiance,min(measured,vec3(3.)),1.-smoothstep(.015,.09,separation));
  }
  if(specular){
    float weight=(.08+.24*gloss+.32*f)*(1.-.3*tint.a)*(1.-smoothstep(1.,5.8,dist));
    return vec4(radiance*weight,weight);
  }
  float contact=.36*(1.-smoothstep(.0,.52,dist));
  return vec4(min(radiance,vec3(1.5))*.29*contact,contact);
}
void main() {
  vec3 p=surface(coord);
  vec3 g=cross(dFdx(p),dFdy(p));
  vec4 value=vec4(0.);
  if(dot(p,p)<59. && dot(g,g)>1.e-19) value=trace(p,normalize(g));
  if(iteration>.0)value=mix(textureLod(previous,coord,0.),value,1./(iteration+1.));
  gl_FragColor=value;
}`;

function collect(scene: T.Scene) {
  const parts: Piece[] = [];
  scene.updateMatrixWorld(true);
  const instance = new T.Matrix4();
  scene.traverseVisible((o) => {
    if (
      !(o instanceof T.Mesh) ||
      o.userData.batched ||
      o.userData.sectionHelper ||
      o.userData.effect
    )
      return;
    const m = o.material;
    if (!(m instanceof T.MeshStandardMaterial) || !m.visible || m.opacity < 0.65 || !m.depthWrite)
      return;
    const g = o.geometry as T.BufferGeometry;
    const attribute = g.getAttribute('position');
    if (
      !(attribute instanceof T.BufferAttribute) ||
      !(attribute.array instanceof Float32Array) ||
      attribute.itemSize !== 3
    )
      return;
    if (!g.boundingSphere) g.computeBoundingSphere();
    if ((g.boundingSphere?.radius ?? 0) * o.matrixWorld.getMaxScaleOnAxis() < 0.016) return;
    const plane = m.clippingPlanes?.[0];
    const clip = plane ? [...plane.normal.toArray(), plane.constant] : null;
    const color = m.color
      .clone()
      .add(m.emissive.clone().multiplyScalar(m.emissiveIntensity))
      .toArray()
      .map((c) => Math.round(255 * Math.sqrt(T.MathUtils.clamp(c, 0, 1))));
    color.push(Math.round(T.MathUtils.clamp(m.roughness, 0, 1) * 255));
    const count = o instanceof T.InstancedMesh ? o.count : 1;
    for (let i = 0; i < count; i++) {
      if (o instanceof T.InstancedMesh) {
        o.getMatrixAt(i, instance);
        instance.premultiply(o.matrixWorld);
      } else instance.copy(o.matrixWorld);
      parts.push({
        points: attribute.array,
        triangles: (g.index?.array as Piece['triangles']) ?? null,
        matrix: instance.toArray(),
        clip,
        color,
      });
    }
  });
  return parts;
}
function target() {
  return new T.WebGLRenderTarget(1, 1, { depthBuffer: false, type: T.HalfFloatType });
}

export function createRayPhoto(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  report: (s: string) => void,
) {
  const tree = new MeshBVHUniformStruct();
  const u = {
    tree: { value: tree },
    paint: { value: null as T.DataTexture | null },
    film: { value: null as T.Texture | null },
    depthMap: { value: null as T.Texture | null },
    previous: { value: null as T.Texture | null },
    iteration: { value: 0 },
    gloss: { value: 0.55 },
    toWorld: { value: new T.Matrix4() },
    toClip: { value: new T.Matrix4() },
    eye: { value: new T.Vector3() },
  };
  const shader = new T.ShaderMaterial({
    uniforms: u,
    depthTest: false,
    depthWrite: false,
    fragmentShader: fragment,
    vertexShader: 'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  });
  const quad = new FullScreenQuad(shader);
  let read = target(),
    write = target();
  let worker: Worker | undefined,
    geometry = '',
    view = '',
    light = '',
    pending = 0;
  let failed = false,
    exporting = false,
    lastMessage = '';
  let samples = 0;
  const limit = () => (exporting ? 16 : 32);
  const message = (s: string) => {
    if (lastMessage !== s) report((lastMessage = s));
  };
  function stopWorker() {
    worker?.terminate();
    worker = undefined;
  }
  function release() {
    stopWorker();
    tree.dispose();
    u.paint.value?.dispose();
    u.paint.value = null;
    read.dispose();
    write.dispose();
    view = '';
    samples = 0;
  }
  function fallback() {
    failed = true;
    release();
    message('Ray tracing unavailable. Standard 4K export still works.');
  }
  function receive({ data }: MessageEvent<Snapshot>) {
    stopWorker();
    try {
      const mesh = new T.BufferGeometry().setAttribute(
        'position',
        new T.BufferAttribute(data.positions, 3),
      );
      const bvh = MeshBVH.deserialize(data.tree, mesh);
      tree.updateFrom(bvh);
      u.paint.value = new T.DataTexture(
        data.paint,
        data.size,
        data.size,
        T.RGBAFormat,
        T.UnsignedByteType,
      );
      u.paint.value.needsUpdate = true;
      message('Tracing reflections…');
    } catch {
      fallback();
    }
  }
  function prepare(key: string, windows: boolean, lighting: string, gloss: number) {
    if (failed) return;
    light = lighting;
    u.gloss.value = gloss;
    if (geometry !== key) {
      release();
      geometry = key;
      pending = performance.now() + 185;
      message('Waiting for parts to settle…');
    }
    if (!u.paint.value && !worker && performance.now() >= pending) {
      message('Building reflection geometry…');
      try {
        worker = new Worker(new URL('./trace-worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = receive;
        worker.onerror = fallback;
        worker.onmessageerror = fallback;
        // Structured clone preserves shared geometry references without
        // detaching the arrays still in use by WebGL and the picker.
        worker.postMessage({ parts: collect(scene), windows });
      } catch {
        fallback();
      }
    }
  }
  function draw(gl: T.WebGLRenderer, source: T.WebGLRenderTarget) {
    if (!u.paint.value || !source.depthTexture) return null;
    const before = gl.getRenderTarget();
    try {
      const scale = exporting
        ? 1
        : Math.min(1, Math.sqrt(1_650_000 / (source.width * source.height)));
      const w = Math.max(1, Math.round(source.width * scale)),
        h = Math.max(1, Math.round(source.height * scale));
      const key = [
        light,
        w,
        h,
        exporting,
        ...camera.projectionMatrix.elements,
        ...camera.matrixWorld.elements,
      ]
        .map((x) => (typeof x === 'number' ? x.toFixed(5) : x))
        .join(',');
      if (view !== key) {
        view = key;
        read.setSize(w, h);
        write.setSize(w, h);
        samples = 0;
      }
      if (samples < limit()) {
        u.toClip.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        u.toWorld.value.copy(u.toClip.value).invert();
        u.eye.value.copy(camera.position);
        u.film.value = source.texture;
        u.depthMap.value = source.depthTexture;
        u.previous.value = read.texture;
        u.iteration.value = samples;
        gl.setRenderTarget(write);
        quad.render(gl);
        [read, write] = [write, read];
        samples++;
        if (samples % 2 === 0 || samples === 1)
          message(
            exporting
              ? 'Rendering 4K · ' + samples + ' / ' + limit()
              : samples === limit()
                ? 'Refined · ' + samples + ' samples per pixel'
                : 'Tracing · ' + samples + ' / ' + limit(),
          );
      }
      return read.texture;
    } catch {
      fallback();
      return null;
    } finally {
      gl.setRenderTarget(before);
    }
  }
  return {
    prepare,
    draw,
    ready: () => !!u.paint.value && samples > 0,
    refining: () => !failed && samples < limit(),
    setExport(v: boolean) {
      exporting = v;
      view = '';
      samples = 0;
    },
    dispose() {
      release();
      shader.dispose();
      quad.dispose();
    },
  };
}
export type RayPhoto = ReturnType<typeof createRayPhoto>;
