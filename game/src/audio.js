// Summit Current sound: river noise, cast whoosh, bite plip and catch chime, all synthesized.

let ctx = null;
let riverGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  // looping filtered noise stands in for the mountain river
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.03 * white) / 1.03; data[i] = last * 3.2; }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 720;
  riverGain = ctx.createGain(); riverGain.gain.value = 0.05;
  src.connect(filter).connect(riverGain).connect(ctx.destination);
  src.start();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export function playCast() { tone(900, 0.35, 'sine', 0.05, 240); }
export function playPlip() { tone(620, 0.16, 'sine', 0.14, 180); }
export function playBite() { tone(1180, 0.12, 'triangle', 0.16); tone(1560, 0.14, 'triangle', 0.16, null, 0.1); }
export function playReelTick() { tone(2200, 0.03, 'square', 0.02); }
export function playSnap() { tone(1400, 0.22, 'sawtooth', 0.12, 120); }
export function playCatch() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.13, null, i * 0.11)); }
export function playCoin() { tone(1320, 0.1, 'square', 0.06); tone(1760, 0.16, 'square', 0.06, null, 0.08); }
