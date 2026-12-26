// Typen für tools/sw-bau.mjs (damit die Tests das Werkzeug streng typisiert einbinden können).
export function gehoertDazu(rel: string): boolean;
export function listeDateien(ordner: string): string[];
export function kennung(ordner: string, dateien: string[], vorlage?: string): string;
export function alsAdresse(rel: string): string;
export function fuelleVorlage(vorlage: string, version: string, dateien: string[]): string;
export function baue(ordner: string, opts?: { vorlage?: string }): { kennung: string; dateien: string[]; bytes: number };
