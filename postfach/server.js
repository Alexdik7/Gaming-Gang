// Postfach-Assistent: holt die Mails des gemeinsamen Outlook-Postfachs, ordnet sie ein, schreibt Antwort-Entwürfe,
// erinnert an offene Mails und legt geprüfte Antworten als Entwurf in Outlook ab. Gesendet wird nur aus Outlook.
// Start: node server.js   (Beispieldaten ohne Outlook: DEMO=1 node server.js) – Einstellungen siehe README.md
'use strict';
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const webpush = require('web-push');
const { openStore } = require('./store');
const { graphSource, demoSource } = require('./graph');
const { analyse, TOPICS, DEFAULT_TEMPLATES, findNumbers } = require('./ai');

const PUB = path.join(__dirname, 'public');
const SESSION_MS = 12 * 3600e3, WINDOW_MS = 14 * 86400e3, FRESH_MS = 48 * 3600e3;
const DHL_URL = process.env.DHL_API_URL || 'https://api-eu.dhl.com/track/shipments';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };

let db, demo = null, graph = null, graphKey = '';
const state = { lastSync: 0, error: '', syncing: false, folders: {}, inbox: '' };
class Err extends Error { constructor(code, msg) { super(msg); this.code = code; } }

/* ---------- Anmeldung ---------- */
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
function hashPw(pw) { const salt = crypto.randomBytes(16).toString('hex'); return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') }; }
function checkPw(pw, rec) { const a = crypto.scryptSync(pw, rec.salt, 64), b = Buffer.from(rec.hash, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b); }
const cleanName = s => String(s || '').trim().toLowerCase();
function needPw(pw) { if (typeof pw !== 'string' || pw.length < 10) throw new Err(400, 'Das Passwort braucht mindestens 10 Zeichen.'); return pw; }
const pub = u => ({ name: u.name, role: u.role, folder: u.folder || u.name });
const str = (v, n = 300) => String(v == null ? '' : v).trim().slice(0, n);

const fails = new Map();
function throttle(key) { const f = fails.get(key); if (f && f.until > Date.now()) throw new Err(429, 'Zu viele Fehlversuche. Bitte in 15 Minuten erneut versuchen.'); }
function failed(key) { const f = fails.get(key) || { n: 0, until: 0 }; f.n++; if (f.n >= 5) { f.until = Date.now() + 15 * 60e3; f.n = 0; } fails.set(key, f); }
function sid(req) { const m = /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie || ''); return m && m[1]; }
const isHttps = req => req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted;
const cookie = (req, val, age) => `sid=${val}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${isHttps(req) ? '; Secure' : ''}`;
async function auth(req) {
  const t = sid(req); if (!t) throw new Err(401, 'Bitte anmelden.');
  const key = sha(t), s = db.get('sessions', key);
  if (!s || s.exp < Date.now()) { if (s) await db.del('sessions', key); throw new Err(401, 'Die Sitzung ist abgelaufen. Bitte neu anmelden.'); }
  const u = db.get('users', s.user); if (!u) throw new Err(401, 'Bitte anmelden.');
  if (s.exp - Date.now() < SESSION_MS / 2) await db.put('sessions', key, { user: s.user, exp: Date.now() + SESSION_MS });
  return u;
}
const admin = u => { if (u.role !== 'admin') throw new Err(403, 'Das darf nur die Verwaltung.'); };
async function dropSessions(user) { for (const k of db.keys('sessions')) if (db.get('sessions', k).user === user) await db.del('sessions', k); }

