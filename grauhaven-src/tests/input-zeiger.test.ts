/* Eingabe mit nachgebauten Zeiger- und Tasten-Ereignissen: Stick, Blick, Tipp, Halten, Zoom, Mehrfinger-Trennung, Loslassen.
   Kleine Attrappen statt Browser: nur das, was createInput wirklich benutzt. */
import { beforeEach, describe, expect, it } from 'vitest';
import { createInput, type InputEnv } from '../src/input/index';
import type { InputApi, TapInfo } from '../src/app/contracts';

type Fn = (e: unknown) => void;
class Ziel {
  h = new Map<string, Fn[]>();
  addEventListener(t: string, f: Fn): void { const l = this.h.get(t) ?? []; l.push(f); this.h.set(t, l); }
  removeEventListener(t: string, f: Fn): void { const l = this.h.get(t); if (l) { const i = l.indexOf(f); if (i >= 0) l.splice(i, 1); } }
  sende(t: string, e: object = {}): Ereignis { const ev = new Ereignis(t, e); for (const f of [...(this.h.get(t) ?? [])]) f(ev); return ev; }
  zahl(): number { let n = 0; for (const l of this.h.values()) n += l.length; return n; }
}
class Ereignis {
  verhindert = false;
  [k: string]: unknown;
  constructor(public type: string, o: object) { Object.assign(this, o); }
  preventDefault(): void { this.verhindert = true; }
}
class Klassen {
  s = new Set<string>();
  add(c: string): void { this.s.add(c); }
  remove(c: string): void { this.s.delete(c); }
  contains(c: string): boolean { return this.s.has(c); }
  toggle(c: string, an?: boolean): void { if (an ?? !this.s.has(c)) this.s.add(c); else this.s.delete(c); }
}
class Element extends Ziel {
  className = ''; classList = new Klassen(); kinder: Element[] = []; eltern: Element | null = null;
  attr: Record<string, string> = {};
  style: { transform: string; props: Record<string, string>; setProperty(k: string, v: string): void } = {
    transform: '', props: {}, setProperty(k: string, v: string) { this.props[k] = v; },
  };
  gefangen = new Set<number>();
  constructor(public rect = { left: 0, top: 0, width: 390, height: 844 }) { super(); }
  setAttribute(k: string, v: string): void { this.attr[k] = v; }
  appendChild(c: Element): void { this.kinder.push(c); c.eltern = this; }
  remove(): void { if (this.eltern) { const i = this.eltern.kinder.indexOf(this); if (i >= 0) this.eltern.kinder.splice(i, 1); this.eltern = null; } }
  getBoundingClientRect(): { left: number; top: number; width: number; height: number } { return this.rect; }
  setPointerCapture(id: number): void { this.gefangen.add(id); }
  releasePointerCapture(id: number): void { this.gefangen.delete(id); }
}

interface Probe {
  surface: Element; ui: Element; win: Ziel; doc: Ziel & { hidden: boolean; createElement(t: string): Element };
  uhr: { t: number }; vor(ms: number): void; input: InputApi; ring: Element; knauf: Element;
  taps: TapInfo[]; holds: TapInfo[]; rufe: string[];
  ab(id: number, x: number, y: number, art?: string, button?: number): Ereignis;
  zu(id: number, x: number, y: number, art?: string): void;
  auf(id: number, art?: string): void;
  taste(code: string, extra?: object): Ereignis;
  tasteAuf(code: string): void;
}

