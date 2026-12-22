import * as T from 'three';

// Queue the physically lit programs together. Serial first-use shader linking
// on a cold GPU can otherwise block all pointer and keyboard input for seconds.
export async function warmUpMaterials(
  renderer: T.WebGLRenderer,
  target: T.WebGLRenderTarget,
  scene: T.Scene,
  camera: T.Camera,
) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return;
  const queues = [new T.Group(), new T.Group()];
  const seen = new Set<string>();
  const transient: T.InstancedMesh[] = [];
  scene.traverseVisible((o) => {
    if (!(o instanceof T.Mesh) || !(o.material instanceof T.MeshStandardMaterial)) return;
    const material = o.material;
    const instanced = o instanceof T.InstancedMesh;
    const key = material.uuid + ':' + instanced;
    if (seen.has(key)) return;
    seen.add(key);
    // The proxies share real geometry and materials without moving any parts.
    const proxy = instanced
      ? new T.InstancedMesh(o.geometry, material, 1)
      : new T.Mesh(o.geometry, material);
    if (proxy instanceof T.InstancedMesh) transient.push(proxy);
    queues[material.clippingPlanes?.length ? 1 : 0].add(proxy);
  });
  const old = renderer.getRenderTarget();
  const planes = renderer.clippingPlanes;
  const empty = new T.Scene();
  const pending: Promise<unknown>[] = [];
  try {
    // Match the linear offscreen output and the number of clipping planes
    // used by the unsectioned and sectioned parts in the actual render.
    renderer.setRenderTarget(target);
    for (const [count, queue] of queues.entries()) {
      renderer.clippingPlanes = count ? [new T.Plane()] : [];
      renderer.render(empty, camera);
      pending.push(renderer.compileAsync(queue, camera, scene));
    }
  } finally {
    renderer.clippingPlanes = planes;
    renderer.setRenderTarget(old);
  }
  try {
    await Promise.all(pending);
  } finally {
    for (const mesh of transient) mesh.dispose();
  }
}
