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
  else if (k === 'schwung') puff(900 * z, .9, .16, .2, 'bandpass', 2600);
  else if (k === 'treffer') { puff(520 * z, 1.1, .1, .6, 'bandpass', 180); pling(150 * z, .1, .3, 'triangle', 70); }
  else if (k === 'prallt') { pling(1400 * z, .2, .12, 'triangle', 900); puff(2600, 3, .06, .3); }
  else if (k === 'au') { pling(240 * z, .22, .25, 'sawtooth', 110); puff(300, .8, .14, .4, 'lowpass', 90); }
  else if (k === 'tod') for (const [i, f] of [220, 185, 147, 110].entries()) pling(f, .9, .14, 'triangle', f * .97, hall, c.currentTime + i * .22);
  else if (k === 'essen') puff(1300 * z, 1.4, .09, .35, 'bandpass', 500);
  else if (k === 'fertig') { pling(520, .12, .12, 'triangle'); pling(780, .3, .12, 'triangle', 780, hall, c.currentTime + .09); }
  else if (k === 'tuer') { puff(500 * z, 3, .16, .3, 'bandpass', 260); pling(120, .1, .2, 'triangle', 80); }
  else if (k === 'spuck') pling(300 * z, .2, .14, 'square', 90);
  else if (k === 'platsch') puff(900, .9, .18, .3, 'bandpass', 240);
  else if (k === 'boss') { puff(90, 1.6, .4, .6, 'lowpass', 40); pling(58, 2.2, .3, 'sawtooth', 41, hall); pling(116, 1.8, .12, 'sawtooth', 87, hall, c.currentTime + .15); pling(880, 1.2, .05, 'sine', 870, hall, c.currentTime + .1); }
  else if (k === 'rums') puff(140, .7, .35, .7, 'lowpass', 50);
  else if (k === 'splitter') for (let i = 0; i < 4; i++) pling(1500 + r() * 1600, .22, .04, 'triangle', 900, hall);
  else if (k === 'klang') { const f = [0, 262, 330, 392, 523][art] || 262; for (const [i, m] of [1, 2.01, 3.02, 5.4].entries()) pling(f * m, 2.6 - i * .5, [.2, .07, .04, .02][i], 'sine', f * m * .999, hall); pling(f, 1.1, .12, 'triangle'); puff(4200, 4, .05, .1); }
  else if (k === 'kammer') for (const [i, f] of [262, 330, 392, 523, 659, 784].entries()) pling(f, 2.6, .09, 'sine', f, hall, c.currentTime + i * .09);
  else if (k === 'haken') { puff(2400, 2, .22, .25, 'bandpass', 900); pling(1250 * z, .25, .12, 'triangle', 800, hall, c.currentTime + .12); }
  else if (k === 'graben') { puff(260 * z, .9, .2, .55, 'lowpass', 90); puff(1100 * z, 1.2, .14, .25, 'bandpass', 380); }
  else if (k === 'ruf' && /^(mornak|hallflatter|splitterkrebs|fadenweber)$/.test(art)) { if (art === 'mornak') { pling(98, 1.9, .28, 'sawtooth', 61, hall); pling(147, 1.6, .16, 'triangle', 92, hall, c.currentTime + .1); pling(294, 1.2, .05, 'sine', 247, hall, c.currentTime + .3); } else if (art === 'hallflatter') for (let i = 0; i < 3; i++) pling(2400 * z, .1, .05, 'sine', 3300, hall, c.currentTime + i * .07); else if (art === 'splitterkrebs') { for (let i = 0; i < 3; i++) pling(900 * z + i * 260, .12, .06, 'square', 500, hall, c.currentTime + i * .06); } else { puff(3200 * z, 2, .3, .2, 'bandpass', 1500); pling(700 * z, .2, .04, 'triangle', 1100, hall); } }
  else if (k === 'ruf') { if (art === 'aurun') { pling(1180 * z, .9, .13, 'sawtooth', 620, hall); pling(1770 * z, .7, .07, 'triangle', 880, hall, c.currentTime + .05); puff(700, .7, .6, .25, 'bandpass', 1800); } else if (art === 'boeenfalke') { pling(1650 * z, .35, .08, 'sawtooth', 980, hall); } else if (art === 'gewitterling') { puff(120, .8, .8, .5, 'lowpass', 60); pling(1900 * z, .1, .04, 'square', 900); } else if (art === 'saeulenwaechter') { pling(131 * z, 1.1, .14, 'triangle', 98, hall); pling(392 * z, 1, .06, 'sine', 392, hall); } else if (art === 'wolkenrochen') { pling(294 * z, 1.3, .08, 'sine', 440, hall); pling(440 * z, 1, .05, 'sine', 587, hall, c.currentTime + .4); } else if (art === 'flauschling') { pling(740 * z, .16, .06, 'triangle', 880); pling(660 * z, .2, .05, 'triangle', 740, aus, c.currentTime + .16); } else if (art === 'silberschwalbe') { for (let i = 0; i < 3; i++) pling(2300 * z + i * 200, .07, .03, 'sine', 2900, aus, c.currentTime + i * .09); } else if (art === 'vulkor') { pling(62 * z, 1.3, .3, 'sawtooth', 44, hall); pling(93 * z, 1, .14, 'square', 70, hall); } else if (art === 'obsidianer') { pling(96 * z, .9, .2, 'square', 60, hall); } else if (art === 'aschgeist') { pling(420 * z, .9, .07, 'triangle', 180, hall); pling(630 * z, .7, .04, 'sine', 250, hall); } else if (art === 'schlackling') { pling(150 * z, .16, .16, 'square', 90); pling(210 * z, .12, .1, 'square', 120, aus, c.currentTime + .14); } else if (art === 'schlackenwaran') { pling(130 * z, .5, .1, 'sawtooth', 85); } else if (art === 'funkelmotte') { pling(1500 * z, .12, .03, 'sine', 2100); } else if (art === 'hohlgaenger') { pling(74 * z, 1.1, .2, 'sawtooth', 52, hall); } else if (art === 'splitterling') { pling(1900 * z, .14, .06, 'square', 2700); pling(2400 * z, .1, .05, 'square', 1500, aus, c.currentTime + .12); } else if (art === 'speiling') pling(170 * z, .3, .14, 'square', 300); else if (art === 'steinkeiler') pling(120 * z, .4, .2, 'sawtooth', 190); else if (art === 'wollhorn') { pling(330 * z, .4, .07, 'sawtooth', 250, hall); } else if (art === 'glockler') { pling(1180, .7, .05, 'sine', 1180, hall); pling(1770, .5, .03, 'sine', 1770, hall); pling(190 * z, .5, .09, 'sawtooth', 150, hall); } else if (art === 'pluster') for (let i = 0; i < 3; i++) pling(980 * z, .07, .07, 'triangle', 1400, aus, c.currentTime + i * .11); else if (art === 'windlaeufer') { pling(620 * z, .5, .06, 'sawtooth', 380, hall); } else if (art === 'sprungohr') pling(1300 * z, .1, .05, 'sine', 1700); }
  else if (k === 'pflug') { puff(380 * z, .9, .22, .5, 'bandpass', 180); puff(900 * z, 1.5, .1, .2); }
  else if (k === 'saat') for (let i = 0; i < 4; i++) setTimeout(() => puff(2400 + r() * 900, 2, .04, .14), i * 45);
  else if (k === 'ernte') { puff(2200 * z, .8, .16, .35, 'bandpass', 900); pling(540 * z, .12, .08, 'triangle', 760); }
  else if (k === 'lieb') { pling(660, .18, .07, 'sine', 880); pling(880, .25, .06, 'sine', 990, hall, c.currentTime + .1); }
  else if (k === 'schere') for (let i = 0; i < 3; i++) pling(3000 + i * 200, .05, .05, 'square', 1800, aus, c.currentTime + i * .1);
  else if (k === 'krug') for (let i = 0; i < 4; i++) pling(420 + i * 60, .12, .07, 'sine', 620 + i * 60, aus, c.currentTime + i * .13);
  else if (k === 'koch') { for (let i = 0; i < 6; i++) pling(240 + r() * 260, .09, .08, 'sine', 420 + r() * 200, aus, c.currentTime + i * .08); pling(880, .35, .08, 'triangle', 880, hall, c.currentTime + .5); }
  else if (k === 'wirkt') for (const [i, f] of [392, 523, 659, 784].entries()) pling(f, .4, .06, 'sine', f, hall, c.currentTime + i * .07);
  else if (k === 'seite') { puff(3200 * z, .7, .18, .22, 'bandpass', 1400); setTimeout(() => puff(2400 * z, .8, .1, .14, 'bandpass', 1100), 110); }
  else if (k === 'feuer') { puff(500, .7, .45, .5, 'bandpass', 1800); pling(160 * z, .3, .14, 'sawtooth', 320); }
  else if (k === 'feuer_ein') { puff(240, .6, .5, .8, 'lowpass', 60); puff(1600, .7, .25, .3); pling(95, .35, .35, 'sine', 42); }
  else if (k === 'frost') { puff(4200, 2, .3, .2, 'bandpass', 2200); for (let i = 0; i < 3; i++) pling(1900 + i * 420, .3, .05, 'sine', 1500, hall, c.currentTime + i * .035); }
  else if (k === 'frost_ein') { puff(5200, 3, .25, .35, 'bandpass', 2600); for (let i = 0; i < 5; i++) pling(2400 + r() * 2200, .3, .045, 'triangle', 1900, hall); }
  else if (k === 'knister') puff(2600 * z, 3, .06, .18);
  else if (k === 'blitz') { puff(3200, .5, .09, .9, 'highpass', 900); puff(420, .5, 1.1, .75, 'lowpass', 55); pling(1400, .08, .2, 'square', 120); }
  else if (k === 'huelle') { pling(330, .7, .13, 'sine', 495, hall); pling(660 * z, .5, .08, 'triangle', 990, hall); }
  else if (k === 'satz') { puff(500, .8, .4, .5, 'bandpass', 2400); pling(220, .28, .14, 'sine', 620); }
  else if (k === 'feder') { puff(1500, .6, .7, .16, 'bandpass', 700); pling(880, .8, .07, 'sine', 660, hall); pling(1320, .8, .05, 'sine', 990, hall); }
  else if (k === 'blink') { pling(1200, .16, .14, 'sine', 240); pling(260, .28, .14, 'sine', 1500, hall, c.currentTime + .12); puff(2400, 1.5, .22, .2); }
  else if (k === 'tor') { for (let i = 0; i < 5; i++) pling([196, 294, 392, 587, 784][i], 1.3, .07, 'sine', [196, 294, 392, 587, 784][i] * 1.01, hall, c.currentTime + i * .07); puff(300, .7, .9, .3, 'bandpass', 1800); }
  else if (k === 'licht') { pling(1568, .5, .06, 'sine', 1568, hall); pling(2093, .6, .045, 'sine', 2093, hall, c.currentTime + .07); }
  else if (k === 'wachs') { for (let i = 0; i < 6; i++) pling([392, 440, 523, 587, 659, 784][i], .5, .05, 'triangle', [392, 440, 523, 587, 659, 784][i], hall, c.currentTime + i * .07); puff(900, .6, .6, .14); }
  else if (k === 'lock') { pling(523, .3, .1, 'triangle', 659, hall); pling(659, .5, .1, 'triangle', 523, hall, c.currentTime + .26); }
  else if (k === 'regen') { puff(180, .5, 1.6, .6, 'lowpass', 60); pling(330, 1, .06, 'sine', 220, hall); }
  else if (k === 'regenlied') puff(5200 * z, .4, .75, .05, 'highpass', 4200);
  else if (k === 'rune') { pling(740, .25, .08, 'triangle', 740, hall); pling(1110, .35, .05, 'sine', 1110, hall, c.currentTime + .06); }
  else if (k === 'wandel') { for (let i = 0; i < 4; i++) { puff(900 + i * 300, 2, .07, .25); pling(500 + i * 130, .2, .05, 'triangle', 560 + i * 130, hall, c.currentTime + i * .06); } }
  else if (k === 'verzaubert') { for (let i = 0; i < 7; i++) pling(523 * 2 ** ([0, 4, 7, 11, 12, 16, 19][i] / 12), .9, .05, 'sine', 523 * 2 ** ([0, 4, 7, 11, 12, 16, 19][i] / 12), hall, c.currentTime + i * .06); }
  else if (k === 'leer') { pling(260 * z, .14, .1, 'triangle', 190); puff(600, 1, .08, .12); }
  else if (k === 'klick') { pling(1300 * z, .05, .1, 'square', 700); puff(1800, 2, .04, .25); }
  else if (k === 'werkt') { puff(art === 'holz' ? 1500 * z : 620 * z, 1.6, .22, .09, 'bandpass', art === 'holz' ? 2300 : 380); pling(92 * z, .12, .05, 'triangle', 70); }
  else if (k === 'lift') { pling(130, .7, .09, 'triangle', 260); puff(500, .8, .5, .1, 'bandpass', 900); }
  else if (k === 'schiene') { puff(1100 * z, 2, .05, .1); pling(210 * z, .06, .06, 'triangle', 150); }
  else if (k === 'segel') { puff(420, .7, .3, .5, 'bandpass', 1500); puff(1800, 1.2, .12, .25); }
  else if (k === 'tuch') { puff(900, .9, .22, .35, 'bandpass', 320); }
  else if (k === 'luft') puff(620 * z, .6, .62, .06, 'bandpass', 900);
  else if (k === 'sturmwind') { puff(300 * z, .6, .9, .5, 'bandpass', 1400); puff(900 * z, .8, .7, .2, 'bandpass', 380); }
  else if (k === 'summt') { pling(220 * z, .9, .05, 'sawtooth', 620, hall); pling(880, .9, .03, 'sine', 1760, hall); }
  else if (k === 'windspiel') for (let i = 0; i < 6; i++) { const f = [784, 880, 1047, 1175, 1319, 1568][r() * 6 | 0]; pling(f, 1.6, .05, 'sine', f, hall, c.currentTime + i * .13 + r() * .07); }
  else if (k === 'glocke') for (const [i, f] of [262, 524, 629, 786, 1046].entries()) pling(f, 3.2 - i * .35, [.2, .12, .08, .07, .05][i], 'sine', f * .998, hall);
  else if (k === 'nein') pling(190, .12, .1, 'triangle', 140);
}
let warte = 6, akk = 0; const LAGE = [[0, 7, 14, 16], [-4, 3, 8, 15], [-2, 5, 12, 14], [-7, 0, 9, 16]], LEITER = [0, 2, 4, 7, 9, 12, 14, 16];
export function musik(dt, { tag = 1, tief = 0, hoch = 0, kristall = 0 } = {}) {
  if (!c || !opt.musik || c.state !== 'running') return; warte -= dt; if (warte > 0) return; warte = tief ? 11 : 8; const g = kristall ? 185 : hoch ? 220 : tief ? 110 : tag > .5 ? 196 : 164.8, A = LAGE[akk++ % 4], t = c.currentTime;
  for (const n of A) { const o = c.createOscillator(), v = c.createGain(), f = c.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = g / 2 * 2 ** (n / 12); o.detune.value = r() * 8 - 4; f.type = 'lowpass'; f.frequency.value = 700; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.022, t + 3); v.gain.linearRampToValueAtTime(0, t + 9.5); o.connect(f).connect(v).connect(hall); o.start(t); o.stop(t + 10); }
  if (r() < .75) { let p = r() * 5 | 0, s = t + 1 + r(); for (let i = 3 + r() * 4 | 0; i > 0; i--) { pling(g * 2 * 2 ** (LEITER[p] / 12), 2.2, .035, 'sine', g * 2 * 2 ** (LEITER[p] / 12), hall, s); p = Math.max(0, Math.min(7, p + (r() * 5 | 0) - 2)); s += [.5, 1, 1, 1.5][r() * 4 | 0]; } }
}
