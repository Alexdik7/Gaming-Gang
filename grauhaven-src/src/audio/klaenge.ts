/**
 * Rezepte aller Geräusche. Jedes Rezept beschreibt nur, WAS klingt (Töne und Rauschstöße mit Zeit, Höhe, Lautstärke);
 * das Werk in index.ts baut daraus WebAudio-Knoten. Alles ist kurz und leise, die Höhe schwankt leicht mit dem Zähler.
 */
import type { SoundId } from '../app/contracts';
import { moewenRufe, variation, type Bus, type SchrittProfil } from './noten';

export interface TonOpt {
  typ?: OscillatorType;
  /** Tonhöhe in Hz; mit f2 gleitet der Ton dorthin, mit kurve folgt er den Stützpunkten */
  f: number; f2?: number; kurve?: number[];
  /** Beginn in Sekunden ab jetzt */
  bei?: number;
  dauer: number; vol: number;
  /** Einschwingzeit in Sekunden */
  an?: number;
  /** Tiefpass in Hz (macht Sägezahn weich) */
  tp?: number;
  /** Verstimmung in Cent */
  cent?: number;
  bus?: Bus; pan?: number;
}

export interface RauschOpt {
  art: 'lowpass' | 'highpass' | 'bandpass';
  f: number; f2?: number; q?: number;
  bei?: number; dauer: number; vol: number; an?: number;
  bus?: Bus; pan?: number;
}

/** Was ein Rezept vom Werk bekommt. */
export interface Kit {
  /** Zähler dieses Klangs (für Variation) */
  n: number;
  ton(o: TonOpt): void;
  rausch(o: RauschOpt): void;
}

type Rezept = (k: Kit) => void;

/** Glockenschlag mit ungeraden Teiltönen (klingt nach Metall). */
function glocke(k: Kit, f: number, bei: number, dauer: number, vol: number, bus?: Bus): void {
  k.ton({ f, bei, dauer, vol, an: 0.002, bus });
  k.ton({ f: f * 2.76, bei, dauer: dauer * 0.6, vol: vol * 0.4, an: 0.002, bus });
  k.ton({ f: f * 5.4, bei, dauer: dauer * 0.25, vol: vol * 0.18, an: 0.001, bus });
}

/** Klopfen auf Holz. */
function klopf(k: Kit, bei: number, vol: number): void {
  k.ton({ f: 190, f2: 120, bei, dauer: 0.07, vol, an: 0.002 });
  k.rausch({ art: 'bandpass', f: 520, q: 2.5, bei, dauer: 0.04, vol: vol * 0.6, an: 0.001 });
}

