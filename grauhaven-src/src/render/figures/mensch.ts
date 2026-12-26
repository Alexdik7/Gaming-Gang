/**
 * Figuren – ein Mensch zur Laufzeit: Körper (Kopie einer geladenen Vorlage), Clip-Mischung, Zwei-Knochen-Griff,
 * Blick, Mimik, Ich-Perspektive. Eine Figur kann mehrere Körper besitzen (Ankunft, Vorlage A, Vorlage C) und
 * schaltet beim Umfärben nur um – gebaut wird jeder Körper höchstens einmal.
 */
import * as THREE from 'three';
import { clone as kopiere } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { BasePose, FigureApi, Gesture } from '../../app/contracts';
import type { Appearance, Vec3 } from '../../domain/types';
import { rng } from '../kit';
import {
  BASIS_CLIP, BASIS_HAND, CLIP, GANG_DAUER, GANG_EIGEN, GESTEN, gangGewichte, glatt, huelle, klemme, naehern, taktRate,
  type ClipId, type GangGewichte, type GangMass, type GesteDef, type HandZiel,
} from './anim';
import { BLINZEL_DAUER, blickErreichbar, blinzelPause, kieferWert, lidWert, richtungZuWinkel, silbe, teileBlick, type BlickTeile, type Silbe } from './blick';
import { figurVon, wendeAn } from './aussehen';

export type FigurId = 'spieler_a' | 'spieler_c' | 'ankunft' | 'mo' | 'benno' | 'paula';
export interface FigurMass { hoehe: number; augenHoehe: number; mundHoehe: number; beckenFaktor: number; aus: string[] }
export interface Vorlage { id: FigurId; szene: THREE.Object3D; mass: FigurMass }
/** Alles Geladene: Vorlagen und Clips (ungestreckt), dazu das gemessene Eigentempo der Gang-Clips. */
export interface Bestand { vorlagen: Map<FigurId, Vorlage>; clips: Map<string, THREE.AnimationClip>; eigen: GangMass; anker: GangMass }

const CLIP_IDS = Object.keys(CLIP) as ClipId[];
const EINMAL: ReadonlySet<ClipId> = new Set<ClipId>(['greifen', 'nehmen', 'nicken', 'liegen']);
const ARM = { l: ['upperarm_l', 'lowerarm_l', 'hand_l', 'middle_01_l', 'clavicle_l'], r: ['upperarm_r', 'lowerarm_r', 'hand_r', 'middle_01_r', 'clavicle_r'] } as const;
/** Abstand, unter dem in der Ich-Perspektive alles weggeschnitten wird (Kopf, Haare, Kragen), in Metern bei 1,80 m. */
/** Ich-Ansicht: Bildpunkte der eigenen Figur näher als so viele Meter werden verworfen (= alle) */
const NAH = 60;
const FERN2 = 12 * 12;

// Arbeitsgrößen (keine Allokation in update)
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), vT = new THREE.Vector3();
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
const qP = new THREE.Quaternion(), qM = new THREE.Quaternion(), qR = new THREE.Quaternion(), qT = new THREE.Quaternion();
const eu = new THREE.Euler();
const vZ = new THREE.Vector3();
const f0 = new THREE.Vector3(), p0 = new THREE.Vector3(), t0 = new THREE.Vector3(), f1 = new THREE.Vector3(), p1 = new THREE.Vector3(), t1 = new THREE.Vector3();
const mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), qZ = new THREE.Quaternion();
const SEITEN = ['l', 'r'] as const;
const ACHSE_X = new THREE.Vector3(1, 0, 0), ACHSE_Z = new THREE.Vector3(0, 0, 1);
const winkel = { gier: 0, nick: 0 };

/** Dreht einen Knochen um eine Drehung, die im Weltraum gegeben ist. */
function dreheWelt(b: THREE.Object3D, r: THREE.Quaternion): void {
  b.parent!.getWorldQuaternion(qP);
  qT.copy(qP).invert().multiply(r).multiply(qP);
  b.quaternion.premultiply(qT);
}
const winkelZw = (a: THREE.Vector3, b: THREE.Vector3): number => Math.acos(klemme(a.dot(b), -1, 1));

/**
 * Zwei-Knochen-Griff: Hand des Arms (ober → unter → hand) zum Weltpunkt ziel, Gewicht w. pol = Richtung, in die der
 * Ellbogen zeigen soll (Welt). Längen bleiben erhalten; ist das Ziel zu weit, streckt sich der Arm.
 */
