# Gaming und visuelle Aufmerksamkeit – Pilotprototyp 3

## Neu in Version 3
- Fragen nach Seh- und motorischen Einschränkungen **entfernt**.
- Nach den Testtrials erscheint eine **freiwillige Qualitätsfrage** zu technischen, äußeren oder anderen Störungen (inklusive Mehrfachkategorie).
- Bei angegebenen Schwierigkeiten erscheint optional ein kurzes Textfeld (max. 350 Zeichen). Keine Namen oder Diagnosen eingeben.
- `disruption_type` und `disruption_details` werden in die CSV geschrieben, zusammen mit den sechs Testtrials. Die Störungsangaben sind **pro Person**, wiederholt in jeder Trialzeile – nicht einzelne Messungen je Trial.
- Kein automatischer Upload. Daten werden nur lokal beim Teilnehmer als CSV heruntergeladen.

## Auf GitHub Pages aktualisieren
Im bestehenden GitHub-Repository im Branch `main` die Dateien `index.html`, `experiment.js`, `style.css` und diese `README.md` durch die Versionen aus dem ZIP ersetzen. Der `stimuli/`-Ordner ist unverändert. In GitHub unter Settings → Pages muss `main` und `/(root)` eingestellt sein. Nach Veröffentlichung ggf. Browser mit Cmd+Shift+R hart aktualisieren.

## Interpretation der Abschlussfrage
- `none`: keine Schwierigkeiten berichtet
- `technical`: technische Schwierigkeiten
- `external`: äußere Störungen
- `multiple`: technische und äußere Störungen
- `other`: andere Schwierigkeiten
- `no_answer`: keine Angabe / Frage übersprungen

Die Variable beschreibt **subjektiv berichtete** Schwierigkeiten. Sie misst keinen tatsächlichen Hardwarefehler und ist kein automatischer Ausschlussgrund. Die Freitextantworten vor der Datenanalyse prüfen und datensparsam behandeln.

## Vor tatsächlicher Datenerhebung
- Forschungsdesign, Stimuli, Randomisierung und Auswertung festlegen.
- Mit Lehrperson/Uni Datenschutztext, Verantwortlichkeit, Cloud-Datenhaltung, ggf. Ethik prüfen.
- Eine spätere Supabase-Anbindung separat, abgesichert und mit Testdaten erproben.
- Pilotlauf auf mehreren Geräten und Browsern.
- Demo-Studieninformation ist keine fertige Einwilligungs-/Datenschutzerklärung.
