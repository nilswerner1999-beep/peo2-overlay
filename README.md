# PoE2-Overlay

Ruhiges Ingame-Panel für Path of Exile 2 (deutscher Client).

- **F3** Panel: Kurse, Truhensuche, Charakter, Baum, Einstellungen
- **F4** Item unter der Maus bewerten: für mich und für den Markt

**Download:** unter [Releases](../../releases/latest) die Datei `PoE2-Overlay-Setup.exe`. Windows warnt, weil das Programm nicht signiert ist: „Weitere Informationen“, dann „Trotzdem ausführen“. PoE2 muss im randlosen Fenstermodus laufen.

## Was das Tool im Spiel tut
Nur eines: Pro Druck auf F4 sendet es einmal Strg+Alt+C und liest danach einmal die Zwischenablage. Es liest keinen Spielspeicher, verändert keine Spieldateien und klickt nichts. Der Baum-Export schreibt auf Knopfdruck eine `.build`-Datei in den dafür vorgesehenen Ordner `BuildPlanner`. Preise kommen von GitHub, dein PC fragt weder GGG noch poe.ninja ab.

## Quellen
- Passivbaum: [grindinggear/poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export)
- Preise: poe.ninja, Gegenprobe über GGGs Währungsbörsen-API
- Deutsche Texte: [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2), MIT-Lizenz (siehe `LICENSE-EE2-Textdaten.txt`)

Nach einem Patch: beide Quell-Repos klonen, `node werkzeug/daten-bauen.js <baum> <ee2>` ausführen.

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