function probe(rect = { left: 0, top: 0, width: 390, height: 844 }, touch = true, kreuz = false): Probe {
  const surface = new Element(rect), ui = new Element(rect), win = new Ziel();
  const doc = Object.assign(new Ziel(), { hidden: false, createElement: (_t: string) => new Element() });
  const uhr = { t: 1000 };
  let naechste = 1;
  const wecker = new Map<number, { um: number; fn: () => void }>();
  const env: InputEnv = {
    win: win as unknown as InputEnv['win'], doc: doc as unknown as InputEnv['doc'],
    now: () => uhr.t,
    setTimeout: (fn, ms) => { const id = naechste++; wecker.set(id, { um: uhr.t + ms, fn }); return id; },
    clearTimeout: id => { wecker.delete(id); },
    touch, kreuz,
  };
  const input = createInput(surface as unknown as HTMLElement, ui as unknown as HTMLElement, env);
  const taps: TapInfo[] = [], holds: TapInfo[] = [], rufe: string[] = [];
  input.on('tap', t => taps.push({ x: t.x, y: t.y }));
  input.on('hold', t => holds.push({ x: t.x, y: t.y }));
  for (const e of ['action', 'camera', 'phone', 'back', 'manual'] as const) input.on(e, () => rufe.push(e));
  const ring = ui.kinder[0], knauf = ring.kinder[0];
  return {
    surface, ui, win, doc, uhr, input, ring, knauf, taps, holds, rufe,
    vor(ms: number): void {
      const ziel = uhr.t + ms;
      for (;;) {
        let id = -1, um = Infinity;
        for (const [k, w] of wecker) if (w.um <= ziel && w.um < um) { id = k; um = w.um; }
        if (id < 0) break;
        const w = wecker.get(id)!; wecker.delete(id); uhr.t = w.um; w.fn();
      }
      uhr.t = ziel;
    },
    ab: (id, x, y, art = 'touch', button = 0) => surface.sende('pointerdown', { pointerId: id, clientX: x, clientY: y, pointerType: art, button }),
    zu: (id, x, y, art = 'touch') => { surface.sende('pointermove', { pointerId: id, clientX: x, clientY: y, pointerType: art }); },
    auf: (id, art = 'touch') => { surface.sende('pointerup', { pointerId: id, pointerType: art }); },
    taste: (code, extra = {}) => win.sende('keydown', { code, repeat: false, target: null, ...extra }),
    tasteAuf: code => { win.sende('keyup', { code }); },
  };
}

let p: Probe;
beforeEach(() => { p = probe(); });

describe('Stick', () => {
  it('erscheint am Aufsetzpunkt in der linken Bildhälfte unten, zeigt Ring und Knauf', () => {
    expect(p.ring.className).toBe('gh-stick');
    expect(p.knauf.className).toBe('gh-stick-knauf');
    expect(p.ring.classList.contains('aktiv')).toBe(false);
    const e = p.ab(1, 100, 600);
    expect(e.verhindert).toBe(true);
    expect(p.surface.gefangen.has(1)).toBe(true);
    expect(p.ring.classList.contains('aktiv')).toBe(true);
    expect(p.ring.style.transform).toBe('translate3d(100px, 600px, 0)');
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
    p.zu(1, 100, 565);
    expect(p.input.move.z).toBeCloseTo(0.5); expect(p.input.move.x).toBeCloseTo(0);
    expect(p.knauf.style.transform).toBe('translate3d(0.0px, -35.0px, 0)');
  });
  it('Totzone 10 px: kleine Bewegungen laufen nicht', () => {
    p.ab(1, 100, 600); p.zu(1, 106, 594);
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
  });
  it('Ausschlag über den Ring hinaus bleibt Länge 1, der Knauf bleibt auf dem Ring', () => {
    p.ab(1, 100, 600); p.zu(1, 400, 200);
    const m = p.input.move;
    expect(Math.hypot(m.x, m.z)).toBeCloseTo(1);
    expect(m.x).toBeCloseTo(0.6); expect(m.z).toBeCloseTo(0.8);
    expect(p.knauf.style.transform).toBe('translate3d(36.0px, -48.0px, 0)');
  });
  it('Sprint ab 90 % Ausschlag nach 180 ms – auch wenn der Finger danach stillhält', () => {
    p.ab(1, 100, 600); p.zu(1, 100, 544);
    expect(p.input.move.sprint).toBe(false);
    p.vor(170);
    expect(p.input.move.sprint).toBe(false);
    p.vor(20);
    expect(p.input.move.sprint).toBe(true);
    expect(p.ring.classList.contains('sprint')).toBe(true);
    p.zu(1, 100, 560);
    expect(p.input.move.sprint).toBe(false);
    expect(p.ring.classList.contains('sprint')).toBe(false);
  });
  it('Loslassen setzt alles zurück', () => {
    p.ab(1, 100, 600); p.zu(1, 100, 540); p.vor(300);
    expect(p.input.move.sprint).toBe(true);
    p.auf(1);
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
    expect(p.ring.classList.contains('aktiv')).toBe(false);
    expect(p.ring.style.transform).toBe('');
    expect(p.surface.gefangen.size).toBe(0);
  });
  it('am Bildrand bleibt die Ringmitte im Bild, mitten im Bild sitzt sie exakt unter dem Finger', () => {
    p.ab(1, 5, 840);
    expect(p.ring.style.transform).toBe('translate3d(44px, 800px, 0)');
    p.auf(1);
    p.ab(2, 60, 700);
    expect(p.ring.style.transform).toBe('translate3d(60px, 700px, 0)');
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
  });
  it('rechnet mit der Lage der Spielfläche im Fenster', () => {
    const q = probe({ left: 50, top: 20, width: 390, height: 844 });
    q.ab(1, 150, 620);
    expect(q.ring.style.transform).toBe('translate3d(100px, 600px, 0)');
    q.zu(1, 185, 620);
    expect(q.input.move.x).toBeCloseTo(0.5);
  });
  it('die Maus bedient nie den Stick', () => {
    p.ab(1, 100, 600, 'mouse');
    expect(p.ring.classList.contains('aktiv')).toBe(false);
    p.zu(1, 100, 540, 'mouse');
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
    expect(p.input.takeLook().dy).toBeLessThan(0);
  });
});