function armGriff(ober: THREE.Object3D, unter: THREE.Object3D, hand: THREE.Object3D, ziel: THREE.Vector3, w: number, pol: THREE.Vector3): void {
  if (w <= 0.001) return;
  ober.getWorldPosition(vA); unter.getWorldPosition(vB); hand.getWorldPosition(vC);
  vT.copy(vC).lerp(ziel, w);
  const lab = vA.distanceTo(vB), lcb = vB.distanceTo(vC);
  const lat = klemme(vA.distanceTo(vT), 0.02, (lab + lcb) * 0.995);
  v1.copy(vC).sub(vA).normalize(); v2.copy(vB).sub(vA).normalize();         // AC, AB
  v3.copy(vA).sub(vB).normalize(); v4.copy(vC).sub(vB).normalize();         // BA, BC
  const acAb0 = winkelZw(v1, v2), baBc0 = winkelZw(v3, v4);
  const acAb1 = Math.acos(klemme((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat), -1, 1));
  const baBc1 = Math.acos(klemme((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb), -1, 1));
  v3.crossVectors(v1, v2);                                                   // Achse der Beugeebene
  if (v3.lengthSq() < 1e-5) v3.crossVectors(v1, pol);
  v3.normalize();
  qR.setFromAxisAngle(v3, acAb1 - acAb0); dreheWelt(ober, qR);
  qR.setFromAxisAngle(v3, baBc1 - baBc0); dreheWelt(unter, qR);
  // Arm als Ganzes auf das Ziel richten
  hand.getWorldPosition(vC);
  v1.copy(vC).sub(vA).normalize(); v2.copy(vT).sub(vA).normalize();
  v3.crossVectors(v1, v2);
  if (v3.lengthSq() > 1e-8) { qR.setFromAxisAngle(v3.normalize(), winkelZw(v1, v2)); dreheWelt(ober, qR); }
  // Ellbogen um die Achse Schulter → Ziel zum Pol schwenken
  unter.getWorldPosition(vB);
  v1.copy(vB).sub(vA); v1.addScaledVector(v2, -v1.dot(v2));
  v4.copy(pol); v4.addScaledVector(v2, -v4.dot(v2));
  if (v1.lengthSq() > 1e-6 && v4.lengthSq() > 1e-6) {
    v1.normalize(); v4.normalize();
    v3.crossVectors(v1, v4);
    const s = Math.sign(v3.dot(v2)) || 1;
    qR.setFromAxisAngle(v2, s * winkelZw(v1, v4) * 0.85 * w); dreheWelt(ober, qR);
  }
}

/**
 * Richtet eine Hand aus: Finger und Handfläche als Richtungen im Raum der Figur (x zur eigenen Seite positiv).
 * Bezug ist die Ruhehaltung (Arme waagrecht, Finger nach außen, Handfläche nach unten). qM = Drehung des Modells.
 */
function handDreh(k: Koerper, s: 'l' | 'r', h: HandZiel, hand: THREE.Object3D, w: number): void {
  if (!h.f || !h.p || w <= 0.001) return;
  const vz = s === 'l' ? 1 : -1;
  f0.set(vz, 0, 0); p0.set(0, -1, 0); t0.crossVectors(f0, p0);
  f1.set(vz * h.f[0], h.f[1], h.f[2]).normalize();
  p1.set(vz * h.p[0], h.p[1], h.p[2]); p1.addScaledVector(f1, -p1.dot(f1)).normalize(); t1.crossVectors(f1, p1);
  mA.makeBasis(f0, p0, t0).transpose(); mB.makeBasis(f1, p1, t1).multiply(mA);
  qZ.setFromRotationMatrix(mB).premultiply(qM).multiply(k.handRuhe[s]);
  hand.parent!.getWorldQuaternion(qP); qZ.premultiply(qP.invert());
  hand.quaternion.slerp(qZ, w);
}

