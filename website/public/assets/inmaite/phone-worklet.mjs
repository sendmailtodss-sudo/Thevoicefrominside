// Send up to 25 seconds of mono PCM to the page in short blocks.
class PhoneInput extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Int16Array(1600);
    this.used = 0;
    this.remaining = 25 * sampleRate;
    this.port.onmessage = () => {
      this.flush();
      this.remaining = 0;
      this.port.postMessage(null);
    };
  }

  flush() {
    if (!this.used) return;
    const block = this.buffer.slice(0, this.used);
    this.port.postMessage(block, [block.buffer]);
    this.used = 0;
  }

  process(inputs) {
    const samples = inputs[0]?.[0];
    if (!samples || !this.remaining) return true;
    for (const sample of samples) {
      this.buffer[this.used++] = Math.max(-32768, Math.min(32767, sample * 32768));
      if (this.used === this.buffer.length) this.flush();
      if (--this.remaining === 0) {
        this.flush();
        this.port.postMessage(null);
        break;
      }
    }
    return true;
  }
}

registerProcessor('phone-input', PhoneInput);
