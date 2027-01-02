// Finger, Maus und Tasten → Wünsche. Linker Daumen läuft, rechter dreht; Knöpfe lassen sich beim Halten mitziehen.
import { opt } from '../save.js';
import { wecken } from '../audio.js';
const $ = s => document.querySelector(s);
export class Eingabe {
  constructor(spiel) {
    this.s = spiel; this.x = 0; this.z = 0; this.t = {}; this.dx = this.dy = 0; this.finger = new Map(); this.ab = this.baut = this.sprung = this.runter = false; this.zeiger = null; this.maus = false; const fl = $('#flaeche'), st = $('#stick');
    addEventListener('pointerdown', wecken, true); addEventListener('touchend', wecken, true);
    fl.addEventListener('pointerdown', e => { if (!spiel.an || spiel.pause) return; if (e.pointerType === 'mouse') { if (!this.maus) { fl.requestPointerLock?.()?.catch?.(() => { }); return; } if (e.button === 0) this.ab = true; else if (e.button === 2) spiel.bauen(); return; }
      fl.setPointerCapture(e.pointerId); this.finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }); });
    fl.addEventListener('pointermove', e => { const f = this.finger.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; if (f.halt) { this.zeiger = [f.x, f.y]; return; } if (Math.hypot(f.x - f.x0, f.y - f.y0) > 9) f.zog = true; if (f.zog) this.dreh(dx, dy); });
    const los = e => { const f = this.finger.get(e.pointerId); if (!f) return; this.finger.delete(e.pointerId); if (f.halt) { this.zeiger = null; } else if (!f.zog && e.type === 'pointerup' && performance.now() - f.t < 300) spiel.bauen([f.x, f.y]); };
    fl.addEventListener('pointerup', los); fl.addEventListener('pointercancel', los); addEventListener('contextmenu', e => e.preventDefault());
    // Steuerkreis
    let sid = null; const setz = e => { const r = st.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * .72), y = (e.clientY - r.top - R) / (R * .72), l = Math.hypot(x, y); if (l < .22) x = y = 0; else if (opt.kreuz) { const a = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4, k = l > 1.05 ? 1 : .75; x = Math.cos(a) * k; y = Math.sin(a) * k; } else if (l > 1) { x /= l; y /= l; } this.x = x; this.z = y; this.renn = l > .92; st.firstElementChild.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; st.classList.toggle('renn', this.renn); };
    st.addEventListener('pointerdown', e => { sid = e.pointerId; st.setPointerCapture(sid); setz(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === sid) setz(e); }); const frei = e => { if (e.pointerId !== sid) return; sid = null; this.x = this.z = 0; this.renn = false; st.firstElementChild.style.transform = ''; st.classList.remove('renn'); }; st.addEventListener('pointerup', frei); st.addEventListener('pointercancel', frei);
    const knopf = (id, an, aus) => { const b = $(id); let p = null, lx, ly; b.addEventListener('pointerdown', e => { if (!spiel.an || spiel.pause) return; p = e.pointerId; lx = e.clientX; ly = e.clientY; b.setPointerCapture(p); b.classList.add('an'); an(); }); b.addEventListener('pointermove', e => { if (e.pointerId !== p) return; this.dreh(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; }); const l = e => { if (e.pointerId !== p) return; p = null; b.classList.remove('an'); aus?.(); }; b.addEventListener('pointerup', l); b.addEventListener('pointercancel', l); };
    knopf('#kAb', () => { this.ab = true; }, () => { this.ab = false; }); knopf('#kBau', () => { this.baut = true; spiel.bauen(); this.bauT = .32; }, () => { this.baut = false; }); knopf('#kHoch', () => { this.sprung = true; spiel.sprungTipp(); }, () => { this.sprung = false; });
    knopf('#kRunter', () => { if (spiel.p.flug || spiel.p.nass || spiel.flugTier()) this.runter = true; else { this.schleich = !this.schleich; $('#kRunter').classList.toggle('fest', this.schleich); } }, () => { this.runter = false; });
    addEventListener('keydown', e => { if (e.repeat || e.target.tagName === 'INPUT') return; this.t[e.code] = 1; spiel.taste(e.code); if (e.code === 'Space') spiel.sprungTipp(); }); addEventListener('keyup', e => { delete this.t[e.code]; });
    document.addEventListener('pointerlockchange', () => { this.maus = document.pointerLockElement === fl; if (!this.maus) this.ab = false; }); addEventListener('mousemove', e => { if (this.maus) this.dreh(e.movementX * .6, e.movementY * .6); }); addEventListener('mouseup', () => { if (this.maus) this.ab = false; }); addEventListener('wheel', e => { if (this.maus) spiel.hud.weiter(Math.sign(e.deltaY)); });
    addEventListener('blur', () => this.leer());
  }
  leer() { this.t = {}; this.ab = this.baut = this.sprung = this.runter = false; this.zeiger = null; this.finger.clear(); this.x = this.z = 0; }
  dreh(x, y) { this.dx += x; this.dy += y; }
  lies(dt) {
    const T = this.t; for (const f of this.finger.values()) if (!f.zog && !f.halt && performance.now() - f.t > 300) { f.halt = true; this.zeiger = [f.x, f.y]; }
    if (this.baut && (this.bauT -= dt) < 0) { this.bauT = .2; this.s.bauen(); }
    let x = this.x + (T.KeyD ? 1 : 0) - (T.KeyA ? 1 : 0), z = this.z + (T.KeyS ? 1 : 0) - (T.KeyW ? 1 : 0); const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } const k = .0052 * opt.tempo, d = { x, z, lauf: this.renn || T.ShiftLeft, sprung: this.sprung || T.Space, ab: this.runter || T.KeyC || (this.schleich && !this.s.p.flug && !this.s.p.nass), dyaw: -this.dx * k, dpitch: -this.dy * k, abbau: this.ab || !!this.zeiger, zeiger: this.zeiger }; this.dx = this.dy = 0; return d;
  }
}
