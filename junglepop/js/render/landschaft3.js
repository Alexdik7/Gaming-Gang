// Alle 20 Karten nach den Zeichnungen 55 bis 64 und 81 bis 90: Der Boden ist das Bild selbst (assets/boden/<id>.webp, vorbereitet von tools/karten-bilder.py),
// Pflanzen am Rand stehen als 3D-Modelle davor. Rundherum liegt <id>-rand.webp, damit auf keinem Bildschirm ein Rand zu sehen ist.
// Teile des Bildes, die vor den Gelees liegen müssen (Schneckenhaus, Brücken), sind als Umriss ausgeschnitten und liegen an derselben Bildstelle näher an der Kamera.
import * as THREE from 'three';
import { Kit } from './kit.js';
const pi = Math.PI, sin = Math.sin, cos = Math.cos, X0 = -430, Y0 = -330, GW = 1860, GH = 1230, KW = 1000, KH = 560;
const HERBST = ['#c8361f', '#e8641f', '#f59a22', '#ffc53a'], ROT = ['#7a160e', '#b92c18', '#e04a22'], KUPFER = ['#a03c0e', '#dc6218', '#ff9a30'], GOLD = ['#b8660c', '#ec971c', '#ffca44'], GRUEN = ['#0f5a26', '#1f8a34', '#3fae3e', '#74cf4a'], ZW = { rosa: ['#ff9ecb', '#ffc0de', '#f57db4'], minze: ['#8fe3c8', '#b8f3de', '#6fcfb2'], lachs: ['#ffa98a', '#ffc7ad', '#f58d6e'] };
HERBST.rippe = GOLD.rippe = '#ffe08a'; ROT.rippe = '#ff8a4a'; KUPFER.rippe = '#ffc05a'; GRUEN.rippe = '#9ade5a'; const NACHT = ['#0b2b36', '#14505c', '#1d7076', '#3f9c94']; NACHT.rippe = '#d8c25a'; const SCHNEE = ['#2f7a5a', '#8fc4d8', '#dff2ff', '#ffffff'], STEPPE = ['#4f7a14', '#7fa51e', '#b4c62c', '#e2d23c']; SCHNEE.rippe = '#ffffff'; STEPPE.rippe = '#f4e88a'; const PILZLAUB = ['#0a4a5a', '#0f7a86', '#1fa8a0', '#6fe0c0'], GLUTLAUB = ['#6a1410', '#a82018', '#e0401e', '#ff8a3a'], KRISTALL = ['#2c2270', '#4a3aa8', '#7a62dc', '#b9a4ff']; PILZLAUB.rippe = '#b98cff'; GLUTLAUB.rippe = '#ffc05a'; KRISTALL.rippe = '#e8dcff';
// tor = Eingang, laub/tief/blume = Farben des Blätterbogens, holz = Farben des Ausgangs
// strom = fließende Stellen [x, y, rx, ry, Weite nach unten] in Karteneinheiten, glut = Lava statt Wasser, teich = nur in dieser Ellipse bewegt sich etwas, wellen: 2 = Wasser neben Grün, 3 = auch dunkles Moor
export const LOOK3 = {
  lichtung: { grund: '#5a9a1c', tor: 'laub', laub: GRUEN, tief: '#12491f', blume: '#ff3b57', luft: 'samen' },
  strand: { grund: '#ecc277', tor: 'laub', laub: GRUEN, tief: '#12491f', blume: '#ff3b57', wellen: 2 },
  dorf: { grund: '#5f9c1a', tor: 'laub', laub: GRUEN, tief: '#12491f', blume: '#ffb52a', licht: [[42, 140], [66, 140], [505, 62], [533, 62], [232, 500], [260, 500], [720, 398], [748, 398]] },
  fluss: { grund: '#5ea021', tor: 'laub', laub: GRUEN, tief: '#12491f', blume: '#4f8dff', wellen: 2 },
  tempel: { grund: '#7c9a1e', tor: 'laub', laub: GRUEN, tief: '#23461a', blume: '#ff5a3a', luft: 'laub' },
  pilz: { grund: '#0f7a66', tor: 'laub', laub: PILZLAUB, tief: '#06343a', blume: '#d08aff', luft: 'samen', zaun: ['#8a5ac8', '#6a3fa8', '#4a2a80', '#c79bff'] },
  wasserfall: { grund: '#5ea31c', tor: 'laub', laub: GRUEN, tief: '#0f4630', blume: '#ffffff', wellen: 2, strom: [[555, 60, 90, 95, .05], [555, 470, 70, 190, .028]] },
  vulkan: { grund: '#5a2f33', tor: 'laub', laub: GLUTLAUB, tief: '#2a1012', blume: '#ff9a2a', glut: 1, strom: [[405, 360, 95, 220, .024], [612, 360, 85, 220, .024]], zaun: ['#6a4a48', '#4a3034', '#2c1a1e', '#a8786a'] },
  sumpf: { grund: '#3f5a22', tor: 'laub', laub: GRUEN, tief: '#0c2a1a', blume: '#a86ad8', wellen: 3, licht: [[138, 37], [872, 45], [71, 501], [925, 523]] },
  hoehle: { grund: '#584394', tor: 'laub', laub: KRISTALL, tief: '#1c1244', blume: '#ff8ae6', wellen: 2, teich: [1000, 168, 300, 150], zaun: ['#8a78d8', '#6a58b8', '#463a88', '#c8b8ff'] },
  schnecke: { grund: '#86c81e', tor: 'laub', laub: GRUEN, tief: '#12491f' },
  zucker: { grund: '#f3cf92', tor: 'zucker', zaun: ['#ff9fc2', '#fff3ec', '#ff6f9f', '#ffd9e6'] },
  brezel: { grund: '#8f9410', tor: 'laub', laub: HERBST, tief: '#5a2410', blume: '#ffd84a' },
  weiche: { grund: '#8ccb12', tor: 'laub', laub: GRUEN, tief: '#12491f', blume: '#ff6fc0' },
  piraten: { grund: '#f2c878', tor: 'laub', laub: GRUEN, tief: '#12491f', wellen: 1 },
  maulwurf: { grund: '#1c5a34', tor: 'laub', laub: NACHT, tief: '#071c1e', blume: '#b98cff', licht: [[253, 92], [585, 220], [988, 290], [245, 412], [617, 452], [932, 582]].map(([x, y]) => [x / 1.4, y / 1.407]) },
  gletscher: { grund: '#a4c8f6', tor: 'laub', laub: SCHNEE, tief: '#274a78', blume: '#ff4a5a', luft: 'schnee', zaun: ['#b9773b', '#96592a', '#e8f4ff', '#ffffff'] },
  winde: { grund: '#e0a41a', tor: 'laub', laub: STEPPE, tief: '#4a4a10', blume: '#ff8a3a', luft: 'samen', scheiben: [[715, 415, 74, 1.5]] },
  wipfel: { grund: '#157a80', tor: 'laub', laub: GRUEN, tief: '#0c3f36', blume: '#ff7ad0', luft: 'laub' },
  fabrik: { grund: '#7fdcd6', tor: 'laub', laub: GRUEN, tief: '#12491f', blume: '#ffc52e', luft: 'blasen', zaun: ['#ffc83a', '#e09a1a', '#b9c4cc', '#fff0a8'], scheiben: [[393, 387, 76, -.5], [630, 387, 76, .42], [865, 387, 76, -.46]], kessel: [[393, 387, '#ff5a9a'], [630, 387, '#b6ff3a'], [865, 387, '#c86aff']] },
};
// Bilder laden: einmal geholt bleiben die letzten drei im Speicher
// Wasser in der Zeichnung bewegt sich leicht: Nur blaue Stellen werden verschoben und glitzern, Sand und Schiff bleiben stehen
const wellen = (m, wt, L) => { const g = L.glut ? 1 : 0, z = L.wellen > 1, S = L.strom || [], T = L.teich, nr = `${g}${L.wellen}${JSON.stringify([S, T])}`; m.onBeforeCompile = s => { s.uniforms.wt = wt; s.fragmentShader = `uniform float wt;
float wo(vec4 c) { return ${g ? 'smoothstep(.42, .66, c.r - c.b * 2.4) * smoothstep(.05, .14, c.g)' : z ? `smoothstep(.004, .03, min(c.g, c.b * 1.25) - c.r * 1.12) * smoothstep(${L.wellen > 2 ? '.24, .34' : '.4, .54'}, c.b / max(c.g, .001))` : 'smoothstep(.04, .2, c.b - c.r)'}; }\n` + s.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 a0 = texture2D(map, vMapUv); vec2 q = vMapUv * vec2(1., .56) * WEIT; vec2 d = vec2(sin(q.y * 52. + wt * 1.25) + sin(q.x * 37. - wt * .9), cos(q.x * 46. + wt * 1.05) + sin(q.y * 61. + wt * .75)) * .0021 / WEIT; vec2 o = vec2((vMapUv.x - .5) * WEIT * 1000. + 500., (.5 - vMapUv.y) * HOCH * 560. + 280.); float w0 = wo(a0)${T ? ` * (1. - smoothstep(.96, 1., length((o - vec2(${T[0]}., ${T[1]}.)) / vec2(${T[2]}., ${T[3]}.))))` : ''}, fl = 0.;
  vec4 a1 = texture2D(map, vMapUv + d * w0);
  ${S.map(([x, y, a, b, w]) => `fl += ${w.toFixed(3)} * (1. - smoothstep(.72, 1., length((o - vec2(${x.toFixed(1)}, ${y.toFixed(1)})) / vec2(${a.toFixed(1)}, ${b.toFixed(1)}))));`).join(' ')}
  if (fl > 0.) { float f1 = fract(wt * .55), f2 = fract(f1 + .5), zf = abs(f1 * 2. - 1.); vec4 s1 = texture2D(map, vMapUv + d + vec2(0., (f1 - .5) * fl)), s2 = texture2D(map, vMapUv + d + vec2(0., (f2 - .5) * fl)); s1 = mix(a1, s1, wo(s1)); s2 = mix(a1, s2, wo(s2)); a1 = mix(s1, s2, zf); }
  float n = w0 * wo(a1); diffuseColor *= mix(a0, a1, n); diffuseColor.rgb *= 1. + n * ${g ? '.16 * sin(q.x * 14. + q.y * 9. + wt * 2.1)' : '.1 * sin(q.x * 90. + sin(q.y * 70. + wt) * 2. + wt * 1.6)'};
#endif`.replaceAll('WEIT', m.weit.toFixed(3)).replaceAll('HOCH', (m.hoch || 1).toFixed(3))); }; m.customProgramCacheKey = () => 'wellen' + m.weit + nr; };
const DA = new Map(), LADE = new Map();
const hol = async n => { const i = new Image(); i.src = new URL(`../../assets/boden/${n}.webp`, import.meta.url).href; await i.decode(); return i; };
export const bodenDa = M => !M.bild || DA.has(M.id);
export function ladeBoden(M) {
  if (bodenDa(M)) return Promise.resolve(true); if (LADE.has(M.id)) return LADE.get(M.id);
  const p = Promise.all([hol(M.id), hol(M.id + '-rand')]).then(b => { DA.set(M.id, b); while (DA.size > 3) DA.delete(DA.keys().next().value); return true; }, () => false).finally(() => LADE.delete(M.id)); LADE.set(M.id, p); return p;
}
// Hinweis beim Setzen: Wo Wasser-Affen hin dürfen, leuchtet das Wasser grünlich. Für Land-Affen färben sich Wasser, Lava und Abgrund rötlich. an = 1, 0 oder -1 (view.js)
function platzHinweis(st, M) {
  if (!M.nass && !M.lava && !M.abgrund) return null; const Z = 8, w = KW / Z + 1, h = KH / Z + 1, D = new Uint8Array(w * h * 4), B = v => Math.max(0, Math.min(255, 127.5 + v * 2)), f = M.abgrund ? M.glut : M.tief;
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const d = f(i * Z, j * Z); D[k] = B(-d); D[k + 1] = d < 20 ? B(M.path.dist(i * Z, j * Z) - 38) : 255; }
  const t = new THREE.DataTexture(D, w, h); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(KW, KH), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: t }, an: { value: 0 }, t: st.wt }, vertexShader: 'varying vec2 u; void main(){ u = vec2(uv.x, 1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D m; uniform float an, t; varying vec2 u; void main(){ vec4 q = (texture2D(m, (u * vec2(${w - 1}., ${h - 1}.) + .5) / vec2(${w}., ${h}.)) - .5) * 127.5; vec2 e = min(u, 1. - u) * vec2(${KW}., ${KH}.); float r = min(e.x, e.y), d = q.r, w = smoothstep(-1.5, .5, q.g) * smoothstep(-1., 1.5, d) * smoothstep(2., 34., r); if (an < 0.) { gl_FragColor = vec4(.8, .2, .26, w * -an * .4); return; }
 float z = smoothstep(16., 30., r), g = smoothstep(17., 21., d) * step(6., q.g) * z, l = z * (1. - smoothstep(.8, 2.4, abs(d - 20.))) * w * .85; gl_FragColor = vec4(mix(vec3(.62, 1., .66), vec3(1.), l), max(g * (.26 + .08 * sin(t * 5.)), l) * an); }` })); m.rotation.x = -pi / 2; m.position.set(KW / 2, .25, KH / 2); m.renderOrder = -4; m.visible = false; st.land.add(m); return m;
}
export function bildBoden(st, M) {
  st.groundCanvas = null; const land = st.land, grund = new THREE.Color(LOOK3[M.id].grund), E = [[KW, KH, KW / 2, KH / 2, 0], [GW, GH, X0 + GW / 2, Y0 + GH / 2, -.6]].map(([w, h, x, y, t]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: grund, toneMapped: false })); m.rotation.x = -pi / 2; m.position.set(x, t, y); if (LOOK3[M.id].wellen || LOOK3[M.id].glut) { m.material.weit = w / KW; m.material.hoch = h / KH; wellen(m.material, st.wt, LOOK3[M.id]); } land.add(m); return m; });
  const male = b => b.forEach((i, k) => { const t = new THREE.Texture(i), m = E[k].material; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; m.map = t; m.color.set('#fff'); m.needsUpdate = true; if (!k) for (const s of st.dreh) { s.material.map = t; s.material.needsUpdate = s.visible = true; } });
  st.see = platzHinweis(st, M); E[0].material.side = THREE.DoubleSide; const T = (TEIL[M.id] || []).map(t => ausschnitt(land, E[0].material, t)); st.haus = M.mitte && !M.strudel ? T[0] : null; st.dreh = (LOOK3[M.id].scheiben || []).map(s => scheibe(land, s)); st.rad = M.strudel ? windrad(land, E[1].material) : null; st.band = M.takt ? foerderband(land, M) : null; st.luft = LOOK3[M.id].luft; st.kessel = (LOOK3[M.id].kessel || []).map(([x, y, c]) => [x / 1.4, y / 1.407, c]); st.hebel = M.hebel ? hebel(land, E[1].material, M) : null; st.lichter = LOOK3[M.id].licht || null;
  const hole = () => ladeBoden(M).then(ok => { if (st.land !== land) return; if (ok) male(DA.get(M.id)); else setTimeout(() => st.land === land && hole(), 3000); });
  if (DA.has(M.id)) male(DA.get(M.id)); else hole();   // noch nicht da: Grundfarbe zeigen und nachreichen, bei schlechtem Netz noch einmal versuchen
}
export const drin = ([x, y]) => x > 0 && y > 0 && x < KW && y < KH;
// Umrisse in Karteneinheiten (x, y, x, y, …). fuss = Bodenlinie: Was davor steht, verdeckt das Teil. Ohne fuss liegt es wie ein Deck über dem Weg
const TEIL = {
  schnecke: [{ fuss: 308, p: [507.1,318,494.6,321.6,480.4,320.2,464.3,312.7,450,298.5,441.1,280.7,439.3,264.7,442,248.7,449.1,232.7,462.5,217.6,478.6,208.8,496.4,205.2,514.3,206.1,532.1,209.3,548.2,215.9,562.5,226.5,571.4,238.1,579.3,257.3,581.4,277.2,579.3,294.9,575.7,312.7,573.6,317,565.7,310.6,565.7,302.7,562.1,292.8,555,285,544.3,280.7,533.6,282.1,522.9,289.2,517.1,298.5,515,307,514.3,313.4,510,317.7] }],
  brezel: [[255,355.3,256.4,350.9,261.6,349.1,264.3,350,278.6,334.9,300,313.6,317.9,297.6,334.8,286.4,335.7,280.7,341.1,277.7,346.4,279.8,348.6,285.2,347.3,288.7,360.7,299.4,378.2,316.6,383,315.4,388.4,318.9,390.7,325.1,389.3,332.2,383,337.6,379.5,332.2,360.7,345.6,342.9,361.5,325,380.2,311.6,395.3,312.9,402.4,304.5,408.3,298.2,404.2,296.4,397.1,282.1,383.8,266.1,369.5,260.7,368.7,256.2,363.3], [433,179.4,435.7,174.5,440.2,172.7,444.6,173.8,460.7,159.9,475.9,146.6,475.9,139.5,482.1,134.5,488.4,136.8,490.2,143,507.1,158.1,526.8,176.8,542.9,192.8,553.6,204.7,558,204,563.4,208.8,563.9,216.8,558.9,223.9,554.5,223,541.1,234.5,525,250.5,524.1,258.5,517,262.6,509.8,259.4,508,252.3,489.3,234.5,471.4,215.9,455.4,199.9,443.8,189.2,435.7,188.3], [604.5,338.5,606.2,333.1,611.6,331.3,617,332.2,635.7,320.7,660.7,308.2,683.9,297.6,700.4,291.7,701.8,287.5,706.8,285.7,712.5,288.7,713.8,295.8,714.3,299.4,725,318,733,333.1,737.5,332.8,742,336.7,743.2,342.9,741.1,350.9,733.9,354.4,730.4,349.1,707.1,357.1,683.9,367.8,666.1,377.5,651.8,387.3,651.8,392.6,641.1,398.9,633.9,394.4,633,384.6,621.4,366,610.7,348.2,607.1,346.4]].map(p => ({ p })),
};
for (const [f, ...p] of [   // Tunnel: Bodenlinie, dann der Umriss in Bildpunkten. Wo Gelees vorn hinein- oder herauslaufen, bleibt die Öffnung frei
  [178, 262, 178, 256, 145, 244, 120, 237, 96, 240, 76, 247, 64, 247, 52, 268, 48, 275, 38, 300, 28, 340, 30, 352, 42, 385, 62, 398, 82, 404, 120, 398, 150, 378, 178],
  [291, 605, 291, 600, 250, 585, 242, 568, 226, 569, 200, 580, 186, 578, 177, 600, 175, 612, 162, 635, 155, 654, 161, 652, 172, 675, 176, 695, 186, 712, 200, 728, 216, 740, 232, 744, 262, 722, 291],
  [357, 1005, 357, 1000, 318, 985, 308, 970, 295, 970, 270, 978, 260, 980, 247, 1000, 245, 1012, 237, 1022, 238, 1030, 243, 1050, 238, 1068, 246, 1080, 238, 1110, 240, 1130, 250, 1142, 270, 1150, 300, 1148, 325, 1112, 360],
  [474, 262, 474, 258, 445, 240, 435, 230, 418, 232, 395, 240, 385, 240, 372, 262, 368, 275, 355, 300, 347, 330, 350, 355, 365, 385, 380, 398, 400, 396, 440, 368, 474, 351, 472, 353, 440, 346, 420, 336, 407, 318, 400, 300, 401, 286, 410, 277, 425, 273, 445, 276, 468],
  [518, 628, 518, 626, 490, 610, 478, 601, 462, 603, 445, 610, 432, 610, 420, 635, 410, 650, 398, 675, 390, 700, 395, 725, 408, 755, 422, 768, 445, 766, 480, 735, 518, 718, 516, 723, 490, 718, 465, 706, 449, 690, 442, 672, 443, 656, 453, 646, 470, 641, 490, 645, 514],
  [652, 945, 652, 942, 620, 925, 608, 916, 590, 918, 570, 926, 560, 925, 545, 950, 540, 965, 525, 990, 516, 1015, 522, 1040, 532, 1062, 548, 1076, 570, 1074, 590, 1068, 620, 1062, 652]]) (TEIL.maulwurf ||= []).push({ fuss: f / 1.407, p: p.map((v, i) => v / (i % 2 ? 1.407 : 1.4)) });
TEIL.winde = [{ fuss: 273.6, p: [423.6,106.6,430.7,113.7,428.6,126.5,451.4,150.0,465.0,170.6,464.3,186.2,461.4,197.6,465.7,210.4,480.0,207.5,490.0,226.0,492.9,241.6,480.0,255.9,467.9,264.4,457.1,274.3,442.9,280.0,428.6,285.7,400.0,282.9,385.7,270.1,380.0,257.3,378.6,234.5,389.3,217.5,400.0,213.2,402.9,200.4,392.1,188.3,390.0,172.0,404.3,150.0,418.6,126.5,416.4,113.7] }];   // Turm des Windrads, dahinter läuft ein Weg vorbei
TEIL.wipfel = [{ p: [428.6,170.6,444.3,180.5,447.1,176.3,457.1,176.3,460.7,186.9,502.1,223.9,504.3,220.3,515.7,220.3,519.3,236.7,559.3,270.8,562.9,269.4,571.4,270.1,575.7,282.2,607.1,306.3,558.6,360.3,541.4,345.4,537.1,346.8,523.6,345.4,520.0,328.4,492.9,305.6,482.1,298.5,480.0,302.1,468.6,301.4,465.7,284.3,428.6,255.9,424.3,254.4,421.4,258.7,410.7,257.3,408.6,245.2,400.0,234.5] }];   // obere Hängebrücke, darunter läuft der zweite Weg durch
// Runde Stelle der Zeichnung, die sich dreht (Strudel, Kessel): dieselbe Bildstelle auf einer Scheibe mit weichem Rand
function scheibe(land, [px, py, pr, v]) {
  const x = px / 1.4, y = py / 1.407, P = [0, 0, 0], U = [x / KW, 1 - y / KH], F = [1, 1, 1, 1], I = [], N = 32; for (const [i, q, a] of [[0, .5, 1], [1, .76, 1], [2, 1, 0]]) for (let k = 0; k < N; k++) { const w = k / N * 2 * pi, X = cos(w) * q * pr / 1.4, Z = sin(w) * q * pr / 1.407, z = 1 + i * N + k, n = 1 + i * N + (k + 1) % N; P.push(X, 0, Z); U.push((x + X) / KW, 1 - (y + Z) / KH); F.push(1, 1, 1, a); if (i) I.push(z - N, n, z, z - N, n - N, n); else I.push(0, n, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(F, 4)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false, toneMapped: false })); m.position.set(x, .25, y); m.renderOrder = -1; m.visible = false; m.tempo = v; land.add(m); return m;
}
// Flügel des Windrads aus der Zeichnung (liegen wie der Hebel im verdeckten Teil des Randbilds), drehen sich um die Nabe
const FLUEGEL = [631,243,634,226,657,169,657,159,662,153,669,153,672,162,698,181,703,179,710,184,710,192,704,197,698,198,652,242,649,249,716,257,721,253,728,257,728,265,722,270,711,301,709,309,704,314,697,313,692,306,646,271,640,268,635,272,619,338,615,346,607,348,601,341,573,328,567,327,563,320,565,313,572,310,617,265,622,262,607,257,548,249,543,252,536,248,536,240,541,237,546,237,553,208,551,200,555,193,564,193,569,198,622,235,627,243];
function windrad(land, mat) {
  const V = [], P = [], U = []; for (let i = 0; i < FLUEGEL.length; i += 2) { const x = FLUEGEL[i], y = FLUEGEL[i + 1], Y = (255 - y) / 1.4; V.push(new THREE.Vector2(x, y)); P.push((x - 635) / 1.4, Y * .53, -Y * .848); U.push((600 + x - 530) / 1302, 1 - (400 + y - 145) / 858); }
  const g = new THREE.BufferGeometry(), t = 92.4; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(THREE.ShapeUtils.triangulateShape(V, []).flat()); mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.position.set(453.6, t * .449 + 5, 273.6 - t * .719 + 3.2); land.add(m); return m;
}
// Laufendes Förderband: ein Streifen aus Platten auf dem Weg, dazu die Signallampen an den Rohren
function foerderband(land, M) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#4b4957'; x.fillRect(0, 0, 64, 32); x.fillStyle = '#5a5867'; x.fillRect(0, 20, 64, 7); x.fillStyle = '#67657a'; x.fillRect(0, 26, 64, 2); x.fillStyle = '#2c2a35'; x.fillRect(0, 28, 64, 4); x.fillStyle = '#403e4b'; x.fillRect(0, 0, 64, 5); const q = x.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, 'rgba(24,20,34,.75)'); q.addColorStop(.14, 'rgba(24,20,34,0)'); q.addColorStop(.86, 'rgba(24,20,34,0)'); q.addColorStop(1, 'rgba(24,20,34,.75)'); x.fillStyle = q; x.fillRect(0, 0, 64, 32);
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const W = M.path, mat = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide });
  W.teile.forEach((p, w) => { const P = [], U = [], I = [], a = {}, b = {}, tu = p.tun[0], von = tu && tu[0] < 0 ? tu[1] : -420, bis = tu && tu[0] > 0 ? tu[0] : p.len + 420; for (let s = von; ; s = Math.min(bis, s + 6)) {
    const z = Math.max(1, Math.min(p.len - 1, s)); if (!(w && W.kan(W.ab[w] + z) !== W.ab[w] + z)) { p.at(z - 1, a); p.at(z + 1, b); const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, dx = (b.x - a.x) / l, dy = (b.y - a.y) / l, X = (a.x + b.x) / 2 + dx * (s - z), Y = (a.y + b.y) / 2 + dy * (s - z), n = P.length / 3; P.push(X - dy * 20.6, .3 - w * .06, Y + dx * 20.6, X + dy * 20.6, .3 - w * .06, Y - dx * 20.6); U.push(0, s / 24, 1, s / 24); if (n && s - 7 < (P.s ?? s)) I.push(n - 2, n - 1, n, n - 1, n + 1, n); P.s = s; } if (s >= bis) break; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); land.add(new THREE.Mesh(g, mat)); });
  const L = new THREE.MeshBasicMaterial({ color: '#3ad84a', toneMapped: false }), O = [[92, 54, 8], [92, 367, 8], [766, 250, 4]].map(([x, y, h]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(11, 20, 14), L); m.position.set(x, h + 11, y); land.add(m); return [x, y, h + 11]; }); return { t, L, O, z: 0 };
}
const GR_AN = new THREE.Color('#3ad84a'), RO_AN = new THREE.Color('#ff3a2a');
// v = Punkte je Sekunde, eil = Eilgang
export function bandlauf(B, v, eil, dt) { B.z = (B.z + v * dt / 24) % 1; B.t.offset.y = -B.z; B.L.color.copy(eil ? RO_AN : GR_AN); }
// Weichenhebel: Stab und Knauf aus der Zeichnung (liegen im verdeckten Teil des Randbilds), drehbar um den Fuß
const STAB = [226, 262, 220, 244, 229, 214, 229, 193, 217, 187, 210, 172, 213, 156, 224, 145, 238, 143, 251, 149, 259, 163, 258, 178, 250, 189, 243, 193, 243, 214, 236, 242, 234, 258];
function hebel(land, mat, M) {
  const [fx, fy] = [230, 254], V = [], P = [], U = []; for (let i = 0; i < STAB.length; i += 2) { const x = STAB[i], y = STAB[i + 1], X = (x - fx) / 1.4, t = (fy - y) / 1.407; V.push(new THREE.Vector2(x, y)); P.push(X, t * .449, -t * .719); U.push((600 + x - 196) / 1302, 1 - (400 + y - 134) / 858); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(THREE.ShapeUtils.triangulateShape(V, []).flat()); mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.position.set(fx / 1.4, 6, fy / 1.407 + 3.5); land.add(m); return { m, w: null, v: 0 };
}
const BLICK = new THREE.Vector3(0, .848, .53);
// soll = 0 oben herum, 1 unten herum. Der Hebel schwingt federnd um
export function drehe(m, dt, v) { m.w = (m.w || 0) - dt * v; m.quaternion.setFromAxisAngle(BLICK, m.w); }
export function stelle(H, soll, dt) { const z = soll ? -.62 : .5; if (H.w == null) H.w = z; const d = Math.min(dt, .05); H.v += ((z - H.w) * 260 - H.v * 15) * d; H.w += H.v * d; H.m.quaternion.setFromAxisAngle(BLICK, H.w); }
// Gelees werden am Tunnel kleiner, bevor sie verschwinden. 1 = normal
export const tunnel = (P, s) => { if (P.wirbel) return Math.min(1, .2 + .8 * (P.wirbel > 0 ? P.bis(s) - s : s - P.von(s)) / 60); for (const [a, b] of P.tun) { const d = s <= a ? a - s : s >= b ? s - b : 0; if (d < 24) return .42 + .58 * d / 24; } return 1; };
// Wandernder Erdhaufen über einem Gelee, das gerade unter der Erde läuft
export const ERDE = { erde(k) { k.ball(0, '#7d4c28', [0, -2, 0], [21, 9, 16], { col2: '#96602f' }); k.ball(0, '#8f5a2e', [1, 2, -1], [15, 12.5, 12], { col2: '#a9733c' }); for (const [x, h, y, r] of [[-13, 4, 8, 5], [2, 4, 13, 5.6], [14, 4, 7, 4.6], [-18, 2, -2, 4], [18, 2, -3, 4], [-6, 11, 5, 4.4], [8, 10, 5, 3.8]]) k.ball(0, '#9b6535', [x, h, y], [r, r * .8, r * .9], { col2: '#b17c44' }); } };
export const NAH = [0, 34, 21];   // Versatz zur Kamera (40 Einheiten): Bild an derselben Stelle, aber vor allem, was darunter durchläuft
function ausschnitt(land, mat, { p, fuss }) {
  const V = []; for (let i = 0; i < p.length; i += 2) V.push(new THREE.Vector2(p[i], p[i + 1])); const P = [], U = []; for (const v of V) { const t = fuss ? (fuss - v.y) * .53 : 40; P.push(v.x, .2 + t * .848, v.y + t * .53); U.push(v.x / KW, 1 - v.y / KH); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(THREE.ShapeUtils.triangulateShape(V, []).flat()); const m = new THREE.Mesh(g, mat); land.add(m); return m;
}
// Höhe der Gelees auf einer Brücke an der Wegstelle s, sonst 0
export const hoch = (M, s) => { if (M.bruecke) for (const [a, w] of M.bruecke) { const d = Math.abs(s - a); if (d < w) return M.flach ? .01 : Math.max(.01, 8 * (1 - (d / 55) ** 2)); } return 0; };
// Zuckerwatte-Baum: geringelter Stamm, Wolke aus Kugeln
function watte({ st, k, R, add }, x, y, s, C) {
  for (let i = 0; i < 7; i++) k.cyl(0, i % 2 ? '#fff6ee' : '#ff8fb4', [x + sin(i * .5) * 1.5 * s, (3 + i * 6) * s, y], 6.4 * s, 6 * s, 6.2 * s, { seg: 12 });
  const T = new Kit(1); for (const [a, h, b, r] of [[0, 0, 0, 25], [-20, -5, 5, 17], [20, -4, 4, 18], [-11, 13, 0, 17], [12, 14, -1, 16], [0, -5, 13, 17], [2, 23, -4, 13], [-25, 6, -3, 12], [26, 7, -3, 12]]) T.ball(0, C[(a * 3 + h + r) % 3 | 0] || C[0], [a, h, b], [r, r * .88, r * .9], { col2: C[1], gloss: .12 }); st.sway.push([add(T, x, y, s, 54 * s), R() * 6, .025]);
}
const lutscher = (k, x, y, h, r, a, b) => { k.cyl(0, '#fffaf2', [x, h / 2, y], 2.2, 2.2, h, { seg: 8 }); k.cyl(0, a, [x, h + r * .7, y], r, r, 7, { rot: [pi / 2 - .5, 0, 0], seg: 26, gloss: .8 }); const L = []; for (let i = 0; i < 26; i++) { const u = i / 25, w = u * 4.2 * pi, q = r * (.94 - u * .86), X = cos(w) * q, Y = sin(w) * q; L.push([x + X, h + r * .7 + Y * cos(.5) + 1.9, y - Y * sin(.5) + 3.4]); } k.tube(0, b, L, r * .1, { seg: 48, ring: 5, gloss: .8 }); };
// Zuckerstangen-Bogen am Eingang
const busch = (k, x, h, y, r, C, n = 26, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.4, u = (i + .5) / n, H = 1 - (o.kugel ? 2 : 1.15) * u, q = Math.sqrt(Math.max(0, 1 - H * H)), m = [cos(a) * q, H * .85, sin(a) * q]; k.leaf(0, C[Math.max(0, Math.min(C.length - 1, Math.round((H * .62 + .3 + (i * 7 % 5) * .06) * (C.length - 1))))], [x + m[0] * r * .4, h + m[1] * r * .42, y + m[2] * r * .34], [m[0], m[1] + .12, m[2]], r * (.72 + (i * 7 % 5) * .07), r * .3, { up: [0, 1, 0], bend: .38, seg: 5, ring: 6, rib: C.rippe, ...o }); } };   // dichter Busch aus breiten Blättern
// Laubbogen am Eingang: dahinter ist es dunkel, die Gelees kommen unter den Blättern hervor
function laubtor(S, O) {
  const { k, L, st } = S, d = O(64, 0); k.ball(0, L.tief, [d[0], 2, d[1]], [44, 26, 40]); const G = [[70, -34, 22, 34], [74, 34, 22, 34], [66, 0, 44, 36], [40, -40, 30, 32], [40, 40, 30, 32], [36, 0, 56, 34], [16, -54, 8, 30], [14, 56, 8, 30], [8, -40, 40, 26], [8, 40, 40, 26], [4, -18, 58, 26], [4, 18, 58, 26]]; for (const [u, v, h, r] of G) { const p = O(u, v); busch(k, p[0], h, p[1], r, L.laub === HERBST ? [GOLD, KUPFER, ROT][(v * v + h | 0) % 3] : L.laub, 15, { kugel: 1 }); } for (const [v, h] of [[-46, 30], [50, 26], [4, 74]]) { const q = O(-14, v); S.flower(q[0], q[1], h, 11, L.blume || '#ff3b57'); }
}
function zuckertor({ k }, O) {
  for (const v of [-1, 1]) { const L = []; for (let i = 0; i < 15; i++) { const u = i / 14, w = u * pi * .5; L.push(u < .62 ? [v * 44, u / .62 * 46] : [v * (44 - (1 - cos((u - .62) / .38 * pi * .5)) * 44), 46 + sin((u - .62) / .38 * pi * .5) * 26]); } for (let i = 0; i < 14; i++) { const [a, h] = L[i], [b, j] = L[i + 1], p = O(4 + a * .6, a), q = O(4 + b * .6, b); k.tube(0, i % 2 ? '#ff4f7e' : '#fffaf2', [[p[0], h, p[1]], [q[0], j, q[1]]], 6.6, { seg: 2, ring: 10, gloss: .7 }); } }
  const m = O(4, 0); k.ball(0, '#ff2f52', [m[0], 82, m[1]], 11, { gloss: .9 }); k.tube(0, '#5a8f2a', [[m[0], 91, m[1]], [m[0] + 4, 99, m[1] - 2], [m[0] + 11, 104, m[1] - 3]], 1.5, { seg: 5, ring: 5 });
}
// Hindernisse zum Wegräumen: Bilder aus Zeichnung 91 (assets/boden/hindernisse.webp, 4 × 3 Felder), flach über der Karte mit weichem Schatten. [Feld, Breite, Höhe] im Verhältnis zur längeren Seite
const HIND3 = { stamm: [0, 1, .54], stein: [1, 1, 1], busch: [2, 1, .87], mauer: [3, 1, .41], tempelstein: [4, 1, .83], glutstein: [5, 1, .93], vulkanstein: [6, 1, .92], nebelblume: [7, 1, .91], moorstamm: [8, 1, .52], kristall: [9, 1, .91], geroell: [10, 1, .65] };
let HT = null, SCH = null;
const hindBild = () => { if (!HT) { HT = new THREE.Texture(); HT.colorSpace = THREE.SRGBColorSpace; HT.anisotropy = 4; const los = () => hol('hindernisse').then(i => { HT.image = i; HT.needsUpdate = true; }, () => setTimeout(los, 3000)); los(); const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(10,18,8,.62)'); f.addColorStop(.6, 'rgba(10,18,8,.4)'); f.addColorStop(1, 'rgba(10,18,8,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); SCH = new THREE.CanvasTexture(c); } return HT; };
export function hindernis(land, h, id) {
  const [cx, cy, a, b] = h.e || [(h.r[0] + h.r[2]) / 2, (h.r[1] + h.r[3]) / 2, (h.r[2] - h.r[0]) / 2, (h.r[3] - h.r[1]) / 2], art = id === 'tempel' && h.art === 'stein' ? 'tempelstein' : id === 'vulkan' && h.id > 1 ? 'vulkanstein' : id === 'sumpf' && h.art === 'stamm' ? 'moorstamm' : h.art, [n, w, k] = HIND3[art], B = Math.max(a * 2.12, b * 2.12 / k), G = new THREE.Group(), t = hindBild(), eb = (x, y, mat, o) => { const g = new THREE.PlaneGeometry(x, y), m = new THREE.Mesh(g, mat); m.rotation.x = -pi / 2; m.renderOrder = o; G.add(m); return m; };
  const s = eb(B * 1.16, B * k * 1.1, new THREE.MeshBasicMaterial({ map: SCH, transparent: true, depthWrite: false, toneMapped: false }), -3); s.position.set(3, .3, B * k * .1 + 3); const p = eb(B, B, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), -2); p.position.y = .5; const U = p.geometry.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, (n % 4 + U.getX(i)) / 4, 1 - ((n / 4 | 0) + 1 - U.getY(i)) / 3);
  G.position.set(cx, 0, cy); land.add(G); return G;
}
export const TOR3 = {  zucker: zuckertor, laub: laubtor };
export const BAU3 = {
  schnecke(S) {
    const { k, M } = S;
    rahmen(S, GRUEN); for (const [x, y, h, r, c] of [[-8, 520, 26, 20, '#ff3b57'], [26, 560, 24, 22, '#fff'], [70, 576, 20, 17, '#ff3b57'], [1014, 520, 26, 18, '#fff'], [1020, 70, 30, 16, '#ff3b57'], [330, -14, 22, 12, '#fff'], [860, -10, 24, 13, '#ffb52a'], [470, 582, 18, 14, '#ffb52a']]) S.flower(x, y, h, r, c);
    S.pilz(S, -22, 118, 26, 34, '#e8402f'); S.pilz(S, 10, 142, 13, 18, '#e8402f', '#fff6ea', 5); S.pilz(S, 1026, 420, 24, 32, '#e8402f'); for (const q of [[972, 12, 1], [-14, 40, .9], [1010, 330, .8]]) S.farn(...q);
  },
  zucker(S) {
    const { k, R } = S;
    for (const [x, y, s, c] of [[-46, 176, 1.1, 'lachs'], [-62, 400, 1.2, 'rosa'], [-40, 60, 1.1, 'minze'], [1050, 170, 1.1, 'rosa'], [1062, 396, 1.15, 'minze'], [1044, 40, .9, 'lachs'], [-30, 560, 1.1, 'rosa'], [1032, 566, 1, 'minze']]) watte(S, x, y, s, ZW[c]);
    for (const [x, y, h, r, a, b] of [[-28, 96, 48, 17, '#ff5a8f', '#fff'], [-24, 500, 44, 16, '#5ad0ff', '#fff'], [1026, 98, 46, 17, '#ffc83a', '#ff5a8f'], [1030, 480, 48, 17, '#9a7cff', '#fff'], [330, -12, 34, 13, '#7de0b8', '#fff'], [676, -14, 36, 14, '#ff8a4a', '#fff'], [250, 588, 34, 14, '#ffc83a', '#ff5a8f'], [742, 590, 36, 14, '#5ad0ff', '#fff']]) lutscher(k, x, y, h, r, a, b);
    for (let i = 0; i < 26; i++) { const x = (i * 137) % 1040 - 20, y = i % 2 ? -14 - R() * 22 : 572 + R() * 22; k.ball(0, ['#ff5a8f', '#5ad0ff', '#ffd23a', '#7de0b8', '#9a7cff'][i % 5], [x, 5, y], [8 + R() * 5, 8, 8 + R() * 3], { gloss: .8 }); }
  },
  brezel(S) {
    const { st, k, R, M } = S; rahmen(S, HERBST);
    for (const [x, y, s, b] of [[-34, 96, 1.2, 0], [-40, 330, 1.05, 1], [1040, 100, 1.15, 1], [1046, 330, 1.2, 0], [70, -8, .9, 1], [900, -10, .95, 0]]) herbstbaum(S, x, y, s, b);
    S.pilz(S, 1016, 224, 22, 30, '#e8402f'); S.pilz(S, 1040, 250, 13, 18, '#e8402f', '#fff6ea', 5); S.pilz(S, -20, 214, 20, 28, '#e8402f'); for (const [x, y, r, h] of [[-26, 176, 30, 34], [1030, 446, 30, 30], [420, -22, 26, 24], [452, -16, 14, 14], [560, -26, 32, 30], [-22, 470, 26, 26]]) { S.fels(x, y, r, h, ['#8d8674', '#b7b09a']); k.ball(0, '#8fa02a', [x - r * .15, h * .62, y - 2], [r * .7, h * .38, r * .5], { col2: '#b4c23c' }); }
    // Laub liegt auf der Wiese und unter den Bäumen
    for (let i = 0, n = 0; n < 60 && i < 900; i++) { const x = R() * 1040 - 20, y = R() * 600 - 20, d = Math.min(x, 1000 - x, y, 560 - y); if (S.P.dist(x, y) < 38 || (d > 90 && R() < .8)) continue; n++; const a = R() * 6; k.leaf(0, HERBST[n % 4], [x, 1.4, y], [cos(a), .12, sin(a)], 11 + R() * 6, 4.4, { up: [0, 1, 0], bend: .15, rib: '#ffe08a' }); }
  },
};
// Diese drei Zeichnungen sind bis an den Rand bewachsen: hier kommen nur kleine bewegte Dinge dazu
Object.assign(BAU3, {
  lichtung() {}, strand() {}, dorf() {}, fluss() {}, tempel() {}, pilz() {}, wasserfall() {}, vulkan() {}, sumpf() {}, hoehle() {},
  weiche() {},
  piraten({ st, R, add }) {   // Bojen schaukeln im Wasser
    for (const [x, y, c, s] of [[352, 548, '#ff4a3a', 1.35], [664, 6, '#ff4a3a', 1.25], [590, 556, '#ffb52a', 1.35], [270, 14, '#ffb52a', 1.1]]) { const T = new Kit(1); T.ball(0, c, [0, 5, 0], [12, 8, 11], { gloss: .7 }); T.cyl(0, '#fff6ea', [0, 13, 0], 7, 9.5, 7, { seg: 18 }); T.cyl(0, c, [0, 21, 0], 3.6, 6.6, 10, { seg: 16 }); T.ball(0, '#fff3a8', [0, 29, 0], 4.4, { gloss: .9 }); T.ring(0, '#ffffff', [0, 1.5, 0], 14, .9, { rot: [pi / 2, 0, 0] }); st.sway.push([add(T, x, y, s), R() * 6, .13]); }
  },
  maulwurf() {}, gletscher() {}, winde() {}, wipfel() {},
  fabrik({ k }) { for (const [x, y, h] of [[92, 54, 8], [92, 367, 8], [766, 250, 4]]) { k.cyl(0, '#8f9aa6', [x, h * .5, y], 12.5, 14, h + 4, { seg: 20, gloss: .8 }); k.ring(0, '#ffc83a', [x, h + 4, y], 12, 2.4, { rot: [pi / 2, 0, 0], gloss: .9 }); } },   // Sockel der Signallampen
});
// Büsche rund um die Karte, einzeln leicht bewegt
function rahmen(S, C) { const { st, M, R } = S; for (const [x, y, r] of S.RAND) { if (S.nahTor(M, x, y) || Math.abs(y - 280) > 330) continue; const T = new Kit(1); T.ball(0, C === HERBST ? '#5c5a0c' : C === NACHT ? '#0e3a2a' : '#2f7a14', [0, .8, 4], [r * .78, 1, r * .5], { lo: 1 }); busch(T, 0, 0, 0, r * .8, C === HERBST ? [GOLD, KUPFER, ROT][R() * 3 | 0] : C, 20); st.sway.push([S.add(T, x, y), R() * 6, .03]); } }
function herbstbaum({ st, R, add, k }, x, y, s, gelb) {
  k.tube(0, '#6b4226', [[x, 0, y], [x + 3 * s, 30 * s, y - 2], [x, 62 * s, y - 4]], [11 * s, 6 * s], { seg: 8, ring: 9 }); for (const o of [-1, 1]) k.tube(0, '#6b4226', [[x + 1, 34 * s, y - 2], [x + o * 16 * s, 52 * s, y], [x + o * 24 * s, 66 * s, y]], [5 * s, 2.5 * s], { seg: 6, ring: 7 });
  const T = new Kit(1), C = gelb ? GOLD : ROT; for (let i = 0; i < 46; i++) { const a = i * 2.4, u = (i + .5) / 46, h = 1 - 2 * u, q = Math.sqrt(1 - h * h), n = [cos(a) * q, h * .8, sin(a) * q]; T.leaf(0, C[Math.max(0, Math.min(2, Math.round(h * 1.1 + 1 + (i % 3 - 1) * .3)))], [n[0] * 17, n[1] * 14, n[2] * 14], [n[0], n[1] + .15, n[2]], 27 + R() * 9, 12, { up: [0, 1, 0], bend: .35, seg: 5, ring: 6, rib: C.rippe }); } st.sway.push([add(T, x, y - 4, s, 76 * s), R() * 6, .03]);
}
