// Anhaltbare, monotone Uhr. window.__tempo beschleunigt sie nur in Browser-Tests.
let pausiert: number | null = null, versatz = 0
const roh = () => performance.now() * ((globalThis as any).__tempo ?? 1)
export const uhr = {
  jetzt: () => (pausiert ?? roh()) - versatz,
  pause() { pausiert ??= roh() },
  weiter() { if (pausiert !== null) { versatz += roh() - pausiert; pausiert = null } },
  get steht() { return pausiert !== null },
}
