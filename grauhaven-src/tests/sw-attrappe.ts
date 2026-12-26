// Kleine Nachbau-Umgebung für den Service Worker: self, caches (als Map) und fetch (ein „Server“ als Map).
// Damit läuft die echte Vorlage tools/sw-vorlage.js im Test – ohne Browser.
import { fuelleVorlage } from '../tools/sw-bau.mjs';
import { vorlageText } from '../tools/sw-probe.mjs';

export const URSPRUNG = 'https://beispiel.test';
export const ROOT = URSPRUNG + '/Gaming-Gang/grauhaven/';
export const VORLAGE = vorlageText();

type Anfrage = string | { url: string; method?: string; mode?: string; cache?: string };
const urlVon = (a: Anfrage): string => (typeof a === 'string' ? a : a.url);
const ohneFrage = (u: string): string => u.split('?')[0] ?? u;

export class CacheNachbau {
  readonly inhalt = new Map<string, Response>();
  constructor(private readonly hole: (a: Anfrage) => Promise<Response>) {}
  async match(a: Anfrage, opts?: { ignoreSearch?: boolean }): Promise<Response | undefined> {
    const u = urlVon(a);
    const r = this.inhalt.get(opts?.ignoreSearch ? ohneFrage(u) : u);
    return r ? r.clone() : undefined;
  }
  async put(a: Anfrage, res: Response): Promise<void> { this.inhalt.set(urlVon(a), res); }
  /** wie im Browser: alles oder nichts */
  async addAll(liste: Anfrage[]): Promise<void> {
    const antworten = await Promise.all(liste.map((a) => this.hole(a)));
    if (antworten.some((r) => !r.ok)) throw new TypeError('addAll: eine Datei fehlt');
    liste.forEach((a, i) => this.inhalt.set(urlVon(a), antworten[i] as Response));
  }
}

export interface Umgebung {
  /** was der „Server“ ausliefert: Adresse → Inhalt */
  server: Map<string, string>;
  offline: boolean;
  /** alle Netzabrufe in Reihenfolge */
  abrufe: Array<{ url: string; cache: string | undefined }>;
  speicher: Map<string, CacheNachbau>;
  skipWaiting: number;
  claim: number;
  cacheName: string;
  install(): Promise<void>;
  activate(): Promise<void>;
  /** liefert die Antwort des Workers oder null, wenn er die Anfrage nicht übernimmt */
  hole(url: string, o?: { method?: string; mode?: string }): Promise<Response | null>;
  nachricht(data: unknown): Promise<unknown[]>;
  text(r: Response | null | undefined): Promise<string | null>;
}

export function starte(version: string, dateien: string[], teilen?: { speicher?: Map<string, CacheNachbau>; server?: Map<string, string> }): Umgebung {
  const server = teilen?.server ?? new Map<string, string>(dateien.map((f) => [ROOT + f, 'inhalt:' + f + ':' + version]));
  const speicher = teilen?.speicher ?? new Map<string, CacheNachbau>();
  const hoerer = new Map<string, (e: Record<string, unknown>) => void>();
  const u: Umgebung = {
    server, offline: false, abrufe: [], speicher, skipWaiting: 0, claim: 0, cacheName: 'grauhaven-' + version,
    install: () => feuere('install').then(() => undefined),
    activate: () => feuere('activate').then(() => undefined),
    async hole(url, o = {}) {
      let antwort: Promise<Response> | null = null;
      const h = hoerer.get('fetch');
      if (!h) throw new Error('kein fetch-Hörer');
      h({ request: { url, method: o.method ?? 'GET', mode: o.mode ?? 'no-cors' }, respondWith: (p: Promise<Response>) => { antwort = p; } });
      return antwort === null ? null : await (antwort as Promise<Response>);
    },
    async nachricht(data) {
      const post: unknown[] = [];
      await feuere('message', { data, ports: [{ postMessage: (m: unknown) => { post.push(m); } }] });
      return post;
    },
    text: async (r) => (r ? await r.text() : null),
  };
  const netz = async (a: Anfrage): Promise<Response> => {
    const url = urlVon(a);
    u.abrufe.push({ url, cache: typeof a === 'string' ? undefined : a.cache });
    if (u.offline) throw new TypeError('Failed to fetch');
    const body = server.get(ohneFrage(url));
    const res = body === undefined ? new Response('nicht gefunden', { status: 404 }) : new Response(body, { status: 200 });
    Object.defineProperty(res, 'type', { value: 'basic' });
    return res;
  };
  const caches = {
    async open(name: string): Promise<CacheNachbau> {
      let c = speicher.get(name);
      if (!c) { c = new CacheNachbau(netz); speicher.set(name, c); }
      return c;
    },
    async keys(): Promise<string[]> { return [...speicher.keys()]; },
    async delete(name: string): Promise<boolean> { return speicher.delete(name); },
  };
  const selbst = {
    location: { href: ROOT + 'sw.js' },
    addEventListener: (typ: string, fn: (e: Record<string, unknown>) => void) => { hoerer.set(typ, fn); },
    skipWaiting: () => { u.skipWaiting++; return Promise.resolve(); },
    clients: { claim: () => { u.claim++; return Promise.resolve(); } },
  };
  async function feuere(typ: string, extra: Record<string, unknown> = {}): Promise<void> {
    const h = hoerer.get(typ);
    if (!h) throw new Error('kein Hörer für ' + typ);
    const warten: Array<Promise<unknown>> = [];
    h({ ...extra, waitUntil: (p: Promise<unknown>) => { warten.push(p); } });
    await Promise.all(warten);
  }
  const code = fuelleVorlage(VORLAGE, version, dateien);
  // Die Vorlage läuft wie im Browser: eigene Namen self, caches, fetch.
  new Function('self', 'caches', 'fetch', code)(selbst, caches, netz);
  return u;
}
