/**
 * Figuren – Brustbilder für Kontakte, Chat und Übergabe: eigener kleiner Renderer, tannengrüner Verlauf,
 * Ergebnis je Schlüssel gemerkt. Der Renderer wird nach kurzer Ruhe wieder freigegeben.
 */
import * as THREE from 'three';
import type { Appearance, NpcId } from '../../domain/types';
import { createKalle } from './kalle';
import { Mensch, type Bestand, type FigurId } from './mensch';

type Wer = NpcId | 'du';
const FIGUR: Partial<Record<Wer, FigurId>> = { mo: 'mo', benno: 'benno', paula: 'paula', mira: 'spieler_c', else: 'spieler_c' };

/** Mira und Else haben (noch) kein eigenes Modell: Vorlage C mit eigener Kleidung, Frisur und Größe. */
export const LEIH: Record<'mira' | 'else', { look: Appearance; farben: Record<string, string> }> = {
  mira: { look: { template: 'C', name: 'Mira', anrede: 'sie', haut: 2, frisur: 'geschoren', haarfarbe: 2, augen: 0, bart: 'kein', brille: false, statur: 0.3, groesse: 1.74, jacke: 1, hose: 1, schuhe: 1 },
    farben: { jacke: '#295357', hose: '#2f5a5e', haar: '#6b2f1c', schuhe: '#3a2c22' } },
  else: { look: { template: 'C', name: 'Else', anrede: 'sie', haut: 1, frisur: 'dutt', haarfarbe: 0, augen: 0, bart: 'kein', brille: true, statur: 0.6, groesse: 1.6, jacke: 1, hose: 1, schuhe: 1 },
    farben: { jacke: '#A47791', hose: '#5b5560', haar: '#c9c4bb', schuhe: '#4a3a30' } },
};

function verlauf(c: CanvasRenderingContext2D, px: number): void {
  const g = c.createRadialGradient(px * 0.5, px * 0.42, px * 0.05, px * 0.5, px * 0.5, px * 0.78);
  g.addColorStop(0, '#1f6b4a'); g.addColorStop(0.55, '#0b4a30'); g.addColorStop(1, '#023e24');
  c.fillStyle = g; c.fillRect(0, 0, px, px);
}

