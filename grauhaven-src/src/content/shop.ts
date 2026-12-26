/** Eck 24: Vertrauenskasse und Bennos erster Auftrag (Baubuch Kapitel 9, Startwerte). Alle Beträge in Cent. */
import type { ItemId, NpcId, Order, ShopItemId } from '../domain/types';

export interface ShopArtikel { id: ShopItemId; item: ItemId; name: string; text: string; cent: number }

export const SHOP: Record<ShopItemId, ShopArtikel> = {
  topf: { id: 'topf', item: 'topf', name: 'Terrakottatopf', text: 'Ein leerer Topf für später. Geld in die Dose, Topf mitnehmen.', cent: 800 },
};

export const LADEN = {
  name: 'Eck 24', kasse: 'Vertrauenskasse', zeiten: '6 bis 2 Uhr',
  schild: 'Vertrauenskasse. Benno ist hinten im Hof.',
} as const;

export const STARTGELD_CENT = 8000;

export const AUFTRAG_BENNO = {
  id: 'order:benno-001', von: 'benno' as NpcId, item: 'muster001' as ItemId, menge: 1, preisCent: 1300, ort: 'hof',
  titel: 'Der kurze Weg', text: '1 Muster zum Eck 24 bringen', treffpunkt: 'Innenhof hinter dem Späti',
  quittung: 'rcpt:order:benno-001', quittungText: 'Benno · 1 Muster',
} as const;

export function neuerAuftragBenno(): Order {
  const a = AUFTRAG_BENNO;
  return { id: a.id, von: a.von, item: a.item, menge: a.menge, preisCent: a.preisCent, ort: a.ort, status: 'angeboten' };
}

/** Feste Buchungs-IDs und ihre Beträge (für die Prüfung geladener Stände). */
export const QUITTUNG = {
  umschlag: { id: 'rcpt:m01:umschlag', cent: STARTGELD_CENT, text: 'Wilhelms Umschlag' },
  benno: { id: AUFTRAG_BENNO.quittung, cent: AUFTRAG_BENNO.preisCent, text: AUFTRAG_BENNO.quittungText },
  topf: { prefix: 'rcpt:shop:topf:', cent: -SHOP.topf.cent, text: 'Eck 24 · Terrakottatopf' },
  /** M08: Else zahlt für den Bilderrahmen – genau einmal, bei der Übergabe an der Fotowand */
  rahmen: { id: 'rcpt:m08:rahmen', cent: 2500, text: 'Else · Bilderrahmen zum Café' },
  /** M11: zwei Musteraufträge mit Mo – genau einmal, beim Abholen der Quittungen */
  muster2: { id: 'rcpt:m11:muster', cent: 4000, text: 'Zwei Musteraufträge mit Mo' },
  /** M16: erste Auslage am Marktstand – genau einmal */
  auslage: { id: 'rcpt:m16:auslage', cent: 6000, text: 'Nordmarkt · erste Auslage am Stand' },
} as const;
