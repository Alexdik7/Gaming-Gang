/**
 * KAMERA-GESTELL: Schulteransicht, Ich-Ansicht, Fokus (Gespräch, Arbeit, Spiegel, Szene) und Szenen-Einstellungen.
 * Maße und Regeln stehen in ./math.ts (aus BAUBUCH Kapitel 3). Diese Datei verbindet sie mit der Three-Kamera und der Welt.
 *
 * Festlegungen:
 * - yaw 0 = Blick nach −Z, π/2 = +X. pitch > 0 = nach oben.
 * - addLook(dxGrad, dyGrad): dx > 0 dreht nach rechts, dy > 0 neigt nach UNTEN (Finger nach unten = Blick nach unten).
 * - addZoom(delta): Meter Kameraabstand, + = weiter weg (nur Schulteransicht, 1,3…3,6 m).
 * - moveYaw = Blick-yaw des Nutzers. Die Schulterkamera dreht im Hochformat um wenige Grad zur Figur ein (36-%-Regel);
 *   dieser kleine Winkel zählt NICHT zu moveYaw, damit „Stick nach vorn“ die Figur gerade von der Kamera weg führt.
 * - Die Wahl des Nutzers (choice) und ein vorübergehender Fokus sind getrennt: focus(null) kehrt immer zur Wahl zurück,
 *   Blickrichtung und Zoom bleiben unverändert.
 * - „Weniger Bewegung“: statt Fahrten ein harter Schnitt nach 60 ms; `blende` (0…1) liefert dazu die Abdunklung für die Oberfläche.
 * Pro Bild wird nichts angelegt: alle Zwischenwerte liegen in den Feldern unten.
 */
import * as THREE from 'three';
import type { CameraFocus, CameraRigApi, World } from '../app/contracts';
import type { CameraChoice, GameState, Vec3 } from '../domain/types';
import {
  KAM, arbeitLage, begrenzeNeigung, begrenzeZoom, clamp, daempfe, dauerFuer, eindrehen, folgeRate, gespraechLage, glatt, lerp,
  mixVon, nicken, pitchVon, profil, sichtfeld, verlauf, wandAnteil, wrapPi, yawVon, zuNah,
  type Daempfer, type Lage, type Profil, type Verlauf,
} from './math';

const RAD = Math.PI / 180;

/** Angaben zur Figur, wie sie `update` bekommt. */
export interface RigFigur { pos: Vec3; yaw: number; speed: number; sprint: boolean; innen: boolean; eye: number }

/** Zusätze über den Vertrag hinaus (für App, Testseite und Tests). */
export interface CameraRig extends CameraRigApi {
  /** Abdunklung 0…1 während eines harten Schnitts („Weniger Bewegung“), sonst 0 */
  readonly blende: number;
  /** aktueller Abstand Kamera ↔ Augen der Figur (m) */
  readonly abstand: number;
  /** aktueller Fokus oder null */
  readonly fokus: CameraFocus | null;
  /** Blickwinkel des Nutzers (Bogenmaß) */
  readonly yaw: number;
  readonly pitch: number;
  /** gewählter Schulterabstand (m) */
  readonly zoom: number;
}

type Modus = 'frei' | 'fahrt' | 'fest';

