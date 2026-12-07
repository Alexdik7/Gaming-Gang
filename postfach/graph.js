// Zugriff auf das gemeinsame Outlook-Postfach über Microsoft Graph (App-Anmeldung, Recht Mail.ReadWrite).
// demoSource() liefert dieselbe Schnittstelle mit Beispiel-Mails, damit die App ohne Outlook ausprobiert werden kann.
'use strict';

const LOGIN = process.env.MS_LOGIN_URL || 'https://login.microsoftonline.com';
const GRAPH = process.env.MS_GRAPH_URL || 'https://graph.microsoft.com/v1.0';
class GraphError extends Error { constructor(msg, status) { super(msg); this.status = status; } }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function graphSource(cfg) {
  let token = null, exp = 0;
  const base = `${GRAPH}/users/${encodeURIComponent(cfg.mailbox)}`;

  async function auth() {
    if (token && exp > Date.now() + 60e3) return token;
    let r;
    try {
      r = await fetch(`${LOGIN}/${encodeURIComponent(cfg.tenant)}/oauth2/v2.0/token`, { method: 'POST', signal: AbortSignal.timeout(20000),
        body: new URLSearchParams({ client_id: cfg.clientId, client_secret: cfg.secret, scope: 'https://graph.microsoft.com/.default', grant_type: 'client_credentials' }) });
    } catch { throw new GraphError('Microsoft ist nicht erreichbar.', 0); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) throw new GraphError('Microsoft lehnt die Anmeldung ab. Bitte Verzeichnis-ID, Anwendungs-ID und Schlüssel prüfen.', r.status);
    token = j.access_token; exp = Date.now() + (j.expires_in || 3600) * 1000;
    return token;
  }
  async function call(method, url, body, textBody) {
    const t = await auth();
    let r;
    try {
      r = await fetch(url.startsWith('http') ? url : base + url, { method, signal: AbortSignal.timeout(30000),
        headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Prefer: 'IdType="ImmutableId"' + (textBody ? ', outlook.body-content-type="text"' : '') },
        body: body ? JSON.stringify(body) : undefined });
    } catch { throw new GraphError('Microsoft ist nicht erreichbar.', 0); }
    if (r.status === 401 || r.status === 403) throw new GraphError('Kein Zugriff auf das Postfach. Die App braucht das Recht „Mail.ReadWrite“ für dieses Postfach.', r.status);
    if (r.status === 404) throw new GraphError('Postfach, Ordner oder E-Mail nicht gefunden.', 404);
    if (!r.ok) throw new GraphError('Microsoft antwortet mit Fehler ' + r.status + '.', r.status);
    return r.status === 204 ? {} : r.json();
  }
  async function pages(url, max = 5) {
    const out = [];
    for (let i = 0; url && i < max; i++) { const j = await call('GET', url); out.push(...(j.value || [])); url = j['@odata.nextLink']; }
    return out;
  }
  const msg = m => ({ id: m.id, conv: m.conversationId, subject: m.subject || '(ohne Betreff)', preview: m.bodyPreview || '', received: new Date(m.receivedDateTime).getTime(),
    fromName: (m.from && m.from.emailAddress && m.from.emailAddress.name) || '', fromAddr: (m.from && m.from.emailAddress && m.from.emailAddress.address) || '' });

  return {
    kind: 'outlook',
    // Posteingang und alle Ordner auf oberster Ebene und unter dem Posteingang
    async folders() {
      const sel = '?$top=100&$select=id,displayName';
      const inbox = await call('GET', '/mailFolders/inbox?$select=id,displayName');
      const list = [...await pages('/mailFolders' + sel), ...await pages('/mailFolders/inbox/childFolders' + sel)];
      return { inbox: inbox.id, list: list.filter(f => f.id !== inbox.id).map(f => ({ id: f.id, name: f.displayName })) };
    },
    async messages(folderId, since) {
      const q = `?$top=50&$orderby=receivedDateTime desc&$filter=receivedDateTime ge ${new Date(since).toISOString()}&$select=id,conversationId,subject,from,receivedDateTime,bodyPreview`;
      return (await pages(`/mailFolders/${folderId}/messages${q}`)).map(msg);
    },
    async body(id) { const m = await call('GET', `/messages/${id}?$select=body`, null, true); return (m.body && m.body.content) || ''; },
    // conversationId → Zeitpunkt der letzten gesendeten Antwort
    async sent(since) {
      const q = `?$top=100&$orderby=sentDateTime desc&$filter=sentDateTime ge ${new Date(since).toISOString()}&$select=conversationId,sentDateTime`;
      const map = {};
      for (const m of await pages('/mailFolders/sentitems/messages' + q)) { const t = new Date(m.sentDateTime).getTime(); if (!(map[m.conversationId] > t)) map[m.conversationId] = t; }
      return map;
    },
    // legt die Antwort als Entwurf im Postfach ab (mit zitierter Original-Mail), sendet nichts
    async replyDraft(id, text) {
      const d = await call('POST', `/messages/${id}/createReply`, {});
      const html = `<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt">${esc(text).replace(/\n/g, '<br>')}</div><br>` + ((d.body && d.body.content) || '');
      await call('PATCH', `/messages/${d.id}`, { body: { contentType: 'HTML', content: html } });
      return d.id;
    },
    async move(id, folderId) { await call('POST', `/messages/${id}/move`, { destinationId: folderId }); },
  };
}

