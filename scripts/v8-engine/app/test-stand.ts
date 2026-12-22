import * as T from 'three';
import type { DetailContext } from './engine-details';
import type { Settings, View } from './engine-scene';
import { RAD } from '@/lib/mechanics';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tau = 2 * Math.PI;

// A fixed bed with compliant pads. The upper brackets move with the motor.
export function testStand(c: DetailContext, scene: T.Scene) {
  const { block, part, box, mesh, steel, black, dark, cyl, axisCylinder, ring, tube, headMat } = c;
  const bed = new T.Group(),
    cooler = new T.Group(),
    takeoff = new T.Group();
  scene.add(bed, cooler);
  block.add(takeoff);
  const paint = new T.MeshPhysicalMaterial({
    color: 0x354554,
    metalness: 0.52,
    roughness: 0.38,
    clearcoat: 0.34,
  });
  const bright = new T.MeshStandardMaterial({ color: 0xb45c22, metalness: 0.61, roughness: 0.36 });
  const zinc = new T.MeshStandardMaterial({ color: 0x8c999d, roughness: 0.58, metalness: 0.74 });
  const graphite = new T.MeshStandardMaterial({ color: 0x111920, roughness: 0.58, metalness: 0.5 });
  paint.name = 'Powder coated steel';
  const chassis = part(
    'Engine cradle',
    'Gusseted steel rails support the crankcase above the bed. The oil pan clears the crossmembers.',
  );
  const isolator = part(
    'Rubber engine mount',
    'Bonded rubber isolates the stand from torque pulses. Watch the upper bracket move on startup.',
  );
  const bands = part(
    'Service hose clamp',
    'A stainless band holds the rubber hose behind the raised lip of the fitting.',
  );
  const pipes = part(
    'Radiator hose',
    'The upper hose carries hot coolant to the radiator. Cooled fluid returns to the pump through the lower hose.',
  );
  const coolerInfo = part(
    'Twin-fan radiator',
    'Coolant passes through the horizontal tubes. Metal fins pass heat to air drawn through the core.',
  );
  const fanInfo = part(
    'Electric cooling fan',
    'The two electric fans speed up under load. They can run on after shutdown as the engine cools.',
  );
  const fans: T.Group[] = [];
  const fastener = (p: T.Object3D, x: number, y: number, z: number) => {
    cyl(0.083, 0.018, dark, p, V(x, y, z), chassis, 12);
    cyl(0.056, 0.054, steel, p, V(x, y + 0.028, z), chassis, 6);
    cyl(0.023, 0.003, graphite, p, V(x, y + 0.056, z), chassis, 6);
  };
  for (const side of [-1, 1]) {
    const x = side * 1.235;
    box(0.28, 0.207, 5.73, paint, bed, V(x, -1.411, 0), chassis);
    box(0.012, 0.031, 5.3, bright, bed, V(x + side * 0.139, -1.4, 0), chassis);
    for (const end of [-1, 1]) {
      box(0.452, 0.053, 0.65, dark, bed, V(x, -1.531, 2.47 * end), chassis);
      box(0.276, 0.064, 0.028, steel, bed, V(x, -1.416, 2.864 * end), chassis);
      for (const offset of [-0.088, 0.088])
        axisCylinder(0.017, 0.014, dark, bed, V(x + offset, -1.416, 2.878 * end), chassis);
      fastener(bed, x, -1.302, 2.683 * end);
      const z = end * 1.54;
      box(0.434, 0.091, 0.586, paint, bed, V(x, -1.273, z), chassis);
      box(0.291, 0.196, 0.379, paint, bed, V(x, -1.149, z), chassis);
      cyl(0.207, 0.053, zinc, bed, V(x, -1.032, z), isolator);
      cyl(0.183, 0.192, black, bed, V(x, -0.914, z), isolator);
      for (const dy of [-0.052, 0.052])
        ring(0.18, 0.008, black, bed, V(x, -0.914 + dy, z), true, isolator);
      cyl(0.207, 0.058, zinc, block, V(x, -0.802, z), isolator);
      box(0.431, 0.107, 0.375, paint, block, V(x - side * 0.074, -0.731, z), chassis);
      fastener(block, x, -0.67, z);
      const brace = box(0.134, 1.33, 0.286, paint, block, V(side * 1.063, -0.104, z), chassis);
      brace.rotation.z = side * 0.157;
      box(0.231, 0.168, 0.371, paint, block, V(side * 0.963, 0.51, z), chassis);
      cyl(0.072, 0.082, steel, block, V(side * 1.084, 0.514, z), chassis, 6).rotation.z =
        Math.PI / 2;
    }
    box(2.24, 0.17, 0.202, paint, bed, V(0, -1.408, side * 2.437), chassis);
    box(0.13, 0.114, 0.388, paint, bed, V(x, -1.377, 2.578 * side), chassis);
  }
  // The fan plane is outboard of the far bank. Tubes stay in the bed's
  // frame so the engine can rock at the short flexible union on the pump.
  const rad = new T.Group();
  cooler.add(rad);
  rad.position.set(-3.55, 0.36, -0.115);
  rad.rotation.y = Math.PI / 2;
  for (const sign of [-1, 1]) {
    box(2.312, 0.157, 0.178, paint, cooler, V(-2.4, -1.415, 0.976 * sign), chassis);
    box(0.177, 0.879, 0.164, paint, cooler, V(-3.51, -1.031, 0.976 * sign), chassis);
    fastener(cooler, -3.503, -1.331, 0.976 * sign);
    box(0.18, 1.985, 0.273, graphite, rad, V(1.664 * sign, 0, 0), coolerInfo);
    box(3.498, 0.067, 0.328, zinc, rad, V(0, sign * 0.971, 0), coolerInfo);
    for (let i = 0; i < 10; i++)
      box(0.143, 0.034, 0.31, paint, rad, V(1.65 * sign, i * 0.201 - 0.898, 0), coolerInfo);
  }
  // Small pressed fin corrugations and straight tubes share one draw.
  box(3.22, 1.886, 0.138, graphite, rad, V(), coolerInfo);
  for (let k = 0; k < 44; k++) {
    const y = -0.911 + k * 0.0425;
    for (const sign of [-1, 1])
      mesh(new T.BoxGeometry(3.18, 0.012, 0.017), zinc, rad, V(0, y, 0.074 * sign), coolerInfo);
  }
  for (let k = 0; k < 104; k++)
    mesh(
      new T.BoxGeometry(0.007, 1.85, 0.012),
      paint,
      rad,
      V(-1.56 + 0.03 * k, 0, -0.082),
      coolerInfo,
    );
  for (const side of [-1, 1]) {
    const fan = new T.Group();
    rad.add(fan);
    fans.push(fan);
    fan.position.set(0.79 * side, 0, -0.174);
    axisCylinder(0.16, 0.148, graphite, fan, V(), fanInfo);
    axisCylinder(0.087, 0.155, zinc, fan, V(), fanInfo);
    for (let i = 0; i < 7; i++) {
      const blade = new T.Shape();
      blade.moveTo(0.127, 0);
      blade.bezierCurveTo(0.412, 0.04, 0.421, 0.21, 0.674, 0.171);
      blade.lineTo(0.698, -0.076);
      blade.quadraticCurveTo(0.487, 0.045, 0.144, -0.1);
      blade.closePath();
      const geom = new T.ExtrudeGeometry(blade, {
        depth: 0.016,
        bevelEnabled: false,
        curveSegments: 10,
      });
      const p = geom.attributes.position;
      for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) + (p.getY(k) - 0.044) * 0.36);
      geom.computeVertexNormals();
      mesh(geom, paint, fan, V(), fanInfo).rotation.z = (tau * i) / 7;
    }
    ring(0.717, 0.036, black, rad, V(0.79 * side, 0, -0.171), false, fanInfo);
    for (const r of [0.233, 0.356, 0.498, 0.612, 0.717])
      ring(r, 0.009, dark, rad, V(0.79 * side, 0, -0.279), false, fanInfo);
    for (let k = 0; k < 3; k++) {
      const guard = mesh(
        new T.BoxGeometry(1.43, 0.024, 0.015),
        dark,
        rad,
        V(0.79 * side, 0, -0.277),
        fanInfo,
      );
      guard.rotation.z = (k * Math.PI) / 3;
    }
    axisCylinder(0.094, 0.034, black, rad, V(0.79 * side, 0, -0.292), fanInfo);
  }
  cyl(0.105, 0.104, black, rad, V(-1.594, 1.024, 0), coolerInfo);
  cyl(0.119, 0.045, steel, rad, V(-1.594, 1.095, 0), coolerInfo);
  cyl(0.075, 0.006, bright, rad, V(-1.594, 1.119, 0), coolerInfo);
  const thermostat = part(
    'Thermostat housing',
    'The outlet neck connects the coolant crossover to the upper radiator tank.',
  );
  axisCylinder(0.152, 0.214, headMat, block, V(0.85, 2, 2.632), thermostat);
  cyl(0.15, 0.121, headMat, block, V(0.85, 2.109, 2.592), thermostat);
  tube(
    [V(0.85, 2.076, 2.561), V(0.625, 2.167, 2.48), V(0, 2.216, 2.461), V(-0.68, 2.17, 2.464)],
    0.142,
    headMat,
    block,
    thermostat,
  );
  const connect = (points: T.Vector3[], r: number) => {
    const path = new T.CatmullRomCurve3(points);
    mesh(new T.TubeGeometry(path, 68, r, 18), black, takeoff, V(), pipes);
    for (const t of [0.025, 0.934, 0.975]) {
      const tangent = path.getTangentAt(t),
        p = path.getPointAt(t);
      const collar = cyl(r + 0.007, 0.054, steel, takeoff, p, bands);
      collar.quaternion.setFromUnitVectors(V(0, 1, 0), tangent);
      const tab = box(0.077, 0.039, 0.048, dark, takeoff, p.clone().add(V(0, r + 0.008, 0)), bands);
      tab.quaternion.copy(collar.quaternion);
    }
  };
  connect(
    [
      V(-0.634, 2.169, 2.46),
      V(-1.025, 2.17, 2.779),
      V(-1.975, 1.921, 2.812),
      V(-2.466, 1.541, 2.442),
      V(-2.936, 1.162, 1.574),
      V(-3.487, 1.061, 1.549),
    ],
    0.094,
  );
  connect(
    [
      V(-0.121, 1.78, 3.06),
      V(-0.387, 1.527, 3.079),
      V(-1.359, 1.537, 2.912),
      V(-1.904, 0.857, 2.689),
      V(-2.376, 0.181, 2.344),
      V(-2.962, -0.331, 1.549),
      V(-3.481, -0.343, 1.549),
    ],
    0.1,
  );
  for (const y of [1.061, -0.343])
    cyl(0.126, 0.24, headMat, takeoff, V(-3.424, y, 1.549), pipes).rotation.z = Math.PI / 2;
  tube(
    [
      V(-3.489, 1.289, -1.62),
      V(-3.206, 1.25, -1.904),
      V(-2.778, 0.565, -2.17),
      V(-2.317, 0.62, -2.88),
      V(-0.118, 1.68, -2.89),
    ],
    0.032,
    black,
    cooler,
    part('Fan harness', 'A sheathed supply carries power to the electric fan motors.'),
  );
  const external = [bed, cooler];
  const related = new Set<string>();
  for (const group of [...external, takeoff])
    group.traverse((o) => {
      if (o.userData.part) related.add(o.userData.part.name);
    });
  return {
    external,
    batches: [bed, rad, takeoff, cooler, ...fans],
    update(
      s: Settings,
      view: View,
      explosion: number,
      dt: number,
      bore: number,
      active?: T.Object3D,
    ) {
      bed.visible =
        !bore &&
        (!active || related.has(active.userData.part?.name)) &&
        s.layers.block &&
        explosion < 0.25;
      cooler.visible = takeoff.visible =
        bed.visible &&
        !s.transparent &&
        view !== 'exploded' &&
        (view === 'assembled' || s.room === 'cell');
      const power = (s.drive.rpm > 0 ? 0.32 : 0) + s.drive.heat * 0.68;
      for (let i = 0; i < fans.length; i++)
        fans[i].rotation.z -=
          dt * power * (i ? 12.87 : 13.25) * (s.playing || s.drive.mode === 'off' ? 1 : 0);
    },
  };
}

