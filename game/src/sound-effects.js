// sound-effects.js — every sound is synthesized with WebAudio: clicks, the
// padlock snap, keypad beeps, the cat's purr, and the Peacock Waltz itself,
// whose four melody notes are the safe code sung aloud.

export function createSoundEngine() {
  let ctx = null;
  let enabled = true;
  let waltzTimer = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      ctx = new AudioCtor();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, startIn, duration, type = 'sine', volume = 0.16) {
    const audio = ensureContext();
    if (!audio || !enabled) return;
    const t0 = audio.currentTime + startIn;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  function noiseBurst(startIn, duration, volume = 0.12) {
    const audio = ensureContext();
    if (!audio || !enabled) return;
    const t0 = audio.currentTime + startIn;
    const buffer = audio.createBuffer(1, audio.sampleRate * duration, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const gain = audio.createGain();
    gain.gain.value = volume;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start(t0);
  }

  // The waltz: a lilting 3/4 loop whose downbeats sing 1 · 1 · 4 · 5.
  const WALTZ = [
    [523.25, 659.25, 783.99], // C E G — "one"
    [523.25, 659.25, 783.99], // C E G — "one"
    [698.46, 880.0, 1046.5], //  F A C — "four"
    [783.99, 987.77, 1174.66], // G B D — "five"
  ];

  function playWaltzBar(bar) {
    const notes = WALTZ[bar % WALTZ.length];
    tone(notes[0] / 2, 0, 0.62, 'triangle', 0.14);
    tone(notes[0], 0, 0.58, 'sine', 0.15);
    tone(notes[1], 0.34, 0.4, 'sine', 0.1);
    tone(notes[2], 0.68, 0.4, 'sine', 0.1);
    noiseBurst(0, 0.05, 0.02); // gramophone crackle
  }

  return {
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      if (!enabled) this.stopWaltz();
      return enabled;
    },
    unlockAudio() { ensureContext(); },
    play(event) {
      if (!enabled) return;
      switch (event) {
        case 'click': tone(660, 0, 0.07, 'triangle', 0.08); break;
        case 'tick': tone(920, 0, 0.05, 'square', 0.045); break;
        case 'beep': tone(1244, 0, 0.11, 'sine', 0.11); break;
        case 'panel-open': tone(440, 0, 0.12, 'triangle', 0.09); tone(660, 0.07, 0.12, 'triangle', 0.09); break;
        case 'denied': tone(196, 0, 0.2, 'sawtooth', 0.07); tone(185, 0.12, 0.24, 'sawtooth', 0.07); break;
        case 'unlock':
          noiseBurst(0, 0.09, 0.16);
          tone(784, 0.05, 0.22, 'triangle', 0.14);
          tone(1046.5, 0.16, 0.34, 'triangle', 0.14);
          break;
        case 'reveal': tone(880, 0, 0.2, 'sine', 0.11); tone(1318.5, 0.12, 0.3, 'sine', 0.11); break;
        case 'purr':
          for (let i = 0; i < 6; i++) tone(58, i * 0.13, 0.11, 'sine', 0.2);
          break;
        case 'escape':
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
            tone(f, i * 0.14, 0.5, 'triangle', 0.15));
          break;
        case 'reset': tone(392, 0, 0.14, 'triangle', 0.09); break;
        default: break;
      }
    },
    startWaltz() {
      if (!enabled || waltzTimer) return;
      let bar = 0;
      playWaltzBar(bar++);
      waltzTimer = setInterval(() => playWaltzBar(bar++), 1360);
    },
    stopWaltz() {
      if (waltzTimer) clearInterval(waltzTimer);
      waltzTimer = null;
    },
  };
}