export const KLAENGE: Record<Exclude<SoundId, 'schritt'>, Rezept> = {
  /* ----------------------------- Oberfläche ----------------------------- */
  tipp: (k) => {
    k.ton({ f: 860, f2: 640, dauer: 0.045, vol: 0.1, an: 0.002 });
    k.rausch({ art: 'highpass', f: 3200, dauer: 0.012, vol: 0.03, an: 0.001 });
  },
  zurueck: (k) => {
    k.ton({ f: 520, f2: 360, dauer: 0.08, vol: 0.1, an: 0.003 });
  },
  bestaetigt: (k) => {
    k.ton({ f: 660, dauer: 0.13, vol: 0.1 });
    k.ton({ f: 990, bei: 0.075, dauer: 0.2, vol: 0.1 });
    k.ton({ typ: 'triangle', f: 1980, bei: 0.075, dauer: 0.1, vol: 0.025 });
  },
  fehler: (k) => {
    k.ton({ typ: 'triangle', f: 208, f2: 196, dauer: 0.11, vol: 0.14, tp: 900 });
    k.ton({ typ: 'triangle', f: 165, f2: 150, bei: 0.12, dauer: 0.16, vol: 0.14, tp: 900 });
  },
  geld: (k) => {
    // helles Münz-Doppel: zwei kurze Klänge, der zweite höher und länger
    k.ton({ f: 1976, dauer: 0.09, vol: 0.09, an: 0.001 });
    k.ton({ f: 2960, dauer: 0.07, vol: 0.04, an: 0.001 });
    k.ton({ f: 2637, bei: 0.085, dauer: 0.34, vol: 0.1, an: 0.001 });
    k.ton({ f: 3951, bei: 0.085, dauer: 0.22, vol: 0.04, an: 0.001 });
    k.rausch({ art: 'highpass', f: 6000, dauer: 0.02, vol: 0.03, an: 0.001 });
  },
  nachricht: (k) => {
    k.ton({ f: 784, dauer: 0.16, vol: 0.11, an: 0.003 });
    k.ton({ typ: 'triangle', f: 1568, dauer: 0.07, vol: 0.03 });
    k.ton({ f: 1047, bei: 0.11, dauer: 0.3, vol: 0.11, an: 0.003 });
    k.ton({ typ: 'triangle', f: 2094, bei: 0.11, dauer: 0.1, vol: 0.03 });
  },
  kamera: (k) => {
    // Verschluss: auf – kurze Stille – zu
    k.rausch({ art: 'highpass', f: 2800, dauer: 0.018, vol: 0.16, an: 0.001 });
    k.ton({ f: 150, f2: 90, dauer: 0.03, vol: 0.08, an: 0.001 });
    k.rausch({ art: 'bandpass', f: 1700, q: 1.2, bei: 0.07, dauer: 0.035, vol: 0.14, an: 0.001 });
    k.ton({ f: 120, f2: 70, bei: 0.07, dauer: 0.04, vol: 0.07, an: 0.001 });
  },
  abschluss: (k) => {
    // kleine aufsteigende Figur: C – E – G – hohes C, der letzte Ton klingt aus
    const hz = [523.25, 659.26, 783.99, 1046.5];
    hz.forEach((f, i) => {
      const letzter = i === hz.length - 1;
      k.ton({ typ: 'triangle', f, bei: i * 0.115, dauer: letzter ? 0.7 : 0.16, vol: 0.12, an: 0.004, bus: 'musik' });
      k.ton({ f: f * 2, bei: i * 0.115, dauer: letzter ? 0.45 : 0.09, vol: 0.035, an: 0.004, bus: 'musik' });
    });
    k.ton({ f: 261.63, bei: 0.345, dauer: 0.7, vol: 0.06, an: 0.02, bus: 'musik' });
  },

  /* ------------------------------ Dinge ------------------------------ */
  papier: (k) => {
    k.rausch({ art: 'bandpass', f: 2400, f2: 4600, q: 0.9, dauer: 0.12, vol: 0.09, an: 0.01 });
    k.rausch({ art: 'bandpass', f: 3800, f2: 2600, q: 1.1, bei: 0.1, dauer: 0.14, vol: 0.07, an: 0.02 });
  },
  falten: (k) => {
    k.rausch({ art: 'bandpass', f: 3000, f2: 5200, q: 1.2, dauer: 0.09, vol: 0.08, an: 0.008 });
    [0.1, 0.15, 0.24].forEach((bei, i) => k.rausch({ art: 'highpass', f: 4200 + i * 500, bei, dauer: 0.022, vol: 0.07, an: 0.001 }));
    k.rausch({ art: 'bandpass', f: 2000, q: 1, bei: 0.27, dauer: 0.1, vol: 0.05, an: 0.02 });
  },
  schluessel: (k) => {
    // Schlüsselbund klimpert, dann greift das Schloss
    [3150, 4180, 2740].forEach((f, i) => {
      k.ton({ f, bei: i * 0.065, dauer: 0.06, vol: 0.045, an: 0.001 });
      k.rausch({ art: 'highpass', f: 5000, bei: i * 0.065, dauer: 0.012, vol: 0.04, an: 0.001 });
    });
    k.ton({ f: 170, f2: 110, bei: 0.26, dauer: 0.06, vol: 0.12, an: 0.002 });
    k.rausch({ art: 'bandpass', f: 900, q: 2, bei: 0.26, dauer: 0.03, vol: 0.08, an: 0.001 });
  },
  tuer: (k) => {
    // leises Knarren, dann fällt die Tür ins Schloss
    k.ton({ typ: 'sawtooth', f: 170, f2: 230, dauer: 0.22, vol: 0.035, an: 0.04, tp: 700 });
    k.ton({ f: 95, f2: 55, bei: 0.2, dauer: 0.14, vol: 0.2, an: 0.003 });
    k.rausch({ art: 'lowpass', f: 600, bei: 0.2, dauer: 0.06, vol: 0.12, an: 0.002 });
  },
  tuerglocke: (k) => {
    // Ladenglocke über der Tür: zwei Schläge, der zweite tiefer
    glocke(k, 1568, 0, 0.9, 0.09);
    glocke(k, 1318.5, 0.17, 1.1, 0.08);
  },
  klingel: (k) => {
    // jemand steht vor der Tür: kurzes Schellen, dann zwei Klopfer aufs Holz
    for (let i = 0; i < 6; i++) glocke(k, 1245, i * 0.045, 0.12, 0.05);
    klopf(k, 0.48, 0.16);
    klopf(k, 0.66, 0.18);
  },
  fenster: (k) => {
    // Holzrahmen schiebt sich auf und schlägt leicht an
    k.rausch({ art: 'bandpass', f: 380, f2: 900, q: 3, dauer: 0.32, vol: 0.1, an: 0.05 });
    k.ton({ typ: 'sawtooth', f: 240, f2: 310, dauer: 0.3, vol: 0.02, an: 0.05, tp: 800 });
    k.ton({ f: 130, f2: 85, bei: 0.33, dauer: 0.08, vol: 0.14, an: 0.002 });
  },
  pflanze: (k) => {
    // Blätter rascheln, ein weicher Zupfer
    k.rausch({ art: 'bandpass', f: 1700, f2: 2600, q: 0.8, dauer: 0.16, vol: 0.06, an: 0.03 });
    k.ton({ f: 392, f2: 523, bei: 0.05, dauer: 0.2, vol: 0.07, an: 0.006 });
    k.ton({ typ: 'triangle', f: 784, bei: 0.05, dauer: 0.08, vol: 0.02 });
  },
  kasse: (k) => {
    // Hebel, Schublade, Glöckchen
    k.rausch({ art: 'lowpass', f: 900, dauer: 0.05, vol: 0.14, an: 0.002 });
    k.ton({ f: 140, f2: 80, dauer: 0.07, vol: 0.14, an: 0.002 });
    k.rausch({ art: 'bandpass', f: 600, f2: 1100, q: 1.5, bei: 0.08, dauer: 0.13, vol: 0.06, an: 0.03 });
    glocke(k, 2093, 0.16, 0.55, 0.09);
  },

  /* ---------------------------- Straße und Hafen ---------------------------- */
  bahn_kommt: (k) => {
    // Bimmeln, dann rollt die Bahn heran: Rumpeln und das Singen des Motors werden lauter
    glocke(k, 1175, 0, 0.3, 0.06);
    glocke(k, 1175, 0.28, 0.35, 0.06);
    k.rausch({ art: 'lowpass', f: 110, f2: 320, dauer: 2.6, vol: 0.2, an: 1.9 });
    k.rausch({ art: 'bandpass', f: 1400, f2: 2200, q: 1.5, bei: 0.6, dauer: 2, vol: 0.04, an: 1.5 });
    k.ton({ typ: 'sawtooth', f: 104, f2: 156, bei: 0.2, dauer: 2.4, vol: 0.05, an: 1.6, tp: 520 });
  },
  bahn_bremse: (k) => {
    // Quietschen, das absinkt, Rumpeln läuft aus, am Ende zischt die Luft
    const hoch = 2350;
    k.ton({ f: hoch, kurve: [hoch, hoch * 1.02, hoch * 0.97, hoch * 0.99, hoch * 0.9, hoch * 0.84], dauer: 0.95, vol: 0.035, an: 0.08 });
    k.ton({ f: hoch * 1.5, f2: hoch * 1.28, dauer: 0.8, vol: 0.012, an: 0.1 });
    k.rausch({ art: 'lowpass', f: 300, f2: 90, dauer: 1.3, vol: 0.16, an: 0.03 });
    k.rausch({ art: 'highpass', f: 2600, bei: 1.15, dauer: 0.38, vol: 0.07, an: 0.02 });
  },
  hafenhorn: (k) => {
    // tiefes Schiffshorn mit Quinte, schwillt an und hallt als fernes Echo nach
    const lagen: [number, number][] = [[87.31, 0.16], [130.81, 0.1], [174.61, 0.04]];
    for (const [f, vol] of lagen) {
      k.ton({ typ: 'sawtooth', f, dauer: 2.3, vol, an: 0.3, tp: 420, cent: -5 });
      k.ton({ typ: 'sawtooth', f, dauer: 2.3, vol: vol * 0.8, an: 0.3, tp: 420, cent: 6 });
    }
    k.ton({ typ: 'sawtooth', f: 87.31, bei: 0.42, dauer: 2.4, vol: 0.035, an: 0.4, tp: 260, pan: -0.4 });
  },
  moewe: (k) => {
    // Kalles Stimme: zwei oder drei Rufe, jedes Mal etwas anders
    for (const r of moewenRufe(k.n)) {
      k.ton({ typ: 'sawtooth', f: r.hz[0] ?? 1000, kurve: r.hz, bei: r.start, dauer: r.dauer, vol: r.vol, an: 0.025, tp: 3400, bus: 'stimmen' });
      k.ton({ typ: 'square', f: (r.hz[0] ?? 1000) * 2.02, kurve: r.hz.map((f) => f * 2.02), bei: r.start, dauer: r.dauer * 0.8, vol: r.vol * 0.18, an: 0.03, tp: 4200, bus: 'stimmen' });
    }
  },
  fluegel: (k) => {
    // vier Flügelschläge, die sich entfernen
    for (let i = 0; i < 4; i++) {
      const hz = 420 * variation(k.n * 5 + i, 0.2);
      k.rausch({ art: 'bandpass', f: hz, f2: hz * 1.7, q: 1.1, bei: i * 0.115, dauer: 0.085, vol: 0.13 * (1 - i * 0.17), an: 0.025 });
    }
  },
};

/** Ein Schritt nach Bodenprofil. fuss wechselt 0/1 – linker und rechter Fuß klingen leicht verschieden. */
export function schrittKlang(k: Kit, p: SchrittProfil, fuss: number): void {
  const pan = fuss ? 0.12 : -0.12;
  k.ton({ f: p.koerperHz, f2: p.koerperHz2, dauer: p.koerperDauer, vol: p.koerperVol, an: 0.003, pan });
  k.rausch({ art: p.filter, f: p.rauschHz, q: p.guete, dauer: p.rauschDauer, vol: p.rauschVol, an: 0.003, pan });
  if (p.korn) k.rausch({ art: 'bandpass', f: p.rauschHz * 1.6, q: 1.4, bei: 0.028, dauer: p.rauschDauer * 0.6, vol: p.rauschVol * 0.45, an: 0.002, pan });
  if (p.nass) {
    k.rausch({ art: 'highpass', f: 3400, bei: 0.012, dauer: 0.11, vol: p.rauschVol * 0.55, an: 0.01, pan });
    k.rausch({ art: 'bandpass', f: 1500, f2: 900, q: 1.2, bei: 0.02, dauer: 0.07, vol: p.rauschVol * 0.35, an: 0.008, pan });
  }
}
