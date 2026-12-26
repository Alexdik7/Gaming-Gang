/**
 * Ton von Krautkiez – alles entsteht im Gerät (WebAudio), es gibt keine Tondateien.
 * Aufbau: Klang → Summe (musik | stimmen | umgebung) → Gesamt → Begrenzer → Lautsprecher.
 * Vor der ersten Berührung gibt es weder einen AudioContext noch einen Ton. Fehlt WebAudio, bleibt alles still –
 * ohne Fehler; das Spiel ist auch ohne Ton verständlich.
 */
import type { AudioApi, SoundId } from '../app/contracts';
import { KLAENGE, schrittKlang, type Kit, type RauschOpt, type TonOpt } from './klaenge';
import {
  BUS_PEGEL, STILLE, UEBERGANG, notenplan, reglerKurve, schrittProfil, umgebungsZiel, variation,
  type Bus, type Umgebung, type UmgebungsZiel,
} from './noten';
import { vorrat, weiss } from './rauschen';

export interface AudioDeps {
  /** liefert einen AudioContext oder null (kein WebAudio). Standard: der des Browsers. */
  neuerContext?: () => AudioContext | null;
  /** Tonhöhen-Faktor aus dem Zähler eines Klangs. Standard: ±5 % nach festem Muster. Tests setzen z. B. () => 1. */
  variante?: (zaehler: number) => number;
}

/** Welche Summe ein Klang nimmt, wenn das Rezept nichts anderes sagt. */
const STANDARD_BUS: Bus = 'umgebung';
const LEISE = 0.0001;
const BUSSE: Bus[] = ['musik', 'stimmen', 'umgebung'];
const SCHICHTEN = ['regen', 'wind', 'wasser', 'raum'] as const;
type Schicht = (typeof SCHICHTEN)[number];

function browserContext(): AudioContext | null {
  const g = globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext; navigator?: unknown };
  const Klasse = g.AudioContext ?? g.webkitAudioContext;
  if (!Klasse) return null;
  // iPhone: Ton auch bei Stummschalter wie in den anderen Spielen der Sammlung. Muss vor dem Anlegen gesetzt sein.
  try {
    const sitzung = (g.navigator as { audioSession?: { type: string } } | undefined)?.audioSession;
    if (sitzung) sitzung.type = 'playback';
  } catch { /* nicht jedes Gerät kennt das */ }
  return new Klasse();
}

interface Dauer { quelle: AudioBufferSourceNode; filter: BiquadFilterNode; pegel: GainNode }