/* ---------- Einstellungen und Quellen ---------- */
function settings() {
  const s = db.get('settings', 'main') || {};
  s.remindHours = s.remindHours || 4; s.notes = s.notes || '';
  s.outlook = Object.assign({ tenant: '', clientId: '', secret: '', mailbox: '' }, s.outlook);
  return s;
}
function outlookCfg() {
  const o = settings().outlook, e = process.env;
  return { tenant: e.MS_TENANT_ID || o.tenant, clientId: e.MS_CLIENT_ID || o.clientId, secret: e.MS_CLIENT_SECRET || o.secret, mailbox: e.MAILBOX || o.mailbox };
}
const aiKey = () => process.env.ANTHROPIC_API_KEY || settings().aiKey || '';
const dhlKey = () => process.env.DHL_API_KEY || settings().dhlKey || '';
function source() {
  if (process.env.DEMO) return demo || (demo = demoSource());
  const c = outlookCfg(); if (!c.tenant || !c.clientId || !c.secret || !c.mailbox) return null;
  const k = JSON.stringify(c); if (k !== graphKey) { graph = graphSource(c); graphKey = k; }
  return graph;
}
function maskSettings() {
  const s = settings(), o = outlookCfg();
  return { remindHours: s.remindHours, notes: s.notes, aiKeySet: !!aiKey(), dhlKeySet: !!dhlKey(),
    outlook: { tenant: o.tenant, clientId: o.clientId, mailbox: o.mailbox, secretSet: !!o.secret } };
}
const status = () => ({ quelle: source() ? source().kind : '', lastSync: state.lastSync, error: state.error, ki: !!aiKey(), dhl: !!dhlKey() });

/* ---------- DHL ---------- */
async function dhlStatus(no) {
  const key = dhlKey(); if (!key || !no) return null;
  try {
    const r = await fetch(DHL_URL + '?language=de&trackingNumber=' + encodeURIComponent(no), { headers: { 'DHL-API-Key': key, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) return { no, text: r.status === 404 ? 'DHL kennt diese Sendungsnummer nicht.' : 'DHL-Status gerade nicht abrufbar.', ok: false, checked: Date.now() };
    const s = ((await r.json()).shipments || [])[0], st = (s && s.status) || {};
    const when = st.timestamp ? new Date(st.timestamp).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    return { no, text: [st.description || st.status || 'kein Status', when].filter(Boolean).join(' – '), ok: true, checked: Date.now() };
  } catch { return { no, text: 'DHL-Status gerade nicht abrufbar.', ok: false, checked: Date.now() }; }
}

/* ---------- Mitteilungen ---------- */
function initPush() {
  const s = settings();
  if (!s.vapid) { s.vapid = webpush.generateVAPIDKeys(); db.put('settings', 'main', s); }
  webpush.setVapidDetails(process.env.PUSH_CONTACT || 'mailto:postfach@example.org', s.vapid.publicKey, s.vapid.privateKey);
}
async function push(user, title, body) {
  for (const k of db.keys('push')) {
    const p = db.get('push', k); if (p.user !== user) continue;
    try { await webpush.sendNotification(p.sub, JSON.stringify({ title, body }), { TTL: 3600 }); }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await db.del('push', k); }
  }
}
const receivers = m => (m.owner ? [m.owner] : db.all('users').map(u => u.name));
function quiet() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date());
  const hour = +p.find(x => x.type === 'hour').value, day = p.find(x => x.type === 'weekday').value;
  return day === 'Sun' || hour < 7 || hour >= 20;
}
async function notify(mails, title) {
  const per = {};
  for (const m of mails) for (const u of receivers(m)) (per[u] = per[u] || []).push(m);
  for (const [u, list] of Object.entries(per)) await push(u, title(list.length), list.slice(0, 3).map(m => `${m.fromName || m.fromAddr}: ${m.subject}`).join('\n'));
}
async function remind() {
  if (quiet()) return;
  const now = Date.now(), due = db.all('mails').filter(m => m.status === 'offen' && m.needsReply !== false
    && now - m.received > settings().remindHours * 3600e3 && now - (m.lastRemind || 0) > 24 * 3600e3);
  if (!due.length) return;
  for (const m of due) { m.lastRemind = now; await db.put('mails', m.id, m); }
  await notify(due, n => n === 1 ? 'Eine E-Mail wartet auf Antwort' : n + ' E-Mails warten auf Antwort');
}