describe('Blick', () => {
  it('Ziehen außerhalb der Stick-Zone dreht mit 0,22° je Pixel; takeLook leert den Speicher', () => {
    p.ab(1, 300, 400);
    p.zu(1, 320, 400);
    p.zu(1, 400, 430);
    const l = p.input.takeLook();
    expect(l.dx).toBeCloseTo(100 * 0.22);    // der ganze Weg zählt, sobald die Tipp-Schwelle überschritten ist
    expect(l.dy).toBeCloseTo(30 * 0.22);
    const leer = p.input.takeLook();
    expect(leer.dx).toBe(0); expect(leer.dy).toBe(0);
  });
  it('unter 9 px Weg wackelt das Bild nicht', () => {
    p.ab(1, 300, 400); p.zu(1, 304, 403);
    const l = p.input.takeLook();
    expect(l.dx).toBe(0); expect(l.dy).toBe(0);
  });
  it('keine Trägheit: nach dem Loslassen kommt nichts mehr', () => {
    p.ab(1, 300, 400); p.zu(1, 360, 400); p.input.takeLook(); p.auf(1);
    p.vor(100);
    expect(p.input.takeLook().dx).toBe(0);
  });
  it('Maus: linke Taste ziehen = Blick, rechte Taste tut nichts', () => {
    p.ab(7, 200, 300, 'mouse', 2);
    p.zu(7, 300, 300, 'mouse');
    expect(p.input.takeLook().dx).toBe(0);
    p.ab(7, 200, 300, 'mouse', 0);
    p.zu(7, 300, 300, 'mouse');
    expect(p.input.takeLook().dx).toBeGreaterThan(10);
  });
  it('Bewegung ohne gedrückten Zeiger (Maus schwebt) wird ignoriert', () => {
    p.zu(7, 300, 300, 'mouse');
    expect(p.input.takeLook().dx).toBe(0);
  });
});

