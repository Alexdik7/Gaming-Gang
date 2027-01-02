// Welten im Speicher des Geräts (IndexedDB), Einstellungen in localStorage
let db; const auf = () => db ||= new Promise((ok, nein) => { const r = indexedDB.open('splitterwelten', 1); r.onupgradeneeded = () => { r.result.createObjectStore('welten', { keyPath: 'id' }); r.result.createObjectStore('teile', { keyPath: 'k' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; nein(r.error); }; });
const tu = async (art, fn) => { const d = await auf(); return new Promise((ok, nein) => { const t = d.transaction(['welten', 'teile'], art), e = fn(t.objectStore('welten'), t.objectStore('teile')); t.oncomplete = () => ok(e?.result); t.onerror = t.onabort = () => nein(t.error); }); };
const bereich = id => IDBKeyRange.bound(id + '|', id + '|\uffff');
export const liste = async () => (await tu('readonly', w => w.getAll())).sort((a, b) => b.zuletzt - a.zuletzt);
export const teile = async id => (await tu('readonly', (w, t) => t.getAll(bereich(id)))).map(e => { const a = []; for (let i = 0; i < e.d.length; i += 2) a.push([e.d[i], e.d[i + 1]]); return [e.k.slice(id.length + 1), a]; });
export const sichern = (w, edits, neu) => { const k = [...neu]; neu.clear(); return tu('readwrite', (ws, ts) => { ws.put(w); for (const q of k) ts.put({ k: w.id + '|' + q, d: Uint32Array.from([...edits.get(q)].flat()) }); }).catch(e => { k.forEach(q => neu.add(q)); throw e; }); };
export const loeschen = id => tu('readwrite', (w, t) => { w.delete(id); t.delete(bereich(id)); });
const STD = { sicht: 'mittel', schatten: true, tempo: 1, kreuz: false, auto: true, musik: true, ton: true, links: false, gefahr: true, name: '', code: '', gid: '' };
export const opt = { ...STD }; try { Object.assign(opt, JSON.parse(localStorage.getItem('splitterwelten.opt') || '{}')); } catch { }
if (!opt.gid) opt.gid = 'g' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
{ const als = new URLSearchParams(location.search).get('als'); if (als) { opt.gid = 'g-' + als; opt.name = als; } } // Prüfung: mehrere Spieler im selben Browser
export const optSichern = () => { try { localStorage.setItem('splitterwelten.opt', JSON.stringify(opt)); } catch { } };
