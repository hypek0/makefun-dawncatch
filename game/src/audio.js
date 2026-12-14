// Tiny WebAudio harbour sounds, synthesised — no audio files to load.

let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}

export const sfx = {
  cast() { tone(520, 0.35, 'sine', 0.06, 180); },
  splash() { tone(220, 0.18, 'triangle', 0.08, 90); },
  bite() { tone(880, 0.12, 'square', 0.05); setTimeout(() => tone(1174, 0.16, 'square', 0.05), 110); },
  reelTick() { tone(1400, 0.03, 'square', 0.015); },
  snap() { tone(300, 0.3, 'sawtooth', 0.09, 60); },
  landed() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 120)); },
  coin() { tone(1568, 0.14, 'sine', 0.06, 2093); },
  gull() { tone(1100, 0.4, 'sine', 0.025, 760); },
};
