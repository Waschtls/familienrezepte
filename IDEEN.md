# Ideen-Sammlung Waschtl's Schmankerl

Hier landen Ideen, sobald sie im Chat kommen. Umgesetzt wird gebündelt.
Status: offen · geplant · umgesetzt · verworfen

| # | Idee | Bereich | Status | Notiz |
|---|------|---------|--------|-------|
| 1 | KI-Rezeptimport per Link/Foto wieder einschalten | Rezepte | geparkt | Funktion fertig, braucht ANTHROPIC_API_KEY |
| 2 | Edeka-Angebote | Angebote | verworfen | keine offene Schnittstelle, AGB |
| 3 | Echte Fotos statt Illustrationen, wo vorhanden – Rezeptbilder von waschtls-schmankerl.de übernehmen | Rezepte/Design | offen | eigene Fotos, also rechtlich unkritisch; Illustration bleibt als Ersatz |
| 4 | Ganze Prospekte zum Durchwischen (Seite für Seite), daneben die Produkte der Seite mit „+ Liste“ | Angebote | teilweise umgesetzt | 9 Ketten als Prospekt-Link (kaufDA, Ort wählbar); Produkte zum Übernehmen nur Aldi Süd; Netto + denns möglich mit kostenlosem PrijsProfeet-Key; Lidl/REWE/EDEKA ohne offene Datenquelle | Seitenzuordnung liefert die Aldi-Quelle bisher nicht (page_number leer); Prospektseiten sind Aldis Bilder – prüfen: offizieller Viewer eingebettet/verlinkt statt kopiert |
| 5 | „Was koche ich heute?“ – Rezeptvorschläge als Karten zum Wischen (Tinder-Prinzip): rechts = will ich, links = weg | Rezepte/Plan | offen | rechts gewischt → direkt in den Plan für heute oder Merkliste; Vorschläge z. B. nach Zeit, Saison, Angeboten, länger nicht gekocht |
| 6 | Header (Kopfbereich der Startseite) hübscher gestalten | Design | offen | aktuell Logo-Kachel + Name + „+ Rezept“-Platz; Varianten mit Logo groß/Wortmarke, Begrüßung, Wetter/Datum zeigen und wählen lassen |
| 7 | Design cleaner: weniger Erd- und gedeckte Töne, weniger „KI-Look“ | Design | offen | Richtung: weißer Grund statt Creme, klare Sans-Schrift statt weicher Serife, eine kräftige Akzentfarbe aus dem Logo (Blau/Dunkelgrün), kaum Verläufe/Schatten/Tönungen, echte Fotos (Nr. 3) statt Illustrationen; Header (Nr. 6) gleich mitdenken |
| 8 | Woche: beim Öffnen automatisch zum heutigen Tag scrollen und die nächste Mahlzeit hervorheben (z. B. ab 14 Uhr das Abendessen) | Woche | offen | Vorschlag Zeitgrenzen: bis 13:30 Mittag, danach Abend; Brotzeit (Vorkochen) am Vorabend hervorheben; nach 20 Uhr springt es auf morgen |
| 9 | Betreuer-Freigabe + Info-/Notfallkarte (Link ohne Konto + PDF für Oma, Kita, Gastgeber) | Sicherheit | offen | Recherche: größter Hebel; kostenlos lassen (Weiterempfehlung) |
| 10 | „Unsere geprüften Produkte“ – Haushaltsliste mit Etikettfoto, Laden, zuletzt geprüft | Einkauf/Sicherheit | offen | Grundlage für späteren Barcode-Scan |
| 11 | Brotzeitbox-/Kita-Planer im Wochenplan | Woche | offen | täglicher Bedarf |
| 12 | Gäste-/Kindergeburtstag-Modus (wir laden ein / wir sind eingeladen) | Woche/Rezepte | offen | baut auf Gäste-Logik auf |
| 13 | Starter-Modus „Neu diagnostiziert“ (Küchen-Checkliste, Basisrezepte, Info DE/AT) | Inhalte | offen | reine Inhalte |
| 14 | Barcode-Scan als Hinweisgeber (Open Food Facts) → Geprüft-Liste | Einkauf | offen | nie „sicher“-Urteil, erst nach Nr. 10 |
| 15 | Gefrierfach-Liste fürs Vorkochen | Woche | offen | schlank halten |
| 16 | Nährstoff-Tags (ballaststoff-/eisenreich, Pseudogetreide) + bayerische Saison-Karte | Rezepte | offen | kein Tracking pro Person |
| 17 | Kochmodus (Bildschirm an, große Schritte, Timer) | Rezepte | offen | |
| 18 | Datenexport (Rezepte/Liste als Datei) | Vertrauen | offen | |
| 19 | Monetarisierung | Geschäft | Konzept | Freemium/Haushalts-Abo, Kooperationen, Blog-Kopplung |

