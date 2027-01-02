// Klänge und ruhige Begleitmusik, alles live erzeugt (eigene Tonfolgen)
import { opt } from './save.js';
let c, aus, rausch, hall; const r = Math.random;
export function wecken() {
  if (c) { if (c.state !== 'running') c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { }
  c = new A(); aus = c.createGain(); aus.gain.value = .7; aus.connect(c.destination); rausch = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  hall = c.createConvolver(); const h = c.createBuffer(2, c.sampleRate * 2.4, c.sampleRate); for (let k = 0; k < 2; k++) { const e = h.getChannelData(k); for (let i = 0; i < e.length; i++) e[i] = (r() * 2 - 1) * (1 - i / e.length) ** 3; } hall.buffer = h; const hg = c.createGain(); hg.gain.value = .5; hall.connect(hg).connect(aus);
}
const puff = (f, q, l, v, art = 'bandpass', zu = f) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = rausch; b.type = art; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(40, zu), t + l); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + l); s.connect(b).connect(g).connect(aus); s.start(t, r() * .6, l + .02); };
const pling = (f, l, v, art = 'sine', zu = f, wo = aus, t = c.currentTime) => { const o = c.createOscillator(), g = c.createGain(); o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(zu, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(wo); o.start(t); o.stop(t + l + .05); };
const ART = { stein: [1500, 1.2], erde: [420, .8], holz: [640, 2.4], laub: [2600, .6], sand: [1900, .5], schnee: [1100, .5], glas: [3600, 3] };
export function ton(k, art = 'stein') {
  if (!c || !opt.ton || c.state !== 'running') return; const [f, q] = ART[art] || ART.stein, z = .9 + r() * .2;
  if (k === 'schlag') { puff(f * z, q, .07, .28); if (art === 'stein' || art === 'glas') pling(900 * z, .05, .04, 'triangle', 500); }
  else if (k === 'bruch') { puff(f * z, q, .2, .55, 'bandpass', f * .4); puff(f * .5, 1, .13, .4); if (art === 'glas') for (let i = 0; i < 4; i++) pling(2200 + r() * 2400, .25, .05, 'sine', 1800, hall); }
  else if (k === 'setz') { puff(f * .7 * z, q, .09, .5); pling(170 * z, .09, .25, 'sine', 90); }
  else if (k === 'tritt') puff(f * .55 * z, q * .8, .075, .1);
  else if (k === 'nimm') pling(620 * z, .1, .07, 'sine', 980);
  else if (k === 'wasser') puff(700, .8, .35, .3, 'lowpass', 250);
  else if (k === 'landung') puff(200, .7, .14, .5, 'lowpass', 80);
  else if (k === 'tipp') pling(700, .05, .07, 'triangle', 900);
  else if (k === 'nein') pling(190, .12, .1, 'triangle', 140);
}
let warte = 6, akk = 0; const LAGE = [[0, 7, 14, 16], [-4, 3, 8, 15], [-2, 5, 12, 14], [-7, 0, 9, 16]], LEITER = [0, 2, 4, 7, 9, 12, 14, 16];
export function musik(dt, { tag = 1, tief = 0 } = {}) {
  if (!c || !opt.musik || c.state !== 'running') return; warte -= dt; if (warte > 0) return; warte = tief ? 11 : 8; const g = tief ? 110 : tag > .5 ? 196 : 164.8, A = LAGE[akk++ % 4], t = c.currentTime;
  for (const n of A) { const o = c.createOscillator(), v = c.createGain(), f = c.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = g / 2 * 2 ** (n / 12); o.detune.value = r() * 8 - 4; f.type = 'lowpass'; f.frequency.value = 700; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.022, t + 3); v.gain.linearRampToValueAtTime(0, t + 9.5); o.connect(f).connect(v).connect(hall); o.start(t); o.stop(t + 10); }
  if (r() < .75) { let p = r() * 5 | 0, s = t + 1 + r(); for (let i = 3 + r() * 4 | 0; i > 0; i--) { pling(g * 2 * 2 ** (LEITER[p] / 12), 2.2, .035, 'sine', g * 2 * 2 ** (LEITER[p] / 12), hall, s); p = Math.max(0, Math.min(7, p + (r() * 5 | 0) - 2)); s += [.5, 1, 1, 1.5][r() * 4 | 0]; } }
}
