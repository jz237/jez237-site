// One garden spans the entire valley. The camera may see only a handful of
// its instances. Keep the simulation, picking and plant indices in authoring
// order. Pack reusable draw streams separately for the lens and water mirror.
import { DynamicDrawUsage, Frustum, Matrix4, Sphere } from 'three';

const transform = new Matrix4(),
  ball = new Sphere(),
  view = new Frustum();

function inView(planes, x, y, z, r) {
  for (let p = 0; p < 6; p++) {
    const plane = planes[p],
      n = plane.normal;
    if (n.x * x + n.y * y + n.z * z + plane.constant < -r) return false;
  }
  return true;
}

// A crown outside the picture can still shade the ground inside it. Extrude
// its bounds along sunlight until the lowest possible receiver. Reject only
// if both endpoints are outside the same plane.
function castsInto(planes, x, y, z, r, sun) {
  if (!sun || sun.y < 0.04) return true;
  const reach = Math.max(0, (y + r + 0.52) / sun.y);
  for (let p = 0; p < 6; p++) {
    const plane = planes[p],
      n = plane.normal;
    const margin = n.x * x + n.y * y + n.z * z + plane.constant + r;
    if (margin < 0 && margin - reach * n.dot(sun) < 0) return false;
  }
  return true;
}

function attribute(owner, key) {
  const src = owner[key];
  const packed = src.clone().setUsage(DynamicDrawUsage);
  return { owner, key, src, packed, version: -1 };
}

class Batch {
  constructor(mesh) {
    this.mesh = mesh;
    const m = mesh.instanceMatrix;
    this.order = new Uint32Array(m.count);
    this.shadows = new Uint32Array(m.count);
    this.bounds = new Float32Array(m.count * 4);
    this.matrixVersion = -1;
    this.world = new Matrix4();
    this.streams = [attribute(mesh, 'instanceMatrix')];
    if (mesh.instanceColor) this.streams.push(attribute(mesh, 'instanceColor'));
    const attrs = mesh.geometry.attributes;
    for (const key of Object.keys(attrs)) {
      if (attrs[key].isInstancedBufferAttribute) this.streams.push(attribute(attrs, key));
    }
    this.bend = attrs.aBend;
    this.fade = attrs.aFar;
    this.far = mesh.name.includes('-far-');
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    const draw = mesh.onBeforeRender;
    const batch = this;
    mesh.onBeforeRender = function (...args) {
      // Shadows have already been drawn. Only the visible prefix is
      // needed for the opaque / transparent pass.
      if (batch.active) this.count = batch.front;
      draw.apply(this, args);
    };
  }

  measure() {
    const { mesh, bounds } = this;
    const m = mesh.instanceMatrix;
    if (m.version === this.matrixVersion && this.available === mesh.count && this.world.equals(mesh.matrixWorld)) return;
    // Three also reads these bounds for sorting and picking. Compute
    // them over the entire simulation, never just the first visible set.
    mesh.computeBoundingSphere();
    this.matrixVersion = m.version;
    this.available = mesh.count;
    this.world.copy(mesh.matrixWorld);
    for (let i = 0; i < mesh.count; i++) {
      transform.fromArray(m.array, 16 * i).premultiply(mesh.matrixWorld);
      ball.copy(mesh.geometry.boundingSphere).applyMatrix4(transform);
      ball.center.toArray(bounds, i * 4);
      bounds[i * 4 + 3] = ball.radius;
    }
  }

  prepare(planes, sun, mirror) {
    const { mesh, order, bounds, shadows } = this;
    if (!mesh.visible || !mesh.count) return;
    this.measure();
    const bend = this.bend?.array,
      fade = this.fade?.array;
    const casts = !mirror && mesh.castShadow;
    let count = 0,
      shadow = 0,
      changed = false;
    for (let i = 0; i < mesh.count; i++) {
      if (fade && (this.far ? fade[i] < 0.001 : fade[i] > 0.999)) continue;
      const off = i * 4,
        x = bounds[off],
        y = bounds[off + 1],
        z = bounds[off + 2];
      let r = bounds[off + 3];
      // Allow for wind, pushing, eating, trail compression and hand drags.
      if (bend) r *= 1.49 + Math.min(1.95, 1.86 * (Math.abs(bend[i * 2]) + Math.abs(bend[i * 2 + 1])));
      r += 0.045;
      if (inView(planes, x, y, z, r)) {
        changed ||= order[count] !== i;
        order[count++] = i;
      } else if (casts && castsInto(planes, x, y, z, r, sun)) {
        shadows[shadow++] = i;
      }
    }
    this.front = count;
    for (let j = 0; j < shadow; j++) {
      changed ||= order[count] !== shadows[j];
      order[count++] = shadows[j];
    }
    changed ||= this.lastCount !== count;
    this.lastCount = count;
    this.active = true;
    this.culled = mesh.frustumCulled;
    mesh.frustumCulled = false;
    mesh.count = count;
    if (!count) {
      mesh.visible = false;
      return;
    }
    for (const stream of this.streams) {
      const { src, packed, key, owner } = stream;
      if (changed || src.version !== stream.version) {
        const n = src.itemSize,
          source = src.array,
          target = packed.array;
        for (let i = 0; i < count; i++) {
          const k = order[i] * n;
          for (let j = 0; j < n; j++) target[i * n + j] = source[k + j];
        }
        packed.clearUpdateRanges();
        packed.addUpdateRange(0, count * n);
        packed.needsUpdate = true;
        stream.version = src.version;
      }
      owner[key] = packed;
    }
  }

  restore() {
    if (!this.active) return;
    const { mesh } = this;
    for (const stream of this.streams) stream.owner[stream.key] = stream.src;
    mesh.frustumCulled = this.culled;
    mesh.count = this.available;
    mesh.visible = true;
    this.active = false;
  }
}

export function installVisibility(mod) {
  const { scene, camera, modules, params, world } = mod.ctx;
  if (params.has('noClip')) return;
  const mirror = modules.water?.reflection?.camera;
  const batches = [];
  scene.traverse((o) => {
    if (!o.isInstancedMesh || !/^(flora-|paths-|groundcover-|rockwork-)/.test(o.name) || o.instanceMatrix.count < 3) return;
    batches.push(new Batch(o));
    // The leaf litter lies flat against the soil. It has no appreciable
    // silhouette in the low-resolution mirror under the banks.
    if (o.name === 'groundcover-litter') o.userData.noReflect = true;
  });
  const begin = scene.onBeforeRender,
    end = scene.onAfterRender;
  scene.onBeforeRender = function (renderer, scene, cam, target) {
    begin.call(this, renderer, scene, cam, target);
    if (cam !== camera && cam !== mirror) return;
    transform.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    view.setFromProjectionMatrix(transform);
    for (const b of batches) b.prepare(view.planes, world.lightDir, cam === mirror);
  };
  scene.onAfterRender = function (renderer, scene, cam) {
    if (cam === camera || cam === mirror) for (const b of batches) b.restore();
    end.call(this, renderer, scene, cam);
  };
  return batches;
}
