/**
 * Figuren – Aussehen anwenden (Editor-Vorschau und Spielstand). Tabellen kommen aus src/content/editor.ts;
 * hier steht nur, wie ein Wert auf die Teile der geladenen Modelle wirkt. Nichts wird neu gebaut.
 */
import * as THREE from 'three';
import type { Appearance, TemplateId } from '../../domain/types';
import { AUGENFARBEN, FRISUREN, HAARFARBEN, HAUT, HOSEN, JACKEN, SCHUHE, VORLAGEN } from '../../content/editor';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { std } from '../kit';
import type { FigurId, Koerper } from './mensch';

export { AUGENFARBEN, FRISUREN, HAARFARBEN, HAUT, HOSEN, JACKEN, SCHUHE };

/** Datei je Vorlage. */
export const FIGUR_VON_VORLAGE: Record<TemplateId, FigurId> = { A: 'spieler_a', C: 'spieler_c' };
/** Frisur des Editors → Mesh im Modell. */
export const FRISUR_MESH: Record<string, string> = { locken_kurz: 'haar_locken', geschoren: 'haar_kurz', dutt: 'haar_dutt', locken_offen: 'haar_offen' };
/** Hautton, mit dem die Hauttextur der Vorlage gemalt ist (Index in HAUT). */
export const HAUT_BASIS: Record<TemplateId, number> = { A: VORLAGEN.A.look.haut, C: VORLAGEN.C.look.haut };
/** Statur −1…+1 → Breite/Tiefe von Rumpf und Oberschenkeln. */
export const STATUR_BREITE = 0.075;
/**
 * Meshes, die im gelieferten Modell fehlerhaft sind und deshalb nicht gezeigt werden (stattdessen die Standardfrisur):
 * haar_offen in spieler_c.glb legt seine Locken vor das Gesicht (auch in tests/shots/figuren-roh/spieler_c-frisur2.png).
 * Eintrag entfernen, sobald tools/figuren das Teil repariert hat.
 */
export const MESH_GESPERRT: ReadonlySet<string> = new Set(['haar_offen']);

export const klemmeIndex = (i: number, n: number): number => (Number.isFinite(i) ? Math.min(n - 1, Math.max(0, Math.round(i))) : 0);

/** Welche Datei zu einem Aussehen gehört (null = Ankunft; fest vergebene Figuren wie Mo bleiben, was sie sind). */
export function figurVon(look: Appearance | null, jetzt: FigurId): FigurId {
  if (jetzt === 'mo' || jetzt === 'benno' || jetzt === 'paula') return jetzt;
  return look ? FIGUR_VON_VORLAGE[look.template] ?? 'spieler_a' : 'ankunft';
}

const fa = new THREE.Color(), fb = new THREE.Color();
/** Faktor, der die gemalte Haut auf den Zielton bringt (linear gerechnet, je Kanal begrenzt). */
export function hautFaktor(ziel: string, basis: string, out: THREE.Color): THREE.Color {
  fa.set(ziel); fb.set(basis);
  return out.setRGB(Math.min(2.2, fa.r / Math.max(0.02, fb.r)), Math.min(2.2, fa.g / Math.max(0.02, fb.g)), Math.min(2.2, fa.b / Math.max(0.02, fb.b)));
}

/** Achse eines Knochens, die zu seinem ersten Kind-Knochen zeigt (0 = x, 1 = y, 2 = z). */
function laengsAchse(b: THREE.Object3D): number {
  const kind = b.children.find(c => (c as THREE.Bone).isBone); if (!kind) return 1;
  const p = kind.position, ax = Math.abs(p.x), ay = Math.abs(p.y), az = Math.abs(p.z);
  return ax > ay && ax > az ? 0 : ay > az ? 1 : 2;
}
function breite(b: THREE.Object3D | undefined, f: number): void {
  if (!b) return;
  const l = laengsAchse(b);
  b.scale.set(l === 0 ? 1 : f, l === 1 ? 1 : f, l === 2 ? 1 : f);
}

