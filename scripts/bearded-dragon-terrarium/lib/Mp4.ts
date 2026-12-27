/**
 * The smallest writer of MP4 files that the clip needs: one H.264 film, and one
 * AAC sound if there is any. Everything about the file stands before the
 * pictures ("fast start"), so that it can be shown while it is still arriving.
 */
export interface Piece {data: Uint8Array; key: boolean; /** When it is shown (µs). */ at: number}
export interface FilmSound {rate: number; channels: number; /** AudioSpecificConfig. */ config: Uint8Array; /** Packets of 1024 samples each, the first beginning with the film. */ packets: Uint8Array[]}
export interface Film {
  width: number; height: number;
  /** AVCDecoderConfigurationRecord, as the encoder gives it. */
  avcC: Uint8Array;
  colour?: {primaries?: string | null; transfer?: string | null; matrix?: string | null; fullRange?: boolean | null};
  /** In the order in which they are decoded; the first is a key picture. */
  pieces: Piece[];
  /** When the last picture ends (µs, on the same clock). */
  end: number;
  sound?: FilmSound | null;
  made?: Date;
}

/** Ticks per second of the film and of its pictures. */
const TICKS = 90000;
/** Samples in a packet of AAC. */
export const PACKET = 1024;
/** Names of WebCodecs for the numbers of ISO/IEC 23091-2. */
const PRIMARIES: Record<string, number> = {bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12};
const TRANSFER: Record<string, number> = {bt709: 1, smpte170m: 6, linear: 8, 'iec61966-2-1': 13, pq: 16, hlg: 18};
const MATRIX: Record<string, number> = {rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9};

