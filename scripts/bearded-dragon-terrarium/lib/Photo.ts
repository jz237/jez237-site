import type {DesertTerrarium} from '../main';

/** Widest or highest a photograph may be (px), and the most points a phone or an ordinary screen's graphics card is asked for. */
const LONGEST = 3840, POINTS = 9.2e6, POINTS_SMALL = 4.6e6;
/** The card goes away by itself after this long (ms). */
const STAY = 14000;

/** How large a photograph of a window of this size is: twice as fine as the screen or finer, as far as the graphics card goes. */
export function photoSize(width: number, height: number, shown: number, most: number, small = false) {
  // `shown`: how many points the screen itself has per CSS pixel.
  const long = Math.max(width, height), ratio = Math.min(Math.max(2 * shown, 2560 / long), LONGEST / long, most / long, Math.sqrt((small ? POINTS_SMALL : POINTS) / (width * height)));
  return {ratio, width: Math.max(1, Math.floor(width * ratio)), height: Math.max(1, Math.floor(height * ratio))};
}

/** bearded-dragon-2026-12-26-14.05.09.jpg */
export function photoName(at: Date) {
  const two = (n: number) => String(n).padStart(2, '0');
  return `bearded-dragon-${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}-${two(at.getHours())}.${two(at.getMinutes())}.${two(at.getSeconds())}.jpg`;
}

/** Takes a photograph of what is shown now, without the controls, finer than the screen could show it. */
export class Photo {
  private card?: HTMLElement;
  private url = '';
  private timer = 0;
  private busy = false;

  constructor(private app: DesertTerrarium) {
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
      let picture = this.expose(1);
      // Too much for this graphics card: once more, smaller.
      if (!picture) picture = this.expose(.6);
      if (!picture) return app.say('This device could not take the picture.');
      const blob = await new Promise<Blob | null>(done => picture.toBlob(done, 'image/jpeg', .93));
      picture.width = picture.height = 1;
      if (blob) this.show(blob); else app.say('This device could not take the picture.');
    } finally {this.busy = false;}
  }

  /** One large picture, and everything back to the screen's own size before the screen is shown again. */
  private expose(share: number): HTMLCanvasElement | null {
    const {app} = this, {renderer, post, habitat} = app, gl = renderer.getContext(), canvas = renderer.domElement, w = innerWidth, h = innerHeight;
    const most = Math.min(renderer.capabilities.maxTextureSize, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), gl.getParameter(gl.MAX_VIEWPORT_DIMS)[0]);
    const size = photoSize(w, h, Math.min(devicePixelRatio, 2) * share, Math.floor(most * share), app.modest), {settings} = post;
    const was = {ratio: renderer.getPixelRatio(), samples: post.samples, ao: settings.ao, bloom: settings.bloom, grain: settings.grain, taps: post.taps};
    const lamps = [habitat.warm, habitat.daylight], shadow = lamps.map(l => l.shadow.mapSize.x);
    const resize = (ratio: number) => {renderer.setPixelRatio(ratio); renderer.setSize(w, h); post.setSize(w, h, ratio);};
    const cast = (sizes: number[]) => lamps.forEach((l, i) => {if (l.shadow.mapSize.x === sizes[i]) return; l.shadow.map?.dispose(); l.shadow.map = null; l.shadow.mapSize.setScalar(sizes[i]);});
    const out = document.createElement('canvas');
    try {
      while (gl.getError()) {/* what came before is not ours */}
      const samples = app.modest ? 2 : 4; if (post.samples !== samples) post.setSamples(samples);
      settings.ao = settings.bloom = true; settings.grain = .018; post.taps = 200; habitat.sand.fine = true; habitat.sand.dense = !app.modest;
      cast(lamps.map(() => app.modest ? 2048 : Math.min(4096, renderer.capabilities.maxTextureSize)));
      resize(size.ratio); app.drawPose(app.simulationClock.alpha);
      if (gl.isContextLost() || gl.getError() === gl.OUT_OF_MEMORY || canvas.width < size.width - 2) return null;
      out.width = canvas.width; out.height = canvas.height;
      const c = out.getContext('2d'); if (!c) return null;
      c.drawImage(canvas, 0, 0); this.sign(c, out.width, out.height);
      return out;
    } finally {
      if (post.samples !== was.samples) post.setSamples(was.samples);
      Object.assign(settings, {ao: was.ao, bloom: was.bloom, grain: was.grain}); post.taps = was.taps; app.setSand();
      cast(shadow); resize(was.ratio); app.drawPose(app.simulationClock.alpha);
      // The long moment says nothing about how fast this screen is.
      app.quality.resetWindow();
    }
  }

  private sign(c: CanvasRenderingContext2D, w: number, h: number) {
    const size = Math.max(11, Math.min(w, h) * .0125);
    c.font = `500 ${size}px 'DM Sans', system-ui, sans-serif`; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
    c.shadowColor = '#0009'; c.shadowBlur = size * .35; c.fillStyle = '#fff6e8b8'; c.fillText('jez237.com', w - size * 1.5, h - size * 1.4);
  }

  private show(blob: Blob) {
    const file = new File([blob], photoName(new Date()), {type: 'image/jpeg'});
    this.close(true); this.url = URL.createObjectURL(blob);
    const card = this.card = document.createElement('aside'), img = new Image(), row = document.createElement('div');
    card.id = 'snap'; card.className = 'off'; card.setAttribute('aria-label', 'Your photo'); img.src = this.url; img.alt = 'The photo just taken'; img.onclick = () => this.close();
    const button = (text: string, act: () => void, kind = '') => {const b = document.createElement('button'); b.textContent = text; b.className = kind; b.onclick = act; row.append(b); return b;};
    button('Save', () => {const a = document.createElement('a'); a.href = this.url; a.download = file.name; document.body.append(a); a.click(); a.remove(); this.stay(2500);});
    if (navigator.canShare?.({files: [file]})) button('Share', () => {clearTimeout(this.timer); navigator.share({files: [file], title: 'Bearded dragon'}).then(() => this.close(), () => this.stay());});
    button('✕', () => this.close(), 'shut').setAttribute('aria-label', 'Close');
    card.append(img, row); document.body.append(card);
    card.onpointerenter = () => clearTimeout(this.timer); card.onpointerleave = e => {if (e.pointerType === 'mouse') this.stay(5000);};
    void card.offsetWidth; card.classList.remove('off'); this.stay();
  }
  private stay(ms = STAY) {clearTimeout(this.timer); this.timer = window.setTimeout(() => this.close(), ms);}

  /** Puts the card away; false if there is none. */
  close(now = false) {
    const {card, url} = this; clearTimeout(this.timer); if (!card) return false;
    this.card = undefined; card.classList.add('off');
    // (A download that has just begun still needs the address.)
    if (now) card.remove(); else setTimeout(() => card.remove(), 320);
    setTimeout(() => URL.revokeObjectURL(url), 20000);
    return true;
  }
}