/** Ein Körper: Kopie des Modells mit eigenem Mischer und eigenen Material-Kopien. */
export class Koerper {
  readonly id: FigurId;
  readonly mass: FigurMass;
  readonly modell: THREE.Object3D;
  readonly mixer: THREE.AnimationMixer;
  readonly akt = {} as Record<ClipId, THREE.AnimationAction>;
  readonly dauer = {} as Record<ClipId, number>;
  readonly mats: Record<string, THREE.MeshStandardMaterial> = {};
  readonly teile: Record<string, THREE.Mesh> = {};
  readonly kn: Record<string, THREE.Object3D> = {};
  readonly augeL: THREE.Object3D | null; readonly augeR: THREE.Object3D | null;
  /** Lage der Hand-Halterungen im Raum des Handknochens */
  readonly ankerP = { l: new THREE.Vector3(), r: new THREE.Vector3() };
  readonly ankerQ = { l: new THREE.Quaternion(), r: new THREE.Quaternion() };
  /** Armhaltung im ruhigen Stand (Ober-, Unterarm, Hand rechts) für das Tragen */
  /** Drehung der Hände in der Ruhehaltung, im Raum des Modells */
  readonly handRuhe = { l: new THREE.Quaternion(), r: new THREE.Quaternion() };
  readonly ruheArm = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  readonly nah = { value: 0 };
  readonly iris = { value: new THREE.Color(1, 1, 1) };
  readonly irisAn = { value: 0 };
  brille: THREE.Object3D | null = null;
  /** Maßstab aus dem Aussehen (Größe) */
  skala = 1;
  private morph: Array<{ m: THREE.Mesh; lidL: number; lidR: number; jaw: number; smile: number }> = [];

  constructor(v: Vorlage, bestand: Bestand) {
    this.id = v.id; this.mass = v.mass;
    this.modell = kopiere(v.szene);
    this.modell.traverse(o => {
      if (o.name) this.kn[o.name] = o;
      const me = o as THREE.Mesh; if (!me.isMesh) return;
      me.frustumCulled = false; me.castShadow = true; me.receiveShadow = true;
      this.teile[me.name] = me;
      const alt = me.material as THREE.MeshStandardMaterial;
      let neu = this.mats[alt.name];
      if (!neu) { neu = alt.clone(); neu.name = alt.name; this.mats[alt.name] = neu; this.flicke(neu, alt.name === 'auge'); }
      me.material = neu;
      const d = me.morphTargetDictionary;
      if (d && me.morphTargetInfluences) this.morph.push({ m: me, lidL: d.lid_l ?? -1, lidR: d.lid_r ?? -1, jaw: d.jaw ?? -1, smile: d.smile ?? -1 });
    });
    for (const n of v.mass.aus) if (this.teile[n]) this.teile[n].visible = false;
    this.augeL = this.kn.auge_l_halter ?? null; this.augeR = this.kn.auge_r_halter ?? null;

    this.modell.updateMatrixWorld(true); this.modell.getWorldQuaternion(qM); qM.invert();
    for (const s of SEITEN) { this.kn[ARM[s][2]].getWorldQuaternion(qP); this.handRuhe[s].copy(qM).multiply(qP); }

    // Clips: Becken-Lage auf die Beinlänge dieser Figur bringen
    this.mixer = new THREE.AnimationMixer(this.modell);
    for (const id of CLIP_IDS) {
      const roh = bestand.clips.get(CLIP[id]); if (!roh) throw new Error('Clip fehlt: ' + CLIP[id]);
      const c = roh.clone();
      for (const sp of c.tracks) if (sp.name.endsWith('.position')) { const w = sp.values; for (let i = 0; i < w.length; i++) w[i] *= v.mass.beckenFaktor; }
      const a = this.mixer.clipAction(c);
      if (EINMAL.has(id)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      a.setEffectiveWeight(id === 'idle' ? 1 : 0); a.play();
      this.akt[id] = a; this.dauer[id] = c.duration;
    }
    for (const g of ['gehen', 'trab', 'sprint', 'tragen', 'liegen'] as const) this.akt[g].timeScale = 0;

    // Ruhiger Stand als Bezug: Hand-Halterungen und Trage-Arm
    this.mixer.update(0); this.modell.updateMatrixWorld(true);
    this.modell.getWorldQuaternion(qM);
    for (const s of ['l', 'r'] as const) {
      const hand = this.kn[ARM[s][2]], mitte = this.kn[ARM[s][3]];
      hand.getWorldPosition(vA); mitte.getWorldPosition(vB);
      vC.copy(vA).lerp(vB, 0.7); vC.x += (s === 'r' ? 1 : -1) * 0.028;   // Handfläche zeigt im Stand zum Körper
      this.ankerP[s].copy(hand.worldToLocal(vC));
      hand.getWorldQuaternion(qP); this.ankerQ[s].copy(qP).invert().multiply(qM);
    }
    for (let i = 0; i < 3; i++) this.ruheArm[i].copy(this.kn[ARM.r[i]].quaternion);
  }

  /** Ich-Perspektive: Bildpunkte dicht an der Kamera verwerfen (Schatten bleibt, weil der Tiefendurchlauf nichts weiß). */
  private flicke(m: THREE.MeshStandardMaterial, auge: boolean): void {
    const nah = this.nah, iris = this.iris, irisAn = this.irisAn;
    m.onBeforeCompile = sh => {
      sh.uniforms.uNah = nah;
      let kopf = 'uniform float uNah;\n', nach = '';
      if (auge) {
        sh.uniforms.uIris = iris; sh.uniforms.uIrisAn = irisAn;
        kopf += 'uniform vec3 uIris;\nuniform float uIrisAn;\n';
        // Iris = der farbige Teil der Augentextur; Weiß und Pupille bleiben
        nach = `
        { vec3 c = diffuseColor.rgb; float hell = max(c.r, max(c.g, c.b)); float bunt = hell - min(c.r, min(c.g, c.b));
          float mk = smoothstep(0.03, 0.10, bunt) * uIrisAn;
          diffuseColor.rgb = mix(c, uIris * (0.35 + hell * 4.0), mk); }`;
      }
      sh.fragmentShader = kopf + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (uNah > 0.0 && length(vViewPosition) < uNah) discard;')
        .replace('#include <map_fragment>', '#include <map_fragment>' + nach);
    };
    m.customProgramCacheKey = () => (auge ? 'figur-auge' : 'figur');
  }

  setMorph(lidL: number, lidR: number, jaw: number, smile: number): void {
    for (let i = 0; i < this.morph.length; i++) {
      const e = this.morph[i], w = e.m.morphTargetInfluences!;
      if (e.lidL >= 0) w[e.lidL] = lidL;
      if (e.lidR >= 0) w[e.lidR] = lidR;
      if (e.jaw >= 0) w[e.jaw] = jaw;
      if (e.smile >= 0) w[e.smile] = smile;
    }
  }

  dispose(): void {
    this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.modell);
    for (const k in this.mats) this.mats[k].dispose();
    this.modell.removeFromParent();
  }
}

