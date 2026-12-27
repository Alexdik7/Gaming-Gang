/**
 * Start und Hauptschleife: steckt alle Bauteile zusammen.
 * Eingabe → Befehl → Sitzung (prüft, speichert) → Ereignisse → Bild, Ton, Oberfläche.
 */
import * as THREE from 'three';
import type { CameraChoice, CommandBody, GameEvent, GameState, MoveInput, Target, Vec3 } from '../domain/types';
import { STEP } from '../domain/types';
import type {
  BlockApi, CameraRigApi, FigureApi, FiguresApi, FrameCtx, InputApi, KalleApi, Marker, PropsApi, SessionApi, StageApi,
  UiApi, AudioApi, World, SoundId,
} from './contracts';
import { SIM } from '../domain/sim';
import { doorOpen } from '../domain/tueren';
import { createWorld } from '../world/world';
import { POINTS, ZONES, SURFACES, NPC_YAW, viertelNr } from '../world/layout';
import { createIdbStore } from '../storage/idb';
import { createBoot } from '../session/session';
import { bindLifecycle } from '../session/lebenszyklus';
import { grafikWahl } from '../ui/screens/einstellungen';
import { createStage } from '../render/stage';
import { createBlock } from '../render/block/index';
import { buildRad } from '../render/block/rad';
import { RAD_SITZ } from '../render/figures/anim';
import { radModus, radOrt, zahl, FLAG, WETTE } from '../domain/regeln';
import { HINWEIS } from '../content/texte';
import { createFigures } from '../render/figures/index';
import { createProps } from '../render/props/index';
import { createCameraRig } from '../camera/rig';
import { createInput } from '../input/index';
import { createUi } from '../ui/index';
import { createAudio } from '../audio/index';
import { createUpdater } from './update';
import { createRegie, type Regie } from './regie';
import { createHost } from './host';
import { installDev } from './dev';
import { showBoot, showFatal } from './boot';

export const APP_VERSION = '0.4.0';

/** Alles, was die Regie und die Hilfsdateien der App brauchen. */
export interface App {
  stage: StageApi; block: BlockApi; figures: FiguresApi; props: PropsApi; rig: CameraRigApi; input: InputApi; ui: UiApi;
  audio: AudioApi; world: World;
  session: SessionApi | null;
  player: FigureApi | null; mo: FigureApi; benno: FigureApi; mira: FigureApi; els: FigureApi; emre: FigureApi; yara: FigureApi; nico: FigureApi; levin: FigureApi; juna: FigureApi; rika: FigureApi; ede: FigureApi; kalle: KalleApi;
  /** Figuren, die gerade von einer Szene geführt werden (die Schleife lässt sie in Ruhe) */
  gefuehrt: Set<string>;
  /** Blick der Spielfigur (yaw) im Bild; die Schleife setzt ihn, Szenen dürfen ihn übersteuern */
  regie: Regie;
  /** Titelbild läuft (noch kein Spiel) */
  titel: boolean;
  setPlayerLook(look: GameState['player']['look']): void;
  send(body: CommandBody): Promise<import('../domain/types').CmdResult>;
  /** Figur läuft selbst zu einem Punkt (Antippen); fertig = angekommen oder abgebrochen */
  walkTo(p: Vec3, stopDist?: number): Promise<boolean>;
  stopWalk(): void;
  /** Bild sofort an den Zustand angleichen (nach Laden, Teleport, Szenenende) */
  snap(): void;
  /** stellt die geführte Spielfigur fest an einen Ort (null = wieder frei) */
  stelle(p: Vec3 | null, yaw?: number): void;
}

const canvas = document.getElementById('gl') as HTMLCanvasElement;
const uiRoot = document.getElementById('ui') as HTMLElement;

