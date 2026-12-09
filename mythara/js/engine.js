// MYTHARA – Kern: zwei Ebenen (Pixel-Welt ganzzahlig skaliert + scharfe Oberfläche), Eingabe, Szenen, Ton, Speichern
let joy0 = true; try { joy0 = localStorage.getItem('mythara-ctl') !== 'pad'; } catch { }
export const E = { joy: joy0, S: 4, LW: 240, LH: 400, t: 0, dt: 0, scenes: [], shake: 0, fade: 0, fadeCol: '#05060c' };
const cv = document.getElementById('game'), sx = cv.getContext('2d');
export const world = document.createElement('canvas'), wx = world.getContext('2d');   // Pixel-Welt (logische Auflösung)
export const lightC = document.createElement('canvas'), lx = lightC.getContext('2d'); // Licht (halbe Geräteauflösung, weich)

// Bildgröße: im iPhone-Web-App-Modus meldet innerWidth/innerHeight nach dem Start oft falsche Werte → dort die Bildschirmmaße nehmen
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom) 0';
document.body.appendChild(probe);
function appSize() {
  let w = innerWidth, h = innerHeight; const alone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  if (alone && /iPhone|iPad|iPod/.test(navigator.userAgent) && screen.width) { const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), port = matchMedia('(orientation: portrait)').matches; w = port ? a : b; h = port ? b : a; }
  return [w, h];
}
export function resize() {
  const [cw, ch] = appSize(), dpr = Math.min(3, window.devicePixelRatio || 1), w = Math.round(cw * dpr), h = Math.round(ch * dpr), cs = getComputedStyle(probe);
  E.cssW = cw; E.cssH = ch; cv.width = w; cv.height = h; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  E.land = w > h; E.S = Math.max(1, Math.round(Math.min(w, h) / 248)); E.LW = Math.ceil(w / E.S); const full = Math.ceil(h / E.S);
  E.top = Math.round((parseFloat(cs.paddingTop) || 0) * dpr / E.S); E.bot = Math.round((parseFloat(cs.paddingBottom) || 0) * dpr / E.S);
  // Hochformat: unten ein festes Bedienfeld wie bei einem Handheld; die Spielfläche liegt darüber
  E.deck = E.land ? 0 : 122 + E.bot; E.LH = full - E.deck; E.FH = full;
  world.width = E.LW; world.height = E.LH; lightC.width = Math.ceil(w / 3); lightC.height = Math.ceil(E.LH * E.S / 3);
}
let rz = 0; const relayout = () => { resize(); clearTimeout(rz); rz = setTimeout(() => { resize(); setTimeout(resize, 600); }, 150); };
for (const ev of ['resize', 'orientationchange', 'pageshow']) addEventListener(ev, relayout); document.addEventListener('visibilitychange', relayout); resize(); setTimeout(resize, 300); setTimeout(resize, 1200);

