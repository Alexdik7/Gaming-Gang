// Leitung zwischen den Geräten: ein Gastgeber, bis zu drei weitere, verbunden über einen vierstelligen Raumcode.
// Echt: WebRTC-Datenkanal über PeerJS (lib/peerjs.min.js, braucht Internet für die Vermittlung). Tests: BroadcastChannel im selben Browser (?net=local).
// Schnittstelle: host(code), join(code), redial(), send(an|null, text), drop(id), close(), Rückrufe onMsg(von, text), onJoin(id), onLeave(id), onStatus(s). Übernommen aus junglepop/js/netz/netz.js. ?peer=<Port> nimmt eine eigene Vermittlung auf diesem Rechner (Prüfung)
export const makeCode = () => String(Math.floor(1000 + Math.random() * 9000));
export const cleanCode = s => { const d = String(s || '').replace(/\D/g, '').slice(0, 4); return d.length === 4 ? d : null; };
const PRE = 'spw-', PORT = typeof location !== 'undefined' && +new URLSearchParams(location.search).get('peer');

class LocalTransport {
  constructor() { this.id = 'c' + Math.random().toString(36).slice(2, 8); }
  open(code, asHost) {
    this.isHost = asHost; this.code = code; if (asHost) this.id = 'host';
    this.ch = new BroadcastChannel(PRE + code);
    this.ch.onmessage = e => {
      const m = e.data; if (m.to && m.to !== this.id) return; if (m.from === this.id) return;
      if (m.sys === 'join') { if (this.isHost) { this.ch.postMessage({ from: 'host', to: m.from, sys: 'hostHere' }); this.onJoin && this.onJoin(m.from); } return; }
      if (m.sys === 'leave') { if (this.isHost || m.from === 'host') this.onLeave && this.onLeave(m.from); return; }
      if (m.sys === 'hostHere') { this.ready && this.ready(); this.ready = null; return; }
      if (!this.isHost && m.from !== 'host') return;
      this.onMsg && this.onMsg(m.from, m.msg);
    };
    return asHost ? Promise.resolve() : this.redial();
  }
  redial() {
    if (!this.ch) return Promise.reject(new Error('closed'));
    return new Promise((res, rej) => {
      this.ready = res; this.ch.postMessage({ from: this.id, to: 'host', sys: 'join' });
      setTimeout(() => { if (this.ready === res) { this.ready = null; rej(new Error('peer-unavailable')); } }, 1200);
    });
  }
  host(code) { return this.open(code, true); }
  join(code) { return this.open(code, false); }
  send(to, msg) { this.ch && this.ch.postMessage({ from: this.id, to: this.isHost ? to : 'host', msg }); }
  drop() {}
  close() { if (this.ch) { this.ch.postMessage({ from: this.id, sys: 'leave' }); this.ch.close(); this.ch = null; } }
}

