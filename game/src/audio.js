// Lantern Clash — all sound is synthesized with WebAudio, no audio files.
// One clear job: turn game events into short oscillator / noise blips.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol, lowpass) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  jab()   { noise(0.07, 0.5, 1800); tone(180, 0.08, 'sine', 0.5, 70); },
  kick()  { noise(0.11, 0.6, 1200); tone(120, 0.12, 'sine', 0.6, 45); },
  block() { tone(880, 0.06, 'square', 0.16, 660); tone(1320, 0.05, 'square', 0.1); },
  whiff() { noise(0.09, 0.18, 3200); },
  jump()  { tone(300, 0.1, 'sine', 0.18, 520); },
  special(){ noise(0.28, 0.4, 2600); tone(520, 0.28, 'sawtooth', 0.14, 180); },
  hit()   { noise(0.09, 0.55, 900); tone(90, 0.1, 'sine', 0.55, 40); },
  ko()    { tone(392, 0.5, 'triangle', 0.4); tone(523, 0.7, 'triangle', 0.35, 523); tone(784, 0.9, 'triangle', 0.3); },
  round() { tone(196, 0.35, 'triangle', 0.4, 196); tone(294, 0.5, 'triangle', 0.3, 294); },
  select(){ tone(660, 0.07, 'square', 0.2); tone(990, 0.09, 'square', 0.18); },
};
