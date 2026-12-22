# MECHA BLAST TOWER DEFENSE – Game Design Document

Stand: v0.1 · Sprache: Deutsch · Plattform: Browser (Desktop + Touch), später Desktop-Hülle möglich

## 1. Kernidee
Die **Schrott-Legion** – eine Flut wildgewordener Industriemaschinen – marschiert auf die Reaktoren der
Stadt **Novakron**. Der Spieler kommandiert die **Blast-Brigade**: modulare Kampfroboter, die als kompakte
Kapsel landen, sich entfalten und mit jedem Upgrade sichtbar umbauen.

Eigene Welt, eigene Figuren. Vom Genre übernommen werden nur Regeln (Platzieren, drei Upgrade-Pfade,
Wellen), keine Namen, Modelle, Grafiken oder Töne anderer Spiele.

## 2. Spielablauf
1. Karte und Schwierigkeit wählen.
2. Roboter aus der Leiste auf die Karte ziehen (Vorschau, Reichweite, gültig/ungültig).
3. Welle starten. Roboter greifen selbstständig an.
4. Zerstörte Gegner geben **Schrott** (⚙, Währung der Runde). Wellenende gibt Bonus.
5. Schrott in neue Roboter und Upgrades stecken, Fähigkeiten zünden.
6. Gegner, die das Ziel erreichen, kosten **Kernenergie** (Leben). Bei 0 ist die Runde verloren.
7. Bosse in Welle 20 und 40. Nach dem Sieg: freies Spiel (Endlos) möglich.

## 3. Roboter (v0.1: drei vollständig)
| Roboter | Klasse | Silhouette | Rolle |
|---|---|---|---|
| **FLITZ** | Scout | schlank, Zweibeiner mit Rückwärtsknie, Antennenkopf, Armblaster | Schnellfeuer auf Einzelziele |
| **BOLLWERK** | Heavy | breit, Kettenlaufwerk, Raketenbatterien auf den Schultern, Wurfarm | Flächenschaden, Panzerknacker |
| **FUNKE** | Support | schwebende Kugel mit Ringantenne und zwei Greifarmen | Verstärkt Roboter, bremst Gegner, repariert |
| **LUCHS** | Sniper | vierbeinige Raubkatze mit Pinselohren und langem Gewehr auf dem Rücken | Soforttreffer auf große Entfernung, Markierung |

Jeder Roboter: 3 Pfade × 5 Stufen. **Mehrpfad-Regel:** höchstens zwei Pfade dürfen ausgebaut werden,
einer bis Stufe 5, der andere bis Stufe 2.

### LUCHS
- A Kaliber: Einzelschaden bis Orbitalschlag · B Automatik: Tempo und Querschläger · C Aufklärung: enttarnt, markiert Ziele (alle Roboter +15/25/50 % Schaden), Reichweite ganze Karte. Zahlen: `js/data/robots.js`

### Werkstatt (dauerhaft)
- Kernsplitter ◆ je Welle (1/2/3 nach Modus), je Boss 10, je erster Auszeichnung 30/60/100; 9 Verbesserungen in `js/data/workshop.js`

### FLITZ
- **A Schussfolge:** Zielerfassung · Schnelllader · Zwillingsblaster · Fächersalve · Hyper-Speed (Fähigkeit *Hyper-Speed*)
- **B Durchschlag:** Hartkern · Panzerbrecher · Sprengkopf · Plasmalader · Plasmakanone (Fähigkeit *Plasmastoß*)
- **C Spezial:** Sensorkopf (sieht Tarngegner) · Ausweichkreisel (übersteht Störimpulse) · Phasenmantel (Fähigkeit) · Minidrohnen · Overdrive (Fähigkeit)

### BOLLWERK
- **A Raketen:** Großer Sprengkopf · Doppelwerfer · Streuraketen · Raketenhagel (Fähigkeit) · Weltuntergangs-Batterie
- **B Kanone:** Schweres Kaliber · Wolframkern · Schockgranate (betäubt) · Schienenkanone (durchschlägt Reihe) · Titanbrecher (Fähigkeit *Titanschuss*)
- **C Brand:** Brandsatz · Wurfarm mit Napalm · Feuerteppich · Schockwelle (Fähigkeit) · Vulkanofen

### FUNKE
- **A Verstärker:** Taktgeber · Zielhilfe · Kraftfeld · Überladung (Fähigkeit) · Hauptrechner
- **B Störfeld:** Bremsfeld · Enttarner · Rostnebel (senkt Panzerung) · EMP-Welle (Fähigkeit) · Zeitfeld
- **C Versorgung:** Schrottsammler · Schutzschirm (schützt vor Störimpulsen) · Kernflicker (+Leben je Welle) · Reparaturimpuls (Fähigkeit) · Fabrikkern

Alle Zahlen stehen in `js/data/robots.js` und `js/config.js`.

## 4. Gegner – die Schrott-Legion
| Typ | Besonderheit |
|---|---|
| Schwirrer | schnell, schwach |
| Läufer | Standard |
| Panzerling | Panzerung (zieht festen Wert vom Schaden ab) |
| Koloss | sehr viele Lebenspunkte, langsam |
| Phantom | getarnt – nur mit Sensoren sichtbar |
| Gleiter | fliegt, unempfindlich gegen Bodenfeuer und Schockwellen |
| Flicker | repariert andere Gegner |
| Störer | schaltet Roboter in der Nähe kurz ab |
| Zenturio | Elite: Schild, der sich auflädt; zerfällt in Läufer |
| Schwarmmutter | Spezial: setzt unterwegs Schwirrer aus |

### Bosse
- **BRECHER** (Welle 20): Phase 1 marschiert. Phase 2 (66 %): Schild + ruft Verstärkung. Phase 3 (33 %): schneller,
  Stampf-Impuls schaltet Roboter im markierten Kreis ab (roter Warnring 1,6 s vorher).
- **LEVIATHAN** (Welle 40): schwebendes Trägerschiff. Markiert den stärksten Roboter mit einem Zielstrahl (Warnung) und
  legt ihn lahm; Phase 2 setzt Gleiter aus; Phase 3 Schildwechsel – nur abwechselnd verwundbar.

## 5. Karten
| Karte | Umgebung | Eigenheit |
|---|---|---|
| Neonhafen | Stadt bei Nacht | lange Schleife, Wasserbecken als Sperrfläche |
| Schmelzwerk | Fabrik | zwei Engstellen, Lavabecken |
| Dünenposten | Wüste | kurzer Weg, wenig Platz in der Mitte |

## 6. Schwierigkeit und Modi
Leicht (30 Wellen, 150 Kerne) · Normal (40, 100) · Schwer (40, 60, teurer, zähere Gegner) · danach Endlos.

## 7. Fortschritt
Medaillen je Karte/Schwierigkeit, beste Welle, Codex (gesehene Gegner), Einstellungen. Laufende Runde wird
am Wellenende gesichert („Fortsetzen“).

## 8. Bewusst nicht in v0.1
Weitere Roboterklassen (Architektur ist vorbereitet), Meta-Währung/Shop, Mehrspieler.
