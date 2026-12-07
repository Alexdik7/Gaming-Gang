// Speicher für die Postfach-Assistenten.
// - Mit MONGODB_URI: dauerhaft in MongoDB (z. B. Atlas, Region Frankfurt). Ein Dokument je Eintrag.
// - Ohne: JSON-Datei (lokal und Tests).
// Alles liegt zusätzlich im Arbeitsspeicher, Schreibzugriffe gehen sofort in den Speicher durch.
'use strict';
const fs = require('fs');
const path = require('path');

const COLS = ['users', 'sessions', 'mails', 'templates', 'settings', 'push'];

async function openStore(file) {
  const data = Object.fromEntries(COLS.map(c => [c, {}]));
  const api = {
    kind: 'datei',
    get: (col, id) => data[col][id],
    all: col => Object.values(data[col]),
    keys: col => Object.keys(data[col]),
    put: async (col, id, doc) => { data[col][id] = doc; await write(col, id, doc); return doc; },
    del: async (col, id) => { delete data[col][id]; await write(col, id, null); },
    close: async () => {},
  };
  let write;

  const uri = process.env.MONGODB_URI;
  if (uri) {
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
    await client.connect();
    const col = client.db(process.env.MONGODB_DB || 'postfach').collection('docs');
    for (const d of await col.find({}).toArray()) {
      const i = d._id.indexOf(':'), c = d._id.slice(0, i);
      if (data[c]) data[c][d._id.slice(i + 1)] = d.doc;
    }
    write = (c, id, doc) => doc
      ? col.replaceOne({ _id: c + ':' + id }, { _id: c + ':' + id, doc, at: new Date() }, { upsert: true })
      : col.deleteOne({ _id: c + ':' + id });
    api.kind = 'mongodb';
    api.close = () => client.close();
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    try { Object.assign(data, JSON.parse(fs.readFileSync(file, 'utf8'))); } catch { /* neu */ }
    let chain = Promise.resolve();
    write = () => (chain = chain.then(async () => {
      await fs.promises.writeFile(file + '.tmp', JSON.stringify(data), { mode: 0o600 });
      await fs.promises.rename(file + '.tmp', file);
    }));
  }
  return api;
}

module.exports = { openStore };
