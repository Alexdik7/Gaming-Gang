/**
 * Rausch-Vorräte als reine Zahlenreihen: weißes Rauschen für kurze Geräusche und Regen, dazu Wind und Wasser mit
 * eingerechneten Böen und Wellen. Weil die Bewegung schon im Vorrat steckt, braucht jedes Dauergeräusch nur EINE Quelle.
 * Der Zufall kommt aus einem festen Startwert – jede Sitzung klingt gleich, Tests sind wiederholbar.
 */

/** Kleiner Zufallsgenerator (mulberry32): gleicher Startwert → gleiche Folge, Werte 0…1. */
export function zufallsfolge(start: number): () => number {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Weißes Rauschen −1…1. */
export function weiss(laenge: number, start = 24): Float32Array {
  const z = zufallsfolge(start);
  const d = new Float32Array(laenge);
  for (let i = 0; i < laenge; i++) d[i] = z() * 2 - 1;
  return d;
}

/** Braunes (tiefes) Rauschen, auf höchstens 1 normiert. Anfang und Ende werden ineinander geblendet (Schleife ohne Knacken). */
export function braun(laenge: number, start: number): Float32Array {
  const z = zufallsfolge(start);
  const d = new Float32Array(laenge);
  let v = 0, max = 0.0001;
  for (let i = 0; i < laenge; i++) {
    v = (v + (z() * 2 - 1) * 0.02) * 0.995;
    d[i] = v;
  }
  const blende = Math.min(2048, laenge >> 2);
  for (let i = 0; i < blende; i++) {
    const k = i / blende;
    const j = laenge - blende + i;
    const ende = d[j] ?? 0;
    d[j] = ende * (1 - k) + (d[i] ?? 0) * k;
  }
  for (let i = 0; i < laenge; i++) max = Math.max(max, Math.abs(d[i] ?? 0));
  for (let i = 0; i < laenge; i++) d[i] = (d[i] ?? 0) / max;
  return d;
}

/**
 * Hüllkurve 0…1 über eine Schleife (pos 0…1). Nur ganze Perioden, damit Ende und Anfang zusammenpassen.
 * wind: lange Böen mit kurzem Flattern. wasser: zwei ungleiche Wellen, die anrollen und auslaufen.
 */
export function huelle(art: 'wind' | 'wasser', pos: number): number {
  const p = pos - Math.floor(pos);
  const w = Math.PI * 2 * p;
  if (art === 'wind') {
    const v = 0.55 + 0.28 * Math.sin(w - 1.2) + 0.12 * Math.sin(3 * w + 0.7) + 0.05 * Math.sin(7 * w);
    return Math.min(1, Math.max(0, v));
  }
  // zwei Wellen je Schleife: steil ansteigen, lang auslaufen
  const welle = (q: number, gr: number): number => {
    const x = q - Math.floor(q);
    return gr * (x < 0.3 ? x / 0.3 : Math.pow(1 - (x - 0.3) / 0.7, 2));
  };
  return Math.min(1, 0.12 + welle(p * 2, 0.6) + welle(p * 2 + 0.55, 0.28) * 0.6);
}

/** Wind- oder Wasser-Vorrat: braunes Rauschen mal Hüllkurve. */
export function vorrat(art: 'wind' | 'wasser', laenge: number): Float32Array {
  const d = braun(laenge, art === 'wind' ? 7 : 13);
  for (let i = 0; i < laenge; i++) d[i] = (d[i] ?? 0) * huelle(art, i / laenge);
  return d;
}