/** Schlichte Brille: zwei Ringe, Steg, Bügel. Liegt im Raum der Augen-Halter (Achsen wie die Figur). */
function baueBrille(k: Koerper): THREE.Object3D | null {
  const l = k.augeL, r = k.augeR; if (!l || !r) return null;
  const g = new THREE.Group(); g.name = 'brille';
  const m = std('figur.brille', { color: 0x2a2725, rough: 0.45, metal: 0.3 });
  const dx = Math.abs(l.position.clone().sub(r.position).length()) / 2;
  const teile: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const ring = new THREE.TorusGeometry(0.0235, 0.0021, 5, 18); ring.translate(s * dx, 0, 0); teile.push(ring);
    const buegel = new THREE.BoxGeometry(0.003, 0.003, 0.09); buegel.translate(s * (dx + 0.031), 0.002, -0.045); teile.push(buegel);
    const ecke = new THREE.BoxGeometry(0.01, 0.003, 0.003); ecke.translate(s * (dx + 0.027), 0.002, 0); teile.push(ecke);
  }
  const steg = new THREE.BoxGeometry(Math.max(0.004, dx * 2 - 0.047), 0.003, 0.003); steg.translate(0, 0.004, 0); teile.push(steg);
  const me = new THREE.Mesh(mergeGeometries(teile), m); me.castShadow = false; me.name = 'brille'; g.add(me);
  for (const t of teile) t.dispose();
  // Halter sitzen in der Augenmitte; die Gläser liegen 2,6 cm davor
  g.quaternion.copy(l.quaternion);
  g.position.copy(l.position).add(r.position).multiplyScalar(0.5);
  const vor = new THREE.Vector3(0, -0.002, 0.026).applyQuaternion(g.quaternion); g.position.add(vor);
  g.userData.keep = true;
  l.parent!.add(g);
  return g;
}

/** Wendet ein Aussehen auf einen Körper der Vorlage A oder C an. Darf jederzeit gerufen werden. */
export function wendeAn(k: Koerper, look: Appearance): void {
  if (k.id !== 'spieler_a' && k.id !== 'spieler_c') return;
  const t: TemplateId = k.id === 'spieler_a' ? 'A' : 'C';
  // Haut
  const haut = HAUT[klemmeIndex(look.haut, HAUT.length)], basis = HAUT[HAUT_BASIS[t]];
  if (k.mats.haut) hautFaktor(haut.hex, basis.hex, k.mats.haut.color);
  // Haare: Frisur und Farbe; Bart eine Spur heller
  let soll = FRISUR_MESH[look.frisur] ?? (t === 'A' ? 'haar_locken' : 'haar_dutt');
  if (MESH_GESPERRT.has(soll)) soll = t === 'A' ? 'haar_locken' : 'haar_dutt';
  let gefunden = false;
  for (const n in k.teile) if (n.startsWith('haar_') && n === soll) gefunden = true;
  for (const n in k.teile) if (n.startsWith('haar_')) k.teile[n].visible = gefunden ? n === soll : !k.mass.aus.includes(n);
  const hf = HAARFARBEN[klemmeIndex(look.haarfarbe, HAARFARBEN.length)].hex;
  if (k.mats.haar) k.mats.haar.color.set(hf);
  if (k.mats.bart) k.mats.bart.color.set(hf).lerp(fb.set(0x8a7460), 0.12);
  if (k.teile.bart) k.teile.bart.visible = look.bart !== 'kein';
  // Augen
  const ai = klemmeIndex(look.augen, AUGENFARBEN.length);
  k.irisAn.value = ai === 0 ? 0 : 1; k.iris.value.set(AUGENFARBEN[ai].hex);
  // Brille
  if (look.brille && !k.brille) k.brille = baueBrille(k);
  if (k.brille) k.brille.visible = look.brille;
  // Kleidung
  if (k.mats.jacke) k.mats.jacke.color.set(JACKEN[klemmeIndex(look.jacke, JACKEN.length)].hex);
  if (k.mats.hose) k.mats.hose.color.set(HOSEN[klemmeIndex(look.hose, HOSEN.length)].hex);
  if (k.mats.schuhe) k.mats.schuhe.color.set(SCHUHE[klemmeIndex(look.schuhe, SCHUHE.length)].hex);
  // Größe und Statur über Knochen-Skalierung
  const gr = Math.min(1.94, Math.max(1.58, look.groesse || k.mass.hoehe));
  k.skala = gr / k.mass.hoehe; k.modell.scale.setScalar(k.skala);
  const f = 1 + STATUR_BREITE * Math.min(1, Math.max(-1, look.statur || 0));
  breite(k.kn.spine_01, f); breite(k.kn.thigh_l, f); breite(k.kn.thigh_r, f);
  breite(k.kn.neck_01, 1 / f);   // Kopf behält seine Form
}