async function start(): Promise<void> {
  const boot = showBoot(uiRoot);
  const stage = createStage(canvas);
  const world = createWorld();
  const audio = createAudio();
  const updater = createUpdater();
  const block = createBlock();
  const props = createProps();
  const figures = createFigures();
  stage.scene.add(block.root, props.root);
  boot.text('Figuren werden geladen …');
  await figures.preload();
  const mo = figures.createNpc('mo'); const benno = figures.createNpc('benno'); const kalle = figures.createKalle();
  const mira = figures.createNpc('mira'); const els = figures.createNpc('else'); const rad = buildRad();
  // Etappe 2 Teil 2: vier neue Leute und Nicos Rad für die Wette
  const emre = figures.createNpc('emre'); const yara = figures.createNpc('yara'); const nico = figures.createNpc('nico'); const levin = figures.createNpc('levin'); const rad2 = buildRad();
  const juna = figures.createNpc('juna'); const rika = figures.createNpc('rika'); const ede = figures.createNpc('ede');
  stage.scene.add(mo.root, benno.root, kalle.root, mira.root, els.root, rad.root, emre.root, yara.root, nico.root, levin.root, rad2.root, juna.root, rika.root, ede.root);
  mo.setVisible(false); mira.setVisible(false); els.setVisible(false); rad2.root.visible = false;
  for (const f of [emre, yara, nico, levin, juna, rika, ede]) f.setVisible(false);
  const rig = createCameraRig(stage.camera, world);
  const input = createInput(canvas, uiRoot);
  const ui = createUi();
  const store = createIdbStore();
  const sessionBoot = createBoot({ sim: SIM, world, store });

  const app: App = {
    stage, block, figures, props, rig, input, ui, audio, world, session: null, player: null, mo, benno, mira, els, emre, yara, nico, levin, juna, rika, ede, kalle,
    gefuehrt: new Set(), regie: null as unknown as Regie, titel: true,
    setPlayerLook, send, walkTo, stopWalk, snap,
    stelle(p: Vec3 | null, yaw = 0) { figurOrt = p ? { ...p } : null; figurYaw = yaw; if (p && app.player) app.player.setPose(p, yaw); },
  };
  app.regie = createRegie(app);
  const host = createHost(app, { sessionBoot, updater, startGame, version: APP_VERSION });
  ui.mount(uiRoot, host);
  stage.setQuality(grafikWahl());
  ui.hud.setVisible(false);
  boot.done();
  void updater.register().catch(() => { /* ohne Service Worker läuft das Spiel trotzdem */ });

  /* ---------------------------- Spielfigur ---------------------------- */

  let lookKey = ''; let figurOrt: Vec3 | null = null; let figurYaw = 0;
  function setPlayerLook(look: GameState['player']['look']): void {
    const key = look ? look.template : 'ankunft';
    if (!app.player || key !== lookKey) {
      const alt = app.player;
      if (alt) { stage.scene.remove(alt.root); alt.dispose(); }
      const neu = figures.createPlayer(look); app.player = neu;
      stage.scene.add(neu.root);
      // geführte Figur (Spiegel, Szene) behält ihren Platz, auch wenn der Körper gewechselt wird
      if (figurOrt) { neu.setPose(figurOrt, figurYaw); neu.setMotion(0, false, 0); neu.setBase('stehen'); }
      lookKey = key; trage = '';
    } else app.player!.setLook(look);
  }

  /* ------------------------------ Befehle ------------------------------ */

  async function send(body: CommandBody) {
    const s = app.session; if (!s) return { ok: false, events: [] as GameEvent[] };
    const r = await s.send(body);
    if (!r.ok && r.hint) { ui.hud.toast(r.hint, 'warn'); }
    return r;
  }

  function onEvent(e: GameEvent): void {
    const s = app.session!.state;
    ui.on(e); block.on(e); props.on(e); props.sync(s);
    const ton = TON[e.t]; if (ton) audio.play(ton);
    switch (e.t) {
      case 'camera': rig.setChoice(e.choice, true); ui.hud.setCamera(e.choice); break;
      case 'character': setPlayerLook(s.player.look); break;
      case 'window': block.setWindowOpen(true, true); break;
      case 'money': audio.play(e.delta < 0 ? 'kasse' : 'geld'); break;
      case 'door': audio.play(e.open ? 'schluessel' : 'tuer'); break;
      case 'bike': audio.play(e.mode === 'faehrt' ? 'klingel' : 'tipp'); break;
      case 'panel': audio.play('tuer'); break;
      case 'finish': audio.play('bestaetigt'); break;
      case 'rank': ui.hud.toast(HINWEIS.rang(e.titel), 'gut'); break;
      default: break;
    }
    app.regie.on(e);
    ui.refresh(s);
  }

  /* --------------------------- Spiel beginnen --------------------------- */

  let unbind: (() => void) | null = null;
  async function startGame(mode: 'neu' | 'weiter'): Promise<void> {
    audio.unlock();
    const session = mode === 'neu' ? await sessionBoot.newGame() : await sessionBoot.continueGame();
    if (unbind) unbind();
    app.session = session; app.titel = false;
    const off = session.on(onEvent);
    const los = bindLifecycle(session, {
      onHide: () => { audio.suspend(true); input.releaseAll(); stopWalk(); },
      onShow: () => { audio.suspend(false); void updater.check().catch(() => {}); for (const ms of [100, 350, 800]) setTimeout(() => stage.resize(), ms); },
    });
    unbind = () => { off(); los(); };
    void store.persistRequest().catch(() => false);
    const s = session.state;
    setPlayerLook(s.player.look);
    block.sync(s); props.sync(s);
    block.setWindowOpen(!!s.flags.fensterOffen, false);
    rig.setChoice(s.camera, false); ui.hud.setCamera(s.camera);
    rig.focus(null, 0); rig.setYaw(s.player.yaw);
    for (const k of ['musik', 'stimmen', 'umgebung'] as const) audio.setVolume(k, s.settings[k]);
    snap();
    ui.refresh(s);
    ui.hud.setVisible(true);
    input.setEnabled(true);
    app.regie.resume();
  }

  /* --------------------------- Selbst laufen --------------------------- */

  let auto: { path: Vec3[]; i: number; stop: number; done: (ok: boolean) => void; still: number; last: Vec3 } | null = null;
  function stopWalk(): void { if (auto) { const a = auto; auto = null; a.done(false); } }
  function walkTo(p: Vec3, stopDist = 0.25): Promise<boolean> {
    stopWalk();
    const s = app.session; if (!s) return Promise.resolve(false);
    const path = world.route(s.state.player.pos, p, s.state);
    if (!path || !path.length) return Promise.resolve(false);
    return new Promise(res => { auto = { path, i: 0, stop: stopDist, done: res, still: 0, last: { ...s.state.player.pos } }; });
  }
  const mv: MoveInput = { x: 0, z: 0, sprint: false };
  /** Eingabe für den nächsten Logikschritt: Stick hat Vorrang und bricht das Selbstlaufen ab. */
  function nextMove(pos: Vec3): { move: MoveInput | null; yaw: number } {
    const m = input.move;
    if (m.x !== 0 || m.z !== 0) { if (auto) stopWalk(); return { move: m, yaw: rig.moveYaw }; }
    if (!auto) return { move: null, yaw: rig.moveYaw };
    const a = auto; const ziel = a.path[a.path.length - 1];
    if (Math.hypot(ziel.x - pos.x, ziel.z - pos.z) <= a.stop && Math.abs(ziel.y - pos.y) < 1.2) { auto = null; a.done(true); return { move: null, yaw: rig.moveYaw }; }
    let w = a.path[a.i];
    while (a.i < a.path.length - 1 && Math.hypot(w.x - pos.x, w.z - pos.z) < 0.3 && Math.abs(w.y - pos.y) < 1.2) w = a.path[++a.i];
    const dx = w.x - pos.x, dz = w.z - pos.z; const d = Math.hypot(dx, dz) || 1;
    // festgefahren? (jemand steht im Weg, Tür zu) → nach 1,5 s aufgeben statt gegen die Wand zu laufen
    if (Math.hypot(pos.x - a.last.x, pos.z - a.last.z) < 0.004) a.still += STEP; else { a.still = 0; }
    a.last.x = pos.x; a.last.z = pos.z;
    if (a.still > 1.5) { auto = null; a.done(false); return { move: null, yaw: rig.moveYaw }; }
    const k = Math.min(1, d / 0.35);
    // Weltrichtung → Eingabe bei moveYaw 0 (vorwärts = Norden = −Z)
    mv.x = (dx / d) * k; mv.z = (-dz / d) * k; mv.sprint = false;
    return { move: mv, yaw: 0 };
  }

  /* ------------------------- Ziele und Antippen ------------------------- */

  let ziele: Target[] = []; let nah: Target | null = null; let zielT = 0;
  const v3 = new THREE.Vector3(); const markers: Marker[] = [];
  const dist3 = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.z - b.z, (a.y + 1.0 - b.y) * 0.5);
  function inReach(t: Target, s: GameState): boolean {
    const p = s.player.pos;
    if (Math.hypot(t.pos.x - p.x, t.pos.z - p.z) > t.range || Math.abs(t.pos.y - p.y) > 2.4) return false;
    return !t.sicht || world.lineOfSight({ x: p.x, y: p.y + 1.5, z: p.z }, { x: t.pos.x, y: Math.max(t.pos.y, p.y + 1.2), z: t.pos.z });
  }
  function updateTargets(s: GameState): void {
    ziele = SIM.targets(s, world);
    let best: Target | null = null; let bd = 1e9;
    for (const t of ziele) { if (!inReach(t, s)) continue; const d = dist3(s.player.pos, t.pos) - (t.ziel ? 0.6 : 0); if (d < bd) { bd = d; best = t; } }
    nah = best;
    ui.hud.setAction(best ? { label: best.label, icon: best.icon } : null);
    const w = SIM.waypoint(s, world);
    ui.hud.setWaypoint(w ? { text: w.text, dist: world.routeLength(s.player.pos, w.pos, s) } : null);
  }
  function updateMarkers(s: GameState): void {
    const W = canvas.clientWidth, H = canvas.clientHeight; let n = 0;
    for (const t of ziele) {
      v3.set(t.pos.x, t.pos.y + (t.kind === 'person' ? 1.95 : 0.25), t.pos.z).project(stage.camera);
      const m = markers[n] || (markers[n] = { id: '', x: 0, y: 0, dist: 0, ziel: false, sichtbar: true, label: '', hinten: false });
      m.id = t.id; m.hinten = v3.z > 1; m.x = (v3.x * 0.5 + 0.5) * W; m.y = (-v3.y * 0.5 + 0.5) * H;
      m.dist = Math.hypot(t.pos.x - s.player.pos.x, t.pos.z - s.player.pos.z, t.pos.y - s.player.pos.y - 1);
      m.ziel = t.ziel; m.label = t.label; m.sichtbar = t.ziel || m.dist < 9; n++;
    }
    markers.length = n;
    ui.hud.setMarkers(markers);
  }
  /* Arbeitsbildschirme (Spiegel, Fensterbank, Tisch …) haben unten ein Bedienfeld: Das Bild wird so verschoben und
     aufgezogen, dass die Blickmitte in der freien Fläche darüber liegt – der Blickwinkel gilt dann für diese Fläche. */
  let rigFov = 50, meinFov = -1, fremd = false, feldT = 0; const feld = { cx: 0.5, cy: 0.5, k: 1, an: 0 };
  let kamNah = false;
  function blickfeld(cam: THREE.PerspectiveCamera, dt: number): void {
    feldT -= dt;
    if (feldT <= 0) {
      feldT = 0.2; const W = uiRoot.clientWidth || 1, H = uiRoot.clientHeight || 1;
      const u = ui.modal ? uiRoot.querySelector('.fokus > .unten, .gs-eblatt') as HTMLElement | null : null; const r = u?.getBoundingClientRect();
      if (r && r.height > 40) {
        if (r.width < W * 0.7) { const links = r.left > W - r.right; feld.cx = links ? r.left / 2 / W : (r.right + W) / 2 / W; feld.cy = 0.5; feld.k = 1; }
        else { const frei = Math.max(H * 0.25, r.top + 56); feld.cx = 0.5; feld.cy = (frei / 2 + 12) / H; feld.k = H / frei; }
        feld.an = 1;
      } else feld.an = 0;
    }
    const a = feld.an; const W = cam.aspect, H = 1;
    if (!a) { if (cam.view) cam.clearViewOffset(); if (meinFov !== rigFov) { meinFov = rigFov; cam.fov = rigFov; cam.updateProjectionMatrix(); } return; }
    const f = 2 * Math.atan(Math.tan(rigFov * Math.PI / 360) * feld.k) * 180 / Math.PI;
    meinFov = Math.min(100, f); cam.fov = meinFov;
    cam.setViewOffset(W, H, (0.5 - feld.cx) * W, (0.5 - feld.cy) * H, W, H);
  }
  let blickZiel = 0, blickT = 0;
  function blickZu(p: Vec3, s: GameState): void { blickZiel = Math.atan2(p.x - s.player.pos.x, -(p.z - s.player.pos.z)); blickT = 0.9; }
  let beschaeftigt = false;
  async function trigger(t: Target): Promise<void> {
    if (beschaeftigt || ui.modal || app.regie.laeuft) return;
    beschaeftigt = true; stopWalk();
    try {
      const a = t.action;
      if (a.do === 'cmd') { audio.play('tipp'); await send(a.cmd); }
      else if (a.do === 'ui') { audio.play('tipp'); await ui.open(a.screen, a.arg); }
      else ui.hud.toast(a.text, 'info');
    } finally { beschaeftigt = false; }
  }
  function doAction(): void { if (nah) void trigger(nah); }
  ui.hud.onAction(doAction); input.on('action', doAction);
  // Rad: Aufsteigen/Absteigen und Abstellen als eigene Tasten über der Aktionstaste
  ui.hud.onExtra(id => {
    if (beschaeftigt || ui.modal || app.regie.laeuft) return;
    if (id === 'auf' || id === 'ab' || id === 'abstellen') { stopWalk(); void send({ t: 'Bike', tun: id }); }
  });
  const RAD_TASTEN = {
    schiebt: [{ id: 'abstellen', label: 'Abstellen', icon: 'hand' as const }, { id: 'auf', label: 'Aufsteigen', icon: 'rad' as const }],
    faehrt: [{ id: 'ab', label: 'Absteigen', icon: 'rad' as const }],
    leer: [] as Array<{ id: string; label: string; icon: 'rad' | 'hand' }>,
  };

  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  function groundHit(x: number, y: number, s: GameState): Vec3 | null {
    ndc.set((x / canvas.clientWidth) * 2 - 1, -(y / canvas.clientHeight) * 2 + 1); ray.setFromCamera(ndc, stage.camera);
    const o = ray.ray.origin, d = ray.ray.direction; let best: Vec3 | null = null; let bt = 60;
    for (const f of SURFACES) {
      const fy = f.ramp ? (f.ramp.yA + f.ramp.yB) / 2 : f.y; if (Math.abs(d.y) < 1e-4) continue;
      const t = (fy - o.y) / d.y; if (t <= 0.2 || t >= bt) continue;
      const hx = o.x + d.x * t, hz = o.z + d.z * t; if (hx < f.x0 || hx > f.x1 || hz < f.z0 || hz > f.z1) continue;
      const gy = world.groundAt(hx, hz, fy); if (gy === null) continue;
      if (world.castCamera({ x: o.x, y: o.y, z: o.z }, { x: hx, y: gy + 0.15, z: hz }, 0.02, s) < 0.985) continue;
      bt = t; best = { x: hx, y: gy, z: hz };
    }
    return best;
  }
  input.on('tap', t => {
    const s = app.session?.state; if (!s || ui.modal || app.regie.laeuft) return;
    // 1. Ziel-Markierung getroffen? → hinlaufen und auslösen
    let hit: Target | null = null; let hd = 46;
    for (let i = 0; i < markers.length; i++) { const m = markers[i]; if (m.hinten) continue; const d = Math.hypot(m.x - t.x, m.y - t.y); if (d < hd) { hd = d; hit = ziele[i]; } }
    if (hit) {
      const z = hit;
      if (inReach(z, s)) { void trigger(z); return; }
      const gy = world.groundAt(z.pos.x, z.pos.z, z.pos.y) ?? s.player.pos.y;
      void walkTo({ x: z.pos.x, y: gy, z: z.pos.z }, Math.max(0.5, z.range * 0.8)).then(() => { const st = app.session?.state; if (st) blickZu(z.pos, st); if (st && inReach(z, st) && SIM.targets(st, world).some(q => q.id === z.id)) void trigger(z); });
      return;
    }
    // 2. Boden angetippt → hinlaufen
    const g = groundHit(t.x, t.y, s); if (g) void walkTo(g);
  });
  input.on('camera', toggleCam); ui.hud.onCamera(toggleCam);
  function toggleCam(): void { const s = app.session?.state; if (!s || app.regie.laeuft) return; const c: CameraChoice = s.camera === 'ich' ? 'schulter' : 'ich'; void send({ t: 'SetCamera', choice: c }); }
  const phone = () => { const s = app.session?.state; if (!s || app.regie.laeuft || !s.phone.freigeschaltet) return; stopWalk(); ui.openPhone(); };
  input.on('phone', phone); ui.hud.onPhone(phone);
  input.on('back', () => { if (app.regie.laeuft) return; if (!ui.back() && app.session) { stopWalk(); void ui.open('pause'); } });

  /* ------------------------------ Schleife ------------------------------ */

  const prev = { x: 0, y: 0, z: 0, yaw: 0 }; const cur = { x: 0, y: 0, z: 0 }; const eye = { x: 0, y: 0, z: 0 };
  const camPos = { x: 0, y: 0, z: 0 };
  let acc = 0, last = performance.now(), time = 0, speed = 0, slope = 0, schritt = 0, sek = 0, trage = '';
  let camZone = 'strasse', camInnen = false;
  const frame: FrameCtx = {
    state: null as unknown as GameState, time: 0, playerPos: cur, cameraPos: camPos, zone: 'strasse', innen: false,
    doorOpen: id => (app.session ? doorOpen(app.session.state, id) : id !== 'tuer:dach'), quality: 2, glow: 0, wet: 0, minute: 1040, weather: 'regen',
  };
  const TITEL = SIM.newGame(1, 'titel');
  function snap(): void {
    const s = app.session?.state; if (!s) return; const p = s.player.pos;
    prev.x = cur.x = p.x; prev.y = cur.y = p.y; prev.z = cur.z = p.z; prev.yaw = s.player.yaw; acc = 0; speed = 0;
    app.player?.setPose(p, s.player.yaw); props.sync(s); updateTargets(s);
  }
  const lerpAngle = (a: number, b: number, t: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };

  function tick(now: number): void {
    requestAnimationFrame(tick);
    let dt = (now - last) / 1000; last = now; if (dt > 0.1) dt = 0.1; if (dt < 0) dt = 0;
    time += dt;
    const session = app.session; const s = session ? session.state : TITEL;
    const frei = !!session && !ui.modal && !app.regie.laeuft;
    if (session) {
      session.pause('ui', ui.modal);
      input.setEnabled(frei);
      if (frei) {
        const l = input.takeLook(); if (l.dx || l.dy) { rig.addLook(l.dx, l.dy); blickT = 0; }
        // beim Selbstlaufen dreht sich der Blick mit der Laufrichtung; am Ziel zum angetippten Gegenstand
        const zy = auto ? session.state.player.yaw : blickT > 0 ? blickZiel : null;
        if (zy !== null && !(l.dx || l.dy)) {
          let d = zy - rig.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const grad = d * 57.2958; const max = 200 * dt;
          if (Math.abs(grad) > 0.4) rig.addLook(Math.max(-max, Math.min(max, grad * Math.min(1, dt * 5))), 0);
          if (!auto) blickT -= dt;
        }
        const z = input.takeZoom(); if (z) rig.addZoom(z);
      } else { input.takeLook(); input.takeZoom(); if (auto && (ui.modal)) stopWalk(); }
      acc += dt; let n = 0;
      while (acc >= STEP && n < 4) {
        acc -= STEP; n++;
        const p = session.state.player.pos; prev.x = p.x; prev.y = p.y; prev.z = p.z; prev.yaw = session.state.player.yaw;
        const mvn = frei || app.regie.darfLaufen ? nextMove(p) : { move: null, yaw: rig.moveYaw };
        session.step(STEP, mvn.move, mvn.yaw);
        const q = session.state.player.pos; const d = Math.hypot(q.x - prev.x, q.z - prev.z);
        speed += (d / STEP - speed) * 0.35; slope = q.y - prev.y > 0.004 ? 1 : q.y - prev.y < -0.004 ? -1 : 0;
        schritt += d; const weit = speed > 3 ? 1.25 : 0.72;
        if (schritt > weit) { schritt = 0; if (radModus(session.state) !== 'faehrt') audio.step(world.matAt(q), speed > 3); }
      }
      if (acc > STEP) acc = 0;
      const st = session.state; const a = acc / STEP; const p = st.player.pos;
      cur.x = prev.x + (p.x - prev.x) * a; cur.y = prev.y + (p.y - prev.y) * a; cur.z = prev.z + (p.z - prev.z) * a;
      const pl = app.player;
      if (pl && !app.gefuehrt.has('du')) {
        const rm = radModus(st); const faehrt = rm === 'faehrt';
        const yaw = rig.firstPerson && !rig.busy && rm === '' ? rig.moveYaw : lerpAngle(prev.yaw, st.player.yaw, a);
        if (faehrt) { sitz.x = cur.x; sitz.y = cur.y + RAD_SITZ; sitz.z = cur.z; pl.setPose(sitz, yaw); pl.setMotion(0, false, 0); }
        else { pl.setPose(cur, yaw); pl.setMotion(speed < 0.08 ? 0 : speed, speed > 3, slope); }
        const koffer = st.mission.current === 'M01' && st.mission.step !== 'm01.bahn' ? 'koffer' : faehrt ? 'rad' : rm === 'schiebt' ? 'schieben' : '';
        if (koffer !== trage) {
          const war = trage; trage = koffer; pl.setBase(koffer === '' ? 'stehen' : koffer);
          if (koffer === 'koffer' || war === 'koffer') { props.carry('koffer', koffer === 'koffer' ? pl.hand('r') : null); if (koffer !== 'koffer') props.sync(st); }
        }
        radYaw = yaw;
      }
      // Rad: steht am Platz, wird rechts geschoben oder gefahren (dann neigt es sich in die Kurve)
      {
        const rm = radModus(st); const hier = viertelNr(cur.x);
        if (rm === '' || st.flags[FLAG.szene] === 's_fahrt') rad.root.visible = false;
        else if (rm === 'steht') { const o = radOrt(st); rad.root.visible = viertelNr(o.x) === hier; rad.setze(o.x, o.y, o.z, zahl(st, FLAG.radYaw), 0.14); radNeig = 0; }
        else {
          rad.root.visible = true;
          const dreh = dt > 0 ? Math.atan2(Math.sin(radYaw - radVor), Math.cos(radYaw - radVor)) / dt : 0; radVor = radYaw;
          const soll = rm === 'faehrt' ? Math.max(-0.3, Math.min(0.3, -dreh * speed * 0.035)) : 0; radNeig += (soll - radNeig) * Math.min(1, dt * 6);
          const s2 = rm === 'schiebt' ? 0.48 : 0; const vor = rm === 'faehrt' ? 0.22 : 0;
          rad.setze(cur.x + Math.cos(radYaw) * s2 + Math.sin(radYaw) * vor, cur.y, cur.z + Math.sin(radYaw) * s2 - Math.cos(radYaw) * vor, radYaw, radNeig);
        }
        ui.hud.setExtra(frei ? (rm === 'schiebt' ? RAD_TASTEN.schiebt : rm === 'faehrt' ? RAD_TASTEN.faehrt : RAD_TASTEN.leer) : RAD_TASTEN.leer);
      }
      if (pl) {
        pl.eyePos(eye);
        if (app.regie.kamera(dt, time)) { fremd = true; if (stage.camera.view) { stage.camera.clearViewOffset(); } }
        else {
          const cam = stage.camera;
          if (fremd) { fremd = false; cam.fov = rigFov; cam.updateProjectionMatrix(); meinFov = rigFov; }
          rig.update(dt, { pos: cur, yaw: st.player.yaw, speed, sprint: speed > 3, innen: camInnen, eye: Math.max(1.2, eye.y - cur.y) }, st);
          if (cam.fov !== meinFov) rigFov = cam.fov;
          blickfeld(cam, dt);
        }
        if (!app.gefuehrt.has('du')) {
          // Rückt die Kamera dicht an den Kopf (Wand im Rücken, Wechsel der Ansicht, Rennen mit vorgebeugtem Kopf),
          // wird die Figur wie in der Ich-Ansicht nicht gezeichnet – sonst sieht man in sie hinein. Der Schatten bleibt.
          const c = stage.camera.position; const dK = Math.hypot(c.x - eye.x, c.y - eye.y, c.z - eye.z);
          kamNah = dK < (kamNah ? 0.92 : 0.8);
          pl.setFirstPerson(rig.firstPerson || rig.hideFigure || kamNah); pl.setVisible(true);
        }
      }
      // Nachbarn: stehen, wo die Welt sie hinstellt, und schauen her
      place(benno, 'benno', st, 'lehnen'); place(mo, 'mo', st, 'stehen'); place(mira, 'mira', st, 'lehnen'); place(els, 'else', st, 'stehen');
      place(emre, 'emre', st, 'stehen'); place(yara, 'yara', st, 'stehen'); place(levin, 'levin', st, 'stehen');
      place(juna, 'juna', st, 'stehen'); place(rika, 'rika', st, 'stehen'); place(ede, 'ede', st, 'stehen');
      // Nico: steht am Verleih oder am Tor – während der Wette sitzt er auf dem Rad und fährt den Radweg entlang
      if (st.mission.step === 'm14.wette' && !app.gefuehrt.has('nico')) {
        const np = world.npcPos('nico', st);
        if (np) {
          nicoX = Math.abs(np.x - nicoX) > 8 ? np.x : nicoX + (np.x - nicoX) * Math.min(1, dt * 9);
          const rollt = zahl(st, FLAG.wetteT) > 0 && np.x < POINTS['p:wette_ziel']!.x;
          sitz2.x = nicoX; sitz2.y = np.y + RAD_SITZ; sitz2.z = np.z;
          nico.setVisible(true); da.nico = true; nico.setBase('rad'); nico.setPose(sitz2, Math.PI / 2); nico.setMotion(0, false, 0); nico.lookAt(null);
          rad2.root.visible = true; rad2.setze(nicoX, np.y, np.z, Math.PI / 2, rollt ? 0 : 0.05);
        }
      } else {
        place(nico, 'nico', st, 'stehen');
        // sein Rad lehnt neben ihm am Tor, sobald die Wette vorbei ist
        const amTor = da.nico && st.mission.done.includes('M14') && cur.x > 1270; rad2.root.visible = amTor;
        if (amTor) { const t = POINTS['n:nico_pier']!; rad2.setze(t.x + 1.3, 0, t.z - 0.9, Math.PI * 0.4, 0.14); }
      }
      if (!app.gefuehrt.has('kalle')) { const kp = world.npcPos('kalle', st); kalle.setVisible(!!kp); if (kp && (kp.x !== kalleP.x || kp.y !== kalleP.y || kp.z !== kalleP.z)) { kalleP.x = kp.x; kalleP.y = kp.y; kalleP.z = kp.z; kalle.perch(kp, kp.x < 0.2 && kp.y < 10.2 ? Math.PI / 2 : Math.PI * 0.6); } }
      zielT -= dt; if (zielT <= 0) { zielT = 0.12; updateTargets(st); }
      updateMarkers(st);
      sek += dt; if (sek >= 1) {
        sek = 0; ui.refresh(st);
        audio.ambience({ weather: st.weather, innen: camInnen, zone: camZone, nacht: st.clock.minute > 1260 || st.clock.minute < 330 });
        if (st.settings.testmodus) { const i = stage.info(); ui.hud.perf(`${i.fps.toFixed(0)} B/s · ${i.frameMs.toFixed(1)} ms (95 %: ${i.p95Ms.toFixed(1)}) · ${Math.round(i.tris / 1000)}k Dreiecke · ${i.calls} Aufrufe · ${i.pixelRatio.toFixed(2)}×`); } else ui.hud.perf(null);
      }
    } else {
      app.regie.titelbild(dt, time);
    }
    const c = stage.camera.position; camPos.x = c.x; camPos.y = c.y; camPos.z = c.z;
    camZone = world.zoneAt(camPos); camInnen = false; for (const z of ZONES) if (z.id === camZone) { camInnen = z.innen; break; }
    stage.setAmbience(s.clock.minute, s.weather, camInnen, dt);
    frame.state = s; frame.time = time; frame.zone = camZone; frame.innen = camInnen; frame.quality = stage.info().quality;
    frame.glow = stage.glow; frame.wet = stage.wet; frame.minute = s.clock.minute; frame.weather = s.weather;
    stage.setFocus(session ? cur : POINTS['p:start']);
    block.update(dt, frame); props.update(dt, frame); stage.update(dt, frame);
    app.player?.update(dt); if (da.benno) benno.update(dt); if (da.mo) mo.update(dt); if (da.mira) mira.update(dt); if (da.else) els.update(dt); kalle.update(dt);
    if (da.emre) emre.update(dt); if (da.yara) yara.update(dt); if (da.nico) nico.update(dt); if (da.levin) levin.update(dt);
    if (da.juna) juna.update(dt); if (da.rika) rika.update(dt); if (da.ede) ede.update(dt);
    stage.render(dt);
  }
  const kalleP = { x: NaN, y: 0, z: 0 }; const da = { mo: false, benno: false, mira: false, else: false, emre: false, yara: false, nico: false, levin: false, juna: false, rika: false, ede: false };
  const sitz2 = { x: 0, y: 0, z: 0 }; let nicoX = 0; const kopf = { x: 0, y: 0, z: 0 };
  const sitz = { x: 0, y: 0, z: 0 }; let radYaw = 0, radVor = 0, radNeig = 0;
  /** Blickrichtung eines Standplatzes: der Punkt aus dem Bauplan, an dem die Figur steht. */
  const yawAm = (p: Vec3): number => { for (const k in NPC_YAW) { const q = POINTS[k]; if (q && Math.abs(q.x - p.x) < 0.05 && Math.abs(q.z - p.z) < 0.05 && Math.abs(q.y - p.y) < 0.5) return NPC_YAW[k] ?? 0; } return 0; };
  function place(f: FigureApi, id: keyof typeof da, st: GameState, base: 'lehnen' | 'stehen'): void {
    if (app.gefuehrt.has(id)) { da[id] = true; return; }
    const p = world.npcPos(id, st); const hier = !!p && Math.abs(p.y - cur.y) < 6 && Math.hypot(p.x - cur.x, p.z - cur.z) < 40;
    da[id] = hier;
    f.setVisible(hier); if (!p || !hier) return;
    f.setPose(p, yawAm(p)); f.setBase(base); f.setMotion(0, false, 0);
    const d = Math.hypot(p.x - cur.x, p.z - cur.z);
    if (d < 5) { kopf.x = cur.x; kopf.y = cur.y + 1.6; kopf.z = cur.z; f.lookAt(kopf); } else f.lookAt(null);
  }

  window.addEventListener('resize', () => stage.resize());
  window.addEventListener('orientationchange', () => { for (const ms of [100, 350, 800, 1500]) setTimeout(() => stage.resize(), ms); });
  canvas.addEventListener('pointerdown', () => audio.unlock(), { passive: true });
  uiRoot.addEventListener('pointerdown', () => audio.unlock(), { passive: true, capture: true });

  installDev(app, { snap, version: APP_VERSION, start: startGame, step: (sek2, move, yaw) => { const se = app.session; if (!se) return; for (let i = 0, n = Math.round(sek2 / STEP); i < n; i++) se.step(STEP, move ?? null, yaw ?? 0); snap(); } });
  requestAnimationFrame(t => { last = t; tick(t); });

  // Titelbild: Welt läuft im Hintergrund, Startbildschirm darüber
  const meta = await sessionBoot.hasSave().catch(() => null);
  void ui.open('start', JSON.stringify(meta));
}

/** Geräusch je Ereignisart (was nicht hier steht, ist stumm oder wird in onEvent gesondert behandelt). */
const TON: Partial<Record<GameEvent['t'], SoundId>> = {
  message: 'nachricht', photo: 'kamera', letter: 'papier', window: 'fenster', missionDone: 'abschluss', bought: 'kasse',
  delivered: 'bestaetigt', order: 'bestaetigt', character: 'bestaetigt', album: 'papier',
};

start().catch(err => showFatal(uiRoot, err));
window.addEventListener('error', e => { if (e.error) console.error(e.error); });
