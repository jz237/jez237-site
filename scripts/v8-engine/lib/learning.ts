import { cylinderState, ORDER, mod } from './mechanics';

export const LESSONS = [
  {
    title: 'Power',
    text: 'Ignition starts a burn near top dead center. Expanding gas pushes the piston down. The exhaust valve can begin opening before the bottom of the stroke.',
    cue: 'Expanding gas · piston descends',
  },
  {
    title: 'Exhaust',
    text: 'The rising piston pushes spent gas out through the exhaust port. With overlap enabled, the intake starts opening near the end of this stroke.',
    cue: 'Exhaust open · gas leaves',
  },
  {
    title: 'Intake',
    text: 'The descending piston draws fresh charge through the intake valve. With overlap enabled, the exhaust finishes closing early in this stroke.',
    cue: 'Intake open · fresh charge enters',
  },
  {
    title: 'Compression',
    text: 'Once the intake valve closes, the rising piston squeezes the trapped charge. Spark advance lets ignition begin before the piston reaches the top.',
    cue: 'Piston rises · charge compresses',
  },
];
export const TOUR = [
  {
    title: 'One synchronized machine',
    part: 'Cross-plane crankshaft',
    text: 'Eight cylinders share one crankshaft. Each cylinder completes its four strokes in 720°. A different cylinder fires every 90°.',
    view: 'assembled',
  },
  {
    title: 'The piston',
    part: 'Piston 1',
    text: 'The piston travels in a straight bore. Watch one full intake, compression, power, and exhaust cycle using the colored charge.',
    view: 'cutaway',
  },
  {
    title: 'The connecting rod',
    part: 'Connecting rod 1',
    text: 'The wrist pin pivots while the big end circles the crankshaft. The rigid rod joins those two motions without changing length.',
    view: 'cutaway',
  },
  {
    title: 'The crankshaft',
    part: 'Cross-plane crankshaft',
    text: 'Four shared crankpins lie in two perpendicular planes. Their offset converts the rods’ reciprocating motion into rotation.',
    view: 'cutaway',
  },
  {
    title: 'The camshaft and timing drive',
    part: 'Camshaft',
    text: 'The chain turns a 40-tooth cam sprocket from a 20-tooth crank sprocket. The cam therefore turns once per complete four-stroke cycle.',
    view: 'cutaway',
  },
  {
    title: 'Valves, springs, and rockers',
    part: 'Rocker arm 1',
    text: 'A cam lobe lifts a follower and pushrod. The rocker opens the valve and the spring closes it. Use the cycle buttons to compare intake and exhaust.',
    view: 'cutaway',
  },
  {
    title: 'Trace the supporting systems',
    part: 'Intake plenum',
    text: 'The intake feeds the cylinders, ignition leads reach the spark plugs, and blue coolant passages surround the bores. Exploded view separates the assemblies for inspection.',
    view: 'exploded',
  },
] as const;
export function lessonAngle(id: number, stroke: number) {
  return mod(ORDER.indexOf(id) * 90 + stroke * 180 + 90);
}
export function chargeState(id: number, angle: number, overlap: boolean, advance: number) {
  const s = cylinderState(id, angle, overlap, advance);
  return {
    ...s,
    crown: s.distance + 0.23,
    height: Math.max(0.015, 2.46 - s.distance - 0.23),
    flow:
      s.intake > 0 && s.exhaust > 0
        ? 'overlap'
        : s.intake > 0
          ? 'in'
          : s.exhaust > 0
            ? 'out'
            : 'closed',
    burn: s.sparkPhase < 65 ? 1 - s.sparkPhase / 65 : 0,
  };
}
