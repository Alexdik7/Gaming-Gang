// Retouren-Erfassung: Server mit Anmeldung, Datenbank, DHL-Abfrage und Plattform-Anbindung.
// Start: node server.js   (Einstellungen über Umgebungsvariablen, siehe README.md)
'use strict';
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { openStore } = require('./store');

const PUB = path.join(__dirname, 'public');
const PLATS = ['cannaleo', 'doktorabc', 'bloomwell'];
const PLAT_NAME = { cannaleo: 'Cannaleo', doktorabc: 'DoktorABC', bloomwell: 'Bloomwell' };
const SESSION_MS = 12 * 3600e3;
const DHL_URL = process.env.DHL_API_URL || 'https://api-eu.dhl.com/track/shipments';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };

let db;
class Err extends Error { constructor(code, msg) { super(msg); this.code = code; } }

/* ---------- Anmeldung ---------- */
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
function hashPw(pw) { const salt = crypto.randomBytes(16).toString('hex'); return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') }; }
function checkPw(pw, rec) { const a = crypto.scryptSync(pw, rec.salt, 64), b = Buffer.from(rec.hash, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b); }
const cleanName = s => String(s || '').trim().toLowerCase();
function needPw(pw) { if (typeof pw !== 'string' || pw.length < 10) throw new Err(400, 'Das Passwort braucht mindestens 10 Zeichen.'); return pw; }
const pub = u => ({ name: u.name, role: u.role });

const fails = new Map(); // Name|IP → { n, until }
function throttle(key) { const f = fails.get(key); if (f && f.until > Date.now()) throw new Err(429, 'Zu viele Fehlversuche. Bitte in 15 Minuten erneut versuchen.'); }
function failed(key) { const f = fails.get(key) || { n: 0, until: 0 }; f.n++; if (f.n >= 5) { f.until = Date.now() + 15 * 60e3; f.n = 0; } fails.set(key, f); }

function sid(req) { const m = /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie || ''); return m && m[1]; }
const isHttps = req => req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted;
const cookie = (req, val, age) => `sid=${val}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${isHttps(req) ? '; Secure' : ''}`;

async function auth(req, admin) {
  const t = sid(req); if (!t) throw new Err(401, 'Bitte anmelden.');
  const key = sha(t), s = db.get('sessions', key);
  if (!s || s.exp < Date.now()) { if (s) await db.del('sessions', key); throw new Err(401, 'Die Sitzung ist abgelaufen. Bitte neu anmelden.'); }
  const u = db.get('users', s.user); if (!u) throw new Err(401, 'Bitte anmelden.');
  if (s.exp - Date.now() < SESSION_MS / 2) await db.put('sessions', key, { user: s.user, exp: Date.now() + SESSION_MS });
  if (admin && u.role !== 'admin') throw new Err(403, 'Das darf nur die Verwaltung.');
  return u;
}
async function dropSessions(user) { for (const [k, s] of Object.entries(sessionsOf())) if (s.user === user) await db.del('sessions', k); }
function sessionsOf() { return Object.fromEntries(db.keys('sessions').map(k => [k, db.get('sessions', k)])); }

/* ---------- Einstellungen ---------- */
function settings() {
  const s = db.get('settings', 'main') || {};
  s.poll = s.poll || 30; s.plat = s.plat || {};
  for (const p of PLATS) s.plat[p] = Object.assign({ url: '', token: '', path: '/orders/{code}' }, s.plat[p]);
  return s;
}
const dhlKey = () => process.env.DHL_API_KEY || settings().dhlKey || '';
function maskSettings() {
  const s = settings();
  return { poll: s.poll, dhlKeySet: !!dhlKey(), dhlKeyEnv: !!process.env.DHL_API_KEY,
    plat: Object.fromEntries(PLATS.map(p => [p, { url: s.plat[p].url, path: s.plat[p].path, tokenSet: !!s.plat[p].token }])) };
}