describe('Tipp und Halten', () => {
  it('kurzer Tipp (< 240 ms, < 9 px) meldet tap mit Koordinaten der Spielfläche', () => {
    p.ab(1, 300, 200); p.vor(120); p.zu(1, 303, 202); p.auf(1);
    expect(p.taps).toEqual([{ x: 303, y: 202 }]);
    expect(p.holds).toEqual([]);
  });
  it('zu langsam oder zu weit ist kein Tipp', () => {
    p.ab(1, 300, 200); p.vor(240); p.auf(1);
    p.ab(2, 300, 200); p.zu(2, 312, 200); p.zu(2, 300, 200); p.auf(2);   // hin und zurück zählt als Weg
    expect(p.taps).toEqual([]);
  });
  it('Halten 450 ms ohne Bewegung meldet hold genau einmal und danach keinen Tipp', () => {
    p.ab(1, 300, 200);
    p.vor(449); expect(p.holds).toEqual([]);
    p.vor(1); expect(p.holds).toEqual([{ x: 300, y: 200 }]);
    p.vor(1000); p.auf(1);
    expect(p.holds.length).toBe(1);
    expect(p.taps).toEqual([]);
  });
  it('Bewegung bricht das Halten ab', () => {
    p.ab(1, 300, 200); p.vor(200); p.zu(1, 330, 200); p.vor(600);
    expect(p.holds).toEqual([]);
  });
  it('früh loslassen bricht das Halten ab', () => {
    p.ab(1, 300, 200); p.vor(300); p.auf(1); p.vor(600);
    expect(p.holds).toEqual([]);
  });
  it('kurzer Tipp in der Stick-Zone bleibt ein Tipp (Ziele dort sind antippbar)', () => {
    p.ab(1, 100, 600); p.vor(80); p.auf(1);
    expect(p.taps).toEqual([{ x: 100, y: 600 }]);
  });
  it('Mausklick ohne Ziehen = tap', () => {
    p.ab(7, 250, 250, 'mouse'); p.vor(60); p.auf(7, 'mouse');
    expect(p.taps).toEqual([{ x: 250, y: 250 }]);
  });
  it('Koordinaten sind relativ zur Spielfläche', () => {
    const q = probe({ left: 50, top: 20, width: 390, height: 844 });
    q.ab(1, 350, 220); q.vor(50); q.auf(1);
    expect(q.taps).toEqual([{ x: 300, y: 200 }]);
  });
});

describe('Mehrere Finger', () => {
  it('Stick und Blick gleichzeitig bleiben über die pointerId getrennt', () => {
    p.ab(1, 100, 600); p.zu(1, 100, 565);
    p.ab(2, 300, 300); p.zu(2, 350, 300);
    expect(p.input.move.z).toBeCloseTo(0.5);
    expect(p.input.takeLook().dx).toBeCloseTo(50 * 0.22);
    p.zu(1, 135, 600);
    expect(p.input.move.x).toBeCloseTo(0.5); expect(p.input.move.z).toBeCloseTo(0);
    expect(p.input.takeLook().dx).toBe(0);
    expect(p.surface.gefangen.has(1) && p.surface.gefangen.has(2)).toBe(true);
    p.auf(2);
    expect(p.input.move.x).toBeCloseTo(0.5);                 // Stick läuft weiter
    p.zu(2, 380, 300);                                       // Nachzügler eines gelösten Fingers
    expect(p.input.takeLook().dx).toBe(0);
    p.auf(1);
    expect(p.input.move.x).toBe(0);
  });
  it('Blick zuerst, Stick danach geht genauso', () => {
    p.ab(5, 300, 300); p.zu(5, 340, 300);
    p.ab(6, 80, 700); p.zu(6, 80, 640);
    expect(p.input.move.z).toBeCloseTo(1);
    p.zu(5, 380, 300);
    expect(p.input.takeLook().dx).toBeCloseTo(80 * 0.22);
  });
  it('ein zweiter Finger in der Stick-Zone übernimmt den Stick nicht', () => {
    p.ab(1, 100, 600); p.zu(1, 100, 565);
    p.ab(2, 120, 700); p.zu(2, 180, 700);
    expect(p.input.move.z).toBeCloseTo(0.5); expect(p.input.move.x).toBeCloseTo(0);
    expect(p.input.takeLook().dx).toBeGreaterThan(0);        // er schaut stattdessen
  });
  it('zwei Finger spreizen = Zoom heran, zusammen = weg; danach kein Tipp, kein Halten, kein Blick', () => {
    p.ab(1, 250, 300); p.ab(2, 350, 300);
    p.zu(2, 400, 300);
    const heran = p.input.takeZoom();
    expect(heran).toBeLessThan(0);
    expect(heran).toBeCloseTo(-50 * 0.0115);
    expect(p.input.takeZoom()).toBe(0);
    p.zu(1, 350, 300);
    expect(p.input.takeZoom()).toBeGreaterThan(0);
    expect(p.input.takeLook().dx).toBe(0);
    p.vor(600);
    p.auf(1); p.auf(2);
    expect(p.taps).toEqual([]); expect(p.holds).toEqual([]);
  });
  it('schneller Zwei-Finger-Tipp löst keinen Tipp aus', () => {
    p.ab(1, 250, 300); p.ab(2, 300, 300); p.vor(60); p.auf(1); p.auf(2);
    expect(p.taps).toEqual([]);
  });
  it('Zoom neben laufendem Stick: der Stick-Finger zählt nicht mit', () => {
    p.ab(1, 100, 600); p.zu(1, 100, 560);
    p.ab(2, 300, 300); p.zu(2, 340, 300);
    expect(p.input.takeZoom()).toBe(0);
    expect(p.input.takeLook().dx).toBeGreaterThan(0);
  });
  it('dieselbe pointerId zweimal aufgesetzt wird nicht doppelt geführt', () => {
    p.ab(1, 300, 300); p.ab(1, 300, 300);
    p.zu(1, 350, 300);
    expect(p.input.takeLook().dx).toBeCloseTo(50 * 0.22);
    expect(p.input.takeZoom()).toBe(0);
  });
});