type Bytes = ArrayLike<number>;
const u16 = (...v: number[]) => v.flatMap(x => [x >> 8 & 255, x & 255]);
const u32 = (...v: number[]) => v.flatMap(x => [x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255]);
const text = (s: string) => [...s].map(c => c.charCodeAt(0));
const zeros = (n: number) => new Array<number>(n).fill(0);
function join(parts: Bytes[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0;
  for (const p of parts) {out.set(p, at); at += p.length;}
  return out;
}
const box = (type: string, ...parts: Bytes[]) => {const body = join(parts); return join([u32(body.length + 8), text(type), body]);};
/** A box with a version and flags. */
const full = (type: string, flags: number, ...parts: Bytes[]) => box(type, u32(flags), ...parts);
/** Equal neighbours counted together: [how many, what] and so on. */
function runs(values: number[]) {
  const out: number[][] = [];
  for (const v of values) {const last = out[out.length - 1]; if (last && last[1] === v) last[0]++; else out.push([1, v]);}
  return out;
}
/** A descriptor of ISO/IEC 14496-1; all of ours are shorter than 128 bytes. */
const descriptor = (tag: number, ...parts: Bytes[]) => {const body = join(parts); return join([[tag, body.length], body]);};
const UPRIGHT = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

export function mp4(film: Film): Uint8Array<ArrayBuffer> {
  const {pieces, sound, width, height} = film, start = pieces.reduce((t, p) => Math.min(t, p.at), Infinity);
  if (!pieces.length || !pieces[0].key) throw new Error('A film begins with a key picture');
  const tick = (us: number) => Math.round((us - start) * TICKS / 1e6), length = Math.max(tick(film.end), 1);
  // Shown at `shown`, decoded at `decoded`: the same, unless the encoder has put pictures out of their order.
  const shown = pieces.map(p => tick(p.at)), decoded = [...shown].sort((a, b) => a - b);
  for (let i = 1; i < decoded.length; i++) if (decoded[i] <= decoded[i - 1]) throw new Error('Two pictures at the same time');
  const late = Math.max(...shown.map((t, i) => decoded[i] - t)), lasts = decoded.map((t, i) => Math.max(1, (decoded[i + 1] ?? length) - t));
  const made = Math.floor((film.made ?? new Date()).getTime() / 1000) + 2082844800;

  // Pictures and sound take turns, a second or so of each: whoever plays it needs both at the same time.
  interface Chunk {data: Uint8Array[]; sound: boolean}
  const chunks: Chunk[] = []; let packet = 0;
  const heard = (until: number) => {
    const data: Uint8Array[] = [];
    while (sound && packet < sound.packets.length && packet * PACKET / sound.rate * TICKS < until) data.push(sound.packets[packet++]);
    if (data.length) chunks.push({data, sound: true});
  };
  for (let i = 0; i < pieces.length;) {
    let j = i + 1; while (j < pieces.length && !pieces[j].key) j++;
    chunks.push({data: pieces.slice(i, j).map(p => p.data), sound: false}); heard(j < pieces.length ? decoded[j] : Infinity); i = j;
  }

  const table = (own: Chunk[], places: number[]) => {
    const sizes = own.flatMap(c => c.data.map(d => d.length)), per: number[][] = [];
    own.forEach((c, i) => {if (c.data.length !== per[per.length - 1]?.[1]) per.push([i + 1, c.data.length, 1]);});
    return [full('stsc', 0, u32(per.length, ...per.flat())), full('stsz', 0, u32(0, sizes.length, ...sizes)), full('stco', 0, u32(places.length, ...places))];
  };
  const track = (id: number, span: number, scale: number, kind: string, name: string, head: Uint8Array, stbl: Uint8Array[], from: number) => {
    const picture = kind === 'vide';
    return box('trak',
      full('tkhd', 3, u32(made, made, id, 0, length, 0, 0), u16(0, picture ? 0 : 1, picture ? 0 : 0x100, 0), UPRIGHT, u32(picture ? width * 65536 : 0, picture ? height * 65536 : 0)),
      // Said in so many words even when it is nothing: some players take it that every sound begins with a piece to be left out.
      box('edts', full('elst', 0, u32(1, length, from, 0x10000))),
      box('mdia', full('mdhd', 0, u32(made, made, scale, span), u16(0x55c4, 0)), full('hdlr', 0, u32(0), text(kind), zeros(12), text(name + '\0')),
        box('minf', head, box('dinf', full('dref', 0, u32(1), full('url ', 1))), box('stbl', ...stbl))));
  };
  const front = (offset: number) => {
    const places = {film: [] as number[], sound: [] as number[]};
    for (const c of chunks) {places[c.sound ? 'sound' : 'film'].push(offset); for (const d of c.data) offset += d.length;}
    const c = film.colour, code = (names: Record<string, number>, name?: string | null) => names[name ?? ''] ?? 2;
    const colour = c ? [box('colr', text('nclx'), u16(code(PRIMARIES, c.primaries), code(TRANSFER, c.transfer), code(MATRIX, c.matrix)), [c.fullRange ? 128 : 0])] : [];
    const avc1 = box('avc1', zeros(6), u16(1), zeros(16), u16(width, height), u32(0x480000, 0x480000, 0), u16(1), zeros(32), u16(24, 0xffff), box('avcC', film.avcC), ...colour, box('pasp', u32(1, 1)));
    const times = runs(lasts), shifts = runs(shown.map((t, i) => t - decoded[i] + late)), keys = pieces.flatMap((p, i) => p.key ? [i + 1] : []);
    const tracks = [track(1, decoded[decoded.length - 1] + lasts[lasts.length - 1], TICKS, 'vide', 'Picture', full('vmhd', 1, zeros(8)), [
      full('stsd', 0, u32(1), avc1), full('stts', 0, u32(times.length, ...times.flat())), ...late ? [full('ctts', 0, u32(shifts.length, ...shifts.flat()))] : [],
      full('stss', 0, u32(keys.length, ...keys)), ...table(chunks.filter(c => !c.sound), places.film)], late)];
    if (sound?.packets.length) {
      const {rate, channels, config, packets} = sound, bits = Math.round(packets.reduce((n, p) => n + p.length, 0) * 8 / (packets.length * PACKET / rate));
      const esds = full('esds', 0, descriptor(3, u16(2), [0], descriptor(4, [0x40, 0x15, 0, 24, 0], u32(bits, bits), descriptor(5, config)), descriptor(6, [2])));
      const mp4a = box('mp4a', zeros(6), u16(1), zeros(8), u16(channels, 16, 0, 0), u32(rate * 65536), esds);
      tracks.push(track(2, packets.length * PACKET, rate, 'soun', 'Sound', full('smhd', 0, zeros(4)), [
        full('stsd', 0, u32(1), mp4a), full('stts', 0, u32(1, packets.length, PACKET)), ...table(chunks.filter(c => c.sound), places.sound)], 0));
    }
    return join([box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41')),
      box('moov', full('mvhd', 0, u32(made, made, TICKS, length, 0x10000), u16(0x100, 0), zeros(8), UPRIGHT, zeros(24), u32(tracks.length + 1)), ...tracks)]);
  };
  // How long the front is does not depend on what stands in it, so its own length can be written into it.
  const size = front(0).length + 8, body = chunks.flatMap(c => c.data);
  return join([front(size), u32(body.reduce((n, d) => n + d.length, 8)), text('mdat'), ...body]);
}
