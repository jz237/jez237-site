import * as THREE from 'three';

/**
 * The room the case stands in, as the dragon and the automatic camera see it
 * through the front glass. The visitor's own view never turns that way, so it is
 * only there while one of the two is shown. It is out of focus, as a room behind
 * a lens set on something near is: soft shapes on the walls of a plain box, all
 * worked out in the shader, with the right parallax and nothing to download.
 */
const LOW = new THREE.Vector3(-2.7, -.80, -.72), HIGH = new THREE.Vector3(2.9, 1.75, 4.1);

export class Room {
  readonly group = new THREE.Group();
  private light = {value: 1};
  private sky = {value: 1};

  constructor(table: THREE.Material) {
    const size = HIGH.clone().sub(LOW), box = new THREE.BoxGeometry(size.x, size.y, size.z).translate((LOW.x + HIGH.x) / 2, (LOW.y + HIGH.y) / 2, (LOW.z + HIGH.z) / 2);
    const walls = new THREE.Mesh(box, new THREE.ShaderMaterial({
      side: THREE.BackSide, uniforms: {uLight: this.light, uSky: this.sky, uLow: {value: LOW}, uHigh: {value: HIGH}},
      vertexShader: `varying vec3 vAt; varying vec3 vFace; void main(){ vAt = position; vFace = -normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
precision highp float;
varying vec3 vAt; varying vec3 vFace; uniform vec3 uLow, uHigh; uniform float uLight, uSky;
// A soft-edged rectangle, and a soft round shape.
float slab(vec2 p, vec2 a, vec2 b, float s){ vec2 q = smoothstep(a - s, a + s, p) * (1.0 - smoothstep(b - s, b + s, p)); return q.x * q.y; }
float blob(vec2 p, vec2 c, vec2 r, float s){ return 1.0 - smoothstep(1.0 - s, 1.0 + s, length((p - c) / r)); }
float h1(float n){ return fract(sin(n * 91.7) * 4375.3); }
void main(){
  vec3 n = abs(vFace), sky = mix(vec3(.020, .030, .060), vec3(1.55, 1.75, 1.95), uSky);
  vec3 col = vec3(.335, .280, .215);
  if (n.z > .5) {
    // The far wall: a sofa under a picture, a floor lamp beside it, and a doorway to the hall.
    vec2 p = vAt.xy;
    col = mix(col, vec3(.40, .33, .25), slab(p, vec2(1.75, -.9), vec2(2.45, 1.28), .06));
    col = mix(col, mix(vec3(.10, .085, .07), vec3(.42, .36, .27), uSky), slab(p, vec2(1.84, -.9), vec2(2.36, 1.20), .07));
    col = mix(col, vec3(.10, .085, .07), slab(p, vec2(-.72, .52), vec2(.32, 1.18), .035));
    col = mix(col, vec3(.44, .40, .33), slab(p, vec2(-.66, .58), vec2(.26, 1.12), .05));
    col = mix(col, vec3(.16, .24, .25), blob(p, vec2(-.32, .78), vec2(.27, .17), .5) + blob(p, vec2(.06, .88), vec2(.13, .12), .6) * .7);
    col = mix(col, vec3(.115, .135, .140), slab(p, vec2(-1.45, -.9), vec2(1.02, .02), .10));
    col = mix(col, vec3(.150, .172, .176), slab(p, vec2(-1.22, -.9), vec2(.80, -.24), .08));
    col = mix(col, vec3(.46, .25, .12), slab(p, vec2(-1.12, -.34), vec2(-.74, .00), .09));
    col = mix(col, vec3(.36, .33, .25), slab(p, vec2(.36, -.32), vec2(.70, -.02), .09));
    col = mix(col, vec3(.05), slab(p, vec2(1.255, -.8), vec2(1.275, .55), .022) * .8);
    // Its lamp is lit in the evening.
    float shade = slab(p, vec2(1.10, .48), vec2(1.43, .82), .06);
    col = mix(col, mix(vec3(2.3, 1.45, .66), vec3(.52, .46, .36), uSky), shade);
    col += vec3(.42, .23, .09) * (1.0 - uSky) * exp(-3.2 * length(p - vec2(1.265, .65)));
  } else if (n.x > .5 && vAt.x < 0.0) {
    // A window on the left, with a curtain to each side; what is outside is only light.
    vec2 p = vAt.zy;
    float pane = slab(p, vec2(1.15, -.08), vec2(2.75, 1.42), .05);
    vec3 view = mix(vec3(.34, .44, .24) * (uSky * 1.5 + .03), sky, smoothstep(.10, .55, p.y + .10 * sin(p.x * 5.0)));
    view = mix(view, vec3(.24, .22, .19), slab(p, vec2(1.92, -.1), vec2(1.98, 1.5), .03));
    col = mix(col, view, pane);
    float fold = .5 + .5 * sin(p.x * 46.0), cloth = slab(p, vec2(.80, -.72), vec2(1.30, 1.56), .05) + slab(p, vec2(2.62, -.72), vec2(3.12, 1.56), .05);
    col = mix(col, vec3(.40, .36, .29) * (.65 + .30 * fold + .35 * uSky), cloth);
  } else if (n.x > .5) {
    // Shelves of books on the right.
    vec2 p = vAt.zy;
    float shelf = slab(p, vec2(.75, -.85), vec2(2.55, 1.30), .05);
    float row = floor((p.y + .85) / .36), up = fract((p.y + .85) / .36), k = floor(p.x / .062 + h1(row) * 9.0), side = fract(p.x / .062 + h1(row) * 9.0);
    vec3 spine = mix(vec3(.16, .13, .11), .5 + .5 * cos(6.283 * (vec3(.02, .10, .20) + h1(k + row * 31.0) * .55)), .38) * (.35 + .5 * h1(k * 1.7 + row));
    float tall = .62 + .24 * h1(k * 3.1 + row * 7.0);
    vec3 books = mix(vec3(.060, .046, .036), spine, smoothstep(.02, .12, up) * (1.0 - smoothstep(tall - .10, tall + .06, up)) * smoothstep(0.0, .3, side) * (1.0 - smoothstep(.7, 1.0, side) * .6));
    col = mix(col, mix(vec3(.17, .11, .065), books, smoothstep(.0, .05, up) * (1.0 - smoothstep(.95, 1.0, up))), shelf);
  } else if (vFace.y > .5) {
    // Boards, a rug, and the light of the window lying on them.
    vec2 p = vAt.xz;
    col = vec3(.175, .110, .066) * (.86 + .14 * sin(p.x * 34.0));
    col = mix(col, vec3(.31, .25, .20), slab(p, vec2(-1.5, 1.2), vec2(1.3, 3.0), .06));
    col += sky * .11 * uSky * slab(p, vec2(-2.4, 1.1), vec2(-.9, 2.7), .25);
  } else if (n.y > .5) col = vec3(.40, .385, .36);
  else col = vec3(.30, .28, .25);
  // Rooms are darker in their corners, and brighter by the window.
  vec3 e = min(vAt - uLow, uHigh - vAt); float corner = min(max(e.x, .0) + n.x * 9.0, min(max(e.y, .0) + n.y * 9.0, max(e.z, .0) + n.z * 9.0));
  float lit = (.42 + .58 * smoothstep(0.0, .9, corner)) * mix(.75, 1.25, exp(-.5 * length(vAt - vec3(uLow.x, .7, 1.95))));
  bool glows = n.x > .5 && vAt.x < 0.0;
  col *= glows ? mix(1.0, lit, 1.0 - slab(vAt.zy, vec2(1.15, -.08), vec2(2.75, 1.42), .05)) : lit;
  vec3 dusk = vec3(.105, .120, .165);
  bool lamp = n.z > .5 && uSky < .5;
  float keep = glows ? slab(vAt.zy, vec2(1.15, -.08), vec2(2.75, 1.42), .05) : lamp ? exp(-3.0 * length(vAt.xy - vec2(1.265, .65))) : 0.0;
  gl_FragColor = vec4(col * mix(mix(dusk, vec3(1.0), uLight), vec3(1.0), keep) * .62, 1.0);
}`,
    }));
    walls.name = 'room';
    // What the case stands on ends a hand's breadth in front of it.
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.75, .035, 1.62), table); top.position.set(0, -.0425, .05); top.receiveShadow = true;
    this.group.add(walls, top);
  }

  /** `day` 0..1: the lamps of the case and the light outside go together. */
  set(day: number) {this.light.value = .22 + .78 * day; this.sky.value = day;}
}