describe('Loslassen', () => {
  const haengt = (q: Probe): void => { q.ab(1, 100, 600); q.zu(1, 100, 540); q.ab(2, 300, 300); q.zu(2, 350, 300); };
  const frei = (q: Probe): void => {
    expect(q.input.move).toEqual({ x: 0, z: 0, sprint: false });
    expect(q.ring.classList.contains('aktiv')).toBe(false);
    expect(q.surface.gefangen.size).toBe(0);
    const l = q.input.takeLook(); expect(l.dx).toBe(0); expect(l.dy).toBe(0);
    q.zu(1, 100, 500); q.zu(2, 380, 300);                    // Nachzügler bewirken nichts mehr
    expect(q.input.move).toEqual({ x: 0, z: 0, sprint: false });
    expect(q.input.takeLook().dx).toBe(0);
  };
  it('pointercancel löst genau diesen Finger', () => {
    haengt(p);
    p.surface.sende('pointercancel', { pointerId: 1 });
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
    expect(p.ring.classList.contains('aktiv')).toBe(false);
    p.zu(2, 400, 300);
    expect(p.input.takeLook().dx).toBeGreaterThan(0);
  });
  it('lostpointercapture löst den Finger', () => {
    haengt(p);
    p.surface.sende('lostpointercapture', { pointerId: 1 });
    expect(p.input.move.z).toBe(0);
  });
  it('Fenster verliert den Fokus → alles los', () => { haengt(p); p.win.sende('blur'); frei(p); });
  it('Seite wird verborgen → alles los', () => { haengt(p); p.doc.hidden = true; p.doc.sende('visibilitychange'); frei(p); });
  it('Seite wird verlassen → alles los', () => { haengt(p); p.win.sende('pagehide'); frei(p); });
  it('Gerät wird gedreht → alles los', () => {
    haengt(p);
    p.surface.rect = { left: 0, top: 0, width: 844, height: 390 };
    p.win.sende('resize');
    frei(p);
  });
  it('Größenänderung ohne Formatwechsel (Adressleiste) lässt den Stick in Ruhe', () => {
    haengt(p);
    p.surface.rect = { left: 0, top: 0, width: 390, height: 780 };
    p.win.sende('resize');
    expect(p.input.move.z).toBeCloseTo(1);
  });
  it('releaseAll und gehaltene Tasten', () => {
    haengt(p); p.taste('KeyW'); p.taste('ShiftLeft');
    p.input.releaseAll();
    frei(p);
  });
  it('ein Halten, das beim Loslassen noch lief, meldet sich nicht mehr', () => {
    p.ab(1, 300, 200); p.vor(200); p.win.sende('blur'); p.vor(600);
    expect(p.holds).toEqual([]);
  });
});

