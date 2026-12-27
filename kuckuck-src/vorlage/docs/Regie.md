# Bewegungen und Ton

Alle Zeiten in Millisekunden. Prozentangaben beziehen sich auf das Sprite, Drehpunkt unten mittig, beim Ei bei 50 % / 88 %. Bewegungen weich abbremsen. Für jedes Ereignis eine eigene abbrechbare Zeitachse. Logik und Punkte dürfen nie auf ein Audio-Ende warten.

| Szene und Auslöser | Ablauf | Ton |
|---|---|---|
| Startbild erscheint | Vögel um 3 % anheben und senken, je 1 800 pro Zyklus, Start je Vogel um 230 versetzt. Alle 7 500 hinter Nest 07 Kuckuck 01 um 55 % hochschieben (320), schelmisch schauen (850), abtauchen (230). Mit einer Maske unter dem oberen Nestrand verbergen. | Nach erstem Tippen Waldschleife. Ruf beim ersten Auftauchen, danach höchstens alle 30 s. |
| Geheimes Wort | Ab pointerdown 450 halten. Fortschrittsring füllt sich. Bei 450 Ei 08 durch 11 ersetzen. Obere Hälfte in 300 um 36 % hoch, untere um 24 % runter. Wort bzw. Rolle ab 750 mittig als HTML, solange gehalten. Bei Loslassen, Abbruch, Fokusverlust oder App-Wechsel sofort aus DOM und zugänglichem Namen entfernen, Schalen in 200 schließen. Erneutes Lesen für dieselbe Person möglich. | Kurzes Tippen beim Kontakt, Knacken bei 450. |
| Heißes Ei startet | Verdeckte Dauer T zufällig 18 000–38 000. Bis 50 % ±3° alle 720, bis 80 % Bild 09 ±7° alle 400, danach Bild 10 ±12° alle 160. Kein Countdown. Bei T Eingabe sperren, Ei 90 auf 115 % vergrößern, Schalen 11 in 320 nach außen schleudern, Küken 12 in 270 ausfedern. Ende bei T+680. | Tickabstand stufenlos von 950 auf 145, kurzes Knacken bei jedem Riss, Plopp bei T. |
| Enttarnung nach verbindlicher Abstimmung | Gewählten Avatar als Maske vor 02 legen. 0–1 000 leicht zittern, dann in 420 um 115 % nach unten fallen und 18° kippen. Kuckuck in 280 von 85 auf 105 und zurück auf 100 % skalieren. Bei Fehlverdacht bleibt der Unschuldige sichtbar, dann den echten Kuckuck im separaten Nest aufdecken. | Wirbel 0–1 200, Ruf ab 1 250 nur beim echten Kuckuck. |
| Verlust verbucht | Feder 13 am betroffenen Zähler lösen, in 1 350 um 120 CSS-Pixel sinken, seitlich zweimal 14 px pendeln, ±22° drehen, letzte 350 ausblenden. Bei zwei Federn um 150 versetzen. | Verlustton einmal pro Abrechnung. |
| Sieger ermittelt | Goldenes Ei 14 steigt in 900 aus Nest auf, dabei 65 auf 100 %. 18 Federn in drei Wellen ab 650, 1 000 und 1 350 mit jeweils 1 800 Fallzeit. Ergebnis und Neustart bleiben bedienbar. | Sieg ab 350, Musik um 8 dB absenken. |

Bei reduzierter Bewegung nur Standbildwechsel mit maximal 100 ms Überblendung. Geheimnisse immer sofort ausblenden. Keine blitzenden Flächen. Nur aktive Sprites laden. Die beiden Schalen aus 11 anhand der Rechtecke im Manifest getrennt rendern.

# Soundbriefing

Produktionsvorgaben für eigene, noch zu erzeugende Audiodateien. SFX mono, Musik stereo, Master WAV 48 kHz, für die App AAC und optional Opus. Keine Sprache. Separate Regler für Musik, Effekte und Vibration. Gleiche Effekte bei schnellem Tippen begrenzen.

| ID | Länge | Stimmung | English generation prompt |
|---|---:|---|---|
| cuckoo | 950 ms | schelmisch | Create a playful two-part woodland cuckoo call, high then low, woody and round, a tiny comic breath, close and dry, isolated. |
| tap | 80 ms | knackig | Single soft hollow wooden button tap, clean short transient and warm body, no reverb. |
| crack | 280 ms | gespannt | Tiny brittle eggshell fracture with two delicate crisp crackles, close up, no glass or impact boom. |
| tick | 65 ms | neugierig | One muted clockwork wood tick, precise onset, very short decay, no background, suitable for fast retriggering. |
| pop | 450 ms | überraschend | Bouncy cartoon egg pop with a soft air puff and a scatter of light shell chips, funny and gentle. |
| roll | 1 200 ms | spannungsvoll | Short theatrical snare drum roll, smooth crescendo, crisp dry stop, no final cymbal. |
| win | 2 800 ms | triumphierend | Compose an original whimsical victory sting for bright marimba, pizzicato strings and a tiny bell flourish, confident happy ending, no vocals. |
| lose | 850 ms | liebevoll spöttisch | A comical descending bassoon sigh ending in one soft wooden plunk, sympathetic, never harsh. |
| forest | 30 000 ms | gemütlich, listig | Compose an original seamless 30-second woodland party game loop, 96 BPM, twelve bars of 4/4. Warm pizzicato strings, sparse wooden percussion, mellow clarinet and quiet evening crickets. Leave room for conversation. Seamless beat and ambience at the join, no fade, no vocals, no cuckoo calls. |
