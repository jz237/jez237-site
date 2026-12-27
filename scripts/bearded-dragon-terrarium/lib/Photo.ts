import type {DesertTerrarium} from '../main';
import {card, fileName, mark} from './Card';
import {castAt} from './ShadowMap';
import {packed, plate} from './Picture';

/** Widest or highest a photograph may be (px), and the most points a phone or an ordinary screen's graphics card is asked for. */
const LONGEST = 3840, POINTS = 9.2e6, POINTS_SMALL = 4.6e6;

/** How large a photograph of a window of this size is: twice as fine as the screen or finer, as far as the graphics card goes. */
export function photoSize(width: number, height: number, shown: number, most: number, small = false) {
  // `shown`: how many points the screen itself has per CSS pixel.
  const long = Math.max(width, height), ratio = Math.min(Math.max(2 * shown, 2560 / long), LONGEST / long, most / long, Math.sqrt((small ? POINTS_SMALL : POINTS) / (width * height)));
  return {ratio, width: Math.max(1, Math.floor(width * ratio)), height: Math.max(1, Math.floor(height * ratio))};
}

export const photoName = (at: Date) => fileName(at, 'jpg');

/** Takes a photograph of what is shown now, without the controls, finer than the screen could show it. */
export class Photo {
  private busy = false;
  /** What is being drawn just now is a photograph, not a picture for the screen. */
  exposing = false;

  constructor(private app: DesertTerrarium) {
    app.ahead.add(() => app.post.preparePhoto());
    document.getElementById('photo')!.onclick = () => void this.take();
    addEventListener('keydown', e => {if (e.key.toLowerCase() === 'p' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) void this.take();});
  }

  async take() {
    if (this.busy) return;
    this.busy = true;
    const {app} = this;
    try {
      app.sound.shutter();
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {const f = document.createElement('div'); f.id = 'shutter'; f.onanimationend = () => f.remove(); document.body.append(f);}
      // Too much for this graphics card: once more, smaller.
      const blob = await this.expose(1) ?? await this.expose(.6);
      if (blob) this.show(blob); else app.say('This device could not take the picture.');
    } finally {this.busy = false;}
  }

  /**
   * One large picture. It is drawn beside the screen, which goes on showing its
   * last one meanwhile, and everything is as before when the next is drawn.
   */
  private expose(share: number): Promise<Blob | null> {
    const {app} = this, {renderer, post, habitat} = app, gl = renderer.getContext(), w = innerWidth, h = innerHeight;
    if (gl.isContextLost()) return Promise.resolve(null);
    const most = Math.min(renderer.capabilities.maxTextureSize, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), gl.getParameter(gl.MAX_VIEWPORT_DIMS)[0]);
    const {settings} = post, size = photoSize(w, h, Math.min(devicePixelRatio, 2), most, app.modest); size.width = Math.max(1, Math.floor(size.width * share)); size.height = Math.max(1, Math.floor(size.height * share));
    const was = {samples: post.samples, ao: settings.ao, bloom: settings.bloom, grain: settings.grain, taps: post.taps, width: post.width, height: post.height};
    const lamps = [habitat.warm, habitat.daylight], shadow = lamps.map(l => l.shadow.mapSize.x), cast = (sizes: number[]) => lamps.forEach((l, i) => castAt(l, sizes[i]));
    const out = plate(size.width, size.height); this.exposing = true;
    try {
      const samples = app.modest ? 2 : 4; if (post.samples !== samples) post.setSamples(samples);
      settings.ao = settings.bloom = true; settings.grain = .018; post.taps = 200; habitat.sand.fine = true; habitat.sand.dense = !app.modest;
      cast(lamps.map(() => app.modest ? 2048 : Math.min(4096, renderer.capabilities.maxTextureSize)));
      post.setSize(size.width, size.height, 1); post.out = out; app.drawPose(app.simulationClock.alpha);
      return packed(renderer, out, {mark: mark(size.width, size.height)}, () => out.dispose());
    } finally {
      post.out = null; if (post.samples !== was.samples) post.setSamples(was.samples);
      Object.assign(settings, {ao: was.ao, bloom: was.bloom, grain: was.grain}); post.taps = was.taps; app.setSand();
      cast(shadow); post.setSize(was.width, was.height, 1);
      // The long moment says nothing about how fast this screen is.
      app.quality.resetWindow(); this.exposing = false;
    }
  }

  private show(blob: Blob) {card.show(new File([blob], photoName(new Date()), {type: 'image/jpeg'}));}

  /** Puts the card away; false if there is none. */
  close() {return card.close();}
}
