// @ts-check
/* Bewegung & Effekte (v1.3): weiche Seitenwechsel (View Transitions mit Rückfall), gleitende Markierungen,
   hochzählende Zahlen, Preis-Rolle, Ripple, Konfetti. Alles dekorativ – bei iOS „Bewegung reduzieren“ aus. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const D = /** @type {any} */ (document);
export const canVT = () => typeof D.startViewTransition === 'function' && !calm();

/** Einmal beim Start: Ripple für antippbare Flächen, Kennzeichen für weiche Seitenwechsel. */
export function initFx() {
  document.documentElement.classList.toggle('vt', canVT());
  addEventListener('click', (e) => {
    const b = /** @type {HTMLElement|null} */ (/** @type {HTMLElement} */ (e.target).closest?.('.btn, .chip, .choice, .seg button, .kpi'));
    if (!b || calm() || b.hasAttribute('disabled')) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple';
    const d = Math.min(520, Math.max(r.width, r.height) * 2);
    const x = e.detail ? e.clientX - r.left : r.width / 2, y = e.detail ? e.clientY - r.top : r.height / 2;
    Object.assign(s.style, { width: d + 'px', height: d + 'px', left: x - d / 2 + 'px', top: y - d / 2 + 'px' });
    b.appendChild(s);
    setTimeout(() => s.remove(), 520);
  });
}

/**
 * Tauscht Inhalte mit einem weichen Übergang (alt blendet aus, neu kommt herein).
 * Ohne Unterstützung oder bei reduzierter Bewegung wird einfach sofort getauscht.
 * @param {() => void} update @param {'fade'|'fwd'|'back'} [kind]
 */
export function transition(update, kind = 'fade') {
  if (!canVT()) { update(); return; }
  const root = document.documentElement;
  root.dataset.vt = kind;
  try {
    const t = D.startViewTransition(update);
    // Abgebrochene Übergänge (schnelles Weitertippen) sind kein Fehler.
    t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
    t.finished.catch(() => {}).then(() => { if (root.dataset.vt === kind) delete root.dataset.vt; });
  } catch { update(); }
}

/** Zählt eine Zahl hoch, sobald das Element sichtbar ist; schreibt nur, wenn sich der Text ändert. @param {HTMLElement} el @param {number} to @param {(n:number)=>string} [fmt] */
export function countUp(el, to, fmt = (n) => String(Math.round(n))) {
  const end = fmt(to);
  if (calm() || !to) { el.textContent = end; return el; }
  el.textContent = fmt(0);
  let last = el.textContent, t0 = 0, born = 0;
  const step = (/** @type {number} */ t) => {
    born ||= t;
    if (!el.isConnected) { if (t - born < 3000) requestAnimationFrame(step); return; }
    t0 ||= t;
    const p = Math.min(1, (t - t0) / 700), s = p < 1 ? fmt(to * (1 - (1 - p) ** 3)) : end;
    if (s !== last) { el.textContent = s; last = s; }
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return el;
}

/** Setzt neuen Text und lässt ihn kurz „hereinrollen“ (z. B. Preis). @param {HTMLElement} el @param {string} text @param {number} [dir] 1 = von unten */
export function roll(el, text, dir = 1) {
  const old = el.textContent;
  if (old === text) return;
  el.textContent = text;
  if (calm() || !old || !el.animate) return;
  el.animate([{ transform: `translateY(${45 * dir}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' });
  el.classList.remove('flash'); el.offsetWidth; el.classList.add('flash');
}

/** Konfetti in den Studiofarben: Stoß von oben aus der Mitte. */
export function confetti() {
  if (calm()) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const cols = ['#d0161e', '#111114', '#ffffff', '#ff4b51', '#e8a33b'];
  for (let i = 0; i < 64; i++) {
    const p = document.createElement('i');
    const dx = (Math.random() - .5) * 110, dur = 1.5 + Math.random() * 1.4;
    Object.assign(p.style, { background: cols[i % cols.length], width: 7 + Math.random() * 8 + 'px', height: 9 + Math.random() * 12 + 'px' });
    box.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx * .6}vw, ${18 + Math.random() * 18}vh) rotate(${200 + Math.random() * 200}deg)`, opacity: 1, offset: .25 },
      { transform: `translate(${dx}vw, 112vh) rotate(${600 + Math.random() * 500}deg)`, opacity: .9 }], { duration: dur * 1000, delay: Math.random() * 180, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}

/**
 * Gleitende Markierung: bewegt `ink` zum aktiven Element – nur mit transform (kein Layout).
 * @param {HTMLElement} bar @param {HTMLElement} ink @param {string} activeSel @param {'x'|'y'} axis @param {{x:number,w:number}|null} [from]
 */
export function slideInk(bar, ink, activeSel, axis, from = null) {
  const a = /** @type {HTMLElement|null} */ (bar.querySelector(activeSel));
  if (!a || !bar.isConnected) return null;
  if (axis === 'x') {
    // Die Markierung ist 100 px breit und wird per scaleX auf die Tab-Breite gebracht.
    if (from) { ink.style.transition = 'none'; ink.style.transform = `translateX(${from.x}px) scaleX(${from.w / 100})`; ink.offsetWidth; ink.style.transition = ''; }
    ink.style.top = a.offsetTop + a.offsetHeight - 4 + 'px';
    ink.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`;
  } else {
    const first = ink.style.opacity !== '1';
    if (first) ink.style.transition = 'none';
    ink.style.height = a.offsetHeight + 'px'; ink.style.width = a.offsetWidth + 'px';
    ink.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
    if (first) { ink.offsetWidth; ink.style.transition = ''; }
    else { ink.classList.remove('moved'); ink.offsetWidth; ink.classList.add('moved'); }
  }
  ink.style.opacity = '1';
  return { x: a.offsetLeft, w: a.offsetWidth };
}
