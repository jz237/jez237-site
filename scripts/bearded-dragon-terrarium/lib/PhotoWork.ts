/** What the worker is sent: first how large the picture is, then its strips, and what is written on it goes along with the last one. */
export type Told = {width: number; height: number} | {strip: Uint8ClampedArray<ArrayBuffer>; y: number; rows: number} | {type: string; quality: number; mark?: ImageBitmap; at?: [number, number]};

/** The graphics card counts its rows from below, pictures from above. */
export function upright(strip: Uint8ClampedArray<ArrayBuffer>, width: number, rows: number) {
  const line = width * 4, keep = new Uint8ClampedArray(line);
  for (let a = 0, b = rows - 1; a < b; a++, b--) {keep.set(strip.subarray(a * line, a * line + line)); strip.copyWithin(a * line, b * line, b * line + line); strip.set(keep, b * line);}
  return strip;
}

/** In a worker of its own: puts a picture together from the strips the graphics card gave, and packs it (see Picture.ts). */
const here = globalThis as unknown as {document?: unknown; WorkerGlobalScope?: unknown; onmessage: ((e: MessageEvent<Told>) => void) | null; postMessage(m: unknown): void};
if (here.WorkerGlobalScope && !here.document) {
  let canvas: OffscreenCanvas, c: OffscreenCanvasRenderingContext2D;
  here.onmessage = e => {
    const m = e.data;
    if ('width' in m) {canvas = new OffscreenCanvas(m.width, m.height); c = canvas.getContext('2d', {alpha: false})!; return;}
    if ('strip' in m) {c.putImageData(new ImageData(upright(m.strip, canvas.width, m.rows), canvas.width, m.rows), 0, canvas.height - m.y - m.rows); return;}
    if (m.mark) c.drawImage(m.mark, ...m.at!);
    canvas.convertToBlob({type: m.type, quality: m.quality}).then(blob => here.postMessage(blob), () => here.postMessage(null));
  };
}
