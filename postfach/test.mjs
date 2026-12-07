// Prüft den Server gegen Attrappen von Microsoft Graph, der KI-Schnittstelle und DHL: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const H = 3600e3, now = Date.now();
const G = { // Zustand des Attrappen-Postfachs
  folders: [{ id: 'f-anna', displayName: 'Anna' }, { id: 'f-archiv', displayName: 'Archiv' }],
  msgs: [
    { id: 'm1', folder: 'inbox', conversationId: 'c1', subject: 'Wo ist mein Paket?', receivedDateTime: new Date(now - 1 * H).toISOString(), from: { emailAddress: { name: 'Jonas Beispiel', address: 'jonas@example.com' } }, text: 'Bestellnummer BW-884213, Sendung 00340434161094042557. Wann kommt mein Paket?' },
    { id: 'm2', folder: 'f-anna', conversationId: 'c2', subject: 'Rechnung', receivedDateTime: new Date(now - 30 * H).toISOString(), from: { emailAddress: { name: 'Lena Test', address: 'lena@example.com' } }, text: 'Ich brauche eine Rechnung.' },
    { id: 'm3', folder: 'inbox', conversationId: 'c3', subject: 'Alt und offen', receivedDateTime: new Date(now - 100 * H).toISOString(), from: { emailAddress: { name: 'Tom Probe', address: 'tom@example.com' } }, text: 'Bitte stornieren Sie die Bestellung CL-302665.' },
  ],
  sent: [{ conversationId: 'c2', sentDateTime: new Date(now - 20 * H).toISOString() }],
  drafts: {}, calls: [],
};
const json = (res, o, code = 200) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
const read = async req => { let s = ''; for await (const c of req) s += c; return s; };
const ms = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = decodeURIComponent(u.pathname), b = await read(req);
  if (p.endsWith('/oauth2/v2.0/token')) return b.includes('client_secret=richtig') ? json(res, { access_token: 'tok', expires_in: 3600 }) : json(res, {}, 401);
  if (req.headers.authorization !== 'Bearer tok') return json(res, {}, 401);
  G.calls.push(req.method + ' ' + p);
  const rest = p.replace('/users/team@apotheke.example', '');
  const list = f => json(res, { value: G.msgs.filter(m => m.folder === f).map(({ text, folder, ...m }) => ({ ...m, bodyPreview: text.slice(0, 50) })) });
  let m;
  if (rest === '/mailFolders/inbox') return json(res, { id: 'inbox', displayName: 'Posteingang' });
  if (rest === '/mailFolders') return json(res, { value: [{ id: 'inbox', displayName: 'Posteingang' }, ...G.folders] });
  if (rest === '/mailFolders/inbox/childFolders') return json(res, { value: [] });
  if (rest === '/mailFolders/sentitems/messages') return json(res, { value: G.sent });
  if ((m = /^\/mailFolders\/([^/]+)\/messages$/.exec(rest))) return list(m[1]);
  if ((m = /^\/messages\/([^/]+)\/createReply$/.exec(rest))) return json(res, { id: 'd-' + m[1], body: { content: '<p>Zitat</p>' } }, 201);
  if ((m = /^\/messages\/([^/]+)\/move$/.exec(rest))) { G.msgs.find(x => x.id === m[1]).folder = JSON.parse(b).destinationId; return json(res, {}); }
  if ((m = /^\/messages\/([^/]+)$/.exec(rest)) && req.method === 'PATCH') { G.drafts[m[1]] = JSON.parse(b).body.content; return json(res, {}); }
  if (m) { const x = G.msgs.find(y => y.id === m[1]); return x ? json(res, { body: { content: x.text } }) : json(res, {}, 404); }
  json(res, {}, 404);
});
const AI = { calls: [], fail: false };
const ai = http.createServer(async (req, res) => {
  const b = JSON.parse(await read(req)); AI.calls.push(b);
  if (AI.fail) return json(res, { type: 'error', error: { type: 'invalid_request_error', message: 'kaputt' } }, 400);
  const out = { topic: 'paket', sender: 'patient', needsReply: true, summary: 'Patient fragt nach dem Paket.', orderNo: 'BW-884213', trackingNo: '00340434161094042557', draft: 'Guten Tag Herr Beispiel,\n\nIhr Paket ist unterwegs.\n\nMit freundlichen Grüßen\nIhr Apotheken-Team' };
  json(res, { id: 'msg_1', type: 'message', role: 'assistant', model: b.model, content: [{ type: 'text', text: JSON.stringify(out) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 10, output_tokens: 10 } });
});
const dhl = http.createServer((req, res) => json(res, { shipments: [{ status: { statusCode: 'transit', description: 'In Zustellung', timestamp: '2026-12-07T08:00:00' } }] }));
for (const s of [ms, ai, dhl]) await new Promise(r => s.listen(0, r));
const port = s => s.address().port;
Object.assign(process.env, { MS_LOGIN_URL: `http://127.0.0.1:${port(ms)}`, MS_GRAPH_URL: `http://127.0.0.1:${port(ms)}`, ANTHROPIC_BASE_URL: `http://127.0.0.1:${port(ai)}`,
  DHL_API_URL: `http://127.0.0.1:${port(dhl)}/track`, ADMIN_PASSWORD: 'geheim-geheim-1' });
for (const k of ['MONGODB_URI', 'DEMO', 'ANTHROPIC_API_KEY', 'DHL_API_KEY', 'MS_TENANT_ID', 'MS_CLIENT_ID', 'MS_CLIENT_SECRET', 'MAILBOX']) delete process.env[k];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'postfach-'));
const { start } = createRequire(import.meta.url)('./server.js');
const app = await start({ port: 0, file: path.join(dir, 'db.json'), noSync: true });
const base = `http://127.0.0.1:${app.port}`;
function client() {
  let cookie = '';
  return async (method, url, data, headers = {}) => {
    const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'postfach', cookie, ...headers }, body: data ? JSON.stringify(data) : undefined });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
}
const admin = client(), anna = client(), gast = client();
const mails = async c => Object.fromEntries((await c('GET', '/api/mails')).body.mails.map(m => [m.id, m]));

