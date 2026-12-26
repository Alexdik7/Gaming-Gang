/** Nachbau eines AudioContext für Tests: merkt sich alle Knoten, Verbindungen und geplanten Werte. Macht keinen Ton. */

export interface Plan { art: 'set' | 'lin' | 'exp' | 'kurve' | 'abbruch'; wert: number; t: number; werte?: number[] }

export class Param {
  value: number;
  plan: Plan[] = [];
  constructor(v = 0) { this.value = v; }
  setValueAtTime(v: number, t: number): this { this.plan.push({ art: 'set', wert: v, t }); return this; }
  linearRampToValueAtTime(v: number, t: number): this { this.plan.push({ art: 'lin', wert: v, t }); return this; }
  exponentialRampToValueAtTime(v: number, t: number): this {
    if (!(v > 0)) throw new RangeError('exponentialRampToValueAtTime braucht einen Wert über 0');
    this.plan.push({ art: 'exp', wert: v, t }); return this;
  }
  setValueCurveAtTime(w: Float32Array, t: number, d: number): this {
    if (!(d > 0) || w.length < 2) throw new RangeError('Kurve braucht Dauer und mindestens zwei Werte');
    this.plan.push({ art: 'kurve', wert: w[w.length - 1] ?? 0, t, werte: Array.from(w) }); return this;
  }
  cancelScheduledValues(t: number): this { this.plan.push({ art: 'abbruch', wert: 0, t }); return this; }
  /** letzter Zielwert (Rampe oder gesetzter Wert) */
  ziel(): number {
    for (let i = this.plan.length - 1; i >= 0; i--) { const p = this.plan[i]; if (p && p.art !== 'abbruch') return p.wert; }
    return this.value;
  }
  /** höchster geplanter Wert */
  spitze(): number {
    const w = this.plan.filter((p) => p.art !== 'abbruch').map((p) => p.wert);
    return w.length ? Math.max(...w) : this.value;
  }
}

export class Knoten {
  ziele: Knoten[] = [];
  constructor(public art: string, public ctx: Attrappe) { ctx.knoten.push(this); }
  connect(z: Knoten): Knoten { this.ziele.push(z); return z; }
  disconnect(): void { this.ziele = []; }
  /** führt von hier ein Weg zum Knoten z? */
  erreicht(z: Knoten, gesehen = new Set<Knoten>()): boolean {
    if (this === z) return true;
    if (gesehen.has(this)) return false;
    gesehen.add(this);
    return this.ziele.some((n) => n.erreicht(z, gesehen));
  }
}

export class Verstaerker extends Knoten { gain = new Param(1); constructor(c: Attrappe) { super('gain', c); } }
export class Filter extends Knoten { type = 'lowpass'; frequency = new Param(350); Q = new Param(1); constructor(c: Attrappe) { super('filter', c); } }
export class Schwenk extends Knoten { pan = new Param(0); constructor(c: Attrappe) { super('pan', c); } }
export class Verzoegerung extends Knoten { delayTime = new Param(0); constructor(c: Attrappe) { super('delay', c); } }
export class Begrenzer extends Knoten {
  threshold = new Param(-24); knee = new Param(30); ratio = new Param(12); attack = new Param(0.003); release = new Param(0.25);
  constructor(c: Attrappe) { super('begrenzer', c); }
}
export class Quelle extends Knoten {
  startT: number | null = null; stopT: number | null = null;
  start(t = 0): void { if (this.startT !== null) throw new Error('Quelle zweimal gestartet'); this.startT = t; }
  stop(t = 0): void { this.stopT = t; }
}
export class Oszillator extends Quelle { type = 'sine'; frequency = new Param(440); detune = new Param(0); constructor(c: Attrappe) { super('osz', c); } }
export class PufferQuelle extends Quelle {
  buffer: Puffer | null = null; loop = false; playbackRate = new Param(1);
  constructor(c: Attrappe) { super('puffer', c); }
}
export class Puffer {
  daten: Float32Array;
  constructor(public length: number, public sampleRate: number) { this.daten = new Float32Array(length); }
  getChannelData(): Float32Array { return this.daten; }
}

export class Attrappe {
  static gebaut = 0;
  currentTime = 0;
  sampleRate = 8000;
  state: 'suspended' | 'running' | 'closed' | 'interrupted' = 'suspended';
  knoten: Knoten[] = [];
  destination: Knoten;
  aufrufe: string[] = [];
  constructor() { Attrappe.gebaut++; this.destination = new Knoten('ziel', this); }
  createGain(): Verstaerker { return new Verstaerker(this); }
  createBiquadFilter(): Filter { return new Filter(this); }
  createStereoPanner(): Schwenk { return new Schwenk(this); }
  createDelay(): Verzoegerung { return new Verzoegerung(this); }
  createDynamicsCompressor(): Begrenzer { return new Begrenzer(this); }
  createOscillator(): Oszillator { return new Oszillator(this); }
  createBufferSource(): PufferQuelle { return new PufferQuelle(this); }
  createBuffer(_kanaele: number, laenge: number, rate: number): Puffer { return new Puffer(laenge, rate); }
  resume(): Promise<void> { this.aufrufe.push('resume'); this.state = 'running'; return Promise.resolve(); }
  suspend(): Promise<void> { this.aufrufe.push('suspend'); this.state = 'suspended'; return Promise.resolve(); }

  von<T extends Knoten>(klasse: new (c: Attrappe) => T): T[] { return this.knoten.filter((k): k is T => k instanceof klasse); }
  /** Quellen, die endlos laufen (gestartet, in Schleife, nie gestoppt) */
  dauerquellen(): PufferQuelle[] { return this.von(PufferQuelle).filter((q) => q.loop && q.startT !== null && q.stopT === null); }
  /** alle Quellen mit Ton (ohne den stummen Ein-Wert-Puffer der Freischaltung) */
  klingende(): Quelle[] {
    return this.knoten.filter((k): k is Quelle => k instanceof Quelle && k.startT !== null && !(k instanceof PufferQuelle && (k.buffer?.length ?? 0) <= 1));
  }
}
