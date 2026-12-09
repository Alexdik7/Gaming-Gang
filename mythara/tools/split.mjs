// Teilt überlange Zeilen an Anweisungsgrenzen ("; " auf oberster Klammerebene der Zeile) – rein mechanisch, ohne den Code umzuschreiben.
// Aufruf: node tools/split.mjs [--min 220] datei.js …   Danach immer: node tools/qa.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2), mi = args.indexOf('--min'), MIN = mi >= 0 ? +args.splice(mi, 2)[1] : 220;
function cut(line) {
  const ind = line.match(/^\s*/)[0], out = []; let depth = 0, low = 0, q = null, start = 0, tpl = [];
  for (let i = 0; i < line.length; i++) { const c = line[i];
    if (q) { if (c === '\\') i++; else if (q === '`' && c === '$' && line[i + 1] === '{') { tpl.push(depth); depth++; q = null; i++; } else if (c === q) q = null; continue; }
    if (c === '/' && line[i + 1] === '/') break;
    if (c === '/' && line[i + 1] === '*') return null;                                   // Blockkommentare: Zeile nicht anfassen
    if (c === '/' && /[=(,:;!&|?{}\[]\s*$/.test(line.slice(0, i))) return null;          // möglicher regulärer Ausdruck: Zeile nicht anfassen
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) { depth--; low = Math.min(low, depth); if (tpl.length && depth === tpl[tpl.length - 1]) { tpl.pop(); q = '`'; } }
    else if (c === ';' && depth === 0 && low === 0 && line[i + 1] === ' ' && i + 2 < line.length && !line.slice(i + 2).startsWith('//')) { out.push(line.slice(start, i + 1)); start = i + 2; i++; }
  }
  if (q || depth !== 0 && !out.length) return null; out.push(line.slice(start));
  return out.length > 1 ? out.map((p, k) => (k ? ind : '') + p) : null;
}
for (const f of args) { const src = readFileSync(f, 'utf8'); let n = 0, open = false;
  const res = src.split('\n').flatMap(l => { const ticks = (l.match(/`/g) || []).length; if (open || ticks % 2) { if (ticks % 2) open = !open; return [l]; } if (l.length < MIN) return [l]; const p = cut(l); if (!p) return [l]; n += p.length - 1; return p; }).join('\n');
  if (res.replace(/\n\s*/g, ' ') !== src.replace(/\n\s*/g, ' ')) { console.log(f, 'ABBRUCH: Inhalt hätte sich geändert'); continue; }
  writeFileSync(f, res); try { execFileSync(process.execPath, ['--check', f]); console.log(f, '+' + n, 'Zeilen'); } catch (e) { writeFileSync(f, src); console.log(f, 'ZURÜCKGESETZT: Syntaxfehler nach dem Teilen'); } }
