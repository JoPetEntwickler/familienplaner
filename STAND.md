# Familienplaner: Projektstand

Stand: 17. Dezember 2026 · **Die App läuft unabhängig von Claude:** https://jopetentwickler.github.io/familienplaner/

## Was es schon gibt
- Eine fertige erste Version der Familien-App (Web-App, auf Android-Handys getestet).
- Funktionen: Wochenkalender mit wiederkehrenden Terminen, Aufgaben mit zuständiger Person,
  Einkaufsliste, Pinnwand, Familienmitglieder mit eigener Farbe.
- Die App läuft auf GitHub Pages, die Daten liegen in Firebase (Europa).
  Die frühere Version bei Claude ist gelöscht.

## Entscheidungen
- Die App soll künftig **nicht mehr bei Claude** laufen.
- Speicher für die Familiendaten: **Firebase** (Google), Rechenzentrum in Europa.
  - Grund: Das Handy läuft ohnehin über Google, Firebase ist kostenlos und die Anmeldung erfolgt mit den Google-Konten.
  - Proton bleibt der Speicher für Dateien; Proton Drive ist für eine App-Datenbank nicht geeignet.
- Die App selbst (der Code) soll auf **GitHub** liegen und über **GitHub Pages** als Webseite erreichbar sein.
- Wunsch: **Jeden Schritt erklären.**

## Fahrplan
1. [x] **Du:** Firebase-Projekt anlegen, mit dem **privaten** Google-Konto (nicht dem dienstlichen).
2. [x] **Du, mit Anleitung:**
   - [x] 2a Datenbank (Firestore) angelegt, Standort **eur3 (Europa)**, Produktionsmodus
         (im Menü unter „Datenbanken und Speicher“ → Firestore)
   - [x] 2b Anmeldung mit Google eingeschaltet (Authentication)
   - [x] 2c Web-App registriert (Firebase-Projekt-ID: `die-4-peters`)
3. [x] **Du:** GitHub-Konto `JoPetEntwickler` angelegt, mit Claude verbunden, Claude-App für den Ordner `familienplaner` installiert.
4. [x] **Claude:** App umgebaut: Firebase statt Claude, Google-Anmeldung, Zugangsliste
       (wer sich zuerst anmeldet, wird Verwalter), Offline-Fähigkeit, App-Symbol für den Startbildschirm.
       Getestet auf simuliertem Android-Handy (echte Google-Anmeldung noch nicht getestet).
5. [x] **Claude:** Code liegt in https://github.com/JoPetEntwickler/familienplaner
5a. [x] **Du:** Webseite eingeschaltet: im Ordner auf GitHub → Settings → Pages → Branch `main`, Ordner `/ (root)` → Save.
       Adresse der App: https://jopetentwickler.github.io/familienplaner/
5b. [x] **Du:** in Firebase die neue Webadresse erlaubt
       (Authentication → Einstellungen → Autorisierte Domains → `jopetentwickler.github.io`).
5c. [x] **Du:** als Erste/r in der App anmelden → „Kein Zugang“ erscheint → dort die fertigen Regeln
       kopieren → in Firebase unter Firestore → Regeln einfügen → Veröffentlichen → App neu laden.
5d. [x] **Du:** in der App unter „Familie“ die Google-Adressen der Familie freigeschaltet.
6. [x] **Alle:** App auf die Handys holen. **Wichtig, diese Reihenfolge:**
       zuerst in **Chrome** öffnen und anmelden, dann Menü ⋮ → „Zum Startbildschirm hinzufügen“ → **„Installieren“**.
       (Erste Anmeldung direkt im App-Symbol klappt auf Android nicht; die App zeigt dann eine Anleitung.)
   - [x] eigenes Handy: angemeldet und installiert
   - [x] Handys der Familie: alle angemeldet, App läuft überall
7. [x] Alte Version bei Claude gelöscht (sie enthielt keine Daten).