export interface MenschOpt { saat?: number; ohneSchatten?: boolean }

export class Mensch implements FigureApi {
  readonly root = new THREE.Group();
  /** aktiver Körper */
  k: Koerper;
  private koerper = new Map<FigurId, Koerper>();
  private anker = { l: new THREE.Group(), r: new THREE.Group() };
  private zufall: () => number;

  // Bewegung
  private tempoSoll = 0; private tempo = 0; private sprint = false; private steigung = 0; private steig = 0;
  private phase = 0;
  private basis: BasePose = 'stehen';
  private gg: GangGewichte = { idle: 1, gehen: 0, trab: 0, sprint: 0 };
  private w = {} as Record<ClipId, number>;
  private z = {} as Record<ClipId, number>;
  private kofferW = 0; private basisHandW = 0;
  // Geste
  private geste: GesteDef | null = null; private gesteT = 0; private gesteFertig: (() => void) | null = null;
  private gesteUhr: ReturnType<typeof setTimeout> | null = null;
  // Blick und Mimik
  private blickZiel = new THREE.Vector3(); private blickAn = false;
  private kopfGier = 0; private kopfNick = 0; private augeGier = 0; private augeNick = 0;
  private bt: BlickTeile = { halsGier: 0, halsNick: 0, kopfGier: 0, kopfNick: 0, augeGier: 0, augeNick: 0 };
  private blinzelIn = 2; private blinzelT = -1;
  private redet = false; private redeW = 0; private sil: Silbe = { dauer: 0.2, weite: 0 }; private silT = 0;
  private laecheln = 0; private laechelnBasis = 0;
  private ich = false;
  private fern = false; private fernTakt = 0; private fernDt = 0;
  private look: Appearance | null = null;

  constructor(private bestand: Bestand, start: FigurId, private opt: MenschOpt = {}) {
    this.zufall = rng(opt.saat ?? 7);
    this.root.name = 'figur:' + start;
    for (const id of CLIP_IDS) { this.w[id] = id === 'idle' ? 1 : 0; this.z[id] = 0; }
    this.anker.l.name = 'hand_l_halter'; this.anker.r.name = 'hand_r_halter';
    this.k = this.nimm(start);
    this.blinzelIn = blinzelPause(this.zufall());
    this.update(0);
  }

