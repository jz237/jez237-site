import * as THREE from 'three';
import {Merged,type Part} from './Merged';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {TANK} from './Case';
import {BACK, FRONT, SIDE, HIDE, LAYOUT, LEDGE, LOG} from './Layout';
import {extras, type Piece} from './Places';
import {groundHeight, BASK, POOL, WATER_LEVEL} from './Ground';
import {SurfaceKind} from './Surface';
import {mulberry32} from './Textures';
import {loadPicture} from './Pictures';
import {archGeometry, caveBackingGeometry} from './DesertDetails';
import {loadDriftwood} from './Driftwood';
import {desertPlanting, loadPlantReferences} from './DesertPlants';
import {PlantFlex, plantFlexFor, type PlantContact} from './PlantFlex';
import {climbingStoneGeometry, ledgeWear} from './ClimbingStone';
import {SandGround} from './SandGround';
import {sandGrains, sandMaterial} from './SandMaterial';
import type {Stand} from './SandSite';
import {backdrop} from './Backdrop';
import {outcropGeometry, outcropStands} from './Outcrop';

const UP = new THREE.Vector3(0, 1, 0);
/** Full daylight strength of the two lamps, for their height above the sand. */
export const LAMP = {warm: 3.1, cool: 2.15};
/** Where the UVB tube hangs, over the warm half but not through the end pane. */
export const tubeOver = (ledge: {x: number}) => Math.min(ledge.x + .32, SIDE - .53);
const noise = (x: number, y: number, z: number) => Math.sin(x * 37 + z * 19 + y * 63) * Math.sin(x * 71 - z * 43 + y * 97);

function sandstone() {
  const m = new THREE.MeshStandardMaterial({color: 0xd0a779, roughness: 0.93, side: THREE.DoubleSide});
  const photo=new THREE.Texture();photo.colorSpace=THREE.SRGBColorSpace;photo.wrapS=photo.wrapT=THREE.RepeatWrapping;photo.anisotropy=8;
  m.userData.photo=photo;m.userData.ready=loadPicture('./sandstone-v2.webp',photo);
  m.onBeforeCompile = (s) => {
    s.uniforms.uStonePhoto={value:photo};
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sandy; varying float vSandy; varying vec3 vStone; varying vec3 vStoneNormal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvStone = position; vStoneNormal=normal; vSandy = sandy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vStone;
varying vec3 vStoneNormal; varying float vSandy;
uniform sampler2D uStonePhoto;
float sh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float sn(vec3 p){vec3 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh(i),sh(i+vec3(1,0,0)),f.x),mix(sh(i+vec3(0,1,0)),sh(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh(i+vec3(0,0,1)),sh(i+vec3(1,0,1)),f.x),mix(sh(i+vec3(0,1,1)),sh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`).replace('#include <color_fragment>', `#include <color_fragment>
float strata = sin(vStone.y*610. + sn(vStone*70.)*3.4);
float grain = sn(vStone*1500.);
float pit = smoothstep(.77,.96,sh(floor(vStone*2200.)));
diffuseColor.rgb *= .81 + .20*sn(vStone*48.) + .035*grain + .045*strata - .08*pit;
diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.30,.16,.07),smoothstep(.86,.99,sn(vStone*130.))*.22);
vec3 sw=pow(abs(normalize(vStoneNormal)),vec3(4.));sw/=max(.001,sw.x+sw.y+sw.z);
vec3 stonePhoto=texture2D(uStonePhoto,vStone.yz*4.).rgb*sw.x+texture2D(uStonePhoto,vStone.xz*4.).rgb*sw.y+texture2D(uStonePhoto,vStone.xy*4.).rgb*sw.z;
diffuseColor.rgb=mix(diffuseColor.rgb,stonePhoto,.86);
// Blown sand lies on the foot of the incline, thinning out upwards in the hollows of the stone.
float blown = vSandy <= 0. ? 0. : smoothstep(.30, .62, vSandy + (sn(vStone*vec3(150.,0.,150.)) - .5)*.55 + (sn(vStone*vec3(620.,0.,620.)) - .5)*.30);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.505, .312, .143)*(.62 + .50*sh(floor(vStone*1100.)) + .30*sn(vStone*420.)), blown);
`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition);
float bump=sn(vStone*330.)*.0011 + grain*.0001 + strata*.00016;
vec3 bx=cross(sy,normal), by=cross(normal,sx);
float bd=dot(sx,bx);
normal=normalize(abs(bd)*normal-sign(bd)*(dFdx(bump)*bx+dFdy(bump)*by));`);
  };
  m.customProgramCacheKey = () => 'desert-sandstone-v2';
  return m;
}

