// Synthesised room sounds: no audio files, everything is an oscillator
// or filtered noise shaped to feel like brass, rust and water.
let context = null;

function ensureContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, seconds, type, gain, slideTo) {
  const ctx = ensureContext();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

export function playClick() { tone(1400, 0.06, 'square', 0.03, 900); }
export function playClunk() { tone(140, 0.22, 'sine', 0.16, 70); tone(420, 0.1, 'triangle', 0.05, 200); }
export function playBuzz() { tone(160, 0.28, 'sawtooth', 0.05, 150); }
export function playDialTurn() { tone(700, 0.09, 'triangle', 0.06, 500); setTimeout(() => tone(980, 0.07, 'triangle', 0.05), 70); }
export function playDrain() { tone(300, 1.1, 'sine', 0.07, 90); tone(520, 0.8, 'sine', 0.03, 180); }
export function playBell() {
  tone(392, 2.4, 'sine', 0.14);
  tone(587, 1.8, 'sine', 0.06);
  tone(784, 1.2, 'sine', 0.04);
}
