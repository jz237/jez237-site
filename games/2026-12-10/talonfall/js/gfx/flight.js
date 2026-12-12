// Flight views leave the seeded simulation and its collision coordinates intact.
// In the sky, the corridor banks onto its side. The camera sweeps around the
// course, and the craft level their wings relative to the new horizon.
import * as THREE from '../../vendor/three.module.min.js?v=16';
import { PLAYFIELD } from '../config.js?v=16';
import { Kit, MAT, cyl, box, torus } from './kit.js?v=16';
import { createCanopy } from './canopy.js?v=16';

const halfPi = Math.PI / 2, cy = PLAYFIELD.CRAFT_Y;
const ease = t => t * t * (3 - 2 * t);
const mix = THREE.MathUtils.lerp;
const advance = (x, target, step) => x + THREE.MathUtils.clamp(target - x, -step, step);

// Distant power collectors and a line of suspended flight beacons. Their bases
// vanish into the clouds. They pass at different apparent speeds through parallax.
function skyway(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);
  const tower = new Kit();
  const amber = new THREE.MeshBasicMaterial({ color: 0xffb35e });
  const blue = new THREE.MeshBasicMaterial({ color: 0x66ccdc });
  tower.add(cyl(3, 6, 62, 8), MAT.steelDark, 0, -33, 0);
  for (let i = 0; i < 6; ++i) {
    tower.add(cyl(3.6 + i * 0.45, 3.8 + i * 0.45, 2, 8), MAT.plate, 0, -5 - i * 9, 0);
    tower.add(cyl(3.7 + i * 0.45, 3.7 + i * 0.45, 0.36, 8), amber, 0, -4 - i * 9, 0);
  }
  tower.add(cyl(5, 3, 4, 12), MAT.steel, 0, -2, 0);
  tower.add(cyl(5.2, 5.2, 0.45, 12), blue, 0, -0.65, 0);
  tower.add(torus(6, 0.7, 32), MAT.bone, 0, 5.8, 0, 0, halfPi);
  tower.add(torus(5.35, 0.14, 32), amber, 0, 5.8, 0, 0, halfPi);
  const rotor = new Kit();
  rotor.add(cyl(1, 1, 2), MAT.plate, 0, 0, 0, 0, 0, halfPi);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    rotor.add(box(0.36, 4.5, 0.78), MAT.steel, 0, Math.cos(a) * 2.8, Math.sin(a) * 2.8, a, 0.35);
  }
  const base = tower.build(), blades = rotor.build();
  const rows = [];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 9; i++) {
      const body = base.clone(), fan = blades.clone();
      fan.position.y = 5.8;
      body.add(fan);
      const k = Math.sin(i * 31.57 + row * 9);
      body.scale.setScalar(row ? 1.7 + k * 0.36 : 0.85 + k * 0.18);
      body.position.set(row ? -104 : -27, row ? 14 * k + 4 : 5 * k - 10, 0);
      root.add(body);
      rows.push({ body, fan, period: row ? 610 : 350, offset: (i + 0.23 * row) / 9 });
    }
  }
  const rail = new Kit();
  rail.add(box(0.4, 0.36, 12), MAT.plate, 0, 0, 0);
  rail.add(box(0.42, 0.08, 12), blue, 0, 0.18, 0);
  rail.add(cyl(0.19, 0.36, 3, 6), MAT.steelDark, 0, 1, 0);
  rail.add(cyl(0.22, 0.22, 0.68, 6), amber, 0, 2.66, 0);
  for (const s of [-1, 1]) rail.add(box(0.25, 0.23, 1.15), amber, 0, 1.22 + s * 0.3, -1, -s * 0.55);
  const segment = rail.build();
  const markers = Array.from({ length: 19 }, () => {
    const o = segment.clone(); root.add(o); return o;
  });
  return (turn, wz, time) => {
    root.visible = turn > 0.01;
    if (!root.visible) return;
    root.position.y = (turn - 1) * 115;
    for (const { body, fan, offset, period } of rows) {
      body.position.z = ((wz / period + offset) % 1 - 0.5) * period;
      fan.rotation.x = time * (1.2 + offset);
    }
    for (let i = 0; i < markers.length; i++) {
      markers[i].position.set(-4, -3.9, (i - 9) * 12 + wz % 12);
    }
  };
}

