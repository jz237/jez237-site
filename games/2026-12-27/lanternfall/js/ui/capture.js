// While the map is open the pilot's hands belong to it: the ship drifts, and mouse, wheel and stick turn the map instead.
export function capture(G) {
  if (G.capture) return G.capture; const I = G.input, c = G.capture = { on: false, mx: 0, my: 0, wheel: 0, zero: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 } };
  const poll = I.poll, held = I.held, pressed = I.pressed, read = I.read, pass = new Set(['map', 'pause']);
  I.poll = function () { poll.call(I); c.mx = c.my = c.wheel = 0; if (c.on) { c.mx = I.mx; c.my = I.my; c.wheel = I.wheel; I.mx = I.my = I.wheel = 0; } };
  I.held = a => c.on && !pass.has(a) ? false : held.call(I, a); I.pressed = a => c.on && !pass.has(a) ? false : pressed.call(I, a);
  I.read = function (dt) { if (!c.on) return read.call(I, dt); const z = c.zero; z.x = z.y = z.z = z.yaw = z.pitch = z.roll = 0; return z; };
  c.key = a => held.call(I, a); return c;
}