// ---------------------------------------------------------------- Eingabe: Tasten + frei schwebender Stick + A/B/Menü
export const input = { dir: null, held: {}, hit: {}, tap: null, stick: null, btn: {} };
const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyZ: 'a', Enter: 'a', Space: 'a', KeyX: 'b', Escape: 'b', KeyC: 'menu', ShiftLeft: 'b', KeyV: 'select', Tab: 'select' };
const press = k => { if (!input.held[k]) input.hit[k] = true; input.held[k] = true; }, release = k => { input.held[k] = false; };
addEventListener('keydown', e => { const k = KEY[e.code]; if (k) { press(k); e.preventDefault(); } audio.unlock(); });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) release(k); });
export const pressed = k => !!input.hit[k];
// Knöpfe in logischen Koordinaten (werden von ui.js gezeichnet)
export function buttons() {
  const w = E.LW, y = E.LH;
  if (E.land) return { pad: { x: 58, y: y - 62, r: 34 }, a: { x: w - 42, y: y - 74, r: 20 }, b: { x: w - 90, y: y - 44, r: 17 }, menu: { x: w - 34, y: 18, r: 14, pill: 'START' }, select: { x: w - 84, y: 18, r: 14, pill: 'SELECT' } };
  return { pad: { x: 56, y: y + 56, r: 38 }, a: { x: w - 36, y: y + 42, r: 21 }, b: { x: w - 84, y: y + 68, r: 18 }, menu: { x: w / 2 + 26, y: y + 106, r: 14, pill: 'START' }, select: { x: w / 2 - 26, y: y + 106, r: 14, pill: 'SELECT' } };
}
const P = new Map();
const lp = e => ({ x: e.clientX * (cv.width / E.cssW) / E.S, y: e.clientY * (cv.height / E.cssH) / E.S });
const padDir = (s, p) => { const B = buttons().pad, dx = p.x - B.x, dy = p.y - B.y; input.stick = { x: dx, y: dy }; input.run = E.joy && Math.hypot(dx, dy) > B.r * 0.78; for (const k of ['up', 'down', 'left', 'right']) release(k); if (Math.hypot(dx, dy) > 7) press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); };
cv.addEventListener('pointerdown', e => {
  audio.unlock(); const p = lp(e), B = buttons();
  for (const k of ['a', 'b', 'menu', 'select']) if (Math.hypot(p.x - B[k].x, p.y - B[k].y) < B[k].r + 7) { P.set(e.pointerId, { btn: k }); press(k); input.btn[k] = true; return; }
  if (Math.hypot(p.x - B.pad.x, p.y - B.pad.y) < B.pad.r + 22) { P.set(e.pointerId, { stick: true }); padDir(null, p); return; }
  if (p.y > E.LH && !E.land) return;
  P.set(e.pointerId, { tap: p }); input.tap = p;
});
cv.addEventListener('pointermove', e => { const s = P.get(e.pointerId); if (s?.stick) padDir(s, lp(e)); });
const up = e => { const s = P.get(e.pointerId); if (!s) return; P.delete(e.pointerId); if (s.btn) { release(s.btn); input.btn[s.btn] = false; } if (s.stick) { for (const k of ['up', 'down', 'left', 'right']) release(k); input.stick = null; input.run = false; } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

// ---------------------------------------------------------------- Szenen, Zeit, Tweens
export const push = s => { E.scenes.push(s); return s; };
export const pop = s => { const i = E.scenes.indexOf(s); if (i >= 0) E.scenes.splice(i, 1); };
export const top = () => E.scenes[E.scenes.length - 1];
const tweens = [];
export const tween = (dur, fn, ease = k => k) => new Promise(res => tweens.push({ t: 0, dur, fn, ease, res }));
export const wait = s => tween(s, () => {});
export const easeOut = k => 1 - (1 - k) ** 3, easeIO = k => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2), back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const fadeTo = (a, dur = 0.35, col = '#05060c') => { E.fadeCol = col; const f0 = E.fade; return tween(dur, k => (E.fade = f0 + (a - f0) * k)); };
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; E.dt = dt; E.t += dt;
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.fn(w.ease(k)); if (k >= 1) { tweens.splice(i, 1); w.res(); } }
  const sc = top(); sc?.update?.(dt);
  // Welt: unterste Szene mit drawWorld, darüber alle Oberflächen
  wx.imageSmoothingEnabled = false; sx.imageSmoothingEnabled = false;
  const base = [...E.scenes].reverse().find(s => s.drawWorld);
  if (base) base.drawWorld(wx);
  let ox = 0, oy = 0; if (E.shake > 0) { E.shake = Math.max(0, E.shake - dt * 3); ox = (Math.random() - .5) * E.shake * 8 * E.S; oy = (Math.random() - .5) * E.shake * 6 * E.S; }
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.fillStyle = '#05060c'; sx.fillRect(0, 0, cv.width, cv.height);
  if (base) sx.drawImage(world, Math.round(ox), Math.round(oy), E.LW * E.S, E.LH * E.S);
  if (base?.drawLight) { base.drawLight(lx, lightC.width, lightC.height); sx.imageSmoothingEnabled = true; sx.globalCompositeOperation = 'multiply'; sx.drawImage(lightC, 0, 0, cv.width, E.LH * E.S); sx.globalCompositeOperation = 'source-over'; if (base.drawGlow) { sx.globalCompositeOperation = 'lighter'; base.drawGlow(lx, lightC.width, lightC.height); sx.drawImage(lightC, 0, 0, cv.width, E.LH * E.S); sx.globalCompositeOperation = 'source-over'; } }
  sx.setTransform(E.S, 0, 0, E.S, 0, 0); sx.imageSmoothingEnabled = true;
  for (let i = Math.max(0, E.scenes.indexOf(base)); i < E.scenes.length; i++) E.scenes[i].drawUI?.(sx);
  if (E.fade > 0) { sx.globalAlpha = Math.min(1, E.fade); sx.fillStyle = E.fadeCol; sx.fillRect(0, 0, E.LW, E.LH); sx.globalAlpha = 1; }
  E.overlay?.(sx);
  input.hit = {}; input.tap = null;
  requestAnimationFrame(frame);
}
export const start = () => requestAnimationFrame(frame);

