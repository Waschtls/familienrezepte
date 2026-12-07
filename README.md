# Waschtl’s Schmankerl – glutenfreie Familien-App

Rezepte, gemeinsame Einkaufsliste (Aldi / Edeka / dm) und Wochenplan.
Läuft als Web-App auf dem iPhone-Homescreen, alle Familienmitglieder schreiben gemeinsam, live synchronisiert.

- **Hosting:** GitHub Pages (kostenlos)
- **Datenbank & Login:** Supabase (kostenloser Tarif reicht locker)
- **Rezepte und eure Daten liegen nur in der Datenbank**, nicht im öffentlichen GitHub-Repo.

Dauer der Einrichtung: ca. 20–30 Minuten, einmalig.

---

## 1. Supabase-Projekt anlegen

1. Auf <https://supabase.com> mit dem GitHub-Konto anmelden („Continue with GitHub“).
2. **New project** → Name z. B. `familienrezepte`, Region **Frankfurt (eu-central-1)**, Datenbank-Passwort generieren lassen und sicher ablegen. Plan: **Free**.
3. Warten, bis das Projekt bereit ist (1–2 Minuten).

## 2. Datenbank einrichten

1. Links **SQL Editor** → **New query**.
2. Den kompletten Inhalt von `supabase/schema.sql` einfügen → **Run**.
3. Es sollte „Success. No rows returned“ erscheinen.

## 3. Anmeldung einstellen (E-Mail + Passwort, ohne Mails)

Die App meldet sich mit E-Mail und Passwort an. So braucht es keinen Mailversand. Der eingebaute Supabase-Mailversand schickt nur an Mitglieder des Projekt-Teams und lässt die Vorlagen ohne eigenen Mailserver nicht ändern.

1. **Authentication → Sign In / Providers → Email**
2. „Enable Email provider“: **an**
3. „Confirm email“: **aus** → Save

Ohne diese Einstellung können neue Konten (z. B. Alis) nicht freigeschaltet werden.

> Passwort vergessen? In Supabase unter **Authentication → Users** den Nutzer löschen, danach in der App neu „Konto anlegen“ und mit dem Beitrittscode wieder beitreten. Eure Daten bleiben erhalten, sie gehören dem Haushalt, nicht dem Konto.

## 4. Zugangsdaten in `config.js` eintragen

1. In Supabase: **Project Settings → API** (bzw. „Data API“ / „API Keys“).
2. **Project URL** und den **anon / publishable key** kopieren.
3. In `config.js` eintragen:

   ```js
   window.APP_CONFIG = {
     supabaseUrl: "https://xxxx.supabase.co",
     supabaseAnonKey: "eyJ…"
   };
   ```

Der anon-Key darf öffentlich sein: Die Daten sind durch Zeilen-Sicherheitsregeln (RLS) geschützt, jeder sieht nur seinen Haushalt. **Niemals** den `service_role`-Key eintragen.

## 5. Auf GitHub veröffentlichen

1. Auf GitHub **New repository** → Name z. B. `familienrezepte`, **Public**, ohne README anlegen.
2. **Add file → Upload files** → den gesamten Inhalt dieses Ordners hineinziehen (inkl. Ordner `icons`, `vendor`, `supabase`) → **Commit**.
3. **Settings → Pages** → Source: **Deploy from a branch**, Branch `main`, Ordner `/ (root)` → **Save**.
4. Nach 1–2 Minuten ist die App unter `https://<dein-name>.github.io/familienrezepte/` erreichbar.

## 6. Auf dem iPhone installieren

1. Adresse in **Safari** öffnen.
2. Teilen-Symbol → **Zum Home-Bildschirm** → Hinzufügen.
3. App vom Homescreen starten → **Konto anlegen** mit E-Mail und Passwort.
4. **Neuen Haushalt anlegen**, z. B. „Familie Klug“.

## 7. Eure Daten übernehmen

1. Die Datei `Familienrezepte-Daten.json` aufs iPhone legen (z. B. per AirDrop in „Dateien“ sichern).
2. In der App: Reiter **Woche** → ganz unten Kasten „Haushalt“ → **Daten importieren** → Datei wählen.
3. Danach sind alle Rezepte, die Einkaufsliste, der Wochenplan und die gelernten Laden-Zuordnungen da.

Die Datei enthält eure persönlichen Daten – **nicht** ins GitHub-Repo hochladen.

## 8. Ali (und weitere) dazuholen

1. Ali installiert die App genauso (Schritt 6) und legt ein eigenes Konto mit ihrer E-Mail an.
2. Auswahl **Mit Code beitreten** → den Beitrittscode eingeben, der bei dir unter **Woche → Haushalt** steht.
3. Ab dann seht ihr beide dieselbe Liste und denselben Plan, live.

---

## Updates

Neue Version der App = geänderte Dateien in GitHub hochladen (gleiche Namen überschreiben). Die App lädt beim nächsten Öffnen mit Internet die neue Version. Eure Daten bleiben in Supabase unberührt.

## Gut zu wissen

- **Offline:** Rezepte und Liste bleiben lesbar (letzter Stand). Änderungen brauchen Internet; offline zeigt die App einen Hinweis.
- **Free-Tarif:** Supabase pausiert Projekte nach ca. 7 Tagen ohne jede Nutzung. Bei täglicher Nutzung kein Thema; falls doch pausiert, im Supabase-Dashboard „Restore“ klicken.
- **Datensicherung:** In Supabase unter **Table Editor → docs → Export** als CSV sichern.
- **Abmelden:** Woche → Haushalt → „Abmelden“ (zweimal tippen).

## Aufbau

| Datei | Zweck |
|---|---|
| `index.html` | die komplette App |
| `config.js` | Supabase-Adresse und öffentlicher Schlüssel |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installierbarkeit & Offline |
| `vendor/supabase.js` | Supabase-Client (v2.119.0) |
| `supabase/schema.sql` | Tabellen, Sicherheitsregeln, Funktionen |

Datenmodell: eine Tabelle `docs (household_id, col, id, data jsonb)`; `col` ist `rezepte`, `einkauf`, `plan` oder `meta`. Für eine spätere App-Store-Version (z. B. mit Capacitor) kann dieselbe Datenbank weiterverwendet werden.


## Rezepte per Link oder Foto importieren (KI)

Der Knopf „+ Rezept“ schickt Link oder Foto an die Edge Function `import-recipe` (Quelltext in `supabase/functions/import-recipe`). Sie liest das Rezept mit Claude aus, übersetzt es, macht es glutenfrei und speichert es nur im eigenen Haushalt. Fotos vom fertigen Gericht landen im Storage-Bucket `rezeptbilder`.

Einmalig nötig: In Supabase unter **Edge Functions → Secrets** das Secret `ANTHROPIC_API_KEY` anlegen (Key von console.anthropic.com). Kosten: wenige Cent pro Rezept.
