// Capture a little of the music at the playhead. The reverse groove is real PCM
// in reverse order, so the gesture scrubs piano and percussion already in the song.
export function makeTurntable(context, original, offset, musicBus) {
  const rate = original.sampleRate;
  const length = Math.min(original.length, Math.round(rate * .36));
  const start = Math.min(original.length - length, Math.max(0, Math.floor(offset * rate)));
  const slices = [1, -1].map(direction => {
    const buffer = context.createBuffer(original.numberOfChannels, length, rate);
    for (let channel=0; channel<original.numberOfChannels; channel++) {
      const target = buffer.getChannelData(channel);
      const source = original.getChannelData(channel);
      for (let i=0; i<length; i++) {
        const envelope = Math.min(1, i/(rate*.012), (length-1-i)/(rate*.012));
        const index = start + (direction>0 ? i : length-1-i);
        target[i] = source[index] * envelope;
      }
    }
    return buffer;
  });
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 7600;
  const wet = context.createGain();
  wet.gain.value = 1;
  filter.connect(wet).connect(context.destination);
  const now = context.currentTime;
  musicBus.gain.setTargetAtTime(0, now, .024);
  const sources = new Set();
  let current, currentDirection, disposed = false;
  function head(direction) {
    const source = context.createBufferSource();
    source.buffer = slices[direction > 0 ? 0 : 1];
    source.loop = true;
    source.connect(filter);
    sources.add(source);
    source.onended = () => { sources.delete(source); source.disconnect(); };
    source.start();
    return source;
  }
  const brake = head(1);
  brake.playbackRate.setValueAtTime(1, now);
  brake.playbackRate.exponentialRampToValueAtTime(.045, now+.25);
  brake.stop(now+.27);
  let timer;
  function rest() {
    if (!current) return;
    current.stop(context.currentTime+.014);
    current=null;
  }
  return {
    move(direction, speed) {
      if (disposed) return;
      if (currentDirection !== direction || !current) {
        rest();
        current = head(direction);
        currentDirection = direction;
      }
      current.playbackRate.setTargetAtTime(Math.min(3.7, Math.max(.22, speed)),context.currentTime,.015);
      filter.frequency.setTargetAtTime(Math.min(8900,1700+speed*1600),context.currentTime,.025);
      clearTimeout(timer);
      timer=setTimeout(rest,90);
    },
    release() {
      if (disposed) return;
      disposed = true; clearTimeout(timer);
      const t = context.currentTime;
      wet.gain.setTargetAtTime(0,t,.008);
      musicBus.gain.setTargetAtTime(1,t,.025);
      for (const source of sources) {try {source.stop(t+.045);} catch {}}
      setTimeout(()=>{wet.disconnect();filter.disconnect();},65);
    }
  };
}
