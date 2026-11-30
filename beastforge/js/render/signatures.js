// Eigene Attacken-Signatur je Kreatur und Held (nur Optik, kein Einfluss auf die Simulation).
// REL[cid](V, c)  = Effekt beim Auslösen an der Kreatur   c: { x, h, z, mx, my, mz, dx, dz, col, acc, pw, top, rot }
// HIT[cid](V, c)  = eigener Einschlag am Gegner             c: { x, y, z, dx, dz, crit, big }
// POSE[cid]       = Zusatzbewegung des Körpers: hop | spin | rear | sway | slam | peck | coil | bow
// V = GameView (parts, sparks, rings, flashes, bolts, arcs, pillars, after). Alles klein halten: läuft bei jedem Angriff.
const PI = Math.PI, R = () => Math.random();
const side = (c, k) => [c.x + c.dz * k, c.z - c.dx * k];   // seitlich neben der Kreatur

export const POSE = {
  kitsune: 'sway', tiger: 'rear', turtle: 'slam', deer: 'bow', raven: 'peck', dragonwolf: 'rear', mantis: 'peck', golem: 'slam', neko: 'hop', phoenix: 'hop',
  naga: 'coil', monk: 'spin', voidcat: 'sway', kappa: 'bow', kirin: 'rear', komainu: 'peck', tanuki: 'spin', usagi: 'hop', kodama: 'sway', koi: 'hop', hotaru: 'sway', kumo: 'coil', itachi: 'spin', akabeko: 'rear', daruma: 'slam', baku: 'sway', tsuru: 'bow', namazu: 'slam',
  kairo: 'spin', raizen: 'rear', mika: 'sway', hana: 'spin', goro: 'slam', yoru: 'sway', sora: 'bow', ren: 'coil', akane: 'sway', tetsu: 'peck', nami: 'spin', kuro: 'sway', mei: 'slam', jin: 'bow', hanabi: 'hop',
};

