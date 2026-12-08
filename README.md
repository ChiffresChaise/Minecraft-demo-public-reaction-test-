# Gaming und visuelle Aufmerksamkeit – Prototyp V4

Browserexperiment mit zwei Übungstrials, sechs Testbildern, Einwilligung, Fragebogen und Abschlussfrage. Keine externe Datenspeicherung.

## Neu in Version 4
- Aliasfrage entfernt; Minecraft-Erfahrung bleibt vorläufig bestehen.
- Maximal 60 Sekunden pro Versuch. Nach Zeitüberschreitung erscheint eine Erinnerung an F/J; auf Wunsch wird dasselbe Bild neu gestartet.
- Tastendrücke unter 150 ms erzeugen den Hinweis „Vertippt?“ und erlauben eine Wiederholung.
- Alle Versuche, inklusive vorzeitiger Eingaben, Timeouts und Wiederholungen, werden im Long-CSV protokolliert.
- Ein zusätzlicher Wide-CSV-Export enthält eine Zeile pro Person und Spalten für jedes Testbild. Der Wide-Export verwendet pro Bild die erste gültige Antwort, sofern vorhanden, und zeigt Anzahl der Versuche/Timeouts/frühen Antworten.
- Automatische Datenübertragung ist **nicht implementiert und deaktiviert** (`dataTransmissionEnabled: false`). Eine spätere Datenbankanbindung kann optional ergänzt werden.

## GitHub Pages aktualisieren
Alle Dateien und den Ordner `stimuli` aus diesem Paket direkt in das Hauptverzeichnis des bestehenden Repository-Branches `main` hochladen und gleichnamige Dateien überschreiben (Commit changes). Der Site-Pfad bleibt unverändert.

## Methodische Hinweise
- 60 Sekunden und 150 ms sind vorläufige Pilotwerte; für die finale Studie festlegen und begründen.
- Wiederholte Bilder können Erinnerungseffekte erzeugen; Auswertung des ersten Versuchs getrennt betrachten.
- Im Mini-Prototyp sind Stimuli und Bedingungen noch nicht vollständig balanciert.
- Die CSV enthält Selbstberichte und experimentelle Daten; nicht öffentlich ins Repository hochladen.
- Teilnahmeinformation ist Platzhalter für die technische Demo, nicht für die reale Datenerhebung freigegeben.
