// Prüft den Server: node --test test.mjs  (ohne Datenbank, DHL als Attrappe)
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'retouren-'));
const dhl = http.createServer((req, res) => {
  const no = new URL(req.url, 'http://x').searchParams.get('trackingNumber');
  if (req.headers['dhl-api-key'] !== 'testkey') { res.writeHead(401); return res.end('{}'); }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ shipments: [{ id: no, status: { statusCode: 'delivered', description: 'Zugestellt', timestamp: '2026-12-01T10:00:00' },
    events: [{ timestamp: '2026-12-01T10:00:00', description: 'Zugestellt', location: { address: { addressLocality: 'Köln' } } }, { timestamp: '2026-11-30T08:00:00', description: 'In Zustellung' }] }] }));
});
await new Promise(r => dhl.listen(0, r));
process.env.DHL_API_URL = `http://127.0.0.1:${dhl.address().port}/track`;
process.env.ADMIN_PASSWORD = 'geheim-geheim-1';
delete process.env.MONGODB_URI;
const { start } = createRequire(import.meta.url)('./server.js');
const app = await start({ port: 0, file: path.join(dir, 'db.json') });
const base = `http://127.0.0.1:${app.port}`;

function client() {
  let cookie = '';
  return async (method, url, data, headers = {}) => {
    const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'retouren', cookie, ...headers }, body: data ? JSON.stringify(data) : undefined });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
  };
}
const admin = client(), anna = client(), gast = client();

test('ohne Anmeldung gibt es keine Daten', async () => {
  assert.equal((await gast('GET', '/api/cases')).status, 401);
  assert.equal((await gast('POST', '/api/login', { user: 'admin', password: 'falsch-falsch' })).status, 401);
});
test('Anmeldung, Konten und Rechte', async () => {
  const r = await admin('POST', '/api/login', { user: 'Admin', password: 'geheim-geheim-1' });
  assert.equal(r.status, 200); assert.match(r.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  assert.equal((await admin('POST', '/api/users', { name: 'anna', password: 'kurz' })).status, 400);
  assert.equal((await admin('POST', '/api/users', { name: 'anna', password: 'anna-passwort-1' })).status, 200);
  assert.equal((await anna('POST', '/api/login', { user: 'anna', password: 'anna-passwort-1' })).status, 200);
  assert.equal((await anna('GET', '/api/settings')).status, 403);
  assert.equal((await anna('POST', '/api/users', { name: 'x1', password: 'anna-passwort-1' })).status, 403);
  assert.equal((await anna('POST', '/api/cases', { orderNo: 'X' }, { 'X-Requested-With': '' })).status, 403);
});
test('Schlüssel und Token werden nie zurückgegeben', async () => {
  assert.equal((await admin('PUT', '/api/settings', { poll: 30, plat: { cannaleo: { url: 'http://unsicher', token: 't' } } })).status, 400);
  const r = await admin('PUT', '/api/settings', { dhlKey: 'testkey', poll: 30, plat: { cannaleo: { url: 'https://example.invalid', token: 'tok-123' } } });
  assert.equal(r.status, 200); assert.equal(r.body.settings.dhlKeySet, true); assert.equal(r.body.settings.plat.cannaleo.tokenSet, true);
  assert.ok(!JSON.stringify(r.body).includes('testkey') && !JSON.stringify(r.body).includes('tok-123'));
});
let c;
test('Retoure anlegen holt den DHL-Stand', async () => {
  assert.equal((await anna('POST', '/api/cases', {})).status, 400);
  const r = await anna('POST', '/api/cases', { plat: 'bloomwell', orderNo: 'BW-1', patRef: 'P-1', dhlIn: '0034 0434 1610 9404 2557' });
  assert.equal(r.status, 201); c = r.body.case;
  assert.equal(c.dhlIn, '00340434161094042557'); assert.equal(c.stage, 1);
  assert.equal(c.track.in.code, 'delivered'); assert.equal(c.log[c.log.length - 1].by, 'DHL');
  assert.equal(c.log.filter(l => l.kind === 'dhl').length, 2);
});
test('Ablauf: Schritte, Protokoll mit Namen, Konflikte', async () => {
  let r = await anna('PUT', '/api/cases/' + c.id, { rev: c.rev, set: { stage: 2, sum: { 0: 'a', 1: 'geprüft' } }, log: [{ title: 'Prüfung abgeschlossen', text: 'ok', by: 'jemand anderes' }] });
  assert.equal(r.status, 200); assert.equal(r.body.case.stage, 2); assert.equal(r.body.case.log.at(-1).by, 'anna');
  assert.equal((await admin('PUT', '/api/cases/' + c.id, { rev: c.rev, set: { stage: 3 } })).status, 409);
  c = r.body.case;
  assert.equal((await anna('PUT', '/api/cases/' + c.id, { rev: c.rev, set: { stage: 5 } })).status, 400);
  r = await anna('PUT', '/api/cases/' + c.id, { rev: c.rev, set: { stage: 3 } }); c = r.body.case;
  r = await anna('PUT', '/api/cases/' + c.id, { rev: c.rev, set: { stage: 4, decision: 'neuversand' } }); c = r.body.case;
  r = await anna('PUT', '/api/cases/' + c.id, { rev: c.rev, set: { stage: 5, dhlOut: '00340434161094055555' } }); c = r.body.case;
  r = await anna('POST', '/api/cases/' + c.id + '/track', { w: 'out' });
  assert.equal(r.body.error, ''); assert.equal(r.body.case.track.out.code, 'delivered');
  assert.ok(r.body.case.log.some(l => l.title === 'Neuversand zugestellt'));
  const n = r.body.case.log.length;
  r = await anna('POST', '/api/cases/' + c.id + '/track', { w: 'out' });
  assert.equal(r.body.case.log.length, n, 'keine doppelten DHL-Einträge');
});
test('Löschen nur durch die Verwaltung, Abmelden beendet die Sitzung', async () => {
  assert.equal((await anna('DELETE', '/api/cases/' + c.id)).status, 403);
  assert.equal((await admin('DELETE', '/api/cases/' + c.id)).status, 200);
  assert.equal((await anna('POST', '/api/logout')).status, 200);
  assert.equal((await anna('GET', '/api/me')).status, 401);
});
test('Sperre nach fünf Fehlversuchen', async () => {
  for (let i = 0; i < 5; i++) await gast('POST', '/api/login', { user: 'anna', password: 'falsch-falsch' });
  assert.equal((await gast('POST', '/api/login', { user: 'anna', password: 'anna-passwort-1' })).status, 429);
});
test('Dateien: Seite ja, Datenordner nein, Passwörter nur als Hash gespeichert', async () => {
  assert.equal((await fetch(base + '/')).status, 200);
  assert.equal((await fetch(base + '/..%2fserver.js')).status, 404);
  assert.equal((await fetch(base + '/../data/retouren.json')).status, 404);
  const raw = fs.readFileSync(path.join(dir, 'db.json'), 'utf8');
  assert.ok(!raw.includes('geheim-geheim-1') && !raw.includes('anna-passwort-1'));
});
test.after(async () => { await app.close(); dhl.close(); });
