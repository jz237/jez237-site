// The shadows of what is a mesh and not rock (firs, strings, the bow, edges): one picture of depth, drawn from the sun, over the whole country. It is drawn again only when the sun has moved or something new was marked, so a still evening costs one look into a texture.
//   mark(mesh): from now on it throws a shadow (it need not be in view; an instanced one counts with the copies it has when it is marked) · again(): something has been moved
import * as THREE from '../../vendor/three.module.min.js';
const LAYER = 5, M = new THREE.Matrix4(), C = new THREE.Vector3();
export function createSunMap(gfx, U) {
  const S = gfx.quality === 'low' ? 1024 : 2048, t = new THREE.WebGLRenderTarget(S, S, { format: THREE.RedFormat, type: THREE.UnsignedByteType, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), d = t.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType);
  d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1500); cam.layers.set(LAYER); U.tSunMap.value = d; U.uMapPx.value = .75 / S; const list = new Set(), hid = [], twins = []; let stale = true;
  return {
    get size() { return list.size; }, stats: null,
    mark(o) {
      const L = []; o.traverse(m => { if (m.isMesh && !m.userData.twin) L.push(m); }); for (let m of L) {
        if (m.isInstancedMesh) { /* of many copies only those in view are sent to the card (world/thin.js), and out of view they throw their shadows too: a twin that only the sun sees */ const t = new THREE.InstancedMesh(m.geometry, m.material, m.count); t.instanceMatrix.array.set(m.instanceMatrix.array.subarray(0, m.count * 16)); t.userData.twin = true; t.frustumCulled = false; t.layers.set(LAYER); m.parent?.add(t); t.position.copy(m.position); t.quaternion.copy(m.quaternion); t.scale.copy(m.scale); t.updateWorldMatrix(true, false); twins.push(t); m = t; }
        m.layers.enable(LAYER); list.add(m); } stale = true;
    }, again() { stale = true; },
    // half: how far the country reaches, top and low: its heights
    draw(sun, half, low, top) {
      if (!stale) return; stale = false; /* also with nothing in it: the shader wants a picture of depth to look at */ const r = gfx.renderer, flat = Math.hypot(sun.x, sun.z) || 1, was = r.getRenderTarget(); C.set(0, (low + top) / 2, 0); cam.position.copy(C).addScaledVector(sun, 700); cam.up.set(0, 1, 0); cam.lookAt(C); cam.right = half * 1.12; cam.left = -cam.right; cam.top = half * 1.12 * sun.y + (top - low) / 2 * flat; cam.bottom = -cam.top; cam.near = 700 - half * 1.5; cam.far = 700 + half * 1.5; cam.near = Math.max(1, cam.near); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      for (const m of [...list]) { let p = m; while (p.parent) p = p.parent; if (p !== gfx.gScene) { list.delete(m); continue; } for (p = m; p && p !== gfx.gScene; p = p.parent) if (!p.visible) { hid.push(p); p.visible = true; } }
      r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(true, true, false); r.render(gfx.gScene, cam); const n = r.info.render; this.stats = { meshes: list.size, triangles: n.triangles }; for (const p of hid) p.visible = false; hid.length = 0; r.setRenderTarget(was);
      U.uSunM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); U.uMapOn.value = list.size ? 1 : 0;
    },
    dispose() { for (const t of twins) { t.removeFromParent(); t.dispose(); } twins.length = 0; for (const m of list) m.layers.disable(LAYER); list.clear(); t.dispose(); d.dispose(); U.tSunMap.value = null; U.uMapOn.value = 0; }
  };
}