// ---------------------------------------------------------------- Ton: kleine Synth-Effekte
let ac = null;
export const audio = {
  get ac() { return ac; },
  unlock() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { } ac?.state === 'suspended' && ac.resume(); },
  tone(f, d = 0.08, type = 'square', v = 0.05, slide = 0, delay = 0) {
    if (!ac) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
  },
  noise(d = 0.12, v = 0.05, hp = 800) {
    if (!ac) return; const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    s.buffer = b;
    g.gain.value = v;
    s.connect(f).connect(g).connect(ac.destination);
    s.start();
  },
};
export const sfx = {
  blip: () => audio.tone(880, 0.04, 'square', 0.03), ok: () => { audio.tone(660, 0.06); audio.tone(990, 0.09, 'square', 0.05, 0, 0.06); }, back: () => audio.tone(330, 0.07, 'triangle', 0.06, -120),
  step: () => audio.noise(0.04, 0.012, 2500), bump: () => audio.tone(110, 0.08, 'square', 0.05, -40), talk: () => audio.tone(520 + Math.random() * 160, 0.025, 'triangle', 0.025),
  slash: () => { audio.noise(0.14, 0.07, 1800); audio.tone(900, 0.1, 'sawtooth', 0.03, -700); }, hit: () => { audio.noise(0.1, 0.09, 500); audio.tone(160, 0.1, 'square', 0.06, -90); },
  strong: () => { audio.noise(0.2, 0.11, 300); audio.tone(220, 0.18, 'sawtooth', 0.07, -160); }, heal: () => [523, 659, 784, 1047].forEach((f, i) => audio.tone(f, 0.12, 'sine', 0.05, 0, i * 0.07)),
  get: () => [659, 784, 988, 1319].forEach((f, i) => audio.tone(f, 0.1, 'square', 0.045, 0, i * 0.08)), whoosh: () => audio.noise(0.25, 0.04, 1200),
  mount: () => { audio.tone(300, 0.1, 'triangle', 0.06, 300); audio.tone(600, 0.12, 'triangle', 0.05, 200, 0.09); }, cry: (f = 400) => { audio.tone(f, 0.16, 'sawtooth', 0.05, f * 0.5); audio.tone(f * 1.5, 0.2, 'square', 0.03, -f * 0.6, 0.1); },
  enc: () => [300, 400, 300, 500, 400, 700].forEach((f, i) => audio.tone(f, 0.07, 'square', 0.05, 0, i * 0.06)),
};

// ---------------------------------------------------------------- Spielstand
const KEYS = 'mythara-save';
export const save = { load() { try { return JSON.parse(localStorage.getItem(KEYS)); } catch { return null; } }, store(s) { try { localStorage.setItem(KEYS, JSON.stringify(s)); return true; } catch { return false; } }, wipe() { try { localStorage.removeItem(KEYS); } catch { } } };
