/** Tabelle aller Bildschirme von Etappe 1. Das HUD (src/ui/index.ts) öffnet sie über UiApi.open(id, arg). */
import './screens.css';
import type { ScreenTable } from './types';
import { start } from './start';
import { brief } from './brief';
import { editor } from './editor';
import { fensterbank } from './fensterbank';
import { tisch } from './tisch';
import { uebergabe } from './uebergabe';
import { shop } from './shop';
import { bett } from './bett';
import { tagesbericht } from './tagesbericht';
import { einstellungen } from './einstellungen';
import { pause } from './pause';
import { bahn } from './bahn';
import { bau } from './bau';
import { vergleich } from './vergleich';
import { zuordnen } from './zuordnen';

export const SCREENS: ScreenTable = { start, brief, editor, fensterbank, tisch, uebergabe, shop, bett, tagesbericht, einstellungen, pause, bahn, bau, vergleich, zuordnen };
