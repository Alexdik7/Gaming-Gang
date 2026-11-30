// @ts-check
/* Bewegung & Effekte: Ripple auf Buttons, hochzählende Zahlen, Konfetti, gleitende Markierungen.
   Alles rein dekorativ – bei "Bewegung reduzieren" (iOS-Bedienungshilfen) wird darauf verzichtet. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Einmal beim Start: Ripple-Effekt für alle Buttons. */
export function initFx() {
  addEventListener('pointerdown', (e) => {
    const b = /** @type {HTMLElement|null} */ (/** @type {HTMLElement} */ (e.target).closest?.('.btn, .chip, .choice, .seg button, .kpi'));
    if (!b || calm()) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple';
    const d = Math.max(r.width, r.height) * 2;
    Object.assign(s.style, { width: d + 'px', height: d + 'px', left: e.clientX - r.left - d / 2 + 'px', top: e.clientY - r.top - d / 2 + 'px' });
    b.appendChild(s);
    setTimeout(() => s.remove(), 600);
  }, { passive: true });
}

/** Zählt eine Zahl weich hoch, sobald das Element sichtbar ist. @param {HTMLElement} el @param {number} to @param {(n:number)=>string} [fmt] */
export function countUp(el, to, fmt = (n) => String(Math.round(n))) {
  el.textContent = fmt(calm() ? to : 0);
  if (calm()) return el;
  let t0 = 0;
  const step = (/** @type {number} */ t) => {
    if (!el.isConnected) { if (performance.now() - (t0 || (t0 = t)) < 3000) requestAnimationFrame(step); return; }
    if (!el.dataset.t) el.dataset.t = String(t);
    const p = Math.min(1, (t - Number(el.dataset.t)) / 900), k = 1 - (1 - p) ** 3;
    el.textContent = fmt(to * k);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return el;
}

/** Konfetti in den Studiofarben. */
export function confetti() {
  if (calm()) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const cols = ['#d0161e', '#111114', '#ffffff', '#ff4b51', '#e8a33b'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    Object.assign(p.style, { left: Math.random() * 100 + '%', background: cols[i % cols.length], animationDuration: 1.8 + Math.random() * 1.8 + 's', animationDelay: Math.random() * .5 + 's', width: 8 + Math.random() * 8 + 'px', height: 10 + Math.random() * 12 + 'px' });
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4500);
}

/**
 * Gleitende Markierung: bewegt `ink` von der zuletzt aktiven Position zum aktiven Element.
 * @param {HTMLElement} bar Container @param {HTMLElement} ink Markierung @param {string} activeSel @param {'x'|'y'} axis @param {{x:number,w:number}|null} [from]
 */
export function slideInk(bar, ink, activeSel, axis, from = null) {
  const go = () => {
    const a = /** @type {HTMLElement|null} */ (bar.querySelector(activeSel));
    if (!a || !bar.isConnected) return null;
    if (axis === 'x') {
      if (from) { ink.style.transition = 'none'; ink.style.transform = `translateX(${from.x}px)`; ink.style.width = from.w + 'px'; ink.offsetWidth; ink.style.transition = ''; }
      ink.style.transform = `translateX(${a.offsetLeft}px)`; ink.style.width = a.offsetWidth + 'px';
      ink.style.top = a.offsetTop + a.offsetHeight - 4 + 'px';
    } else {
      ink.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`; ink.style.height = a.offsetHeight + 'px'; ink.style.width = a.offsetWidth + 'px';
    }
    ink.style.opacity = '1';
    return { x: a.offsetLeft, w: a.offsetWidth };
  };
  return go();
}