export function createFlight(scene, action, camera) {
  const drawCanopy = createCanopy();
  const scenery = skyway(scene);
  const basePos = new THREE.Vector3(), baseAim = new THREE.Quaternion();
  const anchor = new THREE.Vector3(), offset = new THREE.Vector3(), up = new THREE.Vector3();
  const follow = new THREE.Vector3(), chaseAim = new THREE.Quaternion();
  let sideTime = 0, forwardTime = 0, seat = 0, roll = 0;
  const rig = new THREE.Camera();
  // Aim the chase boom independently of the craft's pitch. Steering leads
  // the camera slightly, but a sudden reversal cannot pull it out of frame.
  function chasePose(p, ship, dt, t) {
    const portrait = 1 - THREE.MathUtils.smoothstep(camera.aspect, 0.5, 1.25);
    const hull = ship.position;
    if (follow.distanceToSquared(hull) > 100 || t === 0) follow.copy(hull);
    const k = dt > 0.002 ? 1 - Math.exp(-8 * dt) : 0;
    follow.lerp(hull, k);
    roll = mix(roll, (p.bank || 0) * 0.105, k);
    const sway = THREE.MathUtils.clamp(follow.x - hull.x, -2, 2) * (1 - 0.45 * portrait);
    const trail = THREE.MathUtils.clamp(follow.z - hull.z, -1.25, 1.25);
    const height = mix(hull.y, follow.y, 0.45);
    const boom = 9.5 + 4.1 * portrait + trail;
    const lift = boom * (0.615 + 0.04 * portrait);
    // Pass behind the tail on the way down. The vanishing point stays
    // above the ship so the player can see both the course and the reticle.
    offset.set(hull.x + sway, height + lift, hull.z + boom);
    rig.position.copy(camera.position).lerp(offset, t);
    rig.position.z += 10 * Math.sin(t * Math.PI);
    rig.up.set(-Math.sin(roll), Math.cos(roll), 0);
    anchor.set(hull.x, height + lift - (boom + 18) * (0.3 + 0.03 * portrait), hull.z - 18);
    rig.lookAt(anchor);
    chaseAim.copy(baseAim).slerp(rig.quaternion, ease(Math.min(1, t * 2.2)));
    return mix(camera.fov, 62 + 15 * portrait, t);
  }
  const view = {
    mode: 'auto', side: 0, eye: 0, chase: 0, turn: 0, bank: 0, wanted: 'top',
    reset() {
      follow.set(0,0,0); roll = 0;
      sideTime = forwardTime = seat = view.chase = view.eye = view.side = view.turn = view.bank = 0;
      view.wanted = 'top';
      action.rotation.z = 0; action.position.set(0, 0, 0);
      scenery(0); drawCanopy(0);
    },
    steer(input) {
      if (!view.turn) return input;
      const c = Math.cos(view.turn), s = Math.sin(view.turn);
      return { ...input, mx: input.mx * c + input.mz * s, mz: input.mz * c - input.mx * s };
    },
    update(st, dt, visual) {
      const p = st.players[0], special = visual.cutsceneCam || visual.photoMode;
      const normal = st.status === 'playing' && !st.bossOnly && !st.boss && p;
      const auto = view.mode === 'auto';
      const side = normal && auto && st.skyLock && st.stage === 'sky';
      const eye = normal && !st.coop && (view.mode === 'cockpit' || (auto && st.stage === 'tunnel'));
      const chase = normal && !st.coop && (view.mode === 'chase' || (auto && st.stage === 'hall'));
      const forward = chase || eye;
      view.wanted = side ? 'side' : eye ? 'cockpit' : chase ? 'chase' : 'top';
      // Return through overhead on a manual change between incompatible axes.
      if (!special && dt > 0.002) {
        sideTime = advance(sideTime, side && !forwardTime ? 1 : 0, dt / (side ? 2.6 : 1.85));
        // A switch between the two forward views travels over the tail
        // directly. Both use the same reversible descent from overhead.
        if (forward) seat = forwardTime ? advance(seat, eye ? 1 : 0, dt / 1.15) : Number(eye);
        forwardTime = advance(forwardTime, forward && !sideTime ? 1 : 0, dt / (forward ? 2.25 : 1.55));
      }
      const t = view.side = special ? 0 : ease(sideTime);
      const descent = special ? 0 : ease(forwardTime);
      view.eye = descent * ease(seat);
      view.chase = descent - view.eye;
      view.turn = halfPi * ease(Math.min(1, t * 1.35));
      view.bank = 1.42 * ease(Math.max(0, (t - 0.24) / 0.76));
      const pivotY = cy + 14 * t;
      action.rotation.z = -view.bank;
      action.position.set(-cy * Math.sin(view.bank), pivotY - cy * Math.cos(view.bank), 0);
      action.updateMatrixWorld(true);
      scenery(t, st.worldZ, visual.time);
      if (t) {
        basePos.copy(camera.position); baseAim.copy(camera.quaternion);
        const a = view.turn, k = Math.min(1, t * 1.35);
        const pitch = mix(Math.asin(camera.position.y / Math.hypot(camera.position.y, camera.position.z)), halfPi, k);
        const span = Math.max(46, 57 / camera.aspect);
        const dist = span / (2 * Math.tan(camera.fov * Math.PI / 360));
        const d = mix(camera.position.length(), dist, t) + 12 * Math.sin(Math.PI * k);
        offset.set(0, Math.sin(pitch), Math.cos(pitch)).multiplyScalar(d);
        up.set(-Math.sin(a), Math.cos(a) * Math.cos(pitch), -Math.cos(a) * Math.sin(pitch));
        anchor.set(0, cy, 0).applyMatrix4(action.matrixWorld);
        offset.transformDirection(action.matrixWorld).multiplyScalar(d);
        up.transformDirection(action.matrixWorld);
        camera.position.copy(anchor).add(offset);
        camera.up.copy(up);
        camera.lookAt(anchor);
        const blend = 1 - ease(Math.min(1, t * 4));
        camera.position.lerp(basePos, blend);
        camera.quaternion.slerp(baseAim, blend);
      }
    },
    dive(st, ship, dt) {
      const t = view.eye + view.chase;
      if (!t) { follow.copy(ship.position); roll = 0; return; }
      const p = st.players[0], m = p.morphT || 0;
      // Descend from behind, pass over the tail and settle at the canopy.
      baseAim.copy(camera.quaternion);
      const chaseFov = view.chase ? chasePose(p, ship, dt, t) : camera.fov;
      if (!view.chase) follow.copy(ship.position);
      const pitch = mix(0.98, 0.19 + m * 0.02, t);
      const range = (1 - t) * 21;
      anchor.set(p.x, ship.position.y + 0.68 + 0.75 * m, p.z - 0.8);
      offset.set(0, Math.sin(pitch), Math.cos(pitch)).multiplyScalar(range).add(anchor);
      camera.position.lerp(offset, t);
      const bank = (p.bank || 0) * 0.15 * t;
      camera.up.set(-Math.sin(bank), Math.cos(bank), 0);
      anchor.z -= 12; anchor.y -= 12 * Math.tan(pitch);
      camera.lookAt(anchor);
      camera.quaternion.slerp(baseAim, 1 - ease(Math.min(1, t * 2.8)));
      camera.fov = mix(camera.fov, camera.aspect < 0.85 ? 91 : 72, t);
      if (view.chase) {
        const weight = 1 - ease(seat);
        camera.position.lerp(rig.position, weight);
        camera.quaternion.slerp(chaseAim, weight);
        camera.fov = mix(camera.fov, chaseFov, weight);
      }
      camera.updateProjectionMatrix();
      ship.visible = ship.visible && camera.position.distanceToSquared(ship.position) > 12;
    },
    draw(st) { drawCanopy(view.eye, st, camera, view.chase); },
  };
  return view;
}