/** A weathered slab with a broad, nearly level top and eroded stratified edges.
 * `wear` gives how high it may still stand at a place, where something has worn it down. */
function slab(rx: number, rz: number, height: number, seed: number, wear?: (x: number, z: number) => number) {
  const rnd = mulberry32(seed), N = 56, R = 8, verts: number[] = [], idx: number[] = [];
  const controls = Array.from({length: 12}, () => 0.82 + rnd() * 0.18);
  const edge = Array.from({length: N}, (_, i) => {const t=i/N*controls.length,k=Math.floor(t),f=t-k;return controls[k]*(1-f)+controls[(k+1)%controls.length]*f;});
  for (let j = 0; j <= R; j++) for (let i = 0; i < N; i++) {
    const a = i * Math.PI * 2 / N, t = j / R;
    const taper = 0.88 + 0.10 * Math.sin(t * Math.PI) + 0.03 * Math.sin(a * 7 + seed) + 0.045 * Math.sin(j*3.1+a*9);
    const r = edge[i] * taper;
    const co=Math.cos(a),si=Math.sin(a);
    verts.push(Math.sign(co)*Math.pow(Math.abs(co),.76)*rx*r, (t - 0.5) * height + (j === R ? 0.002 * Math.sin(a * 11 + seed) : 0.003 * Math.sin(a * 5 + j * 1.7)), Math.sign(si)*Math.pow(Math.abs(si),.78)*rz*r);
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) {
    const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N;
    idx.push(a, c, b, b, c, d);
  }
  // (A top that is to be worn down in one place is divided more finely.)
  const rim = R * N, inner = verts.length / 3, RINGS = wear ? 12 : 1;
  for (let k = 1; k < RINGS; k++) for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++)
    verts.push(THREE.MathUtils.lerp(verts[(rim + i) * 3 + c], c === 1 ? height / 2 : 0, k / RINGS));
  const ring = (k: number, i: number) => k ? inner + (k - 1) * N + i % N : rim + i % N;
  for (let k = 0; k < RINGS - 1; k++) for (let i = 0; i < N; i++) idx.push(ring(k, i), ring(k + 1, i), ring(k, i + 1), ring(k, i + 1), ring(k + 1, i), ring(k + 1, i + 1));
  const tc = verts.length / 3; verts.push(0, height / 2, 0);
  const bc = verts.length / 3; verts.push(0, -height / 2, 0);
  if (wear) {
    const whole = verts.slice(rim * 3, (rim + N) * 3);
    for (let k = 0; k < verts.length; k += 3) verts[k + 1] = Math.min(verts[k + 1], wear(verts[k], verts[k + 2]));
    // Where the rim is worn, no bed under it may stand higher than the one above.
    for (let i = 0; i < N; i++) if (verts[(rim + i) * 3 + 1] < whole[i * 3 + 1])
      for (let j = R - 1; j >= 0; j--) verts[(j * N + i) * 3 + 1] = Math.min(verts[(j * N + i) * 3 + 1], verts[((j + 1) * N + i) * 3 + 1]);
  }
  for (let i = 0; i < N; i++) {idx.push(tc, ring(RINGS - 1, i + 1), ring(RINGS - 1, i)); idx.push(bc, i, (i + 1) % N);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** The patch of sand a plant stands on: its own stems and leaves within a few millimetres of the ground. */
function rootsOf(plant: THREE.Object3D) {
  const p = new THREE.Vector3(), {x, y, z} = plant.position; let r = .006;
  plant.updateMatrixWorld(true);
  plant.traverse(o => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
    const a = o.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) if (p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).y < y + .004) r = Math.max(r, Math.hypot(p.x - x, p.z - z));
  });
  return {x, z, r: Math.min(r, .07)};
}