export function createCameraRig(camera: THREE.PerspectiveCamera, world: World): CameraRig {
  /* ---- Wahl und Blick des Nutzers ---- */
  let choice: CameraChoice = 'schulter';
  let yaw = 0, pitch = KAM.neigungStart * RAD, zoom: number = KAM.gehen.abstand;
  let seitBlick = 99;
  /* Überblendung Schulter (0) ↔ Ich (1) */
  let mix = 0, mixA = 0, mixB = 0, mixT = 0, mixDauer = 0, mixLaeuft = false, mixHart = false;

  /* ---- Folgen ---- */
  const fx: Daempfer = { x: 0, v: 0 }, fy: Daempfer = { x: 0, v: 0 }, fz: Daempfer = { x: 0, v: 0 };
  let erstesBild = true, sprung = false;
  const sprintD: Daempfer = { x: 0, v: 0 }, innenD: Daempfer = { x: 0, v: 0 };
  let wand = 1, schritt = 0, nickStaerke = 0;
  const prof: Profil = { hoehe: KAM.gehen.hoehe, abstand: KAM.gehen.abstand, fov: KAM.gehen.fov };

  /* ---- Fokus / feste Lage / Fahrt ---- */
  let modus: Modus = 'frei';
  let fokus: CameraFocus | null = null;
  let festNeu = false;            // feste Lage muss im nächsten Bild aus dem Fokus berechnet werden
  let festIch = false;            // feste Lage liegt in den eigenen Augen (Kopf bleibt aus)
  let festNah = false;            // feste Lage liegt bei der Figur → Fahrt gegen Wände prüfen
  const fest: Lage = { pos: { x: 0, y: 0, z: 0 }, look: { x: 0, y: 0, z: -1 }, fov: 60 };
  const festQ = new THREE.Quaternion();
  let fahrtT = 0, fahrtDauer = 0, fahrtZuFest = false, fahrtHart = false, vonIch = false;
  const vonPos = new THREE.Vector3(), vonQ = new THREE.Quaternion(); let vonFov = 60;
  let melde: (() => void) | null = null;
  let meldeIn = -1, shotSek = 0;   // Szenen-Einstellung bei „Weniger Bewegung“: Schnitt sofort, Versprechen nach der vollen Zeit
  let blende = 0;

  /* ---- Ausgabe ---- */
  let firstPerson = false, hideFigure = false, abstand: number = KAM.gehen.abstand, fovJetzt = -1;

  /* ---- Zwischenwerte (nie pro Bild neu anlegen) ---- */
  const basisPos = new THREE.Vector3(), basisQ = new THREE.Quaternion(); let basisFov = 65, basisIch = false;
  const zielPos = new THREE.Vector3(), zielQ = new THREE.Quaternion();
  const eu = new THREE.Euler(0, 0, 0, 'YXZ');
  const a: Vec3 = { x: 0, y: 0, z: 0 }, b: Vec3 = { x: 0, y: 0, z: 0 }, kopf: Vec3 = { x: 0, y: 0, z: 0 }, fuss: Vec3 = { x: 0, y: 0, z: 0 };
  const vl: Verlauf = { w: 0, blende: 0 };

  function quat(y: number, p: number, out: THREE.Quaternion): THREE.Quaternion {
    eu.set(p, -y, 0, 'YXZ');
    return out.setFromEuler(eu);
  }

  /** Fahrt von der aktuellen Kameralage starten. zuFest = zur festen Lage, sonst zurück zur gewählten Ansicht. */
  function starteFahrt(zuFest: boolean, sek: number, hart: boolean): void {
    vonPos.copy(camera.position); vonQ.copy(camera.quaternion); vonFov = fovJetzt > 0 ? fovJetzt : camera.fov;
    vonIch = firstPerson;
    fahrtT = 0; fahrtDauer = dauerFuer(sek, hart); fahrtHart = hart; fahrtZuFest = zuFest;
    modus = 'fahrt';
  }
  function fertig(): void {
    const m = melde; melde = null; meldeIn = -1;
    if (m) m();
  }

  const api: CameraRig = {
    get choice() { return choice; },
    get moveYaw() { return yaw; },
    get firstPerson() { return firstPerson; },
    get hideFigure() { return hideFigure; },
    get busy() { return modus === 'fahrt' || mixLaeuft || festNeu; },
    get blende() { return blende; },
    get abstand() { return abstand; },
    get fokus() { return fokus; },
    get yaw() { return yaw; },
    get pitch() { return pitch; },
    get zoom() { return zoom; },

    setChoice(c: CameraChoice, animate: boolean): void {
      const neu = c !== choice;
      choice = c;
      const ziel = mixVon(c);
      if (!animate) { mix = ziel; mixLaeuft = false; pitch = begrenzeNeigung(pitch, mix); }
      else if (neu || (mixLaeuft && mixB !== ziel)) {
        // läuft schon eine Überblendung, geht es vom aktuellen Stand weiter (neue Wahl gilt sofort)
        mixA = mix; mixB = ziel; mixT = 0; mixLaeuft = Math.abs(ziel - mix) > 1e-4;
        mixDauer = KAM.wahlSek * Math.abs(ziel - mix); mixHart = false;   // mixHart wird in update aus den Einstellungen gesetzt
      }
      // Gespräch hängt von der Wahl ab: Lage neu bestimmen
      if (neu && fokus && fokus.kind === 'gespraech' && !fokus.pos) festNeu = true;
    },

    focus(f: CameraFocus | null, sec?: number): void {
      fertig();
      if (f) {
        fokus = f; festNeu = true;
        fahrtDauer = sec ?? KAM.fokusSek;
      } else {
        if (!fokus && modus === 'frei') return;
        fokus = null; festNeu = false;
        fahrtDauer = sec ?? KAM.zurueckSek;
        fahrtZuFest = false; fahrtT = -1;   // Start im nächsten update (dort sind die Einstellungen bekannt)
        modus = 'fahrt';
      }
    },

    shot(pos: Vec3, look: Vec3, fov: number, sec: number): Promise<void> {
      fertig();
      fokus = { kind: 'szene', pos: { x: pos.x, y: pos.y, z: pos.z }, look: { x: look.x, y: look.y, z: look.z }, fov };
      festNeu = true; fahrtDauer = Math.max(0, sec); shotSek = fahrtDauer;
      return new Promise<void>(ok => { melde = ok; });
    },

    addLook(dxDeg: number, dyDeg: number): void {
      if (dxDeg === 0 && dyDeg === 0) return;
      if (fokus || modus !== 'frei') return;   // im Fokus und während der Rückfahrt bleibt der Blick stehen
      yaw = wrapPi(yaw + dxDeg * RAD);
      pitch = begrenzeNeigung(pitch - dyDeg * RAD, mix);
      seitBlick = 0;
    },

    addZoom(delta: number): void {
      if (delta === 0 || fokus || choice !== 'schulter') return;
      zoom = begrenzeZoom(zoom + delta);
    },

    setYaw(y: number, p?: number): void {
      yaw = wrapPi(y);
      if (p !== undefined) pitch = begrenzeNeigung(p, mix);
      sprung = true; seitBlick = 0;
    },

    update(dtRoh: number, p: RigFigur, s: GameState): void {
      const dt = clamp(dtRoh, 0, 0.1);
      const ruhig = !!s.settings.wenigerBewegung;
      const aspect = camera.aspect > 0 ? camera.aspect : 1;

      /* 1 · Figur weich verfolgen (kritisch gedämpft). In der Ich-Ansicht waagrecht ohne Nachlauf. */
      const weit = Math.abs(p.pos.x - fx.x) + Math.abs(p.pos.y - fy.x) + Math.abs(p.pos.z - fz.x) > 4;
      if (erstesBild || sprung || weit) {
        fx.x = p.pos.x; fy.x = p.pos.y; fz.x = p.pos.z; fx.v = fy.v = fz.v = 0;
        innenD.x = p.innen ? 1 : 0; innenD.v = 0; sprintD.x = 0; sprintD.v = 0; wand = 1;
        erstesBild = false; sprung = false;
      } else {
        const tw = lerp(0.09, 0, mix);
        daempfe(fx, p.pos.x, tw, dt); daempfe(fz, p.pos.z, tw, dt);
        daempfe(fy, p.pos.y, lerp(0.14, 0.07, mix), dt);
      }
      fuss.x = fx.x; fuss.y = fy.x; fuss.z = fz.x;

      /* 2 · Überblendung der Wahl */
      if (mixLaeuft) {
        if (mixT === 0) { mixHart = ruhig; if (ruhig) mixDauer = Math.min(mixDauer, KAM.schnittSek); }
        mixT += dt;
        verlauf(mixT, mixDauer, mixHart, vl);
        mix = lerp(mixA, mixB, vl.w);
        if (mixT >= mixDauer) { mix = mixB; mixLaeuft = false; }
      }
      const frei = modus === 'frei' && !fokus;

      /* 3 · Blick: Grenzen und sanftes Nachführen beim Laufen */
      seitBlick += dt;
      if (frei && !mixLaeuft && mix < 0.5) yaw = wrapPi(yaw + folgeRate(yaw, p.yaw, p.speed, seitBlick) * dt);
      pitch = begrenzeNeigung(pitch, mix);

      /* 4 · Maße der Schulteransicht (Gehen / Sprint / Innenraum weich gemischt) */
      daempfe(sprintD, !ruhig && p.sprint && p.speed > 2.5 ? 1 : 0, 0.35, dt);
      daempfe(innenD, p.innen ? 1 : 0, 0.3, dt);
      profil(zoom, sprintD.x, innenD.x, p.eye, prof);

      /* 5 · gewählte Ansicht berechnen (auch im Fokus – die Rückfahrt braucht sie) */
      const e = glatt(mix);
      const cp = Math.cos(pitch), sp = Math.sin(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
      const dx = sy * cp, dy = sp, dz = -cy * cp;            // Blickrichtung
      const rx = cy, rz = sy;                                  // rechts
      const k = p.eye / KAM.ich.auge;
      kopf.x = fuss.x; kopf.y = fuss.y + p.eye; kopf.z = fuss.z;
      let seiteJetzt = 0, distJetzt = 0;
      if (e < 1) {
        // Schulter: Wunschlage, dann vom Brustpunkt aus gegen Wände prüfen
        a.x = fuss.x; a.y = fuss.y + KAM.brust * k; a.z = fuss.z;
        b.x = fuss.x - dx * prof.abstand + rx * KAM.schulter;
        b.y = fuss.y + prof.hoehe - dy * prof.abstand;
        b.z = fuss.z - dz * prof.abstand + rz * KAM.schulter;
        if (b.y < fuss.y + 0.3) b.y = fuss.y + 0.3;
        wand = wandAnteil(wand, clamp(world.castCamera(a, b, KAM.radius, s), 0, 1), dt);
        basisPos.set(a.x + (b.x - a.x) * wand, a.y + (b.y - a.y) * wand, a.z + (b.z - a.z) * wand);
        const g = world.groundAt(basisPos.x, basisPos.z, basisPos.y + 0.4);
        if (g !== null && basisPos.y < g + 0.3 && g < basisPos.y + 0.6) basisPos.y = g + 0.3;
        seiteJetzt = KAM.schulter * wand; distJetzt = prof.abstand * wand;
      } else wand = 1;
      if (e > 0) {
        // Ich: Augenhöhe, ein Stück vor der Kopfmitte, leichtes Nicken beim Gehen
        nickStaerke += ((ruhig ? 0 : 1) - nickStaerke) * Math.min(1, dt * 8);
        schritt += p.speed * dt * (Math.PI * 2 / 0.75);
        if (schritt > 1e4) schritt -= 1e4;
        const ix = fuss.x + sy * 0.06, iz = fuss.z - cy * 0.06;
        const iy = fuss.y + p.eye + nicken(schritt, p.speed) * nickStaerke;
        if (e >= 1) basisPos.set(ix, iy, iz);
        else basisPos.set(lerp(basisPos.x, ix, e), lerp(basisPos.y, iy, e), lerp(basisPos.z, iz, e));
      }
      const fovS = sichtfeld(prof.fov, aspect), fovI = sichtfeld(KAM.ich.fov, aspect);
      basisFov = lerp(fovS, fovI, e);
      const dreh = e < 1 ? eindrehen(fovS, aspect, seiteJetzt, distJetzt) * (1 - e) * wand : 0;
      quat(yaw - dreh, pitch, basisQ);
      const dKopf = Math.hypot(basisPos.x - kopf.x, basisPos.y - kopf.y, basisPos.z - kopf.z);
      basisIch = e >= 1 || (e > 0 && dKopf < KAM.nah);

      /* 6 · Fokus: feste Lage bestimmen und Fahrt starten */
      if (festNeu && fokus) {
        festNeu = false;
        const f = fokus;
        festIch = false; festNah = f.kind !== 'szene';
        if (f.pos) {
          fest.pos.x = f.pos.x; fest.pos.y = f.pos.y; fest.pos.z = f.pos.z;
          fest.look.x = f.look.x; fest.look.y = f.look.y; fest.look.z = f.look.z;
          fest.fov = f.fov ?? (f.kind === 'gespraech' ? KAM.gespraech.fov : KAM.arbeit.fov);
        } else if (f.kind === 'gespraech') {
          gespraechLage(f.look, kopf, choice, fest, aspect);
          festIch = choice === 'ich';
          if (!festIch) {
            // nicht hinter eine Wand geraten: vom eigenen Brustpunkt aus prüfen und notfalls heranrücken
            a.x = fuss.x; a.y = fuss.y + KAM.brust * k; a.z = fuss.z;
            const t = clamp(world.castCamera(a, fest.pos, KAM.radius, s), 0, 1);
            if (t < 1) { fest.pos.x = lerp(a.x, fest.pos.x, t); fest.pos.y = lerp(a.y, fest.pos.y, t); fest.pos.z = lerp(a.z, fest.pos.z, t); }
          }
          if (f.fov !== undefined) fest.fov = f.fov;
        } else if (f.kind === 'arbeit') {
          arbeitLage(f.look, fuss, fest);
          if (f.fov !== undefined) fest.fov = f.fov;
        } else {
          // Spiegel/Szene ohne Standort: aus den eigenen Augen auf den Punkt schauen
          fest.pos.x = kopf.x; fest.pos.y = kopf.y; fest.pos.z = kopf.z;
          fest.look.x = f.look.x; fest.look.y = f.look.y; fest.look.z = f.look.z;
          fest.fov = f.fov ?? KAM.arbeit.fov;
          festIch = true;
        }
        const lx = fest.look.x - fest.pos.x, ly = fest.look.y - fest.pos.y, lz = fest.look.z - fest.pos.z;
        if (Math.abs(lx) + Math.abs(lz) < 1e-5 && Math.abs(ly) < 1e-5) quat(yaw, pitch, festQ);
        else quat(Math.abs(lx) + Math.abs(lz) < 1e-5 ? yaw : yawVon(lx, lz), pitchVon(lx, ly, lz), festQ);
        if (fovJetzt < 0) { camera.position.copy(basisPos); camera.quaternion.copy(basisQ); fovJetzt = basisFov; }
        starteFahrt(true, fahrtDauer, ruhig);
      }
      if (modus === 'fahrt' && fahrtT < 0) starteFahrt(false, fahrtDauer, ruhig);

      /* 7 · Lage ausgeben */
      let fov = basisFov, ich = basisIch;
      blende = mixLaeuft && mixHart ? vl.blende : 0;
      if (modus === 'frei') {
        zielPos.copy(basisPos); zielQ.copy(basisQ);
      } else {
        const festFov = sichtfeld(fest.fov, aspect);
        if (modus === 'fahrt') {
          fahrtT += dt;
          verlauf(fahrtT, fahrtDauer, fahrtHart, vl);
          const w = vl.w;
          if (fahrtHart) blende = Math.max(blende, vl.blende);
          if (fahrtZuFest) { zielPos.set(fest.pos.x, fest.pos.y, fest.pos.z); zielQ.copy(festQ); fov = festFov; ich = festIch; }
          else { zielPos.copy(basisPos); zielQ.copy(basisQ); fov = basisFov; ich = basisIch; }
          if (w < 1) {
            zielPos.lerpVectors(vonPos, zielPos, w);
            zielQ.slerpQuaternions(vonQ, zielQ, w);
            fov = lerp(vonFov, fov, w);
            if (w < 0.5) ich = vonIch;
            // nie durch die Wand fahren: Zwischenlage vom Brustpunkt aus prüfen (nur bei Lagen nahe der Figur)
            if (w > 0 && (fahrtZuFest ? festNah : true) && !ich) {
              a.x = fuss.x; a.y = fuss.y + KAM.brust * k; a.z = fuss.z;
              b.x = zielPos.x; b.y = zielPos.y; b.z = zielPos.z;
              if (Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) < 6) {
                const t = clamp(world.castCamera(a, b, KAM.radius, s), 0, 1);
                if (t < 1) { const q = t + (1 - t) * w * w * w; zielPos.set(lerp(a.x, b.x, q), lerp(a.y, b.y, q), lerp(a.z, b.z, q)); }
              }
            }
          }
          if (fahrtT >= fahrtDauer) {
            modus = fahrtZuFest ? 'fest' : 'frei';
            if (melde && fahrtZuFest && fahrtHart && shotSek > fahrtDauer) meldeIn = shotSek - fahrtDauer;
            else fertig();
          }
        } else {
          zielPos.set(fest.pos.x, fest.pos.y, fest.pos.z); zielQ.copy(festQ); fov = festFov; ich = festIch;
          if (meldeIn >= 0) { meldeIn -= dt; if (meldeIn <= 0) fertig(); }
        }
      }
      camera.position.copy(zielPos);
      camera.quaternion.copy(zielQ);
      if (Math.abs(fov - fovJetzt) > 1e-5) { fovJetzt = fov; camera.fov = fov; camera.updateProjectionMatrix(); }

      /* 8 · Sichtbarkeit der eigenen Figur */
      abstand = Math.hypot(zielPos.x - kopf.x, zielPos.y - kopf.y, zielPos.z - kopf.z);
      firstPerson = ich;
      hideFigure = !ich && zuNah(abstand, hideFigure);
    },
  };
  return api;
}
