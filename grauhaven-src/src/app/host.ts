/** Was die Oberfläche von der App bekommt (UiHost): Kamera-Fokus, Vorschau, Porträts, Ton, Speichern, Update. */
import * as THREE from 'three';
import type { Appearance, Vec3 } from '../domain/types';
import type { SessionBoot, UiHost } from './contracts';
import { POINTS, NAV_NODES } from '../world/layout';
import type { App } from './main';

const node = (id: string): Vec3 => NAV_NODES.find(n => n.id === id)!.pos;

export function createHost(app: App, o: {
  sessionBoot: SessionBoot; version: string; startGame(mode: 'neu' | 'weiter'): Promise<void>;
  updater: { ready(): boolean; apply(): Promise<void> };
}): UiHost {
  let vorschau: Appearance | null = null;
  const tmp = document.createElement('canvas');
  return {
    session: () => { if (!app.session) throw new Error('kein Spiel gestartet'); return app.session; },
    previewLook(look) { vorschau = look; app.setPlayerLook(look); },
    focus(what, arg) {
      const s = app.session?.state; const pl = app.player;
      if (!what) {
        // Editor ohne Bestätigung verlassen → gespeichertes Aussehen wiederherstellen
        if (vorschau && s) { vorschau = null; app.setPlayerLook(s.player.look); }
        app.gefuehrt.delete('du'); app.stelle(null); app.rig.focus(null); return;
      }
      app.stopWalk();
      const p = s ? s.player.pos : POINTS['p:start'];
      switch (what) {
        case 'fensterbank': {
          const t = arg && POINTS['p:' + arg] ? POINTS['p:' + arg] : app.props.focusPoint('fensterbank');
          app.rig.focus({ kind: 'arbeit', pos: { x: arg ? 1.0 : 1.45, y: 10.42, z: t.z }, look: { x: t.x, y: t.y + (arg ? 0.16 : 0.2), z: t.z }, fov: arg ? 38 : 46 }); break;
        }
        case 'tisch': { const t = app.props.focusPoint('tisch'); app.rig.focus({ kind: 'arbeit', pos: { x: t.x + 0.05, y: t.y + 0.62, z: t.z + 0.78 }, look: t, fov: 42 }); break; }
        case 'briefkasten': { const t = app.props.focusPoint('briefkasten'); app.rig.focus({ kind: 'arbeit', pos: { x: t.x - 1.05, y: t.y + 0.12, z: t.z + 0.12 }, look: t, fov: 40 }); break; }
        case 'kasse': { const t = POINTS['p:kasse']; app.rig.focus({ kind: 'arbeit', pos: { x: t.x + 1.0, y: t.y + 0.38, z: t.z + 0.25 }, look: t, fov: 42 }); break; }
        case 'bett': { const t = POINTS['p:bett']; app.rig.focus({ kind: 'arbeit', pos: { x: t.x + 1.7, y: t.y + 1.1, z: t.z - 1.3 }, look: t, fov: 48 }); break; }
        case 'verkleidung': { const t = POINTS['p:verkleidung']; app.rig.focus({ kind: 'arbeit', pos: { x: t.x + 0.18, y: t.y + 0.4, z: t.z + 1.0 }, look: { x: t.x, y: t.y - 0.22, z: t.z }, fov: 62 }); break; }
        case 'benno': { const t = POINTS['n:benno']; app.rig.focus({ kind: 'gespraech', look: { x: t.x, y: t.y + 1.62, z: t.z } }); break; }
        case 'spiegel': {
          // Die Figur stellt sich vor den Spiegel und schaut zur Kamera (die Kamera ist „der Spiegel“).
          const st = node('k:spiegel'); const m = POINTS['p:spiegel'];
          // Standplatz für das Bild: 2,7 m vor dem Spiegel, damit die ganze Figur zu sehen ist
          const ort = { x: 6.35, y: st.y, z: -4.1 }; const kam = { x: m.x - 0.05, y: st.y + 1.15, z: m.z + 0.14 };
          const yaw = Math.atan2(kam.x - ort.x, -(kam.z - ort.z));
          app.stelle(ort, yaw);
          if (pl) { app.gefuehrt.add('du'); pl.setMotion(0, false, 0); pl.setBase('stehen'); pl.setFirstPerson(false); pl.setVisible(true); pl.lookAt(null); }
          if (app.session) app.session.setPlayerPose(st, 0);
          app.rig.focus({ kind: 'spiegel', pos: kam, look: { x: ort.x, y: ort.y + 0.94, z: ort.z }, fov: 47 });
          void p; break;
        }
      }
    },
    turnPot: (pot, on) => app.props.turnPot(pot, on),
    portrait: id => app.figures.portrait(id, 192, id === 'du' ? (vorschau ?? app.session?.state.player.look ?? null) : undefined),
    snapshot(w, h) {
      app.stage.render(0);
      const src = app.stage.renderer.domElement; tmp.width = w; tmp.height = h;
      const c = tmp.getContext('2d')!; const k = Math.max(w / src.width, h / src.height);
      const sw = w / k, sh = h / k; c.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, w, h);
      return tmp.toDataURL('image/jpeg', 0.8);
    },
    sound: name => app.audio.play(name),
    setVolume: (kind, v) => app.audio.setVolume(kind, v),
    setQuality: q => app.stage.setQuality(q),
    perf: () => app.stage.info(),
    startGame: o.startGame,
    appVersion: o.version,
    updateReady: () => o.updater.ready(),
    applyUpdate: async () => { if (app.session) await app.session.save('update'); await o.updater.apply(); },
    mapData() {
      const s = app.session?.state; const du = s ? s.player.pos : POINTS['p:start'];
      if (!s) return { du, ziel: null, route: [] };
      // Wegpunkt des aktuellen Ziels
      const w = (window as unknown as { GH?: { waypoint(): { pos: Vec3 } | null } }).GH?.waypoint() ?? null;
      const ziel = w ? w.pos : null;
      return { du, ziel, route: ziel ? app.world.route(du, ziel, s) ?? [] : [] };
    },
  };
}
void THREE;
