let ctx: AudioContext | null = null;

let noise: AudioBuffer | undefined;
function whoosh(audio: AudioContext) {
  const t = audio.currentTime;
  if (!noise) {
    noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.2), audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const source = audio.createBufferSource();
  source.buffer = noise;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.7;
  filter.frequency.setValueAtTime(1600, t);
  filter.frequency.exponentialRampToValueAtTime(320, t + 0.18);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.105, t + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(t);
}

export function playSound(name: 'click' | 'swipe' | 'gameover' | 'victory') {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (name === 'swipe') return whoosh(ctx);
    const [from, to, duration, type] = {
      click: [660, 440, 0.07, 'triangle'],
      gameover: [180, 40, 1.4, 'sawtooth'],
      victory: [330, 990, 1.3, 'triangle'],
    }[name] as [number, number, number, OscillatorType];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + duration);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Audio is optional.
  }
}