/* ---------- Abgleich mit dem Postfach ---------- */
const templates = () => db.all('templates').sort((a, b) => a.title.localeCompare(b.title, 'de'));
async function analyseMail(m, hint) {
  const src = source(); if (!src) throw new Err(400, 'Das Postfach ist noch nicht verbunden.');
  const body = await src.body(m.id);
  const no = findNumbers(m.subject + '\n' + body).trackingNo;
  const dhl = await dhlStatus(no);
  const r = await analyse({ mail: { ...m, body }, templates: templates(), notes: settings().notes, dhl, hint: str(hint, 500) }, aiKey());
  Object.assign(m, { topic: r.topic, sender: r.sender, needsReply: r.needsReply, summary: str(r.summary, 600), orderNo: str(r.orderNo, 60), trackingNo: str(r.trackingNo || no, 60),
    draft: String(r.draft || '').slice(0, 8000), draftBy: r.by, aiError: r.aiError || '', dhl: dhl || null, pending: false, outlookDraft: 0 });
  await db.put('mails', m.id, m);
  return body;
}
// Abgleiche laufen nacheinander: Wer einen anstößt, bekommt den Stand nach seinem eigenen Lauf.
let chain = Promise.resolve();
function sync() { return (chain = chain.then(doSync, doSync)); }
async function doSync() {
  const src = source(); if (!src) return;
  state.syncing = true;
  try {
    const now = Date.now(), since = now - WINDOW_MS, first = !settings().synced;
    const { inbox, list } = await src.folders();
    state.inbox = inbox; state.folders = {};
    const owners = [[inbox, '']];
    for (const u of db.all('users')) { const f = list.find(x => x.name.toLowerCase() === (u.folder || u.name).toLowerCase()); if (f) { state.folders[u.name] = f.id; owners.push([f.id, u.name]); } }
    const seen = new Set(), fresh = [];
    for (const [fid, owner] of owners) for (const g of await src.messages(fid, since)) {
      seen.add(g.id);
      let m = db.get('mails', g.id);
      if (!m) { m = { ...g, owner, status: 'offen', topic: '', summary: '', draft: '', pending: true, added: now }; fresh.push(m); await db.put('mails', m.id, m); }
      else if (m.owner !== owner || m.status === 'entfernt') { m.owner = owner; if (m.status === 'entfernt') m.status = 'offen'; await db.put('mails', m.id, m); }
    }
    const sent = await src.sent(since);
    for (const m of db.all('mails')) {
      if (m.status !== 'offen') continue;
      if (sent[m.conv] > m.received) { m.status = 'beantwortet'; m.doneAt = sent[m.conv]; m.doneBy = 'Outlook'; await db.put('mails', m.id, m); }
      else if (m.received >= since && !seen.has(m.id)) { m.status = 'entfernt'; await db.put('mails', m.id, m); }
    }
    const news = [];
    for (const m of fresh) {
      if (m.status !== 'offen' || now - m.received > FRESH_MS) continue; // ältere Mails werden beim Öffnen eingeordnet
      try { await analyseMail(m); } catch (e) { m.aiError = e.message; }
      if (m.needsReply !== false) news.push(m);
    }
    if (first) { const s = settings(); s.synced = true; await db.put('settings', 'main', s); }
    else if (news.length && !quiet()) await notify(news, n => n === 1 ? 'Neue E-Mail im Postfach' : n + ' neue E-Mails im Postfach');
    state.lastSync = now; state.error = '';
  } catch (e) { state.error = e.message || 'Abgleich fehlgeschlagen.'; if (!e.status && e.status !== 0) console.error(e); }
  finally { state.syncing = false; }
}

/* ---------- HTTP ---------- */
async function body(req) {
  let n = 0; const ch = [];
  for await (const c of req) { n += c.length; if (n > 200e3) throw new Err(413, 'Die Anfrage ist zu groß.'); ch.push(c); }
  if (!ch.length) return {};
  try { const j = JSON.parse(Buffer.concat(ch).toString('utf8')); return j && typeof j === 'object' ? j : {}; } catch { throw new Err(400, 'Ungültige Anfrage.'); }
}
function send(res, code, obj, extra) { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra)); res.end(JSON.stringify(obj)); }
const listMail = ({ draft, ...m }) => ({ ...m, hasDraft: !!draft });

