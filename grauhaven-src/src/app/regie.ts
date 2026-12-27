/**
 * Regie: spielt die vier Szenen von Etappe 1 (Bahn, Kalle, Mo, Benno), zeigt gesprochene Zeilen und Missionstitel.
 * Jede Szene ist überspringbar und endet IMMER mit demselben Spielzustand (FinishScene), egal ob gespielt oder übersprungen.
 */
import type { GameEvent, GameState, NpcId, SceneId, Vec3 } from '../domain/types';
import { POINTS, NAV_NODES, B, HALT_OST, haltBei } from '../world/layout';
import type { App } from './main';
import { zeilen, missionsTitel, sprecherName, offeneSzene } from './inhalt';
import { BANNER } from '../content/texte';

export interface Regie {
  readonly laeuft: boolean;
  /** während mancher Szenen darf die Figur selbst laufen (nie in Etappe 1) */
  readonly darfLaufen: boolean;
  on(e: GameEvent): void;
  /** nach Start/Laden: offene Szene wieder aufnehmen */
  resume(): void;
  skip(): void;
  /** erfüllt sich, wenn keine Szene und keine Zeile mehr läuft */
  fertig(): Promise<void>;
  /** Kamera in Regie-Hand? true = die Schleife lässt die Spielkamera ruhen */
  kamera(dt: number, time: number): boolean;
  titelbild(dt: number, time: number): void;
}

const node = (id: string): Vec3 => NAV_NODES.find(n => n.id === id)!.pos;
const WEST = -Math.PI / 2, OST = Math.PI / 2, NORD = 0, SUED = Math.PI;

