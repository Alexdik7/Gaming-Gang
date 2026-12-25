// Alle Töne entstehen aus WebAudio, keine Dateien. Plopps nach Abschnitt 9 des Masterprompts, dazu eine leise Marimba-Schleife.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => 440 * 2 ** ((n - 69) / 12), nt = s => N[s[0]] + (+s[1] + 1) * 12;
const MEL = ['E5 . G5 . A5 G5 E5 . D5 . E5 . C5 . . .', 'E5 . G5 . A5 C6 A5 G5 E5 . D5 . D5 E5 . .', 'F5 . A5 . C6 A5 F5 . A5 G5 . E5 . C5 . .', 'D5 . G5 . B5 A5 G5 D5 E5 . D5 . . . G4 .', '. . C5 . E5 . G5 . A5 . G5 . E5 . D5 .', '. . A4 . C5 . E5 . G5 . E5 . D5 C5 . .', 'F5 . . A5 . . C6 . A5 . F5 . E5 . D5 .', 'G5 . . D5 . . G5 . A5 . B5 . C6 . . .'].map(s => s.split(' ')), BAS = ['C3', 'A2', 'F2', 'G2', 'C3', 'A2', 'F2', 'G2'], CH = [['C4', 'E4', 'G4'], ['C4', 'E4', 'A4'], ['C4', 'F4', 'A4'], ['D4', 'G4', 'B4']];
export class Audio {
  constructor(set) { this.set = set; this.ctx = null; this.v = 0; this.last = {}; this.ch = 0; this.pt = -9; this.pops = 0; }
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !this.hold) this.ctx.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(), m = c.createDynamicsCompressor(); m.threshold.value = -14; const out = c.createGain(); out.gain.value = .82; m.connect(out); out.connect(c.destination); /* Luft nach oben, sonst knackst es im dichten Kampf */ this.gS = c.createGain(); this.gM = c.createGain(); this.gS.connect(m); this.gM.connect(m); this.vol(); const b = this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.step = 0; this.next = c.currentTime + .1;
  }
  vol() { if (this.ctx) { this.gS.gain.value = this.set.snd ? .8 : 0; this.gM.gain.value = this.set.snd && this.set.mus ? .2 : 0; } }
  pause(p) { this.hold = p; if (this.ctx) p ? this.ctx.suspend() : this.ctx.resume(); }
  tone(f, d, ty = 'sine', v = .3, to = 0, at = 0, out = this.gS) { const c = this.ctx; if (!c || this.v > 36) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); this.v++; o.onended = () => this.v--; }
  noise(d, v = .3, f = 1200, to = 0, ty = 'lowpass', at = 0, out = this.gS) { const c = this.ctx; if (!c || this.v > 36) return; const t = c.currentTime + at, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; q.type = ty; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .02); this.v++; s.onended = () => this.v--; }
  pop(lastLayer) {
    const c = this.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime, d = t - this.pt; if (d < .04 || this.pops >= 6) return; if (d > .24) this.ch = 0; else if (d <= .16) this.ch = Math.min(8, this.ch + 1); this.pt = t;
    const k = 1.05 ** this.ch * (.97 + Math.random() * .06), o = c.createOscillator(), g = c.createGain(), q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 2400; o.frequency.setValueAtTime(320 * k, t); o.frequency.exponentialRampToValueAtTime(510 * k, t + .025); o.frequency.exponentialRampToValueAtTime(235 * k, t + .075); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .095); o.connect(q).connect(g).connect(this.gS); o.start(t); o.stop(t + .11); this.pops++; o.onended = () => this.pops--; if (lastLayer) this.noise(.03, .1, 2600, 900, 'bandpass', .03);
  }
  play(n, o = {}) {
    const c = this.ctx; if (!c || c.state !== 'running') return; const now = c.currentTime; if (now - (this.last[n] ?? -9) < (GAP[n] ?? .05)) return; this.last[n] = now; const T = (...a) => this.tone(...a), Z = (...a) => this.noise(...a), r = .95 + Math.random() * .1;
    switch (n) {
      case 'tap': T(720, .05, 'triangle', .16, 980); break; case 'no': T(210, .1, 'triangle', .2, 150); T(160, .12, 'triangle', .18, 120, .08); break; case 'grab': T(420, .06, 'triangle', .16, 640); break;
      case 'build': T(330, .11, 'triangle', .34, 130); Z(.05, .22, 900, 300); T(980, .05, 'sine', .08, 0, .05); break;
      case 'up': T(1046, .09, 'triangle', .2); T(1568, .16, 'triangle', .2, 0, .08); T(2093, .12, 'sine', .07, 0, .14); break;
      case 'big': [523, 659, 784, 1046, 1318].forEach((f, i) => T(f, .22, 'triangle', .2, 0, i * .07)); Z(.5, .06, 3000, 7000, 'highpass', .2); break;
      case 'sell': [1318, 1568, 1976].forEach((f, i) => T(f, .08, 'sine', .14, 0, i * .05)); Z(.08, .1, 1500, 600); break;
      case 'nuss': T(620 * r, .04, 'square', .07, 380); Z(.025, .13, 1900, 900, 'bandpass'); break; case 'trommel': T(150 * r, .12, 'sine', .42, 75); Z(.03, .1, 500); break; case 'glut': Z(.22, .1, 700, 1800, 'bandpass'); T(110, .14, 'sine', .25, 60); break;
      case 'wurf': T(300 * r, .1, 'sine', .08, 560); break; case 'boeller': Z(.13, .34, 700, 160); T(120 * r, .14, 'sine', .3, 52); break; case 'gross': Z(.34, .42, 900, 90); T(96, .3, 'sine', .5, 38); break; case 'rakete': Z(.2, .12, 900, 2600, 'bandpass'); break;
      case 'eis': T(2100 * r, .09, 'sine', .09, 2700); T(3150 * r, .06, 'sine', .05, 0, .02); break; case 'frost': Z(.12, .07, 5200, 2600, 'highpass'); T(1760 * r, .1, 'sine', .05, 1300); break; case 'splitter': [2637, 3136, 2349].forEach((f, i) => T(f * r, .07, 'sine', .07, 0, i * .02)); break;
      case 'start': T(392, .1, 'triangle', .22); T(523, .1, 'triangle', .22, 0, .09); T(784, .2, 'triangle', .24, 0, .18); break; case 'ende': [523, 659, 784].forEach((f, i) => T(f, .16, 'triangle', .2, 0, i * .08)); T(1046, .3, 'sine', .14, 0, .24); break;
      case 'leck': T(260, .24, 'sine', .4, 90); Z(.12, .12, 400); break; case 'klang': for (let i = 0; i < (o.n || 4); i++) { T(140, .3, 'sine', .5, 60, i * .5); T(523 * 1.25 ** i, .3, 'triangle', .16, 0, i * .5); } break; case 'winter': Z(1.2, .16, 1800, 5200, 'bandpass'); [1568, 1318, 1046, 880].forEach((f, i) => T(f, .5, 'sine', .11, 0, i * .12)); break;
      case 'regen': [784, 988, 1175, 1568].forEach((f, i) => T(f, .12, 'triangle', .15, 0, i * .05)); Z(1.1, .07, 1400, 2600, 'bandpass', .1); break; case 'salve': T(180, .3, 'sawtooth', .09, 700); Z(.6, .16, 500, 3000, 'bandpass'); break;
      case 'sieg': [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => T(f, .3, 'triangle', .24, 0, i * .12)); break; case 'verloren': [523, 466, 392, 294].forEach((f, i) => T(f, .32, 'triangle', .22, 0, i * .2)); break;
    }
  }
  // Marimba-Schleife: wird vorausgeplant, damit sie auch bei ruckelnden Bildern sauber läuft
  tick(on, busy) {
    const c = this.ctx; if (!c || c.state !== 'running' || !this.set.mus || !this.set.snd || !on) { this.idle = true; return; } if (this.idle || this.next < c.currentTime - .3) { this.next = c.currentTime + .08; this.idle = false; } const S = 60 / 112 / 4;
    while (this.next < c.currentTime + .22) { const i = this.step++, b = (i >> 4) % 8, k = i % 16, at = this.next - c.currentTime, M = (f, v, d = .28) => { this.tone(f, d, 'sine', v, 0, at, this.gM); this.tone(f * 4, .06, 'sine', v * .3, 0, at, this.gM); }, m = MEL[b][k]; if (m !== '.') M(hz(nt(m)), .5); if (k % 8 === 0 || k === 6 || k === 14) this.tone(hz(nt(BAS[b])), .26, 'triangle', .5, 0, at, this.gM); if (k % 4 === 2) for (const q of CH[b % 4]) M(hz(nt(q)), .12, .16); if (k % 2 || busy) this.noise(.03, k % 4 === 2 ? .12 : .06, 7000, 0, 'highpass', at, this.gM); if (busy && k % 8 === 4) this.tone(170, .1, 'sine', .4, 90, at, this.gM); this.next += S; }
  }
}
const GAP = { nuss: .07, wurf: .08, trommel: .08, boeller: .09, gross: .16, rakete: .1, eis: .09, frost: .09, splitter: .1, glut: .15, leck: .25, no: .2 };