/* ---------- DHL ---------- */
async function dhlTrack(no) {
  const key = dhlKey(); if (!key) throw new Err(400, 'Der DHL-Schlüssel fehlt. Die Verwaltung trägt ihn in den Einstellungen ein.');
  let r;
  try { r = await fetch(DHL_URL + '?language=de&trackingNumber=' + encodeURIComponent(no), { headers: { 'DHL-API-Key': key, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) }); }
  catch { throw new Err(502, 'DHL ist gerade nicht erreichbar.'); }
  if (r.status === 404) throw new Err(404, 'DHL kennt diese Sendungsnummer nicht.');
  if (r.status === 401) throw new Err(502, 'DHL lehnt den Schlüssel ab.');
  if (r.status === 429) throw new Err(429, 'Das DHL-Kontingent ist für heute erreicht.');
  if (!r.ok) throw new Err(502, 'DHL antwortet mit Fehler ' + r.status + '.');
  const s = ((await r.json()).shipments || [])[0]; if (!s) throw new Err(502, 'DHL liefert keine Daten.');
  const st = s.status || {};
  return { code: st.statusCode || 'unknown', text: st.description || st.status || '', t: st.timestamp,
    events: (s.events || []).map(e => ({ t: e.timestamp, text: e.description || e.status || '', loc: (e.location && e.location.address && e.location.address.addressLocality) || '' })) };
}
const fmt = t => t ? new Date(t).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
async function refresh(c, w) {
  const no = w === 'in' ? c.dhlIn : c.dhlOut; if (!no) throw new Err(400, 'Keine Sendungsnummer hinterlegt.');
  const tr = c.track[w] = c.track[w] || { seen: [] };
  try {
    const d = await dhlTrack(no);
    for (const e of d.events.slice().reverse()) {
      const id = e.t + '|' + e.text; if (tr.seen.includes(id)) continue; tr.seen.push(id);
      c.log.push({ t: new Date(e.t).getTime() || Date.now(), by: 'DHL', title: (w === 'in' ? 'Rücksendung' : 'Neuversand') + ': ' + e.text, text: e.loc, kind: 'dhl' });
    }
    if (d.code === 'delivered' && tr.code !== 'delivered' && w === 'out') c.log.push({ t: Date.now(), by: 'DHL', title: 'Neuversand zugestellt', text: 'Laut DHL zugestellt am ' + fmt(d.t), kind: 'dhl' });
    Object.assign(tr, { code: d.code, text: d.text, t: d.t, checked: Date.now(), err: '' });
  } catch (e) { tr.err = e.message; tr.checked = Date.now(); throw e; }
  finally { c.rev++; await db.put('cases', c.id, c); }
}
let lastPoll = 0, polling = false;
async function pollAll() {
  if (polling || !dhlKey()) return; polling = true; lastPoll = Date.now();
  try {
    for (const c of db.all('cases').filter(c => c.stage < 6)) for (const w of ['in', 'out']) {
      if (!(w === 'in' ? c.dhlIn : c.dhlOut) || (c.track[w] && c.track[w].code === 'delivered')) continue;
      try { await refresh(c, w); } catch (e) { if (e.code === 429 || e.code === 502) return; }
      await new Promise(r => setTimeout(r, 1200));
    }
  } finally { polling = false; }
}

