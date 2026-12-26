/**
 * REQUISITEN der ersten Etappe: drei Töpfe mit Flora 001 auf der Fensterbank, Umschlag, Koffer, Brötchen, Pizza,
 * Glocke, Schachtel, Brief, Schlüssel, Handy. Alles Sichtbare leitet sync(s) aus dem Spielstand ab; Lage aus world/layout.
 *
 * Tragen: carry(ding, hand) hängt das Ding an die Halterung. Koffer, Pizza, Schachtel, Schlüssel und Brötchen richten
 * sich dabei lotrecht aus (nur die Blickrichtung der Halterung zählt, −Z = vorn); Handy und Brief folgen der Hand ganz
 * (+Y der Halterung = oben, +Z = zum Gesicht). carry(ding, null) legt ab: Koffer und Pizza stehen dann an ihrem Platz.
 */
import * as THREE from 'three';
import type { FrameCtx, PropsApi } from '../../app/contracts';
import type { GameEvent, GameState, StepId, Vec3 } from '../../domain/types';
import { POINTS } from '../../world/layout';
import { canvasTex, mat } from '../kit';
import { glockenMat } from './atlas';
import { baueBrief, baueBroetchen, baueGlockeLose, baueHandy, baueKoffer, baueKruemel, bauePizza, baueSchachtel, baueSchluessel, baueUmschlag } from './dinge';
import { baueTopf, bauePflanze, type Pflanze } from './flora';

type DingId = 'koffer' | 'pizza' | 'schachtel' | 'broetchen' | 'handy' | 'brief' | 'schluessel';
type FestId = 'umschlag' | 'glocke' | 'kruemel';

const SCHRITTE: StepId[] = ['m01.bahn', 'm01.haustuer', 'm01.brief', 'm01.dach', 'm02.spiegel', 'm03.fenster', 'm03.blick', 'm03.tuer',
  'm04.toepfe', 'm04.paula', 'm05.glocke', 'm05.tisch', 'm06.auftrag', 'm06.hof', 'm06.benno', 'frei'];
const nr = (s: StepId) => SCHRITTE.indexOf(s);

const DREH_SEK = 0.4;
/** kleine Unterschiede im Wuchs je Topf (Drehung, Größe, Höhe, Spiegelung) */
const WUCHS = [{ ry: 0, s: 1, h: 1, z: 1 }, { ry: 0.2, s: 0.94, h: 1.06, z: -1 }, { ry: -0.24, s: 1.05, h: 0.95, z: 1 }];
/** Lage des gekippten Topfs: zum Raum hin angehoben, Boden zeigt nach Osten und ein wenig nach oben */
const KIPP = { dx: 0.27, dy: 0.25, rz: 1.74, bogen: 0.05 };

interface Topf {
  id: string; fuss: Vec3; gruppe: THREE.Group; topf: THREE.Object3D | null; zeichen: number;
  pflanze: Pflanze | null; gepflueckt: boolean;
  k: number; ziel: number; warten: Array<() => void>; phase: number;
}
interface Ding {
  halter: THREE.Group; modell: THREE.Object3D; hand: THREE.Object3D | null;
  /** richtet sich in der Hand lotrecht aus */
  lot: boolean;
  /** Lage des Modells in der Hand (Griffpunkt → Ursprung der Halterung) */
  griff: { x: number; y: number; z: number; rx: number; ry: number; rz: number };
  /** Ruheplatz in der Welt */
  ruhe: { p: Vec3; ry: number; rx?: number; rz?: number } | null;
  /** wurde abgestellt (Koffer, Pizza) und bleibt darum sichtbar */
  abgestellt: boolean;
  sichtbar: boolean; pop: number;
}

const add = (p: Vec3, x: number, y: number, z: number): Vec3 => ({ x: p.x + x, y: p.y + y, z: p.z + z });

function scheinBild(): THREE.CanvasTexture {
  return canvasTex('props:schein', 64, 64, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)'); g.addColorStop(0.6, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }, { repeat: false });
}

