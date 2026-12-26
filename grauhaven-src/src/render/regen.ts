/**
 * Regen: Streifen im Kasten um die Kamera und kleine Spritzer-Ringe am Boden – zusammen EIN Zeichenaufruf.
 * Alles bewegt sich im Vertex-Shader (keine Arbeit je Bild im Hauptprogramm). Unter Dächern regnet es nicht:
 * die Grundrisse der Häuser aus world/layout.ts blenden Streifen und Spritzer aus, darum sieht man den Regen
 * auch von drinnen nur draußen vor Fenster und Tür.
 */
import * as THREE from 'three';
import { B } from '../world/layout';
import { mat, rng } from './kit';

export const REGEN_STREIFEN = 1200;
export const REGEN_SPRITZER = 200;

export interface RainApi {
  readonly mesh: THREE.Mesh;
  /** staerke 0…1 (weich geblendet von der Bühne), farbe = Ton der Streifen, zeit = reale Sekunden */
  update(cam: { x: number; y: number; z: number }, staerke: number, farbe: THREE.Color, zeit: number): void;
}

/** Überdachte Flächen: x0, x1, z0, z1 und Oberkante. Darunter fällt kein Regen. */
function daecher(): { rect: THREE.Vector4[]; top: number[] } {
  const rect: THREE.Vector4[] = []; const top: number[] = [];
  const add = (x0: number, x1: number, z0: number, z1: number, t: number) => { rect.push(new THREE.Vector4(x0, x1, z0, z1)); top.push(t); };
  add(B.haus.x0, B.haus.x1, B.haus.z0, B.haus.z1, B.haus.traufe + 3.2);
  for (const n of B.nachbarn) add(n.x0, n.x1, n.z0, n.z1, n.traufe + 3.2);
  add(B.werkstatt.x0, B.werkstatt.x1, B.werkstatt.z0, B.werkstatt.z1, 5.5);
  return { rect, top };
}

const VS = /* glsl */`
#define DACH 6
attribute vec4 aSaat;
attribute vec2 aEcke;
attribute float aArt;
uniform vec3 uCam;
uniform float uZeit, uK;
uniform vec3 uKasten;
uniform vec2 uWind;
uniform vec4 uDach[DACH];
uniform float uDachTop[DACH];
varying vec2 vUv;
varying float vA;
varying float vArt;
vec2 zufall(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
void main() {
  vUv = aEcke; vArt = aArt;
  vec3 c; vec3 p; float a = 1.0;
  if (aArt < 0.5) {
    // Streifen: fällt schräg mit dem Wind, Position läuft im Kasten um die Kamera um
    float tempo = 9.0 + aSaat.w * 4.5;
    vec3 q = aSaat.xyz * uKasten;
    q.y -= uZeit * tempo; q.xz += uWind * (uZeit * tempo);
    vec3 mitte = uCam + vec3(0.0, uKasten.y * 0.22, 0.0);
    vec3 rel = mod(q - mitte + uKasten * 0.5, uKasten) - uKasten * 0.5;
    c = mitte + rel;
    vec3 achse = normalize(vec3(-uWind.x, 1.0, -uWind.y));
    vec3 zurKamera = uCam - c; float dist = length(zurKamera);
    vec3 seite = normalize(cross(achse, zurKamera / max(dist, 1e-3)));
    float len = 0.40 + aSaat.w * 0.5;
    p = c + achse * (aEcke.y * len) + seite * (aEcke.x * 0.008 * (1.0 + dist * 0.07));
    a *= smoothstep(0.7, 2.4, dist) * (1.0 - smoothstep(uKasten.x * 0.36, uKasten.x * 0.5, length(rel.xz)));
    a *= step(-0.3, c.y) * (0.55 + 0.45 * aSaat.x);
  } else {
    // Spritzer: kleiner Ring am Boden, wächst und verblasst; nach jedem Durchlauf an neuer Stelle
    float t = uZeit * (1.8 + aSaat.w * 1.4) + aSaat.z * 9.0;
    float ph = fract(t);
    vec2 s = vec2(uKasten.x, uKasten.z) * 0.62;
    vec2 q = zufall(aSaat.xy + floor(t) * 0.173) * s;
    vec2 rel = mod(q - uCam.xz + s * 0.5, s) - s * 0.5;
    c = vec3(uCam.x + rel.x, 0.035, uCam.z + rel.y);
    float r = 0.03 + ph * 0.10;
    p = c + vec3(aEcke.x * r, 0.0, (aEcke.y * 2.0 - 1.0) * r);
    a *= (1.0 - ph) * (1.0 - smoothstep(s.x * 0.36, s.x * 0.5, length(rel))) * step(uCam.y, 6.0);
  }
  for (int i = 0; i < DACH; i++) {
    vec4 d = uDach[i];
    if (c.x > d.x && c.x < d.y && c.z > d.z && c.z < d.w && c.y < uDachTop[i]) a = 0.0;
  }
  vA = a * uK;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const FS = /* glsl */`
