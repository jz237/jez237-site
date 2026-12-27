// Marbles. makeMarble(kit, typeId, {tint, index, theme}) -> {object, update(dt, info), ...}
// info: {pos, vel, alive, mode, grounded, speed}. The object may be scaled or shown on its own (menus, photo mode).
import { THREE } from './kit.mjs'; import { MODE } from '../sim/sim.mjs';
import { ballMaterial } from './marble/types.mjs'; import { R } from './marble/optics.mjs'; import { Dizzy } from './marble/dizzy.mjs';
export function makeMarble(kit, type = 'glass', { tint = 0xd8432b, index = 0, theme } = {}) {
  const { material, spec, appear } = ballMaterial(kit, type, tint, { theme }), object = new THREE.Group(), g = new THREE.SphereGeometry(R, 96, 64); kit.disposables.push(g); const ball = kit.mesh(g, material, { shade: new THREE.SphereGeometry(R, 28, 18) }); ball.renderOrder = 20 + index; object.add(ball); const dizzy = new Dizzy(kit); object.add(dizzy.object);
  const S = material.spec, w = new THREE.Vector3(); let ground = 0, growing = 1;
  return { object, ball, spec, type, tint, setSun(dir) { S.sunDir.value.copy(dir); },
    /** Knit the ball together over half a second (called on respawn). */
    materialise() { growing = 0; appear.value = 0; },
    update(dt, info) {
      object.updateWorldMatrix(true, false); S.centre.value.setFromMatrixPosition(object.matrixWorld); const y = S.centre.value.y - R * object.scale.x; ground = info?.grounded === false ? Math.min(ground, y) : y; S.floorY.value = ground;
      if (growing < 1) { growing = Math.min(1, growing + dt / 0.55); appear.value = growing; ball.scale.setScalar(0.72 + 0.28 * (1 - (1 - growing) ** 3)); } dizzy.update(dt, info?.mode === MODE.dizzy, object.quaternion);
    } };
}