/** Schattenriss für Personen, die noch niemand gesehen hat (Wilhelm). */
function schattenriss(px: number): string {
  const cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d')!;
  verlauf(c, px);
  c.fillStyle = 'rgba(2,30,18,0.82)';
  c.beginPath(); c.ellipse(px * 0.5, px * 0.4, px * 0.17, px * 0.21, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(px * 0.08, px); c.quadraticCurveTo(px * 0.12, px * 0.66, px * 0.4, px * 0.62);
  c.lineTo(px * 0.6, px * 0.62); c.quadraticCurveTo(px * 0.88, px * 0.66, px * 0.92, px); c.closePath(); c.fill();
  // Schiebermütze
  c.beginPath(); c.ellipse(px * 0.5, px * 0.255, px * 0.2, px * 0.085, 0, Math.PI, 0); c.fill();
  c.beginPath(); c.ellipse(px * 0.6, px * 0.262, px * 0.17, px * 0.03, 0.08, 0, Math.PI * 2); c.fill();
  return cv.toDataURL('image/png');
}

export function erzeugePortraits(bestand: Bestand, bereit: () => Promise<void>, lade: (id: FigurId) => Promise<void>):
  (id: Wer, px: number, look: Appearance | null) => Promise<string> {
  const merk = new Map<string, Promise<string>>();
  let kette: Promise<unknown> = Promise.resolve();
  let renderer: THREE.WebGLRenderer | null = null;
  let ruhe: ReturnType<typeof setTimeout> | null = null;

  function geraet(px: number): THREE.WebGLRenderer {
    if (ruhe !== null) { clearTimeout(ruhe); ruhe = null; }
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(1);
    }
    renderer.setSize(px, px, false);
    return renderer;
  }
  function gibFrei(): void {
    if (ruhe !== null) clearTimeout(ruhe);
    ruhe = setTimeout(() => { ruhe = null; if (renderer) { renderer.dispose(); renderer.forceContextLoss(); renderer = null; } }, 2500);
  }

  function male(id: Wer, px: number, look: Appearance | null, figur: FigurId | null): string {
    const r = geraet(px);
    const szene = new THREE.Scene();
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; verlauf(cv.getContext('2d')!, 128);
    const hg = new THREE.CanvasTexture(cv); hg.colorSpace = THREE.SRGBColorSpace; szene.background = hg;
    szene.add(new THREE.HemisphereLight(0xfff1dc, 0x35483c, 1.5));
    const haupt = new THREE.DirectionalLight(0xffe9cf, 2.3); haupt.position.set(-1.2, 1.6, 2.4); szene.add(haupt);
    const kante = new THREE.DirectionalLight(0xbfe0d0, 1.1); kante.position.set(1.6, 1.2, -1.8); szene.add(kante);
    const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
    let mensch: Mensch | null = null;
    if (figur) {
      mensch = new Mensch(bestand, figur, { saat: 3, ohneSchatten: true });
      if (id === 'du') mensch.setLook(look);
      else if (id === 'mira' || id === 'else') { mensch.setLook(LEIH[id].look); mensch.faerbe(LEIH[id].farben); }
      const k = mensch.k, h = k.mass.hoehe * k.skala, auge = k.mass.augenHoehe * k.skala;
      mensch.setPose({ x: 0, y: 0, z: 0 }, Math.PI - 0.32);          // leicht abgewandt, Blick zur Kamera
      cam.position.set(0.06, auge - 0.03, 1.5 * h / 1.78); cam.lookAt(0, auge - 0.085 * h / 1.78, 0);
      mensch.setSmile(id === 'benno' ? 0.3 : 0.55);
      mensch.lookAt(cam.position);
      szene.add(mensch.root);
      for (let i = 0; i < 36; i++) mensch.update(1 / 30);
    } else {
      const kalle = createKalle(); kalle.perch({ x: 0, y: 0, z: 0 }, Math.PI - 0.7); kalle.update(0.1);
      szene.add(kalle.root); kalle.root.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(kalle.root), m = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
      const d = Math.max(s.x, s.y, s.z) * 2.9;
      cam.position.set(m.x + d * 0.25, m.y + s.y * 0.2, m.z + d); cam.lookAt(m.x, m.y + s.y * 0.05, m.z);
    }
    r.render(szene, cam);
    let url = r.domElement.toDataURL('image/webp', 0.9);
    if (!url.startsWith('data:image/webp')) url = r.domElement.toDataURL('image/png');
    if (mensch) mensch.dispose();
    hg.dispose();
    gibFrei();
    return url;
  }

  return (id, px, look) => {
    const groesse = Math.max(32, Math.min(512, Math.round(px)));
    const schluessel = id + '|' + groesse + (id === 'du' ? '|' + JSON.stringify(look) : '');
    let p = merk.get(schluessel);
    if (!p) {
      const figur: FigurId | null = id === 'du' ? (look ? (look.template === 'C' ? 'spieler_c' : 'spieler_a') : 'ankunft') : FIGUR[id] ?? null;
      p = kette.then(async () => {
        if (id === 'wilhelm') return schattenriss(groesse);
        await bereit();
        if (figur) await lade(figur);
        return male(id, groesse, look, figur);
      });
      kette = p.catch(() => undefined);
      p.catch(() => merk.delete(schluessel));
      merk.set(schluessel, p);
      // nur das jüngste Selbstbild behalten (Editor erzeugt viele)
      if (id === 'du') for (const s of merk.keys()) if (s.startsWith('du|') && s !== schluessel && merk.size > 12) merk.delete(s);
    }
    return p;
  };
}
