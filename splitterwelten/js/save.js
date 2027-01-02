// Welten im Speicher des Geräts (IndexedDB), Einstellungen in localStorage
let db; const auf = () => db ||= new Promise((ok, nein) => { const r = indexedDB.open('splitterwelten', 2); r.onupgradeneeded = () => { const d = r.result; for (const [n, k] of [['welten', 'id'], ['teile', 'k'], ['plaene', 'id']]) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: k }); }; r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); }; r.onerror = () => { db = null; nein(r.error); }; });
const tu = async (art, fn) => { const d = await auf(); return new Promise((ok, nein) => { const t = d.transaction(['welten', 'teile'], art), e = fn(t.objectStore('welten'), t.objectStore('teile')); t.oncomplete = () => ok(e?.result); t.onerror = t.onabort = () => nein(t.error); }); };
const bereich = id => IDBKeyRange.bound(id + '|', id + '|\uffff');
export const liste = async () => (await tu('readonly', w => w.getAll())).sort((a, b) => b.zuletzt - a.zuletzt);
export const teile = async id => (await tu('readonly', (w, t) => t.getAll(bereich(id)))).map(e => { const a = []; for (let i = 0; i < e.d.length; i += 2) a.push([e.d[i], e.d[i + 1]]); return [e.k.slice(id.length + 1), a]; });
export const sichern = (w, edits, neu) => { const k = [...neu]; neu.clear(); return tu('readwrite', (ws, ts) => { ws.put(w); for (const q of k) ts.put({ k: w.id + '|' + q, d: Uint32Array.from([...edits.get(q)].flat()) }); }).catch(e => { k.forEach(q => neu.add(q)); throw e; }); };
export const loeschen = id => tu('readwrite', (w, t) => { w.delete(id); t.delete(bereich(id)); });
// Baupläne gehören zum Gerät, nicht zu einer Welt
const pl = async (art, fn) => { const d = await auf(); return new Promise((ok, nein) => { const t = d.transaction('plaene', art), e = fn(t.objectStore('plaene')); t.oncomplete = () => ok(e?.result); t.onerror = t.onabort = () => nein(t.error); }); };
export const plaene = async () => (await pl('readonly', s => s.getAll())).map(p => { const l = []; for (let i = 0; i < p.d.length; i += 4) l.push([p.d[i], p.d[i + 1], p.d[i + 2], p.d[i + 3]]); return { id: p.id, name: p.name, gr: p.gr, l }; }).sort((a, b) => a.id < b.id ? 1 : -1);
export const planSichern = p => pl('readwrite', s => s.put({ id: p.id, name: p.name, gr: p.gr, d: Uint16Array.from(p.l.flat()) }));
export const planWeg = id => pl('readwrite', s => s.delete(id));
const STD = { sicht: 'mittel', schatten: true, tempo: 1, kreuz: false, auto: true, musik: true, ton: true, links: false, gefahr: true, name: '', code: '', gid: '' };
export const opt = { ...STD }; try { Object.assign(opt, JSON.parse(localStorage.getItem('splitterwelten.opt') || '{}')); } catch { }
if (!opt.gid) opt.gid = 'g' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
{ const als = new URLSearchParams(location.search).get('als'); if (als) { opt.gid = 'g-' + als; opt.name = als; } } // Prüfung: mehrere Spieler im selben Browser
export const optSichern = () => { try { localStorage.setItem('splitterwelten.opt', JSON.stringify(opt)); } catch { } };
