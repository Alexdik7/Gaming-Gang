// Typen für tools/sw-probe.mjs
export function vorlageText(): string;
export function schreibe(ordner: string, rel: string, inhalt: string): void;
export function lies(ordner: string, rel: string): string;
export function entferne(ordner: string, rel: string): void;
export function raeume(ordner: string): void;
export function probeOrdner(dateien: Record<string, string>): string;
export function probePaket(marke?: string): Record<string, string>;