async function apiRoute(req, res, url) {
  const m = req.method, p = url.pathname;
  if (m !== 'GET' && req.headers['x-requested-with'] !== 'postfach') throw new Err(403, 'Anfrage abgelehnt.');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

  if (p === '/api/login' && m === 'POST') {
    const b = await body(req), name = cleanName(b.user), key = name + '|' + ip;
    throttle(key);
    const u = db.get('users', name);
    if (!u || typeof b.password !== 'string' || !checkPw(b.password, u.pw)) { failed(key); throw new Err(401, 'Name oder Passwort stimmt nicht.'); }
    fails.delete(key);
    const t = crypto.randomBytes(32).toString('hex');
    await db.put('sessions', sha(t), { user: name, exp: Date.now() + SESSION_MS });
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, t, SESSION_MS / 1000) });
  }
  if (p === '/api/logout' && m === 'POST') {
    const t = sid(req); if (t) await db.del('sessions', sha(t));
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, '', 0) });
  }
  const u = await auth(req);
  if (p === '/api/state' && m === 'GET') return send(res, 200, { me: pub(u), users: db.all('users').map(pub), topics: TOPICS, status: status(), remindHours: settings().remindHours, pushKey: settings().vapid.publicKey });
  if (p === '/api/password' && m === 'POST') {
    const b = await body(req);
    if (typeof b.old !== 'string' || !checkPw(b.old, u.pw)) throw new Err(400, 'Das bisherige Passwort stimmt nicht.');
    u.pw = hashPw(needPw(b.password)); await db.put('users', u.name, u);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/mails' && m === 'GET') {
    const since = Date.now() - 30 * 86400e3;
    return send(res, 200, { mails: db.all('mails').filter(x => x.status !== 'entfernt' && (x.status === 'offen' || x.received > since)).map(listMail), status: status() });
  }
  const mm = /^\/api\/mails\/([^/]+)(\/draft|\/outlook)?$/.exec(p);
  if (mm) {
    const mail = db.get('mails', decodeURIComponent(mm[1])); if (!mail) throw new Err(404, 'Diese E-Mail gibt es nicht mehr.');
    const src = source(); if (!src) throw new Err(400, 'Das Postfach ist noch nicht verbunden.');
    if (!mm[2] && m === 'GET') {
      const text = mail.pending ? await analyseMail(mail) : await src.body(mail.id);
      return send(res, 200, { mail, body: text });
    }
    if (mm[2] === '/draft' && m === 'POST') { const b = await body(req); await analyseMail(mail, b.hint); return send(res, 200, { mail }); }
    if (mm[2] === '/outlook' && m === 'POST') {
      const b = await body(req), text = String(b.text || '').trim().slice(0, 8000);
      if (!text) throw new Err(400, 'Der Entwurf ist leer.');
      if (/\[BITTE PRÜFEN/.test(text)) throw new Err(400, 'Im Entwurf stehen noch Stellen mit „BITTE PRÜFEN“. Bitte zuerst ausfüllen.');
      await src.replyDraft(mail.id, text);
      // wer eine freie E-Mail bearbeitet, bekommt sie: in den eigenen Reiter verschieben
      if (!mail.owner && state.folders[u.name]) { try { await src.move(mail.id, state.folders[u.name]); mail.owner = u.name; } catch { /* bleibt im Posteingang */ } }
      Object.assign(mail, { draft: text, outlookDraft: Date.now(), draftUser: u.name }); await db.put('mails', mail.id, mail);
      return send(res, 200, { mail });
    }
    if (!mm[2] && m === 'PUT') {
      const b = await body(req);
      if ('owner' in b) {
        const o = cleanName(b.owner); if (o && !db.get('users', o)) throw new Err(400, 'Dieses Konto gibt es nicht.');
        const target = o ? state.folders[o] : state.inbox;
        if (o && !target) throw new Err(400, `Für ${o} gibt es im Postfach keinen Ordner mit diesem Namen.`);
        if (target && o !== mail.owner) await src.move(mail.id, target);
        mail.owner = o;
      }
      if ('status' in b) {
        if (!['offen', 'beantwortet', 'irrelevant'].includes(b.status)) throw new Err(400, 'Unbekannter Status.');
        mail.status = b.status; mail.doneBy = b.status === 'offen' ? '' : u.name; mail.doneAt = b.status === 'offen' ? 0 : Date.now(); if (b.status === 'offen') mail.lastRemind = 0;
      }
      if ('draft' in b) mail.draft = String(b.draft || '').slice(0, 8000);
      if ('topic' in b && TOPICS[b.topic]) mail.topic = b.topic;
      if ('note' in b) mail.note = str(b.note, 1000);
      await db.put('mails', mail.id, mail);
      return send(res, 200, { mail });
    }
  }

  if (p === '/api/templates' && m === 'GET') return send(res, 200, { templates: templates() });
  if (p === '/api/templates' && m === 'POST') {
    const b = await body(req), id = /^[a-z0-9]{3,20}$/.test(b.id || '') && db.get('templates', b.id) ? b.id : crypto.randomBytes(5).toString('hex');
    if (!str(b.title) || !str(b.text, 8000)) throw new Err(400, 'Titel und Text dürfen nicht leer sein.');
    await db.put('templates', id, { id, topic: TOPICS[b.topic] ? b.topic : 'sonstiges', title: str(b.title, 80), text: String(b.text).slice(0, 8000) });
    return send(res, 200, { templates: templates() });
  }
  const tm = /^\/api\/templates\/([a-z0-9]{3,20})$/.exec(p);
  if (tm && m === 'DELETE') { await db.del('templates', tm[1]); return send(res, 200, { templates: templates() }); }

  if (p === '/api/push' && m === 'POST') {
    const b = await body(req), s = b.sub;
    if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || !s.keys) throw new Err(400, 'Ungültige Anmeldung für Mitteilungen.');
    await db.put('push', sha(s.endpoint), { user: u.name, sub: { endpoint: s.endpoint, keys: { p256dh: str(s.keys.p256dh), auth: str(s.keys.auth) } } });
    await push(u.name, 'Mitteilungen sind eingeschaltet', 'So melden sich neue und offene E-Mails.');
    return send(res, 200, { ok: true });
  }
  if (p === '/api/sync' && m === 'POST') { await sync(); return send(res, 200, { status: status() }); }

  // ab hier nur Verwaltung
  if (p === '/api/settings' && m === 'GET') { admin(u); return send(res, 200, { settings: maskSettings() }); }
  if (p === '/api/settings' && m === 'PUT') {
    admin(u);
    const b = await body(req), s = settings(), o = b.outlook || {};
    s.remindHours = Math.min(72, Math.max(1, Number(b.remindHours) || 4)); s.notes = String(b.notes || '').slice(0, 6000);
    s.outlook.tenant = str(o.tenant, 100); s.outlook.clientId = str(o.clientId, 100); s.outlook.mailbox = str(o.mailbox, 200);
    if (str(o.secret)) s.outlook.secret = str(o.secret, 400);
    if (str(b.aiKey)) s.aiKey = str(b.aiKey, 400);
    if (str(b.dhlKey)) s.dhlKey = str(b.dhlKey, 200);
    await db.put('settings', 'main', s);
    sync().catch(() => {});
    return send(res, 200, { settings: maskSettings() });
  }
  if (p === '/api/users' && m === 'POST') {
    admin(u);
    const b = await body(req), name = cleanName(b.name);
    if (!/^[a-z0-9._-]{2,20}$/.test(name)) throw new Err(400, 'Der Name braucht 2 bis 20 Zeichen: Buchstaben, Ziffern, Punkt, Strich.');
    const old = db.get('users', name), role = b.role === 'admin' ? 'admin' : 'user';
    if (old && old.role === 'admin' && role !== 'admin' && db.all('users').filter(x => x.role === 'admin').length < 2) throw new Err(400, 'Es muss mindestens eine Verwaltung geben.');
    await db.put('users', name, { name, role, folder: str(b.folder, 80) || name, pw: b.password || !old ? hashPw(needPw(b.password)) : old.pw });
    if (old && b.password) await dropSessions(name);
    return send(res, 200, { users: db.all('users').map(pub) });
  }
  const um = /^\/api\/users\/([a-z0-9._-]{2,20})$/.exec(p);
  if (um && m === 'DELETE') {
    admin(u);
    if (um[1] === u.name) throw new Err(400, 'Das eigene Konto lässt sich nicht löschen.');
    await db.del('users', um[1]); await dropSessions(um[1]);
    for (const k of db.keys('push')) if (db.get('push', k).user === um[1]) await db.del('push', k);
    return send(res, 200, { users: db.all('users').map(pub) });
  }
  throw new Err(404, 'Nicht gefunden.');
}

