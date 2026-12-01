# Minecraft-Overlay – GitHub-Pages-Demo

**Kostenlos, ohne Terminal und ohne Installation auf dem Mac.** Dieses Repository enthält eine kurze, browserbasierte jsPsych-Demo mit sechs künstlichen Pixel-Szenen, zwei Bedingungen (mit/ohne Streaming-Overlay), zwei Übungstrials und CSV-Export. Es sind noch keine echten Minecraft-Screenshots enthalten.

## Auf GitHub veröffentlichen (nur im Browser)

1. Bei https://github.com anmelden (kostenloses Konto genügt).
2. Auf das **+** oben rechts klicken → **New repository**.
3. Repository-Name: `minecraft-overlay-experiment`; Sichtbarkeit: **Public** (für Pages im GitHub-Free-Tarif erforderlich). Bei Bedarf **Add a README file** aktivieren, dann **Create repository**.
4. Lokal diese ZIP-Datei **entpacken**. Öffne das Repository auf GitHub und wähle **Add file** → **Upload files**. Ziehe **den INHALT** des entpackten Ordners in das Upload-Feld: `index.html`, `experiment.js`, `style.css`, `README.md` und den kompletten Unterordner `stimuli` (mit seinen sechs PNG-Dateien). Die Dateien müssen im Hauptverzeichnis des Repositorys liegen, nicht in einem zusätzlichen `github_overlay_demo`-Ordner. Falls Drag-and-drop des Unterordners im Browser nicht funktioniert, den Ordner `stimuli` im Repository über **Add file → Create new file** mit einem Namen wie `stimuli/.gitkeep` anlegen und anschließend die PNG-Dateien im Ordner hochladen.
5. Unten **Commit changes** wählen.
6. Ins Repository **Settings** → links **Pages**. Unter **Build and deployment** `Source: Deploy from a branch` wählen; **Branch: main**; Ordner **/(root)** → **Save**.
7. Wenn GitHub die Veröffentlichung abgeschlossen hat, lautet deine Adresse normalerweise `https://DEIN-NAME.github.io/minecraft-overlay-experiment/` (Groß-/Kleinschreibung des Repositories beachten). Die genaue URL steht unter **Settings → Pages**.

## Testablauf

* Start/Instruktionen → 2 Übungsversuche → 6 experimentelle Versuche → CSV-Download.
* `F`: grüne Figur vorhanden. `J`: keine grüne Figur.
* In drei der sechs Testtrials wird ein animiertes Streaming-Overlay hinzugefügt; alle Screenshots stammen aus diesem Demo-Paket.
* Jedes Bild wird innerhalb eines Durchlaufs nur einmal gezeigt. Die Zuordnung Bild→Bedingung wird zufällig neu vorgenommen.
* CSV-Spalten enthalten unter anderem `participant_id`, `condition`, `target_present`, `response`, `correct`, `rt` (ms).

**Achtung:** GitHub Pages speichert keine Antworten von Teilnehmenden. Die CSV wird nur in deren Browser heruntergeladen und muss von den Personen selbst weitergegeben werden. Die Seite ist auf einem öffentlichen Repository weltweit zugänglich. **Keine personenbezogenen Daten ins Repository hochladen!** Für eine richtige Studie braucht es mehr Stimuli, ausgeglichene Zielpräsenz pro Bedingung, Gegenbalancierung, informierte Einwilligung und ein Datenschutzkonzept.

## Eigene Screenshots einsetzen

Ersetze `stimuli/scene01.png` … `scene06.png` durch gleichnamige Minecraft-Screenshots. In `experiment.js` stehen die Target-Labels (`true`/`false`): 01, 03 und 05 haben eine Ziel-Figur; 02, 04 und 06 nicht. Die Instruktion entsprechend ändern. Das Overlay wird per HTML/CSS über den Bilddateien angezeigt, darum benötigst du nicht mehrere Screenshots je Szene. Achte darauf, dass Overlay-Komponenten keine Zielobjekte verdecken.

## Technik

Die Bibliotheken jsPsych 8.3.0 und Plugins werden zur Laufzeit über `unpkg.com` geladen; Teilnehmende benötigen Internet. GitHub Pages ist für öffentliche Repositories auf GitHub Free kostenfrei. Lokal braucht es keinen Entwicklungsserver, wenn die Seite über GitHub Pages geöffnet wird.
