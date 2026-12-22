import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The CPU-side source meshes remain available to the raycaster. The camera
// normally sees only merged siblings. Restore a batch for a selected or
// hovered part so highlights, tracking and isolation stay part-accurate.
export function batchHardware(assemblies: T.Object3D[], raycaster: T.Raycaster) {
  const batches: { mesh: T.Mesh; originals: T.Mesh[]; merged: boolean }[] = [];
  raycaster.layers.enable(2);
  for (const assembly of assemblies) {
    const groups = new Map<string, T.Mesh[]>();
    for (const object of assembly.children) {
      if (
        !(object instanceof T.Mesh) ||
        object.children.length ||
        !object.visible ||
        object instanceof T.InstancedMesh ||
        object.userData.dynamic ||
        object.userData.sectionHelper ||
        Array.isArray(object.material) ||
        object.material.transparent ||
        object.geometry.attributes.color ||
        !object.geometry.attributes.uv
      )
        continue;
      const key = object.material.uuid + ':' + object.castShadow;
      const children = groups.get(key) ?? [];
      children.push(object);
      groups.set(key, children);
    }
    for (const originals of groups.values()) {
      if (originals.length < 3) continue;
      const sources = originals.map((o) => {
        o.updateMatrix();
        const geometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        return geometry.applyMatrix4(o.matrix);
      });
      const merged = mergeGeometries(sources, false);
      for (const g of sources) g.dispose();
      if (!merged) continue;
      const first = originals[0];
      const mesh = new T.Mesh(merged, first.material);
      mesh.userData.batched = true;
      mesh.castShadow = first.castShadow;
      mesh.receiveShadow = true;
      mesh.customDepthMaterial = first.customDepthMaterial;
      assembly.add(mesh);
      batches.push({ mesh, originals, merged: false });
    }
  }
  return (active: T.Object3D | undefined, hovered: T.Object3D | undefined, ghost: boolean) => {
    for (const batch of batches) {
      const merge =
        !ghost &&
        !batch.originals.includes(active as T.Mesh) &&
        !batch.originals.includes(hovered as T.Mesh);
      if (merge !== batch.merged) {
        batch.merged = merge;
        batch.mesh.visible = merge;
        for (const o of batch.originals) o.layers.set(merge ? 2 : 0);
      }
      // Transparent covers are removed completely at the end of their fade.
      batch.mesh.visible = merge && batch.originals[0].visible;
    }
  };
}
