// Musik: kleine Schritt-Sequenzen (Melodie, Bass, Akkordfläche), im Voraus auf die WebAudio-Uhr gelegt. Eigene Stücke je Stimmung.
import { audio } from '../engine.js';
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { if (!n || n === '-') return 0; const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
const seq = s => s.trim().split(/\s+/).map(hz);
// bpm, Schritt = Achtel. lead/bass gleich lang (oder Bass kürzer → wiederholt)
const TRACKS = {
  town: { bpm: 104, wave: 'triangle', lead: seq('E5 - G5 A5 G5 - E5 D5  C5 - E5 G5 E5 - D5 -  F5 - A5 C6 A5 - F5 E5  D5 - G5 F5 E5 D5 C5 -'), bass: seq('C3 - G3 - C3 - G3 -  A2 - E3 - A2 - E3 -  F2 - C3 - F2 - C3 -  G2 - D3 - G2 - B2 -') },
  route: { bpm: 128, wave: 'square', lead: seq('G4 - D5 - G5 F#5 E5 D5  E5 - C5 - E5 D5 C5 B4  A4 - C5 E5 A5 - G5 E5  F#5 - D5 - F#5 A5 G5 -'), bass: seq('G2 G3 G2 G3 G2 G3 G2 G3  C3 C4 C3 C4 C3 C4 C3 C4  A2 A3 A2 A3 A2 A3 A2 A3  D3 D4 D3 D4 D3 D4 D3 D4') },
  city: { bpm: 96, wave: 'triangle', lead: seq('A4 - C5 E5 - D5 C5 -  B4 - D5 G5 - F5 E5 -  C5 - E5 A5 - G5 E5 -  D5 E5 D5 B4 A4 - - -'), bass: seq('A2 - E3 A3 A2 - E3 -  G2 - D3 G3 G2 - D3 -  F2 - C3 F3 F2 - C3 -  E2 - B2 E3 E2 - G#2 -') },
  battle: { bpm: 156, wave: 'sawtooth', lead: seq('A4 A4 C5 A4 E5 A4 C5 E5  G4 G4 B4 G4 D5 G4 B4 D5  F4 F4 A4 F4 C5 F4 A4 C5  E5 D5 E5 G#5 E5 D5 B4 G#4'), bass: seq('A2 A2 A3 A2 A2 A3 A2 A3  G2 G2 G3 G2 G2 G3 G2 G3  F2 F2 F3 F2 F2 F3 F2 F3  E2 E2 E3 E2 E2 E3 G#2 B2') },
  boss: { bpm: 168, wave: 'sawtooth', lead: seq('D5 - D5 F5 D5 - A5 G5  F5 - D5 - C5 D5 F5 -  Bb4 - Bb4 D5 Bb4 - F5 E5  A4 C#5 E5 A5 G5 E5 C#5 A4'), bass: seq('D2 D3 D2 D3 D2 D3 D2 D3  D2 D3 C3 D3 D2 D3 C3 D3  Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2  A1 A2 A1 A2 A1 A2 C#3 E3') },
  moor: { bpm: 76, wave: 'sine', lead: seq('D5 - - F5 - E5 D5 -  A4 - - C5 - - D5 -  Bb4 - - D5 - C5 Bb4 -  A4 - G4 - A4 - - -'), bass: seq('D3 - A3 - D3 - - -  A2 - E3 - A2 - - -  Bb2 - F3 - Bb2 - - -  A2 - E3 - C#3 - - -') },
  arena: { bpm: 144, wave: 'square', lead: seq('E5 - E5 G5 B5 - A5 G5  F#5 - D5 - F#5 A5 G5 -  E5 - E5 G5 B5 - D6 B5  A5 G5 F#5 E5 D#5 - B4 -'), bass: seq('E2 E3 E2 E3 E2 E3 E2 E3  D2 D3 D2 D3 D2 D3 D2 D3  C2 C3 C2 C3 C2 C3 C2 C3  B1 B2 B1 B2 B1 B2 D#3 B2') },
  indoor: { bpm: 84, wave: 'sine', lead: seq('C5 - E5 - G5 - E5 -  A4 - C5 - E5 - C5 -  F4 - A4 - C5 - A4 -  G4 - B4 - D5 - - -'), bass: seq('C3 - - - G3 - - -  A2 - - - E3 - - -  F2 - - - C3 - - -  G2 - - - D3 - - -') },
};
let cur = null, timer = 0, step = 0, next = 0, out = null, vol = 0.5, saved = null;
function note(f, t, d, type, v) { const ac = audio.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.03); }
function tick() {
  const ac = audio.ac; if (!ac || !cur || ac.state !== 'running') return; const T = TRACKS[cur], dt = 30 / T.bpm;
  if (!out) { out = ac.createGain(); out.connect(ac.destination); } out.gain.value = vol;
  if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.25) { const l = T.lead[step % T.lead.length], b = T.bass[step % T.bass.length]; if (l) note(l, next, dt * 1.7, T.wave, T.wave === 'sawtooth' ? 0.028 : T.wave === 'square' ? 0.03 : 0.07); if (b) note(b, next, dt * 1.4, 'triangle', 0.09); if (l && step % 8 === 0 && T.wave !== 'sawtooth') note(l / 2, next, dt * 6, 'sine', 0.035); step++; next += dt; }
}
export const music = {
  play(name) { if (!TRACKS[name]) name = null; if (name === cur) return; cur = name; step = 0; next = 0; if (!timer) timer = setInterval(tick, 80); },
  // Kampf: vorheriges Stück merken und danach zurück
  push(name) { saved = cur; this.play(name); }, pop() { this.play(saved); saved = null; },
  get on() { return vol > 0; }, toggle() { vol = vol > 0 ? 0 : 0.5; if (out) out.gain.value = vol; try { localStorage.setItem('mythara-music', vol ? '1' : '0'); } catch { } return vol > 0; },
};
try { if (localStorage.getItem('mythara-music') === '0') vol = 0; } catch { }