// Exhaust vapour cools, expands and lifts after leaving each collector.
// Each sprite is a different age in a deterministic, pulsed particle stream.
export function condensate(engine: T.Group) {
  const count = 144;
  const positions = new Float32Array(count * 3),
    density = new Float32Array(count);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute(
    'position',
    new T.BufferAttribute(positions, 3).setUsage(T.DynamicDrawUsage),
  );
  geometry.setAttribute('density', new T.BufferAttribute(density, 1).setUsage(T.DynamicDrawUsage));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { fade: { value: 0 }, size: { value: 1 } },
    vertexShader: `attribute float density; varying float alpha,age,seed; uniform float size;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(size*(.118+.645*density)/max(.25,-p.z),2.,250.);
      age=density;seed=float(gl_VertexID);
      alpha=pow(1.-density,1.18)*smoothstep(.0,.067,density);
    }`,
    fragmentShader: `varying float alpha,age,seed;uniform float fade;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float field(vec2 p){
      vec2 i=floor(p),s=fract(p);s*=s*(3.-2.*s);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),s.x),
        mix(hash(i+vec2(0.,1.)),hash(i+1.),s.x),s.y);
    }
    void main(){
      vec2 p=gl_PointCoord-.5;
      if(dot(p,p)>.25)discard;
      vec2 q=vec2(seed*7.63,age*4.4)+p*4.;
      float swirl=.62*field(q)+.26*field(q*2.07+age*3.)+.12*field(q*4.29);
      float smoke=(1.-smoothstep(.0,.5,length(p)))*smoothstep(.06,.81,swirl);
      gl_FragColor=vec4(.65,.73,.81,smoke*alpha*fade*.104);
    }`,
  });
  const mist = new T.Points(geometry, material);
  mist.frustumCulled = false;
  mist.renderOrder = 56;
  mist.userData.effect = true;
  engine.add(mist);
  mist.visible = false;
  return {
    update(s: Settings, height: number) {
      mist.visible = s.drive.vapor > 0.001 && s.effects.gases;
      if (!mist.visible) return;
      const t = s.drive.seconds,
        turbo = s.build === 'turbo';
      material.uniforms.fade.value = s.drive.vapor;
      material.uniforms.size.value = height * 1.97;
      for (let i = 0; i < count; i++) {
        const sign = i % 2 ? 1 : -1;
        const f = (i * 0.618034 + (t - 2.145) * (0.866 + 0.08 * Math.cos(i * 2.01))) % 1;
        const a = i * 2.4 + f * 3.7;
        const w = (0.109 + f * 0.44) * (0.71 + 0.29 * Math.cos(i * 0.44));
        density[i] = f;
        const pulse = 0.12 * Math.sin(i * RAD * 67 + t * 18);
        const curl = f * Math.sin(8 * f - 5 * t + sign);
        positions[3 * i] =
          sign * ((turbo ? 3.23 : 1.796) + w * Math.cos(a) + 0.19 * f + 0.24 * curl);
        positions[3 * i + 1] =
          (turbo ? 0.04 : -0.722) +
          f * (1.17 * f - (turbo ? 0.11 : 0.58)) +
          w * Math.sin(a) +
          0.21 * curl;
        positions[3 * i + 2] = (turbo ? -0.57 : -3) - f * (2.19 + pulse - 0.43 * f);
      }
      geometry.attributes.position.needsUpdate = geometry.attributes.density.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
