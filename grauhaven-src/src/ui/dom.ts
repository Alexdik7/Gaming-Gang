/** Kleinste DOM-Hilfen für die Oberfläche (kein Framework). */
type Child = Node | string | number | null | undefined | false;
type Attrs = Record<string, string | number | boolean | null | undefined | ((e: Event) => void)>;

/** Element bauen: h('button', { class: 'haupt', onclick: fn }, 'Text'). Attribute mit „on…“ sind Ereignisse. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (typeof v === 'function') el.addEventListener(k.replace(/^on/, ''), v as EventListener);
    else if (k === 'class') el.className = String(v);
    else if (k === 'html') el.innerHTML = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

/** Tippen ohne Durchtippen und ohne Doppelauslösung: reagiert auf pointerup innerhalb des Elements. */
export function tap(el: HTMLElement, fn: (e: PointerEvent) => void): void {
  let id = -1;
  el.addEventListener('pointerdown', e => { id = e.pointerId; try { el.setPointerCapture(id); } catch { /* egal */ } e.stopPropagation(); });
  el.addEventListener('pointerup', e => {
    if (e.pointerId !== id) return; id = -1; e.stopPropagation(); e.preventDefault();
    const r = el.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) fn(e);
  });
  el.addEventListener('pointercancel', () => { id = -1; });
  el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
}

export function clear(el: HTMLElement): void { while (el.firstChild) el.removeChild(el.firstChild); }

/** Betrag in Cent als „93 €“ bzw. „12,50 €“. */
export function euro(cent: number): string {
  const neg = cent < 0; const a = Math.abs(cent); const e = Math.floor(a / 100); const c = a % 100;
  return (neg ? '−' : '') + e.toLocaleString('de-DE') + (c ? ',' + String(c).padStart(2, '0') : '') + ' €';
}
/** Spielminute des Tages als „17:20“. */
export function uhr(minute: number): string {
  const m = ((Math.floor(minute) % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
