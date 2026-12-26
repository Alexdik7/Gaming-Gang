/** Vertrag zwischen HUD/Handy (src/ui/index.ts) und den Bildschirmen (src/ui/screens/). Nur die Projektleitung ändert diese Datei. */
import type { GameEvent, GameState, PhoneApp } from '../../domain/types';
import type { DialogLine, ScreenId, UiHost } from '../../app/contracts';

export interface ScreenCtx {
  host: UiHost;
  /** aktueller Zustand (nur lesen) */
  state(): GameState;
  /** schließt diesen Bildschirm; result geht an den Aufrufer von UiApi.open */
  close(result?: unknown): void;
  toast(text: string, art?: 'info' | 'warn' | 'gut'): void;
  say(line: DialogLine, sek?: number): Promise<void>;
  openPhone(app?: PhoneApp): void;
  /** anderen Bildschirm öffnen (ersetzt diesen nicht, legt sich darüber) */
  open(screen: ScreenId, arg?: string): Promise<unknown>;
}

export interface ScreenView {
  el: HTMLElement;
  /** Zurück/Esc: true = selbst behandelt (z. B. Unterblatt geschlossen), false = Bildschirm darf zugehen */
  onBack?(): boolean;
  refresh?(s: GameState): void;
  on?(e: GameEvent): void;
  dispose?(): void;
  /** false = Bildschirm lässt sich nicht mit Zurück schließen (z. B. Editor vor Bestätigung, Tagesbericht) */
  closable?: boolean;
  /** true = HUD bleibt sichtbar (keiner in Etappe 1) */
  keepHud?: boolean;
}

export type ScreenFn = (ctx: ScreenCtx, arg?: string) => ScreenView;
/** src/ui/screens/index.ts exportiert: export const SCREENS: Record<ScreenId, ScreenFn> */
export type ScreenTable = Record<ScreenId, ScreenFn>;