  /** Körper holen (einmal bauen) und zum aktiven machen. */
  private nimm(id: FigurId): Koerper {
    let k = this.koerper.get(id);
    if (!k) {
      const v = this.bestand.vorlagen.get(id); if (!v) throw new Error('Figur nicht geladen: ' + id);
      k = new Koerper(v, this.bestand);
      k.modell.rotation.y = 0;
      if (this.opt.ohneSchatten) k.modell.traverse(o => { o.castShadow = false; o.receiveShadow = false; });
      const haut = k.teile.haut;
      // Entfernung zur Kamera für die Fernstufe (wird beim Zeichnen gemessen, kostet nichts)
      if (haut) haut.onBeforeRender = (_r, _s, cam) => { this.fern = cam.position.distanceToSquared(this.root.position) > FERN2; };
      this.koerper.set(id, k); this.root.add(k.modell);
    }
    for (const [i, o] of this.koerper) o.modell.visible = i === id;
    for (const s of SEITEN) {
      k.kn[ARM[s][2]].add(this.anker[s]);
      this.anker[s].position.copy(k.ankerP[s]); this.anker[s].quaternion.copy(k.ankerQ[s]);
    }
    this.k = k;
    this.setFirstPerson(this.ich);
    return k;
  }

  setPose(pos: Vec3, yaw: number): void { this.root.position.set(pos.x, pos.y, pos.z); this.root.rotation.y = Math.PI - yaw; }
  setMotion(speed: number, sprint: boolean, slope: number): void { this.tempoSoll = Math.max(0, speed); this.sprint = sprint; this.steigung = klemme(slope, -1, 1); }
  setBase(p: BasePose): void { this.basis = p; }
  lookAt(p: Vec3 | null): void { this.blickAn = p !== null; if (p) this.blickZiel.set(p.x, p.y, p.z); }
  setTalking(on: boolean): void { this.redet = on; }
  setVisible(v: boolean): void { this.root.visible = v; }
  hand(side: 'l' | 'r'): THREE.Object3D { return this.anker[side]; }
  /** dauerhaftes leichtes Lächeln 0…1 (für Brustbilder) */
  setSmile(v: number): void { this.laechelnBasis = klemme(v, 0, 1); }

  setFirstPerson(on: boolean): void {
    this.ich = on; const k = this.k;
    // Ich-Ansicht: der eigene Körper wird gar nicht gezeichnet (nur sein Schatten bleibt). Vorher blieb alles
    // jenseits von 20 cm sichtbar – beim Rennen kippte der Kopf vor die Kamera, beim Blick nach unten sah man Schnittkanten.
    k.nah.value = on ? NAH : 0;
    this.anker.l.visible = this.anker.r.visible = !on;
    if (k.teile.auge_l) k.teile.auge_l.visible = !on;
    if (k.teile.auge_r) k.teile.auge_r.visible = !on;
    if (k.brille) k.brille.visible = !on && !!this.look?.brille;
    // Kapuze und Mütze ragen vor die Augen: in der Ich-Ansicht aus
    for (const n of ['kapuze', 'muetze']) { const t = k.teile[n]; if (t && !k.mass.aus.includes(n)) t.visible = !on; }
  }

  eyePos(out: Vec3): Vec3 {
    const k = this.k;
    if (k.augeL && k.augeR) {
      k.augeL.getWorldPosition(vA); k.augeR.getWorldPosition(vB);
      out.x = (vA.x + vB.x) / 2; out.y = (vA.y + vB.y) / 2; out.z = (vA.z + vB.z) / 2;
    } else {
      this.root.updateWorldMatrix(true, false); vA.set(0, k.mass.augenHoehe * k.skala, 0.08).applyMatrix4(this.root.matrixWorld);
      out.x = vA.x; out.y = vA.y; out.z = vA.z;
    }
    return out;
  }

  /** Färbt Materialien des aktuellen Körpers um (Nebenfiguren auf Basis einer Spieler-Vorlage). */
  faerbe(f: Readonly<Record<string, string>>): void { for (const n in f) { const mm = this.k.mats[n]; if (mm) mm.color.set(f[n]!); } }

  setLook(look: Appearance | null): void {
    this.look = look;
    const id = figurVon(look, this.k.id);
    const k = id === this.k.id ? this.k : this.nimm(id);
    if (look) wendeAn(k, look);
    this.setFirstPerson(this.ich);
  }

