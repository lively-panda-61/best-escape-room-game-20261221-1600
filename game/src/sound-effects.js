// Tiny synthesized WebAudio sounds: clicks, dial turns, unlock chimes and
// the escape arpeggio. No audio files, created lazily on first interaction.
let audioContext = null;
let muted = false;

export function setSoundMuted(nextMuted) {
  muted = nextMuted;
  return muted;
}

export function isSoundMuted() {
  return muted;
}

function ensureContext() {
  if (!audioContext && typeof window !== 'undefined' && window.AudioContext) {
    audioContext = new window.AudioContext();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(frequency, startOffset, duration, type = 'sine', gainValue = 0.12) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playClickSound() { tone(660, 0, 0.07, 'triangle', 0.08); }
export function playDialTurnSound() { tone(340, 0, 0.09, 'square', 0.05); tone(510, 0.05, 0.08, 'square', 0.04); }
export function playWrongSound() { tone(180, 0, 0.22, 'sawtooth', 0.06); tone(150, 0.1, 0.26, 'sawtooth', 0.05); }
export function playUnlockSound() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.34, 'sine', 0.12)); }
export function playBloomSound() { [392, 587, 880, 1175].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.1)); }
export function playEscapeSound() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.6, 'sine', 0.13)); }
