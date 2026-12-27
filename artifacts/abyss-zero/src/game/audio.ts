let ctx: AudioContext | null = null;

let swipeBuffer: AudioBuffer | undefined;
let swipeLoad: Promise<void> | undefined;
let gameOverBuffer: AudioBuffer | undefined;
let gameOverLoad: Promise<void> | undefined;
let clickBuffer: AudioBuffer | undefined;
let clickLoad: Promise<void> | undefined;

/** Fetch and decode the tap sound once so buttons answer without waiting. */
export function preloadClickSound() {
  if (clickLoad) return clickLoad;
  clickLoad = fetch(`${import.meta.env.BASE_URL}sounds/click.mp3`)
    .then((response) => {
      if (!response.ok) throw new Error('Click sound could not be loaded');
      return response.arrayBuffer();
    })
    .then((data) => {
      ctx ??= new AudioContext();
      return ctx.decodeAudioData(data);
    })
    .then((buffer) => {
      clickBuffer = buffer;
    })
    .catch(() => {
      // Keep the generated tick as a fallback if the asset is unavailable.
    });
  return clickLoad;
}

/** Fetch and decode the swipe once so each swipe can start without waiting. */
export function preloadSwipeSound() {
  if (swipeLoad) return swipeLoad;
  swipeLoad = fetch(`${import.meta.env.BASE_URL}sounds/card-swipe.mp3`)
    .then((response) => {
      if (!response.ok) throw new Error('Swipe sound could not be loaded');
      return response.arrayBuffer();
    })
    .then((data) => {
      ctx ??= new AudioContext();
      return ctx.decodeAudioData(data);
    })
    .then((buffer) => {
      swipeBuffer = buffer;
    })
    .catch(() => {
      // Keep the generated whoosh as a fallback if the asset is unavailable.
    });
  return swipeLoad;
}

/** Fetch and decode the short death cue before it is needed during a run. */
export function preloadGameOverSound() {
  if (gameOverLoad) return gameOverLoad;
  gameOverLoad = fetch(`${import.meta.env.BASE_URL}sounds/game-over.mp3`)
    .then((response) => {
      if (!response.ok) throw new Error('Game-over sound could not be loaded');
      return response.arrayBuffer();
    })
    .then((data) => {
      ctx ??= new AudioContext();
      return ctx.decodeAudioData(data);
    })
    .then((buffer) => {
      gameOverBuffer = buffer;
    })
    .catch(() => {
      // Keep the generated death cue as a fallback if the asset is unavailable.
    });
  return gameOverLoad;
}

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
  filter.frequency.setValueAtTime(2600, t);
  filter.frequency.exponentialRampToValueAtTime(360, t + 0.17);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.12, t + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(t);
}

/** One soft tone with its own envelope, `delay` seconds from now. */
function tone(audio: AudioContext, from: number, to: number, delay: number, length: number, level: number) {
  const t = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}

export type Sound = 'click' | 'swipe' | 'sonar' | 'heartbeat' | 'gameover' | 'victory';

export function playSound(name: Sound) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    // Before the first tap the clock is frozen; queued beats would all burst out at once.
    if (name === 'heartbeat') {
      if (ctx.state !== 'running') return;
      tone(ctx, 110, 55, 0, 0.14, 0.11);
      tone(ctx, 95, 50, 0.2, 0.16, 0.07);
      return;
    }
    if (name === 'sonar') {
      // A ping and its fainter echo off the trench wall.
      tone(ctx, 1180, 1120, 0.15, 1.1, 0.075);
      tone(ctx, 1180, 1120, 0.6, 0.9, 0.025);
      return;
    }
    if (name === 'swipe') {
      if (swipeBuffer) {
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = swipeBuffer;
        gain.gain.value = 0.9;
        source.connect(gain).connect(ctx.destination);
        source.start();
      } else {
        void preloadSwipeSound();
        whoosh(ctx);
      }
      return;
    }
    if (name === 'gameover') {
      if (gameOverBuffer) {
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = gameOverBuffer;
        gain.gain.value = 0.75;
        source.connect(gain).connect(ctx.destination);
        source.start(0, 0, Math.min(gameOverBuffer.duration, 2));
      } else {
        void preloadGameOverSound();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 1.4);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.4);
      }
      return;
    }
    if (name === 'click') {
      if (clickBuffer) {
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = clickBuffer;
        gain.gain.value = 0.35;
        source.connect(gain).connect(ctx.destination);
        source.start();
        return;
      }
      void preloadClickSound();
    }
    const [from, to, duration, type] = {
      click: [660, 440, 0.07, 'triangle'],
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
