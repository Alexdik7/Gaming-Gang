/**
 * Hafen-Kulisse im Westen und Südwesten: Wasser südlich der Kaikante, Kaifläche, drei Kran-Silhouetten, Lagerhäuser,
 * ferne Hafenkante als Umriss-Streifen; nachts rote Positionslichter und Fensterpunkte. Höchstens sechs Zeichenaufrufe.
 */
import * as THREE from 'three';
import { bake, canvasTex, mat, rng, std } from '../kit';
import { B } from '../../world/layout';
import type { FrameCtx } from '../../app/contracts';
import { stab } from './fassade';

export interface HafenApi { readonly root: THREE.Object3D; update(f: FrameCtx): void }

/** Kran: Portal mit vier Beinen, Maschinenhaus, geneigter Ausleger, Gegengewicht. yaw dreht den Ausleger. */
function kran(g: THREE.Object3D, x: number, z: number, yaw: number, m: THREE.Material, lichter: number[]): void {
  const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = yaw; g.add(k);
  const q = (w: number, h: number, d: number, px: number, py: number, pz: number) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(px, py, pz); k.add(me); return me; };
  for (const sx of [-5, 5]) for (const sz of [-5, 5]) stab(k, sx, 0, sz, sx * 0.55, 30, sz * 0.55, 1.1, m);
  for (const sx of [-5, 5]) stab(k, sx * 0.8, 13, -4, sx * 0.8, 13, 4, 0.7, m);
  for (const sz of [-5, 5]) stab(k, -4, 13, sz * 0.8, 4, 13, sz * 0.8, 0.7, m);
  q(8, 1.4, 8, 0, 30, 0); q(5, 5, 4.5, -1, 33.2, 0); q(4, 3, 3.6, -5.5, 32.4, 0);
  // Ausleger 35 m lang, 55° geneigt, mit Untergurt und Abspannung
  const ax = Math.cos(55 * Math.PI / 180) * 35, ay = Math.sin(55 * Math.PI / 180) * 35;
  stab(k, 1.5, 33, -1.1, ax, 33 + ay, -0.3, 0.9, m); stab(k, 1.5, 33, 1.1, ax, 33 + ay, 0.3, 0.9, m);
  for (let i = 1; i < 6; i++) { const t = i / 6; stab(k, 1.5 + (ax - 1.5) * t, 33 + ay * t, -1.1 + 0.8 * t, 1.5 + (ax - 1.5) * t, 33 + ay * t, 1.1 - 0.8 * t, 0.5, m); }
  stab(k, -1, 35.5, 0, -1, 44, 0, 0.8, m); stab(k, -1, 44, 0, ax * 0.8, 33 + ay * 0.8, 0, 0.3, m); stab(k, -1, 44, 0, -6.5, 34, 0, 0.3, m);
  stab(k, ax, 33 + ay, 0, ax, 33 + ay - 16, 0, 0.18, m); q(1.2, 1.6, 1.2, ax, 33 + ay - 17, 0);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  lichter.push(x + ax * c, 33 + ay + 0.9, z - ax * s, x - c, 44.8, z + s);
}

function lager(g: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, h: number, first: number, m: THREE.Material, dach: THREE.Material): void {
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), m); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); g.add(b);
  // Satteldach, First entlang X
  const zm = (z0 + z1) / 2; const p = [x0, h, z1, x1, h, z1, x1, h + first, zm, x0, h + first, zm, x1, h, z0, x0, h, z0];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 3, 4, 3, 2, 5, 0, 3, 1, 4, 2]); geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo.toNonIndexed(), dach));
}

