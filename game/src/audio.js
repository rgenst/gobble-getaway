// Tiny WebAudio bleeps: gobbles, thuds and a victory trill, no audio files.
let context = null;

function ensureContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, duration, type = 'sine', gain = 0.08, slideTo = null) {
  try {
    const ctx = ensureContext();
    const oscillator = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    volume.gain.setValueAtTime(gain, ctx.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    oscillator.connect(volume).connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Sound is decoration; a silent browser still plays the game.
  }
}

export const sound = {
  gobble() { tone(420, 0.12, 'square', 0.05, 240); },
  corn() { tone(880, 0.1, 'sine', 0.07, 1320); },
  dash() { tone(300, 0.16, 'sawtooth', 0.04, 620); },
  hit() { tone(160, 0.25, 'square', 0.09, 70); },
  knife() { tone(1500, 0.08, 'triangle', 0.05, 500); },
  caught() { tone(220, 0.5, 'sawtooth', 0.08, 55); },
  escaped() { tone(523, 0.16); setTimeout(() => tone(659, 0.16), 120); setTimeout(() => tone(784, 0.3), 240); },
};
