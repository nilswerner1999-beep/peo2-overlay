# PoE2-Overlay

Ruhiges Ingame-Panel für Path of Exile 2 (deutscher Client).

- **F3** Leiste am Rand: Heute, Items, Beute, Markt, Charakter. Baum und Tabellen klappen breit auf
- **F4** Item unter der Maus bewerten, ein großes Wort und ein Satz. Auf einem angelegten Teil speichert es deine Ausrüstung
- **F6** Durchklicken: Die Leiste bleibt offen, die Maus geht ins Spiel
- **F7** Kills zählen: tippt einmal „/kills“ in den Chat und liest die Antwort aus dem Spielprotokoll
- **Statistik**: Kills, Zeit, Tode und Karten, auch je Akt der Kampagne, dazu Tempo, Bosskämpfe, Zeit je Stufe, Uhrzeiten und Rekorde
- **Dein Build**: der ganze Guide je Abschnitt mit Passivbaum, Fertigkeiten und allen Unterstützungen
- **Show**: animierte Karten für Boss besiegt, Riesentreffer, knapp überlebt, fertige Karten, Aufstieg, Funde und Meilensteine. Jede Gruppe einzeln abschaltbar
- **Heute**: nächster Schritt, was du vergessen hast, was du verkaufen kannst
- **Truhe**: liest jedes Fach, auch Essenzen, Runen (alle Seiten), Riss, Delirium, Ritual, Expedition, Abgrund. Geht auch auf Full HD
- **Passivbaum größer als der Bildschirm**: im Spiel verschieben und mitlesen lassen, die Bilder werden zusammengesetzt
- **Umbau**: den Build Schritt für Schritt umbauen
- **Filter**: Itemfilter aus aktuellen Preisen und deinem Charakter, drei Strengestufen, fünf Signale, Vorschau
- **Rezepte**: Craften mit aktuellen Kosten und Stopp-Regel
- **Geld erklärt**: Kurse in einfachen Worten, Rechner, Tauschen im Spiel

**Download:** unter [Releases](../../releases/latest) die Datei `PoE2-Overlay-Setup.exe`. Windows warnt, weil das Programm nicht signiert ist: „Weitere Informationen“, dann „Trotzdem ausführen“. PoE2 muss im randlosen Fenstermodus laufen.

**English:** download `PoE2-Overlay-English-Setup.exe` from the same page. It starts in English with the Spectre Infernalist build and gets the same updates. Every version can be switched between German and English in the settings; the language of the game is recognised automatically.

## Was das Tool im Spiel tut
Pro Druck auf F4 sendet es einmal Strg+Alt+C und liest danach einmal die Zwischenablage. Pro Druck auf F7 schreibt es einmal „/kills“ in den Chat. Bei F3 und beim Knopf „Vom Spiel ablesen“ macht es ein einzelnes Bild vom Bildschirm und liest daraus Stufe, Attribute und Widerstände, falls das Charakterfenster offen ist. Das Bild bleibt auf dem PC und wird nicht gespeichert. Von selbst sieht das Overlay nie auf den Bildschirm: Je Tastendruck gibt es höchstens eine Aufnahme oder einen Blick in die Zwischenablage und höchstens eine Aktion im Spiel. So verlangt es die [Third-Party Policy von GGG](https://www.pathofexile.com/developer/docs). Bis Version 4.4 gab es eine Boss-Uhr und Warnungen, die dauernd zusahen. Sie sind deshalb seit 4.5 entfernt. Es liest keinen Spielspeicher, verändert keine Spieldateien und klickt nichts. Der Filter-Knopf schreibt `PoE2-Overlay.filter` in den Spielordner unter Dokumente, der dafür vorgesehen ist. Der Baum-Export schreibt auf Knopfdruck eine `.build`-Datei in den dafür vorgesehenen Ordner `BuildPlanner`. Preise kommen von GitHub, dein PC fragt weder GGG noch poe.ninja ab. Neue Versionen lädt das Overlay aus den Releases dieses Repos und installiert sie erst auf Klick.

Zusätzlich liest es auf Wunsch die Textdatei „Client.txt“, die das Spiel selbst schreibt: nur Stufe, Gebiet, Tode und die Antwort auf „/kills“, der übrige Chat wird übersprungen. Abschalten geht in den Einstellungen. Es klickt nichts für dich und liest keinen Speicher.

## Regeln ohne neue Version ändern
`src/daten/raenge.json`, `rezepte.json`, `kampagne.json` oder die Builds ändern, `src/daten/regelstand.json` auf die aktuelle Zeit setzen, pushen. Der Preis-Lauf legt sie als `regeln.json` in den Zweig `daten`, das Overlay holt sie sich.

## Quellen
- Kampagnen-Belohnungen: [P4wnyhof Companion](https://github.com/P4wnyhof/p4wny-poe2-companion), Route nach ExileXP, beide MIT-Lizenz
- Bilder: [poe2wiki.net](https://www.poe2wiki.net/), CC BY-NC 3.0
- Atlas-Bäume: Spieldaten aus [repoe-fork/poe2](https://github.com/repoe-fork/poe2), Bilder ganz neuer Gegenstände von [poe2db.tw](https://poe2db.tw)
- Passivbaum: [grindinggear/poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export)
- Preise: poe.ninja, Gegenprobe über GGGs Währungsbörsen-API
- Deutsche Texte: [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2), MIT-Lizenz (siehe `LICENSE-EE2-Textdaten.txt`)

- Mod-Tabellen: [Path of Building 2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), MIT-Lizenz
- Gefragte Craft-Basen: [NeverSink-Filter](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), MIT-Lizenz
- Fertigkeiten und Kennwerte ihrer Symbole: Path of Building 2, deutsche Namen aus Exiled Exchange 2 (beide MIT-Lizenz), Symbole © Grinding Gear Games
- Woher ein Unique kommt: [PoE2-Wiki](https://www.poe2wiki.net) über [Woke PoE Trade](https://github.com/guybnd/woke-poe-trade), MIT-Lizenz
- Gültige Filternamen: [NeverSink](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), MIT-Lizenz

Nach einem Patch (englische Namen: `python3 werkzeug/englisch-bauen.py <Klon von repoe-fork/poe2>`, fehlende Übersetzungen zeigt `node werkzeug/texte-sammeln.js <Ordner mit acorn>`): Quell-Repos klonen, dann `node werkzeug/daten-bauen.js <baum> <ee2>` und `node werkzeug/mods-bauen.js <pob> <ee2>`.

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
- Craft-Begleiter: nach dem [Einsteiger-Guide von Livibee](https://www.youtube.com/watch?v=Tjq_v4Ce02k)
- Build-Check: nach [7 Simple Mistakes von P4wnyhof](https://www.youtube.com/watch?v=tEBqqRaJn-Q)
- Schrift der Überschriften: Marcellus von Astigmatic, SIL Open Font License 1.1