describe('Tastatur und Maus', () => {
  it('WASD und Pfeile laufen, schräg mit Länge 1, Umschalt sprintet nur in Bewegung', () => {
    p.taste('KeyW');
    expect(p.input.move).toEqual({ x: 0, z: 1, sprint: false });
    p.taste('ArrowRight');
    expect(Math.hypot(p.input.move.x, p.input.move.z)).toBeCloseTo(1);
    expect(p.input.move.x).toBeGreaterThan(0);
    p.taste('ShiftLeft');
    expect(p.input.move.sprint).toBe(true);
    p.tasteAuf('KeyW'); p.tasteAuf('ArrowRight');
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
    p.taste('KeyS'); p.taste('KeyA');
    expect(p.input.move.z).toBeLessThan(0); expect(p.input.move.x).toBeLessThan(0);
  });
  it('E/Leertaste, V/C, Tab/T, Esc, F1 melden ihre Absicht genau einmal (Tastenwiederholung zählt nicht)', () => {
    for (const c of ['KeyE', 'Space', 'KeyV', 'KeyC', 'Tab', 'KeyT', 'Escape', 'F1']) p.taste(c);
    expect(p.rufe).toEqual(['action', 'action', 'camera', 'camera', 'phone', 'phone', 'back', 'manual']);
    p.taste('KeyE', { repeat: true }); p.taste('Escape', { repeat: true });
    expect(p.rufe.length).toBe(8);
  });
  it('Tab und F1 behalten ihre Browser-Wirkung nicht', () => {
    expect(p.taste('Tab').verhindert).toBe(true);
    expect(p.taste('F1').verhindert).toBe(true);
    expect(p.taste('KeyQ').verhindert).toBe(false);
  });
  it('Tasten in einem Textfeld und mit Strg/Cmd bedienen das Spiel nicht', () => {
    p.taste('KeyW', { target: { tagName: 'INPUT' } });
    p.taste('KeyE', { target: { tagName: 'TEXTAREA' } });
    p.taste('KeyV', { ctrlKey: true });
    p.taste('KeyT', { metaKey: true });
    expect(p.input.move.z).toBe(0);
    expect(p.rufe).toEqual([]);
  });
  it('Leertaste auf einem Knopf der Oberfläche drückt nur den Knopf', () => {
    const e = p.taste('Space', { target: { tagName: 'BUTTON' } });
    expect(p.rufe).toEqual([]);
    expect(e.verhindert).toBe(false);
  });
  it('der Stick hat Vorrang vor den Tasten', () => {
    p.taste('KeyS');
    p.ab(1, 100, 600); p.zu(1, 100, 540);
    expect(p.input.move.z).toBeCloseTo(1);
    p.auf(1);
    expect(p.input.move.z).toBe(-1);
  });
  it('Mausrad zoomt in Rasten und blättert die Seite nicht', () => {
    const e = p.surface.sende('wheel', { deltaY: 120 });
    p.surface.sende('wheel', { deltaY: 120 });
    expect(e.verhindert).toBe(true);
    expect(p.input.takeZoom()).toBeCloseTo(0.5);
    p.surface.sende('wheel', { deltaY: -3 });
    expect(p.input.takeZoom()).toBeCloseTo(-0.25);
  });
});

