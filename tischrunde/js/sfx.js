// Kleine Synth-Geräusche per WebAudio (keine Dateien). sfx.on = false schaltet stumm.
let ac = null;
const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
function tone(f, d, type = 'sine', vol = .12, at = 0, slide = 0) {
  const a = ctx(); if (!a || !sfx.on) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
}
export const sfx = {
  on: true,
  wake() { ctx(); try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { } },
  tap() { tone(520 + Math.random() * 40, .06, 'triangle', .08); },
  hold() { tone(340, .07, 'square', .05); tone(510, .08, 'square', .05, .05); },
  roll() { for (let i = 0; i < 7; i++) tone(160 + Math.random() * 260, .05, 'square', .05, i * .055); },
  score(big) { tone(523, .1, 'triangle', .1); tone(659, .1, 'triangle', .1, .08); tone(784, .18, 'triangle', .1, .16); if (big) tone(1047, .3, 'triangle', .1, .26); },
  card() { tone(900, .03, 'square', .05); tone(260, .07, 'triangle', .09, .02, -80); },
  draw() { tone(300, .05, 'triangle', .07, 0, 120); },
  mau() { tone(660, .1, 'square', .07); tone(880, .1, 'square', .07, .1); tone(660, .16, 'square', .07, .2); },
  zero() { tone(220, .18, 'sawtooth', .05, 0, -90); },
  turn() { tone(660, .09, 'sine', .1); tone(880, .14, 'sine', .1, .09); },
  tick() { tone(880, .04, 'square', .04); },
  go() { tone(392, .09, 'triangle', .1); tone(523, .09, 'triangle', .1, .1); tone(784, .2, 'triangle', .12, .2); },
  stop() { tone(700, .12, 'square', .08); tone(350, .3, 'square', .08, .12); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .2, 'triangle', .1, i * .13)); }
};