## Version 2 (Kalender-Ausbau)
- [x] Mehrere Personen pro Termin (Farbstreifen je Person)
- [x] Terminarten mit Farbe: Familie, Arbeit Johannes, Arbeit Andrea, Urlaub, Mama&Papa Zeit (unter „Familie“ änderbar)
- [x] Mehrtägige Termine, Wiederholung täglich/wöchentlich/monatlich/jährlich, Termine bearbeiten
- [x] Fotos (verkleinert in der Datenbank) und Links (z. B. Proton Drive), Notiz, Ort
- [x] Import von .ics-Dateien mit Vorschau, Zuordnung der Labels zu Terminarten, Import wieder löschbar
- [x] **Du:** Schutzregeln in Firebase erneuert
- [x] TimeTree exportiert (Windows-PC, „TimeTree Exporter“) und in die App importiert

## Version 3 (Design)
- [x] Design „ruhig & modern“: Weiß und Dunkelblau, Schrift Plus Jakarta Sans, Dunkelmodus in Nachtblau
- [x] Kalender mit Umschalter Woche | Monat (Monat: Tag antippen → Termine darunter)
- [x] App heißt „4Peters“, neues Symbol (Variante B: weißes „4P“ auf Nachtblau)
- Hinweis: Installierte Apps übernehmen neuen Namen und Symbol oft erst nach bis zu einem Tag.
  Sonst: Symbol entfernen und neu installieren (Anmeldung bleibt erhalten).
- [x] Monatsansicht: mehrtägige Termine als durchgehender schmaler Balken am unteren Rand der Tageskacheln,
      Punkte für eintägige Termine darüber. Balken laufen über das Wochenende in die nächste Zeile weiter.

## Version 4 (Benachrichtigungen): ← **hier geht es weiter**
Gewünscht:
- [ ] Morgens eine Übersicht der Termine des Tages an alle
- [ ] Persönliche Erinnerung vor einem Termin, nur an die Personen, für die der Termin ist
- [ ] Push-Nachricht bei neuen Aufgaben und Einträgen auf der Einkaufsliste

**Offene Fragen an dich (vor dem Bauen beantworten):**
1. **A oder B?** Für Benachrichtigungen braucht es einen Helfer im Internet, der zur richtigen Zeit Nachrichten verschickt.
   - **A) Firebase-Helfer (Cloud Functions):** pünktlich auf die Minute, neue Einträge sofort.
     Braucht den Google-Tarif „Blaze“ mit Kreditkarte; bei einer Familie praktisch 0 €, mit Ausgabenlimit. (Empfehlung)
   - **B) GitHub-Helfer (GitHub Actions):** kostenlos ohne Kreditkarte, aber 5–30 Minuten Verspätung.
2. **Uhrzeit** der Morgen-Übersicht: feste Uhrzeit (z. B. 6:30 / 7:00) oder jede Person wählt selbst?
3. **Einkauf/Aufgaben:** alle benachrichtigen oder für jede Person ein-/ausschaltbar?

Geplant (technisch): Jede Person in „Familie“ bekommt ihre Google-Adresse zugeordnet, damit persönliche
Erinnerungen nur bei ihr ankommen. Jedes Handy meldet sich einmal für Benachrichtigungen an.

## Dateien der App
- `index.html`: die App selbst
- `manifest.webmanifest`, `icon-4p-192.png`, `icon-4p-512.png`: damit sie als App auf den Startbildschirm passt
- `firestore.rules`: die Zugriffsregeln (Vorlage)

## Begriffe
- **Repository:** Projektordner für Programmcode, der sich jede Änderung merkt.
- **GitHub:** Webseite, auf der solche Projektordner online liegen.
- **Firebase:** Google-Dienst für die Datenbank, also den gemeinsamen Speicher der App.
- **Datenbank:** Speicher, in den alle gleichzeitig schreiben können und in dem Änderungen sofort bei allen erscheinen.
