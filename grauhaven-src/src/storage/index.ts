/** Speicher: echte Ablage (IndexedDB), Attrappe für Tests, Prüfsumme und Fehlerarten. */
export { createIdbStore, speicherLage, DB_NAME, DB_VERSION } from './idb';
export type { IdbStore } from './idb';
export { createMemoryStore } from './memory';
export type { MemoryStore, MemoryEintrag } from './memory';
export { SpeicherFehler, istSpeicherFehler } from './fehler';
export type { SpeicherFehlerCode } from './fehler';
export { pruefsumme, stabilJson, klon } from './pruefsumme';
