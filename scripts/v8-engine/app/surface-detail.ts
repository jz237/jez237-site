import * as T from 'three';
import type { DetailContext } from './engine-details';
import type { Settings } from './engine-scene';
import { castingType } from './emboss';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tau = 2 * Math.PI;

export function fitTrim(c: DetailContext, headers: { mesh: T.Mesh; path: T.CatmullRomCurve3 }[]) {
  const { mesh, part, ring, box, cyl, steel, headMat, coverMat, dark, black, copper } = c;
  const oil = new T.MeshPhysicalMaterial({
    color: 0x412910,
    clearcoat: 1,
    clearcoatRoughness: 0.082,
    roughness: 0.198,
    metalness: 0.57,
  });
  const soot = new T.MeshStandardMaterial({
    color: 0x1a1513,
    roughness: 0.952,
    side: T.DoubleSide,
  });
  oil.name = 'Oil film';
  const seam = part(
    'Valve-cover lip',
    'The rolled edge stiffens the top of the stamping and follows its rounded corners.',
  );
  const grease = part(
    'Oil residue',
    'Small amounts of old oil pick up dust around the filler neck and collect along the gasket.',
  );
  const grit = part('Collector deposits', 'Exhaust residue darkens the inside of the outlet.');
  const die = part(
    'Casting code',
    'The raised 5.55-liter foundry code and parting rib are cast into the front of the water jacket.',
  );
  const aged: T.Mesh[] = [];
  const ends: { forward: T.Group; rear: T.Mesh }[] = [];
  for (const { head, sign, covers, block } of c.banks) {
    // Trace a rounded rectangle with an inset pressed reveal.
    const contour: T.Vector3[] = [];
    for (const [ix, iz, a] of [
      [1, 1, 0],
      [-1, 1, 1],
      [-1, -1, 2],
      [1, -1, 3],
    ]) {
      for (let i = 0; i <= 7; i++) {
        const phi = (a + i / 7) * Math.PI * 0.5;
        contour.push(
          V(
            -sign * 0.16 + ix * 0.501 + 0.123 * Math.cos(phi),
            3.693,
            iz * 2.33 + 0.123 * Math.sin(phi),
          ),
        );
      }
    }
    covers.push(
      mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(contour, true), 132, 0.011, 7, true),
        coverMat,
        head,
        V(),
        seam,
      ),
    );
    for (const side of [-1, 1]) {
      const mark = part(
        'Casting parting ridge',
        'A narrow raised ridge traces the split between the casting mold halves.',
      );
      const p = V(side * 0.537, 1.799, 2.719);
      box(0.025, 1.1, 0.025, headMat, block, p, mark);
      for (const yy of [1.415, 2.132]) {
        const plug = cyl(0.073, 0.034, steel, block, V(side * 0.385, yy, 2.709), mark, 16);
        plug.rotation.x = Math.PI / 2;
        cyl(0.036, 0.038, dark, block, V(side * 0.385, yy, 2.709), mark, 6).rotation.x =
          Math.PI / 2;
      }
    }
    const face = mesh(castingType('V8 555', 0.122), headMat, block, V(0, 1.705, 2.709), die);
    face.scale.z = 1.56;
    box(0.662, 0.019, 0.016, headMat, block, V(0, 1.594, 2.704), die);
    // Small, irregular pools and a few scuffs follow the cap and gasket,
    // independent of the broad variation in the cast and painted surfaces.
    const capRing = new T.Shape();
    for (let j = 0; j < 92; j++) {
      const a = (tau * j) / 92;
      const r =
        0.221 + 0.009 * Math.sin(14 * a) + 0.028 * Math.sin(5 * a) + 0.041 * Math.sin(2 * a + 0.94);
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      if (!j) capRing.moveTo(x, y);
      else capRing.lineTo(x, y);
    }
    capRing.closePath();
    const hole = new T.Path();
    hole.absarc(0, 0, 0.135, 0, tau, true);
    capRing.holes.push(hole);
    const spill = mesh(
      new T.ShapeGeometry(capRing),
      oil,
      head,
      V(-sign * 0.16, 3.691, -1.83),
      grease,
    );
    spill.rotation.x = -Math.PI / 2;
    aged.push(spill);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.39;
      const drop = mesh(
        new T.SphereGeometry(0.015 + 0.012 * Math.sin(4 * i), 8, 6),
        oil,
        head,
        V(-sign * 0.16 + Math.cos(a) * 0.272, 3.69, -1.83 + 0.308 * Math.sin(a)),
        grease,
      );
      drop.scale.y = 0.29;
      aged.push(drop);
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 17; i++) {
        const z = 2.288 * Math.sin(i * 4.542 + s * 1.23);
        const scratch = mesh(
          new T.BoxGeometry(0.044 + 0.014 * Math.sin(1.3 * i), 0.003, 0.008),
          steel,
          head,
          V(-sign * 0.16 + s * 0.481, 3.729, z),
          seam,
        );
        scratch.rotation.y = i * 0.21;
        aged.push(scratch);
      }
    for (const z of [-2.36, -1.18, 0, 1.18, 2.36]) {
      const wet = mesh(
        new T.SphereGeometry(0.037, 12, 7),
        oil,
        head,
        V(sign * 0.61, 3.026, z + 0.069),
        grease,
      );
      wet.scale.set(0.41, 0.94, 4 + Math.cos(z * 1.93) * 2);
      aged.push(wet);
    }
    for (const o of aged)
      if (o.parent === head) {
        o.userData.dynamic = true;
        covers.push(o);
      }
    const bore = mesh(
      new T.CylinderGeometry(0.237, 0.222, 0.38, 32, 1, true),
      soot,
      head,
      V(sign * 1.53, 1.1, 1.81),
      grit,
    );
    bore.rotation.x = Math.PI / 2;
    bore.userData.part.name = 'Exhaust collector deposits';
    ring(0.229, 0.008, soot, head, V(sign * 1.53, 1.1, 1.993), false, bore.userData.part);
    // Closure cup for the unused end of the collector, removed for the
    // twin turbo's front feed. The outlet faces the rear of the stand.
    const cap = part(
      'Exhaust collector end cap',
      'A welded cup closes the unused collector stub. The turbo build uses the front feed and closes the rear instead.',
    );
    const forward = new T.Group();
    forward.userData.part = cap;
    head.add(forward);
    const cup = cyl(0.235, 0.027, dark, forward, V(sign * 1.53, 1.1, 1.953), cap);
    cup.rotation.x = Math.PI / 2;
    const curve = mesh(
      new T.SphereGeometry(0.197, 32, 12, 0, tau, 0, Math.PI / 2),
      dark,
      forward,
      V(sign * 1.53, 1.1, 1.965),
      cap,
    );
    curve.rotation.x = Math.PI * 0.5;
    curve.scale.y = 0.177;
    ring(0.201, 0.007, steel, forward, V(sign * 1.53, 1.1, 1.968), false, cap);
    const end = V(sign * 1.78, 0.76, -3),
      normal = V(sign * 0.16, -0.19, -0.35).normalize();
    const rolled = ring(
      0.237,
      0.009,
      steel,
      head,
      end,
      false,
      part('Exhaust collector rim', 'The turned lip stiffens the outlet end.'),
    );
    rolled.quaternion.setFromUnitVectors(V(0, 0, 1), normal);
    const inside = mesh(
      new T.CylinderGeometry(0.232, 0.218, 0.177, 32, 1, true),
      soot,
      head,
      end.clone().addScaledVector(normal, -0.087),
      bore.userData.part,
    );
    inside.quaternion.setFromUnitVectors(V(0, 1, 0), normal);
    const rear = cyl(0.234, 0.034, dark, head, end.clone().addScaledVector(normal, -0.012), cap);
    rear.quaternion.copy(inside.quaternion);
    rear.userData.dynamic = true;
    ends.push({ forward, rear });
  }
  const weld = part(
    'Header weld ripple',
    'Closely spaced overlapping beads follow each weld band.',
  );
  for (const { mesh: pipe, path } of headers) {
    const rings = new T.Group();
    pipe.add(rings);
    // An undulating torus cross section leaves a raised bead at each pass.
    for (const t of [0.17, 0.53, 0.88]) {
      const g = new T.TorusGeometry(0.173, 0.0124, 6, 96);
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const theta = Math.atan2(p.getY(k), p.getX(k));
        const ripple = 0.0025 * Math.cos(theta * 32 + p.getZ(k) * 85);
        p.setXYZ(
          k,
          p.getX(k) + Math.cos(theta) * ripple,
          p.getY(k) + Math.sin(theta) * ripple,
          p.getZ(k),
        );
      }
      g.computeVertexNormals();
      const band = mesh(g, copper, rings, path.getPoint(t), weld);
      band.quaternion.setFromUnitVectors(V(0, 0, 1), path.getTangent(t));
      band.userData.part.name = 'Header weld ripple';
    }
  }
  return (s: Settings, alpha: number) => {
    for (const o of aged) o.visible = s.build === 'patina' && alpha > 0.05;
    for (const { forward, rear } of ends) {
      rear.visible = s.build === 'turbo';
      forward.visible = !rear.visible;
    }
  };
}