export const REL = {
  // Fuchsfeuer: zwei Flämmchen tanzen links und rechts auf, ab Stufe 3 ein drittes über dem Kopf
  kitsune(V, c) { for (const k of [-0.3, 0.3]) { const [x, z] = side(c, k); V.parts.spawn(x, c.h + 0.5, z, c.dx * 1.2, 0.9, c.dz * 1.2, c.col, 0.11 * c.pw, 0.35, { drag: 2, grow: -0.6 }); } if (c.top >= 3) V.parts.spawn(c.x, c.h + 1.0, c.z, c.dx * 2, 0.4, c.dz * 2, 0xffffff, 0.1, 0.3, { drag: 2 }); },
  // Donnertrommel: Schallring am Boden + Blitz aus dem Himmel in die Kreatur
  tiger(V, c) { V.rings.add(c.x, c.h + 0.05, c.z, 0.1, 0.5 + 0.2 * c.pw, c.col, 0.2, { alpha: 0.8 }); V.bolts.add([{ x: c.x + (R() - 0.5) * 0.3, y: c.h + 1.8, z: c.z }, { x: c.x, y: c.h + 0.9, z: c.z }, { x: c.mx, y: c.my, z: c.mz }], 0xfff6c0, 0.04, 0.1); },
  // Panzerschlag: Wasserring + Tropfen spritzen im Kreis
  turtle(V, c) { V.rings.add(c.x, c.h + 0.04, c.z, 0.2, 0.9 * c.pw, c.col, 0.3, { alpha: 0.7 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; V.parts.spawn(c.x + Math.cos(a) * 0.3, c.h + 0.1, c.z + Math.sin(a) * 0.3, Math.cos(a) * 1.4, 1.6, Math.sin(a) * 1.4, 0xdff8ff, 0.07, 0.4, { grav: 6 }); } },
  // Blütenhauch: Blätterspirale steigt aus dem Geweih
  deer(V, c) { for (let i = 0; i < 4; i++) { const a = c.rot + i * PI / 2 + V.t * 3; V.parts.spawn(c.x + Math.cos(a) * 0.25, c.h + 0.8, c.z + Math.sin(a) * 0.25, Math.cos(a) * 0.8 + c.dx, 0.8, Math.sin(a) * 0.8 + c.dz, i % 2 ? c.col : 0xfff2a8, 0.08, 0.5, { drag: 1.5 }); } },
  // Federstoß: dunkle Federn stieben nach hinten weg
  raven(V, c) { V.sparks.fan(c.x, c.h + 0.6, c.z, -c.dx, -c.dz, [0x3a2a5a, c.col], 4, 2.4, 1.1, { len: 0.05, life: 0.25, up: 0.4 }); },
  // Frostatem: Atemwolke quillt aus dem Maul
  dragonwolf(V, c) { for (let i = 0; i < 3; i++) V.parts.spawn(c.mx, c.my, c.mz, c.dx * (1.5 + i) + (R() - 0.5), 0.2, c.dz * (1.5 + i) + (R() - 0.5), i ? c.col : 0xffffff, 0.14 + i * 0.04, 0.4, { drag: 2, grow: 1.2 }); },
  // Sensenhieb: zwei gekreuzte Klingenbögen
  mantis(V, c) { for (const f of [-1, 1]) V.arcs.add(c.mx, c.my, c.mz, c.rot + f * 0.5, f > 0 ? c.col : 0xffffff, 0.42 * c.pw, 0.14, 0.5, f); },
  // Felsfaust: Staubring + Brocken springen hoch
  golem(V, c) { V.rings.add(c.x, c.h + 0.04, c.z, 0.2, 1.0 * c.pw, 0xc8b090, 0.35, { alpha: 0.6 }); V.parts.burst(c.x, c.h + 0.15, c.z, [0x8a7a68, 0xc8a060], 6, 2.2, 0.1, 0.5, { grav: 8, up: 2 }); },
  // Glückswurf: Münzfunkeln + ein Stern
  neko(V, c) { V.sparks.fan(c.mx, c.my, c.mz, c.dx, c.dz, [0xffd257, 0xffffff], 3, 2.5, 0.7, { len: 0.025, life: 0.2, up: 0.8 }); V.flashes.add(c.x, c.h + 0.95, c.z, 0xffe9a0, 0.16, 0.1, { k: 0.8 }); },
  // Flügelschlag: Flammen schlagen links und rechts aus
  phoenix(V, c) { for (const k of [-0.4, 0.4]) { const [x, z] = side(c, k); V.parts.spawn(x, c.h + 0.6, z, -c.dx * 1.2 + (x - c.x) * 2, 1.2, -c.dz * 1.2 + (z - c.z) * 2, c.col, 0.13 * c.pw, 0.35, { grow: -0.8 }); } },
  // Giftbiss: grüne Tropfen fallen, kleiner Dunst
  naga(V, c) { for (let i = 0; i < 3; i++) V.parts.spawn(c.mx + (R() - 0.5) * 0.1, c.my, c.mz + (R() - 0.5) * 0.1, c.dx * 0.8, 0.4, c.dz * 0.8, i ? 0x8aff6a : c.col, 0.07, 0.4, { grav: 7 }); V.parts.spawn(c.mx, c.my, c.mz, 0, 0.3, 0, 0x6a2aa8, 0.16, 0.4, { grow: 1 }); },
  // Windschnitt: flacher Windring + Wirbel um den Körper
  monk(V, c) { V.rings.add(c.x, c.h + 0.45, c.z, 0.15, 0.6 * c.pw, 0xdff8ff, 0.2, { alpha: 0.55 }); V.sparks.fan(c.mx, c.my, c.mz, c.dx, c.dz, [0xffffff, c.col], 4, 4, 0.3, { len: 0.06, life: 0.14 }); },
  // Leerenriss: Sterne stürzen in die Pfote, dann dunkler Puls
  voidcat(V, c) { for (let i = 0; i < 4; i++) { const a = R() * PI * 2; V.parts.spawn(c.mx + Math.cos(a) * 0.4, c.my + (R() - 0.3) * 0.4, c.mz + Math.sin(a) * 0.4, -Math.cos(a) * 3, 0, -Math.sin(a) * 3, i % 2 ? 0xffffff : c.col, 0.06, 0.13); } V.flashes.add(c.mx, c.my, c.mz, 0x6a2aff, 0.3 * c.pw, 0.12, { k: 0.9 }); },
  // Schalenguss: Wasser schwappt aus der Kopfschale
  kappa(V, c) { V.parts.burst(c.x, c.h + 0.85, c.z, [0x7ad8ff, 0xffffff], 5, 1.6, 0.07, 0.4, { grav: 6, up: 1.8 }); V.parts.burst(c.mx, c.my, c.mz, [c.col, 0xffffff], 4, 1.4, 0.06, 0.3, { grav: 5, up: 1.2 }); },
  // Hufschlag: Lichtring unter den Hufen + Strahlenkranz
  kirin(V, c) { V.rings.add(c.x, c.h + 0.04, c.z, 0.1, 0.55 * c.pw, 0xfff2a8, 0.22, { alpha: 0.85 }); for (let i = 0; i < 5; i++) { const a = c.rot + (i - 2) * 0.35; V.sparks.add(c.mx, c.my, c.mz, Math.sin(a) * 6, 1.5, Math.cos(a) * 6, i % 2 ? 0xffffff : c.col, 0.16, 0.06); } },
  // Wächtergebrüll: Schallkegel aus dem Maul
  komainu(V, c) { for (let i = 0; i < 2; i++) V.after(i * 0.05, () => V.rings.add(c.mx + c.dx * i * 0.25, c.my, c.mz + c.dz * i * 0.25, 0.08, 0.3 + i * 0.18, c.col, 0.2, { alpha: 0.7 })); V.sparks.fan(c.mx, c.my, c.mz, c.dx, c.dz, [0xffffff, 0xffd257], 3, 3.5, 0.5, { len: 0.04, life: 0.14 }); },
  // Zaubertrick: Rauchpuff + Blätter wirbeln
  tanuki(V, c) { V.parts.spawn(c.x, c.h + 0.75, c.z, 0, 0.5, 0, 0xf0e8d8, 0.2, 0.35, { grow: 1.2 }); for (let i = 0; i < 3; i++) { const a = V.t * 5 + i * 2.1; V.parts.spawn(c.mx, c.my, c.mz, c.dx * 2 + Math.cos(a), 0.9, c.dz * 2 + Math.sin(a), i ? 0x9af070 : 0xffb43a, 0.08, 0.4, { drag: 1.5, grav: 2 }); } },
  // Eisschuss: Kristallstern an der Pfote + Rückstoß-Schneewolke
  usagi(V, c) { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; V.sparks.add(c.mx, c.my, c.mz, Math.cos(a) * 3, Math.sin(a) * 3, 0, i % 2 ? 0xffffff : c.col, 0.12, 0.07); } V.parts.burst(c.x - c.dx * 0.2, c.h + 0.2, c.z - c.dz * 0.2, [0xffffff, 0xdff8ff], 4, 1.2, 0.09, 0.4, { up: 0.6 }); },
  // Wurzelstoß: kleine Wurzeln brechen im Kreis hervor
  kodama(V, c) { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + V.t; V.pillars.add(c.x + Math.cos(a) * 0.55, c.z + Math.sin(a) * 0.55, 0.035, 0.35, 0x7a5a3a, 0.3); } V.parts.burst(c.x, c.h + 0.6, c.z, [0xdfffc8, c.col], 3, 0.8, 0.05, 0.5, { up: 1 }); },
  // Wasserstrahl: der Koi springt, Wasserbogen hinter ihm
  koi(V, c) { for (let i = 0; i < 5; i++) V.parts.spawn(c.x - c.dx * 0.1 * i, c.h + 0.25 + Math.sin(i / 4 * PI) * 0.3, c.z - c.dz * 0.1 * i, c.dx * 0.5, 0.6, c.dz * 0.5, i % 2 ? 0xffffff : 0x5fd6ff, 0.07, 0.35, { grav: 6 }); V.rings.add(c.x, c.h + 0.07, c.z, 0.08, 0.32, 0x9fe8ff, 0.25, { alpha: 0.6 }); },
  // Glühen: der Schwarm blitzt kurz auf
  hotaru(V, c) { V.flashes.add(c.x, c.h + 0.55, c.z, c.col, 0.2 * c.pw, 0.09, { k: 0.7 }); if (R() < 0.5) V.parts.spawn(c.x + (R() - 0.5) * 0.5, c.h + 0.4 + R() * 0.4, c.z + (R() - 0.5) * 0.5, 0, 0.5, 0, 0xf4ff8a, 0.05, 0.4); },
  // Fadenwurf: Seidenfäden schnellen nach vorn
  kumo(V, c) { for (const k of [-0.25, 0, 0.25]) { const a = c.rot + k; V.bolts.add([{ x: c.mx, y: c.my, z: c.mz }, { x: c.mx + Math.sin(a) * 0.7, y: c.my + 0.1, z: c.mz + Math.cos(a) * 0.7 }], 0xf0e8ff, 0.012, 0.12); } },
  // Sichelschnitt: drei schnelle Windbögen + Luftzug nach hinten
  itachi(V, c) { for (let i = 0; i < 3; i++) V.after(i * 0.03, () => V.arcs.add(c.mx, c.my + (i - 1) * 0.1, c.mz, c.rot + (i - 1) * 0.7, i === 1 ? 0xffffff : c.col, 0.36 * c.pw, 0.1, 0.5, i % 2 ? 1 : -1)); V.sparks.fan(c.x, c.h + 0.3, c.z, -c.dx, -c.dz, [0xffffff, 0xd8fff0], 3, 3, 0.6, { len: 0.06, life: 0.14 }); },
  // Schnauben: zwei Dampfstöße aus den Nüstern + Hufscharren
  akabeko(V, c) { for (const k of [-0.1, 0.1]) { const [x, z] = side(c, k); V.parts.spawn(x + c.dx * 0.35, c.my, z + c.dz * 0.35, c.dx * 2.2, 0.3, c.dz * 2.2, 0xffffff, 0.12 * c.pw, 0.35, { drag: 2.5, grow: 1.4 }); } V.parts.burst(c.x - c.dx * 0.2, c.h + 0.08, c.z - c.dz * 0.2, [0xc8a060, 0x8a7a68], 3, 1.2, 0.07, 0.35, { up: 0.8 }); },
  // Kanonenschlag: Mündungsblitz, Rauchring, der Daruma wackelt zurück
  daruma(V, c) { V.flashes.add(c.mx, c.my + 0.15, c.mz, 0xffd257, 0.35 * c.pw, 0.1, { k: 0.8 }); V.rings.add(c.mx, c.my + 0.15, c.mz, 0.06, 0.4, 0xf0e8d8, 0.3, { alpha: 0.55 }); V.parts.burst(c.mx, c.my + 0.2, c.mz, [0x6a6a70, 0xf0e8d8], 4, 1, 0.12, 0.6, { up: 1.2, grow: 0.8 }); },
  // Traumblase: schillernde Blasen steigen aus dem Rüssel, ein „Z“ schwebt hoch
  baku(V, c) { for (let i = 0; i < 3; i++) V.parts.spawn(c.mx + (R() - 0.5) * 0.15, c.my, c.mz + (R() - 0.5) * 0.15, c.dx * 0.6, 0.5 + i * 0.25, c.dz * 0.6, [0xb89aff, 0x9fe8ff, 0xffb8f0][i], 0.07 + i * 0.02, 0.6, { drag: 1.2, grow: 0.4 }); if (R() < 0.25) V.floaters.add(c.x, c.h + 1.0, c.z, 'z', '', 0.6); },
  // Federpfeil: Flügel schlagen auf, weiße Federn fallen
  tsuru(V, c) { for (const k of [-0.45, 0.45]) { const [x, z] = side(c, k); V.sparks.add(x, c.h + 0.75, z, (x - c.x) * 3, 1.2, (z - c.z) * 3, 0xffffff, 0.18, 0.06); V.parts.spawn(x, c.h + 0.7, z, 0, -0.2, 0, 0xffffff, 0.06, 0.7, { drag: 2, grav: 1 }); } V.flashes.add(c.mx, c.my, c.mz, 0xfff6e0, 0.18, 0.08, { k: 0.8 }); },
  // Schwanzschlag: Schlammspritzer + zwei Bebenringe am Boden
  namazu(V, c) { for (let i = 0; i < 2; i++) V.after(i * 0.07, () => V.rings.add(c.x, c.h + 0.04, c.z, 0.2, (0.8 + i * 0.5) * c.pw, i ? 0x8a6a4a : c.col, 0.35, { alpha: 0.6 })); V.parts.burst(c.x - c.dx * 0.3, c.h + 0.1, c.z - c.dz * 0.3, [0x8a6a4a, 0x5fd6ff], 6, 2, 0.08, 0.5, { grav: 8, up: 2.2 }); },
  // ───── Helden ─────
  kairo(V, c) { V.arcs.add(c.mx, c.my, c.mz, c.rot, 0xffffff, 0.35, 0.12, 0.3, 1); V.parts.spawn(c.x - c.dx * 0.2, c.h + 0.4, c.z - c.dz * 0.2, 0, 0.3, 0, 0x2a2a3a, 0.16, 0.3, { grow: 1 }); },
  raizen(V, c) { V.bolts.add([{ x: c.x, y: c.h + 1.9, z: c.z }, { x: c.x + (R() - 0.5) * 0.2, y: c.h + 1.2, z: c.z }, { x: c.mx, y: c.my, z: c.mz }], 0xfff27a, 0.05, 0.12); V.rings.add(c.x, c.h + 0.05, c.z, 0.1, 0.5, 0xffe14d, 0.18, { alpha: 0.7 }); },
  mika(V, c) { for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + V.t * 2; V.parts.spawn(c.x + Math.cos(a) * 0.3, c.h + 0.3, c.z + Math.sin(a) * 0.3, 0, 1.1, 0, i % 2 ? 0xffc8dc : 0xffffff, 0.07, 0.5, { drag: 1 }); } },
  hana(V, c) { for (const f of [-1, 1]) V.arcs.add(c.mx, c.my, c.mz, c.rot + f * 0.35, 0xffb8d4, 0.45, 0.14, 0.4, f); V.parts.burst(c.mx, c.my, c.mz, [0xffc8dc, 0xff7ab0], 4, 1.6, 0.05, 0.45, { grav: 2 }); },
  goro(V, c) { V.rings.add(c.x, c.h + 0.04, c.z, 0.2, 0.9, 0xc8a070, 0.3, { alpha: 0.6 }); V.parts.burst(c.x, c.h + 0.1, c.z, [0x9a8a78, 0xc8a070], 5, 2, 0.09, 0.45, { grav: 8, up: 2 }); },
  yoru(V, c) { for (let i = 0; i < 3; i++) V.parts.spawn(c.x + (R() - 0.5) * 0.6, c.h + 1.3, c.z + (R() - 0.5) * 0.6, 0, -1.5, 0, i ? 0xfff2a8 : 0x9fb4ff, 0.06, 0.35); V.flashes.add(c.mx, c.my, c.mz, 0x9fb4ff, 0.22, 0.1, { k: 0.8 }); },
  sora(V, c) { V.sparks.fan(c.mx, c.my, c.mz, c.dx, c.dz, [0xffffff, 0xdff8ff], 3, 6, 0.15, { len: 0.08, life: 0.12 }); V.rings.add(c.mx, c.my, c.mz, 0.04, 0.22, 0xdff8ff, 0.15, { alpha: 0.6 }); },
  ren(V, c) { for (const k of [-0.3, 0.3]) { const [x, z] = side(c, k); V.bolts.add([{ x, y: c.h + 1.1, z }, { x: c.mx, y: c.my, z: c.mz }], 0xd8c8ff, 0.012, 0.14); } },
  akane(V, c) { for (let i = 0; i < 3; i++) V.parts.spawn(c.mx + (R() - 0.5) * 0.15, c.my, c.mz + (R() - 0.5) * 0.15, c.dx, 1.4 + i * 0.4, c.dz, i ? 0xff6a3a : 0xffd257, 0.11, 0.35, { grow: -0.8 }); },
  tetsu(V, c) { V.arcs.add(c.mx, c.my, c.mz, c.rot, 0xe8eef8, 0.55, 0.13, 0.25, 1); V.sparks.fan(c.mx, c.my, c.mz, c.dx, c.dz, [0xffa040, 0xffffff], 4, 4, 0.8, { len: 0.03, life: 0.18, up: 0.8, grav: 6 }); },
  nami(V, c) { V.rings.add(c.x, c.h + 0.3, c.z, 0.15, 0.5, 0x9fe8ff, 0.22, { alpha: 0.6 }); V.parts.burst(c.mx, c.my, c.mz, [0x5fd6ff, 0xffffff], 4, 1.6, 0.06, 0.35, { grav: 5, up: 1.4 }); },
  kuro(V, c) { for (let i = 0; i < 2; i++) { const [x, z] = side(c, i ? 0.35 : -0.35); V.parts.spawn(x, c.h + 0.7, z, (c.mx - x) * 4, 0, (c.mz - z) * 4, 0x7df3ff, 0.09, 0.22); } V.flashes.add(c.mx, c.my, c.mz, 0x7df3ff, 0.2, 0.1, { k: 0.8 }); },
  // Mei: Trommelschlag – zwei Schallringe + Schlägelfunken
  mei(V, c) { for (let i = 0; i < 2; i++) V.after(i * 0.08, () => V.rings.add(c.x, c.h + 0.35, c.z, 0.15, 0.7 + i * 0.5, i ? 0xffffff : c.col, 0.28, { alpha: 0.7 })); V.sparks.fan(c.mx, c.my, c.mz, c.dx, c.dz, [0xffd257, 0xffffff], 3, 3, 1.2, { len: 0.04, life: 0.15, up: 0.8 }); },
  // Jin: der Falke stößt von der Faust ab
  jin(V, c) { V.sparks.fan(c.mx, c.my + 0.2, c.mz, c.dx, c.dz, [0xc8a070, 0xffffff], 4, 5, 0.25, { len: 0.08, life: 0.14 }); V.parts.spawn(c.mx, c.my + 0.2, c.mz, -c.dx, 0.2, -c.dz, 0xe8d8b8, 0.06, 0.5, { drag: 2, grav: 1.5 }); },
  // Hanabi: Zündfunken an der Rakete + bunter Rauch
  hanabi(V, c) { V.sparks.fan(c.mx, c.my, c.mz, -c.dx, -c.dz, [0xffd257, 0xff7ad8, 0x7df3ff], 5, 2.5, 0.9, { len: 0.04, life: 0.2, up: 0.6 }); V.parts.spawn(c.mx, c.my, c.mz, -c.dx * 0.5, 0.5, -c.dz * 0.5, 0xf0e8d8, 0.12, 0.4, { grow: 1 }); },
};

