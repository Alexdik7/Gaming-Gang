// Regeln für zusammen spielen (zwei bis vier). Wird in world.js in die Klasse World gemischt und tut allein nichts: Ohne ko läuft alles wie bisher.
// ko = { n: Spieler, held: [Held], da: [1 = dabei], kassen: [Münzen], sof: [[Sofort-Affen]], jok: [[Joker]], topf: noch nicht teilbare Münzen }, t.wer = Besitzer.
// wer = wer gerade handelt (nur während eines Befehls), ich = wer an diesem Gerät sitzt (nur für die Anzeige, zählt nie für die Regeln).
import { BAL } from '../config.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
// Diese Befehle darf nur geben, wem der Affe gehört
export const EIGEN = new Set(['up', 'sell', 'level', 'mode', 'aim', 'pop', 'fuse', 'grad', 'opfer', 'halt', 'abheben']);
export const koop = {
  koopen(K) {
    const n = K.n, L = v => Array.from({ length: n }, (_, i) => v(i)), start = this.regel === 'fest' ? Math.floor(this.coins / n) : Math.max(100, this.coins - 50 * n);
    this.ko = { n, held: [...K.held], da: K.da ? [...K.da] : L(() => 1), kassen: K.kassen ? [...K.kassen] : L(() => start), sof: L(i => [...(K.sof?.[i] || [])]), jok: L(i => [...(K.jok?.[i] || [])]), topf: K.topf || 0 }; this.wer = -1; this.ich = 0;
    const feld = (k, l) => Object.defineProperty(this, k, { get: () => this.ko[l][this.am()], set: v => { this.ko[l][this.am()] = v; }, configurable: true, enumerable: true }); feld('coins', 'kassen'); feld('held', 'held'); feld('sof', 'sof'); feld('jok', 'jok');
  },
  am() { return this.wer < 0 ? this.ich : this.wer; },
  // Darf der Handelnde diesen Affen steuern? Wer gerade weg ist, dessen Affen übernehmen die anderen
  mein(t) { return !this.ko || t.wer === this.am() || !this.ko.da[t.wer]; },
  besitz(p = this.am()) { return this.ko ? { wer: p } : {}; },
  // Münzen, die allen gehören: zu gleichen Teilen an alle, die da sind. Was nicht aufgeht, bleibt für das nächste Mal im Topf
  nehme(m) { const K = this.ko; if (!K) { this.coins += m; return; } const n = K.da.filter(Boolean).length || 1, a = Math.floor((K.topf = Math.round((K.topf + m * BAL.team[n]) * 100) / 100) / n); if (!a) return; K.topf = Math.round((K.topf - a * n) * 100) / 100; K.da.forEach((d, i) => { if (d) K.kassen[i] += a; }); },
  // Münzen, die ein Affe erwirtschaftet, bekommt sein Besitzer
  lohnt(t, m) { const K = this.ko; if (!K || !K.da[t.wer]) return this.nehme(m); K.kassen[t.wer] += m; },
  // Einmal für jeden Spieler, z. B. Zinsen auf die eigene Kasse
  jeder(f) { const K = this.ko; if (!K) return f(0); const w = this.wer; for (let i = 0; i < K.n; i++) if (K.da[i]) { this.wer = i; f(i); } this.wer = w; },
  // Alle Helden, die diesen Affen betreffen. Steht dieselbe Art mehrmals da, zählt der nähere, sonst der erfahrenere
  helden(t) {
    const L = this.towers.filter(o => o.hero); if (!t || L.length < 2) return L; const B = new Map();
    for (const h of L) { const n = h === t ? 2 : d2(h.x, h.y, t.x, t.y) <= (h.st?.R || 0) ** 2 ? 1 : 0, b = B.get(h.type); if (!b || n > b.n || (n === b.n && h.lvl > b.h.lvl)) B.set(h.type, { h, n }); } return [...B.values()].map(b => b.h);
  },
  // Knöpfe der eigenen Fähigkeiten in fester Reihenfolge
  knoepfe() { return this.ko ? this.abo.filter(k => this.owners(k).length) : this.abo; },
  // Schenken: ab 500 Münzen ein Fünftel, ab 100 genau 100, sonst alles
  gabeWert() { const c = this.coins; return c >= 500 ? Math.floor(c / 5) : Math.min(c, 100); },
  c_gabe({ an }) { const K = this.ko, von = this.am(), m = K && this.gabeWert(); if (!(m > 0) || an === von || !K.da[an] || this.over()) return 0; K.kassen[von] -= m; K.kassen[an] += m; this.emit('gabe', { von, an, m }); return m; },
  // Jemand geht oder kommt zurück (gibt nur der Gastgeber)
  c_da({ i, da }) { const K = this.ko; if (!K || !(i in K.da) || K.da[i] === da) return false; K.da[i] = da ? 1 : 0; this.emit('da', { i, da }); return true; },
  // Stand für alle Geräte, ohne das, was nur an einem Gerät zählt (Erfahrung, Goldnüsse)
  bild() { const { ep, spe, nus, ...d } = this.save(); return d; },
};