export class Habitat {
  readonly group = new THREE.Group();
  readonly panes = new THREE.Group();
  readonly hard: {mesh: THREE.Mesh; kind: SurfaceKind}[] = [];
  readonly plants: PlantFlex[] = [];
  /** Where each plant meets the sand, which its roots hold in place. */
  readonly roots: {x: number; z: number; r: number}[] = [];
  /** What stands in the sand without being solid: the outcrop's foot and the plants' stems. */
  readonly stands: Stand[] = outcropStands();
  readonly obstacles = [{x:LOG.x-.075,z:LOG.z-.085,r:.066},{x:LOG.x+.018,z:LOG.z-.035,r:.049},{x:SIDE-.130,z:BACK+.150,r:.055}];
  readonly ground: THREE.Mesh;
  readonly sand: SandGround;
  readonly warm: THREE.SpotLight;
  readonly daylight: THREE.SpotLight;
  readonly bulbs: THREE.MeshStandardMaterial[] = [];
  readonly readout: {canvas: HTMLCanvasElement; texture: THREE.CanvasTexture};
  readonly water: THREE.Mesh;
  readonly stonePhoto: THREE.Texture;
  readonly ready: Promise<void>;
  /** The plain table and wall round the case, as the visitor sees them. */
  readonly outside: THREE.Mesh[] = [];
  private ripples: THREE.Mesh[] = [];
  /** What goes along when a piece of furniture is moved: its stones, and the lamp over it. */
  readonly parts: Record<Piece, THREE.Object3D[]> = {ledge: [], hide: [], log: [], water: [], greens: []};
  /** The small stones and the rock in the wall, which make way for it. */
  readonly lying: (THREE.Mesh | null)[] = []; readonly outcrop: THREE.Mesh; readonly tube: THREE.Object3D[] = [];