  play(g: Gesture): Promise<void> {
    this.endeGeste();
    const d = GESTEN[g]; this.geste = d; this.gesteT = 0;
    if (d.clip) { const a = this.k.akt[d.clip]; a.reset(); a.time = d.ab ?? 0; a.timeScale = d.tempo ?? 1; a.setEffectiveWeight(0); a.play(); }
    return new Promise<void>(res => {
      this.gesteFertig = res;
      // Sicherung, falls gerade keine Bilder laufen (App im Hintergrund)
      this.gesteUhr = setTimeout(() => { if (this.gesteFertig === res) this.endeGeste(); }, d.dauer * 1000 + 800);
    });
  }
  private endeGeste(): void {
    if (this.gesteUhr !== null) { clearTimeout(this.gesteUhr); this.gesteUhr = null; }
    this.geste = null;
    const f = this.gesteFertig; this.gesteFertig = null; if (f) f();
  }

  private handZiel(h: HandZiel, seite: 'l' | 'r', t: number, out: THREE.Vector3): THREE.Vector3 {
    const k = this.k, f = k.mass.hoehe / 1.8, vz = seite === 'l' ? 1 : -1;
    const wink = h.wink ? Math.sin(t * Math.PI * 2 * 2.6) * h.wink : 0;
    out.set(vz * (h.x + wink) * f, h.y * f, h.z * f);
    return out.applyMatrix4(k.modell.matrixWorld);
  }

