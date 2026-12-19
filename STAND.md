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
Entschieden: **Variante A** (Firebase-Helfer, Tarif „Blaze“). Gebaut und in GitHub gespeichert:
- [x] **Peters Morgenlage**: jede Person wählt ihre Uhrzeit; enthält Termine des Tages, eigene offene Aufgaben, Anzahl Einkäufe
- [x] **Termin-Erinnerung** (im Termin unter „Erinnerung“): nur an die gewählten Personen (niemand gewählt = ganze Familie)
- [x] **Einkauf**: jede Person schaltet für sich ein/aus
- [x] **Aufgaben**: neue Aufgabe → nur die betroffene Person; erledigt → betroffene Person und wer sie eingetragen hat
- [x] Einstellungen in der App unter „Familie → Benachrichtigungen“ (mit Test-Nachricht)

Noch zu tun:
1. [x] **Du:** Firebase auf Tarif „Blaze“ umgestellt (Rechnungskonto privat), Budget-Warnung 1 €.
2. [x] **Du (Windows-Laptop):** Helfer hochgeladen („Deploy complete“). Erst im 3. Versuch, weil Google beim ersten Mal
       seine Hilfskonten/Eventarc noch einrichten musste.
       **Bei späteren Änderungen am Helfer:** neue ZIP von GitHub laden, entpacken, im Ordner `cmd` öffnen, dann
       `cd functions && npm install && cd ..` und `firebase deploy --only functions`.
3. [ ] **Alle:** in der App unter „Familie → Benachrichtigungen“: „Das bin ich“ wählen, „Auf diesem Handy einschalten“,
       Morgenlage-Uhrzeit und Einkauf einstellen, „Test-Nachricht“ ausprobieren.

Technik: Helfer liegt im Ordner `functions/` (Region europe-west1, Belgien). Eine Prüfung pro Minute,
dazu automatische Reaktion auf neue Aufgaben, Einkäufe und geänderte Termine.

## Version 5 (Aufgaben)
- [x] Wiederkehrende Aufgaben (täglich, wöchentlich, alle 2 Wochen, monatlich, jährlich): beim Abhaken entsteht automatisch die nächste Runde; Haken wieder weg = nächste Runde wird gelöscht
- [x] Aufgabenliste: ✕ steht wieder in derselben Zeile
- [x] Aufgaben mehreren Personen zuweisen (antippen wie bei Terminen; niemand gewählt = ganze Familie). Personen, Datum und 🔁 stehen unter dem Titel.

## Dateien der App
- `index.html`: die App selbst
- `manifest.webmanifest`, `icon-4p-192.png`, `icon-4p-512.png`: damit sie als App auf den Startbildschirm passt
- `firestore.rules`: die Zugriffsregeln (Vorlage)
- `firebase-messaging-sw.js`: empfängt Benachrichtigungen, auch wenn die App geschlossen ist
- `functions/`: der Helfer bei Google, der die Benachrichtigungen verschickt
- `firebase.json`, `.firebaserc`: sagen dem Hochlade-Werkzeug, wohin der Helfer gehört

## Begriffe
- **Repository:** Projektordner für Programmcode, der sich jede Änderung merkt.
- **GitHub:** Webseite, auf der solche Projektordner online liegen.
- **Firebase:** Google-Dienst für die Datenbank, also den gemeinsamen Speicher der App.
- **Cloud Function (Helfer):** kleines Programm, das bei Google im Hintergrund läuft, auch wenn kein Handy die App offen hat.
- **Datenbank:** Speicher, in den alle gleichzeitig schreiben können und in dem Änderungen sofort bei allen erscheinen.
