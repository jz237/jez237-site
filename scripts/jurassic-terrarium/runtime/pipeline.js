// Ask the driver to link the passes that aren't in the ordinary scene
// traversal while the models are decoded. Never draw into a live target.
import { BackSide, DoubleSide, FrontSide, Group, Mesh, MeshDepthMaterial, PlaneGeometry, Scene, Texture } from 'three';

export function preparePasses(ctx) {
  const { renderer, params, post, camera, scene, modules } = ctx;
  if (params.has('noPasses') || params.has('noWarm') || !renderer.extensions.has('KHR_parallel_shader_compile')) return;
  const previous = renderer.getRenderTarget();
  const plane = new PlaneGeometry(2, 2);
  const quad = plane.clone().deleteAttribute('normal');
  const solid = new MeshDepthMaterial({ side: BackSide });
  const skin = new MeshDepthMaterial({ side: DoubleSide, map: new Texture() });
  const passes = new Scene();
  const queue = (m) => {
    if (m?.isMaterial) passes.add(new Mesh(quad, m));
  };
  try {
    renderer.setRenderTarget(post.composer.readBuffer);
    const bloom = post.bloom;
    queue(post.renderPass.copy?.material);
    queue(bloom?.materialHighPassFilter);
    for (const m of bloom?.separableBlurMaterials || []) queue(m);
    queue(bloom?.compositeMaterial);
    queue(bloom?.blendMaterial);
    const atmosphere = modules.sky?.atmosphere;
    if (atmosphere?.mesh) passes.add(new Mesh(atmosphere.mesh.geometry, atmosphere.mesh.material));
    queue(modules.water?.reflection?.fixMesh?.material);
    renderer.compile(passes, camera);
    const shadows = new Group();
    const seen = new Set();
    scene.traverse((o) => {
      if (!o.castShadow || !o.isMesh || !o.visible || Array.isArray(o.material)) return;
      const mat = o.material,
        depth = o.customDepthMaterial;
      if (!depth && o.name !== 'terrain-surface' && !o.name.startsWith('aquatic-boulder-')) return;
      const key = depth || (o.isInstancedMesh ? 'instances' : 'solid');
      if (seen.has(key)) return;
      seen.add(key);
      const proxy = new Mesh(o.geometry, depth || solid);
      if (o.isInstancedMesh) {
        proxy.isInstancedMesh = true;
        proxy.morphTexture = null;
        proxy.instanceColor = o.instanceColor;
      }
      if (depth) {
        depth.side = mat.shadowSide ?? [BackSide, FrontSide, DoubleSide][mat.side];
        depth.map = mat.map;
        depth.alphaMap = mat.alphaMap;
        depth.alphaTest = mat.alphaToCoverage ? 0.5 : mat.alphaTest;
      }
      shadows.add(proxy);
    });
    const animal = new Mesh(plane, skin);
    animal.isSkinnedMesh = true;
    shadows.add(animal);
    renderer.compile(shadows, camera, scene);
  } catch (e) {
    console.warn('[jurassic] remaining passes will link at first draw', e);
  } finally {
    renderer.setRenderTarget(previous);
  }
  // Dispose temporary material references once the real shadow map and
  // post chain have been drawn. Programs in use keep their own references.
  return () => {
    plane.dispose();
    quad.dispose();
    skin.dispose();
    solid.dispose();
  };
}