  update(dt: number): void {
    const k = this.k;
    if (!this.root.visible && dt > 0) { if (this.geste) { this.gesteT += dt; if (this.gesteT >= this.geste.dauer) this.endeGeste(); } return; }
    // Fernstufe: ab 12 m nur jedes zweite Bild rechnen, keine Mimik
    if (this.fern && dt > 0) { this.fernDt += dt; if ((this.fernTakt ^= 1) === 1) return; dt = this.fernDt; this.fernDt = 0; }

    /* ---- Gangart und Grundhaltung → Clip-Gewichte ---- */
    const fest = this.basis === 'sitzen' || this.basis === 'schlafen' || this.basis === 'rad';
    this.tempo = naehern(this.tempo, fest ? 0 : this.tempoSoll, 10, dt);
    this.steig = naehern(this.steig, this.tempo > 0.1 ? this.steigung : 0, 6, dt);
    const gg = gangGewichte(this.tempo, this.sprint, this.gg, this.bestand.anker);
    const z = this.z, w = this.w;
    for (let i = 0; i < CLIP_IDS.length; i++) z[CLIP_IDS[i]] = 0;
    const redeZiel = this.redet && this.basis === 'stehen' ? 0.32 : 0;
    this.redeW = naehern(this.redeW, this.redet ? 1 : 0, 8, dt);
    z[BASIS_CLIP[this.basis]] += gg.idle * (1 - redeZiel); z.reden += gg.idle * redeZiel;
    if (this.basis === 'pizza') z.tragen += gg.gehen; else z.gehen += gg.gehen;
    z.trab += gg.trab; z.sprint += gg.sprint;

    // Geste
    let gw = 0; const ge = this.geste;
    if (ge) { this.gesteT += dt; gw = huelle(this.gesteT, ge.dauer, ge.ein, ge.aus); }

    const rate = dt > 0 ? 1 - Math.exp(-dt / 0.07) : 1;   // etwa 200 ms bis 95 %
    for (let i = 0; i < CLIP_IDS.length; i++) {
      const id = CLIP_IDS[i];
      w[id] += (z[id] - w[id]) * rate;
      let e = w[id] * (ge && ge.clip ? 1 - gw : 1);
      if (ge && ge.clip === id) e += gw;
      k.akt[id].setEffectiveWeight(e < 0.001 ? 0 : e);
    }
    // Schritt-Takt an das Tempo koppeln
    this.phase = (this.phase + taktRate(this.tempo, gg, this.bestand.eigen, GANG_DAUER, k.skala * k.mass.hoehe / 1.8, Math.abs(this.steig)) * dt) % 1;
    k.akt.gehen.time = this.phase * k.dauer.gehen; k.akt.trab.time = this.phase * k.dauer.trab;
    k.akt.sprint.time = this.phase * k.dauer.sprint; k.akt.tragen.time = this.phase * k.dauer.tragen;
    k.akt.liegen.time = 0;
    k.mixer.update(dt);
    this.root.updateWorldMatrix(true, false); k.modell.updateWorldMatrix(false, false);
    k.modell.getWorldQuaternion(qM);

    /* ---- Nacharbeit an den Knochen ---- */
    // Treppe: Rumpf leicht vor (hoch stärker als runter)
    if (Math.abs(this.steig) > 0.01) {
      const a = (this.steig > 0 ? 0.16 : 0.07) * Math.abs(this.steig);
      v1.copy(ACHSE_X).applyQuaternion(qM); qR.setFromAxisAngle(v1, a); dreheWelt(k.kn.spine_01, qR);
    }
    // Koffer: rechter Arm bleibt ruhig am Körper
    this.kofferW = naehern(this.kofferW, this.basis === 'koffer' ? 0.82 : 0, 7, dt);
    if (this.kofferW > 0.01) for (let i = 0; i < 3; i++) k.kn[ARM.r[i]].quaternion.slerp(k.ruheArm[i], this.kofferW);
    // Schulterzucken
    if (ge && ge.schulter) {
      const a = 0.3 * gw * ge.schulter; v1.copy(ACHSE_Z).applyQuaternion(qM);
      qR.setFromAxisAngle(v1, a); dreheWelt(k.kn.clavicle_l, qR);
      qR.setFromAxisAngle(v1, -a); dreheWelt(k.kn.clavicle_r, qR);
    }
    // Hände: Grundhaltung (Pizza) und Geste
    const bh = BASIS_HAND[this.basis];
    this.basisHandW = naehern(this.basisHandW, bh ? 1 : 0, 7, dt);
    const bhAlt = bh ?? BASIS_HAND.pizza!;
    for (let i = 0; i < 2; i++) {
      const s = SEITEN[i], ar = ARM[s], ob = k.kn[ar[0]], un = k.kn[ar[1]], ha = k.kn[ar[2]];
      const zb = bhAlt[s], zh = ge ? ge[s] : undefined;
      if (zb && this.basisHandW > 0.01) { armGriff(ob, un, ha, this.handZiel(zb, s, 0, vZ), this.basisHandW, polFuer(s)); handDreh(k, s, zb, ha, this.basisHandW); }
      if (zh && gw > 0.001) { armGriff(ob, un, ha, this.handZiel(zh, s, this.gesteT, vZ), gw, polFuer(s)); handDreh(k, s, zh, ha, gw); }
    }

    // Blick: Hals 40 %, Kopf 60 %, Augen holen den Rest
    let zg = 0, zn = 0;
    if (this.blickAn) {
      this.eyePos(vA as unknown as Vec3);
      v2.copy(this.blickZiel).sub(vA); qT.copy(qM).invert(); v2.applyQuaternion(qT);
      richtungZuWinkel(v2.x, v2.y, v2.z, winkel);
      if (blickErreichbar(winkel.gier)) { zg = winkel.gier; zn = winkel.nick; }
    }
    let nickZu = 0;
    if (ge) {
      if (ge.blick) zn -= ge.blick * gw;
      if (ge.nick) nickZu = -Math.max(0, Math.sin(this.gesteT * Math.PI * 2 * 1.9)) * 0.24 * gw;
    }
    this.kopfGier = naehern(this.kopfGier, zg, 6, dt); this.kopfNick = naehern(this.kopfNick, zn, 6, dt);
    const bt = teileBlick(zg, zn, this.kopfGier, this.kopfNick, this.bt);
    this.augeGier = naehern(this.augeGier, bt.augeGier, 20, dt); this.augeNick = naehern(this.augeNick, bt.augeNick, 20, dt);
    if (Math.abs(bt.halsGier) + Math.abs(bt.halsNick) + Math.abs(nickZu) > 0.002) {
      this.dreheModell(k.kn.neck_01, bt.halsGier, bt.halsNick + nickZu * 0.3);
      this.dreheModell(k.kn.Head, bt.kopfGier, bt.kopfNick + nickZu * 0.7);
    }
    if (k.augeL && k.augeR && !this.fern) {
      k.augeL.rotation.y = k.augeR.rotation.y = this.augeGier;
      k.augeL.rotation.x = k.augeR.rotation.x = -this.augeNick;
    }

    /* ---- Mimik ---- */
    if (this.fern) { k.setMorph(0, 0, 0, 0); return; }
    let lid = 0;
    if (this.blinzelT >= 0) { this.blinzelT += dt; lid = lidWert(this.blinzelT); if (this.blinzelT >= BLINZEL_DAUER) { this.blinzelT = -1; this.blinzelIn = blinzelPause(this.zufall()); } }
    else if ((this.blinzelIn -= dt) <= 0) this.blinzelT = 0;
    if (this.basis === 'schlafen') lid = 1;
    let kiefer = 0;
    if (this.redeW > 0.02) {
      this.silT += dt;
      if (this.silT >= this.sil.dauer) { this.silT = 0; silbe(this.zufall(), this.zufall(), this.zufall(), this.sil); }
      kiefer = kieferWert(this.silT, this.sil) * this.redeW;
    }
    let smZiel = this.laechelnBasis;
    if (ge) {
      if (ge.smile) smZiel = Math.max(smZiel, ge.smile * gw);
      if (ge.kiefer) kiefer = Math.max(kiefer, ge.kiefer * gw * (0.55 + 0.45 * Math.sin(this.gesteT * Math.PI * 2 * 3.2)));
    }
    this.laecheln = naehern(this.laecheln, smZiel, 9, dt);
    k.setMorph(lid, lid, kiefer, this.laecheln);

    if (ge && this.gesteT >= ge.dauer) this.endeGeste();
  }

