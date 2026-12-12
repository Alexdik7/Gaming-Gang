// Wetter: wechselt je Gebiet beim Betreten von Außenkarten, wirkt im Kampf und wird über Welt und Kampf gezeichnet
export const WX = {
  regen: { n: 'Regen', c: '#6ab0f0', msg: 'Es regnet. Flut-Attacken werden stärker, Glut-Attacken schwächer.' },
  sturm: { n: 'Sturm', c: '#b8c8e8', msg: 'Ein Sturm tobt. Sturm- und Funke-Attacken werden stärker, andere treffen schlechter.' },
  hitze: { n: 'Hitze', c: '#ff9a4a', msg: 'Die Luft flirrt vor Hitze. Glut-Attacken werden stärker, Flut-Attacken schwächer.' },
  nebel: { n: 'Nebel', c: '#d8dce8', msg: 'Dichter Nebel. Schatten-Attacken werden stärker, alle Attacken treffen schlechter.' },
};
const REGION = [[/safrana|duenenweg|karawanenstrasse|qasr|sonnenstrasse|mirabad|schattenschlucht|salzpfanne|tamrit|glockensteig|sonnentreppe|hochrast|lichttreppe|tempelhof|sonnengipfel/, { hitze: 5, sturm: 1, klar: 5 }], [/fjord|firn|glimm|reusvik|ewigeis|hochwacht|gipfelsteig|kratersee/, { nebel: 2, sturm: 2, klar: 7 }], [/moor|schlucht/, { nebel: 5, regen: 3, klar: 3 }], [/kuesten|salzwacht|see|plattform/, { regen: 3, sturm: 2, nebel: 1, klar: 4 }], [/hohlweg|glutheim/, { hitze: 4, nebel: 1, klar: 4 }], [/erlenpass|aussenposten/, { sturm: 3, nebel: 2, regen: 1, klar: 4 }], [/erlenforst/, { nebel: 3, regen: 3, klar: 5 }], [/./, { regen: 2, nebel: 1, klar: 6 }]];
export function rollWx(s, id, indoor) {
  if (id === 'sonnengipfel') { s.wx = null; return; } // über dem Gipfel steht nur die Sonne
  if (indoor || !s.flags.starter) return; const T = REGION.find(r => r[0].test(id))[1]; if (s.wx !== undefined && Math.random() > 0.35 && !(/fjord|firn|glimm|reusvik|ewigeis|hochwacht|gipfelsteig|kratersee/.test(id) && s.wx && !T[s.wx])) return; // Ysmar: kein Regen aus dem Süden mitbringen
  const sum = Object.values(T).reduce((a, b) => a + b, 0); let r = Math.random() * sum;
  for (const k in T) { if ((r -= T[k]) < 0) { s.wx = k === 'klar' ? null : k; return; } }
}
export const wxOf = G => (G.world?.M?.indoor ? null : G.state.wx || null);
export const wxMul = (wx, t) => (wx === 'regen' ? (t === 'flut' ? 1.3 : t === 'glut' ? 0.75 : 1) : wx === 'hitze' ? (t === 'glut' ? 1.3 : t === 'flut' ? 0.75 : 1) : wx === 'sturm' ? (t === 'sturm' || t === 'funke' ? 1.25 : 1) : wx === 'nebel' ? (t === 'schatten' ? 1.25 : t === 'licht' ? 0.8 : 1) : 1);
export const wxAcc = (wx, t) => (wx === 'nebel' ? 0.85 : wx === 'sturm' && t !== 'sturm' && t !== 'funke' ? 0.92 : 1);
const fr = x => x - Math.floor(x);
export function drawWx(c, wx, W, H, t, a = 1) {
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  if (wx === 'regen' || wx === 'sturm') { const st = wx === 'sturm', n = st ? 70 : 45, sl = st ? 0.55 : 0.18, sp = st ? 2.3 : 1.5; c.fillStyle = st ? `rgba(30,36,60,${0.22 * a})` : `rgba(40,60,100,${0.14 * a})`; c.fillRect(0, 0, W, H); c.strokeStyle = `rgba(200,225,255,${(st ? 0.5 : 0.42) * a})`; c.lineWidth = 0.8; c.beginPath();
    for (let i = 0; i < n; i++) { const y = fr(i * 0.618 + t * sp * (0.8 + (i % 5) * 0.08)) * (H + 20) - 10, x = fr(i * 0.377 + 0.13) * (W + 60) - 30 - y * sl * 0.3, l = 7 + (i % 4) * 2; c.moveTo(x, y); c.lineTo(x - l * sl, y + l); } c.stroke();
    if (st && fr(t * 0.13) < 0.012) { c.fillStyle = `rgba(255,255,255,${0.35 * a})`; c.fillRect(0, 0, W, H); } }
  else if (wx === 'schnee') { c.fillStyle = `rgba(255,255,255,${0.85 * a})`; for (let i = 0; i < 46; i++) { const y = fr(i * 0.618 + t * (0.05 + (i % 5) * 0.012)) * (H + 10) - 5, x = fr(i * 0.377 + 0.2) * W + Math.sin(t * 0.8 + i) * 6, r = i % 3 ? 1 : 1.6; c.fillRect(x, y, r, r); } }
  else if (wx === 'hitze') { c.fillStyle = `rgba(255,140,40,${0.09 * a})`; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const k = fr(i * 0.618 + t * 0.12), x = fr(i * 0.377) * W + Math.sin(t * 2 + i) * 4; c.fillStyle = `rgba(255,220,150,${0.35 * a * Math.sin(k * Math.PI)})`; c.fillRect(x, H - k * H * 0.8, 1.5, 1.5); } }
  else if (wx === 'nebel') { for (let i = 0; i < 5; i++) { const y = H * (0.12 + i * 0.19) + Math.sin(t * 0.3 + i) * 6, g = c.createLinearGradient(0, y - 26, 0, y + 26); g.addColorStop(0, 'rgba(225,230,240,0)'); g.addColorStop(0.5, `rgba(225,230,240,${0.3 * a})`); g.addColorStop(1, 'rgba(225,230,240,0)'); c.fillStyle = g; c.fillRect(0, y - 26, W, 52); } }
  c.restore();
}
