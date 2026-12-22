// Ton komplett aus WebAudio: Effekte als kleine Synth-Rezepte, Musik als Schritt-Sequenzer. Keine Dateien.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

export class Audio {
  constructor() { this.ctx = null; this.vol = { sfx: 0.8, music: 0.5 }; this.last = {}; this.voices = 0; this.track = null; this.want = null; }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(); this.master = c.createDynamicsCompressor(); this.master.connect(c.destination);
    this.gS = c.createGain(); this.gM = c.createGain(); this.gS.connect(this.master); this.gM.connect(this.master); this.setVol();
    const len = c.sampleRate, b = this.nb = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    if (this.want) this.music(this.want);
  }
  setVol(sfx = this.vol.sfx, music = this.vol.music) { this.vol = { sfx, music }; if (this.ctx) { this.gS.gain.value = sfx * 0.7; this.gM.gain.value = music * 0.33; } }
  tone(f, dur, type = 'sine', vol = 0.3, to = 0, at = 0, out = this.gS) {
    const c = this.ctx; if (!c || this.voices > 40) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); this.voices++; o.onended = () => this.voices--;
  }
  noise(dur, vol = 0.3, f = 1200, to = 0, type = 'lowpass', at = 0, q = 0.7) {
    const c = this.ctx; if (!c || this.voices > 40) return; const t = c.currentTime + at, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.gS); s.start(t, Math.random()); s.stop(t + dur + 0.02); this.voices++; s.onended = () => this.voices--;
  }
  play(name, o = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = performance.now(), gap = GAP[name] ?? 30; if (now - (this.last[name] || 0) < gap) return; this.last[name] = now;
    const T = (...a) => this.tone(...a), Z = (...a) => this.noise(...a), r = 0.94 + Math.random() * 0.12, ty = o.type;
    switch (name) {
      // Oberfläche
      case 'hover': T(1500, 0.03, 'sine', 0.05); break;
      case 'click': T(900, 0.05, 'square', 0.1, 1400); T(1800, 0.04, 'sine', 0.08, 0, 0.03); break;
      case 'back': T(700, 0.07, 'square', 0.09, 380); break;
      case 'deny': T(180, 0.12, 'sawtooth', 0.14, 120); T(140, 0.14, 'sawtooth', 0.12, 100, 0.09); break;
      case 'open': T(500, 0.1, 'triangle', 0.12, 1000); Z(0.1, 0.05, 3000, 6000, 'bandpass'); break;
      case 'grab': T(600, 0.05, 'triangle', 0.12, 900); break;
      // Roboter: Landen, Entfalten, Bewegen, Leerlauf – je Typ eigenes Profil
      case 'drop': Z(0.3, 0.12, 500, 2500, 'bandpass'); break;
      case 'land': if (ty === 'bollwerk') { T(70, 0.35, 'sine', 0.6, 35); Z(0.25, 0.4, 500, 80); } else if (ty === 'funke') { T(520, 0.25, 'sine', 0.22, 260); Z(0.15, 0.1, 2500, 600); } else { T(140, 0.14, 'triangle', 0.35, 70); Z(0.1, 0.2, 1500, 300); } break;
      case 'unfold': if (ty === 'bollwerk') { for (let i = 0; i < 4; i++) { T(90 + i * 20, 0.1, 'sawtooth', 0.14, 60, i * 0.11); Z(0.04, 0.16, 900, 0, 'bandpass', i * 0.11); } } else if (ty === 'funke') { T(400, 0.45, 'sine', 0.16, 1200); T(600, 0.4, 'sine', 0.1, 1800, 0.05); } else { for (let i = 0; i < 5; i++) T(500 + i * 180, 0.06, 'sawtooth', 0.09, 700 + i * 200, i * 0.07); } break;
      case 'move': if (ty === 'bollwerk') { Z(0.5, 0.2, 200, 120); T(60, 0.5, 'sawtooth', 0.14, 80); } else if (ty === 'funke') T(300, 0.4, 'sine', 0.14, 600); else for (let i = 0; i < 4; i++) Z(0.05, 0.12, 1800, 0, 'bandpass', i * 0.09); break;
      case 'idle': if (ty === 'bollwerk') T(55, 0.5, 'sawtooth', 0.05, 48); else if (ty === 'funke') { T(1200, 0.08, 'sine', 0.05, 1600); T(1600, 0.08, 'sine', 0.05, 1300, 0.1); } else { T(2000, 0.04, 'square', 0.03); T(2400, 0.04, 'square', 0.03, 0, 0.07); } break;
      case 'clank': T(240 * r, 0.07, 'square', 0.14, 120); Z(0.06, 0.2, 2600, 0, 'bandpass', 0, 3); break;
      case 'upgrade': { const b = 60 + (o.tier || 1) * 2; for (let i = 0; i < 4; i++) T(hz(b + [0, 4, 7, 12][i]), 0.16, 'triangle', 0.16, 0, 0.25 + i * 0.07); Z(0.3, 0.1, 800, 5000, 'bandpass'); if (o.tier >= 5) for (let i = 0; i < 3; i++) T(hz(b + 12 + i * 4), 0.5, 'sawtooth', 0.07, 0, 0.55); break; }
      case 'sell': T(900, 0.1, 'triangle', 0.14, 500); T(1300, 0.08, 'sine', 0.12, 0, 0.1); T(1700, 0.12, 'sine', 0.12, 0, 0.17); break;
      // Waffen
      case 'pew': if (ty === 'funke') T(700 * r, 0.1, 'sine', 0.1, 1100); else { T(1500 * r, 0.07, 'square', 0.08, 420); Z(0.03, 0.05, 5000, 0, 'highpass'); } break;
      case 'pewS': T(2300 * r, 0.05, 'square', 0.04, 900); break;
      case 'plasma': T(320 * r, 0.22, 'sawtooth', 0.14, 90); T(900, 0.12, 'sine', 0.1, 200); break;
      case 'plasmaHit': Z(0.2, 0.2, 2500, 300); T(200, 0.2, 'sine', 0.2, 60); break;
      case 'rocket': Z(0.4, 0.2, 700, 2600, 'bandpass', 0, 1.2); T(110 * r, 0.12, 'triangle', 0.2, 60); break;
      case 'cannon': T(120 * r, 0.2, 'triangle', 0.4, 45); Z(0.12, 0.35, 1800, 200); break;
      case 'charge': T(200, 0.45, 'sawtooth', 0.08, 1600); break;
      case 'snipe': T(2400 * r, 0.14, 'sawtooth', 0.09, 200); Z(0.16, 0.24, 4200, 300); T(95 * r, 0.14, 'sine', 0.3, 42); if (o && o.crit) T(hz(88), 0.25, 'triangle', 0.12); break;
      case 'ab_orbital': T(1600, 0.8, 'sine', 0.12, 220); T(hz(76), 0.3, 'square', 0.04, 0, 0.1); T(hz(76), 0.3, 'square', 0.04, 0, 0.4); break;
      case 'ab_hunt': for (let i = 0; i < 3; i++) T(1300, 0.09, 'sine', 0.12, 1900, i * 0.13); break;
      case 'rail': T(1800, 0.3, 'sawtooth', 0.16, 90); Z(0.3, 0.3, 6000, 400); T(60, 0.3, 'sine', 0.4, 30); break;
      case 'throw': Z(0.2, 0.14, 600, 2400, 'bandpass'); T(180, 0.1, 'triangle', 0.14, 320); break;
      case 'arc': Z(0.09, 0.16, 5000, 2000, 'bandpass', 0, 4); T(1900 * r, 0.06, 'sawtooth', 0.05, 700); break;
      case 'burn': Z(0.5, 0.18, 900, 300); break;
      case 'tick': T(1100 * r, 0.025, 'square', 0.035, 600); break;
      case 'pop': Z(0.07, 0.16, 1600, 300); T(260 * r, 0.06, 'triangle', 0.1, 110); break;
      case 'boomS': Z(0.22, 0.28, 900, 90); T(90 * r, 0.18, 'sine', 0.3, 40); break;
      case 'boom': Z(0.4, 0.4, 700, 60); T(70 * r, 0.3, 'sine', 0.45, 30); break;
      case 'boomL': Z(0.8, 0.55, 600, 40); T(55, 0.6, 'sine', 0.6, 25); T(110, 0.3, 'sawtooth', 0.15, 40); break;
      // Fähigkeiten
      case 'ab_hyperspeed': for (let i = 0; i < 6; i++) T(500 + i * 260, 0.08, 'sawtooth', 0.09, 900 + i * 300, i * 0.05); break;
      case 'ab_overdrive': T(200, 0.6, 'sawtooth', 0.14, 1800); for (let i = 0; i < 4; i++) T(hz(72 + i * 3), 0.2, 'square', 0.06, 0, 0.3 + i * 0.07); break;
      case 'ab_phase': T(1400, 0.5, 'sine', 0.14, 300); T(1800, 0.5, 'sine', 0.1, 500, 0.05); Z(0.5, 0.06, 6000, 800, 'bandpass'); break;
      case 'ab_plasmaburst': T(120, 0.55, 'sawtooth', 0.14, 1400); break;
      case 'beam': T(900, 0.6, 'sawtooth', 0.2, 70); Z(0.7, 0.4, 4000, 200); T(50, 0.6, 'sine', 0.5, 28); break;
      case 'ab_barrage': for (let i = 0; i < 6; i++) { Z(0.3, 0.14, 600, 2800, 'bandpass', i * 0.12, 1.2); T(100, 0.1, 'triangle', 0.12, 60, i * 0.12); } break;
      case 'ab_titan': T(90, 0.7, 'sawtooth', 0.14, 900); break;
      case 'titan': T(2200, 0.4, 'sawtooth', 0.2, 60); Z(0.5, 0.5, 5000, 200); T(45, 0.7, 'sine', 0.6, 22); break;
      case 'ab_shockwave': T(160, 0.35, 'triangle', 0.2, 320); break;
      case 'shock': T(60, 0.6, 'sine', 0.7, 24); Z(0.5, 0.45, 400, 50); break;
      case 'ab_overload': for (let i = 0; i < 5; i++) T(hz(64 + i * 4), 0.14, 'sine', 0.14, 0, i * 0.06); T(hz(84), 0.5, 'triangle', 0.1, 0, 0.3); break;
      case 'ab_emp': T(300, 0.3, 'sine', 0.16, 1500); break;
      case 'emp': Z(0.5, 0.35, 8000, 300, 'bandpass', 0, 2); T(1400, 0.5, 'sine', 0.2, 60); break;
      case 'ab_repair': T(hz(72), 0.2, 'sine', 0.14); T(hz(76), 0.2, 'sine', 0.14, 0, 0.1); break;
      case 'repair': for (let i = 0; i < 4; i++) T(hz(72 + [0, 4, 7, 12][i]), 0.5, 'sine', 0.14, 0, i * 0.09); break;
      // Störungen
      case 'jam': T(900, 0.3, 'square', 0.07, 1300); T(950, 0.3, 'square', 0.07, 1250); break;
      case 'stun': Z(0.3, 0.22, 4000, 400, 'bandpass', 0, 3); T(500, 0.35, 'sawtooth', 0.14, 60); break;
      case 'wake': T(300, 0.2, 'triangle', 0.12, 900); break;
      case 'resist': T(1600, 0.12, 'sine', 0.1, 2000); break;
      case 'warn': T(440, 0.18, 'square', 0.14); T(440, 0.18, 'square', 0.14, 0, 0.3); T(440, 0.18, 'square', 0.14, 0, 0.6); break;
      case 'lock': for (let i = 0; i < 6; i++) T(1200 + i * 80, 0.06, 'square', 0.09, 0, i * 0.3); break;
      case 'stomp': T(50, 0.7, 'sine', 0.8, 22); Z(0.6, 0.5, 300, 40); break;
      case 'shieldUp': T(300, 0.4, 'sine', 0.16, 900); break;
      case 'shieldDown': Z(0.25, 0.2, 5000, 600, 'highpass'); T(900, 0.25, 'sine', 0.12, 200); break;
      case 'spawn': T(200, 0.2, 'sawtooth', 0.1, 500); break;
      // Spielablauf
      case 'wave': T(hz(57), 0.14, 'square', 0.12); T(hz(64), 0.22, 'square', 0.12, 0, 0.14); break;
      case 'waveEnd': T(hz(72), 0.12, 'triangle', 0.14); T(hz(76), 0.12, 'triangle', 0.14, 0, 0.1); T(hz(79), 0.25, 'triangle', 0.14, 0, 0.2); break;
      case 'coin': T(1800, 0.05, 'sine', 0.06, 2400); break;
      case 'leak': T(220, 0.25, 'sawtooth', 0.22, 80); Z(0.2, 0.2, 800, 100); break;
      case 'bossWarn': for (let i = 0; i < 3; i++) { T(200, 0.45, 'sawtooth', 0.2, 400, i * 0.6); T(204, 0.45, 'sawtooth', 0.2, 408, i * 0.6); } break;
      case 'bossPhase': T(80, 0.8, 'sawtooth', 0.3, 40); Z(0.6, 0.3, 300, 2000); break;
      case 'bossDie': for (let i = 0; i < 5; i++) { Z(0.6, 0.5, 900 - i * 120, 50, 'lowpass', i * 0.16); T(80 - i * 8, 0.5, 'sine', 0.5, 30, i * 0.16); } break;
      case 'win': [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => T(hz(60 + n), 0.3, 'triangle', 0.18, 0, i * 0.11)); break;
      case 'lose': [12, 8, 5, 0].forEach((n, i) => T(hz(48 + n), 0.5, 'sawtooth', 0.14, 0, i * 0.3)); break;
    }
  }
  // Musik: 16 Schritte je Takt, Akkordfolge je Stück
  music(name) {
    this.want = name; if (!this.ctx) return; if (this.track === name) return; this.track = name; clearInterval(this.timer); if (!name) return;
    const S = SONGS[name], c = this.ctx, step = 60 / S.bpm / 4; let next = c.currentTime + 0.1, i = 0;
    const note = (n, dur, type, vol, at) => this.tone(hz(n), dur, type, vol, 0, at - c.currentTime, this.gM);
    this.timer = setInterval(() => {
      if (c.state !== 'running') { next = c.currentTime + 0.1; return; }
      while (next < c.currentTime + 0.25) {
        const bar = Math.floor(i / 16) % S.chords.length, st = i % 16, ch = S.chords[bar], root = 36 + ch[0], third = ch[1] ? 3 : 4;
        if (S.bass[st]) note(root + (S.bass[st] === 2 ? 12 : 0), step * 1.8, 'sawtooth', 0.13, next);
        if (S.arp[st]) note(root + 24 + [0, third, 7, 12, 7, third][(st + bar) % 6] + (S.arp[st] === 2 ? 12 : 0), step * 1.6, S.lead, 0.07, next);
        if (st === 0) for (const k of [0, third, 7]) note(root + 12 + k, step * 15, 'triangle', 0.035, next);
        if (S.hat[st] && this.voices < 30) { const t = next - c.currentTime; this.gS; const sv = this.vol.sfx; void sv; this.hat(t, S.hat[st] === 2 ? 0.05 : 0.025); }
        if (S.kick[st]) this.tone(110, 0.14, 'sine', 0.22, 40, next - c.currentTime, this.gM);
        next += step; i++;
      }
    }, 60);
  }
  hat(at, vol) { const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(f); f.connect(g); g.connect(this.gM); s.start(t, Math.random()); s.stop(t + 0.06); }
}
const GAP = { pew: 45, pewS: 60, tick: 70, pop: 55, boomS: 70, boom: 80, rocket: 70, arc: 80, hover: 40, clank: 60, coin: 60, plasma: 70, plasmaHit: 80, stun: 200, jam: 300, burn: 300, leak: 150, resist: 200, idle: 400 };
const A = N.A, C = N.C, D = N.D, E = N.E, F = N.F, G = N.G;
const SONGS = {
  menu:   { bpm: 84,  lead: 'sine',     chords: [[A, 1], [F, 0], [C, 0], [G, 0]], bass: [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,2,0], arp: [1,0,1,0, 1,0,1,0, 1,0,1,0, 2,0,1,0], hat: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0], kick: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0] },
  battle: { bpm: 122, lead: 'square',   chords: [[D, 1], [D, 1], [A + -12, 1], [C, 0], [D, 1], [F, 0], [G, 0], [A + -12, 1]], bass: [1,0,1,0, 2,0,1,0, 1,0,1,1, 2,0,1,0], arp: [1,0,0,1, 0,0,1,0, 0,1,0,0, 2,0,1,0], hat: [1,0,2,0, 1,0,2,0, 1,0,2,0, 1,1,2,0], kick: [1,0,0,0, 0,0,0,0, 1,0,1,0, 0,0,0,0] },
  boss:   { bpm: 142, lead: 'sawtooth', chords: [[E, 1], [E, 1], [F, 0], [E, 1], [G, 1], [F, 0], [E, 1], [D + 1, 0]], bass: [1,1,2,1, 1,1,2,1, 1,1,2,1, 1,2,1,2], arp: [1,0,1,0, 2,0,1,0, 1,0,2,0, 1,1,2,0], hat: [1,1,2,1, 1,1,2,1, 1,1,2,1, 1,1,2,2], kick: [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,0] },
};
