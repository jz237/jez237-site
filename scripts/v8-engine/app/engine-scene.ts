import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { chargeState } from '@/lib/learning';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { surfaceTexture, sectionCap, pistonGeometry, markingTexture } from './engine-finishes';
import { createOverlays, type FlowMode } from './engine-overlays';
import { addExhibitDetails } from './engine-details';
import { createAccessories } from './engine-accessories';
import {
  inspectionWindows,
  inInspectionWindow,
  windowClipping,
  sectionEngine,
  REVEAL_MIN,
  REVEAL_MAX,
} from './inspection-windows';
import { fitTrim, heatFinish } from './surface-detail';
import { buildCell } from './dyno-cell';
import { testStand, condensate } from './test-stand';
import { inspectionMaterials } from './inspection-materials';
import { fitDrive, toothGeometry } from './drive-hardware';
import { ringTeeth, rootRadius } from '@/lib/starter';
import { borePose, moviePose, startPose, macroPose } from './cinema';
import { createCombustion } from './combustion';
import { createFluids } from './fluids';
import { batchHardware } from './batching';
import { warmUpMaterials } from './warmup';
import { createTimingChain, timingPath } from './timing-chain';
import { createStudio } from './studio';
import { finishes } from './workshop-finishes';
import { addPlug, addServiceParts, thread } from './service-parts';
import { detailInternals, journalGeometry } from './engine-internals';
import { createInduction } from './induction';
import { showcase, exhaustShot, fired, type Session } from '@/lib/dyno';
import { OpeningSequence } from '@/lib/opening';
import {
  cylinderState,
  R,
  RAD,
  PHASES,
  COLORS,
  CAM_Y,
  camRadius,
  valvetrainState,
} from '@/lib/mechanics';
export type View = 'assembled' | 'cutaway' | 'exploded';
export type Layers = {
  block: boolean;
  heads: boolean;
  pistons: boolean;
  crankshaft: boolean;
  valvetrain: boolean;
};
export type Part = {
  name: string;
  description: string;
  cylinder?: number;
  material?: string;
};
export type Settings = Session & {
  angle: number;
  view: View;
  transparent: boolean;
  colors: boolean;
  layers: Layers;
  section: number;
  teaching: boolean;
  selectedCylinder: number;
  isolate: boolean;
  depthOfField: boolean;
  playing: boolean;
  connected: boolean;
  flows: FlowMode;
  presentation: boolean;
  quality: 'performance' | 'balanced' | 'ultra';
  lighting: 'studio' | 'technical' | 'dramatic';
  windows: boolean;
  clearBank: boolean;
  combustion: boolean;
};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export function createEngineScene(
  host: HTMLElement,
  onPick: (p: Part) => void,
  onSection: (x: number) => void,
  onFollowing: (value: boolean) => void = () => {},
  onTrace: (value: string) => void = () => {},
) {
  let following = false,
    followCenter: T.Vector3 | undefined;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const opening = new OpeningSequence(reducedMotion.matches);
  const cancelIntro = () => opening.cancel();
  window.addEventListener('pointerdown', cancelIntro, { capture: true });
  window.addEventListener('keydown', cancelIntro, { capture: true });
  const scene = new T.Scene();
  scene.background = new T.Color().setRGB(0.012, 0.02, 0.026);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    stencil: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute(
    'aria-label',
    'Interactive 3D V8 engine. Drag to orbit, scroll to zoom, right-drag to pan.',
  );
  const pmrem = new T.PMREMGenerator(renderer),
    room = new T.Scene();
  // Dark studio with distinct softboxes: broad white-room reflections flatten
  // metallic castings, while these strips describe curvature and bevels.
  room.background = new T.Color(0x45515d);
  for (const [x, y, z, w, h, power, color] of [
    [4, 5, 3, 3, 7, 5, 0xffeee0],
    [-5, 3, 1, 2, 8, 4, 0xc5dfff],
    [0, 6, -5, 7, 2, 6, 0xf1f8ff],
    [1, -3, 4, 5, 1, 1.5, 0x758798],
  ]) {
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(power),
        side: T.DoubleSide,
      }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const environment = pmrem.fromScene(room, 0.025);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.65;
  room.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      (o.material as T.Material).dispose();
    }
  });
  const camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.listenToKeyEvents(renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 1.2;
  controls.maxDistance = 26;
  controls.maxPolarAngle = Math.PI * 0.91;
  const cameraTarget = V(9.4, 4.8, 7.2);
  const orbitTarget = V(0, 1.04, 0);
  let cameraTransition = false;
  camera.position.copy(cameraTarget);
  controls.target.set(0, 1.04, 0);
  controls.addEventListener('start', () => {
    cameraTransition = false;
    following = false;
    followCenter = undefined;
    onFollowing(false);
  });
  const hemisphere = new T.HemisphereLight(0xc4dcff, 0x2a231e, 0.9);
  scene.add(hemisphere);
  const studioLights: T.RectAreaLight[] = [];
  RectAreaLightUniformsLib.init();
  [
    [0xffe9d2, 5, 4, 7, 3, 5, 4],
    [0xbddcff, 4, -5, 4, 1, 4, 6],
    [0xc7ffff, 7, 0, 5, -6, 3, 5],
  ].forEach(([color, intensity, x, y, z, w, h]) => {
    const light = new T.RectAreaLight(color, intensity, w, h);
    light.position.set(x, y, z);
    light.lookAt(0, 1, 0);
    studioLights.push(light);
    scene.add(light);
  });
  const key = new T.DirectionalLight(0xffefdc, 2.2);
  key.position.set(4, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -6,
    right: 6,
    top: 7,
    bottom: -5,
    near: 0.1,
    far: 25,
  });
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.00015;
  key.shadow.radius = 3;
  scene.add(key);
  const sectionFill = new T.DirectionalLight(0xd8e8ff, 1.1);
  sectionFill.position.set(7, -1, 5);
  scene.add(sectionFill);
  [
    [0xffe1be, 100, 4, 8, 4],
    [0xa1c5ff, 90, -5, 4, 1],
    [0xffffff, 100, 0, 5, -6],
  ].forEach(([color, intensity, x, y, z]) => {
    const light = new T.PointLight(color, intensity * 0.18, 35, 2);
    light.position.set(x, y, z);
    scene.add(light);
  });
  const engine = new T.Group();
  scene.add(engine);
  const mat = (color: number, metalness = 0.8, roughness = 0.3) =>
    new T.MeshPhysicalMaterial({ color, metalness, roughness });
  const finish = finishes();
  const steel = mat(0xa7b3bd, 0.92, 0.24),
    aluminum = mat(0x9ca8b1, 0.88, 0.32),
    dark = mat(0x30383e, 0.78, 0.33),
    black = mat(0x121920, 0.35, 0.42),
    brass = mat(0xbba16c, 0.8, 0.29);
  const blockMat = mat(0x4a525b, 0.66, 0.53),
    headMat = mat(0x7b8892, 0.85, 0.32),
    coverMat = mat(0xc00e14, 0.46, 0.29);
  const castTexture = finish.maps.casting,
    brushedTexture = surfaceTexture('brushed'),
    rubberTexture = surfaceTexture('rubber');
  for (const material of [blockMat, headMat]) {
    material.bumpMap = castTexture;
    material.bumpScale = 0.024;
    material.roughnessMap = finish.maps.grain;
    material.map = finish.maps.grain;
    material.userData.finish = 'casting';
    material.roughness = material === blockMat ? 0.655 : 0.565;
  }
  aluminum.bumpMap = brushedTexture;
  aluminum.bumpScale = 0.0015;
  aluminum.roughness = 0.395;
  aluminum.roughnessMap = finish.maps.handling;
  steel.bumpMap = brushedTexture;
  steel.bumpScale = 0.001;
  steel.roughness = 0.31;
  steel.roughnessMap = finish.maps.handling;
  steel.clearcoat = 0.16;
  steel.clearcoatRoughness = 0.22;
  black.bumpMap = rubberTexture;
  black.bumpScale = 0.002;
  black.roughness = 0.8;
  black.metalness = 0.05;
  coverMat.bumpMap = finish.maps.paint;
  coverMat.bumpScale = 0.002;
  coverMat.clearcoat = 0.79;
  coverMat.clearcoatRoughnessMap = finish.maps.handling;
  coverMat.roughnessMap = finish.maps.grain;
  coverMat.roughness = 0.43;
  coverMat.clearcoatRoughness = 0.2;
  coverMat.userData.finish = 'cover';
  steel.userData.finish = 'steel';
  aluminum.userData.finish = 'aluminum';

  steel.name = 'Brushed steel';
  aluminum.name = 'Machined aluminum';
  dark.name = 'Dark steel';
  black.name = 'Rubber / polymer finish';
  brass.name = 'Brass / bronze finish';
  blockMat.name = 'Cast iron';
  headMat.name = 'Cast aluminum';
  coverMat.name = 'Painted aluminum';
  // Section parallel to the near cylinder axes, retaining the inner half of
  // that bank rather than deleting the whole bank at the engine centerline.
  const coverPlane = new T.Plane(V(-Math.SQRT1_2, Math.SQRT1_2, 0), 0.124);
  const cutPlane = new T.Plane(V(-Math.SQRT1_2, Math.SQRT1_2, 0), -0.12),
    pickables: T.Object3D[] = [];
  const part = (name: string, description: string, cylinder?: number) => ({
    name,
    description,
    cylinder,
  });
  function mesh(
    geo: T.BufferGeometry,
    material: T.Material,
    parent: T.Object3D,
    position = V(),
    info?: Part,
  ) {
    const m = new T.Mesh(geo, material);
    geo.computeBoundingSphere();
    m.castShadow = (geo.boundingSphere?.radius || 0) > 0.18;
    m.receiveShadow = true;
    m.position.copy(position);
    parent.add(m);
    if (info) {
      m.userData.part = {
        ...info,
        material: material.name || 'Illustrative component finish',
      };
      pickables.push(m);
    }
    return m;
  }
  const box = (
    x: number,
    y: number,
    z: number,
    m: T.Material,
    p: T.Object3D,
    pos = V(),
    info?: Part,
  ) =>
    mesh(
      new RoundedBoxGeometry(x, y, z, Math.min(x, y, z) < 0.09 ? 1 : 2, Math.min(x, y, z) * 0.16),
      m,
      p,
      pos,
      info,
    );
  const cyl = (
    r: number,
    h: number,
    m: T.Material,
    p: T.Object3D,
    pos = V(),
    info?: Part,
    segments = r < 0.11 ? 20 : 40,
  ) => mesh(new T.CylinderGeometry(r, r, h, segments), m, p, pos, info);
  function axisCylinder(
    r: number,
    h: number,
    m: T.Material,
    p: T.Object3D,
    pos = V(),
    info?: Part,
  ) {
    const c = cyl(r, h, m, p, pos, info);
    c.rotation.x = Math.PI / 2;
    return c;
  }
  function ring(
    r: number,
    t: number,
    m: T.Material,
    p: T.Object3D,
    pos = V(),
    horizontal = false,
    info = part(
      'Machined retaining ring',
      'A precision ring locates or retains the adjacent component.',
    ),
  ) {
    const q = mesh(
      new T.TorusGeometry(r, t, r < 0.14 ? 6 : 8, r < 0.14 ? 24 : 48),
      m,
      p,
      pos,
      info,
    );
    if (horizontal) q.rotation.x = Math.PI / 2;
    return q;
  }
  const boltGrade = markingTexture('10.9');
  const stampFinish = new T.MeshStandardMaterial({
    map: boltGrade,
    alphaTest: 0.4,
    color: 0x263441,
  });
  const gradeDie = new T.PlaneGeometry(0.064, 0.02).rotateX(-Math.PI / 2);
  const screwThread = thread(0.042, 0.015, 7);
  function bolt(p: T.Object3D, pos: T.Vector3) {
    mesh(gradeDie, stampFinish, p, pos.clone().add(V(0, 0.0356, 0.04)));
    if (p === heads || p.parent === heads) {
      mesh(
        screwThread,
        steel,
        p,
        pos.clone().add(V(0, -0.146, 0)),
        part('Head bolt thread', 'The threaded shank clamps the cylinder head against the gasket.'),
      );
    }
    ring(
      0.085,
      0.01,
      aluminum,
      p,
      pos.clone().add(V(0, -0.044, 0)),
      true,
      part(
        'Machined bolt seat',
        'A recessed counterbore locates the washer on a machined mounting face.',
      ),
    );
    cyl(
      0.065,
      0.07,
      steel,
      p,
      pos,
      part('Hex-head fastener', 'Clamps the mating components together with bolt preload.'),
      6,
    );
    cyl(
      0.09,
      0.025,
      dark,
      p,
      pos.clone().add(V(0, -0.03, 0)),
      part('Bolt washer', 'Spreads the fastener load across the machined mounting surface.'),
    );
    cyl(
      0.027,
      0.002,
      black,
      p,
      pos.clone().add(V(0, 0.036, 0)),
      part('Recessed fastener drive', 'The socket accepts a tool for tightening the fastener.'),
      6,
    );
  }
  function link(m: T.Mesh, a: T.Vector3, b: T.Vector3) {
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    m.scale.y = a.distanceTo(b);
  }
  const block = new T.Group(),
    heads = new T.Group(),
    crank = new T.Group(),
    pistonGroup = new T.Group(),
    valveGroup = new T.Group();
  engine.add(block, heads, crank, pistonGroup, valveGroup);
  const crankInfo = part(
    'Cross-plane crankshaft',
    'Four shared crankpins, arranged in two perpendicular planes, convert piston motion into rotation. Each pin carries two rods side by side.',
  );
  for (let j = 0; j < 5; j++) {
    const z = 2.6 - j * 1.3;
    mesh(journalGeometry(0.19, 0.56), finish.journal, crank, V(0, 0, z), crankInfo).rotation.set(
      Math.PI / 2,
      0,
      j * 1.4,
      'ZXY',
    );
    const bearing = new T.Group();
    block.add(bearing);
    box(
      0.84,
      0.22,
      0.25,
      dark,
      bearing,
      V(0, -0.35, z),
      part('Main bearing cap', 'Five main bearings support the crankshaft on its rotation axis.'),
    );
    [-0.32, 0.32].forEach((x) => bolt(bearing, V(x, -0.2, z)));
  }
  PHASES.forEach((phase, j) => {
    const z = 1.95 - j * 1.3,
      x = R * Math.sin(phase * RAD),
      y = R * Math.cos(phase * RAD);
    mesh(journalGeometry(0.16, 0.74), finish.journal, crank, V(x, y, z), crankInfo).rotation.set(
      Math.PI / 2,
      0,
      -phase * RAD,
      'ZXY',
    );
    [-0.43, 0.43].forEach((dz) => {
      const web = box(0.34, 1, 0.16, dark, crank, V(), crankInfo);
      link(web, V(-x * 0.82, -y * 0.82, z + dz), V(x, y, z + dz));
      const weightShape = new T.Shape();
      weightShape.moveTo(-0.17, 0.12);
      weightShape.lineTo(0.17, 0.12);
      weightShape.absarc(0, 0, 0.6, -0.48, -Math.PI + 0.48, true);
      weightShape.closePath();
      const weight = mesh(
        new T.ExtrudeGeometry(weightShape, {
          depth: 0.15,
          bevelEnabled: true,
          bevelSize: 0.018,
          bevelThickness: 0.01,
          bevelSegments: 3,
          curveSegments: 32,
        }),
        finish.forging,
        crank,
        V(0, 0, z + dz - 0.075),
        part(
          'Forged crank counterweight',
          'Broad crescent-shaped masses oppose the crankpins. This illustrative profile fits within the crankcase; exact balance masses are not calculated.',
        ),
      );
      weight.rotation.z = -phase * RAD;
    });
  });
  axisCylinder(
    rootRadius(ringTeeth),
    0.16,
    dark,
    crank,
    V(0, 0, -3.03),
    part('Flywheel', 'Stores rotational energy between power strokes to smooth crankshaft speed.'),
  );
  ring(0.69, 0.035, steel, crank, V(0, 0, -3.13));
  const flywheelTooth = toothGeometry(ringTeeth, 0.168);
  for (let k = 0; k < ringTeeth; k++) {
    const a = (k * Math.PI * 2) / ringTeeth,
      tooth = mesh(
        flywheelTooth,
        steel,
        crank,
        V(0, 0, -3.03),
        part(
          'Flywheel ring-gear tooth',
          'The starter motor engages this gear to turn the engine during starting.',
        ),
      );
    tooth.rotation.z = -a;
  }
  const damper = new T.Group();
  crank.add(damper);
  axisCylinder(
    0.45,
    0.25,
    black,
    damper,
    V(0, 0, 3.1),
    part(
      'Crank pulley',
      'Rotates with the crankshaft; the adjacent timing sprocket drives the camshaft at half speed.',
    ),
  );
  [2.99, 3.1, 3.21].forEach((z) => ring(0.45, 0.024, steel, damper, V(0, 0, z)));
  axisCylinder(0.171, 0.274, steel, crank, V(0, 0, 2.658), crankInfo);
  axisCylinder(0.093, 0.367, steel, crank, V(0, 0, 2.964), crankInfo);
  cyl(0.068, 0.054, dark, crank, V(0, 0, 3.156), crankInfo, 6).rotation.x = Math.PI / 2;
  axisCylinder(0.031, 0.006, black, crank, V(0, 0, 3.186), crankInfo);
  box(
    0.028,
    0.022,
    0.163,
    steel,
    crank,
    V(0, 0.091, 3.06),
    part('Crankshaft key', 'The key locates the drive hub on the crankshaft snout.'),
  );
  axisCylinder(0.17, 0.6, steel, crank, V(0, 0, -2.85), crankInfo);
  const banks: {
    sign: number;
    block: T.Group;
    head: T.Group;
    valve: T.Group;
    covers: T.Object3D[];
  }[] = [];
  const pistons: {
    id: number;
    piston: T.Group;
    rod: T.Mesh;
    big: T.Group;
    small: T.Mesh;
    glow: T.Mesh;
    material: T.MeshStandardMaterial;
  }[] = [];
  const valves: {
    id: number;
    type: 'intake' | 'exhaust';
    moving: T.Group;
    spring: T.Mesh;
    rocker: T.Group;
    pushrod: T.Mesh;
    follower: T.Mesh;
    bank: T.Group;
    x: number;
    z: number;
  }[] = [];
  function slabWithBores(
    parent: T.Group,
    material: T.Material,
    top: number,
    height: number,
    sign: number,
  ) {
    const shape = new T.Shape();
    shape.moveTo(-0.52, -2.7);
    shape.lineTo(0.52, -2.7);
    if (top < 2.6 && height > 0.1) {
      // Scalloped water-jacket casting, fuller around bores and relieved between them.
      for (let j = 0; j < 4; j++)
        shape.bezierCurveTo(
          0.83,
          -2.7 + j * 1.35 + 0.25,
          0.83,
          -2.7 + j * 1.35 + 1.1,
          0.52,
          -2.7 + (j + 1) * 1.35,
        );
      shape.lineTo(-0.52, 2.7);
      for (let j = 0; j < 4; j++)
        shape.bezierCurveTo(
          -0.83,
          2.7 - j * 1.35 - 0.25,
          -0.83,
          2.7 - j * 1.35 - 1.1,
          -0.52,
          2.7 - (j + 1) * 1.35,
        );
    } else {
      shape.lineTo(0.68, -2.54);
      shape.lineTo(0.68, 2.54);
      shape.lineTo(0.52, 2.7);
      shape.lineTo(-0.52, 2.7);
      shape.lineTo(-0.68, 2.54);
      shape.lineTo(-0.68, -2.54);
    }
    shape.closePath();
    for (let j = 0; j < 4; j++) {
      for (const x of top > 2.6 ? [-0.21, 0.21] : [0]) {
        const hole = new T.Path();
        hole.absarc(
          0,
          1.95 - j * 1.3 + sign * 0.14 + x,
          top > 2.6 ? 0.19 : 0.507,
          0,
          Math.PI * 2,
          true,
        );
        shape.holes.push(hole);
      }
    }
    // Leave actual water spaces through the web between adjacent cylinders.
    // The same void is cut through block, gasket and head so the stencil
    // section shows the wall thickness, even with two inspection windows.
    for (let j = 0; j < 3; j++) {
      const center = 1.3 - j * 1.3 + sign * 0.14;
      const port = new T.Path();
      port.absellipse(0, center, 0.325, top > 2.6 ? 0.111 : 0.091, 0, Math.PI * 2, true, 0);
      shape.holes.push(port);
      for (const side of [-1, 1]) {
        const drain = new T.Path();
        drain.absarc(side * 0.428, center, 0.038, 0, Math.PI * 2, true);
        shape.holes.push(drain);
      }
    }
    const slab = mesh(
      new T.ExtrudeGeometry(shape, {
        depth: height,
        bevelEnabled: true,
        bevelSize: 0.013,
        bevelThickness: 0.009,
        bevelSegments: 3,
        curveSegments: 40,
        steps: 1,
      }),
      material,
      parent,
      V(0, top, 0),
      part(
        top > 2.6 ? 'Cylinder head' : 'Cylinder block',
        'Two banks of four bores meet at 90°. The cutaway removes the near half of the casting to expose the mechanism.',
      ),
    );
    slab.rotation.x = Math.PI / 2;
  }
  const cylinderLabels: T.Sprite[] = [];
  [-1, 1].forEach((sign) => {
    const bank = new T.Group(),
      head = new T.Group(),
      valve = new T.Group();
    bank.rotation.z = head.rotation.z = valve.rotation.z = (-sign * Math.PI) / 4;
    block.add(bank);
    heads.add(head);
    valveGroup.add(valve);
    slabWithBores(bank, blockMat, 2.48, 1.27, sign);
    slabWithBores(head, headMat, 2.79, 0.29, sign);
    // Cast roofs separate the water spaces from the oiled rocker floor.
    for (let j = 0; j < 3; j++) {
      const z = 1.3 - j * 1.3 + sign * 0.14;
      const boss = cyl(
        0.136,
        0.062,
        headMat,
        head,
        V(0, 2.781, z),
        part(
          'Water-jacket roof',
          'The cylinder head casting separates the oil return holes from the coolant jacket.',
        ),
        32,
      );
      boss.scale.x = 2.63;
      for (const side of [-1, 1])
        ring(
          0.049,
          0.007,
          dark,
          head,
          V(side * 0.428, 2.801, z),
          true,
          part(
            'Oil drain passage',
            'Oil returns from the rocker area to the crankcase through this drilling.',
          ),
        );
    }
    for (const side of [-1, 1]) {
      for (const y of [1.3, 2.32])
        box(
          0.07,
          0.08,
          5.25,
          blockMat,
          bank,
          V(side * 0.69, y, 0),
          part('Block reinforcement rib', 'Adds stiffness to the cylinder-bank casting.'),
        );
      for (let j = 0; j < 4; j++) {
        const z = 1.95 - j * 1.3 + sign * 0.14;
        const plug = cyl(
          0.16,
          0.035,
          brass,
          bank,
          V(side * 0.716, 1.73, z),
          part('Core plug', 'Seals an opening used during the casting of the cylinder block.'),
        );
        plug.rotation.z = Math.PI / 2;
        ring(0.14, 0.016, dark, bank, V(side * 0.735, 1.73, z)).rotation.y = Math.PI / 2;
        box(
          0.09,
          1.05,
          0.07,
          blockMat,
          bank,
          V(side * 0.69, 1.82, z - 0.53),
          part('Block reinforcement rib', 'Adds stiffness between adjacent cylinders.'),
        );
        box(
          0.07,
          0.15,
          0.37,
          dark,
          head,
          V(side * 0.7, 2.61, z),
          part('Head port', 'Schematic intake or exhaust passage through the cylinder head.'),
        );
      }
    }
    const covers: T.Object3D[] = [];
    covers.push(
      mesh(
        new RoundedBoxGeometry(1.48, 0.22, 5.18, 5, 0.085),
        coverMat,
        head,
        V(-sign * 0.16, 3.58, 0),
        part(
          'Valve cover',
          'Protects the rocker arms and valve springs. The longitudinal section opens the near cover while retaining its inner wall and the complete far-bank cover.',
        ),
      ),
    );
    for (const x of [-0.48, -0.335, 0.335, 0.48])
      covers.push(
        box(
          0.04,
          0.04,
          4.72,
          aluminum,
          head,
          V(x - sign * 0.16, 3.71, 0),
          part(
            'Valve-cover fin',
            'Raised aluminum ribs stiffen the cover and increase its surface area.',
          ),
        ),
      );
    for (let j = 0; j < 5; j++)
      [-0.57, 0.57].forEach((x) => bolt(head, V(x, 2.75, 2.5 - j * 1.25)));
    banks.push({ sign, block: bank, head, valve, covers });
    for (let j = 0; j < 4; j++) {
      const id = j * 2 + (sign === 1 ? 1 : 2),
        s = cylinderState(id, 0),
        z = s.z;
      mesh(
        new T.CylinderGeometry(0.49, 0.49, 1.25, 96, 1, true),
        finish.liner,
        bank,
        V(0, 1.86, z),
        part(
          `Cylinder ${id} liner`,
          'The piston slides along this bore. The bank angle is fixed at 45° from vertical.',
          id,
        ),
      );
      const sleeve = new T.Shape();
      sleeve.absarc(0, 0, 0.503, 0, 2 * Math.PI, false);
      const voidPath = new T.Path();
      voidPath.absarc(0, 0, 0.4905, 0, 2 * Math.PI, true);
      sleeve.holes.push(voidPath);
      const shell = mesh(
        new T.ExtrudeGeometry(sleeve, { depth: 1.25, curveSegments: 42, bevelEnabled: false }),
        dark,
        bank,
        V(0, 2.485, z),
        part(
          'Liner wall',
          'A replaceable steel sleeve separates the honed surface from the block casting.',
          id,
        ),
      );
      shell.rotation.x = Math.PI / 2;
      const piston = new T.Group();
      pistonGroup.add(piston);
      piston.rotation.z = -s.beta;
      const pm = aluminum.clone();
      delete pm.userData.finish;
      pm.vertexColors = true;
      pm.bumpMap = pm.map = finish.maps.turn;
      pm.bumpScale = 0.00094;
      pm.roughness = 0.24;
      pm.clearcoat = 0.52;
      pm.clearcoatRoughness = 0.12;
      const pg = pistonGeometry(),
        pc = pg.attributes.position,
        tint = new Float32Array(pc.count * 3);
      for (let i = 0; i < pc.count; i++) {
        const r = Math.hypot(pc.getX(i), pc.getZ(i));
        pg.attributes.uv.setY(i, pc.getY(i) > 0.19 ? r / 0.458 : (pc.getY(i) + 0.42) * 0.8);
        const carbon = pc.getY(i) > 0.19 ? 0.08 + 0.18 * Math.pow(r / 0.458, 3) : 0;
        tint.set([1 - carbon, 1 - carbon * 1.1, 1 - carbon * 1.25], i * 3);
      }
      pg.setAttribute('color', new T.BufferAttribute(tint, 3));
      mesh(
        pg,
        pm,
        piston,
        V(),
        part(
          `Piston ${id}`,
          'Combustion pushes the piston down. Its wrist pin transfers force through a fixed-length connecting rod.',
          id,
        ),
      );
      for (const z of [-0.28, 0.28])
        axisCylinder(
          0.145,
          0.18,
          aluminum,
          piston,
          V(0, 0, z),
          part(
            `Wrist-pin boss ${id}`,
            'Reinforced internal bosses carry the wrist-pin load into the piston crown.',
            id,
          ),
        );
      [-0.05, 0.08, 0.15].forEach((y) => ring(0.458, 0.012, dark, piston, V(0, y, 0), true));
      axisCylinder(
        0.092,
        0.87,
        steel,
        piston,
        V(),
        part(
          `Wrist pin ${id}`,
          'A pivot through the piston allows the rod to swing as the crankpin rotates.',
          id,
        ),
      );
      const rod = box(
        0.105,
        1,
        0.13,
        aluminum,
        pistonGroup,
        V(),
        part(
          `Connecting rod ${id}`,
          'A rigid 162 mm rod joins the wrist pin to the crankpin. Its angle is solved from the slider–crank geometry.',
          id,
        ),
      );
      const forged = new T.Shape();
      forged.moveTo(-0.09, -0.5);
      forged.lineTo(0.09, -0.5);
      forged.lineTo(0.055, -0.28);
      forged.lineTo(0.04, 0.28);
      forged.lineTo(0.07, 0.5);
      forged.lineTo(-0.07, 0.5);
      forged.lineTo(-0.04, 0.28);
      forged.lineTo(-0.055, -0.28);
      forged.closePath();
      rod.geometry.dispose();
      rod.geometry = new T.ExtrudeGeometry(forged, {
        depth: 0.1,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 2,
        steps: 1,
      });
      rod.geometry.translate(0, 0, -0.05);
      rod.material = steel;
      const big = new T.Group();
      pistonGroup.add(big);
      ring(
        0.18,
        0.045,
        aluminum,
        big,
        V(),
        false,
        part(
          `Connecting-rod big end · ${id}`,
          'Encloses the bearing around the shared crankpin.',
          id,
        ),
      );
      [-0.16, 0.16].forEach((x) => box(0.055, 0.08, 0.2, steel, big, V(x, 0, 0)));
      const small = axisCylinder(0.1, 0.18, steel, pistonGroup, V());
      const glow = mesh(
        new T.CylinderGeometry(0.445, 0.445, 1, 32),
        new T.MeshBasicMaterial({
          color: COLORS[0],
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
        }),
        pistonGroup,
      );
      glow.rotation.z = -s.beta;
      pistons.push({ id, piston, rod, big, small, glow, material: pm });
      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 128;
      labelCanvas.height = 128;
      const ctx = labelCanvas.getContext('2d')!;
      ctx.fillStyle = '#112025';
      ctx.beginPath();
      ctx.arc(64, 64, 43, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#829699';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#eef2ed';
      ctx.font = '500 52px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(id), 64, 67);
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: new T.CanvasTexture(labelCanvas),
          depthTest: false,
          transparent: true,
        }),
      );
      sprite.position.set(sign * 2.05, 2.45, z);
      sprite.scale.set(0.36, 0.36, 0.36);
      engine.add(sprite);
      cylinderLabels.push(sprite);
      sprite.userData.part = part(
        `Cylinder ${id}`,
        'Select a cylinder to follow its four-stroke cycle.',
        id,
      );
      pickables.push(sprite);
      (['intake', 'exhaust'] as const).forEach((type, k) => {
        const x = 0,
          valveZ = z + (k === 0 ? -0.21 : 0.21),
          moving = new T.Group();
        valve.add(moving);
        moving.position.set(x, 0, valveZ);
        const vi = part(
          `${type === 'intake' ? 'Intake' : 'Exhaust'} valve · ${id}`,
          type === 'intake'
            ? 'Admits fresh charge. Street timing spans 348° to 584° from compression TDC. Teaching timing spans 360° to 540°.'
            : 'Releases spent gas. Street timing spans 136° to 372° from compression TDC. Teaching timing spans 180° to 360°.',
          id,
        );
        mesh(
          new T.LatheGeometry(
            [
              [0, 2.483],
              [0.151, 2.483],
              [0.17, 2.491],
              [0.17, 2.504],
              [0.149, 2.522],
              [0.083, 2.535],
              [0.05, 2.55],
              [0.031, 2.603],
              [0, 2.604],
            ].map(([x, y]) => new T.Vector2(x, y)),
            32,
          ),
          steel,
          moving,
          V(),
          vi,
        );
        cyl(0.032, 0.69, steel, moving, V(0, 2.88, 0), vi);
        cyl(0.105, 0.045, brass, moving, V(0, 3.2, 0), vi);
        const pts = [];
        for (let t = 0; t <= 160; t++) {
          const a = (t / 160) * Math.PI * 14;
          pts.push(V(0.084 * Math.cos(a), t / 160, 0.084 * Math.sin(a)));
        }
        const spring = mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, 0.014, 5, false),
          dark,
          valve,
          V(x, 2.82, valveZ),
          part(
            `Valve spring ${id}`,
            'The spring closes the valve and keeps the follower in contact with the cam.',
            id,
          ),
        );
        spring.scale.y = 0.36;
        const rocker = new T.Group();
        rocker.position.set(-sign * 0.36, 3.23, valveZ);
        valve.add(rocker);
        const pushrod = cyl(
          0.023,
          1,
          steel,
          valve,
          V(),
          part(
            `Pushrod ${id}`,
            'Transfers cam lift from the central camshaft to the rocker arm.',
            id,
          ),
        );
        const follower = cyl(
          0.05,
          0.14,
          dark,
          valve,
          V(),
          part(
            'Cam follower',
            'A radial follower transfers the cam profile to the fixed-length pushrod.',
            id,
          ),
        );
        cyl(
          0.055,
          0.36,
          steel,
          valve,
          V(-sign * 0.36, 3.04, valveZ),
          part(`Rocker stud · ${id}`, 'Supports the rocker fulcrum above the cylinder head.', id),
        );
        for (const movingPart of [follower, spring, pushrod]) movingPart.userData.dynamic = true;
        valves.push({
          id,
          type,
          moving,
          spring,
          rocker,
          pushrod,
          follower,
          bank: valve,
          x,
          z: valveZ,
        });
      });
    }
  });
  const cam = new T.Group();
  cam.position.y = CAM_Y;
  valveGroup.add(cam);
  const camInfo = part(
    'Camshaft',
    'Rotates once for every two crankshaft revolutions. Sixteen phased lobes actuate the intake and exhaust valves.',
  );
  axisCylinder(0.105, 5.6, steel, cam, V(), camInfo);
  const camProfiles = [new T.Group(), new T.Group()];
  cam.add(...camProfiles);
  camProfiles.forEach((lobes, mode) =>
    valves.forEach(({ id, type, z }) => {
      const profile = new T.Shape();
      for (let i = 0; i <= 256; i++) {
        const phi = (i / 256) * Math.PI * 2,
          r = camRadius(id, phi, type, mode === 0);
        if (i === 0) profile.moveTo(r * Math.sin(phi), r * Math.cos(phi));
        else profile.lineTo(r * Math.sin(phi), r * Math.cos(phi));
      }
      profile.closePath();
      mesh(
        new T.ExtrudeGeometry(profile, { depth: 0.1, bevelEnabled: false }),
        dark,
        lobes,
        V(0, 0, z - 0.05),
        camInfo,
      );
    }),
  );
  function sprocket(radius: number, teeth: number, parent: T.Group, y: number) {
    const g = new T.Group();
    g.position.set(0, y, 2.88);
    parent.add(g);
    axisCylinder(
      radius - 0.035,
      0.11,
      aluminum,
      g,
      V(),
      part(
        'Timing sprocket',
        'The cam sprocket has twice as many teeth as the crank sprocket, producing a 2:1 reduction.',
      ),
    );
    ring(radius - 0.07, 0.025, steel, g);
    for (let i = 0; i < teeth; i++) {
      const a = (i * Math.PI * 2) / teeth,
        t = box(
          0.045,
          0.07,
          0.12,
          steel,
          g,
          V(radius * Math.sin(a), radius * Math.cos(a), 0),
          part(
            'Timing sprocket tooth',
            'Engages the timing chain to keep the camshaft synchronized with the crankshaft.',
          ),
        );
      t.rotation.z = -a;
    }
    return g;
  }
  const pitchRadius = timingPath(CAM_Y).r;
  const lower = sprocket(pitchRadius, 20, valveGroup, 0),
    upper = sprocket(pitchRadius * 2, 40, valveGroup, CAM_Y);
  const chain = createTimingChain(valveGroup, CAM_Y, steel, brass, (m, info) => {
    m.userData.part = { ...info, material: 'Hardened steel & bronze' };
    pickables.push(m);
  });
  const pan = box(
    1.5,
    0.42,
    5.7,
    black,
    block,
    V(0, -0.85, 0),
    part(
      'Oil pan',
      'Collects lubricating oil beneath the rotating assembly. The pickup supplies the gear pump.',
    ),
  );
  const platform = mesh(
    new T.CylinderGeometry(4.4, 4.5, 0.08, 96),
    new T.MeshPhysicalMaterial({
      color: 0x101b21,
      metalness: 0.65,
      roughness: 0.4,
      clearcoat: 0.3,
      clearcoatRoughness: 0.45,
    }),
    scene,
    V(0, -1.19, 0),
  );
  const platformRim = ring(4.3, 0.009, mat(0x557070, 0.5, 0.5), scene, V(0, -1.14, 0), true);
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = contactCanvas.height = 128;
  const context = contactCanvas.getContext('2d')!,
    gradient = context.createRadialGradient(64, 64, 8, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,.45)');
  gradient.addColorStop(0.55, 'rgba(0,0,0,.2)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const contactTexture = new T.CanvasTexture(contactCanvas);
  const contact = mesh(
    new T.PlaneGeometry(6.4, 6.4),
    new T.MeshBasicMaterial({
      map: contactTexture,
      transparent: true,
      depthWrite: false,
    }),
    scene,
    V(0, -1.144, 0),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.castShadow = false;
  const castingMaterials: T.MeshStandardMaterial[] = [];
  // Decorative geometry stays in its owning assembly; kinematics are unchanged.
  const ceramic = mat(0xf2ede1, 0.05, 0.24),
    copper = mat(0xa47753, 0.85, 0.3);
  function tube(
    points: T.Vector3[],
    radius: number,
    material: T.Material,
    parent: T.Object3D,
    info: Part,
  ) {
    const geometry = new T.TubeGeometry(new T.CatmullRomCurve3(points), 40, radius, 20, false);
    if (info.name.startsWith('Exhaust header')) {
      const uv = geometry.attributes.uv;
      const seed = info.cylinder! * 2.39;
      for (let i = 0; i < uv.count; i++) {
        const t = uv.getX(i);
        uv.setX(
          i,
          t +
            Math.sin(Math.PI * t) *
              (0.112 * Math.sin(seed) +
                0.035 * Math.sin(8 * t + seed) +
                0.014 * Math.cos(uv.getY(i) * Math.PI * 2)),
        );
      }
      const header = mesh(geometry, finish.header, parent, V(), info);
      headerList.push({
        id: info.cylinder!,
        mesh: header,
        path: geometry.parameters.path as T.CatmullRomCurve3,
      });
      return header;
    }
    return mesh(geometry, material, parent, V(), info);
  }
  const markingTextures: T.Texture[] = [boltGrade];
  const plugs = new Map<number, T.Vector3>();
  const headerList: { id: number; mesh: T.Mesh; path: T.CatmullRomCurve3 }[] = [];
  const contextParts = {
    T,
    banks,
    block,
    crank,
    damper,
    pan,
    lower,
    upper,
    steel,
    aluminum,
    dark,
    black,
    blockMat,
    headMat,
    coverMat,
    copper,
    mesh,
    box,
    cyl,
    axisCylinder,
    ring,
    bolt,
    tube,
    part,
    markingTexture,
    markingTextures,
  };
  banks.forEach(({ sign, head, block: bank, covers }) => {
    const stamp = markingTexture(`V8  •  ${sign === 1 ? 'LH' : 'RH'}  0555`);
    markingTextures.push(stamp);
    const stampMat = new T.MeshStandardMaterial({
      map: stamp,
      transparent: true,
      depthWrite: false,
      metalness: 0.45,
      roughness: 0.7,
      clippingPlanes: [cutPlane],
    });
    const badge = mesh(
      new T.PlaneGeometry(1.15, 0.29),
      stampMat,
      head,
      V(sign * 0.687, 2.59, 0),
      part(
        'Casting identification',
        'Illustrative bank and casting identifier, stamped into the machined side face.',
      ),
    );
    badge.rotation.y = (sign * Math.PI) / 2;
    for (const side of [-1, 1]) {
      box(
        0.009,
        0.012,
        4.95,
        dark,
        bank,
        V(side * 0.679, 1.94, 0),
        part('Casting parting seam', 'A subtle seam marks where the casting mold halves meet.'),
      );
      box(
        0.012,
        0.009,
        4.98,
        copper,
        head,
        V(side * 0.68, 2.49, 0),
        part('Head gasket edge', 'The exposed edge of the multilayer sealing gasket.'),
      );
    }
    slabWithBores(head, copper, 2.49, 0.022, sign);
    const gasket = head.children[head.children.length - 1];
    gasket.userData.part = part(
      'Multi-layer head gasket',
      'Seals the joint between block and cylinder head, separating combustion pressure from coolant and oil passages.',
    );
    for (let j = 0; j < 4; j++) {
      const id = j * 2 + (sign === 1 ? 1 : 2),
        z = cylinderState(id, 0).z;
      const hi = part(
        `Exhaust header · cylinder ${id}`,
        'Carries hot exhaust gas away from the cylinder head through a curved primary pipe into the common collector. Routing is illustrative, not tuned for a particular engine.',
        id,
      );
      tube(
        [
          V(sign * 0.7, 2.61, z),
          V(sign * 1.1, 2.66, z),
          V(sign * 1.63, 2.25, z - 0.1),
          V(sign * 1.77, 1.54, z - 0.3),
          V(sign * 1.53, 1.1, z - 0.42),
        ],
        0.17,
        steel,
        head,
        hi,
      );
      const flange = box(
        0.055,
        0.34,
        0.46,
        dark,
        head,
        V(sign * 0.745, 2.61, z),
        part(
          `Exhaust flange · ${id}`,
          'Bolted flange seals the header pipe against the exhaust port.',
          id,
        ),
      );
      flange.userData.part = hi;
      const heatRing = ring(
        0.124,
        0.012,
        mat(0x897362, 0.83, 0.43),
        head,
        V(sign * 0.779, 2.61, z),
        false,
        part(
          'Exhaust-port heat tint',
          'Subtle discoloration near the hot exhaust flange; an illustrative wear finish.',
          id,
        ),
      );
      heatRing.rotation.y = Math.PI / 2;
      plugs.set(id, addPlug(contextParts, head, sign, z, id, ceramic));
      for (const dz of [-0.48, 0.48]) {
        const boss = cyl(
          0.095,
          0.12,
          headMat,
          head,
          V(sign * 0.56, 2.76, z + dz),
          part('Head bolt boss', 'Reinforced casting around a cylinder-head fastener.'),
        );
        bolt(head, boss.position.clone().add(V(0, 0.09, 0)));
      }
      ring(
        0.487,
        0.009,
        steel,
        bank,
        V(0, 2.46, z),
        true,
        part(`Bore deck edge · ${id}`, 'Machined edge of the cylinder bore at the block deck.', id),
      );
    }
    for (const z of [-2.25, 2.25])
      for (const side of [-1, 1]) {
        const x = side * 0.586 - sign * 0.16;
        const boss = part(
          'Valve-cover bolt pocket',
          'The machined counterbore and washer spread the clamping load on the painted cover.',
        );
        covers.push(cyl(0.099, 0.034, coverMat, head, V(x, 3.699, z), boss, 26));
        covers.push(ring(0.081, 0.012, aluminum, head, V(x, 3.713, z), true, boss));
        covers.push(cyl(0.072, 0.005, dark, head, V(x, 3.717, z), boss, 24));
        covers.push(cyl(0.023, 0.006, black, head, V(x, 3.772, z), boss, 6));
        const screw = cyl(
          0.055,
          0.06,
          steel,
          head,
          V(x, 3.74, z),
          part('Valve-cover screw', 'Secures the protective cover over the rocker mechanism.'),
          6,
        );
        covers.push(screw);
      }
    const cap = cyl(
      0.18,
      0.11,
      black,
      head,
      V(-sign * 0.16, 3.76, -1.83),
      part('Oil filler cap', 'Removable access for adding engine oil.'),
    );
    covers.push(cap);
    const capInfo = part(
      'Oil filler cap',
      'A knurled grip and threaded neck give access for adding oil.',
    );
    covers.push(
      ring(0.189, 0.014, steel, head, cap.position.clone().add(V(0, -0.035, 0)), true, capInfo),
    );
    covers.push(
      mesh(thread(0.12, 0.029, 5), dark, head, cap.position.clone().add(V(0, -0.196, 0)), capInfo),
    );
    covers.push(cyl(0.116, 0.158, black, head, cap.position.clone().add(V(0, -0.124, 0)), capInfo));
    for (let n = 0; n < 24; n++) {
      const a = (n * Math.PI) / 12;
      const grip = mesh(
        new T.BoxGeometry(0.021, 0.083, 0.021),
        black,
        head,
        cap.position.clone().add(V(0.18 * Math.sin(a), 0, 0.18 * Math.cos(a))),
        capInfo,
      );
      grip.rotation.y = a;
      covers.push(grip);
    }
    const capStamp = markingTexture('OIL');
    markingTextures.push(capStamp);
    const symbol = mesh(
      new T.PlaneGeometry(0.28, 0.145),
      new T.MeshStandardMaterial({ map: capStamp, alphaTest: 0.45, roughness: 0.57 }),
      head,
      cap.position.clone().add(V(0, 0.057, 0)),
      capInfo,
    );
    symbol.rotation.x = -Math.PI / 2;
    symbol.rotation.z = (sign * Math.PI) / 2;
    covers.push(symbol);
  });
  pistons.forEach(({ id, piston, rod, big }) => {
    const ri = part(
      `Connecting rod ${id}`,
      'The I-section beam carries alternating tension and compression between the piston and crankshaft.',
      id,
    );
    for (const z of [-0.065, 0.065]) box(0.14, 0.75, 0.025, steel, rod, V(0, 0, z), ri);
    ring(
      0.162,
      0.014,
      copper,
      big,
      V(0, 0, 0.048),
      false,
      part(
        `Rod bearing shell · ${id}`,
        'A replaceable bearing surface supports the rod big end on the crankpin with an oil film.',
        id,
      ),
    );
    for (const x of [-0.18, 0.18]) bolt(big, V(x, -0.09, 0));
    [-0.05, 0.08, 0.15].forEach((y, n) =>
      ring(
        0.459,
        0.008,
        steel,
        piston,
        V(0, y, 0),
        true,
        part(
          `${n === 0 ? 'Oil control' : 'Compression'} ring · ${id}`,
          n === 0
            ? 'Controls the lubricating oil film on the cylinder wall.'
            : 'Seals combustion pressure between the piston and cylinder wall.',
          id,
        ),
      ),
    );
    for (const z of [-0.438, 0.438])
      ring(
        0.095,
        0.01,
        dark,
        piston,
        V(0, 0, z),
        false,
        part(`Wrist-pin circlip · ${id}`, 'Retains the wrist pin axially inside the piston.', id),
      );
  });
  valves.forEach(({ id, rocker, moving }) => {
    axisCylinder(
      0.072,
      0.15,
      steel,
      rocker,
      V(),
      part(
        `Rocker pivot · ${id}`,
        'The rocker rotates around this fulcrum as the pushrod rises.',
        id,
      ),
    );

    ring(
      0.077,
      0.011,
      steel,
      moving,
      V(0, 3.22, 0),
      true,
      part(`Spring retainer · ${id}`, 'Locks the valve spring to the valve stem.', id),
    );
  });
  for (let j = 0; j < 9; j++) {
    box(
      1.42,
      0.035,
      0.06,
      dark,
      pan,
      V(0, -0.225, -2.4 + j * 0.6),
      part(
        'Oil-pan stiffening rib',
        'Stiffens the sump wall and increases its external surface area.',
      ),
    );
    for (const x of [-0.73, 0.73]) bolt(pan, V(x, 0.22, -2.4 + j * 0.6));
  }
  cyl(
    0.095,
    0.09,
    brass,
    pan,
    V(0, -0.25, 2.3),
    part('Oil drain plug', 'Removed during servicing to drain oil from the sump.'),
    6,
  );
  for (const z of [-3.14, 3.315]) {
    const hub = z > 0 ? damper : crank;
    axisCylinder(
      0.16,
      0.07,
      steel,
      hub,
      V(0, 0, z),
      part(
        'Crankshaft hub',
        'Locates the rotating flywheel or pulley concentrically on the crankshaft.',
      ),
    );
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3;
      const screw = cyl(
        0.045,
        0.045,
        steel,
        hub,
        V(0.26 * Math.sin(a), 0.26 * Math.cos(a), z),
        part('Hub bolt', 'Secures the rotating flange to the crankshaft.'),
        6,
      );
      screw.rotation.x = Math.PI / 2;
    }
  }
  const intakeAssembly = new T.Group();
  heads.add(intakeAssembly);
  const sportManifold = new T.Group();
  intakeAssembly.add(sportManifold);
  const plenumInfo = part(
    'Intake plenum',
    'A common air chamber distributes the incoming charge to eight intake runners. Internal flow is shown schematically.',
  );
  const plenumShape = new T.Shape();
  plenumShape.moveTo(-0.48, 3.08);
  plenumShape.lineTo(0.48, 3.08);
  plenumShape.lineTo(0.48, 3.46);
  plenumShape.lineTo(0.34, 3.6);
  plenumShape.lineTo(-0.34, 3.6);
  plenumShape.lineTo(-0.48, 3.46);
  plenumShape.closePath();
  const plenumBore = new T.Path();
  plenumBore.moveTo(-0.38, 3.18);
  plenumBore.lineTo(-0.38, 3.42);
  plenumBore.lineTo(-0.3, 3.5);
  plenumBore.lineTo(0.3, 3.5);
  plenumBore.lineTo(0.38, 3.42);
  plenumBore.lineTo(0.38, 3.18);
  plenumBore.closePath();
  plenumShape.holes.push(plenumBore);
  const plenum = mesh(
    new T.ExtrudeGeometry(plenumShape, {
      depth: 4.6,
      bevelEnabled: true,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      bevelSegments: 4,
    }),
    aluminum,
    intakeAssembly,
    V(0, 0, -2.3),
    plenumInfo,
  );
  plenum.geometry.dispose();
  const shellProfile = [
    [-2.3, 0.25],
    [-2.15, 0.35],
    [-1.8, 0.47],
    [-1.2, 0.53],
    [0, 0.56],
    [1.2, 0.53],
    [1.8, 0.47],
    [2.15, 0.35],
    [2.3, 0.25],
  ];
  plenum.geometry = new T.LatheGeometry(
    [
      ...shellProfile.map(([z, r]) => new T.Vector2(r, z)),
      ...shellProfile
        .slice()
        .reverse()
        .map(([z, r]) => new T.Vector2(r - 0.065, z)),
    ],
    64,
  );
  plenum.geometry.rotateX(Math.PI / 2);
  plenum.geometry.scale(1, 0.7, 1);
  plenum.position.set(0, 3.2, 0);
  const throttleInfo = part(
    'Throttle body',
    'The throttle meters air entering the intake plenum. The plate follows the accelerator position.',
  );
  const throttle = mesh(
    new T.CylinderGeometry(0.25, 0.25, 0.38, 40, 1, true),
    steel,
    intakeAssembly,
    V(0, 3.2, 2.47),
    throttleInfo,
  );
  throttle.rotation.x = Math.PI / 2;
  const plate = axisCylinder(0.235, 0.02, brass, intakeAssembly, V(0, 3.2, 2.49), throttleInfo);
  plate.rotation.y = 0;
  for (const z of [-1.7, -0.85, 0, 0.85, 1.7]) {
    const rib = ring(
      0.56 - Math.abs(z) * 0.04,
      0.018,
      steel,
      intakeAssembly,
      V(0, 3.2, z),
      false,
      part('Intake plenum reinforcement', 'Raised ribs stiffen the rounded hollow plenum.'),
    );
    rib.scale.y = 0.7;
  }
  for (const child of [...intakeAssembly.children])
    if (child !== sportManifold) sportManifold.add(child);
  const induction = createInduction(contextParts, intakeAssembly, sportManifold, plate);
  const coolantMat = mat(0x238da8, 0.45, 0.25);
  coolantMat.emissive.set(0x084753);
  coolantMat.emissiveIntensity = 0.2;
  banks.forEach(({ sign, head, block: bank }) => {
    for (let j = 0; j < 4; j++) {
      const id = j * 2 + (sign === 1 ? 1 : 2),
        z = cylinderState(id, 0).z;
      // End points are expressed in the head frame, then follow that assembly.
      const inlet = V((-sign * 3.2) / Math.sqrt(2), 3.2 / Math.sqrt(2), z);
      tube(
        [
          V(-sign * 0.72, 2.61, z),
          V(-sign * 1.05, 2.83, z + 0.1),
          inlet.clone().add(V(sign * 0.25, 0.05, 0.1)),
          inlet,
        ],
        0.155,
        aluminum,
        head,
        part(
          `Intake runner · cylinder ${id}`,
          'Connects the common plenum to this cylinder’s intake port.',
          id,
        ),
      );
      const terminalAngle = ((id - 1) * Math.PI) / 4;
      const terminal = V(
        Math.sin(terminalAngle) * 0.18,
        3.28,
        -2.95 + Math.cos(terminalAngle) * 0.18,
      ).applyAxisAngle(V(0, 0, 1), (sign * Math.PI) / 4);
      // The harness turns aft in a comb along the outer rail. It never
      // runs across the raised badge on the roof of the valve cover.
      const railY = 3.19 + j * 0.071;
      const combZ = Math.min(z + 0.18, 2.36);
      tube(
        [
          plugs.get(id)!,
          V(sign * 1.03, 3.13, z + 0.49),
          V(sign * 0.84, railY, combZ),
          V(sign * 0.828, railY, combZ - 0.22),
          V(sign * 0.828, railY, -2.52),
          V(sign * 0.51, 3.5, -2.87),
          V(-sign * 0.78, 3.34, -3.08 + j * 0.065),
          terminal,
        ],
        0.027,
        black,
        head,
        part(
          `Ignition lead · cylinder ${id}`,
          'Carries high voltage from the distributor to the spark plug. Routing is illustrative.',
          id,
        ),
      );
      const comb = part(
        'Ignition lead separator',
        'An insulating comb holds the leads apart and clear of the exhaust.',
      );
      const combBlock = box(
        0.149,
        0.104 + j * 0.071,
        0.063,
        dark,
        head,
        V(sign * 0.82, 3.19 + j * 0.0355, z - 0.16),
        comb,
      );
      for (let k = 0; k <= j; k++)
        ring(0.032, 0.008, aluminum, combBlock, V(0, (k - j * 0.5) * 0.071, 0.037), false, comb);
      for (const side of [-1, 1]) {
        tube(
          [V(side * 0.56, 1.32, z - 0.36), V(side * 0.6, 1.8, z), V(side * 0.56, 2.34, z + 0.36)],
          0.035,
          coolantMat,
          bank,
          part(
            `Coolant jacket passage · ${id}`,
            'Blue cutaway channels indicate coolant passages beside the cylinder wall. The jacket is simplified; coolant flow and temperature are not simulated.',
            id,
          ),
        );
        const boss = cyl(
          0.18,
          0.1,
          blockMat,
          bank,
          V(side * 0.73, 1.33, z - 0.51),
          part('Cast mounting boss', 'A reinforced mounting feature cast into the block.'),
        );
        boss.rotation.z = Math.PI / 2;
      }
    }
    for (const side of [-1, 1]) {
      tube(
        [V(side * 0.59, 2.35, -2.5), V(side * 0.59, 2.35, 0), V(side * 0.59, 2.35, 2.5)],
        0.035,
        coolantMat,
        bank,
        part(
          'Coolant gallery',
          'Connects the illustrated cylinder cooling passages along the bank.',
        ),
      );
      const contour = new T.Shape();
      contour.moveTo(-2.63, 1.22);
      contour.lineTo(-2.4, 0.83);
      contour.lineTo(2.4, 0.83);
      contour.lineTo(2.63, 1.22);
      contour.closePath();
      const skirt = mesh(
        new T.ExtrudeGeometry(contour, {
          depth: 0.13,
          bevelEnabled: true,
          bevelSize: 0.045,
          bevelThickness: 0.035,
          bevelSegments: 3,
        }),
        blockMat,
        bank,
        V(side * 0.6, 0, 0),
        part(
          'Crankcase skirt',
          'The deeper, chamfered block skirt stiffens the lower casting around the rotating assembly.',
        ),
      );
      skirt.rotation.y = Math.PI / 2;
    }
  });
  const distributorInfo = part(
    'Distributor',
    'Routes ignition voltage to the spark-plug leads in firing order. Electrical switching is not simulated.',
  );
  cyl(0.24, 0.32, dark, intakeAssembly, V(0, 3.0, -2.95), distributorInfo);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    cyl(
      0.045,
      0.12,
      brass,
      intakeAssembly,
      V(Math.sin(a) * 0.18, 3.22, -2.95 + Math.cos(a) * 0.18),
      distributorInfo,
    );
  }
  axisCylinder(
    0.28,
    0.28,
    aluminum,
    block,
    V(0, 1.85, 3.05),
    part(
      'Water-pump housing',
      'The crank-driven accessory belt turns this pump at 1.40625 times crank speed. The large hoses connect to the radiator on the far side of the cradle.',
    ),
  );
  tube(
    [V(0, 1.85, 3.19), V(0.5, 2.0, 3.15), V(0.85, 2.0, 2.72)],
    0.095,
    black,
    block,
    part(
      'Coolant outlet hose',
      'Connects the water pump to the coolant crossover and radiator circuit.',
    ),
  );
  const filter = cyl(
    0.22,
    0.55,
    black,
    block,
    V(-0.966, 0.087, 2.48),
    part(
      'Oil filter',
      'Removes particles from lubricating oil before it returns to the engine’s oil galleries.',
    ),
  );
  addExhibitDetails(contextParts);
  const updateRollers = detailInternals(contextParts, valves, finish.maps.stain);
  const stand = testStand(contextParts, scene);
  const vapor = condensate(engine);
  const driveHardware = fitDrive(contextParts);
  const updateTrim = fitTrim(contextParts, headerList);
  const service = addServiceParts(contextParts, filter);
  const roofs = banks.map((bank) => {
    const roof = new T.Group();
    bank.head.add(roof);
    for (const detail of bank.covers) if (detail.parent === bank.head) roof.add(detail);
    if (bank.sign === 1) {
      roof.add(service.lid, service.socket);
      bank.covers.push(...service.socket.children);
    }
    return roof;
  });
  // Separate the bank's bolt-on plumbing before combining draw calls so
  // the crank and piston shot can keep the plugs and moving valves visible.
  const nearHead = banks.find((b) => b.sign === 1)!.head;
  const plumbing = new T.Group();
  for (const o of [...nearHead.children]) {
    if (
      /^(Exhaust header|Exhaust-port|Header weld|Header outlet|Exhaust collector|Ignition lead)/.test(
        o.userData.part?.name || '',
      )
    )
      plumbing.add(o);
  }
  nearHead.add(plumbing);
  const accessories = createAccessories(block, crank, (m, info) => {
    m.userData.part = { ...info, material: 'Machined accessory assembly' };
    pickables.push(m);
  });
  // One material per finish and clipping domain. Identical fittings can
  // share uniforms, including the shadow pass and two-window cut planes.
  const shared = new Map<string, T.MeshStandardMaterial>();
  const assignFinish = (o: T.Mesh, kind: 'cover' | 'housing' | 'exterior') => {
    const source = o.material as T.MeshStandardMaterial;
    const key = source.uuid + kind;
    let m = shared.get(key);
    if (!m) {
      m = source.clone();
      shared.set(key, m);
      m.userData.exterior = kind === 'exterior';
      if (kind !== 'cover') castingMaterials.push(m);
    }
    o.material = m;
  };
  for (const b of banks)
    for (const assembly of [b.block, b.head]) {
      assembly.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        const exterior = /Exhaust|Header|Ignition lead|Spark plug/.test(
          o.userData.part?.name || '',
        );
        assignFinish(o, b.covers.includes(o) ? 'cover' : exterior ? 'exterior' : 'housing');
      });
    }
  // The teaching overlay uses the same crank angle and cylinder coordinates.
  const charge = new T.Group();
  charge.userData.effect = true;
  engine.add(charge);
  const chargePositions = new Float32Array(72 * 3);
  const chargeGeo = new T.BufferGeometry();
  chargeGeo.setAttribute('position', new T.BufferAttribute(chargePositions, 3));
  const chargeMat = new T.PointsMaterial({
    color: COLORS[2],
    size: 0.045,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  const molecules = new T.Points(chargeGeo, chargeMat);
  charge.add(molecules);
  const flowBeads = Array.from({ length: 12 }, () =>
    mesh(new T.ConeGeometry(0.04, 0.13, 7), new T.MeshBasicMaterial({ color: COLORS[2] }), charge),
  );
  const flame = mesh(
    new T.SphereGeometry(0.15, 16, 10),
    new T.MeshBasicMaterial({
      color: 0xffbe66,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    charge,
  );
  intakeAssembly.traverse((o) => {
    if (o instanceof T.Mesh) assignFinish(o, 'exterior');
  });
  finish.collect(engine);
  const cappedObjects = pickables.filter(
    (o) =>
      o instanceof T.Mesh &&
      [
        'Cylinder block',
        'Cylinder head',
        'Multi-layer head gasket',
        'Cast rocker-cover wall',
        'Valve cover',
      ].includes(o.userData.part?.name) &&
      (o.geometry.type === 'ExtrudeGeometry' || o.userData.part?.name === 'Valve cover'),
  ) as T.Mesh[];
  const coverSet = new Set(banks.flatMap((b) => b.covers));
  const caps = cappedObjects.map((o, i) =>
    sectionCap(o, coverSet.has(o) ? coverPlane : cutPlane, scene, 20 + i * 3),
  );
  const helpers = caps.flatMap((c) => c.special);
  caps.forEach((c) =>
    c.special.forEach((m, i) => windowClipping(m.material as T.Material, i === 2)),
  );
  const updateHeat = heatFinish(headerList);
  const combustion = createCombustion(engine, headerList);
  const fluids = createFluids(engine);
  let cinematic = false;
  const housings = new Set<T.Material>(castingMaterials.filter((m) => !m.userData.exterior));
  const sectionMaterials = sectionEngine(engine, cutPlane, housings);
  const coverMaterials = new Set([...coverSet].map((o) => (o as T.Mesh).material as T.Material));
  const roofMaterials = sectionEngine(engine, coverPlane, coverMaterials);
  roofMaterials.forEach((m) => sectionMaterials.add(m));
  host.dataset.sectionMaterials = String(sectionMaterials.size);
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    stencilBuffer: true,
  });
  target.samples = 0; // SMAA handles edges without a redundant multisample resolve.
  target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedInt248Type);
  target.depthTexture.format = T.DepthStencilFormat;
  const studio = createStudio(scene, engine, camera, renderer, platform, contact, platformRim);
  const composer = new EffectComposer(renderer, target);
  const renderPass = new RenderPass(scene, camera);
  const outline = new OutlinePass(new T.Vector2(1, 1), scene, camera);
  outline.visibleEdgeColor.set(0xe4f6ff);
  outline.hiddenEdgeColor.set(0x24404c);
  outline.edgeStrength = 3;
  outline.edgeThickness = 1;
  outline.edgeGlow = 0;
  outline.pulsePeriod = 0;
  const bokeh = new BokehPass(scene, camera, {
    focus: 12,
    aperture: 0.0005,
    maxblur: 0.006,
  });
  const bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.065, 0.15, 6);
  const output = new OutputPass(),
    antialias = new SMAAPass();
  composer.addPass(renderPass);
  composer.addPass(studio.post);
  composer.addPass(combustion.interior);
  composer.addPass(bokeh);
  composer.addPass(bloom);
  composer.addPass(outline);
  composer.addPass(output);
  composer.addPass(antialias);
  for (const pass of [bokeh, outline]) {
    const original = pass.render.bind(pass);
    pass.render = (...args: Parameters<typeof original>) => {
      const visibility = helpers.map((o) => o.visible);
      helpers.forEach((o) => {
        o.visible = false;
      });
      try {
        original(...args);
      } finally {
        helpers.forEach((o, i) => {
          o.visible = visibility[i];
        });
      }
    };
  }
  (flame.material as T.MeshBasicMaterial).color.setRGB(8, 4, 1);
  const selectedLabel = document.createElement('div'),
    labelLine = document.createElement('div');
  selectedLabel.className = 'selected-anchor';
  labelLine.className = 'selected-leader';
  host.appendChild(labelLine);
  host.appendChild(selectedLabel);
  const overlays = createOverlays(scene, camera, host, controls, onSection);
  let coverAlpha = 1;
  let cutProgress = reducedMotion.matches ? 1 : 0;
  let openingWasActive = !reducedMotion.matches;
  let explosion = 0,
    previousView: View | undefined,
    previousTransparent: boolean | undefined;
  const raycaster = new T.Raycaster();
  let cell: ReturnType<typeof buildCell> | undefined;

  const setBatching = batchHardware(
    [
      block,
      crank,
      damper,
      pan,
      lower,
      upper,
      ...camProfiles,
      ...driveHardware.batches,
      ...induction.batches,
      ...stand.batches,
      ...roofs,
      plumbing,
      ...banks.flatMap((b) => [b.head, b.block]),
      ...banks.map((b) => b.valve),
      ...valves.flatMap((v) => [v.rocker, v.moving]),
      ...pistons.flatMap((p) => [p.piston, p.big]),
    ],
    raycaster,
  );
  const hoverLabel = document.createElement('div');
  hoverLabel.className = 'part-hover';
  hoverLabel.hidden = true;
  host.appendChild(hoverLabel);
  let activeObject: T.Object3D | undefined;
  let hoveredObject: T.Object3D | undefined;
  const inspection = inspectionMaterials(engine, castingMaterials, coverMaterials);
  function selectObject(object: T.Object3D) {
    inspection.restore();
    clearSelection();
    leave();
    activeObject = object;
    following = false;
    followCenter = undefined;
    onFollowing(false);
    onPick(object.userData.part);
  }
  function isVisible(object: T.Object3D) {
    for (let node: T.Object3D | null = object; node; node = node.parent)
      if (!node.visible) return false;
    return true;
  }
  function focusObject() {
    if (!activeObject) return;
    engine.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(activeObject);
    // Fasteners, valves and covers repeat across both banks. Only expand a
    // selection to the whole assembly for a named shaft or a single piston.
    const name = activeObject.userData.part?.name ?? '';
    if (name === 'Cross-plane crankshaft' || name === 'Camshaft' || /^Piston \d+$/.test(name)) {
      for (const o of pickables)
        if (o.userData.part?.name === name && isVisible(o)) bounds.expandByObject(o);
    }
    bounds.getCenter(orbitTarget);
    const followingPiston = activeObject.userData.part?.name.startsWith('Piston ');
    if (followingPiston) orbitTarget.y += 0.35;
    const extent = bounds.getSize(V()).length();
    cameraTarget
      .copy(camera.position)
      .sub(controls.target)
      .normalize()
      .multiplyScalar(T.MathUtils.clamp(extent * 2.1, followingPiston ? 6.5 : 2.55, 16.5))
      .add(orbitTarget);
    cameraTransition = true;
  }
  function clearSelection() {
    outline.selectedObjects = [];
  }
  let pointerStart = { x: 0, y: 0 };
  function down(e: PointerEvent) {
    pointerStart = { x: e.clientX, y: e.clientY };
  }
  function hitAt(e: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        (-(e.clientY - rect.top) / rect.height) * 2 + 1,
      ),
      camera,
    );
    const hits = raycaster.intersectObjects(pickables, false).filter((h) => {
      if (!isVisible(h.object)) return false;
      const m = (h.object as T.Mesh).material as T.MeshStandardMaterial;
      const clipped =
        (inspectionWindows.value < 0.5 || inInspectionWindow(h.point.z)) &&
        m?.clippingPlanes?.some((p) => p.distanceToPoint(h.point) < 0);
      return !(m?.transparent && m.opacity < 0.25) && !clipped;
    });
    return hits[0];
  }
  function move(e: PointerEvent) {
    const hit = e.buttons || cinematic || e.pointerType === 'touch' ? undefined : hitAt(e);
    if (hit && hit.object === activeObject) {
      leave();
      return;
    }
    hoveredObject = hit?.object;
    host.dataset.hoveredPart = hit?.object.userData.part?.name || '';
    hoverLabel.hidden = !hit;
    renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    if (hit) {
      const rect = host.getBoundingClientRect();
      hoverLabel.textContent = hit.object.userData.part.name + ' · Click to inspect';
      hoverLabel.style.left = `${Math.max(8, Math.min(e.clientX - rect.left + 14, rect.width - 245))}px`;
      hoverLabel.style.top = `${Math.max(8, e.clientY - rect.top - 38)}px`;
    }
  }
  function leave() {
    hoverLabel.hidden = true;
    hoveredObject = undefined;
    host.dataset.hoveredPart = '';
  }
  function up(e: PointerEvent) {
    if (
      cinematic ||
      e.button !== 0 ||
      Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y) > 5
    )
      return;
    const hit = hitAt(e);
    if (!hit) return;
    selectObject(hit.object);
    focusObject();
  }
  renderer.domElement.addEventListener('pointerdown', down);
  renderer.domElement.addEventListener('pointerup', up);
  renderer.domElement.addEventListener('pointermove', move);
  renderer.domElement.addEventListener('pointerleave', leave);
  // Bound the combined HDR colour, depth and postprocessing targets on
  // high-DPI or very large screens. The still renderer has its own dimensions.
  let desiredRatio = 1;
  let disposed = false,
    capturing = false,
    tracing = false,
    loadFailed = false;
  let ray: import('./ray-photo').RayPhoto | undefined;
  let traceLoad: Promise<void> | undefined;
  function resize() {
    if (capturing || disposed) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const ratio = Math.min(
      desiredRatio,
      Math.sqrt(9_000_000 / (w * h)),
      renderer.capabilities.maxTextureSize / Math.max(w, h),
    );
    if (ratio !== renderer.getPixelRatio()) {
      renderer.setPixelRatio(ratio);
      composer.setPixelRatio(ratio);
    }
    renderer.setSize(w, h);
    composer.setSize(w, h);
  }
  function fitLens(build: Session['build'], full: boolean) {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const tall =
      build === 'roots'
        ? 1.28
        : build === 'classic' || build === 'patina'
          ? 1.17
          : build === 'turbo'
            ? 1.08
            : 1;
    const narrow = !full && window.innerWidth <= 700 && camera.aspect < 1.45;
    const scale = Math.max(
      tall * (narrow ? 1.24 : 1),
      (build === 'turbo' ? 1.42 : 1.21) / camera.aspect,
    );
    camera.fov = (2 * Math.atan(Math.tan(17.8 * RAD) * scale)) / RAD;
    if (narrow || (build === 'roots' && !full)) {
      const offset = build === 'roots' ? (narrow ? -5 : -h * 0.038) : 21;
      camera.setViewOffset(w, h, 0, offset, w, h);
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  let frameCount = 0,
    sampleStart = performance.now(),
    shadowState = '';
  let firstFrame = true;
  let previousQuality = '';
  let previousLighting = '';
  function render(settings: Settings, dt: number) {
    if (capturing || disposed) return;
    const sequence =
      settings.showTime === null ? null : showcase(settings.showTime, settings.advance);
    const lamp = settings.room + '-' + settings.lighting;
    if (previousLighting !== lamp) {
      const style = settings.lighting;
      const intensities =
        style === 'technical'
          ? [2.5, 2.5, 2]
          : style === 'dramatic'
            ? [3, 0.65, 4]
            : [4.5, 1.6, 5.2];
      studioLights.forEach((l, i) => (l.intensity = intensities[i]));
      hemisphere.intensity = style === 'technical' ? 1.3 : style === 'dramatic' ? 0.3 : 0.38;
      key.intensity = style === 'technical' ? 1.3 : style === 'dramatic' ? 1.9 : 1.5;
      const midnight = settings.room === 'dyno',
        warm = settings.room === 'garage',
        lab = settings.room === 'lab';
      scene.environmentIntensity = midnight ? 0.38 : lab ? 0.92 : 0.62;
      studioLights[0].color.set(midnight ? 0x90baff : warm ? 0xffc892 : 0xffead5);
      studioLights[1].color.set(midnight ? 0x1f62ff : 0xbddcff);
      studioLights[2].color.set(midnight ? 0x008bff : 0xe7faff);
      studioLights[2].intensity *= midnight ? 2.85 : 1.35;
      key.color.set(midnight ? 0xc2d2ff : warm ? 0xffd6a9 : 0xffefdc);
      sectionFill.intensity = midnight ? 0.34 : lab ? 1.25 : 0.74;
      if (midnight) key.intensity *= 0.66;
      previousLighting = lamp;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.toneMappingExposure =
      (settings.lighting === 'technical' ? 0.94 : settings.lighting === 'dramatic' ? 0.72 : 0.88) *
      (sequence?.light ?? 1);
    if (previousQuality !== settings.quality) {
      const q = settings.quality;
      desiredRatio =
        q === 'performance'
          ? 1
          : q === 'ultra'
            ? Math.min(window.devicePixelRatio * 1.5, 2)
            : Math.min(1.55, Math.max(1.22, window.devicePixelRatio));
      resize();
      frameCount = 0;
      sampleStart = performance.now();
      const shadowSize = q === 'performance' ? 1024 : q === 'ultra' ? 4096 : 2048;
      key.shadow.mapSize.set(shadowSize, shadowSize);
      key.shadow.map?.dispose();
      key.shadow.map = null;
      renderer.shadowMap.needsUpdate = true;
      bloom.enabled = q !== 'performance';
      previousQuality = q;
    }
    if (!settings.playing) {
      frameCount = 0;
      sampleStart = performance.now();
    } else if (++frameCount === 90) {
      const fps = 90000 / (performance.now() - sampleStart);
      host.dataset.fps = fps.toFixed(0);
      if (
        fps < 27 &&
        host.dataset.fpsSample === 'yes' &&
        settings.quality === 'balanced' &&
        renderer.getPixelRatio() > 0.9 &&
        document.visibilityState === 'visible'
      ) {
        desiredRatio = Math.max(0.9, renderer.getPixelRatio() - 0.2);
        resize();
      }
      host.dataset.fpsSample = 'yes';
      frameCount = 0;
      sampleStart = performance.now();
    }
    inspection.restore();
    const { angle, layers, transparent, colors } = settings;
    // Read the live preference once for this frame. A media query change event
    // can arrive after render, including while the opening is being replayed.
    const reduceMotion = reducedMotion.matches;
    opening.setReduced(reduceMotion);
    const intro = opening.sample(performance.now());
    if (openingWasActive && !intro.active) cutProgress = 1;
    openingWasActive = intro.active;
    const bore = settings.chamber ? settings.selectedCylinder : sequence?.shot === 4 ? 1 : 0;
    const starting = settings.drive.mode === 'starting' && !reduceMotion;
    const firing =
      starting && settings.drive.seconds >= 1.87 && settings.drive.seconds < exhaustShot;
    const view: View = firing
      ? 'cutaway'
      : bore
        ? 'assembled'
        : sequence
          ? sequence.shot === 5
            ? 'exploded'
            : sequence.shot === 3
              ? 'cutaway'
              : 'assembled'
          : intro.assembled
            ? 'assembled'
            : settings.view;
    const directed = !!sequence || !!bore || starting;
    if (cinematic && !directed) {
      camera.near = 0.1;
      camera.up.set(0, 1, 0);
      const cellView = settings.room === 'cell' && view !== 'exploded';
      camera.position.copy(
        view === 'exploded' ? V(10, 7.2, 12.5) : cellView ? V(13.86, 5.53, 6.79) : V(9.4, 4.8, 7.2),
      );
      controls.target.set(0, cellView ? 1.06 : 1.04, cellView ? -1.678 : 0);
      controls.update();
      cameraTransition = false;
      camera.updateProjectionMatrix();
    }
    cinematic = directed;
    host.dataset.camera = starting
      ? 'cold-start'
      : bore
        ? 'chamber'
        : sequence
          ? 'showcase'
          : settings.presentation
            ? 'showroom'
            : 'orbit';
    host.dataset.build = settings.build;
    host.dataset.motor = settings.drive.mode;
    host.dataset.macro = settings.macro;
    host.dataset.timing = settings.overlap ? 'street' : 'teaching';
    host.dataset.advance = String(settings.advance);
    if (
      settings.room !== host.dataset.room &&
      host.dataset.room !== undefined &&
      !directed &&
      settings.macro === 'none' &&
      !settings.service &&
      (settings.room === 'cell' || host.dataset.room === 'cell')
    ) {
      const enter = settings.room === 'cell';
      cameraTarget.copy(enter ? V(13.86, 5.53, 6.79) : V(9.4, 4.8, 7.2));
      orbitTarget.copy(enter ? V(0, 1.06, -1.678) : V(0, 1.04, 0));
      cameraTransition = true;
    }
    host.dataset.room = settings.room;
    inspectionWindows.value =
      !directed && settings.windows && view === 'cutaway' && !transparent ? 1 : 0;
    host.dataset.opening = intro.active ? 'running' : 'complete';
    finish.update(settings.build);
    updateHeat(settings);
    const detached = settings.service === 'timing' || settings.macro === 'drive';
    damper.visible = !detached;
    accessories.update(angle, settings.drive.throttle, detached);
    service.update(angle, explosion, settings.service, dt);
    induction.update(
      settings.build,
      angle,
      settings.drive,
      view === 'cutaway',
      explosion,
      settings.effects.heat,
      detached,
    );
    if (previousView !== view || previousTransparent !== transparent) {
      clearSelection();
      following = false;
      followCenter = undefined;
      onFollowing(false);
    }
    explosion = T.MathUtils.damp(explosion, view === 'exploded' ? 1 : 0, 5, dt);
    cutProgress = T.MathUtils.damp(cutProgress, view === 'cutaway' ? 1 : 0, 7, dt);
    const reveal = T.MathUtils.clamp(settings.section, REVEAL_MIN, REVEAL_MAX);
    cutPlane.constant = transparent ? 6 : 6 - (6 - reveal) * cutProgress;
    if (intro.active) {
      cutProgress = intro.cut;
      cutPlane.constant = transparent ? 6 : 6 - (6 - reveal) * cutProgress;
    }
    // Keep the full crest on the retained half as the outer wall peels away.
    if (starting) {
      explosion = 0;
      cutProgress = firing ? 1 : 0;
      cutPlane.constant = firing ? -0.26 : 6;
    } else if (sequence) {
      explosion = sequence.explode;
      cutProgress = sequence.reveal;
      cutPlane.constant = bore ? 6 : 6 - 6.29 * cutProgress;
    } else if (bore) {
      cutProgress = explosion = 0;
      cutPlane.constant = 6;
    }
    coverPlane.constant = Math.max(0.124, cutPlane.constant);
    const lidTravel = driveHardware.update(
      settings,
      view === 'cutaway' || sequence?.shot === 1 || settings.macro === 'drive',
      explosion,
      dt,
    );
    block.visible = layers.block;
    heads.visible = layers.heads;
    plumbing.visible = !(
      firing ||
      sequence?.shot === 3 ||
      (settings.clearBank && view === 'cutaway')
    );
    host.dataset.headers = plumbing.visible ? 'visible' : 'far-bank';
    crank.visible = layers.crankshaft;
    pistonGroup.visible = layers.pistons;
    valveGroup.visible = layers.valvetrain;
    if (previousView !== view && (view === 'exploded' || previousView === 'exploded')) {
      orbitTarget.set(0, view === 'exploded' ? 1.5 : 1.04, 0);
      cameraTarget.copy(view === 'exploded' ? V(10, 7.2, 12.5) : V(9.4, 4.8, 7.2));
      cameraTransition = true;
    }
    previousTransparent = transparent;
    previousView = view;
    coverAlpha = T.MathUtils.damp(coverAlpha, transparent ? 0 : 1, 8, dt);
    banks.forEach((b) =>
      b.covers.forEach((o) => {
        o.visible = coverAlpha > 0.01;
      }),
    );
    updateTrim(settings, coverAlpha);
    roofs.forEach((roof, i) => {
      const lift = (sequence?.lift ?? (settings.macro === 'rockers' ? 1 : 0)) * 1.17;
      roof.position.set(-banks[i].sign * lift, explosion * 0.52 + lift, 0);
    });
    crank.rotation.z = -angle * RAD;
    const shaking = settings.effects.vibration && !reduceMotion && !bore && view !== 'exploded';
    const vibration =
      shaking && settings.drive.rpm > 0 ? 0.0045 + 0.006 * settings.drive.throttle : 0;
    engine.rotation.z =
      (shaking ? settings.drive.rock : 0) + vibration * 0.27 * Math.sin(4 * RAD * angle + 0.32);
    engine.position.set(
      vibration * Math.sin(angle * RAD * 2),
      vibration * Math.cos(angle * RAD * 4),
      0,
    );
    cam.rotation.z = (-angle * RAD) / 2;
    camProfiles[0].visible = settings.overlap;
    camProfiles[1].visible = !settings.overlap;
    lower.rotation.z = -angle * RAD;
    upper.rotation.z = (-angle * RAD) / 2;
    chain(angle);
    banks.forEach((b) => {
      b.block.position.set(b.sign * explosion * 0.45, explosion * 0.2, 0);
      b.head.position.set(b.sign * explosion * 1.05, explosion * 1.05, 0);
      b.valve.position.copy(b.head.position);
    });
    pan.position.y = -0.85 - explosion * 0.7;
    intakeAssembly.position.y = explosion * 1.65;
    platform.position.y = -1.6 - explosion * 0.8;
    platformRim.position.y = -1.55 - explosion * 0.8;
    contact.position.y = -1.554 - explosion * 0.8;
    pistons.forEach((p) => {
      const s = cylinderState(p.id, angle, settings.overlap, settings.advance),
        pin = V(s.pinX, s.pinY, s.z),
        wrist = V(s.x, s.y, s.z);
      p.piston.position.copy(wrist);
      link(p.rod, pin, wrist);
      p.big.position.copy(pin);
      p.big.rotation.z = -Math.atan2(s.x - s.pinX, s.y - s.pinY);
      p.small.position.copy(wrist);
      p.material.color.set(colors ? COLORS[s.stroke] : 0xd2d7d7);
      p.material.emissive.set(colors ? COLORS[s.stroke] : 0x000000);
      // A small, warm secondary bounce from the flame remains visible on
      // the oily crown in the bore camera, including during spark advance.
      if (
        !colors &&
        settings.combustion &&
        s.sparkPhase < 112 &&
        fired(settings.drive, angle, settings.advance, s.sparkPhase)
      ) {
        const glow =
          Math.sin(Math.PI * Math.pow(s.sparkPhase / 112, 0.62)) * settings.drive.ignition;
        p.material.emissive.set(0xff7939);
        p.material.emissiveIntensity = glow * (bore ? 0.28 : 0.064);
      } else p.material.emissiveIntensity = colors ? 0.08 : 0;
      const crown = s.distance + 0.23,
        top = 2.46,
        h = Math.max(0.015, top - crown);
      p.glow.scale.y = h;
      p.glow.position.set(
        Math.sin(s.beta) * (crown + h / 2),
        Math.cos(s.beta) * (crown + h / 2),
        s.z,
      );
      p.glow.visible =
        !bore && (colors || (settings.teaching && p.id === settings.selectedCylinder));
      (p.glow.material as T.MeshBasicMaterial).color.set(COLORS[s.stroke]);
    });
    valves.forEach((v) => {
      const motion = valvetrainState(v.id, angle, v.type, settings.overlap),
        { lift } = motion;
      v.moving.position.y = -lift;
      v.spring.scale.y = 0.36 - lift;
      v.rocker.rotation.z = motion.rockerAngle;
      link(v.pushrod, V(motion.lowerX, motion.lowerY, v.z), V(motion.upperX, motion.upperY, v.z));
      v.follower.position.set(motion.lowerX, motion.lowerY - 0.07, v.z);
    });
    updateRollers();
    charge.visible = settings.teaching && layers.pistons;
    if (charge.visible) {
      const s = chargeState(settings.selectedCylinder, angle, settings.overlap, settings.advance);
      charge.position.set(0, 0, s.z);
      charge.rotation.z = -s.beta;
      chargeMat.color.set(COLORS[s.stroke]);
      for (let i = 0; i < 72; i++) {
        const theta = i * 2.39996 + angle * RAD * 0.3;
        const radius = 0.39 * Math.sqrt(((i % 12) + 0.5) / 12);
        chargePositions[i * 3] = Math.cos(theta) * radius;
        chargePositions[i * 3 + 1] = s.crown + s.height * ((Math.floor(i / 12) + 0.5) / 6);
        chargePositions[i * 3 + 2] = Math.sin(theta) * radius;
      }
      chargeGeo.attributes.position.needsUpdate = true;
      molecules.visible = true;
      flame.position.set(0, s.crown + s.height / 2, 0);
      flame.scale.set(2.1, (s.height * 0.45) / 0.15, 2.1);
      (flame.material as T.MeshBasicMaterial).opacity = s.burn * 0.85 * settings.drive.ignition;
      flowBeads.forEach((bead, i) => {
        bead.visible = s.flow !== 'closed';
        let t = (((angle / 90 + i / 12) % 1) + 1) % 1;
        const inward = s.flow === 'in' || (s.flow === 'overlap' && i % 2 === 0);
        if (inward) t = 1 - t;
        const side = inward ? -s.bank : s.bank;
        bead.position.set(side * t * 0.85, 2.43 + t * 0.45, inward ? -0.21 : 0.21);
        bead.quaternion.setFromUnitVectors(
          V(0, 1, 0),
          V(side * 0.85, 0.45, 0)
            .normalize()
            .multiplyScalar(inward ? -1 : 1),
        );
        (bead.material as T.MeshBasicMaterial).color.set(inward ? COLORS[2] : COLORS[1]);
      });
    }
    const ghosted = !!((settings.isolate || settings.connected) && activeObject);
    setBatching(activeObject, hoveredObject, ghosted);
    if (ghosted) cutPlane.constant = coverPlane.constant = 6;
    if (settings.service && host.dataset.service !== settings.service) {
      const serviceViews = {
        timing: [V(1.33, 1.514, 7.076), V(0.416, 0.737, 3.081)],
        filter: [V(-3.19, -0.53, 4.48), V(-0.966, -0.24, 2.48)],
        dipstick: [V(3.2, 2.38, 5.14), V(1.72, 2.32, 2.82)],
        cap: [V(4.29, 3.11, -3.55), V(2.75, 2.91, -1.83)],
      };
      const [eye, center] = serviceViews[settings.service];
      cameraTarget.copy(eye);
      orbitTarget.copy(center);
      cameraTransition = true;
    }
    host.dataset.service = settings.service ?? '';
    if (cameraTransition && !directed) {
      if (reduceMotion) {
        camera.position.copy(cameraTarget);
        controls.target.copy(orbitTarget);
      }
      camera.position.lerp(cameraTarget, 1 - Math.exp(-dt * 5));
      controls.target.lerp(orbitTarget, 1 - Math.exp(-dt * 5));
      if (camera.position.distanceTo(cameraTarget) < 0.01) cameraTransition = false;
    }
    if (following && activeObject) {
      engine.updateMatrixWorld(true);
      const center = activeObject.getWorldPosition(V());
      if (followCenter) {
        const delta = center.clone().sub(followCenter);
        camera.position.add(delta);
        controls.target.add(delta);
        cameraTarget.add(delta);
        orbitTarget.add(delta);
      }
      followCenter = center;
    }
    host.dataset.following = following ? 'true' : 'false';
    for (const sprite of cylinderLabels) {
      const showLabel =
        (settings.effects.labels || settings.teaching || settings.room === 'blueprint') &&
        !settings.presentation &&
        settings.showTime === null;
      sprite.material.opacity = T.MathUtils.damp(sprite.material.opacity, showLabel ? 1 : 0, 9, dt);
      sprite.visible = sprite.material.opacity > 0.02;
    }
    controls.autoRotate = settings.presentation && !reduceMotion;
    controls.autoRotateSpeed = 0.35;
    if (directed) {
      controls.enabled = false;
      const pose = starting
        ? startPose(settings.drive.seconds, camera.aspect, settings.build)
        : sequence
          ? moviePose(settings.showTime!, angle, camera.aspect, settings.build)
          : borePose(bore, angle, camera.aspect);
      camera.near = bore ? 0.0035 : 0.1;
      camera.fov = pose.fov;
      camera.clearViewOffset();
      camera.position.copy(pose.eye);
      camera.up.copy(pose.up);
      controls.target.copy(pose.target);
      camera.lookAt(pose.target);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    } else {
      if (!settings.showReveal) controls.enabled = true;
      fitLens(settings.build, settings.presentation);
      controls.update(dt);
      camera.updateMatrixWorld();
    }
    const fanTime = settings.trace && !settings.playing ? 0 : dt;
    stand.update(settings, view, explosion, fanTime, bore, ghosted ? activeObject : undefined);
    if (settings.room === 'cell' && !cell) cell = buildCell(contextParts, scene, raycaster);
    cell?.update(settings, camera, activeObject, hoveredObject, fanTime, bore);
    inspection.update(
      ghosted ? activeObject : undefined,
      crank,
      settings.connected,
      transparent,
      coverAlpha,
      stand.external,
      cell?.root,
    );

    vapor.update(settings, renderer.domElement.height);
    fluids.update(settings, !!bore || view === 'exploded');
    combustion.update(settings, camera, bore, view === 'exploded');
    overlays.update(
      cutPlane.constant,
      settings.showReveal &&
        view === 'cutaway' &&
        !transparent &&
        !settings.presentation &&
        !settings.teaching,
      view === 'exploded' ? 'off' : settings.flows,
      angle,
    );
    caps.forEach((c) =>
      c.update(view === 'cutaway' && !transparent && !settings.isolate && !settings.connected),
    );
    let selectionVisible = !!activeObject;
    let ancestor = activeObject;
    while (ancestor) {
      selectionVisible &&= ancestor.visible;
      ancestor = ancestor.parent || undefined;
    }
    outline.selectedObjects = hoveredObject
      ? [hoveredObject]
      : selectionVisible && activeObject
        ? [activeObject]
        : [];
    outline.enabled = selectionVisible || !!hoveredObject;
    bokeh.enabled =
      settings.depthOfField &&
      settings.quality !== 'performance' &&
      !bore &&
      view === 'assembled' &&
      !transparent &&
      !settings.isolate;
    const lens = bokeh.uniforms as Record<string, T.IUniform>;
    lens.focus.value = Math.max(0.16, camera.position.distanceTo(controls.target) + settings.focus);
    lens.aperture.value = 0.00022 + (0.00265 * settings.aperture) / 100;
    lens.maxblur.value = 0.002 + (0.016 * settings.aperture) / 100;
    if (activeObject && selectionVisible) {
      const center = new T.Box3().setFromObject(activeObject).getCenter(V()).project(camera);
      const w = host.clientWidth,
        h = host.clientHeight,
        x = ((center.x + 1) * w) / 2,
        y = ((1 - center.y) * h) / 2;
      const lx = Math.min(w - 205, Math.max(8, x + 45)),
        ly = Math.max(12, Math.min(h - 42, y - 55));
      selectedLabel.textContent = activeObject.userData.part?.name || '';
      selectedLabel.style.left = `${lx}px`;
      selectedLabel.style.top = `${ly}px`;
      labelLine.style.left = `${x}px`;
      labelLine.style.top = `${y}px`;
      labelLine.style.width = `${Math.hypot(lx - x, ly + 16 - y)}px`;
      labelLine.style.transform = `rotate(${Math.atan2(ly + 16 - y, lx - x)}rad)`;
      selectionVisible = center.z > -1 && center.z < 1 && x > 0 && x < w && y > 0 && y < h;
    }
    selectedLabel.hidden = labelLine.hidden = !selectionVisible;
    const nextShadowState = [
      roofs[0].position.y.toFixed(3),
      settings.connected,
      settings.isolate,
      service.lid.position.y.toFixed(3),
      filter.position.y.toFixed(3),
      lidTravel.toFixed(3),
      settings.build,
      settings.overlap,
      settings.macro,
      settings.service,
      settings.room,
      plumbing.visible,
      angle.toFixed(2),
      explosion.toFixed(3),
      cutPlane.constant.toFixed(3),
      inspectionWindows.value,
      transparent,
      ...Object.values(layers),
    ].join(':');
    if (nextShadowState !== shadowState) {
      renderer.shadowMap.needsUpdate = true;
      shadowState = nextShadowState;
    }
    const wantPhoto =
      settings.trace && !settings.playing && !directed && !settings.presentation && !intro.active;
    if (wantPhoto && !tracing) {
      tracing = true;
      onTrace('Loading ray tracer…');
      traceLoad = import('./ray-photo')
        .then(({ createRayPhoto }) => {
          if (disposed || !tracing || ray) return;
          ray = createRayPhoto(scene, camera, (s) => {
            host.dataset.trace = s;
            onTrace(s);
          });
        })
        .catch(() => {
          loadFailed = true;
          onTrace('Ray tracing unavailable. Standard 4K export still works.');
        })
        .finally(() => {
          traceLoad = undefined;
        });
    } else if (!wantPhoto && tracing) {
      ray?.dispose();
      ray = undefined;
      tracing = loadFailed = false;
      delete host.dataset.trace;
      onTrace('');
    }
    if (ray && !cameraTransition) {
      const geometry = [
        nextShadowState,
        view,
        settings.colors,
        settings.clearBank,
        settings.selectedCylinder,
        settings.drive.mode,
        settings.drive.throttle.toFixed(3),
        activeObject?.id,
      ].join(':');
      ray.prepare(
        geometry,
        !!inspectionWindows.value,
        [
          lamp,
          settings.quality,
          settings.advance,
          settings.combustion,
          settings.effects.gases,
          settings.effects.heat,
        ].join(':'),
        settings.build === 'chrome' ? 0.98 : settings.build === 'patina' ? 0.17 : 0.57,
      );
    }
    studio.lens(settings, cameraTransition ? undefined : ray?.draw);
    studio.update(
      settings.room,
      settings.quality,
      !!bore,
      settings.effects.heat && layers.heads && plumbing.visible ? settings.drive.heat : 0,
      settings.playing ? dt : 0,
      headerList.map((h) => h.mesh),
      controls.target,
    );
    if (bore) studio.post.enabled = false;
    composer.render(dt);
    if (firstFrame) {
      // Cold shader compilation must not consume the opening sequence.
      if (intro.active) opening.replay();
      firstFrame = false;
      frameCount = 0;
      sampleStart = performance.now();
    }
  }
  return {
    refining: () =>
      capturing ||
      (tracing && !loadFailed && (!!traceLoad || cameraTransition || !!ray?.refining())),
    render,
    prepare() {
      for (const m of castingMaterials) m.side = T.DoubleSide;
      return warmUpMaterials(renderer, target, scene, camera);
    },
    async capture(signal?: AbortSignal) {
      if (capturing || disposed) throw Error('Capture unavailable');
      const photo = tracing && !cameraTransition && ray?.ready() ? ray : undefined;
      if (tracing && !loadFailed && !photo && (cameraTransition || traceLoad || ray?.refining()))
        throw Error('Waiting for geometry');
      const size = renderer.getSize(new T.Vector2()),
        ratio = renderer.getPixelRatio();
      const width = Math.max(1, Math.round((3840 * size.x) / Math.max(size.x, size.y))),
        height = Math.max(1, Math.round((3840 * size.y) / Math.max(size.x, size.y)));
      capturing = true;
      try {
        photo?.setExport(true);
        renderer.setPixelRatio(1);
        composer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        composer.setSize(width, height);
        do {
          if (photo) await new Promise(requestAnimationFrame);
          if (disposed || signal?.aborted)
            throw new DOMException('Capture cancelled', 'AbortError');
          composer.render(0);
          if (renderer.getContext().isContextLost()) throw Error('WebGL context lost');
        } while (photo?.refining());
        if (photo && !photo.ready()) throw Error('Tracing failed');
        const blobPromise = new Promise<Blob>((resolve, reject) =>
          renderer.domElement.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Image export failed'))),
            'image/png',
          ),
        );
        // toBlob snapshots synchronously so we can restore the viewport while it encodes.
        return blobPromise;
      } finally {
        capturing = false;
        if (!disposed) {
          photo?.setExport(false);
          renderer.setSize(size.x, size.y);
          composer.setSize(size.x, size.y);
          renderer.setPixelRatio(ratio);
          composer.setPixelRatio(ratio);
          resize();
        }
      }
    },
    focus: focusObject,
    deselect() {
      activeObject = undefined;
      leave();
      clearSelection();
      following = false;
      followCenter = undefined;
      onFollowing(false);
    },
    select(name: string, zoom = true) {
      const object =
        pickables.find((o) => o.userData.part?.name === name && isVisible(o)) ??
        pickables.find((o) => o.userData.part?.name === name);
      if (!object) return false;
      selectObject(object);
      if (zoom) focusObject();
      return true;
    },
    preset(name: string) {
      following = false;
      followCenter = undefined;
      onFollowing(false);
      if (name === 'perspective' && host.dataset.room === 'cell') name = 'cell';
      const presets: Record<string, T.Vector3> = {
        perspective: V(9.4, 4.8, 7.2),
        front: V(0, 2, 15),
        side: V(14, 3, 0),
        top: V(0, 16, 0.01),
      };
      const spread = previousView === 'exploded';
      if (name === 'cell') {
        cameraTarget.set(13.86, 5.53, 6.79);
        orbitTarget.set(0, 1.06, -1.678);
        cameraTransition = true;
        return;
      }
      const macro = macroPose(name);
      if (macro) {
        cameraTarget.copy(macro.eye);
        orbitTarget.copy(macro.target);
        cameraTransition = true;
        return;
      }
      cameraTarget.copy(presets[name] || presets.perspective);
      if (spread) {
        if (name === 'perspective') cameraTarget.set(10, 7.2, 12.5);
        else cameraTarget.multiplyScalar(1.2);
      }
      orbitTarget.set(0, spread ? 1.5 : 1.04, 0);
      cameraTransition = true;
    },
    dispose() {
      disposed = true;
      ray?.dispose();
      window.removeEventListener('pointerdown', cancelIntro, { capture: true });
      window.removeEventListener('keydown', cancelIntro, { capture: true });
      markingTextures.forEach((t) => t.dispose());
      contactTexture.dispose();
      overlays.dispose();
      studio.dispose();
      vapor.dispose();
      cell?.dispose();
      combustion.dispose();
      selectedLabel.remove();
      labelLine.remove();
      composer.passes.forEach((p) => p.dispose());
      composer.dispose();
      finish.dispose();
      brushedTexture.dispose();
      rubberTexture.dispose();
      inspection.dispose();
      chargeGeo.dispose();
      chargeMat.dispose();
      clearSelection();
      hoverLabel.remove();
      observer.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', down);
      renderer.domElement.removeEventListener('pointerup', up);
      renderer.domElement.removeEventListener('pointermove', move);
      renderer.domElement.removeEventListener('pointerleave', leave);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          o.geometry.dispose();
          o.customDepthMaterial?.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => m.dispose());
        }
        if (o instanceof T.Sprite) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
    listener() {
      const dir = camera.position.clone().sub(controls.target).normalize();
      return { pan: dir.z, depth: dir.z * 0.8 + dir.y * 0.2 };
    },
    stats() {
      return {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
      };
    },
    follow(value: boolean) {
      following = value && !!activeObject;
      followCenter = undefined;
      onFollowing(following);
      if (following) focusObject();
    },
    replayIntro() {
      const reduceMotion = reducedMotion.matches;
      opening.setReduced(reduceMotion);
      opening.replay();
      cutProgress = reduceMotion ? 1 : 0;
    },
  };
}