// An oxide develops with accumulated heat cycles. Later, incandescent
// emission fades back to the retained oxide when the engine is stopped.
export function heatFinish(headers: { mesh: T.Mesh }[]) {
  const heat = { value: 0 },
    oxide = { value: 0 },
    old = { value: 0 };
  const materials = new Set(headers.map((h) => h.mesh.material as T.MeshPhysicalMaterial));
  for (const m of materials) {
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { thermalLoad: heat, oxideLayer: oxide, oldMetal: old });
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float thermalLoad,oxideLayer,oldMetal;',
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float u=vMapUv.x, v=vMapUv.y;
          float weldLine=1.-smoothstep(.0,.062,min(abs(u-.17),min(abs(u-.53),abs(u-.88))));
          float oxideFade=clamp(.18+.47*oxideLayer+.44*thermalLoad+.23*weldLine,.0,.98);
          vec3 bronze=mix(vec3(.864,.568,.292),vec3(.26,.197,.162),oldMetal);
          diffuseColor.rgb=mix(diffuseColor.rgb,bronze,oxideFade*(.93-.65*u)*.67);
          float gradient=thermalLoad*(1.-.68*u+.046*sin(27.*u+6.283*v));
          totalEmissiveRadiance+=vec3(1.19,.051,.006)*smoothstep(.45,1.,gradient);`,
        );
    };
    m.customProgramCacheKey = () => 'heat-cycled-pipe';
  }
  return (s: Settings) => {
    heat.value = s.effects.heat ? s.drive.heat : 0;
    oxide.value = s.drive.heatCycles;
    old.value = Number(s.build === 'patina');
  };
}