/* ---------- Plattformen ---------- */
function deep(o, keys) {
  if (!o || typeof o !== 'object') return '';
  for (const k of Object.keys(o)) if (keys.includes(k.toLowerCase().replace(/[_-]/g, '')) && o[k] != null && typeof o[k] !== 'object') return String(o[k]).slice(0, 200);
  for (const k of Object.keys(o)) { const v = deep(o[k], keys); if (v) return v; }
  return '';
}
async function lookup(p, code) {
  if (!PLATS.includes(p)) throw new Err(400, 'Für diese Plattform gibt es keine Anbindung.');
  const k = settings().plat[p], name = PLAT_NAME[p];
  if (!k.url || !k.token) throw new Err(400, 'Für ' + name + ' sind Adresse und Token noch nicht hinterlegt.');
  let r;
  try { r = await fetch(k.url.replace(/\/+$/, '') + k.path.replace('{code}', encodeURIComponent(code)), { headers: { Authorization: 'Bearer ' + k.token, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) }); }
  catch { throw new Err(502, name + ' ist gerade nicht erreichbar.'); }
  if (r.status === 401 || r.status === 403) throw new Err(502, name + ' lehnt den Token ab.');
  if (r.status === 404) throw new Err(404, name + ' kennt diese Nummer nicht.');
  if (!r.ok) throw new Err(502, name + ' antwortet mit Fehler ' + r.status + '.');
  let j; try { j = await r.json(); } catch { throw new Err(502, name + ' liefert keine lesbaren Daten.'); }
  return { orderNo: deep(j, ['ordernumber', 'orderno', 'orderid', 'bestellnummer']), patRef: deep(j, ['patientid', 'patientnumber', 'customerid', 'patientennummer']),
    patName: deep(j, ['patientname', 'customername', 'fullname', 'name']), product: deep(j, ['productname', 'product', 'title', 'sorte']),
    qty: deep(j, ['quantity', 'amount', 'menge', 'grams']), dhlIn: deep(j, ['returntrackingnumber', 'trackingnumber', 'trackingcode', 'sendungsnummer']) };
}

/* ---------- Vorgänge ---------- */
const TEXT = ['plat', 'orderNo', 'patRef', 'patName', 'dhlIn', 'dhlOut', 'product', 'qty', 'batch', 'reason', 'decision'];
const str = (v, n = 300) => String(v == null ? '' : v).trim().slice(0, n);
const entry = (u, title, text) => ({ t: Date.now(), by: u.name, title: str(title, 120), text: str(text, 2000), kind: '' });
function newCase(u, d) {
  if (!str(d.orderNo) && !str(d.dhlIn)) throw new Err(400, 'Bitte Bestellnummer oder DHL-Sendungsnummer angeben.');
  const created = Number(d.created) > 0 ? Number(d.created) : Date.now();
  const c = { id: 'R-' + Date.now().toString(36).toUpperCase().slice(-5) + crypto.randomBytes(1).toString('hex').toUpperCase(), rev: 1, created, stage: 1,
    sum: { 0: 'Angenommen von ' + u.name }, track: {}, log: [] };
  for (const k of TEXT) c[k] = str(d[k]);
  c.dhlIn = c.dhlIn.replace(/\s/g, ''); c.dhlOut = ''; c.decision = '';
  c.log.push(Object.assign(entry(u, 'Eingang erfasst', str(d.note, 2000) || 'Rücksendung im Wareneingang angenommen.'), { t: Math.min(created, Date.now()) }));
  return c;
}
function patch(u, c, b) {
  if (b.rev !== c.rev) throw new Err(409, 'Der Vorgang wurde inzwischen geändert.');
  const set = b.set || {};
  for (const k of TEXT) if (k in set) c[k] = str(set[k]);
  if (!['', 'neuversand', 'vernichtung'].includes(c.decision)) c.decision = '';
  c.dhlIn = c.dhlIn.replace(/\s/g, ''); c.dhlOut = c.dhlOut.replace(/\s/g, '');
  if (!c.dhlOut) delete c.track.out;
  if ('stage' in set) {
    const s = Number(set.stage);
    if (!Number.isInteger(s) || s < 1 || s > 6 || Math.abs(s - c.stage) > 1) throw new Err(400, 'Dieser Schritt ist nicht möglich.');
    c.stage = s;
  }
  if (set.sum && typeof set.sum === 'object') { c.sum = {}; for (let i = 0; i < 6; i++) if (set.sum[i] != null) c.sum[i] = str(set.sum[i], 2000); }
  if (set.destroyed && typeof set.destroyed === 'object') { c.destroyed = {}; for (const k of ['when', 'qty', 'method', 'by', 'witness']) c.destroyed[k] = str(set.destroyed[k]); }
  for (const l of Array.isArray(b.log) ? b.log.slice(0, 5) : []) c.log.push(entry(u, l.title, l.text));
  c.rev++;
}

