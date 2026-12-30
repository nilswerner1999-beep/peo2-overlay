# PoE2-Overlay

Ruhiges Ingame-Panel für Path of Exile 2 (deutscher Client).

- **F3** Panel: Kurse, Truhen-Berater und Suche, Marktsuche zum Ankreuzen, Charakter, Baum, Einstellungen
- **F4** Item unter der Maus bewerten: für mich, für den Markt und was man sonst damit tut. Auf ein angelegtes Teil im Inventar gedrückt, aktualisiert es deine Ausrüstung
- **Craften**: Schritt-für-Schritt-Plan mit Kosten und Trefferchance
- **Aufwerten**: welches Teil sich zu ersetzen lohnt, mit fertiger Trade-Suche
- **Geprüft**: die letzten 40 Items zum Vergleichen
- **Filter**: erzeugt einen Itemfilter aus aktuellen Preisen und deinem Charakter

**Download:** unter [Releases](../../releases/latest) die Datei `PoE2-Overlay-Setup.exe`. Windows warnt, weil das Programm nicht signiert ist: „Weitere Informationen“, dann „Trotzdem ausführen“. PoE2 muss im randlosen Fenstermodus laufen.

## Was das Tool im Spiel tut
Nur eines: Pro Druck auf F4 sendet es einmal Strg+Alt+C und liest danach einmal die Zwischenablage. Bei F3 und beim Knopf „Vom Spiel ablesen“ macht es ein einzelnes Bild vom Bildschirm und liest daraus Stufe, Attribute und Widerstände, falls das Charakterfenster offen ist. Das Bild bleibt auf dem PC und wird nicht gespeichert. Es liest keinen Spielspeicher, verändert keine Spieldateien und klickt nichts. Der Filter-Knopf schreibt `PoE2-Overlay.filter` in den Spielordner unter Dokumente, der dafür vorgesehen ist. Der Baum-Export schreibt auf Knopfdruck eine `.build`-Datei in den dafür vorgesehenen Ordner `BuildPlanner`. Preise kommen von GitHub, dein PC fragt weder GGG noch poe.ninja ab. Neue Versionen lädt das Overlay aus den Releases dieses Repos und installiert sie erst auf Klick.

## Quellen
- Passivbaum: [grindinggear/poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export)
- Preise: poe.ninja, Gegenprobe über GGGs Währungsbörsen-API
- Deutsche Texte: [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2), MIT-Lizenz (siehe `LICENSE-EE2-Textdaten.txt`)

- Mod-Tabellen: [Path of Building 2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), MIT-Lizenz
- Gefragte Craft-Basen: [NeverSink-Filter](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), MIT-Lizenz
- Fertigkeiten und Kennwerte ihrer Symbole: Path of Building 2, deutsche Namen aus Exiled Exchange 2 (beide MIT-Lizenz), Symbole © Grinding Gear Games
- Gültige Filternamen: [NeverSink](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), MIT-Lizenz

Nach einem Patch: Quell-Repos klonen, dann `node werkzeug/daten-bauen.js <baum> <ee2>` und `node werkzeug/mods-bauen.js <pob> <ee2>`.

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
