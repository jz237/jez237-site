import * as T from 'three';

// A single light, view-dependent pass keeps the surrounding parts legible
// without compiling each material again as a transparent physical shader.
function shell(tint: number, opacity: number) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    opacity,
    uniforms: { tint: { value: new T.Color(tint) }, fade: { value: opacity } },
    vertexShader: `
      varying vec3 eyeDirection,surfaceNormal;
      void main(){
        vec4 p=vec4(position,1.);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
          n=mat3(instanceMatrix)*n;
        #endif
        vec4 view=modelViewMatrix*p;
        eyeDirection=-view.xyz;
        surfaceNormal=normalMatrix*n;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: `
      varying vec3 eyeDirection,surfaceNormal;
      uniform vec3 tint;
      uniform float fade;
      void main(){
        vec3 n=normalize(surfaceNormal);
        float rim=1.-clamp(abs(dot(normalize(eyeDirection),n)),0.,1.);
        float sky=.37+.36*n.y+.62*pow(rim,3.);
        gl_FragColor=vec4(tint*(.35+sky),fade*(.39+rim*rim));
      }`,
  });
  return material;
}

export function inspectionMaterials(
  engine: T.Group,
  castings: T.Material[],
  covers: Set<T.Material>,
) {
  const glass = shell(0x739aba, 0.152),
    faint = shell(0x597892, 0.026),
    lid = shell(0x93a9c0, 0.18);
  const housings = new Set(castings);
  const saved = new WeakMap<T.Mesh, { source: T.Material | T.Material[]; shadow: boolean }>();
  const changed: T.Mesh[] = [];
  function restore() {
    for (const part of changed) {
      const state = saved.get(part)!;
      part.material = state.source;
      part.castShadow = state.shadow;
    }
    changed.length = 0;
  }
  function shade(part: T.Mesh, shade: T.Material) {
    let state = saved.get(part);
    if (!state) {
      state = { source: part.material, shadow: part.castShadow };
      saved.set(part, state);
    }
    state.source = part.material;
    state.shadow = part.castShadow;
    part.material = shade;
    part.castShadow = false;
    changed.push(part);
  }
  function update(
    active: T.Object3D | undefined,
    crank: T.Group,
    connected: boolean,
    transparent: boolean,
    alpha: number,
    external: T.Group[],
    cell?: T.Group,
  ) {
    if (!active && !transparent && alpha >= 0.999) return;
    const name = active?.userData.part?.name;
    const id = active?.userData.part?.cylinder;
    const root =
      name === 'Cross-plane crankshaft'
        ? crank
        : name?.startsWith('Piston ') || name?.startsWith('Rocker arm ')
          ? active?.parent
          : active;
    lid.opacity = lid.uniforms.fade.value = 0.6 * alpha;
    function apply(o: T.Object3D) {
      if (
        !(o instanceof T.Mesh) ||
        o.userData.sectionHelper ||
        o.userData.effect ||
        o.parent?.userData.effect ||
        o.parent?.parent?.userData.effect
      )
        return;
      if (!active) {
        if (alpha < 0.999 && covers.has(o.material)) shade(o, lid);
        else if (transparent && housings.has(o.material)) shade(o, glass);
        return;
      }
      if (o.userData.batched || o.userData.part?.name === name) return;
      for (let node: T.Object3D | null = o; node && node !== engine; node = node.parent) {
        if (node === root) return;
        const info = node.userData.part;
        if (
          connected &&
          (id
            ? info?.cylinder === id || /crankshaft|camshaft|timing chain/i.test(info?.name || '')
            : node === active.parent)
        )
          return;
      }
      if (
        Array.isArray(o.material) ||
        o.material instanceof T.MeshStandardMaterial ||
        o.material instanceof T.MeshBasicMaterial
      )
        shade(o, faint);
    }
    engine.traverseVisible(apply);
    if (active) {
      for (const part of external) part.traverseVisible(apply);
      cell?.traverseVisible(apply);
    }
  }
  return {
    restore,
    update,
    dispose() {
      restore();
      glass.dispose();
      faint.dispose();
      lid.dispose();
    },
  };
}
