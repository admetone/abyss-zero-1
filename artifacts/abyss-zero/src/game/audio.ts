let ctx: AudioContext | null = null;

export function playSound(name: 'click' | 'swipe' | 'gameover' | 'victory') {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const [from, to, duration, type] = {
      click: [660, 440, 0.07, 'triangle'],
      swipe: [220, 520, 0.18, 'sine'],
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
