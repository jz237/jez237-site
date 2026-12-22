import * as T from 'three';
import { cylinderState, RAD } from '@/lib/mechanics';
import type { Settings } from './engine-scene';

const tau = 2 * Math.PI;

export function createFluids(engine: T.Group) {
  const root = new T.Group();
  root.userData.effect = true;
  engine.add(root);
  const oilMat = new T.MeshPhysicalMaterial({
    color: 0xffb22e,
    metalness: 0.32,
    roughness: 0.13,
    clearcoat: 1,
    emissive: 0xb64d02,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  const oil = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), oilMat, 8 * 58);
  oil.instanceMatrix.setUsage(T.DynamicDrawUsage);
  oil.frustumCulled = false;
  oil.renderOrder = 56;
  root.add(oil);
  const coolant = new T.Group();
  root.add(coolant);
  const jacket = new T.ShaderMaterial({
    uniforms: { phase: { value: 0 } },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float phase;
      void main(){
        float sheet=sin(v.x*37.699+v.y*12.4-phase*1.8);
        float flow=fract(v.y*3.-phase*.29+.23*sheet);
        float band=smoothstep(.55,.84,flow)*(1.-smoothstep(.84,.99,flow));
        float edge=smoothstep(.35,.495,abs(v.y-.5));
        gl_FragColor=vec4(.01,.42+.38*band,1.35,.115+.16*band+.22*edge);
      }`,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  const sleeve = new T.CylinderGeometry(0.537, 0.537, 1.16, 48, 1, true);
  const stream = new T.MeshStandardMaterial({
    color: 0x59efff,
    metalness: 0.12,
    roughness: 0.2,
    emissive: 0x1187bd,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), stream, 8 * 36);
  bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bubbles.frustumCulled = false;
  bubbles.renderOrder = 57;
  coolant.add(bubbles);
  for (let id = 1; id <= 8; id++) {
    const s = cylinderState(id, 0);
    const shell = new T.Mesh(sleeve, jacket);
    shell.rotation.z = -s.beta;
    shell.position.set(s.bank * 1.86 * Math.SQRT1_2, 1.86 * Math.SQRT1_2, s.z);
    shell.renderOrder = 55;
    coolant.add(shell);
  }
  const point = new T.Object3D();
  const bead = (
    set: T.InstancedMesh,
    index: number,
    bank: number,
    x: number,
    y: number,
    z: number,
    r: number,
    long: number,
    lean = 0,
  ) => {
    point.position.set((x + y * bank) * Math.SQRT1_2, (y - x * bank) * Math.SQRT1_2, z);
    point.rotation.z = lean - (bank * Math.PI) / 4;
    point.scale.set(r, long, r);
    point.updateMatrix();
    set.setMatrixAt(index, point.matrix);
  };
  return {
    update(s: Settings, hidden: boolean) {
      root.visible = !hidden && !s.isolate && !s.connected;
      if (!root.visible) return;
      oil.visible = (s.effects.oil || s.flows === 'oil') && (s.layers.block || s.layers.valvetrain);
      coolant.visible = (s.effects.coolant || s.flows === 'coolant') && s.layers.block;
      if (!oil.visible && !coolant.visible) return;
      jacket.uniforms.phase.value = s.angle * RAD;
      let o = 0,
        c = 0;
      for (let id = 1; id <= 8; id++) {
        const state = cylinderState(id, s.angle),
          { bank, z } = state;
        const clock = s.angle / 360 + id * 0.158;
        if (oil.visible) {
          if (s.layers.block && s.layers.pistons)
            for (let i = 0; i < 24; i++) {
              // Oil squirters target the underside of the moving crown.
              const t = (i / 24 + clock * 2.75) % 1;
              const spread = 0.013 + 0.045 * t;
              bead(
                oil,
                o++,
                bank,
                bank * (0.399 - 0.206 * t) + Math.cos(i * 11.3) * spread,
                0.87 + t * (state.distance + 0.105 - 0.87),
                z + 0.105 + Math.sin(i * 6.65) * spread,
                0.009 + 0.004 * Math.sin(i * 2) ** 2,
                0.019 + 0.016 * (1 - t),
                bank * 0.24,
              );
            }
          if (s.layers.valvetrain)
            for (let k = 0; k < 2; k++) {
              const lift = state[k === 0 ? 'intake' : 'exhaust'];
              const dz = z + (k === 0 ? -0.21 : 0.21);
              for (let i = 0; i < 8; i++) {
                const t = (clock * 0.35 + i / 8) % 1;
                bead(
                  oil,
                  o++,
                  bank,
                  bank * (t - 1) * 0.68,
                  3.29 + lift * (1 - t * 2),
                  dz,
                  0.017,
                  0.043,
                  Math.PI * 0.5 + bank * lift * 2,
                );
              }
              for (let i = 0; i < 9; i++) {
                const t = (clock * 0.72 + i / 9 + k * 0.3) % 1;
                const x = bank * (0.204 + 0.31 * Math.sin(t * Math.PI));
                bead(
                  oil,
                  o++,
                  bank,
                  x,
                  3.16 - t * t * 2.27,
                  dz + 0.08 * Math.sin(i * 7.2),
                  0.013,
                  0.024 + 0.034 * t,
                  bank * 0.22,
                );
              }
            }
        }
        if (coolant.visible)
          for (let i = 0; i < 36; i++) {
            const t = (clock * 0.49 + i / 36) % 1,
              a = t * tau * 0.95 + ((i % 3) * tau) / 3 + id;
            bead(
              bubbles,
              c++,
              bank,
              0.536 * Math.cos(a),
              1.286 + t * 1.15,
              z + 0.536 * Math.sin(a),
              0.014,
              0.029,
              0.8 * Math.sin(a),
            );
          }
      }
      oil.count = o;
      bubbles.count = c;
      if (o) oil.instanceMatrix.needsUpdate = true;
      if (c) bubbles.instanceMatrix.needsUpdate = true;
    },
  };
}
