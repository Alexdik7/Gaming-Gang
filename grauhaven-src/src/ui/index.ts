/**
 * Oberfläche Teil 1: Gerüst, HUD, Kiezphone, Untertitel. Die Bildschirme (Start, Brief, Editor …) kommen aus
 * src/ui/screens/ und werden über den Ebenen-Stapel geöffnet.
 */
import type { UiApi } from '../app/contracts';
import { SCREENS } from './screens/index';
import { baueUi } from './geruest';

export function createUi(): UiApi { return baueUi(SCREENS); }
