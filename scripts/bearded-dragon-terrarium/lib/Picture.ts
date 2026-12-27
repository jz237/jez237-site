import * as THREE from 'three';
import {upright, type Told} from './PhotoWork';

/** The most bytes fetched from the graphics card at a time: some 3 ms of a phone. */
const STRIP = 6e6;

/** Something small drawn over the picture, its upper left corner there (px). */
export interface Mark {canvas: HTMLCanvasElement; x: number; y: number}
export interface Packing {type?: string; quality?: number; mark?: Mark}

/** Draws into what `packed` can read: a target of plain colours, as the screen has them. */
export const plate = (width: number, height: number) => new THREE.WebGLRenderTarget(width, height, {depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter});

/**
 * A picture that has just been drawn into `from` (see `plate`), as a file. The
 * page does not wait for the graphics card, nor pack the picture itself: the
 * card copies it aside when it has finished, a strip at a time is fetched, and
 * a worker puts them together. Null if the card had no room for it or was lost.
 * `from` can be thrown away or drawn into again when `copied` is called.
 */
export async function packed(renderer: THREE.WebGLRenderer, from: THREE.WebGLRenderTarget, {type = 'image/jpeg', quality = .93, mark}: Packing = {}, copied = () => {}): Promise<Blob | null> {
  const {width, height} = from, gl = renderer.getContext() as WebGL2RenderingContext, rows = Math.max(1, Math.min(height, Math.floor(STRIP / (width * 4))));
  const strips: {y: number; rows: number; buffer: WebGLBuffer}[] = [], was = renderer.getRenderTarget();
  renderer.setRenderTarget(from);
  for (let y = 0; y < height; y += rows) {
    const n = Math.min(rows, height - y), buffer = gl.createBuffer(); if (!buffer) break;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer); gl.bufferData(gl.PIXEL_PACK_BUFFER, width * n * 4, gl.STREAM_READ); gl.readPixels(0, y, width, n, gl.RGBA, gl.UNSIGNED_BYTE, 0); strips.push({y, rows: n, buffer});
  }
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); renderer.setRenderTarget(was); copied();
  /** Until the card has done all it was told: false if it is lost or takes for ever. */
  const idle = async () => {
    for (let round = 0; round < 3; round++) {
      const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), {frame} = renderer.info.render; if (!fence) return false;
      gl.flush();
      try {
        for (const from = performance.now();;) {
          await new Promise(go => setTimeout(go, 3));
          const s = gl.clientWaitSync(fence, 0, 0); if (s === gl.ALREADY_SIGNALED || s === gl.CONDITION_SATISFIED) break;
          if (s === gl.WAIT_FAILED || gl.isContextLost() || performance.now() - from > 15000) return false;
        }
      } finally {gl.deleteSync(fence);}
      // (If the next picture has been begun meanwhile, whoever asks for something now waits for that as well.)
      if (renderer.info.render.frame === frame) break;
    }
    return !gl.isContextLost();
  };
  let work: Pack | null = null;
  try {
    for (const {y, rows, buffer} of strips) {
      const strip = new Uint8ClampedArray(width * rows * 4);
      if (!await idle()) return null;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, strip); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      // A card without room for all this draws nothing and leaves the strip empty. (Asked for its errors it would hold up the page until it has finished everything.)
      if (!strip[3] || !strip[strip.length - 1]) return null;
      (work ??= packing(width, height)).add(strip, y, rows);
    }
    return await work!.done(type, quality, mark);
  } catch (e) {console.warn(e); return null;}
  finally {for (const s of strips) gl.deleteBuffer(s.buffer); work?.close();}
}

interface Pack {add(strip: Uint8ClampedArray<ArrayBuffer>, y: number, rows: number): void; done(type: string, quality: number, mark?: Mark): Promise<Blob | null>; close(): void}

/** In a worker, or in the page where a worker cannot draw (Safari before 16.4). */
function packing(width: number, height: number): Pack {
  let able = false; try {able = !!new OffscreenCanvas(1, 1).getContext('2d');} catch {/* then not */}
  if (able) try {
    const worker = new Worker(new URL('./PhotoWork.ts', import.meta.url), {type: 'module'}), tell = (m: Told, move: Transferable[] = []) => worker.postMessage(m, move);
    let end: (b: Blob | null) => void; const ended = new Promise<Blob | null>(go => {end = go;});
    worker.onmessage = e => end(e.data); worker.onerror = e => {e.preventDefault(); end(null);};
    tell({width, height});
    return {
      add: (strip, y, rows) => tell({strip, y, rows}, [strip.buffer]),
      async done(type, quality, mark) {const m = mark && await createImageBitmap(mark.canvas); tell({type, quality, mark: m, at: mark && [mark.x, mark.y]}, m ? [m] : []); return ended;},
      close: () => worker.terminate(),
    };
  } catch {/* then here */}
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; const c = canvas.getContext('2d', {alpha: false})!;
  return {
    add: (strip, y, rows) => c.putImageData(new ImageData(upright(strip, width, rows), width, rows), 0, height - y - rows),
    done(type, quality, mark) {if (mark) c.drawImage(mark.canvas, mark.x, mark.y); return new Promise(go => canvas.toBlob(go, type, quality));},
    close() {canvas.width = canvas.height = 1;},
  };
}