function staticFile(res, url) {
  let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html';
  const file = path.join(PUB, path.normalize(p));
  if (!file.startsWith(PUB + path.sep) || !TYPES[path.extname(file)] || !fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Nicht gefunden'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}
async function handle(req, res) {
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/health') return send(res, 200, { ok: true, speicher: db.kind });
    if (url.pathname.startsWith('/api/')) return await apiRoute(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new Err(405, 'Nicht erlaubt.');
    return staticFile(res, url);
  } catch (e) {
    const known = e instanceof Err || typeof e.status === 'number';
    if (!known) console.error(e);
    send(res, e instanceof Err ? e.code : known ? 502 : 500, { error: known ? e.message : 'Serverfehler. Bitte erneut versuchen.' });
  }
}

async function start(opts = {}) {
  db = await openStore(opts.file || process.env.DATA_FILE || path.join(__dirname, 'data', 'postfach.json'));
  demo = null; graph = null; graphKey = ''; Object.assign(state, { lastSync: 0, error: '', syncing: false, folders: {}, inbox: '' });
  if (!db.all('users').length) {
    const name = cleanName(process.env.ADMIN_USER) || 'admin';
    let pw = process.env.ADMIN_PASSWORD;
    if (!pw || pw.length < 10) { pw = crypto.randomBytes(9).toString('base64url'); console.log(`Erstes Konto angelegt: Name "${name}", Passwort "${pw}" – bitte sofort ändern.`); }
    await db.put('users', name, { name, role: 'admin', folder: name, pw: hashPw(pw) });
    if (process.env.DEMO) for (const n of ['anna', 'ben']) await db.put('users', n, { name: n, role: 'user', folder: n, pw: hashPw(pw) });
  }
  if (!db.all('templates').length) for (const t of DEFAULT_TEMPLATES) await db.put('templates', t.id, t);
  initPush();
  const server = http.createServer(handle);
  let tick = 0;
  const timer = setInterval(async () => {
    try {
      for (const k of db.keys('sessions')) if (db.get('sessions', k).exp < Date.now()) await db.del('sessions', k);
      if (++tick % 2 === 0) await sync();
      await remind();
    } catch (e) { console.error(e); }
  }, 60e3);
  timer.unref();
  await new Promise(r => server.listen(opts.port ?? process.env.PORT ?? 8062, r));
  console.log(`Postfach-Assistent läuft auf Port ${server.address().port} (Speicher: ${db.kind}${process.env.DEMO ? ', Beispieldaten' : ''})`);
  if (!opts.noSync) sync();
  return { server, port: server.address().port, sync, remind, close: async () => { clearInterval(timer); await new Promise(r => server.close(r)); await db.close(); } };
}

if (require.main === module) start().catch(e => { console.error(e); process.exit(1); });
module.exports = { start };
