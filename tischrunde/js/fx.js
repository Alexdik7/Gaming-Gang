// Bewegung und Rückmeldung: alles, was die Oberfläche lebendig macht. Kennt keine Spielregeln.
//  data-f="<id>"     Element wird über Neuzeichnungen hinweg verfolgt: gleitet an seinen neuen Platz (FLIP)
//  data-from="<id>"  neues Element fliegt vom Platz des Elements mit dieser data-f-Kennung herein
//  data-k="<wert>"   ändert sich der Wert, federt das Element; mit data-u="♥" steigt zusätzlich „+2 ♥“ auf
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUT = 'cubic-bezier(.2,.9,.3,1)', BACK = 'cubic-bezier(.3,1.45,.45,1)';
let layer = null;
const L = () => layer || (layer = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fxl' })));
const rect = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const anim = (el, kf, o) => { try { return el.animate(kf, o); } catch { return null; } };

export const fx = {
  off: RM,
  q: [],                                   // Effekte, die ein Spiel beim Zeichnen anmeldet; laufen, sobald das Bild steht
  later(fn) { this.q.push(fn); },
  run() { const q = this.q; this.q = []; q.forEach(fn => { try { fn(); } catch { } }); },

  snap(root) {
    const m = new Map();
    root.querySelectorAll('[data-f]').forEach(el => m.set(el.dataset.f, { r: rect(el), k: el.dataset.k }));
    return m;
  },
  // nach dem Neuzeichnen: alles Verfolgte von alt nach neu bewegen
  play(root, old) {
    if (RM || !old) return;
    let born = 0;
    root.querySelectorAll('[data-f]').forEach(el => {
      const o = old.get(el.dataset.f), src = !o && el.dataset.from && old.get(el.dataset.from);
      if (o) {
        const r = rect(el), dx = o.r.x - r.x, dy = o.r.y - r.y, d = Math.hypot(dx, dy);
        if (d > 90) this.ghost(el, o.r, r, 0);
        else if (d > 1.5 && r.w) {
          const own = getComputedStyle(el).transform, t = own === 'none' ? '' : own;
          anim(el, { transform: [`translate(${dx}px,${dy}px) ${t}`, t || 'none'] }, { duration: 260, easing: OUT });
        }
        if (el.dataset.k !== undefined && o.k !== undefined && o.k !== el.dataset.k) {
          this.bump(el);
          const a = +o.k, b = +el.dataset.k;
          if (el.dataset.u !== undefined && isFinite(a) && isFinite(b)) this.float(el, (b > a ? '+' : '−') + Math.abs(b - a) + (el.dataset.u ? ' ' + el.dataset.u : ''), b > a ? 'good' : 'bad');
        }
      } else if (src) this.ghost(el, src.r, rect(el), born++ * 70, true);
      else anim(el, [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, delay: Math.min(born++, 8) * 45, easing: BACK, fill: 'backwards' });
    });
  },
  // Flug über den ganzen Bildschirm: eine Kopie fliegt in einer eigenen Schicht (nichts schneidet sie ab), das Original erscheint bei der Landung
  ghost(el, from, to, delay = 0, spin = false) {
    if (RM || !to.w) return;
    const g = el.cloneNode(true); g.removeAttribute('data-f'); g.removeAttribute('data-a'); g.classList.add('fxg'); g.classList.remove('deal', 'drop', 'ok', 'no', 'sel');
    Object.assign(g.style, { left: to.x + 'px', top: to.y + 'px', width: to.w + 'px', height: to.h + 'px', margin: 0 });
    L().appendChild(g); el.style.visibility = 'hidden';
    const dx = from.x + from.w / 2 - to.x - to.w / 2, dy = from.y + from.h / 2 - to.y - to.h / 2, s = Math.max(.35, Math.min(1.2, from.h / to.h || 1));
    const a = anim(g, [
      { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(${spin ? -14 : 0}deg)`, opacity: spin ? .6 : 1 },
      { transform: `translate(${dx * .35}px,${dy * .35 - 16}px) scale(${(s + 1.12) / 2}) rotate(${spin ? 5 : 0}deg)`, opacity: 1, offset: .6 },
      { transform: 'none', opacity: 1 }
    ], { duration: 360, delay, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
    const done = () => { g.remove(); el.style.visibility = ''; anim(el, [{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 160, easing: OUT, composite: 'add' }); };
    if (a) a.onfinish = done; else done();
    setTimeout(() => { if (g.isConnected) done(); }, 420 + delay + 300);
  },
  // etwas Kleines (z. B. Kartenrücken) von einem Element zum anderen werfen
  toss(from, to, html, n = 1) {
    if (RM || !from || !to) return;
    const a = rect(from), b = rect(to);
    for (let i = 0; i < Math.min(n, 5); i++) {
      const g = document.createElement('div'); g.className = 'fxg toss'; g.innerHTML = html;
      Object.assign(g.style, { left: b.x + b.w / 2 - 15 + 'px', top: b.y + b.h / 2 - 21 + 'px' }); L().appendChild(g);
      const dx = a.x + a.w / 2 - b.x - b.w / 2, dy = a.y + a.h / 2 - b.y - b.h / 2;
      const an = anim(g, [{ transform: `translate(${dx}px,${dy}px) scale(1.3) rotate(-20deg)`, opacity: 1 }, { transform: 'translate(0,0) scale(.7) rotate(8deg)', opacity: 1, offset: .85 }, { transform: 'scale(.3)', opacity: 0 }],
        { duration: 380, delay: i * 85, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
      if (an) an.onfinish = () => g.remove(); else g.remove();
    }
    setTimeout(() => this.bump(to), 320);
  },
  bump(el, big) {
    if (RM || !el) return;
    anim(el, [{ transform: 'scale(1)' }, { transform: `scale(${big ? 1.3 : 1.16})` }, { transform: 'scale(1)' }], { duration: big ? 420 : 300, easing: BACK, composite: 'add' });
  },
  shake(el) {
    if (RM || !el) return;
    anim(el, [0, -7, 7, -5, 5, -2, 0].map(v => ({ transform: `translateX(${v}px)` })), { duration: 340, composite: 'add' });
  },
  // aufsteigender Text („+25“, „−1 ♥“)
  float(el, text, cls = 'good') {
    if (!el) return;
    const r = el.getBoundingClientRect ? rect(el) : el, d = document.createElement('div');
    d.className = 'fxp ' + cls; d.textContent = text; d.style.left = r.x + r.w / 2 + 'px'; d.style.top = r.y + r.h / 2 + 'px';
    L().appendChild(d); setTimeout(() => d.remove(), 1200);
  },
  // Funken / Konfetti von einem Punkt aus
  burst(el, n = 14, cols = ['#ffb020', '#fff4dc', '#ff7a59', '#7bd88f', '#6cc5ff']) {
    if (RM || !el) return;
    const r = el.getBoundingClientRect ? rect(el) : el, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    for (let i = 0; i < Math.min(n, 40); i++) {
      const p = document.createElement('i'), a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90, s = 5 + Math.random() * 6;
      p.className = 'fxs'; Object.assign(p.style, { left: cx + 'px', top: cy + 'px', width: s + 'px', height: s * (Math.random() < .5 ? 1 : 1.7) + 'px', background: cols[i % cols.length] });
      L().appendChild(p);
      const x = Math.cos(a) * v, y = Math.sin(a) * v - 30;
      const an = anim(p, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${Math.random() * 300}deg) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${x * 1.25}px,${y + 70}px) rotate(${Math.random() * 600}deg) scale(.4)`, opacity: 0 }],
        { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.1,.7,.3,1)' });
      if (an) an.onfinish = () => p.remove(); else p.remove();
    }
  },
  // Ring unter dem Finger: jede Berührung zeigt sofort Wirkung
  ring(x, y) {
    if (RM) return;
    const d = document.createElement('i'); d.className = 'fxr'; d.style.left = x + 'px'; d.style.top = y + 'px';
    L().appendChild(d); setTimeout(() => d.remove(), 460);
  },
  // kurzes Aufleuchten des ganzen Bildschirms: 'turn' (du bist dran), 'bad' (Leben verloren), 'good'
  flash(kind = 'turn') {
    const d = document.createElement('div'); d.className = 'fxf ' + kind; L().appendChild(d); setTimeout(() => d.remove(), 900);
  },
  // großer Schriftzug mitten im Bild („STOPP!“, „Richtig! +130“)
  banner(text, cls = '') {
    const d = document.createElement('div'); d.className = 'fxb ' + cls; d.textContent = text; L().appendChild(d); setTimeout(() => d.remove(), 1500);
  },
  // Würfel: Augen flackern, bis das Ergebnis steht
  tumble(el, pips, v, delay = 0) {
    if (RM || !el || !v) return;
    const dots = [...el.querySelectorAll('i')]; if (dots.length !== 9) return;
    const show = f => dots.forEach((d, n) => d.classList.toggle('on', pips[f].includes(n + 1)));
    let k = 0; const N = 9;
    const step = () => { if (!el.isConnected) return; k++; show(k >= N ? v : 1 + Math.floor(Math.random() * 6)); if (k < N) setTimeout(step, 62); };
    show(1 + Math.floor(Math.random() * 6)); setTimeout(step, 62 + delay);
  },
  // Zahl hochzählen
  count(el, from, to, ms = 600) {
    if (RM || !el || from === to) return;
    const t0 = performance.now();
    const f = t => { const p = Math.min(1, (t - t0) / ms); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1 && el.isConnected) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  },
  // Android vibriert kurz mit, das iPhone kann das nicht
  buzz(ms = 12) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch { } }
};