class PeerTransport {
  constructor() { this.conns = new Map(); }
  lib() {
    if (window.Peer) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = res; s.onerror = () => rej(new Error('lib')); document.head.appendChild(s); });
  }
  wire(conn, key) {
    conn.on('data', d => this.onMsg && this.onMsg(key, d));
    conn.on('close', () => { if (this.conns.get(key) === conn) { this.conns.delete(key); this.onLeave && this.onLeave(key); } });
    conn.on('error', () => {});
  }
  // Mehrere STUN-Server und die TURN-Relays von PeerJS, falls das WLAN keine direkte Verbindung zulässt
  opts() { return { debug: 0, ...(PORT ? { host: '127.0.0.1', port: PORT, path: '/' } : {}), config: { iceServers: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
    { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
  ] } }; }
  setStatus(s) { if (this.status !== s) { this.status = s; this.onStatus && this.onStatus(s); } }

  // ---- Gastgeber: der Raum bleibt offen, auch wenn das Handy die App kurz in den Hintergrund schickt
  async host(code) {
    await this.lib(); this.isHost = true; this.code = code; this.closed = false;
    await this.openHost(true);
    this.onVis = () => { if (!document.hidden) this.heal(); };
    document.addEventListener('visibilitychange', this.onVis);
    this.healT = setInterval(() => this.heal(), 4000);
  }
  openHost(first) {
    return new Promise((res, rej) => {
      const alt = this.peer; this.peer = null; try { alt && alt.destroy(); } catch { }
      const p = this.peer = new window.Peer(PRE + this.code, this.opts());
      const to = setTimeout(() => { if (first) rej(new Error('timeout')); else res(); }, 12000);
      p.on('open', () => { clearTimeout(to); this.setStatus('open'); res(); });
      p.on('error', e => { clearTimeout(to); if (first && !p.open) { rej(e); return; } if (/network|server|socket|unavailable-id/.test(e && e.type || '')) this.setStatus('lost'); res(); });
      p.on('connection', conn => { conn.on('open', () => { this.conns.set(conn.peer, conn); this.wire(conn, conn.peer); this.onJoin && this.onJoin(conn.peer); }); });
      p.on('disconnected', () => { if (this.closed || this.peer !== p) return; this.setStatus('lost'); try { p.reconnect(); } catch { } }); // destroy() löst das auch aus: ein geschlossener Raum darf sich nicht wieder anmelden, sonst bleibt der Code belegt
      p.on('close', () => this.setStatus('lost'));
    });
  }
  heal() {   // Verbindung zum Vermittler wiederherstellen, damit weitere Handys beitreten oder zurückkommen können
    if (this.closed || !this.isHost || this.healing) return;
    const p = this.peer; if (p && p.open && !p.disconnected && !p.destroyed) { this.setStatus('open'); return; }
    this.healing = true; const done = () => { this.healing = false; };
    if (p && p.disconnected && !p.destroyed) { try { p.reconnect(); } catch { } setTimeout(done, 3000); return; }
    this.openHost(false).then(done, done);
  }

  // ---- Mitspieler
  async join(code) {
    await this.lib(); this.isHost = false; this.code = code; this.closed = false;
    let last;
    for (let i = 0; i < 3; i++) {
      try { await this.joinOnce(); return; } catch (e) { last = e; try { this.peer && this.peer.destroy(); } catch { } if (/peer-unavailable/.test(e && e.type || '') || i === 2) break; await new Promise(r => setTimeout(r, 2000)); }
    }
    throw last;
  }
  joinOnce() {
    return new Promise((res, rej) => {
      const p = this.peer = new window.Peer(this.opts());
      const to = setTimeout(() => rej(new Error('timeout')), 15000);
      p.on('error', e => { clearTimeout(to); rej(e); });
      p.on('open', () => this.dial().then(() => { clearTimeout(to); res(); }, e => { clearTimeout(to); rej(e); }));
    });
  }
  dial() {
    return new Promise((res, rej) => {
      const conn = this.peer.connect(PRE + this.code, { reliable: true });
      const to = setTimeout(() => { try { conn.close(); } catch { } rej(new Error('ice')); }, 12000);
      conn.on('open', () => { clearTimeout(to); this.conns.set('host', conn); this.hostConn = conn; this.wire(conn, 'host'); res(); });
      conn.on('error', e => { clearTimeout(to); rej(e); });
    });
  }
  redial() {   // nach Abbruch: eigene Anmeldung beim Vermittler prüfen, dann den Gastgeber neu anwählen
    if (this.closed) return Promise.reject(new Error('closed'));
    try { this.hostConn && this.hostConn.close(); } catch { }
    const p = this.peer;
    if (!p || p.destroyed || p.disconnected || !p.open) { try { p && p.destroy(); } catch { } return this.joinOnce(); }
    return this.dial();
  }
  send(to, msg) {
    if (!this.isHost) { if (this.hostConn && this.hostConn.open) this.hostConn.send(msg); return; }
    if (to) { const c = this.conns.get(to); if (c && c.open) c.send(msg); } else for (const c of this.conns.values()) if (c.open) c.send(msg);
  }
  drop(id) { const c = this.conns.get(id); this.conns.delete(id); try { c && c.close(); } catch { } }
  close() { this.closed = true; clearInterval(this.healT); if (this.onVis) document.removeEventListener('visibilitychange', this.onVis); try { this.peer && this.peer.destroy(); } catch { } this.conns.clear(); }
}
export const makeTransport = () => (typeof location !== 'undefined' && /net=local/.test(location.search)) ? new LocalTransport() : new PeerTransport();

// Verständliche Fehlermeldung je Fehlertyp
export function explain(e) {
  const t = (e && (e.type || e.message)) || String(e);
  if (/peer-unavailable/.test(t)) return 'Raum nicht gefunden. Stimmt der Code? Der Gastgeber muss das Spiel offen haben.';
  if (/unavailable-id/.test(t)) return 'Dieser Raumcode ist gerade belegt. Bitte versuche es noch einmal.';
  if (/^ice$/.test(t)) return 'Raum gefunden, aber die Geräte erreichen sich nicht. Probiert einen Handy-Hotspot statt des WLANs.';
  if (/network|server-error|socket|timeout/.test(t)) return 'Vermittlung nicht erreichbar. Ist das Internet an?';
  if (/browser-incompatible|lib/.test(t)) return 'Das klappt in diesem Browser nicht. Bitte lade die Seite neu.';
  return 'Verbindung fehlgeschlagen (' + String(t).slice(0, 40) + ').';
}
