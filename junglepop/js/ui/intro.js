// Spielstart: Blättervorhang mit Ladebalken → Vorspann (js/render/intro.js) → Logo und „Tippen zum Starten“ → Menü.
// Ein Tipp im Vorspann springt zum Logo, der nächste öffnet das Menü. Vor dem ersten Tipp erlaubt das iPhone keinen Ton.
import { Vorspann } from '../render/intro.js';
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)'), $ = s => document.querySelector(s);

export class Intro {
  // direkt: nur laden, dann gleich ins Menü (Einladung in einen Raum). kurz: nach einem Update nicht noch einmal den ganzen Vorspann
  constructor(app, { direkt, kurz } = {}) { this.app = app; this.direkt = direkt; this.kurz = kurz; this.e = $('#intro'); this.stand(.2); $('#bStart').addEventListener('click', () => this.tipp()); }
  stand(u) { const b = this.e.querySelector('[role=progressbar]'); b.setAttribute('aria-valuenow', Math.round(u * 100)); b.style.setProperty('--u', u); }
  // Gemälde laden. Klappt es nicht (offline ohne Zwischenspeicher), geht es ohne Vorspann ins Menü
  async lade(st) { if (this.direkt) return; const v = new Vorspann(st); try { await Promise.race([v.bereit(), new Promise((_, nein) => setTimeout(nein, 9000, new Error('Vorspann lädt zu lange')))]); this.v = v; } catch (e) { console.warn(e.message); this.direkt = true; } }
  // Alles geladen: Balken voll, Blätter auf
  los(weiter) {
    this.weiter = weiter; this.stand(1); if (this.direkt) return this.fertig(); if (this.kurz || RUHIG.matches) this.v.ende();
    setTimeout(() => { this.v.frame(0, ...this.mass(), RUHIG.matches); this.e.classList.add('auf'); this.laeuft = true; }, this.app.flott() ? 0 : 260);
  }
  mass() { return [this.app.W, this.app.H]; }
  frame(dt) {
    if (!this.laeuft || document.hidden || this.app.H > this.app.W) return; if (this.v.t > 30) { this.rest = (this.rest || 0) + dt; if (this.takt ^= 1) return; dt = this.rest; this.rest = 0; }   // wer lange nicht tippt, braucht nur die halbe Bildrate
    if (this.v.frame(dt, ...this.mass(), RUHIG.matches)) this.logo();
  }
  logo() { this.da = true; this.e.classList.add('da'); this.app.snd('wumm'); $('#bStart').focus({ preventScroll: true }); this.app.vorladen(); }
  tipp() { if (!this.laeuft || this.zu) return; this.app.audio.unlock(); if (!this.da) return this.v.ende(); this.zu = true; this.e.classList.add('geht'); this.app.snd('auftakt'); this.app.flott() ? this.fertig() : setTimeout(() => this.fertig(), 160); }
  fertig() { this.app.vorhang.wechsel(() => { this.weg(); this.app.vorladen(); this.weiter(); }); }
  weg() { this.e.remove(); $('#app').classList.remove('vorspann'); this.v?.frei(); this.app.intro = null; }
}
