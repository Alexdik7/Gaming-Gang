// Erzeugt nach dem Build den Service Worker mit vollständiger Dateiliste. Der Cache-Name hängt am Inhalt.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const D = '../kuckuck', files = readdirSync(D, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && f.name !== 'sw.js').map(f => `${f.parentPath}/${f.name}`.slice(D.length + 1)).sort()
const hash = createHash('sha1'); files.forEach(f => hash.update(f).update(readFileSync(`${D}/${f}`)))
writeFileSync(`${D}/sw.js`, `// Automatisch erzeugt von kuckuck-src/scripts/sw.mjs
const CACHE='kuckuck-${hash.digest('hex').slice(0, 10)}',FILES=${JSON.stringify(['./', ...files])};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kuckuck-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Startseite zuerst aus dem Netz (Updates kommen sofort an), alles andere zuerst aus dem Cache.
const ablegen=(q,r)=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
const cache=()=>caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true,ignoreVary:true}));
e.respondWith(q.mode==='navigate'?fetch(q,{cache:'no-cache'}).then(r=>ablegen(q,r)).catch(()=>cache().then(r=>r||caches.match('./index.html'))):cache().then(r=>r||fetch(q).then(r=>ablegen(q,r))))});
`)
console.log(`sw.js: ${files.length} Dateien offline verfügbar`)