Bewusst nicht: Steuer-Kosten-Tracker (DE nicht absetzbar), eigener Restaurantfinder, offene Community, Nährwert-/Symptom-Tracking pro Person, eigene Kinderkonten.

## Monetarisierung & Positionierung (Stand 08.12.2026)

Leitidee: Nicht „Rezept-App“, sondern Werkzeug für das ganze Umfeld des Kindes (Oma, Kita, Gastgeber, Babysitter). Das Umfeld nutzt kostenlos ohne Konto, der Eltern-Haushalt zahlt.

| # | Idee | Bereich | Status | Notiz |
|---|------|---------|--------|-------|
| 20 | Gastgeber-Kit: ein Link für einladende Eltern mit 3 Regeln, einfachem Rezept und Einkaufsliste mit konkreten sicheren Produkten beim nächsten Aldi/dm inkl. Preis | Umfeld | offen | stärkster Hebel für Weiterverbreitung; erreicht Nicht-Zöliakie-Haushalte. Wettbewerb: GatherSafe (USA, seit 2026, englisch, KI-generierte Host-Kits, 1 Kit gratis, sonst 29,99 $/Jahr) – wir: deutsch, echte Produkte/Preise vor Ort, von Hand geprüft, für Gastgeber immer gratis |
| 21 | Website kostenlos, Werkzeug kostenpflichtig: jedes Blogrezept mit Knopf „In meine Woche“ → App | Website/App | offen | Planer + Liste gratis, Umfeld-Funktionen im Familien-Abo |
| 22 | Schmankerl-Club (Mitgliedschaft statt reines App-Abo): App-Familienfunktionen + monatliches Rezeptpaket + Saisonplan + Kursrabatt | Geschäft | offen | über Paddle oder Steady |
| 23 | Anlass-Pakete als Einmalkauf (Kindergeburtstag, Kita-Start, Urlaub mit Übersetzungskarten, Weihnachtsbäckerei) | Geschäft | offen | niedrige Hürde, natürliche Spitzen im Jahr |
| 24 | Abo verschenken (Großeltern schenken der Familie das Jahr) | Geschäft | offen | passt zu Weihnachten/Geburtstag |
| 25 | Glutenfrei-Preisindex aus den dm/Aldi-Daten als Presse-Thema (z. B. zum Zöliakie-Tag im Mai) | Marke | offen | Reichweite, kein Datenverkauf |
| 26 | „Unser Sparzähler“: zeigt, wie viel die Familie durch Angebote/Preisvergleich bei glutenfreien Produkten gespart hat | App | offen | macht den Abo-Wert sichtbar; DE hat keine Zuschüsse wie Italien |
| 27 | White-Label: dieselbe App-Technik für andere Allergie-/Diät-Creator (laktosefrei, Low-FODMAP, Histamin) | Geschäft | offen | einziger Weg aus der kleinen Nische heraus; später |
| 28 | Gekennzeichnetes Marken-Sponsoring nur im Gastgeber-Kit / Anlass-Paketen, nie in Sicherheitslisten | Geschäft | offen | Marken zahlen für Reichweite in Nicht-Zöliakie-Haushalte |
| 29 | Club-Vorteile: Rabattcodes bei glutenfreien Shops/Bäckereien für zahlende Haushalte | Geschäft | offen | Vorbild The Celiac App (40+ Partner); spart Familien Geld, bringt Provision |

Grundsatz: Inhalte (Rezepte, Wissen) nie hinter die Bezahlschranke – nur Werkzeuge. The Celiac App (USA) ist mit Inhalten hinter Paywall gescheitert.