function demoSource() {
  const h = 3600e3, now = Date.now();
  const mk = (id, folder, ago, fromName, fromAddr, subject, body) => ({ id, conv: 'c-' + id, folder, received: now - ago * h, fromName, fromAddr, subject, body, preview: body.replace(/\s+/g, ' ').slice(0, 200) });
  const mails = [
    mk('demo1', 'inbox', 0.5, 'Jonas Beispiel', 'jonas.beispiel@example.com', 'Wo bleibt mein Paket?', 'Hallo,\n\nich habe am Montag über Bloomwell bestellt (Bestellnummer BW-884213) und das Paket ist immer noch nicht da. Die Sendungsnummer ist 00340434161094042557. Können Sie mir sagen, wann es ankommt?\n\nViele Grüße\nJonas Beispiel'),
    mk('demo2', 'inbox', 3, 'Mira Muster', 'mira.muster@example.com', 'Sorte verfügbar?', 'Guten Tag,\n\nist die Sorte, die auf meinem Rezept steht, aktuell lieferbar? Falls nicht: Gibt es eine Alternative und wann wäre sie wieder da?\n\nDanke und Gruß\nMira Muster'),
    mk('demo3', 'f-anna', 6, 'DoktorABC Partnerservice', 'partner@doktorabc.example', 'Rückfrage zu Bestellung DA-551907', 'Sehr geehrtes Apotheken-Team,\n\nzur Bestellung DA-551907 fehlt uns noch die Bestätigung, dass das Rezept eingegangen ist. Bitte um kurze Rückmeldung.\n\nFreundliche Grüße\nPartnerservice'),
    mk('demo4', 'f-anna', 27, 'Praxis Dr. Sommer', 'praxis@sommer.example', 'Rezeptänderung Patient P-19877', 'Guten Tag,\n\nwir möchten das Rezept für den Patienten P-19877 auf eine andere Sorte umstellen, da die verordnete nicht lieferbar ist. Was benötigen Sie dafür von uns?\n\nMit freundlichen Grüßen\nPraxis Dr. Sommer'),
    mk('demo5', 'inbox', 30, 'Tom Probe', 'tom.probe@example.com', 'Stornierung und Erstattung', 'Hallo,\n\nich möchte meine Bestellung CL-302665 stornieren, da ich versehentlich doppelt bestellt habe. Wann bekomme ich mein Geld zurück?\n\nGruß\nTom Probe'),
    mk('demo6', 'inbox', 50, 'Großhandel Nord', 'noreply@grosshandel-nord.example', 'Lieferavis 48213', 'Dies ist eine automatische Benachrichtigung. Ihre Lieferung 48213 trifft voraussichtlich morgen ein.'),
    mk('demo7', 'f-ben', 80, 'Lena Test', 'lena.test@example.com', 'Rechnung fehlt', 'Guten Tag,\n\nich habe zu meiner Bestellung BW-880019 keine Rechnung erhalten. Können Sie mir diese zusenden?\n\nViele Grüße\nLena Test'),
  ];
  const sentMap = { 'c-demo7': now - 70 * h };
  return {
    kind: 'beispiel', mails,
    async folders() { return { inbox: 'inbox', list: [{ id: 'f-anna', name: 'Anna' }, { id: 'f-ben', name: 'Ben' }] }; },
    async messages(folderId, since) { return mails.filter(m => m.folder === folderId && m.received >= since).map(({ body, folder, ...m }) => m); },
    async body(id) { const m = mails.find(x => x.id === id); if (!m) throw new GraphError('E-Mail nicht gefunden.', 404); return m.body; },
    async sent() { return sentMap; },
    async replyDraft(id) { return 'draft-' + id; },
    async move(id, folderId) { const m = mails.find(x => x.id === id); if (m) m.folder = folderId; },
  };
}

module.exports = { graphSource, demoSource, GraphError };