  /** Dreht einen Knochen im Raum der Figur: gier um die Hochachse, nick nach oben. */
  private dreheModell(b: THREE.Object3D, gier: number, nick: number): void {
    eu.set(-nick, gier, 0, 'YXZ'); qR.setFromEuler(eu);
    // Welt-Drehung = Modell · D · Modell⁻¹
    this.k.modell.getWorldQuaternion(qM);
    qR.premultiply(qM); qT.copy(qM).invert(); qR.multiply(qT);
    dreheWelt(b, qR);
  }

  dispose(): void {
    this.endeGeste();
    this.anker.l.removeFromParent(); this.anker.r.removeFromParent();
    for (const k of this.koerper.values()) k.dispose();
    this.koerper.clear(); this.root.removeFromParent();
  }
}

const polL = new THREE.Vector3(), polR = new THREE.Vector3();
/** Ellbogen-Richtung in der Welt (nach unten, etwas außen und hinten); qM muss die Drehung des Modells halten. */
function polFuer(s: 'l' | 'r'): THREE.Vector3 {
  const p = s === 'l' ? polL : polR;
  return p.set(s === 'l' ? 0.55 : -0.55, -1, -0.35).normalize().applyQuaternion(qM);
}

/**
 * Misst das Eigentempo eines Gang-Clips: Rückwärtsgeschwindigkeit des linken Fußballens, solange er am Boden liegt
 * (Mittelwert der schnelleren Hälfte – Aufsetzen und Abrollen verfälschen sonst). roh = true: ohne Plausibilitätsgrenze.
 */
export function messeEigentempo(k: Koerper, id: 'gehen' | 'trab' | 'sprint', roh = false): number {
  const a = k.akt[id], n = 80, d = k.dauer[id];
  const fuss = k.kn.ball_l ?? k.kn.foot_l;
  const ys: number[] = [], zs: number[] = [];
  for (const c of CLIP_IDS) k.akt[c].setEffectiveWeight(c === id ? 1 : 0);
  for (let i = 0; i <= n; i++) {
    a.time = (i / n) * d * 0.9999; k.mixer.update(0); k.modell.updateMatrixWorld(true);
    fuss.getWorldPosition(vA); ys.push(vA.y); zs.push(vA.z);
  }
  for (const c of CLIP_IDS) k.akt[c].setEffectiveWeight(c === 'idle' ? 1 : 0);
  k.mixer.update(0);
  const boden = Math.min(...ys) + 0.045;
  const vs: number[] = [];
  for (let i = 0; i < n; i++) if (ys[i] < boden && ys[i + 1] < boden && zs[i + 1] < zs[i]) vs.push((zs[i] - zs[i + 1]) / (d / n));
  vs.sort((x, y) => y - x);
  const halb = vs.slice(0, Math.max(1, Math.ceil(vs.length / 2)));
  const v = vs.length >= 3 ? halb.reduce((x, y) => x + y, 0) / halb.length / (k.mass.hoehe / 1.8) : 0;
  const soll = GANG_EIGEN[id];
  return roh || (v > soll * 0.4 && v < soll * 1.7) ? v : soll;
}

export { glatt };
