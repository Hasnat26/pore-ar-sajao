// Tiny synthesized sound effects (no audio files). Safe to call anywhere; silent if WebAudio is missing.

let ctx = null;

function context() {
  if (ctx) return ctx;
  const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

/** Call from a tap handler so later sounds are allowed to play. */
export function unlock() {
  context()?.resume?.();
}

function tone(freq, start, length, volume = 0.18, type = 'sine') {
  const c = context();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = c.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

/** Rising major arpeggio. */
export function chime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.35));
}

/** Soft blip when a word lights up. */
export function pop() {
  tone(880, 0, 0.12, 0.12, 'triangle');
}