/* ---------- HTTP ---------- */
async function body(req) {
  let n = 0; const ch = [];
  for await (const c of req) { n += c.length; if (n > 200e3) throw new Err(413, 'Die Anfrage ist zu groß.'); ch.push(c); }
  if (!ch.length) return {};
  try { const j = JSON.parse(Buffer.concat(ch).toString('utf8')); return j && typeof j === 'object' ? j : {}; } catch { throw new Err(400, 'Ungültige Anfrage.'); }
}
function send(res, code, obj, extra) { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra)); res.end(JSON.stringify(obj)); }

async function apiRoute(req, res, url) {
  const m = req.method, p = url.pathname;
  if (m !== 'GET' && req.headers['x-requested-with'] !== 'retouren') throw new Err(403, 'Anfrage abgelehnt.');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

  if (p === '/api/login' && m === 'POST') {
    const b = await body(req), name = cleanName(b.user), key = name + '|' + ip;
    throttle(key);
    const u = db.get('users', name);
    if (!u || typeof b.password !== 'string' || !checkPw(b.password, u.pw)) { failed(key); throw new Err(401, 'Name oder Passwort stimmt nicht.'); }
    fails.delete(key);
    const t = crypto.randomBytes(32).toString('hex');
    await db.put('sessions', sha(t), { user: name, exp: Date.now() + SESSION_MS });
    return send(res, 200, { me: pub(u) }, { 'Set-Cookie': cookie(req, t, SESSION_MS / 1000) });
  }
  if (p === '/api/logout' && m === 'POST') {
    const t = sid(req); if (t) await db.del('sessions', sha(t));
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, '', 0) });
  }
  const u = await auth(req);
  if (p === '/api/me' && m === 'GET') return send(res, 200, { me: pub(u) });
  if (p === '/api/password' && m === 'POST') {
    const b = await body(req);
    if (typeof b.old !== 'string' || !checkPw(b.old, u.pw)) throw new Err(400, 'Das bisherige Passwort stimmt nicht.');
    u.pw = hashPw(needPw(b.password)); await db.put('users', u.name, u);
    return send(res, 200, { ok: true });
  }
  if (p === '/api/cases' && m === 'GET') return send(res, 200, { cases: db.all('cases') });
  if (p === '/api/cases' && m === 'POST') {
    const c = newCase(u, await body(req)); await db.put('cases', c.id, c);
    if (c.dhlIn && dhlKey()) try { await refresh(c, 'in'); } catch { /* steht in c.track.in.err */ }
    return send(res, 201, { case: c });
  }
  const cm = /^\/api\/cases\/([A-Z0-9-]{3,20})(\/track)?$/.exec(p);
  if (cm) {
    const c = db.get('cases', cm[1]); if (!c) throw new Err(404, 'Diesen Vorgang gibt es nicht mehr.');
    if (cm[2] && m === 'POST') {
      const b = await body(req); let error = '';
      try { await refresh(c, b.w === 'out' ? 'out' : 'in'); } catch (e) { error = e.message; }
      return send(res, 200, { case: c, error });
    }
    if (!cm[2] && m === 'PUT') { patch(u, c, await body(req)); await db.put('cases', c.id, c); return send(res, 200, { case: c }); }
    if (!cm[2] && m === 'DELETE') { await auth(req, true); await db.del('cases', c.id); return send(res, 200, { ok: true }); }
  }
  if (p === '/api/lookup' && m === 'POST') { const b = await body(req); return send(res, 200, { data: await lookup(str(b.plat), str(b.code)) }); }

  // ab hier nur Verwaltung
  if (p === '/api/settings' && m === 'GET') { await auth(req, true); return send(res, 200, { settings: maskSettings() }); }
  if (p === '/api/settings' && m === 'PUT') {
    await auth(req, true);
    const b = await body(req), s = settings();
    s.poll = Math.min(240, Math.max(10, Number(b.poll) || 30));
    if (str(b.dhlKey)) s.dhlKey = str(b.dhlKey);
    for (const k of PLATS) {
      const n = (b.plat || {})[k] || {}, url = str(n.url);
      if (url && !/^https:\/\//i.test(url)) throw new Err(400, 'Die Adresse für ' + PLAT_NAME[k] + ' muss mit https:// beginnen.');
      s.plat[k].url = url; s.plat[k].path = str(n.path) || '/orders/{code}';
      if (str(n.token, 2000)) s.plat[k].token = str(n.token, 2000);
    }
    await db.put('settings', 'main', s);
    return send(res, 200, { settings: maskSettings() });
  }
  if (p === '/api/users' && m === 'GET') { await auth(req, true); return send(res, 200, { users: db.all('users').map(pub) }); }
  if (p === '/api/users' && m === 'POST') {
    await auth(req, true);
    const b = await body(req), name = cleanName(b.name);
    if (!/^[a-z0-9._-]{2,20}$/.test(name)) throw new Err(400, 'Der Name braucht 2 bis 20 Zeichen: Buchstaben, Ziffern, Punkt, Strich.');
    const old = db.get('users', name), role = b.role === 'admin' ? 'admin' : 'user';
    if (old && old.role === 'admin' && role !== 'admin' && db.all('users').filter(x => x.role === 'admin').length < 2) throw new Err(400, 'Es muss mindestens eine Verwaltung geben.');
    const nu = { name, role, pw: b.password || !old ? hashPw(needPw(b.password)) : old.pw };
    await db.put('users', name, nu);
    if (old && b.password) await dropSessions(name);
    return send(res, 200, { users: db.all('users').map(pub) });
  }
  const um = /^\/api\/users\/([a-z0-9._-]{2,20})$/.exec(p);
  if (um && m === 'DELETE') {
    await auth(req, true);
    if (um[1] === u.name) throw new Err(400, 'Das eigene Konto lässt sich nicht löschen.');
    await db.del('users', um[1]); await dropSessions(um[1]);
    return send(res, 200, { users: db.all('users').map(pub) });
  }
  throw new Err(404, 'Nicht gefunden.');
}

