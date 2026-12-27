// Runs on the audio thread: hands on what is being played, some 40 ms at a time.
registerProcessor('ear', class extends AudioWorkletProcessor {
  constructor() {super(); this.n = 0; this.from = 0; this.data = new Int16Array(4096); this.on = true; this.port.onmessage = () => {this.on = false;};}
  process([[left, right = left]]) {
    const {data} = this, n = left?.length ?? 128;
    if (!this.n) this.from = currentFrame;
    for (let i = 0; i < n; i++, this.n += 2) if (left) {data[this.n] = Math.max(-1, Math.min(1, left[i])) * 32767; data[this.n + 1] = Math.max(-1, Math.min(1, right[i])) * 32767;}
    if (this.n >= data.length) {this.port.postMessage({from: this.from, data}, [data.buffer]); this.data = new Int16Array(4096); this.n = 0;}
    return this.on;
  }
});