  /** `wood`: how large the branch's pictures may be (px). */
  constructor(private wood=Infinity) {
    const g=this.group;
    const black=new THREE.MeshStandardMaterial({color:0x121617,roughness:.3,metalness:.72});
    const steel=new THREE.MeshStandardMaterial({color:0x42494b,roughness:.35,metalness:.9});
    const rock=sandstone();
    this.stonePhoto=rock.userData.photo;
    const frame:Part[]=[];
    const box=(w:number,h:number,d:number,x:number,y:number,z:number,m:THREE.Material=black)=>{
      const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,.003),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;if(m===black)frame.push({mesh,at:mesh.position});else g.add(mesh);return mesh;
    };
    box(TANK.w+.045,.064,TANK.d+.035,0,.011,0);
    // Four rails and a mesh roof, not a solid lid blocking both lamps.
    for(const z of [-TANK.d/2,TANK.d/2])box(TANK.w+.045,.026,.025,0,TANK.h,z);
    for(const x of [-TANK.w/2,TANK.w/2])box(.025,.026,TANK.d,x,TANK.h,0);
    for(const x of [-TANK.w/2,TANK.w/2]) for(const z of [-TANK.d/2,TANK.d/2]) box(.015,TANK.h,.015,x,TANK.h/2,z);
    for(const z of [-TANK.d/2,TANK.d/2]) {box(TANK.w,.019,.012,0,.045,z);box(TANK.w,.02,.018,0,TANK.h-.027,z);}
    // (A flat thing shows one side at a time. Drawn back first and front after, as three.js does with what one sees through, its shader would be looked up anew four times in every picture.)
    const glass=new THREE.MeshPhysicalMaterial({color:0x809ca8,transparent:true,opacity:.07,roughness:.08,metalness:0,side:THREE.DoubleSide,forceSinglePass:true,depthWrite:false});
    for(const x of [-TANK.w/2,TANK.w/2]) {const p=new THREE.Mesh(new THREE.PlaneGeometry(TANK.d,TANK.h-.08),glass);p.rotation.y=Math.PI/2;p.position.set(x,TANK.h/2+.014,0);this.panes.add(p);}
    const front=new THREE.Mesh(new THREE.PlaneGeometry(TANK.w-.023,TANK.h-.08),glass);front.position.set(0,TANK.h/2+.014,TANK.d/2);front.material=glass.clone();(front.material as THREE.MeshPhysicalMaterial).opacity=.015;this.panes.add(front);
    // Ventilation mesh; no solid glass between the internal UVB tube and animal.
    const wire=new THREE.LineBasicMaterial({color:0x252b2e,transparent:true,opacity:.65}), wp:number[]=[];
    for(let x=-TANK.w/2;x<TANK.w/2;x+=.012) wp.push(x,TANK.h-.012,-TANK.d/2,x,TANK.h-.012,TANK.d/2);
    for(let z=-TANK.d/2;z<TANK.d/2;z+=.012) wp.push(-TANK.w/2,TANK.h-.012,z,TANK.w/2,TANK.h-.012,z);
    const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));g.add(new THREE.LineSegments(wg,wire));
    const bg=new THREE.Mesh(new THREE.PlaneGeometry(TANK.w-.021,TANK.h-.06),new THREE.MeshStandardMaterial({color:0x919a91,roughness:1}));bg.position.set(0,TANK.h/2+.007,-TANK.d/2+.004);g.add(bg);
    const sceneryReady=loadPicture('./desert-panorama-v2.webp').then(tex=>{
      tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
      // Its material is left alone: the renderer may still be waiting for its shader.
      g.remove(bg);bg.geometry.dispose();g.add(backdrop(tex));
    });

    const grains=sandGrains();
    // The walked-on sand itself is what shows; no slab above or below it.
    this.sand=new SandGround(sandMaterial(grains),sandMaterial(grains,true));this.ground=this.sand.mesh;g.add(this.ground,this.sand.skirt);
    const addRock=(x:number,y:number,z:number,rx:number,rz:number,h:number,seed:number,solid=true,wear?:(x:number,z:number)=>number)=>{
      const geo=slab(rx,rz,h,seed,wear&&((dx,dz)=>wear(x+dx,z+dz)-y));
      const m=new THREE.Mesh(geo,rock);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);if(solid)this.hard.push({mesh:m,kind:SurfaceKind.Rock});return m;
    };
    // What has been added since the last call belongs to this piece.
    let mark=g.children.length;const own=(piece?:Piece)=>{if(piece)this.parts[piece].push(...g.children.slice(mark));mark=g.children.length;};
    // A layered warm cave and worn stone steps, matching the photograph.
    const warmArch=new THREE.Mesh(archGeometry(.42,.15,.22,.112,.24,5),rock);warmArch.position.set(LEDGE.x,.073,LEDGE.z-.072);warmArch.castShadow=warmArch.receiveShadow=true;g.add(warmArch);this.hard.push({mesh:warmArch,kind:SurfaceKind.Rock});
    const interior=new THREE.MeshStandardMaterial({color:0x372718,roughness:1});
    const caveBack = (arch: THREE.Mesh, width: number, height: number) => {
      const mesh = new THREE.Mesh(caveBackingGeometry(width, height), interior); mesh.name = 'inset-curved-cave-back';
      mesh.position.copy(arch.position); mesh.position.z += .006; mesh.castShadow = mesh.receiveShadow = true;
      g.add(mesh); this.hard.push({mesh, kind: SurfaceKind.Rock});
    };
    caveBack(warmArch, .22, .112);
    addRock(LEDGE.x,.226,LEDGE.z+.048,.253,.168,.049,3,true,ledgeWear);
    addRock(LEDGE.x-.02,.262,LEDGE.z+.025,.232,.147,.025,83,true,ledgeWear);
    addRock(LEDGE.x-.195,.108,LEDGE.z+.155,.085,.098,.045,13);
    const incline=new THREE.Mesh(climbingStoneGeometry(),rock);incline.name='worn-climbing-sandstone';incline.castShadow=incline.receiveShadow=true;g.add(incline);this.hard.push({mesh:incline,kind:SurfaceKind.Rock});
    addRock(LEDGE.x-.13,.191,LEDGE.z-.096,.120,.087,.030,17);own('ledge');
    const coolArch=new THREE.Mesh(archGeometry(.38,.205,.218,.143,.230,41),rock);coolArch.position.set(HIDE.x,.073,HIDE.z-.16);coolArch.castShadow=coolArch.receiveShadow=true;g.add(coolArch);this.hard.push({mesh:coolArch,kind:SurfaceKind.Rock});
    caveBack(coolArch, .218, .143);
    addRock(HIDE.x-.025,.269,HIDE.z-.045,.155,.124,.043,29);
    addRock(HIDE.x+.184,.093,HIDE.z+.058,.069,.078,.029,72);own('hide');
    // Keep decorative stones in the corners and along the panes, clear of the full walking stance.
    const lying=extras(LAYOUT).stones;
    for(const [i,y,rx,rz,h,seed] of [[0,.089,.077,.047,.026,18],[1,.087,.063,.029,.025,67],[2,.092,.072,.052,.034,31],[3,.086,.042,.060,.024,47],[4,.088,.085,.036,.028,53]]){const at=lying[i];this.lying.push(at&&addRock(at.x,y,at.z,rx,rz,h,seed));}own();
    // Two low stones lie on others and leave a gap over the sand; more of the same stone fills it.
    addRock(LEDGE.x-.195,.082,LEDGE.z+.155,.078,.090,.030,13,false);own('ledge');addRock(HIDE.x+.184,.077,HIDE.z+.058,.063,.071,.016,72,false);own('hide');
    const outcrop=this.outcrop=new THREE.Mesh(outcropGeometry(),rock);outcrop.name='seen-only-outcrop';outcrop.castShadow=outcrop.receiveShadow=true;g.add(outcrop);
    const rnd=mulberry32(51);
    // Scatter pebbles of what the sand is made of, leaving most floor clear.
    // Sunk in the sand: a paw has no contact with them, so they must stay low.
    const pebbleCount=Math.round(300*TANK.w*TANK.d), stones=new THREE.IcosahedronGeometry(1,1), pebble=new THREE.InstancedMesh(stones,new THREE.MeshStandardMaterial({roughness:.86}),pebbleCount);
    {const a=stones.attributes.position;for(let k=0;k<a.count;k++){const n=1+.16*Math.sin(a.getX(k)*2.3+1)*Math.sin(a.getY(k)*2.9)+.07*Math.sin(a.getZ(k)*5.1+a.getX(k)*4.3);a.setXYZ(k,a.getX(k)*n,a.getY(k)*n,a.getZ(k)*n);}stones.attributes.normal=a.clone();stones.normalizeNormals();} // worn round
    const mat=new THREE.Matrix4(),q=new THREE.Quaternion(),spots:THREE.Vector3[]=[],tint=new THREE.Color();
    for(let i=0;i<pebbleCount;i++) {const x=(rnd()-.5)*(TANK.w-.04),z=(rnd()-.5)*(TANK.d-.05),r=.0010+rnd()**2*.0034;spots.push(new THREE.Vector3(x,groundHeight(x,z)+r*.28-.0008,z));mat.compose(spots[i],q.setFromEuler(new THREE.Euler(rnd()*.7,rnd()*6.3,rnd()*.7)),new THREE.Vector3(r,r*.55,r*.8));pebble.setMatrixAt(i,mat);
      pebble.setColorAt(i,tint.setHex([0xc79a66,0xb98a58,0xd2b083,0xa97c55,0x93705a,0xc2ab8e,0x7d6a5b][Math.floor(rnd()*7)]).multiplyScalar(.8+rnd()*.35));}
    pebble.receiveShadow=true;g.add(pebble);this.sand.carry(pebble,spots);
    for(const plant of desertPlanting()){
      g.add(plant);const root=rootsOf(plant),flex=plantFlexFor(plant);this.roots.push(root);if(flex)this.plants.push(flex);
      // A cactus does not give way: nothing walks through it. A plain post stands for it, only to be felt.
      const pole=plant.userData.pole as {radius:number;height:number}|undefined;
      if(pole){const post=new THREE.Mesh(new THREE.CylinderGeometry(pole.radius*.9,pole.radius*.95,pole.height,24,4),new THREE.MeshBasicMaterial());post.name='cactus-post';post.position.copy(plant.position);post.position.y+=pole.height/2;post.updateMatrixWorld(true);this.hard.push({mesh:post,kind:SurfaceKind.Rock});}
      // Leaves lie on the sand farther out than the stems stand in it.
      const stem=flex?Math.min(root.r,.016):root.r;this.stands.push({x:root.x,z:root.z,rx:stem,rz:stem});
    }

    // Low stone water dish at the cool end, separated from the food and lamp.
    const profile:THREE.Vector2[]=[];
    for(const [r,y] of [[0,.075],[.078,.075],[.086,.082],[.088,.099],[.078,.105],[.071,.096],[.068,.085],[0,.085]]) profile.push(new THREE.Vector2(r,y));
    own();const bowl=new THREE.Mesh(new THREE.LatheGeometry(profile,64),rock);bowl.position.set(POOL.cx,0,POOL.cz);bowl.scale.z=.72;bowl.castShadow=bowl.receiveShadow=true;g.add(bowl);
    this.hard.push({mesh:bowl,kind:SurfaceKind.Rock});
    this.water=new THREE.Mesh(new THREE.CircleGeometry(.071,64),new THREE.MeshPhysicalMaterial({color:0x4c726a,transparent:true,opacity:.68,roughness:.12,metalness:.1,clearcoat:1}));this.water.rotation.x=-Math.PI/2;this.water.scale.y=.72;this.water.position.set(POOL.cx,WATER_LEVEL,POOL.cz);g.add(this.water);
    for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.018,.019,64),new THREE.MeshBasicMaterial({color:0xe2e5c5,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}));m.rotation.x=-Math.PI/2;m.scale.y=.72;m.position.set(POOL.cx,WATER_LEVEL+.0003,POOL.cz);m.visible=false;g.add(m);this.ripples.push(m);}own('water');

    this.warm=this.lamp(BASK.x,BASK.z+.010,0xffc37d,true);own('ledge');
    this.daylight=this.lamp(HIDE.x+.045,HIDE.z+.125,0xcfeaff,false);own('hide');
    // UVB fluorescent fixture sits inside, above the warm half of the habitat.
    const tubeAt=tubeOver(LEDGE);box(1.00,.013,.032,tubeAt,TANK.h-.026,BACK+.035,steel);
    const uvMat=new THREE.MeshStandardMaterial({color:0xe5f3ff,emissive:0xc9e7ff,emissiveIntensity:.45,roughness:.3});this.bulbs.push(uvMat);
    const tube=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.95,16),uvMat);tube.rotation.z=Math.PI/2;tube.position.set(tubeAt,TANK.h-.032,BACK+.037);g.add(tube);this.tube.push(...g.children.slice(mark));
    const cv=document.createElement('canvas');cv.width=256;cv.height=256;const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;this.readout={canvas:cv,texture:tex};
    box(.088,.107,.023,SIDE-.085,TANK.h-.119,FRONT-.018,black);
    const lcd=new THREE.Mesh(new THREE.PlaneGeometry(.074,.088),new THREE.MeshBasicMaterial({map:tex}));lcd.position.set(SIDE-.085,TANK.h-.119,FRONT-.003);g.add(lcd);this.drawReadout(41,24,34);
    // A simple neutral room and tabletop catch warm and cool reflections.
    const table=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshStandardMaterial({color:0x5b554e,roughness:.82}));table.rotation.x=-Math.PI/2;table.position.y=-.025;table.receiveShadow=true;g.add(table);
    const wall=new THREE.Mesh(new THREE.PlaneGeometry(14,8),new THREE.MeshStandardMaterial({color:0x585753,roughness:1}));wall.position.set(0,3,-3);g.add(wall);this.outside.push(table,wall);
    g.add(new Merged(frame,black));
    this.ready=Promise.all([this.loadLog(),loadPlantReferences(),sceneryReady,rock.userData.ready]).then(()=>{});
  }

  private lamp(x:number,z:number,color:number,basking:boolean) {
    const points=[[.014,.144],[.028,.145],[.030,.105],[.034,.094],[.065,.082],[.086,.056],[.104,.021],[.107,.007]].map(([r,y])=>new THREE.Vector2(r,y));
    const dome=new THREE.Mesh(new THREE.LatheGeometry(points,48),new THREE.MeshStandardMaterial({color:0x11191e,metalness:.88,roughness:.25,side:THREE.DoubleSide}));dome.position.set(x,TANK.h+.013,z);dome.castShadow=true;this.group.add(dome);
    const bm=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2.5,roughness:.5,side:THREE.DoubleSide});this.bulbs.push(bm);
    const bulb=new THREE.Mesh(new THREE.CircleGeometry(.093,64),bm);bulb.rotation.x=Math.PI/2;bulb.position.set(x,TANK.h-.009,z);this.group.add(bulb);
    const hook=new THREE.Mesh(new THREE.TorusGeometry(.014,.0027,8,24),new THREE.MeshStandardMaterial({color:0x11191b,roughness:.3,metalness:.7}));hook.position.set(x,TANK.h+.167,z);this.group.add(hook);
    for(const side of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.0024,.0024,.146,8),new THREE.MeshStandardMaterial({color:0x151a1f,metalness:.7,roughness:.4}));p.position.set(x+side*.075,TANK.h+.057,z-.024);p.rotation.z=side*.48;this.group.add(p);}
    const cable=new THREE.CatmullRomCurve3([new THREE.Vector3(x,TANK.h+.116,z),new THREE.Vector3(x+.014,TANK.h+.13,z-.03),new THREE.Vector3(x+.022,TANK.h+.1,z-.105),new THREE.Vector3(x+.035,TANK.h+.025,-TANK.d/2-.01)]);
    this.group.add(new THREE.Mesh(new THREE.TubeGeometry(cable,20,.0028,6,false),new THREE.MeshStandardMaterial({color:0x080b0e,roughness:.6})));
    const l=new THREE.SpotLight(color,basking?LAMP.warm:LAMP.cool,2,basking?.74:1.05,.75,2);l.position.set(x,TANK.h-.014,z);l.target.position.set(x,.09,z);l.castShadow=true;l.shadow.mapSize.setScalar(2048);l.shadow.bias=-.00012;l.shadow.normalBias=.0009;l.shadow.camera.near=.03;l.shadow.camera.far=2;this.group.add(l,l.target);return l;
  }

  bendPlants(dt: number, contacts: readonly PlantContact[]) {for (const plant of this.plants) plant.update(dt, contacts);}

  private async loadLog() {
    for(const mesh of await loadDriftwood(this.wood)){mesh.position.set(LOG.x,0,LOG.z);this.group.add(mesh);this.parts.log.push(mesh);this.hard.push({mesh,kind:SurfaceKind.Wood});}
  }

  drawReadout(warm:number,cool:number,rh:number) {
    const c=this.readout.canvas.getContext('2d')!;c.fillStyle='#071117';c.fillRect(0,0,256,256);c.textAlign='center';c.fillStyle='#aed8ee';c.font='62px monospace';c.fillText(`${warm.toFixed(1)}°`,128,92);c.font='65px monospace';c.fillText(`${rh.toFixed(0)}%`,128,191);c.font='15px monospace';c.fillText(`COOL ${cool.toFixed(0)}°`,128,232);this.readout.texture.needsUpdate=true;
  }
  ripple(amount:number) {for(let i=0;i<this.ripples.length;i++){this.ripples[i].visible=amount>0;this.ripples[i].scale.set(1+i*.63,.72*(1+i*.63),1);(this.ripples[i].material as THREE.MeshBasicMaterial).opacity=amount*.19/(i+1);}}
}
