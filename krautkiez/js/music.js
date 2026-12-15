// Krautkiez – leise Hintergrundmusik, komplett per WebAudio erzeugt (keine Dateien).
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
// Akkordfolgen als MIDI-Noten: Tag hell, Nacht gedämpft, Alarm treibend
const SONGS = {
  day:   { bpm: 78, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], lead: [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 81, 0, 79, 76, 0] },
  night: { bpm: 66, chords: [[50, 53, 57, 60], [46, 50, 53, 57], [48, 51, 55, 58], [45, 48, 52, 55]], lead: [69, 0, 0, 72, 0, 0, 65, 0, 67, 0, 0, 70, 0, 0, 64, 0] },
  chase: { bpm: 132, chords: [[45, 52, 57, 60], [45, 52, 57, 60], [43, 50, 55, 58], [41, 48, 53, 57]], lead: [69, 72, 69, 76, 69, 72, 69, 77, 67, 70, 67, 74, 65, 69, 65, 72] },
};
export class Music {
  constructor(ac) {
    this.ac = ac; this.on = true; this.mood = 'day'; this.step = 0; this.next = 0;
    this.out = ac.createGain(); this.out.gain.value = 0.5;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    this.out.connect(lp).connect(ac.destination);
    const len = ac.sampleRate * 0.2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    this.noise = buf;
  }
  tone(f, t, dur, type, vol, att = 0.01) {
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + dur + 0.05);
  }
  hat(t, vol) {
    const s = this.ac.createBufferSource(), g = this.ac.createGain(), hp = this.ac.createBiquadFilter();
    s.buffer = this.noise; hp.type = 'highpass'; hp.frequency.value = 6000; g.gain.value = vol;
    s.connect(hp).connect(g).connect(this.out); s.start(t);
  }
  // regelmäßig aufrufen; plant die nächsten Schritte ein Stück im Voraus
  tick(mood) {
    const ac = this.ac;
    if (!this.on || ac.state !== 'running') { this.next = 0; return; }
    if (mood !== this.mood) { this.mood = mood; this.step = 0; }
    const S = SONGS[this.mood], sx = 60 / S.bpm / 2;
    if (this.next < ac.currentTime) this.next = ac.currentTime + 0.05;
    while (this.next < ac.currentTime + 0.25) {
      const i = this.step % 32, bar = Math.floor(i / 8), ch = S.chords[bar], t = this.next, fast = this.mood === 'chase';
      if (i % 8 === 0) for (const n of ch) this.tone(hz(n), t, sx * 8.2, 'triangle', 0.045, 0.25);
      if (i % 4 === 0 || (fast && i % 2 === 0)) this.tone(hz(ch[0] - 12), t, sx * (fast ? 1.6 : 3), 'sine', 0.16);
      if (i % 2 === 1 || fast) this.hat(t, fast ? 0.09 : 0.05);
      if (i % 4 === 2 && !fast) this.tone(180, t, 0.09, 'triangle', 0.05);
      const l = S.lead[this.step % 16];
      if (l && (fast || Math.floor(this.step / 16) % 2 === 1)) this.tone(hz(l), t, sx * 1.8, fast ? 'square' : 'sine', fast ? 0.035 : 0.06, 0.02);
      this.step++; this.next += sx;
    }
  }
}