export function createAudioMit(deps: AudioDeps = {}): AudioApi {
  const neuerContext = deps.neuerContext ?? browserContext;
  const variante = deps.variante ?? ((n: number) => variation(n, 0.05));

  let ctx: AudioContext | null = null;
  /** true, wenn WebAudio fehlt oder das Anlegen scheiterte – dann wird nie wieder versucht */
  let tot = false;
  let hintergrund = false;
  const regler: Record<Bus, number> = { musik: 1, stimmen: 1, umgebung: 1 };
  const bus: Partial<Record<Bus, GainNode>> = {};
  let hallEin: GainNode | null = null;
  let rauschen: AudioBuffer | null = null;
  let dauer: Record<Schicht, Dauer> | null = null;
  let wunsch: Umgebung | null = null;
  let ziel: UmgebungsZiel = { ...STILLE };
  const zaehler: Partial<Record<SoundId, number>> = {};
  let schritte = 0;
  let motivBis = 0;

  function sicher(fn: () => void): void {
    try { fn(); } catch { /* Ton darf das Spiel nie anhalten */ }
  }

  function puffer(c: AudioContext, daten: Float32Array): AudioBuffer {
    const b = c.createBuffer(1, daten.length, c.sampleRate);
    b.getChannelData(0).set(daten);
    return b;
  }

  /** Summen, Begrenzer und Hall anlegen (einmal, in der ersten Geste). */
  function aufbauen(c: AudioContext): void {
    const grenze = c.createDynamicsCompressor();
    grenze.threshold.value = -9;
    grenze.knee.value = 6;
    grenze.ratio.value = 14;
    grenze.attack.value = 0.003;
    grenze.release.value = 0.2;
    const gesamt = c.createGain();
    gesamt.gain.value = 0.9;
    gesamt.connect(grenze);
    grenze.connect(c.destination);
    for (const b of BUSSE) {
      const g = c.createGain();
      g.gain.value = reglerKurve(regler[b]) * BUS_PEGEL[b];
      g.connect(gesamt);
      bus[b] = g;
    }
    // Hall für Hof, Gasse und Treppenhaus: ein kurzes, gedämpftes Echo auf der Umgebungs-Summe
    const ein = c.createGain();
    ein.gain.value = 0;
    const verz = c.createDelay(0.5);
    verz.delayTime.value = 0.11;
    const rueck = c.createGain();
    rueck.gain.value = 0.32;
    const daempfer = c.createBiquadFilter();
    daempfer.type = 'lowpass';
    daempfer.frequency.value = 1800;
    ein.connect(verz);
    verz.connect(daempfer);
    daempfer.connect(rueck);
    rueck.connect(verz);
    daempfer.connect(bus.umgebung as GainNode);
    hallEin = ein;
    rauschen = puffer(c, weiss(Math.floor(c.sampleRate * 2)));
  }

  function weich(p: AudioParam, wert: number, sek: number): void {
    if (!ctx) return;
    const t = ctx.currentTime;
    p.cancelScheduledValues(t);
    p.setValueAtTime(p.value, t);
    p.linearRampToValueAtTime(wert, t + sek);
  }

  /** Die vier Dauerquellen (Regen, Wind, Wasser, Raum) – mehr gibt es nie. */
  function dauerquellen(c: AudioContext): Record<Schicht, Dauer> {
    const sr = c.sampleRate;
    const bau = (daten: AudioBuffer, art: BiquadFilterType, hz: number, q: number, rate: number): Dauer => {
      const quelle = c.createBufferSource();
      quelle.buffer = daten;
      quelle.loop = true;
      quelle.playbackRate.value = rate;
      const filter = c.createBiquadFilter();
      filter.type = art;
      filter.frequency.value = hz;
      filter.Q.value = q;
      const pegel = c.createGain();
      pegel.gain.value = 0;
      quelle.connect(filter);
      filter.connect(pegel);
      pegel.connect(bus.umgebung as GainNode);
      quelle.start();
      return { quelle, filter, pegel };
    };
    const hell = rauschen as AudioBuffer;
    return {
      regen: bau(hell, 'lowpass', STILLE.regenHz, 0.5, 1),
      wind: bau(puffer(c, vorrat('wind', Math.floor(sr * 5))), 'bandpass', 420, 0.5, 1),
      wasser: bau(puffer(c, vorrat('wasser', Math.floor(sr * 6))), 'lowpass', 900, 0.6, 1),
      raum: bau(hell, 'lowpass', 160, 0.7, 0.5),
    };
  }

  function umgebungAnwenden(): void {
    const c = ctx;
    if (!c || !wunsch) return;
    ziel = umgebungsZiel(wunsch);
    if (!dauer) dauer = dauerquellen(c);
    for (const s of SCHICHTEN) weich(dauer[s].pegel.gain, ziel[s], UEBERGANG);
    weich(dauer.regen.filter.frequency, ziel.regenHz, UEBERGANG);
    if (hallEin) weich(hallEin.gain, ziel.hall, UEBERGANG);
  }

  /** Bausatz für ein Rezept: setzt Töne und Rauschstöße mit Hüllkurve an die richtige Summe. */
  function kit(c: AudioContext, n: number, o: { vol: number; pitch: number; pan: number }): Kit {
    const t0 = c.currentTime + 0.005;
    const ausgang = (g: GainNode, ziel: Bus, pan: number): void => {
      const zielKnoten = bus[ziel] as GainNode;
      const p = Math.max(-1, Math.min(1, pan + o.pan));
      let letzter: AudioNode = g;
      if (p !== 0 && typeof c.createStereoPanner === 'function') {
        const sp = c.createStereoPanner();
        sp.pan.value = p;
        g.connect(sp);
        letzter = sp;
      }
      letzter.connect(zielKnoten);
      // trockene Geräusche der Welt bekommen im Hof und Treppenhaus etwas Hall
      if (ziel === 'umgebung' && hallEin) letzter.connect(hallEin);
    };
    const huelle = (g: GainNode, t: number, d: number, vol: number, an: number): void => {
      const spitze = Math.max(LEISE, vol * o.vol);
      g.gain.setValueAtTime(LEISE, t);
      g.gain.linearRampToValueAtTime(spitze, t + Math.min(an, d * 0.8));
      g.gain.exponentialRampToValueAtTime(LEISE, t + d);
    };
    return {
      n,
      ton(x: TonOpt): void {
        const t = t0 + (x.bei ?? 0);
        const osz = c.createOscillator();
        osz.type = x.typ ?? 'sine';
        const f = x.f * o.pitch;
        osz.frequency.setValueAtTime(f, t);
        if (x.kurve && x.kurve.length > 1) osz.frequency.setValueCurveAtTime(Float32Array.from(x.kurve, (h) => h * o.pitch), t, x.dauer);
        else if (x.f2) osz.frequency.exponentialRampToValueAtTime(Math.max(20, x.f2 * o.pitch), t + x.dauer);
        if (x.cent) osz.detune.value = x.cent;
        const g = c.createGain();
        let vor: AudioNode = osz;
        if (x.tp) {
          const tp = c.createBiquadFilter();
          tp.type = 'lowpass';
          tp.frequency.value = x.tp;
          osz.connect(tp);
          vor = tp;
        }
        vor.connect(g);
        huelle(g, t, x.dauer, x.vol, x.an ?? 0.004);
        ausgang(g, x.bus ?? STANDARD_BUS, x.pan ?? 0);
        osz.start(t);
        osz.stop(t + x.dauer + 0.03);
      },
      rausch(x: RauschOpt): void {
        if (!rauschen) return;
        const t = t0 + (x.bei ?? 0);
        const quelle = c.createBufferSource();
        quelle.buffer = rauschen;
        quelle.loop = true;
        const filter = c.createBiquadFilter();
        filter.type = x.art;
        filter.Q.value = x.q ?? 0.7;
        filter.frequency.setValueAtTime(x.f * o.pitch, t);
        if (x.f2) filter.frequency.exponentialRampToValueAtTime(Math.max(20, x.f2 * o.pitch), t + x.dauer);
        const g = c.createGain();
        quelle.connect(filter);
        filter.connect(g);
        huelle(g, t, x.dauer, x.vol, x.an ?? 0.004);
        ausgang(g, x.bus ?? STANDARD_BUS, x.pan ?? 0);
        // jeder Stoß beginnt an einer anderen Stelle des Vorrats
        quelle.start(t, ((n * 0.37 + (x.bei ?? 0) * 3.1) % 1.7));
        quelle.stop(t + x.dauer + 0.03);
      },
    };
  }

  const api: AudioApi = {
    unlock(): void {
      if (tot) return;
      sicher(() => {
        if (!ctx) {
          const c = neuerContext();
          if (!c) { tot = true; return; }
          aufbauen(c);
          ctx = c;
          // iOS gibt den Ton erst frei, wenn in der Geste wirklich etwas abgespielt wird: ein stummer Puffer genügt
          const stumm = c.createBufferSource();
          stumm.buffer = c.createBuffer(1, 1, c.sampleRate);
          stumm.connect(c.destination);
          stumm.start(0);
        }
        // auch 'interrupted' (Anruf, Siri) wird hier wieder geweckt
        if (!hintergrund && ctx.state !== 'running') void ctx.resume().catch(() => undefined);
        umgebungAnwenden();
      });
      if (!ctx) tot = true;
    },

    play(id, opts): void {
      if (id === 'schritt') { api.step('gehweg', false); return; }
      const c = ctx;
      if (!c || hintergrund) return;
      const rezept = KLAENGE[id];
      if (!rezept) return;
      const n = (zaehler[id] ?? 0) + 1;
      zaehler[id] = n;
      sicher(() => rezept(kit(c, n, { vol: opts?.vol ?? 1, pitch: (opts?.pitch ?? 1) * variante(n), pan: opts?.pan ?? 0 })));
    },

    step(mat, sprint): void {
      const c = ctx;
      if (!c || hintergrund) return;
      schritte++;
      const nass = !!wunsch && wunsch.weather === 'regen' && !wunsch.innen;
      const profil = schrittProfil(mat, sprint, nass);
      sicher(() => schrittKlang(kit(c, schritte, { vol: 1, pitch: variante(schritte) * (sprint ? 1.06 : 1), pan: 0 }), profil, schritte % 2));
    },

    ambience(a): void {
      // gleiche Lage wie zuletzt → nichts tun (wird oft je Bild gerufen)
      if (wunsch && wunsch.weather === a.weather && wunsch.innen === a.innen && wunsch.zone === a.zone && wunsch.nacht === a.nacht) return;
      wunsch = { weather: a.weather, innen: a.innen, zone: a.zone, nacht: a.nacht };
      sicher(umgebungAnwenden);
    },

    motif(id): void {
      const c = ctx;
      if (!c || hintergrund) return;
      // ein Motiv läuft zu Ende, bevor das nächste beginnt (kein Durcheinander)
      if (c.currentTime < motivBis) return;
      const plan = notenplan(id);
      if (!plan.length) return;
      sicher(() => {
        const k = kit(c, 1, { vol: 1, pitch: 1, pan: 0 });
        let ende = 0;
        for (const e of plan) {
          ende = Math.max(ende, e.start + e.dauer);
          if (e.stimme === 'horn') {
            // Horn: weiche Sägezähne, dunkel gefiltert, schwillt langsam an
            k.ton({ typ: 'sawtooth', f: e.hz, bei: e.start, dauer: e.dauer + 0.5, vol: e.vol * 0.3, an: 0.28, tp: 520, cent: -4, bus: 'musik' });
            k.ton({ typ: 'sawtooth', f: e.hz, bei: e.start, dauer: e.dauer + 0.5, vol: e.vol * 0.24, an: 0.28, tp: 520, cent: 5, bus: 'musik' });
          } else {
            // Balg (Akkordeon/Harmonium): zwei gegeneinander verstimmte Sägezähne schweben, darunter leise die Oktave
            k.ton({ typ: 'sawtooth', f: e.hz, bei: e.start, dauer: e.dauer + 0.22, vol: e.vol * 0.2, an: 0.07, tp: 1500, cent: -7, bus: 'musik' });
            k.ton({ typ: 'sawtooth', f: e.hz, bei: e.start, dauer: e.dauer + 0.22, vol: e.vol * 0.2, an: 0.07, tp: 1500, cent: 7, bus: 'musik' });
            k.ton({ typ: 'triangle', f: e.hz / 2, bei: e.start, dauer: e.dauer + 0.22, vol: e.vol * 0.1, an: 0.09, bus: 'musik' });
          }
        }
        motivBis = c.currentTime + ende;
      });
    },

    setVolume(kind, v): void {
      if (!BUSSE.includes(kind)) return;
      regler[kind] = Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
      const g = bus[kind];
      if (g) sicher(() => weich(g.gain, reglerKurve(regler[kind]) * BUS_PEGEL[kind], 0.05));
    },

    suspend(on): void {
      hintergrund = on;
      const c = ctx;
      if (!c) return;
      sicher(() => {
        if (on) void c.suspend().catch(() => undefined);
        else void c.resume().catch(() => undefined);
      });
    },
  };
  return api;
}

export function createAudio(): AudioApi {
  return createAudioMit();
}