describe('Ruhezustand und Aufräumen', () => {
  it('setEnabled(false) lässt alles los und meldet nur noch back', () => {
    p.ab(1, 100, 600); p.zu(1, 100, 540); p.taste('KeyD');
    p.input.setEnabled(false);
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
    expect(p.ring.classList.contains('aktiv')).toBe(false);
    expect(p.ring.classList.contains('aus')).toBe(true);
    p.ab(2, 300, 300); p.zu(2, 380, 300); p.vor(50); p.auf(2);
    p.ab(3, 300, 300); p.vor(600); p.auf(3);
    p.taste('KeyW'); p.taste('KeyE'); p.taste('KeyV'); p.taste('Tab'); p.taste('F1');
    p.surface.sende('wheel', { deltaY: 100 });
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });
    expect(p.input.takeLook().dx).toBe(0);
    expect(p.input.takeZoom()).toBe(0);
    expect(p.taps).toEqual([]); expect(p.holds).toEqual([]); expect(p.rufe).toEqual([]);
    p.taste('Escape');
    expect(p.rufe).toEqual(['back']);
    p.input.setEnabled(true);
    expect(p.ring.classList.contains('aus')).toBe(false);
    expect(p.input.move).toEqual({ x: 0, z: 0, sprint: false });   // vorher gedrückte Tasten gelten nicht weiter
    p.taste('KeyW');
    expect(p.input.move.z).toBe(1);
  });
  it('ein Halten, das beim Abschalten lief, meldet sich nicht', () => {
    p.ab(1, 300, 200); p.vor(100); p.input.setEnabled(false); p.vor(800);
    expect(p.holds).toEqual([]);
  });
  it('die Spielfläche bekommt touch-action none und lässt weder Menü noch Markieren noch Doppeltipp-Zoom zu', () => {
    expect(p.surface.style.props['touch-action']).toBe('none');
    expect(p.surface.style.props['user-select']).toBe('none');
    expect(p.surface.style.props['-webkit-touch-callout']).toBe('none');
    for (const t of ['contextmenu', 'dblclick', 'selectstart', 'touchstart', 'touchmove', 'gesturestart'])
      expect(p.surface.sende(t).verhindert, t).toBe(true);
  });
  it('gehört wird nur auf der Spielfläche: der Behälter der Oberfläche bekommt keine Zuhörer', () => {
    expect(p.ui.zahl()).toBe(0);
    expect(p.ring.zahl()).toBe(0);
  });
  it('Ruhebild des Sticks nur auf Geräten mit Berührung', () => {
    expect(p.ring.classList.contains('touch')).toBe(true);
    const q = probe(undefined, false);
    expect(q.ring.classList.contains('touch')).toBe(false);
    q.ab(1, 100, 600);                                       // erste Berührung schaltet es ein
    expect(q.ring.classList.contains('touch')).toBe(true);
  });
  it('dispose entfernt alle Zuhörer und den Stick', () => {
    p.ab(1, 100, 600);
    p.input.dispose();
    expect(p.surface.zahl()).toBe(0); expect(p.win.zahl()).toBe(0); expect(p.doc.zahl()).toBe(0);
    expect(p.ui.kinder.length).toBe(0);
    p.input.dispose();                                       // zweimal schadet nicht
  });
});

describe('Steuerkreuz (v0.2.1)', () => {
  // Die Attrappe gibt jedem Element das Rechteck 390×844 – die Kreuzmitte liegt also bei (195, 422).
  it('hoch läuft vorwärts, rechts dreht die Sicht statt zur Seite zu laufen', () => {
    const p = probe(undefined, true, true);
    expect(p.ring.classList.contains('kreuz')).toBe(true);
    p.ab(1, 195, 372);
    expect(p.input.move.z).toBe(1); expect(p.input.move.x).toBe(0);
    p.input.takeLook(); p.uhr.t += 100;
    expect(p.input.takeLook().dx).toBe(0);
    p.zu(1, 245, 422);
    expect(p.input.move.z).toBe(0); expect(p.input.move.x).toBe(0);
    p.uhr.t += 100;
    expect(p.input.takeLook().dx).toBeCloseTo(11.5, 1);
    p.zu(1, 235, 382);                                         // schräg: laufen und langsamer drehen
    expect(p.input.move.z).toBe(1);
    p.uhr.t += 100;
    expect(p.input.takeLook().dx).toBeCloseTo(8.5, 1);
    p.auf(1);
    p.uhr.t += 100;
    expect(p.input.takeLook().dx).toBe(0); expect(p.input.move.z).toBe(0);
  });
  it('weit außen wird gerannt, neben dem Kreuz bleibt die Fläche für Blick und Tipp', () => {
    const p = probe(undefined, true, true);
    p.ab(1, 195, 352); p.uhr.t += 250;
    expect(p.input.move.sprint).toBe(true);
    p.auf(1);
    p.ab(2, 40, 800); p.auf(2);
    expect(p.input.move.z).toBe(0); expect(p.taps.length).toBe(1);
  });
});
