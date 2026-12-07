# Familienrezepte – Corporate Design v1

Grundlage für Web-App, spätere iOS-App und alles, was dazu entsteht. Alle Werte stehen als CSS-Variablen in `index.html` (`:root`).

## Idee
Eine gepflegte Rezeptbox: cremiges Papier, Basilikum-grüne Reiter, Paprika als Akzent. Warm, familiär, aber hochwertig. Rot ist ausschließlich für Gluten-Warnungen reserviert und taucht sonst nirgends auf.

## Farben

| Token | Hell | Dunkel | Einsatz |
|---|---|---|---|
| `--bg` Mehl | `#FBF7F0` | `#14120F` | Seitenhintergrund |
| `--surface` | `#FFFFFF` | `#1E1B16` | Karten, Listen, Sheets |
| `--panel` | `#F3EDE2` | `#27231C` | vertiefte Flächen, Zähler |
| `--ink` | `#1F1A14` | `#F3EEE6` | Text |
| `--muted` | `#6E655A` | `#AAA192` | Nebentext |
| `--line` | `#E9E1D3` | `#363027` | Linien, Rahmen |
| `--green` Basilikum | `#1F6B47` | `#80D2A4` | Primäraktion, aktive Zustände |
| `--brand` / `--brand-deep` | `#1F6B47` / `#123F2A` | gleich | Logo, Heute-Karte, App-Icon (Verlauf) |
| `--accent` Paprika | `#E4572E` | `#FF8A65` | Zähler-Badges, Mitesser-Punkte |
| `--saffron` Safran | `#F2B13A` | `#F5C35E` | „Angebot“, Fortschritt |
| `--red` / `--redbg` | `#B3261E` / `#FCE9E6` | `#FF8A73` / `#331A15` | nur Gluten-Warnung („Ähre prüfen“) |

Läden: Aldi `#1F5AA6`, Edeka `#E0B100`, dm `#D0202E`. Nur als Punkt, keine Logos.

## Schrift
- **Fraunces** (Achse SOFT 100, Gewicht 600) für Überschriften, Zahlen in Schritten, „Heute“.
- **Plus Jakarta Sans** 400–800 für alles andere.
- Größen: Titel 34–52 px, Abschnitt 28 px, Karte 19–21 px, Text 16 px, Label 12–13 px. Labels in Ruhe-Versalien nur für Gruppen-Überschriften (z. B. „SAUCE“).
- iOS nativ: Fraunces einbetten, Plus Jakarta Sans oder SF Pro als Ersatz.

## Form & Tiefe
- Radien: groß 22 px (Karten), mittel 14 px (Buttons, Felder), klein 10 px; Pills 999 px.
- Schatten: `--sh-1` (ruhend), `--sh-2` (schwebend: Tab-Leiste, Heute-Karte, Toast). Schatten warmbraun getönt, nie grau.
- Keine harten Rahmen; Konturen über 1-px-Innenschatten in `--line`.

## Icons
- **Navigation:** Linien-Icons 24 px, Strich 1,8 (aktiv 2,2), runde Enden. Buch = Rezepte, Kalender = Woche, Korb = Einkauf.
- **Produkte:** illustrierte Mini-Objekte auf einer Kachel (42 px, Radius 13 px), deren Farbe automatisch aus der Hauptfarbe des Objekts gemischt wird (17 %). Tiefe über einen SVG-Filter (`#gl`): weiches Glanzlicht oben links + warmer Schlagschatten.
- **Rezepte:** flache Illustrationen auf eigener Tönung pro Gericht, mit sanftem Lichtverlauf.

## Bedienmuster
- Startseite beantwortet zuerst „Was gibt’s heute?“ (Heute-Karte mit Mittag, Abend, Brotzeit; tippen öffnet Rezept oder Planer).
- Schwebende Tab-Leiste unten mit Icon + Text, Zähler am Korb.
- Einkauf: Fortschrittsbalken, Läden als Karten, Laden direkt pro Eintrag umstellbar, Details über „•••“.
- Filter als horizontal wischbare Chips, aktiver Filter dunkel.
- Druck-Feedback: Elemente skalieren beim Tippen auf 97 %.
- Hell- und Dunkelmodus folgen dem System.

## Tonalität
Du-Form, kurz, freundlich, konkret: „Was kochen wir?“, „+ planen“, „Ähre prüfen“.
