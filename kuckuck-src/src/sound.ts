// Alle neun Klänge aus der Regie als eigene Web-Audio-Effekte. Ohne Audio läuft alles stumm weiter.
import { profil } from './store'
export type Klang = 'cuckoo' | 'tap' | 'crack' | 'tick' | 'pop' | 'roll' | 'win' | 'lose'
let ac: AudioContext | null = null, musik: GainNode, fx: GainNode, schleife: AudioBufferSourceNode | null = null
const zuletzt: Record<string, number> = {}

function ton(c: BaseAudioContext, ziel: AudioNode, t: number, f: number, dauer: number, laut: number, form: OscillatorType = 'sine', bis = f) {
  const o = c.createOscillator(), g = c.createGain(); o.type = form; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer)
  o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.02)
}
function rausch(c: BaseAudioContext, ziel: AudioNode, t: number, dauer: number, laut: number, f: number, q = 1) {
  const n = Math.ceil(c.sampleRate * dauer), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
  const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); s.connect(k).connect(g).connect(ziel); s.start(t)
}
/** 30 Sekunden, 96 BPM, zwölf Takte: gezupfte Saiten, Holz, warme Flöte, Grillen. */
async function waldschleife(rate: number) {
  const c = new OfflineAudioContext(2, rate * 30, rate), b = 60 / 96, m = (n: number) => 440 * 2 ** ((n - 69) / 12)
  const akk = [[50, 57, 62, 65], [50, 57, 62, 65], [55, 58, 62, 67], [50, 57, 62, 65], [46, 58, 62, 65], [45, 57, 61, 64]]
  const mel = [74, 0, 77, 76, 74, 0, 69, 0, 70, 72, 74, 0, 77, 0, 76, 0, 74, 72, 70, 0, 69, 0, 73, 0]
  for (let t = 0; t < 12; t++) {
    const a = akk[t % 6], s = t * 4 * b
    ton(c, c.destination, s, m(a[0] - 12), .7, .22, 'triangle'); ton(c, c.destination, s + 2 * b, m(a[1] - 12), .6, .17, 'triangle')
    for (const [x, n] of [[1, 2], [1.5, 3], [3, 2], [3.5, 1]]) ton(c, c.destination, s + x * b, m(a[n]), .28, .09, 'triangle')
    for (const x of [1, 3]) rausch(c, c.destination, s + x * b, .05, .12, 1500, 5)
    for (let i = 0; i < 2; i++) { const n = mel[(t * 2 + i) % 24]; if (n && t > 1) ton(c, c.destination, s + i * 2 * b, m(n), 1.05, .055) }
    if (t % 3 === 1) for (let i = 0; i < 5; i++) ton(c, c.destination, s + i * .07, 4300, .04, .008)
  }
  return c.startRendering()
}
export const sound = {
  /** Erst nach einer bewussten Berührung aufrufen. */
  start() {
    if (ac) { void ac.resume().catch(() => { }); return }
    try {
      ac = new AudioContext(); musik = ac.createGain(); fx = ac.createGain(); musik.connect(ac.destination); fx.connect(ac.destination); this.regeln()
      void waldschleife(ac.sampleRate).then(b => { if (!ac) return; schleife = ac.createBufferSource(); schleife.buffer = b; schleife.loop = true; schleife.connect(musik); schleife.start() }).catch(() => { })
    } catch { ac = null }
  },
  regeln() { if (ac) { musik.gain.value = profil.musik; fx.gain.value = profil.effekte } },
  leiser(ms: number) { if (ac) { const t = ac.currentTime; musik.gain.setValueAtTime(profil.musik * .4, t); musik.gain.linearRampToValueAtTime(profil.musik, t + ms / 1000) } },
  pause() { void ac?.suspend().catch(() => { }) },
  weiter() { void ac?.resume().catch(() => { }) },
  spiel(k: Klang) {
    if (!ac || ac.state !== 'running' || !profil.effekte) return
    const n = performance.now(); if (n - (zuletzt[k] ?? 0) < 60) return; zuletzt[k] = n
    const c = ac, t = c.currentTime
    if (k === 'tap') { ton(c, fx, t, 520, .08, .35, 'sine', 260) }
    if (k === 'tick') { ton(c, fx, t, 1150, .05, .3, 'triangle', 700) }
    if (k === 'crack') { rausch(c, fx, t, .06, .9, 3200, 2); rausch(c, fx, t + .11, .14, .7, 2400, 2) }
    if (k === 'cuckoo') { ton(c, fx, t, 784, .34, .45, 'sine', 760); ton(c, fx, t + .42, 622, .5, .45, 'sine', 610) }
    if (k === 'pop') { ton(c, fx, t, 180, .2, .7, 'sine', 900); rausch(c, fx, t + .02, .25, .7, 1800, .7); for (let i = 0; i < 5; i++) rausch(c, fx, t + .15 + i * .055, .03, .35, 3500, 4) }
    if (k === 'roll') { for (let i = 0; i < 40; i++) rausch(c, fx, t + i * .03, .05, .08 + i * .012, 900, .8) }
    if (k === 'win') { [62, 66, 69, 74, 69, 74, 78, 81].forEach((x, i) => { const f = 440 * 2 ** ((x - 69) / 12); ton(c, fx, t + i * .16, f, .5, .3, 'triangle'); if (i > 5) ton(c, fx, t + i * .16, f * 2, 1.2, .12) }) }
    if (k === 'lose') { [220, 196, 165].forEach((f, i) => ton(c, fx, t + i * .2, f, .24, .22, 'sawtooth', f * .92)); ton(c, fx, t + .68, 300, .14, .5, 'sine', 120) }
  },
}
export const vibriere = (m: number | number[]) => { if (profil.vibration) try { navigator.vibrate?.(m) } catch { /* nicht unterstützt */ } }
