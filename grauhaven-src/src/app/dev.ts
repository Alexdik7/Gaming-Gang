/** Testzugang window.GH (für Browser-Tests und den Testmodus). */
import type { MoveInput, Vec3 } from '../domain/types';
import { STEP } from '../domain/types';
import type { DevApi } from './contracts';
import { SIM } from '../domain/sim';
import { standardLook } from '../content/editor';
import { POINTS, NAV_NODES } from '../world/layout';
import type { App } from './main';

export function installDev(app: App, o: { snap(): void; version: string; start(m: 'neu' | 'weiter'): Promise<void>; step(sek: number, move?: MoveInput, yaw?: number): void }): void {
  const pos = (p: string | Vec3): Vec3 => {
    if (typeof p !== 'string') return p;
    const q = POINTS[p] ?? NAV_NODES.find(n => n.id === p)?.pos; if (!q) throw new Error('unbekannter Punkt ' + p); return q;
  };
  const need = () => { if (!app.session) throw new Error('kein Spiel gestartet'); return app.session; };
  const mv: MoveInput = { x: 0, z: 0, sprint: false };
  const dev: DevApi & Record<string, unknown> = {
    get session() { return need(); },
    state: () => need().state,
    send: body => need().send(body),
    step: (sek, move, yaw) => o.step(sek, move, yaw),
    teleport(p, yaw) {
      const s = need(); const q = pos(p); const gy = app.world.groundAt(q.x, q.z, q.y) ?? q.y;
      s.setPlayerPose({ x: q.x, y: gy, z: q.z }, yaw ?? s.state.player.yaw); s.step(STEP, null, 0); o.snap();
    },
    walkTo(p, maxSek = 90) {
      const s = need(); const q = pos(p); const gy = app.world.groundAt(q.x, q.z, q.y) ?? q.y; const ziel = { x: q.x, y: gy, z: q.z };
      const path = app.world.route(s.state.player.pos, ziel, s.state); if (!path) return false;
      let i = 0;
      for (let n = 0, max = Math.round(maxSek / STEP); n < max; n++) {
        const c = s.state.player.pos; let w = path[i];
        while (i < path.length - 1 && Math.hypot(w.x - c.x, w.z - c.z) < 0.3 && Math.abs(w.y - c.y) < 1.2) w = path[++i];
        const dx = w.x - c.x, dz = w.z - c.z, d = Math.hypot(dx, dz);
        if (i === path.length - 1 && d < 0.2) {
          // Blick zum nächsten Ziel in der Nähe (wie beim Antippen), sonst in Laufrichtung
          let yaw = s.state.player.yaw; let bd = 3.2;
          for (const t of SIM.targets(s.state, app.world)) { const e = Math.hypot(t.pos.x - c.x, t.pos.z - c.z); if (e < bd && Math.abs(t.pos.y - c.y) < 2.4) { bd = e; yaw = Math.atan2(t.pos.x - c.x, -(t.pos.z - c.z)); } }
          app.rig.setYaw(yaw); o.snap(); return true;
        }
        mv.x = dx / (d || 1); mv.z = -dz / (d || 1); s.step(STEP, mv, 0);
      }
      o.snap(); return false;
    },
    setClock(minute) { const s = need().state; s.clock.minute = ((minute % 1440) + 1440) % 1440; },
    targets: () => SIM.targets(need().state, app.world),
    waypoint: () => SIM.waypoint(need().state, app.world),
    info: () => app.stage.info(),
    skipScene: () => app.regie.skip(),
    ready: true,
    // Zusätze für Tests
    app, version: o.version,
    starte: async (m: 'neu' | 'weiter') => { await o.start(m); app.ui.closeAll(); },
    /** Spielt per Befehl (ohne Laufen) bis zu einem Schritt vor – nur für Aufnahmen und Tests. */
    async bis(ziel: string) {
      const ort = (p: string) => { (dev as unknown as DevApi).teleport(p, 0); };
      const szene = async () => { await new Promise(r => setTimeout(r, 60)); app.regie.skip(); await app.regie.fertig(); await new Promise(r => setTimeout(r, 60)); };
      const look = { ...standardLook('A'), name: 'Jonas' };
      const weg: Array<[string, () => Promise<unknown>]> = [
        ['m01.haustuer', async () => { ort('k:flur0'); need().step(STEP, null, 0); }],
        ['m01.brief', async () => { await need().send({ t: 'OpenEnvelope' }); }],
        ['m01.dach', async () => { ort('k:galerie'); await need().send({ t: 'OpenAtticDoor' }); }],
        ['m02.spiegel', async () => { ort('k:spiegel'); await need().send({ t: 'ConfirmCharacter', look, origin: 'kiezkind' }); }],
        ['m03.fenster', async () => { ort('k:fenster'); await need().send({ t: 'OpenWindow' }); await szene(); }],
        ['m03.blick', async () => { await need().send({ t: 'FollowGaze' }); }],
        ['m03.tuer', async () => { ort('k:wohnung_tuer'); await need().send({ t: 'OpenDoorForMo' }); await szene(); }],
        ['m04.toepfe', async () => { ort('k:fenster'); for (const pot of ['topf1', 'topf2', 'topf3'] as const) { await need().send({ t: 'ExaminePot', pot }); await need().send({ t: 'PhotographPot', pot }); } }],
        ['m04.paula', async () => { for (const m of need().state.messages) if (!m.gelesen) await need().send({ t: 'ReadMessage', msg: m.id }); }],
        ['m05.glocke', async () => { await need().send({ t: 'PickBell', pot: 'topf3' }); }],
        ['m05.tisch', async () => { ort('k:tisch'); await need().send({ t: 'PackSample', box: 'original', aroma: 'ohne' }); }],
        ['m06.auftrag', async () => { await need().send({ t: 'AcceptOrder', order: 'order:benno-001' }); }],
        ['m06.hof', async () => { ort('k:hof_tuer'); need().step(STEP, null, 0); ort('k:benno'); need().step(STEP, null, 0); }],
        ['m06.benno', async () => { await need().send({ t: 'DeliverSample', order: 'order:benno-001' }); await szene(); }],
        // Etappe 2 Teil 1
        ['m07.mira', async () => { ort('k:werkstatt'); await need().send({ t: 'MeetMira' }); await szene(); }],
        ['m07.rad', async () => { await need().send({ t: 'Bike', tun: 'nehmen' }); ort('k:halt'); need().step(STEP, null, 0); await szene(); }],
        ['m08.fahrt', async () => { await need().send({ t: 'RideTram', nach: 'nordmarkt' }); await szene(); need().step(STEP, null, 0); }],
        ['m08.else', async () => { ort('k:nm_uhr'); await need().send({ t: 'MeetElse' }); await szene(); }],
        ['m08.cafe', async () => { ort('k:nm_cafe'); await need().send({ t: 'HangFrame' }); }],
        ['m09.heim', async () => { ort('k:nm_schild'); await need().send({ t: 'RideTram', nach: 'kiezstrasse' }); await szene(); await need().send({ t: 'Bike', tun: 'abstellen' }); ort('k:verkleidung'); need().step(STEP, null, 0); }],
        ['m09.verkleidung', async () => { await need().send({ t: 'OpenPanel' }); }],
        ['m09.foto', async () => { await need().send({ t: 'TurnPhoto' }); }],
        ['m10.benno', async () => { ort('k:benno'); await need().send({ t: 'AcceptAnchorKey' }); await szene(); }],
      ];
      for (const [von, tu] of weg) { const st = need().state.mission.step; if (st === ziel) break; if (st === von) await tu(); }
      app.ui.closeAll(); o.snap(); return need().state.mission.step;
    },
    szene: () => app.regie.laeuft,
    warte: () => app.regie.fertig(),
  };
  (window as unknown as { GH: unknown }).GH = dev;
}