export function createRegie(app: App): Regie {
  let laeuft = false; let skip = false; let kam: ((dt: number, time: number) => void) | null = null;
  let kette: Promise<void> = Promise.resolve();
  const warten: Array<() => void> = [];

  /** wartet sek Sekunden (echte Zeit) – sofort vorbei, wenn übersprungen wird */
  const wait = (sek: number) => new Promise<void>(res => {
    if (skip) { res(); return; }
    const t = setTimeout(() => { const i = warten.indexOf(f); if (i >= 0) warten.splice(i, 1); res(); }, sek * 1000);
    const f = () => { clearTimeout(t); res(); }; warten.push(f);
  });
  /** Versprechen einer Fahrt/Geste, das beim Überspringen nicht aufhält */
  const bis = <T>(p: Promise<T>, maxSek = 12) => Promise.race([p.then(() => undefined, () => undefined), new Promise<void>(res => { if (skip) res(); else { warten.push(res); setTimeout(res, maxSek * 1000); } })]);
  const figur = (wer: NpcId | 'du') => (wer === 'du' ? app.player : wer === 'mo' ? app.mo : wer === 'benno' ? app.benno : wer === 'mira' ? app.mira : wer === 'else' ? app.els
    : wer === 'emre' ? app.emre : wer === 'yara' ? app.yara : wer === 'nico' ? app.nico : wer === 'levin' ? app.levin : wer === 'juna' ? app.juna : wer === 'rika' ? app.rika : wer === 'ede' ? app.ede : null);

  async function sag(wer: NpcId | 'du', text: string, sek?: number): Promise<void> {
    if (skip) return;
    const s = app.session!.state; const f = figur(wer);
    f?.setTalking(true);
    try { await bis(app.ui.say({ sprecher: wer, name: sprecherName(wer, s), text }, sek), 20); } finally { f?.setTalking(false); }
  }
  async function alle(scene: SceneId, teil?: string): Promise<void> {
    for (const z of zeilen(scene, app.session!.state, teil)) await sag(z.sprecher, z.text, z.sek);
  }
  /** Figur läuft sichtbar eine Punktfolge ab (nur Bild, die Simulation wird am Ende gesetzt). */
  async function laufe(wer: 'du' | 'mo' | 'benno', pts: Vec3[], tempo: number, endYaw?: number): Promise<void> {
    const f = figur(wer); if (!f) return;
    let p = { ...pts[0] }; let yaw = 0;
    for (let i = 1; i < pts.length && !skip; i++) {
      const z = pts[i]; const d = Math.hypot(z.x - p.x, z.z - p.z); const dauer = d / tempo; yaw = Math.atan2(z.x - p.x, -(z.z - p.z));
      const a = { ...p }; const t0 = performance.now();
      f.setMotion(tempo, false, Math.sign(z.y - p.y));
      await new Promise<void>(res => {
        const schritt = () => {
          const k = skip ? 1 : Math.min(1, (performance.now() - t0) / 1000 / Math.max(0.05, dauer));
          p = { x: a.x + (z.x - a.x) * k, y: a.y + (z.y - a.y) * k, z: a.z + (z.z - a.z) * k }; f.setPose(p, yaw);
          if (k >= 1) res(); else requestAnimationFrame(schritt);
        }; schritt();
      });
    }
    const e = pts[pts.length - 1]; f.setMotion(0, false, 0); f.setPose(e, endYaw ?? yaw);
  }

  async function szene(id: SceneId, fn: () => Promise<void>, ende: () => void): Promise<void> {
    const se = app.session; if (!se) return;
    laeuft = true; skip = false; app.stopWalk(); app.input.setEnabled(false); app.ui.closeAll();
    se.pause('szene', true); app.ui.cinema(true, doSkip);
    try { await fn(); } catch (err) { console.error('Szene', id, err); }
    kam = null; warten.length = 0;
    try { ende(); } catch (err) { console.error('Szenenende', id, err); }
    app.gefuehrt.clear();
    app.ui.cinema(false); app.rig.focus(null, skip ? 0 : 0.6);
    se.pause('szene', false);
    laeuft = false; skip = false;
    await se.send({ t: 'FinishScene', scene: id });
    app.snap();
  }
  function doSkip(): void { if (!laeuft) return; skip = true; for (const f of warten.splice(0)) f(); }

  /* --------------------------- M01 · Ankunft --------------------------- */
  const s01 = () => szene('s01_bahn', async () => {
    const tram = app.block.tram; const pl = app.player!;
    app.gefuehrt.add('du'); pl.setVisible(false);
    const cam = app.stage.camera; const fenster = { x: 2.5, y: 4.4, z: 0 };   // Blick wandert zum Schild von Eck 24 (höher verdeckt das Wagendach)
    let t = 0; const blick = { x: 0, y: 0, z: 0 };
    // 0–17 s: Sitzplatz in der Bahn, Regen an der Scheibe; ab 8 s wandert der Blick zum erleuchteten Dachfenster
    kam = dt => {
      t += dt; const sc = tram.seatCam; const k = Math.min(1, Math.max(0, (t - 7.5) / 4)); const w = k * k * (3 - 2 * k);
      blick.x = sc.look.x + (fenster.x - sc.look.x) * w; blick.y = sc.look.y + (fenster.y - sc.look.y) * w; blick.z = sc.look.z + (fenster.z - sc.look.z) * w;
      cam.position.set(sc.pos.x, sc.pos.y, sc.pos.z); cam.fov = 52 - 8 * w; cam.updateProjectionMatrix(); cam.lookAt(blick.x, blick.y, blick.z);
    };
    app.audio.play('bahn_kommt');
    const fahrt = tram.arrive(17);
    await wait(2.5); if (!skip) app.audio.play('hafenhorn');
    await wait(6); if (!skip) app.audio.motif('wilhelm');
    await alle('s01_bahn');
    if (!skip) app.audio.play('bahn_bremse');
    await bis(fahrt, 18);
    // 17–24 s: Bahn hält, du steigst mit dem Koffer aus
    tram.park(true); if (!skip) app.audio.play('tuer');
    kam = null;
    const tuer = { x: B.bahnHalt.x, y: 0, z: 6.3 }; const start = POINTS['p:start'];
    pl.setVisible(true); pl.setFirstPerson(false); pl.setBase('koffer'); app.props.carry('koffer', pl.hand('r')); pl.setPose(tuer, NORD);
    void app.rig.shot({ x: start.x + 3.4, y: 1.55, z: start.z - 1.9 }, { x: start.x, y: 1.25, z: start.z + 1.2 }, 46, 0.01);
    await laufe('du', [tuer, { x: start.x, y: 0, z: start.z + 0.9 }, start], 1.25, NORD);
    await bis(app.rig.shot({ x: start.x + 0.9, y: 1.7, z: start.z + 2.6 }, { x: 6, y: 5.2, z: -2 }, 50, 2.2), 3);
    await wait(1.4);
  }, () => {
    const tram = app.block.tram; tram.park(false);
    void tram.depart(7).then(() => tram.hide());
    const se = app.session!; se.setPlayerPose(POINTS['p:start'], NORD); app.rig.setYaw(NORD, 0.05);
    app.player?.setVisible(true);
  });

  /* ------------------------ M03 · Halbes Brötchen ------------------------ */
  const s03k = () => szene('s03_kalle', async () => {
    const pl = app.player!; const k = app.kalle; const steh = node('k:fenster');
    app.gefuehrt.add('du'); app.gefuehrt.add('kalle');
    // Die Figur tritt einen Schritt zurück: im schmalen Hochformat stünde sie sonst genau vor der Kamera.
    const seite = { x: 1.55, y: steh.y, z: -4.4 };
    pl.setVisible(true); pl.setFirstPerson(false); pl.setMotion(0, false, 0); pl.setPose(seite, WEST - 0.45);
    const sims = POINTS['n:kalle_sims'], aussen = POINTS['n:kalle_aussen'], fluegel = POINTS['n:kalle_fluegel'];
    k.setVisible(true); k.perch(aussen, OST);
    app.block.setWindowOpen(true, !skip);
    await bis(app.rig.shot({ x: 1.95, y: 10.5, z: -5.3 }, { x: 0.2, y: 10.08, z: -5.82 }, 44, 1.1), 2);
    await wait(0.5);
    if (!skip) app.audio.play('fluegel');
    await bis(k.flyTo(sims, OST, 0.9), 2);
    await bis(k.play('schauen'), 2);
    pl.lookAt({ x: sims.x, y: sims.y + 0.2, z: sims.z });
    await bis(k.play('picken'), 2);
    await bis(k.play('schnappen'), 2);
    k.carry(true); app.props.carry('broetchen', null);
    if (!skip) app.audio.play('moewe');
    await wait(0.4);
    if (!skip) app.audio.play('fluegel');
    await bis(k.flyTo(fluegel, OST * 0.9, 1.0), 2);
    await bis(app.rig.shot({ x: 1.85, y: 10.95, z: -5.35 }, { x: 0.05, y: 10.82, z: -3.98 }, 40, 1.0), 2);
    pl.lookAt({ x: fluegel.x, y: fluegel.y + 0.15, z: fluegel.z });
    await alle('s03_kalle');
    await bis(k.play('schauen'), 2);
  }, () => {
    const se = app.session!; se.setPlayerPose(node('k:fenster'), WEST); app.rig.setYaw(WEST, 0);
    app.block.setWindowOpen(true, false); app.kalle.carry(true); app.player?.lookAt(null);
    app.kalle.perch(POINTS['n:kalle_fluegel'], OST * 0.9);
  });

  const s03m = () => szene('s03_mo', async () => {
    const pl = app.player!; const mo = app.mo;
    app.gefuehrt.add('du'); app.gefuehrt.add('mo');
    const tuer = POINTS['n:mo_tuer'], kueche = POINTS['n:mo_wohnung']; const du = { x: 6.75, y: 9, z: -5.0 };
    pl.setVisible(true); pl.setFirstPerson(false); pl.setMotion(0, false, 0); pl.setPose(du, OST);
    mo.setVisible(true); mo.setBase('pizza'); app.props.carry('pizza', mo.hand('r')); mo.setPose(tuer, WEST); mo.setMotion(0, false, 0);
    mo.lookAt({ x: du.x, y: du.y + 1.6, z: du.z }); pl.lookAt({ x: tuer.x, y: tuer.y + 1.6, z: tuer.z });
    if (!skip) app.audio.play('tuer');
    await bis(app.rig.shot({ x: 6.05, y: 10.62, z: -4.2 }, { x: tuer.x, y: 10.45, z: tuer.z }, 38, 0.9), 2);
    await alle('s03_mo', 'tuer');
    // Mo kommt herein und stellt die Pizza ab
    void app.rig.shot({ x: 6.9, y: 10.75, z: -3.55 }, { x: 3.6, y: 10.0, z: -5.9 }, 46, 2.4);
    await laufe('mo', [tuer, { x: 7.3, y: 9, z: -5.0 }, { x: 4.6, y: 9, z: -5.2 }, kueche], 1.3, Math.PI * 0.62);
    pl.setPose(du, WEST); pl.lookAt({ x: kueche.x, y: kueche.y + 1.6, z: kueche.z });
    await bis(mo.play('greifen'), 2);
    app.props.carry('pizza', null); mo.setBase('stehen'); mo.lookAt({ x: du.x, y: du.y + 1.6, z: du.z });
    await alle('s03_mo', 'kueche');
    // Blick hinaus über den Hafen, Titel
    if (!skip) app.audio.motif('hafen');
    await bis(app.rig.shot({ x: 3.4, y: 10.55, z: -5.0 }, { x: -20, y: 9.2, z: -3.5 }, 52, 2.6), 3.5);
    if (!skip) await bis(app.ui.banner('KRAUTKIEZ', 'Das Vermächtnis der goldenen Anker', 3.6), 5);
  }, () => {
    const se = app.session!; se.setPlayerPose({ x: 6.75, y: 9, z: -5.0 }, WEST); app.rig.setYaw(WEST, 0);
    app.props.carry('pizza', null); app.mo.setBase('stehen'); app.player?.lookAt(null);
  });

  /* -------------------------- M06 · Übergabe -------------------------- */
  const s06 = () => szene('s06_benno', async () => {
    const pl = app.player!; const be = app.benno; const b = POINTS['n:benno']; const p = app.session!.state.player.pos;
    app.gefuehrt.add('du'); app.gefuehrt.add('benno');
    const yaw = Math.atan2(b.x - p.x, -(b.z - p.z));
    pl.setVisible(true); pl.setFirstPerson(false); pl.setMotion(0, false, 0); pl.setPose(p, yaw); pl.lookAt({ x: b.x, y: 1.62, z: b.z });
    be.setBase('stehen'); be.setPose(b, Math.atan2(p.x - b.x, -(p.z - b.z))); be.lookAt({ x: p.x, y: p.y + 1.6, z: p.z });
    // Nahaufnahme von der Seite: beide im Bild, Hände in der Mitte
    const mx = (p.x + b.x) / 2, mz = (p.z + b.z) / 2; const nx = -(b.z - p.z), nz = b.x - p.x; const nl = Math.hypot(nx, nz) || 1;
    void app.rig.shot({ x: mx + (nx / nl) * 1.9, y: 1.45, z: mz + (nz / nl) * 1.9 }, { x: mx, y: 1.18, z: mz }, 40, 0.7);
    app.props.carry('schachtel', pl.hand('r'));
    const g = pl.play('uebergeben'); await wait(0.7);
    const n = be.play('nehmen'); await wait(0.55);
    app.props.carry('schachtel', be.hand('r')); if (!skip) app.audio.play('papier');
    await bis(Promise.all([g, n]), 3);
    await alle('s06_benno');
    await bis(be.play('lachen'), 2);
  }, () => { app.props.carry('schachtel', null); app.player?.lookAt(null); app.benno.setBase('lehnen'); });

  /* ------------------- Etappe 2 Teil 1: Gespräche und Bahnfahrt ------------------- */
  /** Zwei stehen sich gegenüber, die Kamera schaut von der Seite (wie bei Bennos Übergabe). */
  const zwei = (id: SceneId, wer: 'mo' | 'benno' | 'mira' | 'else' | 'emre' | 'yara' | 'nico' | 'juna' | 'rika' | 'ede', ort: string, ruhe: 'stehen' | 'lehnen', danach?: () => Promise<void>) => () => szene(id, async () => {
    const pl = app.player!; const f = figur(wer)!; const b = POINTS[ort]!; const se = app.session!; const p = { ...se.state.player.pos };
    // nicht ineinander stehen: mindestens 1,3 m Abstand halten
    const dx = p.x - b.x, dz = p.z - b.z; const d = Math.hypot(dx, dz) || 1;
    if (d < 1.3) { const q = { x: b.x + (dx / d) * 1.3, y: p.y, z: b.z + (dz / d) * 1.3 }; const r = app.world.move(p, q.x - p.x, q.z - p.z, se.state); p.x = r.x; p.z = r.z; }
    const yaw = Math.atan2(b.x - p.x, -(b.z - p.z));
    se.setPlayerPose(p, yaw); app.snap();
    app.gefuehrt.add('du'); app.gefuehrt.add(wer);
    pl.setVisible(true); pl.setFirstPerson(false); pl.setMotion(0, false, 0); pl.setPose(p, yaw); pl.lookAt({ x: b.x, y: b.y + 1.6, z: b.z });
    f.setVisible(true); f.setBase('stehen'); f.setMotion(0, false, 0); f.setPose(b, Math.atan2(p.x - b.x, -(p.z - b.z))); f.lookAt({ x: p.x, y: p.y + 1.6, z: p.z });
    const mx = (p.x + b.x) / 2, mz = (p.z + b.z) / 2; const nx = -(b.z - p.z) / (Math.hypot(b.z - p.z, b.x - p.x) || 1), nz = (b.x - p.x) / (Math.hypot(b.z - p.z, b.x - p.x) || 1);
    const frei = (zu: Vec3): number => app.world.castCamera({ x: mx, y: p.y + 1.45, z: mz }, zu, 0.12, se.state);
    if (app.stage.camera.aspect < 1) {
      // Hochformat: Das Bild ist schmal – über deine Schulter auf das Gegenüber, statt beide von der Seite
      const vx = (b.x - p.x) / (Math.hypot(b.x - p.x, b.z - p.z) || 1), vz = (b.z - p.z) / (Math.hypot(b.x - p.x, b.z - p.z) || 1);
      let s = 1; let zu = { x: p.x - vx * 1.25 + nx * 0.5, y: p.y + 1.66, z: p.z - vz * 1.25 + nz * 0.5 };
      if (frei(zu) < 0.98) { s = -1; zu = { x: p.x - vx * 1.25 - nx * 0.5, y: p.y + 1.66, z: p.z - vz * 1.25 - nz * 0.5 }; }
      const k = Math.min(1, frei(zu)) * (frei(zu) < 0.98 ? 0.9 : 1);
      void app.rig.shot({ x: mx + (zu.x - mx) * k, y: zu.y, z: mz + (zu.z - mz) * k }, { x: b.x - s * nx * 0.12, y: b.y + 1.42, z: b.z - s * nz * 0.12 }, 46, 0.7);
    } else {
      let s = 1; if (frei({ x: mx + nx * 2.3, y: p.y + 1.5, z: mz + nz * 2.3 }) < 0.98) s = -1;
      const zu = { x: mx + s * nx * 2.3, y: p.y + 1.5, z: mz + s * nz * 2.3 }; const k = Math.min(1, frei(zu)) * (frei(zu) < 0.98 ? 0.9 : 1);
      void app.rig.shot({ x: mx + (zu.x - mx) * k, y: zu.y, z: mz + (zu.z - mz) * k }, { x: mx, y: p.y + 1.25, z: mz }, 42, 0.7);
    }
    await wait(0.5);
    await alle(id);
    if (danach) await danach();
  }, () => { app.player?.lookAt(null); figur(wer)?.lookAt(null); figur(wer)?.setBase(ruhe); });

  const s07mira = zwei('s07_mira', 'mira', 'n:mira', 'lehnen');
  const s07mo = zwei('s07_mo', 'mo', 'n:mo_halt', 'stehen', async () => { if (!skip) app.audio.play('klingel'); await wait(0.5); });
  const s08else = zwei('s08_else', 'else', 'n:else', 'stehen', async () => { if (!skip) app.audio.play('papier'); await bis(app.els.play('uebergeben'), 2); });
  const s10benno = zwei('s10_benno', 'benno', 'n:benno', 'lehnen', async () => { if (!skip) app.audio.play('schluessel'); await bis(app.benno.play('lachen'), 2); });

  // Etappe 2 Teil 2
  const s11mo = zwei('s11_mo', 'benno', 'n:benno', 'lehnen', async () => { if (!skip) app.audio.play('papier'); await bis(app.benno.play('lachen'), 2); });
  const s12emre = zwei('s12_emre', 'emre', 'n:emre', 'stehen');
  const s13yara = zwei('s13_yara', 'yara', 'n:yara', 'stehen');
  const s14nico = zwei('s14_nico', 'nico', 'n:nico', 'stehen', async () => { if (!skip) app.audio.play('klingel'); await wait(0.4); });
  const s14ziel = zwei('s14_ziel', 'nico', 'n:nico_pier', 'stehen', async () => { await bis(app.nico.play('lachen'), 2); });
  const s15mo = zwei('s15_mo', 'mo', 'n:mo_stand', 'stehen');
  // Etappe 2 Teil 3
  const s17benno = zwei('s17_benno', 'benno', 'n:benno_fenster', 'stehen', async () => { if (!skip) app.audio.play('papier'); await wait(0.4); });
  const s18juna = zwei('s18_juna', 'juna', 'n:juna', 'stehen');
  const s19rika = zwei('s19_rika', 'rika', 'n:rika', 'stehen');
  const s21benno = zwei('s21_benno', 'benno', 'n:benno', 'lehnen');
  const s21wahl = zwei('s21_wahl', 'benno', 'n:benno', 'lehnen', async () => { if (!skip) app.audio.play('papier'); await wait(0.4); });
  const s22ede = zwei('s22_ede', 'ede', 'n:ede', 'stehen');

  /** Bahnfahrt: Die Simulation hat dich schon an die andere Haltestelle gesetzt; hier fährt die Bahn dort ein. */
  const fahrt = () => szene('s_fahrt', async () => {
    const tram = app.block.tram; const pl = app.player!; const se = app.session!; const ziel = { ...se.state.player.pos };
    const ost = HALT_OST[haltBei(ziel.x)];
    app.snap(); app.gefuehrt.add('du'); pl.setVisible(false);
    tram.hide(); tram.setOst(ost);
    const cam = app.stage.camera;
    kam = () => { const sc = tram.seatCam; cam.position.set(sc.pos.x, sc.pos.y, sc.pos.z); cam.fov = 54; cam.updateProjectionMatrix(); cam.lookAt(sc.look.x, sc.look.y, sc.look.z); };
    app.audio.play('bahn_kommt');
    const an = tram.arrive(6.5);
    await wait(4.6); if (!skip) app.audio.play('bahn_bremse');
    await bis(an, 8);
    tram.park(true); if (!skip) app.audio.play('tuer');
    kam = null;
    const tuer = { x: B.bahnHalt.x + ost, y: 0, z: 6.3 };
    pl.setVisible(true); pl.setFirstPerson(false); pl.setPose(tuer, NORD);
    void app.rig.shot({ x: ziel.x + 3.6, y: 1.6, z: ziel.z - 2.2 }, { x: ziel.x, y: 1.25, z: ziel.z + 1.0 }, 48, 0.01);
    await laufe('du', [tuer, { x: ziel.x, y: 0, z: ziel.z }], 1.3, NORD);
    await wait(0.5);
  }, () => {
    const tram = app.block.tram; tram.park(false);
    void tram.depart(7).then(() => tram.hide());
    const se = app.session!; se.setPlayerPose(se.state.player.pos, NORD); app.rig.setYaw(NORD, 0.05);
    app.player?.setVisible(true);
  });

  const SZENEN: Record<SceneId, () => Promise<void>> = {
    s01_bahn: s01, s03_kalle: s03k, s03_mo: s03m, s06_benno: s06,
    s07_mira: s07mira, s07_mo: s07mo, s08_else: s08else, s10_benno: s10benno, s_fahrt: fahrt,
    s11_mo: s11mo, s12_emre: s12emre, s13_yara: s13yara, s14_nico: s14nico, s14_ziel: s14ziel, s15_mo: s15mo,
    s17_benno: s17benno, s18_juna: s18juna, s19_rika: s19rika, s21_benno: s21benno, s21_wahl: s21wahl, s22_ede: s22ede,
  };
  /** Abschluss-Banner, die erst nach der gerade beginnenden Filmszene kommen (erst das Gespräch, dann der Titel). */
  const spaeter: Array<() => Promise<void>> = [];
  const spiele = (id: SceneId) => { kette = kette.then(async () => { while (app.ui.modal) await new Promise(r => setTimeout(r, 120)); await SZENEN[id](); for (const f of spaeter.splice(0)) await f(); }); };

  /* ------------------- Zeilen und Titel außerhalb von Szenen ------------------- */
  function zeile(e: Extract<GameEvent, { t: 'line' }>): void {
    kette = kette.then(async () => {
      const s = app.session?.state; if (!s) return; const f = figur(e.sprecher);
      f?.setTalking(true);
      try { await app.ui.say({ sprecher: e.sprecher, name: sprecherName(e.sprecher, s), text: e.text }); } finally { f?.setTalking(false); }
    });
  }

  return {
    get laeuft() { return laeuft; },
    get darfLaufen() { return false; },
    on(e) {
      if (e.t === 'scene') spiele(e.scene);
      else if (e.t === 'line') zeile(e);
      else if (e.t === 'missionDone' && e.mission !== 'M03') {
        const m = e.mission; const zeig = async (): Promise<void> => {
          while (app.ui.modal || laeuft) await new Promise(r => setTimeout(r, 150));
          await app.ui.banner(missionsTitel(m), 'Mission abgeschlossen', 2.4);
          // nach der letzten Mission dieses Teils: sagen, dass hier vorerst Schluss ist
          const b = m === 'M10' ? BANNER.etappeEnde : m === 'M15' ? BANNER.rang3 : m === 'M16' ? BANNER.teil2Ende : m === 'M21' ? BANNER.haus : m === 'M22' ? BANNER.rang4 : null;
          if (b) { await new Promise(r => setTimeout(r, 500)); await app.ui.banner(b.titel, b.unterzeile, 3.6); }
        };
        // Gehört zur selben Eingabe eine Filmszene, läuft sie zuerst
        if (typeof app.session?.state.flags['szene'] === 'string' && app.session.state.flags['szene']) spaeter.push(zeig); else kette = kette.then(zeig);
      } else if (e.t === 'step' && e.step === 'm03.tuer') {
        // Es klopft: kurzer Blick zur Tür
        app.audio.play('klingel'); const d = POINTS['p:dachtuer'];
        app.rig.focus({ kind: 'szene', look: { x: d.x, y: d.y + 0.5, z: d.z } }, 0.7);
        setTimeout(() => { if (!laeuft) app.rig.focus(null, 0.6); }, 1900);
      }
    },
    resume() { const s: GameState | undefined = app.session?.state; if (!s) return; const o = offeneSzene(s); if (o) spiele(o); },
    skip: doSkip,
    fertig: () => kette,
    kamera(dt, time) { if (kam) { kam(dt, time); return true; } return false; },
    titelbild(_dt, time) {
      // ruhige Fahrt vor Eck 24 im Abendregen
      const c = app.stage.camera; const w = Math.sin(time * 0.07);
      c.position.set(3.5 + w * 4.5, 2.3 + Math.sin(time * 0.045) * 0.25, 12.4); c.fov = 54; c.updateProjectionMatrix(); c.lookAt(5 + w * 1.2, 5.0, -2);
    },
  };
}
void SUED;