function staticFile(req, res, url) {
  let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html';
  const file = path.join(PUB, path.normalize(p));
  if (!file.startsWith(PUB + path.sep) || !TYPES[path.extname(file)] || !fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Nicht gefunden'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}

async function handle(req, res) {
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/health') return send(res, 200, { ok: true, speicher: db.kind });
    if (url.pathname.startsWith('/api/')) return await apiRoute(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new Err(405, 'Nicht erlaubt.');
    return staticFile(req, res, url);
  } catch (e) {
    if (!(e instanceof Err)) console.error(e);
    send(res, e instanceof Err ? e.code : 500, { error: e instanceof Err ? e.message : 'Serverfehler. Bitte erneut versuchen.' });
  }
}

async function start(opts = {}) {
  db = await openStore(opts.file || process.env.DATA_FILE || path.join(__dirname, 'data', 'retouren.json'));
  if (!db.all('users').length) {
    const name = cleanName(process.env.ADMIN_USER) || 'admin';
    let pw = process.env.ADMIN_PASSWORD;
    if (!pw || pw.length < 10) { pw = crypto.randomBytes(9).toString('base64url'); console.log(`Erstes Konto angelegt: Name "${name}", Passwort "${pw}" – bitte sofort ändern.`); }
    await db.put('users', name, { name, role: 'admin', pw: hashPw(pw) });
  }
  const server = http.createServer(handle);
  const timer = setInterval(async () => {
    for (const [k, s] of Object.entries(sessionsOf())) if (s.exp < Date.now()) await db.del('sessions', k);
    if (Date.now() - lastPoll >= settings().poll * 60e3) pollAll().catch(e => console.error(e));
  }, 60e3);
  timer.unref();
  await new Promise(r => server.listen(opts.port ?? process.env.PORT ?? 8060, r));
  console.log(`Retouren-Erfassung läuft auf Port ${server.address().port} (Speicher: ${db.kind})`);
  return { server, port: server.address().port, pollAll, close: async () => { clearInterval(timer); await new Promise(r => server.close(r)); await db.close(); } };
}

if (require.main === module) start().catch(e => { console.error(e); process.exit(1); });
module.exports = { start };
