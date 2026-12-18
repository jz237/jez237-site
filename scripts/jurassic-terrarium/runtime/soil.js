// Planting and contact use the visible triangles. The habitat's original
// bilinear field remains useful for pathfinding, erosion and water masks.
import { DataTexture, RedFormat, FloatType, Vector4, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { forestFloor, width } from './litter.js';

export function floorMaterial(ctx) {
  const pixels = window.__jtTopsoil || forestFloor();
  delete window.__jtTopsoil;
  const tex = new DataTexture(pixels, width, width);
  tex.name = 'Jurassic ground cover';
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = ctx.quality?.tier === 0 ? 2 : 4;
  tex.needsUpdate = true;
  ctx.uniforms.uJtTurf.value = tex;
}

export function groundY(ctx, x, z, n) {
  const ground = ctx.modules.terrain;
  const g = ground.grid;
  const fx = Math.min(g.segX - 1e-7, Math.max(0, (x - g.x0) / g.dx)),
    fz = Math.min(g.segZ - 1e-7, Math.max(0, (z - g.z0) / g.dz));
  const i = Math.floor(fx),
    j = Math.floor(fz),
    u = fx - i,
    v = fz - j;
  const k = j * g.nx + i,
    first = k * 3 + 1,
    last = first + 3 * g.nx,
    p = g.pos;
  const a = p[first],
    b = p[first + 3],
    c = p[last],
    d = p[last + 3];
  const across = ground.mesh.geometry.index.array[6 * (j * g.segX + i) + 2] === k + g.nx + 1;
  const bend = a - b - c + d;
  if (n) {
    const dx = b - a + (across ? u < v : u + v > 1) * bend;
    const dz = c - a + (across ? u >= v : u + v > 1) * bend;
    n.set(-dx / g.dx, 1, -dz / g.dz).normalize();
  }
  return a + (b - a) * u + (c - a) * v + bend * (across ? Math.min(u, v) : Math.max(0, u + v - 1));
}

export function groundRoots(ctx) {
  const plants = ctx.modules.vegetation;
  for (const kind of ['grass', 'flowers', 'reeds', 'cattails']) {
    const g = plants?.[kind]?.geometry,
      roots = g?.attributes.aRoot;
    if (!roots?.isInstancedBufferAttribute) continue;
    // Match blade and seedhead roots, including under the water line.
    const buried = kind === 'grass' ? 0.004 : kind === 'flowers' ? 0.003 : 0.005;
    const count = Math.min(roots.count, g.instanceCount);
    for (let i = 0; i < count; i++) {
      const x = roots.getX(i),
        z = roots.getZ(i);
      roots.setY(i, groundY(ctx, x, z) - buried);
    }
    roots.needsUpdate = true;
  }
}

// Share one single-channel copy of the actual vertices for all projected
// contact, shade and track meshes. Only the weather field changes over time.
export function surfaceUniforms(ctx) {
  const g = ctx.modules.terrain.grid;
  const values = new Float32Array(g.nx * g.nz);
  for (let i = 0; i < values.length; i++) values[i] = g.pos[3 * i + 1];
  const tex = new DataTexture(values, g.nx, g.nz, RedFormat, FloatType);
  tex.needsUpdate = true;
  const { uTerrainTex, uGroundTex, uFieldMin, uFieldSize, uWaterLevel } = ctx.uniforms;
  return {
    uTerrainTex,
    uGroundTex,
    uFieldMin,
    uFieldSize,
    uWaterLevel,
    uMeshY: { value: tex },
    uCells: { value: new Vector4(g.x0, g.z0, 1 / g.dx, 1 / g.dz) },
  };
}

export const surfaceShader = `
uniform sampler2D uGroundTex,uTerrainTex,uMeshY;
uniform vec2 uFieldMin,uFieldSize;
uniform vec4 uCells;
uniform float uWaterLevel;
float jtSoil(vec2 pos) {
  vec2 p=clamp((pos-uCells.xy)*uCells.zw,vec2(0.),vec2(textureSize(uMeshY,0)-ivec2(1))-.0001);
  ivec2 uv=ivec2(floor(p));
  float a=texelFetch(uMeshY,uv,0).r;
  float b=texelFetchOffset(uMeshY,uv,0,ivec2(1,0)).r;
  float c=texelFetchOffset(uMeshY,uv,0,ivec2(0,1)).r;
  float d=texelFetchOffset(uMeshY,uv,0,ivec2(1,1)).r;
  vec2 f=fract(p);
  float crossWeight=abs(a-d)<abs(b-c) ? min(f.x,f.y) : max(0.,f.x+f.y-1.);
  float y=a+(b-a)*f.x+(c-a)*f.y+(a-b-c+d)*crossWeight;
  vec2 field=clamp((pos-uFieldMin)/uFieldSize,0.,1.);
  float snow=texture2D(uGroundTex,field).x;
  if(snow>.0001) {
    vec2 slope=vec2(mix(b-a,d-c,f.y),mix(c-a,d-b,f.x))*uCells.zw;
    float dry=smoothstep(uWaterLevel-.01,uWaterLevel+.04,y)*(1.-texture2D(uTerrainTex,field).y);
    y+=min(1.2,snow)*.05*(.3+.7*smoothstep(.45,.9,inversesqrt(1.+dot(slope,slope))))*dry;
  }
  return y;
}
`;
