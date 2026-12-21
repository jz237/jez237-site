import * as T from 'three';
// Build embeds only reviewed assets. The editable development version
// resolves the same paths under its loopback origin.
export const assets = globalThis.__collection || {};
export const url = (file) => assets[file] || 'assets/' + file;
export async function binary(file) {
  const src = url(file);
  if (!src.startsWith('data:')) return (await fetch(src)).arrayBuffer();
  const raw = atob(src.slice(src.indexOf(',') + 1)),
    bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes.buffer;
}
export async function surfaces() {
  const tex = new T.TextureLoader();
  const load = async (name) => {
    const t = await tex.loadAsync(url(name + '.jpg'));
    t.colorSpace = T.NoColorSpace;
    t.anisotropy = 4;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  };
  const [strata, grit, cirrus] = await Promise.all([load('strata'), load('grit'), load('cirrus')]);
  cirrus.wrapT = T.ClampToEdgeWrapping;
  return { strata, grit, cirrus };
}