precision mediump float;
uniform vec3 uFarbe;
varying vec2 vUv;
varying float vA;
varying float vArt;
void main() {
  float a;
  if (vArt < 0.5) {
    // quer weich, unten (Tropfenkopf) kräftiger als oben
    a = vA * (1.0 - abs(vUv.x)) * (0.25 + 0.75 * (1.0 - vUv.y)) * 0.62;
  } else {
    float d = length(vec2(vUv.x, vUv.y * 2.0 - 1.0));
    a = vA * smoothstep(0.5, 0.78, d) * (1.0 - smoothstep(0.84, 1.0, d)) * 0.7;
  }
  if (a < 0.004) discard;
  gl_FragColor = vec4(uFarbe, a);
  #include <colorspace_fragment>
}`;

/** Baut den Regen. Kasten 22 × 14 × 22 m um die Kamera, 1400 Rechtecke = 2800 Dreiecke, ein Zeichenaufruf. */
export function createRain(): RainApi {
  const n = REGEN_STREIFEN + REGEN_SPRITZER; const r = rng(77);
  const saat = new Float32Array(n * 4 * 4), ecke = new Float32Array(n * 4 * 2), art = new Float32Array(n * 4);
  const pos = new Float32Array(n * 4 * 3); const idx = new Uint16Array(n * 6);
  const EX = [-1, 1, 1, -1], EY = [0, 0, 1, 1];
  for (let i = 0; i < n; i++) {
    const a = r(), b = r(), c = r(), d = r();
    for (let k = 0; k < 4; k++) {
      const v = i * 4 + k;
      saat[v * 4] = a; saat[v * 4 + 1] = b; saat[v * 4 + 2] = c; saat[v * 4 + 3] = d;
      ecke[v * 2] = EX[k]!; ecke[v * 2 + 1] = EY[k]!; art[v] = i < REGEN_STREIFEN ? 0 : 1;
    }
    idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSaat', new THREE.BufferAttribute(saat, 4));
  geo.setAttribute('aEcke', new THREE.BufferAttribute(ecke, 2));
  geo.setAttribute('aArt', new THREE.BufferAttribute(art, 1));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const d = daecher();
  while (d.rect.length < 6) { d.rect.push(new THREE.Vector4(0, 0, 0, 0)); d.top.push(0); }
  const m = mat('regen', () => new THREE.ShaderMaterial({
    uniforms: {
      uCam: { value: new THREE.Vector3() }, uZeit: { value: 0 }, uK: { value: 0 }, uKasten: { value: new THREE.Vector3(22, 14, 22) },
      uWind: { value: new THREE.Vector2(0.14, 0.05) }, uFarbe: { value: new THREE.Color(0.8, 0.86, 0.93) },
      uDach: { value: d.rect.slice(0, 6) }, uDachTop: { value: d.top.slice(0, 6) },
    },
    vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, fog: false, toneMapped: false,
  }));
  const mesh = new THREE.Mesh(geo, m);
  mesh.name = 'regen'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.renderOrder = 900;
  mesh.userData.keep = true; mesh.visible = false; mesh.matrixAutoUpdate = false;
  const u = m.uniforms as Record<string, { value: any }>;
  return {
    mesh,
    update(cam, staerke, farbe, zeit) {
      mesh.visible = staerke > 0.01;
      if (!mesh.visible) return;
      u.uCam!.value.set(cam.x, cam.y, cam.z); u.uK!.value = staerke; u.uZeit!.value = zeit % 3600; (u.uFarbe!.value as THREE.Color).copy(farbe);
    },
  };
}
