/** Ladeanzeige und Fehleranzeige vor bzw. außerhalb der eigentlichen Oberfläche (kommen ohne andere Bauteile aus). */
const CSS = 'position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#102C30;color:#FFF3D6;font:500 16px/1.4 Inter,system-ui,sans-serif;text-align:center;padding:24px;z-index:50;pointer-events:auto';

export function showBoot(root: HTMLElement): { text(t: string): void; done(): void } {
  const el = document.createElement('div'); el.style.cssText = CSS;
  const titel = document.createElement('div'); titel.textContent = 'KRAUTKIEZ'; titel.style.cssText = 'font:700 34px/1 "Barlow Condensed",Inter,system-ui,sans-serif;letter-spacing:.04em;color:#EFC14E';
  const zeile = document.createElement('div'); zeile.textContent = 'Grauhaven wird aufgebaut …';
  el.append(titel, zeile); root.append(el);
  return { text: t => { zeile.textContent = t; }, done: () => { el.remove(); } };
}

export function showFatal(root: HTMLElement, err: unknown): void {
  console.error(err);
  const el = document.createElement('div'); el.style.cssText = CSS;
  const t = document.createElement('div'); t.textContent = 'Das Spiel konnte nicht starten.'; t.style.cssText = 'font-weight:700;font-size:20px';
  const d = document.createElement('div'); d.textContent = err instanceof Error ? err.message : String(err); d.style.cssText = 'opacity:.8;max-width:34em;word-break:break-word';
  const b = document.createElement('button'); b.textContent = 'Neu laden'; b.style.cssText = 'margin-top:10px;min-height:56px;padding:0 28px;border-radius:14px;border:0;background:#EFC14E;color:#102C30;font:600 17px Inter,system-ui,sans-serif';
  b.addEventListener('click', () => location.reload());
  el.append(t, d, b); root.append(el);
}