export function createProps(): PropsApi {
  const root = new THREE.Group(); root.name = 'requisiten';
  const tq = new THREE.Quaternion(), tq2 = new THREE.Quaternion(), te = new THREE.Euler(), tv = new THREE.Vector3();

  /* ------------------------------ Töpfe ------------------------------ */
  const toepfe: Topf[] = ['topf1', 'topf2', 'topf3'].map((id, i) => {
    const fuss = POINTS[`p:${id}`]!; const gruppe = new THREE.Group(); gruppe.name = id; gruppe.userData.keep = true;
    gruppe.position.set(fuss.x, fuss.y, fuss.z); gruppe.visible = false; root.add(gruppe);
    return { id, fuss, gruppe, topf: null, zeichen: 0, pflanze: null, gepflueckt: false, k: 0, ziel: 0, warten: [], phase: i * 2.1 };
  });
  const MAXG = 9;
  const scheinPos = new Float32Array(MAXG * 3);
  const scheinGeo = new THREE.BufferGeometry(); scheinGeo.setAttribute('position', new THREE.BufferAttribute(scheinPos, 3)); scheinGeo.setDrawRange(0, 0);
  const scheinMat = mat('props:scheinpunkte', () => new THREE.PointsMaterial({
    map: scheinBild(), color: 0x86a2ff, size: 0.2, sizeAttenuation: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const schein = new THREE.Points(scheinGeo, scheinMat); schein.frustumCulled = false; schein.name = 'glockenschein'; schein.userData.keep = true; schein.renderOrder = 3;
  root.add(schein);

  function setzeTopf(t: Topf, stufe: 1 | 2 | 3, zeichen: 1 | 2 | 3, gepflueckt: boolean): void {
    if (t.zeichen !== zeichen) {
      if (t.topf) { t.gruppe.remove(t.topf); entsorge(t.topf); }
      t.topf = baueTopf(zeichen); t.zeichen = zeichen; t.gruppe.add(t.topf);
    }
    if (!t.pflanze || t.pflanze.stufe !== stufe) {
      if (t.pflanze) { t.gruppe.remove(t.pflanze.root); entsorge(t.pflanze.root); }
      t.pflanze = bauePflanze(stufe); t.gruppe.add(t.pflanze.root);
      // jede Pflanze wächst ein wenig anders: gedreht, gespiegelt, etwas größer oder kleiner
      const w = WUCHS[toepfe.indexOf(t) % WUCHS.length]!;
      t.pflanze.root.rotation.y = w.ry; t.pflanze.root.scale.set(w.s, w.s * w.h, w.s * w.z);
    }
    t.gepflueckt = gepflueckt;
    const g0 = t.pflanze.glocken[0]; if (g0) g0.visible = !gepflueckt;
    t.gruppe.visible = true;
  }
  /** gibt nur die eigene, nicht geteilte Geometrie frei (die Glocke teilen sich alle) */
  function entsorge(o: THREE.Object3D): void {
    o.traverse(c => { const me = c as THREE.Mesh; if (me.isMesh && !me.userData.keep) me.geometry.dispose(); });
  }
  function stelleTopf(t: Topf): void {
    const e = t.k * t.k * (3 - 2 * t.k);
    t.gruppe.position.set(t.fuss.x + KIPP.dx * e, t.fuss.y + KIPP.dy * e + KIPP.bogen * Math.sin(Math.PI * e), t.fuss.z);
    t.gruppe.rotation.z = KIPP.rz * e;
  }

  /* ------------------------------ Dinge ------------------------------ */
  const P = (id: string): Vec3 => POINTS[id]!;
  function ding(modell: THREE.Object3D, lot: boolean, griff: Ding['griff'], ruhe: Ding['ruhe']): Ding {
    const halter = new THREE.Group(); halter.userData.keep = true; halter.add(modell); halter.visible = false; root.add(halter);
    return { halter, modell, hand: null, lot, griff, ruhe, abgestellt: false, sichtbar: false, pop: 0 };
  }
  const G0 = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
  const tisch = P('p:tisch');
  const D: Record<DingId, Ding> = {
    // Koffer hängt am Griff (0,50 über dem Boden), Breitseite längs zur Laufrichtung
    koffer: ding(baueKoffer(), true, { ...G0, y: -0.5, ry: Math.PI / 2 }, { p: P('p:koffer'), ry: 0.22 }),
    // Pizza liegt waagrecht auf BEIDEN Händen (um den halben Handabstand zur Körpermitte versetzt), Deckel zum Körper
    pizza: ding(bauePizza(), true, { ...G0, x: 0.14, y: 0.01, z: -0.06, ry: Math.PI }, { p: add(P('p:kueche'), 0.15, -0.05, 0.02), ry: 0.3 }),
    schachtel: ding(baueSchachtel(), true, { ...G0, y: 0.005, ry: Math.PI }, { p: add(tisch, 0.02, -0.03, 0.04), ry: -0.35 }),
    broetchen: ding(baueBroetchen(), true, { ...G0, y: -0.02 }, { p: add(P('p:broetchen'), 0, -0.03, 0), ry: 0.9 }),
    handy: ding(baueHandy(), false, { ...G0, y: 0.06, z: 0.02, rx: -0.25 }, null),
    brief: ding(baueBrief(), false, { ...G0, y: 0.06, z: 0.02, rx: -0.3 }, null),
    schluessel: ding(baueSchluessel(), true, { ...G0, y: -0.012 }, null),
  };
  // Umschlag steckt im Schlitz des Briefkastens an der Ostwand: ragt nach Westen heraus und hängt leicht
  const bk = P('p:briefkasten');
  const F: Record<FestId, Ding> = {
    umschlag: ding(baueUmschlag(), false, G0, { p: add(bk, -0.04, 0.012, 0.01), ry: Math.PI / 2 + 0.06, rx: 0, rz: 0 }),
    glocke: ding(baueGlockeLose(), false, G0, { p: add(tisch, -0.13, -0.03, 0.06), ry: -1.5 }),
    kruemel: ding(baueKruemel(), false, G0, { p: add(P('p:broetchen'), -0.02, -0.03, 0), ry: 0 }),
  };
  const alle: Ding[] = [...Object.values(D), ...Object.values(F)];

  function legeHin(d: Ding): void {
    if (d.halter.parent !== root) root.add(d.halter);
    d.hand = null;
    d.modell.position.set(0, 0, 0); d.modell.rotation.set(d === F.umschlag ? -0.3 : 0, 0, 0);   // der Umschlag hängt aus dem Schlitz nach unten
    d.halter.quaternion.identity(); d.halter.scale.setScalar(1);
    if (d.ruhe) { d.halter.position.set(d.ruhe.p.x, d.ruhe.p.y, d.ruhe.p.z); d.halter.rotation.set(d.ruhe.rx ?? 0, d.ruhe.ry, d.ruhe.rz ?? 0); }
  }
  function zeige(d: Ding, an: boolean): void {
    if (d.hand) return;                       // in der Hand entscheidet carry()
    if (an && !d.sichtbar && bereit) d.pop = 0.25;
    d.sichtbar = an; d.halter.visible = an;
    if (!an) d.pop = 0;
  }
  for (const d of alle) legeHin(d);

  /* ------------------------------ Zustand ------------------------------ */
  let bereit = false;          // erster sync ohne Aufploppen
  let brotHalten = 0;          // Sekunden, die das Brötchen nach Szenenbeginn noch liegt (bis Kalle zuschnappt)
  let brotWeg = false;         // Regie hat das Brötchen ausdrücklich abgeräumt
  let schachtelZeit = 0;       // Sekunden, die die fertige Schachtel noch auf dem Tisch steht
  let letzter: GameState | null = null;
  let zeit = 0;

  function sync(s: GameState): void {
    letzter = s;
    const i = nr(s.mission.step); const fertig = (m: 'M01' | 'M03') => s.mission.done.includes(m);
    for (const t of toepfe) {
      const p = s.pots.find(x => x.id === t.id);
      if (p) setzeTopf(t, p.stage, p.zeichen, p.gepflueckt); else t.gruppe.visible = false;
    }
    zeige(F.umschlag, i <= nr('m01.brief') && !(s.inventory.brief ?? 0) && !s.receipts.some(r => r.id === 'rcpt:m01:umschlag'));
    // Koffer und Pizza: der Spielstand gilt – ist die Mission vorbei, stehen sie an ihrem Platz, auch wenn sie noch jemand hält
    const kofferDa = fertig('M01') || i >= nr('m02.spiegel');
    if (kofferDa && D.koffer.hand) legeHin(D.koffer);
    zeige(D.koffer, kofferDa || D.koffer.abgestellt);
    const pizzaDa = fertig('M03') || i >= nr('m04.toepfe');
    if (pizzaDa && D.pizza.hand) legeHin(D.pizza);
    zeige(D.pizza, pizzaDa || D.pizza.abgestellt);
    const brotDa = i <= nr('m03.fenster') || (i === nr('m03.blick') && brotHalten > 0 && !brotWeg);
    zeige(D.broetchen, brotDa);
    zeige(F.kruemel, i >= nr('m03.fenster'));
    zeige(F.glocke, (s.inventory.glocke001 ?? 0) > 0);
    zeige(D.schachtel, schachtelZeit > 0);
    zeige(D.handy, false); zeige(D.brief, false); zeige(D.schluessel, false);
    bereit = true;
  }

  function on(e: GameEvent): void {
    if (e.t === 'scene' && e.scene === 's03_kalle') { brotHalten = 6; brotWeg = false; }
    else if (e.t === 'item' && e.item === 'muster001' && e.delta > 0) { schachtelZeit = 5; if (letzter) sync(letzter); }
    else if (e.t === 'item' && e.item === 'muster001' && e.delta < 0) { schachtelZeit = 0; }
  }

  function update(dt: number, _f: FrameCtx): void {
    zeit += dt;
    // Töpfe: kippen, wiegen, Glocken pendeln, Schimmer
    let n = 0;
    for (const t of toepfe) {
      if (!t.gruppe.visible) continue;
      if (t.k !== t.ziel) {
        const d = dt / DREH_SEK; t.k = t.ziel > t.k ? Math.min(t.ziel, t.k + d) : Math.max(t.ziel, t.k - d);
        stelleTopf(t);
        if (t.k === t.ziel) { for (const r of t.warten) r(); t.warten.length = 0; }
      }
      const pf = t.pflanze; if (!pf) continue;
      const ruhig = 1 - 0.7 * t.k;
      pf.root.rotation.z = Math.sin(zeit * 0.9 + t.phase) * 0.022 * ruhig;
      pf.root.rotation.x = Math.sin(zeit * 0.63 + t.phase * 1.7) * 0.018 * ruhig;
      for (let i = 0; i < pf.glocken.length; i++) {
        const b = pf.glocken[i]!; if (!b.visible) continue;
        b.rotation.z = Math.sin(zeit * 1.7 + t.phase + i * 1.9) * 0.085 - KIPP.rz * (t.k * t.k * (3 - 2 * t.k));
        b.rotation.x = Math.sin(zeit * 1.25 + t.phase * 0.6 + i * 2.6) * 0.07;
        if (n < MAXG) {
          b.getWorldPosition(tv); root.worldToLocal(tv);
          scheinPos[n * 3] = tv.x; scheinPos[n * 3 + 1] = tv.y - 0.045 * (1 - t.k); scheinPos[n * 3 + 2] = tv.z; n++;
        }
      }
    }
    if (F.glocke.sichtbar && n < MAXG) {
      const h = F.glocke.halter.position; scheinPos[n * 3] = h.x; scheinPos[n * 3 + 1] = h.y + 0.035; scheinPos[n * 3 + 2] = h.z; n++;
    }
    scheinGeo.setDrawRange(0, n); (scheinGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = n > 0;
    const puls = 0.5 + 0.5 * Math.sin(zeit * 1.6);
    glockenMat().emissiveIntensity = 0.8 + 0.5 * puls;
    scheinMat.opacity = 0.34 + 0.2 * puls;

    // Zeitfenster
    if (brotHalten > 0) { brotHalten -= dt; if (brotHalten <= 0 && letzter) sync(letzter); }
    if (schachtelZeit > 0) {
      schachtelZeit -= dt;
      if (!D.schachtel.hand) D.schachtel.halter.scale.setScalar(Math.min(1, Math.max(0.001, schachtelZeit / 0.3)));
      if (schachtelZeit <= 0 && letzter) sync(letzter);
    }
    // Getragenes lotrecht halten, Aufploppen
    for (const d of alle) {
      if (d.hand && d.lot) {
        d.hand.getWorldQuaternion(tq);
        te.setFromQuaternion(tq, 'YXZ'); te.x = 0; te.z = 0; tq2.setFromEuler(te);
        d.halter.quaternion.copy(tq.invert()).multiply(tq2);
      }
      if (d.pop > 0) {
        d.pop = Math.max(0, d.pop - dt); const k = d.pop / 0.25;
        d.halter.scale.setScalar(1 - 0.45 * k * k + 0.12 * Math.sin((1 - k) * Math.PI));
      }
    }
  }

  function turnPot(pot: string, an: boolean): Promise<void> {
    const t = toepfe.find(x => x.id === pot); if (!t) return Promise.resolve();
    t.ziel = an ? 1 : 0;
    if (t.k === t.ziel) return Promise.resolve();
    return new Promise<void>(res => {
      t.warten.push(res);
      // Sicherung, falls gerade keine Bilder laufen (App im Hintergrund, Test ohne Schleife)
      setTimeout(() => { if (t.warten.includes(res)) { t.k = t.ziel; stelleTopf(t); for (const r of t.warten) r(); t.warten.length = 0; } }, 1500);
    });
  }

  function carry(item: DingId, hand: THREE.Object3D | null): void {
    const d = D[item]; if (!d) return;
    if (hand) {
      hand.add(d.halter); d.hand = hand;
      d.halter.position.set(0, 0, 0); d.halter.quaternion.identity(); d.halter.scale.setScalar(1);
      d.modell.position.set(d.griff.x, d.griff.y, d.griff.z); d.modell.rotation.set(d.griff.rx, d.griff.ry, d.griff.rz);
      d.halter.visible = true; d.sichtbar = true; d.pop = 0;
      if (item === 'schachtel') schachtelZeit = 0;
      return;
    }
    const hatte = d.hand !== null;
    legeHin(d);
    if (hatte && (item === 'koffer' || item === 'pizza')) d.abgestellt = true;
    if (item === 'broetchen') { brotWeg = true; brotHalten = 0; }   // Regie räumt es ab, sobald Kalle zuschnappt
    d.sichtbar = false; d.halter.visible = false;
    if (letzter) sync(letzter);
  }

  function focusPoint(what: string): Vec3 {
    if (what === 'fensterbank') { const a = P('p:topf1'), b = P('p:topf3'); return { x: a.x, y: a.y + 0.2, z: (a.z + b.z) / 2 }; }
    if (what === 'tisch') return add(tisch, 0, 0.01, 0.03);
    if (what === 'briefkasten') return { ...bk };
    const t = toepfe.find(x => x.id === what);
    if (t) {
      // gekippt: Mitte des Bodenzeichens; sonst Mitte der Pflanze
      if (t.ziel > 0.5) return { x: t.fuss.x + KIPP.dx, y: t.fuss.y + KIPP.dy, z: t.fuss.z };
      const hoch = t.pflanze ? (t.pflanze.stufe === 3 ? 0.27 : t.pflanze.stufe === 2 ? 0.2 : 0.17) : 0.2;
      return { x: t.fuss.x, y: t.fuss.y + hoch, z: t.fuss.z };
    }
    const p = POINTS[what] ?? POINTS[`p:${what}`];
    return p ? { ...p } : focusPoint('fensterbank');
  }

  return { root, sync, on, update, turnPot, carry: carry as PropsApi['carry'], focusPoint };
}