export const HIT = {
  kitsune(V, c) { V.parts.spawn(c.x, c.y, c.z, 0, 1.6, 0, 0xff8a3a, 0.12, 0.35, { grow: -0.8 }); V.parts.spawn(c.x, c.y + 0.1, c.z, 0, 2.2, 0, 0xffd27a, 0.07, 0.3); },
  tiger(V, c) { V.bolts.add([{ x: c.x + (R() - 0.5) * 0.3, y: c.y + 1.4, z: c.z }, { x: c.x + (R() - 0.5) * 0.15, y: c.y + 0.6, z: c.z }, { x: c.x, y: c.y, z: c.z }], 0xfff27a, 0.035, 0.1); V.rings.add(c.x, 0.05, c.z, 0.05, 0.3, 0xffe14d, 0.15, { alpha: 0.7 }); },
  turtle(V, c) { V.parts.burst(c.x, 0.15, c.z, [0xc8b090, 0x9ad0ff], 4, 1.4, 0.08, 0.35, { grav: 7, up: 1.6 }); },
  deer(V, c) { V.parts.burst(c.x, c.y, c.z, [0x9af07a, 0xfff2a8], 3, 1.2, 0.06, 0.45, { grav: 1.5, up: 0.8 }); V.rings.add(c.x, c.y, c.z, 0.05, 0.25, 0x9af07a, 0.18, { alpha: 0.6 }); },
  raven(V, c) { V.sparks.fan(c.x, c.y, c.z, c.dx, c.dz, [0x3a2a5a, 0xb07bff], 3, 2.6, 1, { len: 0.045, life: 0.22, up: 0.5 }); if (c.crit) V.arcs.add(c.x, c.y, c.z, R() * PI, 0xff5a8a, 0.4, 0.14, 0.5, 1); },
  dragonwolf(V, c) { V.rings.add(c.x, 0.05, c.z, 0.05, 0.36, 0x9fe8ff, 0.22, { alpha: 0.6 }); V.sparks.add(c.x, c.y, c.z, 0, 2.5, 0, 0xffffff, 0.14, 0.05); },
  mantis(V, c) { V.arcs.add(c.x, c.y, c.z, Math.atan2(c.dx, c.dz) + (R() - 0.5), 0xffffff, 0.34, 0.12, 0.6, R() < 0.5 ? 1 : -1); },
  golem(V, c) { V.parts.burst(c.x, 0.15, c.z, [0x8a7a68, 0xc8a060], 5, 2, 0.1, 0.45, { grav: 8, up: 2 }); V.rings.add(c.x, 0.04, c.z, 0.1, 0.5, 0xc8b090, 0.25, { alpha: 0.5 }); },
  neko(V, c) { V.sparks.fan(c.x, c.y, c.z, 0, 0, [0xffd257, 0xffffff], 4, 2.2, 3, { len: 0.02, life: 0.22, up: 1.6, grav: 6 }); },
  phoenix(V, c) { V.pillars.add(c.x, c.z, 0.09, 0.7, 0xff7a2a, 0.22); V.parts.spawn(c.x, c.y, c.z, 0, 1.8, 0, 0xffd27a, 0.1, 0.3, { grow: -0.6 }); },
  naga(V, c) { for (let i = 0; i < 2; i++) V.parts.spawn(c.x + (R() - 0.5) * 0.2, c.y, c.z + (R() - 0.5) * 0.2, 0, 0.7, 0, i ? 0x8aff6a : 0x3fd06a, 0.11, 0.5, { grow: 0.6 }); },
  monk(V, c) { V.rings.add(c.x, c.y, c.z, 0.05, 0.34, 0xdff8ff, 0.16, { alpha: 0.6 }); V.sparks.fan(c.x, c.y, c.z, c.dx, c.dz, [0xffffff], 2, 5, 0.2, { len: 0.07, life: 0.12 }); },
  voidcat(V, c) { for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + R(); V.parts.spawn(c.x + Math.cos(a) * 0.45, c.y, c.z + Math.sin(a) * 0.45, -Math.cos(a) * 3.2, 0, -Math.sin(a) * 3.2, i % 2 ? 0xff9af0 : 0x9a6aff, 0.07, 0.14); } V.after(0.12, () => V.flashes.add(c.x, c.y, c.z, 0xd8a8ff, 0.3, 0.1, { k: 0.9 })); },
  kappa(V, c) { V.parts.burst(c.x, c.y, c.z, [0x7ad8ff, 0xffffff], 5, 1.8, 0.07, 0.4, { grav: 6, up: 1.8 }); V.rings.add(c.x, 0.05, c.z, 0.05, 0.4, 0x5ab8ff, 0.25, { alpha: 0.55 }); },
  kirin(V, c) { V.pillars.add(c.x, c.z, 0.06, 1.1, 0xfff2a8, 0.2); V.rings.add(c.x, c.y, c.z, 0.04, 0.26, 0xffffff, 0.14, { alpha: 0.8 }); },
  komainu(V, c) { const a = Math.atan2(c.dx, c.dz); for (const f of [-1, 1]) V.arcs.add(c.x, c.y + f * 0.12, c.z, a + (f > 0 ? 0 : PI), 0xffd257, 0.3, 0.13, 0.25, f); },
  tanuki(V, c) { V.parts.spawn(c.x, c.y, c.z, 0, 0.5, 0, 0xf0e8d8, 0.16, 0.3, { grow: 1 }); V.parts.burst(c.x, c.y, c.z, [0x9af070, 0xffb43a], 3, 1.4, 0.06, 0.4, { grav: 2 }); },
  usagi(V, c) { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; V.sparks.add(c.x, c.y, c.z, Math.cos(a) * 2.5, 2 + R(), Math.sin(a) * 2.5, i % 2 ? 0xffffff : 0x9fe8ff, 0.2, 0.07, 5); } V.rings.add(c.x, 0.05, c.z, 0.05, 0.45, 0xdff8ff, 0.25, { alpha: 0.7 }); },
  kodama(V, c) { V.pillars.add(c.x, c.z, 0.05, 0.45, 0x7a5a3a, 0.3); V.parts.burst(c.x, 0.2, c.z, [0x9af070, 0x7a5a3a], 3, 1, 0.06, 0.4); },
  koi(V, c) { V.pillars.add(c.x, c.z, 0.07, 0.8, 0x5fd6ff, 0.2); V.parts.burst(c.x, c.y + 0.3, c.z, [0xffffff, 0x9fe8ff], 4, 1.4, 0.06, 0.35, { grav: 6, up: 1.5 }); },
  hotaru(V, c) { V.sparks.add(c.x, c.y, c.z, (R() - 0.5) * 2, 2, (R() - 0.5) * 2, 0xf4ff8a, 0.18, 0.03); },
  kumo(V, c) { for (let i = 0; i < 3; i++) { const a = i / 3 * PI + R(); V.bolts.add([{ x: c.x - Math.cos(a) * 0.35, y: 0.08, z: c.z - Math.sin(a) * 0.35 }, { x: c.x + Math.cos(a) * 0.35, y: 0.08, z: c.z + Math.sin(a) * 0.35 }], 0xf0e8ff, 0.012, 0.35); } },
  itachi(V, c) { for (const f of [-1, 1]) V.arcs.add(c.x, c.y, c.z, R() * PI * 2, f > 0 ? 0xffffff : 0xd8fff0, 0.26, 0.08, 0.5, f); },
  akabeko(V, c) { V.parts.spawn(c.x, c.y, c.z, c.dx, 0.6, c.dz, 0xffffff, 0.14, 0.3, { grow: 1.2 }); V.parts.spawn(c.x, c.y, c.z, 0, 0.9, 0, 0xff6a3a, 0.09, 0.3, { grow: -0.4 }); },
  daruma(V, c) { V.flashes.add(c.x, c.y, c.z, 0xffd257, 0.5, 0.12, { k: 0.8 }); V.rings.add(c.x, 0.06, c.z, 0.1, 0.8, 0xff7a3a, 0.3, { alpha: 0.7 }); V.parts.burst(c.x, c.y, c.z, [0xff7a3a, 0xffd257, 0x6a6a70], 6, 2.6, 0.1, 0.45, { up: 1.5 }); },
  baku(V, c) { V.rings.add(c.x, c.y, c.z, 0.04, 0.3, 0xb89aff, 0.25, { alpha: 0.6 }); V.parts.spawn(c.x, c.y + 0.2, c.z, 0, 0.6, 0, 0x9fb4ff, 0.08, 0.5, { grow: 0.5 }); },
  tsuru(V, c) { V.sparks.fan(c.x, c.y, c.z, c.dx, c.dz, [0xffffff, 0xfff2c8], 3, 4, 0.4, { len: 0.06, life: 0.14 }); V.flashes.add(c.x, c.y, c.z, 0xffffff, 0.22, 0.08, { k: 0.9 }); },
  namazu(V, c) { V.pillars.add(c.x, c.z, 0.05, 0.3, 0x8a6a4a, 0.25); V.parts.burst(c.x, 0.15, c.z, [0x8a6a4a, 0xc8a060], 3, 1.2, 0.07, 0.4, { grav: 7, up: 1.6 }); },
  kairo(V, c) { V.arcs.add(c.x, c.y, c.z, R() * PI * 2, 0xffffff, 0.3, 0.1, 0.6, 1); },
  raizen(V, c) { V.bolts.add([{ x: c.x, y: c.y + 1.5, z: c.z }, { x: c.x + (R() - 0.5) * 0.2, y: c.y + 0.7, z: c.z }, { x: c.x, y: c.y, z: c.z }], 0xfff27a, 0.04, 0.1); },
  mika(V, c) { V.rings.add(c.x, c.y, c.z, 0.05, 0.3, 0xff9ac8, 0.2, { alpha: 0.7 }); V.parts.spawn(c.x, c.y, c.z, 0, 1, 0, 0xffc8dc, 0.07, 0.4); },
  hana(V, c) { V.arcs.add(c.x, c.y, c.z, R() * PI * 2, 0xffb8d4, 0.36, 0.12, 0.5, R() < 0.5 ? 1 : -1); V.parts.burst(c.x, c.y, c.z, [0xffc8dc], 2, 1.2, 0.05, 0.4, { grav: 2 }); },
  goro(V, c) { V.parts.burst(c.x, 0.15, c.z, [0x9a8a78, 0xc8a070], 4, 1.8, 0.09, 0.4, { grav: 8, up: 1.8 }); },
  yoru(V, c) { V.sparks.add(c.x, c.y + 0.9, c.z, 0, -6, 0, 0xfff2a8, 0.14, 0.1); V.rings.add(c.x, c.y, c.z, 0.04, 0.3, 0x9fb4ff, 0.18, { alpha: 0.7 }); },
  sora(V, c) { V.sparks.fan(c.x, c.y, c.z, c.dx, c.dz, [0xf0e0c0, 0xffffff], 2, 4.5, 0.25, { len: 0.07, life: 0.14 }); },
  ren(V, c) { V.parts.burst(c.x, c.y, c.z, [0x3a2a5a, 0xb07bff], 3, 0.7, 0.11, 0.4, { grow: 0.8 }); },
  akane(V, c) { V.pillars.add(c.x, c.z, 0.08, 0.6, 0xff6a3a, 0.2); },
  tetsu(V, c) { V.arcs.add(c.x, c.y, c.z, Math.atan2(c.dx, c.dz), 0xe8eef8, 0.45, 0.12, 0.3, 1); V.sparks.fan(c.x, c.y, c.z, c.dx, c.dz, [0xffa040, 0xffffff], 3, 4, 0.9, { len: 0.03, life: 0.16, grav: 6, up: 0.8 }); },
  nami(V, c) { V.parts.burst(c.x, c.y, c.z, [0x5fd6ff, 0xffffff], 4, 1.6, 0.06, 0.35, { grav: 6, up: 1.6 }); },
  kuro(V, c) { V.parts.spawn(c.x, c.y, c.z, 0, 1.8, 0, 0xdff8ff, 0.1, 0.4, { grow: -0.4 }); V.rings.add(c.x, c.y, c.z, 0.04, 0.26, 0x7df3ff, 0.16, { alpha: 0.7 }); },
  mei(V, c) { V.rings.add(c.x, c.y, c.z, 0.05, 0.32, 0xff7a5a, 0.18, { alpha: 0.7 }); },
  jin(V, c) { for (let i = 0; i < 3; i++) V.arcs.add(c.x, c.y + (i - 1) * 0.08, c.z, Math.atan2(c.dx, c.dz) + 0.4, i === 1 ? 0xffffff : 0xc8a070, 0.24, 0.07, 0.3, 1); },
  hanabi(V, c) { const col = [0xff7ad8, 0x7df3ff, 0xffd257, 0x9af070][Math.floor(R() * 4)]; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; V.sparks.add(c.x, c.y + 0.2, c.z, Math.cos(a) * 3, 1.5 + Math.sin(a * 2), Math.sin(a) * 3, i % 2 ? 0xffffff : col, 0.22, 0.05, 4); } V.flashes.add(c.x, c.y + 0.2, c.z, col, 0.35, 0.1, { k: 0.8 }); },
};