test('Anmeldung und Rechte', async () => {
  assert.equal((await gast('GET', '/api/mails')).status, 401);
  assert.equal((await admin('POST', '/api/login', { user: 'admin', password: 'geheim-geheim-1' })).status, 200);
  assert.equal((await admin('POST', '/api/users', { name: 'anna', password: 'anna-passwort-1', folder: 'Anna' })).status, 200);
  assert.equal((await anna('POST', '/api/login', { user: 'anna', password: 'anna-passwort-1' })).status, 200);
  assert.equal((await anna('GET', '/api/settings')).status, 403);
  assert.equal((await anna('POST', '/api/sync', null, { 'X-Requested-With': '' })).status, 403);
});
test('Falscher Schlüssel wird verständlich gemeldet, Schlüssel werden nie zurückgegeben', async () => {
  const o = { mailbox: 'team@apotheke.example', tenant: 't1', clientId: 'c1' };
  await admin('PUT', '/api/settings', { outlook: { ...o, secret: 'falsch' } });
  let r = await admin('POST', '/api/sync');
  assert.match(r.body.status.error, /lehnt die Anmeldung ab/);
  r = await admin('PUT', '/api/settings', { outlook: { ...o, secret: 'richtig' }, aiKey: 'sk-test', dhlKey: 'dhl-test', remindHours: 4, notes: 'Lieferzeit 1–2 Werktage.' });
  assert.equal(r.body.settings.outlook.secretSet, true);
  assert.ok(!/richtig|sk-test|dhl-test/.test(JSON.stringify(r.body)));
});
test('Abgleich: Ordner = Zuständigkeit, gesendete Antwort = beantwortet, neue Mail bekommt KI-Entwurf', async () => {
  const r = await admin('POST', '/api/sync'); assert.equal(r.body.status.error, '');
  const m = await mails(admin);
  assert.equal(m.m1.owner, ''); assert.equal(m.m2.owner, 'anna');
  assert.equal(m.m2.status, 'beantwortet'); assert.equal(m.m1.status, 'offen');
  assert.equal(m.m1.topic, 'paket'); assert.equal(m.m1.hasDraft, true); assert.equal(m.m1.draftBy, 'ki');
  assert.equal(m.m3.pending, true, 'ältere Mails werden erst beim Öffnen eingeordnet');
  const req = AI.calls.at(-1);
  assert.equal(req.model, 'claude-opus-5-5'); assert.equal(req.fallbacks, 'default');
  const prompt = req.messages[0].content;
  assert.ok(prompt.includes('Wann kommt mein Paket?') && prompt.includes('In Zustellung') && prompt.includes('Lieferzeit 1–2 Werktage.') && prompt.includes('<vorlage'));
});
test('Öffnen ordnet ein; fällt die KI aus, kommt der Entwurf aus der Vorlage', async () => {
  AI.fail = true;
  const r = await anna('GET', '/api/mails/m3');
  assert.equal(r.status, 200); assert.match(r.body.body, /stornieren/);
  assert.equal(r.body.mail.draftBy, 'regel'); assert.equal(r.body.mail.topic, 'zahlung'); assert.equal(r.body.mail.orderNo, 'CL-302665');
  assert.match(r.body.mail.draft, /BITTE PRÜFEN/); assert.ok(r.body.mail.aiError);
  AI.fail = false;
});
test('Zuordnen verschiebt in Outlook; Entwurf mit offenen Stellen geht nicht raus', async () => {
  let r = await anna('PUT', '/api/mails/m1', { owner: 'anna' });
  assert.equal(r.body.mail.owner, 'anna'); assert.equal(G.msgs.find(m => m.id === 'm1').folder, 'f-anna');
  assert.equal((await anna('POST', '/api/mails/m3/outlook', { text: 'Hallo [BITTE PRÜFEN: Stand]' })).status, 400);
  r = await anna('POST', '/api/mails/m1/outlook', { text: 'Guten Tag,\n<b>Ihr Paket</b> kommt morgen.' });
  assert.equal(r.status, 200); assert.ok(r.body.mail.outlookDraft);
  assert.match(G.drafts['d-m1'], /Guten Tag,<br>&lt;b&gt;Ihr Paket&lt;\/b&gt; kommt morgen\..*<p>Zitat<\/p>/s);
  r = await anna('POST', '/api/mails/m3/outlook', { text: 'Guten Tag, die Bestellung ist storniert.' });
  assert.equal(r.body.mail.owner, 'anna', 'freie E-Mail wird beim Bearbeiten zugeordnet'); assert.equal(G.msgs.find(m => m.id === 'm3').folder, 'f-anna');
  assert.ok(!G.calls.some(c => /\/send/i.test(c)), 'die App sendet nie selbst');
});
test('Neuer Entwurf mit Wunsch, nicht relevant, wieder öffnen', async () => {
  let r = await anna('POST', '/api/mails/m1/draft', { hint: 'bitte kürzer' });
  assert.equal(r.status, 200); assert.ok(AI.calls.at(-1).messages[0].content.includes('bitte kürzer'));
  r = await anna('PUT', '/api/mails/m3', { status: 'irrelevant' });
  assert.equal(r.body.mail.status, 'irrelevant'); assert.equal(r.body.mail.doneBy, 'anna');
  await admin('POST', '/api/sync');
  assert.equal((await mails(admin)).m3.status, 'irrelevant', 'Abgleich überschreibt die Markierung nicht');
  assert.equal((await anna('PUT', '/api/mails/m3', { status: 'offen' })).body.mail.status, 'offen');
});
test('Antwort aus Outlook gesendet → beantwortet; in Outlook gelöscht → verschwindet', async () => {
  G.sent.push({ conversationId: 'c1', sentDateTime: new Date().toISOString() });
  G.msgs = G.msgs.filter(m => m.id !== 'm3');
  await admin('POST', '/api/sync');
  const m = await mails(admin);
  assert.equal(m.m1.status, 'beantwortet'); assert.equal(m.m3, undefined);
});
test('Vorlagen pflegen', async () => {
  let r = await anna('GET', '/api/templates'); assert.equal(r.body.templates.length, 5);
  r = await anna('POST', '/api/templates', { title: 'Rückruf', topic: 'sonstiges', text: 'Wir rufen Sie an.' });
  assert.equal(r.body.templates.length, 6);
  const id = r.body.templates.find(t => t.title === 'Rückruf').id;
  assert.equal((await anna('DELETE', '/api/templates/' + id)).body.templates.length, 5);
});
test.after(async () => { await app.close(); for (const s of [ms, ai, dhl]) s.close(); });
