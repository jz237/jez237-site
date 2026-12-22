import { ORDER } from '@/lib/mechanics';
import type { Build, Drive } from '@/lib/dyno';

export class EngineAudio {
  private context?: AudioContext;
  private node?: AudioWorkletNode;
  private loading?: Promise<void>;
  private wanted = false;
  private volume = 0.42;
  private previous = 0;

  async enable() {
    this.wanted = true;
    const context = (this.context ??= new AudioContext({ latencyHint: 'interactive' }));
    try {
      await context.resume();
      // This small JS file is emitted as a same-origin worklet by Vite.
      await (this.loading ??= context.audioWorklet.addModule(
        new URL('./v8-sound.js', import.meta.url),
      ));
      if (!this.wanted || this.context !== context) return;
      if (!this.node) {
        this.node = new AudioWorkletNode(context, 'v8-sound', {
          numberOfInputs: 0,
          outputChannelCount: [2],
          processorOptions: { order: ORDER },
        });
        this.node.connect(context.destination);
      }
      this.start();
    } catch (error) {
      if (this.context !== context) return;
      this.dispose();
      throw error;
    }
  }
  start(cranking = false) {
    this.node?.port.postMessage({ start: true, cranking });
  }
  setVolume(value: number) {
    this.volume = value;
  }
  update(
    time: number,
    drive: Drive,
    build: Build,
    playing: boolean,
    position: { pan: number; depth: number },
  ) {
    if (!this.node || !this.wanted || time - this.previous < 16) return;
    this.previous = time;
    this.node.port.postMessage({
      step: {
        ...position,
        rpm: drive.rpm,
        pinion: drive.pinion,
        ignition: drive.ignition,
        mode: drive.mode,
        seconds: drive.seconds,
        throttle: drive.throttle,
        build,
        volume: playing && !document.hidden ? this.volume : 0,
      },
    });
  }
  visibility() {
    if (!this.context || !this.wanted) return;
    if (document.hidden) void this.context.suspend();
    else void this.context.resume();
  }
  dispose() {
    this.wanted = false;
    this.node?.disconnect();
    this.previous = 0;
    void this.context?.close();
    this.context = this.node = this.loading = undefined;
  }
}