export function bauHafen(): HafenApi {
  const root = new THREE.Group(); root.name = 'hafen';
  const roh = new THREE.Group();
  const kuehl = std('aussen:hafen-silhouette', { color: 0x4c5f6c, rough: 1 });
  const speicher = std('aussen:hafen-speicher', { color: 0x8a5a48, rough: 0.95 });
  const kaiM = std('aussen:hafen-kai', { color: 0x77756e, rough: 0.95 });
  const wasser = std('aussen:wasser', { color: 0x2f4d5c, rough: 0.28, metal: 0.25 });
  const K = B.kai;
  // Wasser südlich der Kaikante bis zur fernen Hafenkante
  const w = new THREE.Mesh(new THREE.PlaneGeometry(360, 150), wasser); w.rotation.x = -Math.PI / 2; w.position.set(-50, -1.5, K.z1 + 75); w.userData.cast = false; roh.add(w);
  // Kaifläche des Hafens im Westen, Abschluss der Straße im Osten
  const kai = new THREE.Mesh(new THREE.BoxGeometry(150, 3, 110), kaiM); kai.position.set(-141, -1.55, -9); roh.add(kai);
  const mole = new THREE.Mesh(new THREE.BoxGeometry(110, 3, 26), kaiM); mole.position.set(-150, -1.56, 47); roh.add(mole);
  const ost = new THREE.Mesh(new THREE.BoxGeometry(60, 3, 80), kaiM); ost.position.set(96, -1.56, -24); roh.add(ost);
  const lichter: number[] = [];
  // Lage näher als im Stilblatt: die Bühne zeichnet nur bis 200 m und der Dunst endet bei 180 m
  kran(roh, -100, 16, -0.5, kuehl, lichter); kran(roh, -130, 40, 0.35, kuehl, lichter); kran(roh, -158, 4, -0.9, kuehl, lichter);
  // Lagerhäuser: Speicher am Ende der Straße, Hallen dahinter, Speicher im Osten
  lager(roh, -96, -70, -16, 6, 13, 4.5, speicher, kuehl); lager(roh, -150, -112, -30, -6, 11, 4, kuehl, kuehl); lager(roh, -182, -152, 36, 56, 9, 3.5, kuehl, kuehl);
  lager(roh, 68, 90, -18, 10, 14, 4.5, speicher, kuehl); lager(roh, 66, 88, 12.6, 15.6, 0.6, 0, kaiM, kaiM);
  // Containerstapel auf der Mole
  const r = rng(505);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(12, 2.6 * (1 + Math.floor(r() * 3)), 2.5), kuehl); c.position.set(-104 - i * 7 - r() * 3, c.geometry.parameters.height / 2, 44 + (i % 3) * 3); roh.add(c); }
  const starr = bake(roh, 'hafen-starr'); starr.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); root.add(starr);
  // Ferne Hafenkante: Umriss mit Fensterpunkten (leuchten nachts)
  const zeichne = (leucht: boolean) => (c: CanvasRenderingContext2D, cw: number, ch: number) => {
    const q = rng(88); c.clearRect(0, 0, cw, ch); if (leucht) { c.fillStyle = '#000'; c.fillRect(0, 0, cw, ch); }
    let x = 0;
    while (x < cw) {
      const bw = 30 + q() * 90, bh = 26 + q() * 70; const art = q();
      if (!leucht) {
        c.fillStyle = art < 0.5 ? '#465a68' : '#3f5260'; c.fillRect(x, ch - bh, bw, bh);
        if (art > 0.8) { c.beginPath(); c.moveTo(x, ch - bh); c.lineTo(x + bw / 2, ch - bh - 14); c.lineTo(x + bw, ch - bh); c.fill(); }
        if (art < 0.12) { c.fillRect(x + bw / 2 - 2, ch - bh - 34, 4, 34); c.fillRect(x + bw / 2 - 2, ch - bh - 34, 46, 3); }
      } else {
        for (let i = 0; i < bw * bh / 260; i++) { c.fillStyle = q() < 0.8 ? '#ffd9a0' : '#ffe9c8'; c.globalAlpha = 0.5 + q() * 0.5; c.fillRect(x + 3 + q() * (bw - 8), ch - 4 - q() * (bh - 8), 2.2, 2.2); }
        c.globalAlpha = 1;
      }
      x += bw + (q() < 0.2 ? 12 + q() * 30 : 0);
    }
  };
  const tex = canvasTex('aussen:tex:hafenkante', 2048, 128, zeichne(false), { repeat: false });
  const texL = canvasTex('aussen:tex:hafenkante-licht', 2048, 128, zeichne(true), { repeat: false });
  const kante = std('aussen:hafenkante', { map: tex, rough: 1, emissive: 0xffffff, emissiveIntensity: 0, transparent: true });
  kante.emissiveMap = texL; kante.alphaTest = 0.5; kante.transparent = false; kante.fog = true;
  const kg = new THREE.Group();
  const s1 = new THREE.Mesh(new THREE.PlaneGeometry(380, 26), kante); s1.position.set(-40, 11, K.z1 + 134); s1.rotation.y = Math.PI; kg.add(s1);
  const s2 = new THREE.Mesh(new THREE.PlaneGeometry(240, 22), kante); s2.position.set(-188, 9, 30); s2.rotation.y = Math.PI / 2; kg.add(s2);
  const kb = bake(kg, 'hafenkante'); kb.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); root.add(kb);
  // Rote Positionslichter (blinken langsam, nachts) – ein Aufruf
  const lm = mat('aussen:positionslicht', () => new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0, fog: false, toneMapped: false, depthWrite: false }));
  const lg = new THREE.Group(); const kugel = new THREE.OctahedronGeometry(0.7, 0);
  for (let i = 0; i < lichter.length; i += 3) { const me = new THREE.Mesh(kugel, lm); me.position.set(lichter[i]!, lichter[i + 1]!, lichter[i + 2]!); lg.add(me); }
  for (const [x, y, z] of [[-83, 18.2, -5], [79, 19.2, -4]] as const) { const me = new THREE.Mesh(kugel, lm); me.position.set(x, y, z); me.scale.setScalar(0.6); lg.add(me); }
  const lb = bake(lg, 'positionslichter'); lb.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); root.add(lb);
  let letztes = -1;
  return {
    root,
    update(f: FrameCtx): void {
      const gl = f.glow < 0 ? 0 : f.glow > 1 ? 1 : f.glow;
      if (Math.abs(gl - letztes) > 0.004) { letztes = gl; kante.emissiveIntensity = 0.9 * gl; lb.visible = gl > 0.02; }
      if (lb.visible) lm.opacity = gl * (0.55 + 0.45 * Math.sin(f.time * 1.7));
    },
  };
}
