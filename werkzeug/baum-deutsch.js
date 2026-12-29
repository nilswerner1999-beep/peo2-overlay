// Uebersetzt Baumzeilen, fuer die es keinen Spieltext gibt: bekannter Grundsatz plus Bedingung. Aufruf: node werkzeug/baum-deutsch.js
const fs=require('fs'),P=__dirname+'/../src/daten/baum.json';const b=JSON.parse(fs.readFileSync(P)),T=require('../src/daten/texte.json');
const N=/\d+(?:\.\d+)?/g,vor=z=>z.replace(N,'#'),alle=[...Object.values(b.knoten),...Object.values(b.ersatz||{})];
const G={};for(const [de,[ref]] of Object.entries(T.mods))if((ref.match(/#/g)||[]).length===1&&(de.match(/#/g)||[]).length===1)G[ref.toLowerCase()]??=de;
for(const k of alle)(k.s||[]).forEach((z,i)=>{const d=k.d?.[i];if(d&&d!==z&&!k.eigen){const a=vor(z),c=vor(d);if((a.match(/#/g)||[]).length<=1)G[a.toLowerCase()]=c}});
const eigen=`#% increased Stun Buildup|#% erhöhter Betäubungsaufbau
#% increased Evasion Rating|#% erhöhter Ausweichwert
#% increased Armour|#% erhöhte Rüstung
#% increased Armour and Evasion Rating|#% erhöhte Rüstung und erhöhter Ausweichwert
#% increased Accuracy Rating|#% erhöhte Treffgenauigkeit
#% reduced Accuracy Rating|#% verringerte Treffgenauigkeit
#% increased Attack Damage|#% erhöhter Angriffsschaden
#% increased Damage|#% erhöhter Schaden
#% increased Damage with Hits|#% erhöhter Trefferschaden
#% increased Melee Damage|#% erhöhter Nahkampfschaden
#% increased Melee Damage with Hits|#% erhöhter Trefferschaden im Nahkampf
#% increased Physical Damage|#% erhöhter physischer Schaden
#% increased Fire Damage|#% erhöhter Feuerschaden
#% increased Lightning Damage|#% erhöhter Blitzschaden
#% increased Elemental Damage|#% erhöhter Elementarschaden
#% increased Elemental Damage with Attack Skills|#% erhöhter Elementarschaden mit Angriffsfertigkeiten
#% increased Spell Damage|#% erhöhter Zauberschaden
#% increased Attack Speed|#% erhöhte Angriffsgeschwindigkeit
#% increased Melee Attack Speed|#% erhöhte Angriffsgeschwindigkeit im Nahkampf
#% increased Attack Speed with Swords|#% erhöhte Angriffsgeschwindigkeit mit Schwertern
#% increased Cast Speed|#% erhöhte Zaubergeschwindigkeit
#% increased Skill Speed|#% erhöhte Fertigkeitengeschwindigkeit
#% increased Movement Speed|#% erhöhte Bewegungsgeschwindigkeit
#% increased Area of Effect|#% vergrößerter Wirkungsbereich
#% increased Area of Effect for Attacks|#% vergrößerter Wirkungsbereich von Angriffen
#% increased Critical Damage Bonus|#% erhöhter Bonus für kritische Treffer
+#% to Critical Damage Bonus|+#% zum Bonus für kritische Treffer
#% increased Critical Hit Chance|#% erhöhte kritische Trefferchance
#% increased Stun Threshold|#% erhöhte Betäubungsschwelle
#% increased Deflection Rating|#% erhöhte Ablenkung
#% increased Block chance|#% erhöhte Blockchance
#% increased Chance to Block|#% erhöhte Blockchance
#% increased Life Regeneration Rate|#% erhöhte Lebensregeneration
#% increased Mana Regeneration Rate|#% erhöhte Manaregeneration
#% increased Life Recovery Rate|#% erhöhte Lebenswiederherstellung
Regenerate #% of maximum Life per second|Regeneriert #% des maximalen Lebens pro Sekunde
#% increased amount of Life Leeched|#% mehr abgesaugtes Leben
#% increased Magnitude of Bleeding you inflict|#% stärkere Blutung durch Euch
#% more Magnitude of Bleeding you inflict|#% mehr Stärke Eurer Blutung
#% increased Magnitude of Shock you inflict|#% stärkerer Schock durch Euch
#% increased Magnitude of Ignite|#% stärkere Entzündung
#% increased Magnitude of Ailments you inflict|#% stärkere Beeinträchtigungen durch Euch
#% increased Magnitude of Non-Damaging Ailments you inflict|#% stärkere Beeinträchtigungen ohne Schaden durch Euch
#% increased duration of Ailments|#% verlängerte Dauer von Beeinträchtigungen
#% increased chance to inflict Ailments|#% erhöhte Chance auf Beeinträchtigungen
#% increased Ailment and Stun Threshold|#% erhöhte Beeinträchtigungs- und Betäubungsschwelle
#% increased Mana Cost Efficiency of Attacks|#% bessere Manakosten-Effizienz von Angriffen
#% increased Mana Cost Efficiency|#% bessere Manakosten-Effizienz
#% increased Culling Strike Threshold|#% erhöhte Schwelle für den Gnadenstoß
Gain # Rage on Melee Hit|# Rage bei Nahkampftreffer
+#% to Maximum Fire Resistance|+#% zum maximalen Feuerwiderstand
+#% to Maximum Elemental Resistances|+#% zu allen maximalen Elementarwiderständen
+#% to Fire Resistance|+#% zu Feuerwiderstand
+#% to Cold Resistance|+#% zu Kältewiderstand
+#% to Lightning Resistance|+#% zu Blitzwiderstand
+#% to Chaos Resistance|+#% zu Chaoswiderstand
+#% of Armour also applies to Elemental Damage|+#% der Rüstung wirken auch gegen Elementarschaden
#% of Armour also applies to Elemental Damage|#% der Rüstung wirken auch gegen Elementarschaden
Gain #% of Damage as Extra Fire Damage|Erhaltet #% des Schadens als zusätzlichen Feuerschaden
Gain #% of Damage as Extra Cold Damage|Erhaltet #% des Schadens als zusätzlichen Kälteschaden
Gain #% of Damage as Extra Lightning Damage|Erhaltet #% des Schadens als zusätzlichen Blitzschaden
Damage Penetrates #% of Enemy Elemental Resistances|Schaden durchdringt #% der gegnerischen Elementarwiderstände
+# metres to Melee Strike Range|+# Meter Nahkampfreichweite
Defend with #% of Armour|Verteidigt mit #% der Rüstung
Critical Hits Break #% increased Armour|Kritische Treffer brechen #% mehr Rüstung
Hits Break #% increased Armour|Treffer brechen #% mehr Rüstung
Break #% increased Armour|Brecht #% mehr Rüstung
#% increased Armour Break Duration|#% längerer Rüstungsbruch
Gain # Rage when your Hit Ignites a target|# Rage, wenn Euer Treffer ein Ziel entzündet
Every Rage also grants #% increased Fire Damage|Jeder Punkt Rage gibt zusätzlich #% erhöhten Feuerschaden
Every # Rage also grants #% increased Physical Damage|Je # Rage gibt es zusätzlich #% erhöhten physischen Schaden
#% increased Warcry Duration|#% verlängerte Dauer von Kriegsschreien
#% increased Frenzy Charge Duration|#% verlängerte Dauer von Rasereiladungen
Inherent Rage loss starts # second later|Rage beginnt # Sekunde später zu sinken
Inherent loss of Rage is #% slower|Rage sinkt #% langsamer
Dodge Roll cannot Avoid Damage|Ausweichrolle vermeidet keinen Schaden
Take #% less Damage from Hits while Dodge Rolling|#% weniger erlittener Trefferschaden während der Ausweichrolle
#% increased effect of Intimidate|#% stärkere Einschüchterung
Hits taken while Sprinting only cause #% Heavy Stun buildup|Treffer beim Sprinten bauen nur #% der schweren Betäubung auf
Movement Speed bonus from Sprinting is halved|Der Tempobonus beim Sprinten ist halbiert
Life Flasks applied to you grant Guard for # seconds equal to #% of the Life Recovery they apply|Lebensfläschchen geben # Sekunden lang Schutz in Höhe von #% ihrer Heilung
+# to Stun Threshold per Strength|+# zur Betäubungsschwelle je Stärke
+# to Ailment Threshold per Dexterity|+# zur Beeinträchtigungsschwelle je Geschick
Gain additional Stun Threshold equal to #% of Item Armour on Equipped Armour Items|Zusätzliche Betäubungsschwelle in Höhe von #% der Rüstung Eurer Rüstungsteile
Gain an Endurance Charge when you Heavy Stun a Rare or Unique Enemy|Eine Widerstandsladung, wenn Ihr einen seltenen oder einzigartigen Gegner schwer betäubt
#% increased Jagged Ground Duration|#% verlängerte Dauer von zerklüftetem Boden
#% increased Magnitude of Jagged Ground you create|#% stärkerer zerklüfteter Boden durch Euch
Buffs on you expire #% slower|Stärkungen auf Euch laufen #% langsamer ab
Fully Broken Armour you inflict also increases Fire Damage Taken from Hits|Von Euch vollständig gebrochene Rüstung erhöht auch erlittenen Feuerschaden durch Treffer
Never deal Critical Hits|Ihr erzielt nie kritische Treffer
Base Bleeding Duration is # second|Grunddauer der Blutung beträgt # Sekunde
#% increased Chill and Freeze Duration on Enemies|#% verlängerte Unterkühlung und Gefrierung von Gegnern
#% more amount of Life Leeched|#% mehr abgesaugtes Leben (multiplikativ)
Leech Life #% less quickly|Leben wird #% weniger schnell abgesaugt
Leech Life #% slower|Leben wird #% langsamer abgesaugt
Leech Mana #% faster|Mana wird #% schneller abgesaugt
Cannot Recover Life other than from Leech|Leben lässt sich nur durch Absaugen wiederherstellen
#% chance for Attacks to Maim on Hit|#% Chance, dass Angriffe bei Treffer verstümmeln
Boosted Skills deal #% increased Damage|Verstärkte Fertigkeiten verursachen #% erhöhten Schaden
Boosted Skills have #% increased Area of Effect|Verstärkte Fertigkeiten haben #% vergrößerten Wirkungsbereich
Boosted Skills have a #% chance to Intimidate on hit|Verstärkte Fertigkeiten schüchtern mit #% Chance bei Treffer ein
#% increased effect of Intimidate inflicted by Boosted Skills|#% stärkere Einschüchterung durch verstärkte Fertigkeiten
Gain Onslaught for # seconds on Killing Blow with Boosted Skills|# Sekunden Ansturm bei Todesstoß mit verstärkten Fertigkeiten
Skills gain # Glory when you use a Boosted Skill|Fertigkeiten erhalten # Ruhm, wenn Ihr eine verstärkte Fertigkeit nutzt
#% increased Area of Effect of Ancestrally Boosted Attacks|#% vergrößerter Wirkungsbereich von durch Ahnen verstärkten Angriffen
The next Attack you use within # seconds after Heavy Stunning a Rare or Unique Enemy is Ancestrally Boosted|Der nächste Angriff binnen # Sekunden, nachdem Ihr einen seltenen oder einzigartigen Gegner schwer betäubt habt, wird durch Ahnen verstärkt
Gain Accuracy Rating equal to your Strength|Treffgenauigkeit in Höhe Eurer Stärke
#% increased Rage effect per Buried Blade in your Presence|#% stärkere Wirkung von Rage je vergrabener Klinge in Eurer Präsenz
#% increased Magnitude of Shock you inflict per Buried Blade in your Presence|#% stärkerer Schock je vergrabener Klinge in Eurer Präsenz
#% increased Damage while at least # Buried Blades are in your Presence|#% erhöhter Schaden, solange mindestens # vergrabene Klingen in Eurer Präsenz sind
#% increased Lightning Damage while at least # Buried Blades are in your Presence|#% erhöhter Blitzschaden, solange mindestens # vergrabene Klingen in Eurer Präsenz sind
+# to Buried Blade Limit|+# zur Höchstzahl vergrabener Klingen
Damage with Hits is Lucky against Heavy Stunned Enemies|Trefferschaden ist vom Glück begünstigt gegen schwer betäubte Gegner
Skills which create Fissures deal #% increased Damage|Fertigkeiten mit Erdspalten verursachen #% erhöhten Schaden
Skills which create Fissures have #% increased Duration|Fertigkeiten mit Erdspalten halten #% länger
#% increased Mana Cost of Skills|#% erhöhte Manakosten von Fertigkeiten
Enemies Pinned by you cannot deal Critical Hits|Von Euch festgenagelte Gegner erzielen keine kritischen Treffer
Shocking Hits have a #% chance to also Shock enemies in a # metre radius|Schockende Treffer schocken mit #% Chance auch Gegner im Umkreis von # Metern
Charms gain # charges per Second|Phiolen erhalten # Füllungen pro Sekunde
Empowered Attacks have #% increased Stun Buildup|Ermächtigte Angriffe haben #% erhöhten Betäubungsaufbau
#% increased Stun Threshold during Empowered Attacks|#% erhöhte Betäubungsschwelle während ermächtigter Angriffe
#% increased effect of Fully Broken Armour|#% stärkere Wirkung vollständig gebrochener Rüstung
Enemies are Intimidated for # seconds when you Immobilise them|Gegner werden # Sekunden eingeschüchtert, wenn Ihr sie bewegungsunfähig macht
Enemies are Maimed for # seconds after becoming Unpinned|Gegner sind # Sekunden verstümmelt, nachdem sie nicht mehr festgenagelt sind
Immune to Hinder|Immun gegen Behinderung
Immune to Exposure|Immun gegen Ausgesetztheit
Hits that Heavy Stun Enemies have Culling Strike|Schwer betäubende Treffer haben Gnadenstoß
#% more Stun Buildup with Critical Hits|#% mehr Betäubungsaufbau mit kritischen Treffern
Attack Hits Aggravate any Bleeding on targets which is older than # seconds|Angriffstreffer verschlimmern jede Blutung am Ziel, die älter als # Sekunden ist
Bleeding you inflict is Aggravated|Eure Blutung ist verschlimmert
Skills used while Readied have #% increased Critical Damage Bonus|Fertigkeiten aus der Bereitschaftshaltung haben #% erhöhten Bonus für kritische Treffer
Skills used while Readied have #% increased amount Leeched|Fertigkeiten aus der Bereitschaftshaltung saugen #% mehr ab
Skills used while Readied Gain #% of Damage as Extra Physical Damage|Fertigkeiten aus der Bereitschaftshaltung erhalten #% des Schadens als zusätzlichen physischen Schaden
Skills used while Readied have #% increased Bleeding Magnitude|Fertigkeiten aus der Bereitschaftshaltung verursachen #% stärkere Blutung
#% increased Damage if you have used a skill from Ready Stance Recently|#% erhöhter Schaden, wenn Ihr kürzlich eine Fertigkeit aus der Bereitschaftshaltung genutzt habt
Gain Ailment Threshold equal to the lowest of Evasion and Armour on your Boots|Beeinträchtigungsschwelle in Höhe des niedrigeren Werts aus Ausweichen und Rüstung Eurer Stiefel
Gain Stun Threshold equal to the lowest of Evasion and Armour on your Helmet|Betäubungsschwelle in Höhe des niedrigeren Werts aus Ausweichen und Rüstung Eures Helms
Gain Armour equal to #% of total Strength Requirements of Equipped Boots, Gloves and Helmet|Rüstung in Höhe von #% der Stärke-Anforderungen von Stiefeln, Handschuhen und Helm
#% of Damage Converted to Fire Damage|#% des Schadens wird in Feuerschaden umgewandelt
Deal no Non-Fire Damage|Ihr verursacht nur Feuerschaden
Chance to Evade is Unlucky|Ausweichchance ist vom Pech verfolgt
Chance to Deflect is Lucky|Ablenkchance ist vom Glück begünstigt
Cannot use Charms|Phiolen können nicht genutzt werden
#% more Recovery from Flasks|#% mehr Wiederherstellung durch Fläschchen
Converts all Evasion Rating to Armour|Wandelt den gesamten Ausweichwert in Rüstung um
Triple Attribute requirements of Martial Weapons|Dreifache Attributanforderungen von Kampfwaffen
Inherent Life granted by Strength is halved|Leben durch Stärke ist halbiert
Regenerate #% of maximum Life over # second when Stunned|Regeneriert #% des maximalen Lebens über # Sekunde, wenn Ihr betäubt werdet
You have no Mana|Ihr habt kein Mana
Skill Mana Costs Converted to Life Costs|Manakosten von Fertigkeiten werden zu Lebenskosten
#% of Skill Mana Costs Converted to Life Costs|#% der Manakosten von Fertigkeiten werden zu Lebenskosten
Recover #% of maximum Life when you Heavy Stun a Rare or Unique Enemy|#% des maximalen Lebens, wenn Ihr einen seltenen oder einzigartigen Gegner schwer betäubt
Recover #% of maximum Life when you use a Mana Flask|#% des maximalen Lebens bei Nutzung eines Manafläschchens
#% chance to Recover all Life when you Kill an Enemy|#% Chance auf volles Leben, wenn Ihr einen Gegner tötet
Prevent +#% of Damage from Deflected Critical Hits|Verhindert +#% Schaden aus abgelenkten kritischen Treffern
Enemies you Fully Armour Break cannot Regenerate Life|Gegner mit von Euch vollständig gebrochener Rüstung regenerieren kein Leben
Enemies you Fully Armour Break are Maimed|Gegner mit von Euch vollständig gebrochener Rüstung sind verstümmelt
Gain # Rage when you use a Life Flask|# Rage bei Nutzung eines Lebensfläschchens
Your Hits cannot be Evaded by Heavy Stunned Enemies|Schwer betäubte Gegner können Euren Treffern nicht ausweichen
Cannot be Light Stunned|Ihr könnt nicht leicht betäubt werden
You cannot be Light Stunned|Ihr könnt nicht leicht betäubt werden
#% increased Attack Speed per Enemy within # metres|#% erhöhte Angriffsgeschwindigkeit je Gegner im Umkreis von # Metern
#% increased Melee Damage with Hits on targets within # metres|#% erhöhter Trefferschaden im Nahkampf gegen Ziele im Umkreis von # Metern
#% increased Stun Buildup against enemies within # metres|#% erhöhter Betäubungsaufbau gegen Gegner im Umkreis von # Metern
Attack Damage Penetrates #% of Enemy Elemental Resistances|Angriffsschaden durchdringt #% der gegnerischen Elementarwiderstände
Remove Chill on you when you use a Mana Flask|Manafläschchen entfernen Unterkühlung
Remove Ignite on you when you use a Mana Flask|Manafläschchen entfernen Entzündung
Remove Shock on you when you use a Mana Flask|Manafläschchen entfernen Schock
Remove Corrupted Blood from you when you use a Life Flask|Lebensfläschchen entfernen verdorbenes Blut
#% increased Flask and Charm Charges gained|#% mehr Füllungen für Fläschchen und Phiolen
#% chance to Defend with #% of Armour|#% Chance, mit #% der Rüstung zu verteidigen
#% of Physical Damage from Hits taken as Damage of a Random Element|#% des erlittenen physischen Trefferschadens wird zu einem zufälligen Element
#% increased Block Recovery|#% schnellere Erholung nach dem Blocken
#% increased Damage per # Strength|#% erhöhter Schaden je # Stärke
#% increased Damage per # of your lowest Attribute|#% erhöhter Schaden je # Eures niedrigsten Attributs
#% increased Armour, Evasion and Energy Shield|#% erhöhte Rüstung, Ausweichen und Energieschild
#% increased Area of Effect for Attacks per Enemy you've Ignited in the past # seconds, up to #%|#% größerer Wirkungsbereich von Angriffen je Gegner, den Ihr in den letzten # Sekunden entzündet habt, höchstens #%
Blind you inflict with Hits against Enemies is also applied to You|Blendet Ihr Gegner mit Treffern, seid Ihr selbst geblendet
#% more Maximum Rage|#% mehr maximale Rage
Regenerate # Rage per second per # Rage spent Recently|Regeneriert # Rage pro Sekunde je # kürzlich verbrauchter Rage
No Rage effect|Rage hat keine Wirkung
Sword Skills have #% increased Area of Effect per Enemy killed Recently, up to a maximum of #%|Schwertfertigkeiten: #% größerer Wirkungsbereich je kürzlich getötetem Gegner, höchstens #%
#% increased Attack Speed with Swords per Enemy killed Recently, up to a maximum of #%|#% erhöhte Angriffsgeschwindigkeit mit Schwertern je kürzlich getötetem Gegner, höchstens #%
#% increased Magnitude of Bleeding for each time you have Hit an Enemy Recently, up to #%|#% stärkere Blutung je kürzlichem Treffer, höchstens #%
#% increased Stun Threshold for each time you've been Hit by an Enemy Recently, up to #%|#% erhöhte Betäubungsschwelle je kürzlich erlittenem Treffer, höchstens #%
#% increased Damage for each different Warcry you've used Recently|#% erhöhter Schaden je verschiedenem kürzlich genutzten Kriegsschrei
#% increased Damage for each time you've Warcried Recently|#% erhöhter Schaden je kürzlich genutztem Kriegsschrei
Warcries Empower an additional Attack|Kriegsschreie ermächtigen einen zusätzlichen Angriff
Warcries have a minimum of # Power|Kriegsschreie haben mindestens # Macht
Warcries Debilitate Enemies|Kriegsschreie entkräften Gegner
#% chance for Damage with Hits to be Lucky|#% Chance, dass Trefferschaden vom Glück begünstigt ist
#% chance for Damage of Enemies Hitting you to be Unlucky|#% Chance, dass Schaden von Gegnern gegen Euch vom Pech verfolgt ist
Opening Blows deal #% increased Damage|Eröffnungsschläge verursachen #% erhöhten Schaden
Opening Blows have #% increased Critical Damage Bonus|Eröffnungsschläge haben #% erhöhten Bonus für kritische Treffer
Damaging Ailments Cannot Be inflicted on you while you already have one|Schadenverursachende Beeinträchtigungen wirken nur einzeln auf Euch
Deflected Hits cannot inflict Maim on you|Abgelenkte Treffer verstümmeln Euch nicht
Deflected Hits cannot inflict Bleeding on you|Abgelenkte Treffer lassen Euch nicht bluten
Hits against you have #% more Critical Damage Bonus|Treffer gegen Euch haben #% mehr Bonus für kritische Treffer
Increases and reductions to Magnitude of Bleeding also apply to Blood Ground damage over time|Stärkere oder schwächere Blutung gilt auch für den Schaden von Blutboden
#% more Area of Effect of Ground Surfaces you create|#% mehr Fläche für von Euch erzeugte Bodeneffekte
#% increased Immobilisation buildup against Constructs|#% schneller bewegungsunfähig gemachte Konstrukte
Remove Ignite when you Warcry|Kriegsschreie entfernen Entzündung`.split('\n');
for(const z of eigen){const [a,d]=z.split('|');G[a.toLowerCase()]??=d;if((a.match(/#/g)||[]).length!==(d.match(/#/g)||[]).length)throw Error(z)}
const B=`with Melee Weapons| mit Nahkampfwaffen
with Melee Damage| mit Nahkampfschaden
with One Handed Melee Weapons| mit Einhand-Nahkampfwaffen
with One Handed Weapons| mit Einhandwaffen
with Two Handed Melee Weapons| mit Zweihand-Nahkampfwaffen
with Two Handed Weapons| mit Zweihandwaffen
with Swords| mit Schwertern
with Axes| mit Äxten
with Flails| mit Flegeln
with Critical Hits| mit kritischen Treffern
while Surrounded|, solange Ihr umzingelt seid
while Dual Wielding|, solange Ihr zwei Waffen führt
while holding a Shield|, solange Ihr einen Schild tragt
while moving|, solange Ihr Euch bewegt
while stationary|, solange Ihr stillsteht
while Leeching|, solange Ihr absaugt
while Leeching Life|, solange Ihr Leben absaugt
while Shapeshifted|, solange Ihr verwandelt seid
while Channelling|, solange Ihr kanalisiert
while Ignited|, solange Ihr brennt
while on Full Life|, bei vollem Leben
while not on Low Mana|, solange Ihr nicht wenig Mana habt
while on Low Mana|, bei wenig Mana
while on Low Life|, bei wenig Leben
when on Low Life|, bei wenig Leben
while you have a Totem|, solange Ihr ein Totem habt
while you have an active Charm|, solange eine Phiole wirkt
while you have an Ally in your Presence|, solange ein Verbündeter in Eurer Präsenz ist
while you have no Life Flask uses left|, solange Eure Lebensfläschchen leer sind
while a Buried Blade is in your Presence|, solange eine vergrabene Klinge in Eurer Präsenz ist
while affected by a Herald|, solange ein Herold wirkt
while affected by any Damaging Ailment|, solange eine schadenverursachende Beeinträchtigung auf Euch wirkt
while wielding a Two Handed Melee Weapon|, solange Ihr eine Zweihand-Nahkampfwaffe führt
while wielding a Quarterstaff|, solange Ihr einen Kampfstab führt
while wielding an Axe|, solange Ihr eine Axt führt
while you have Arcane Surge|, solange Ihr arkane Woge habt
if you've Killed Recently|, wenn Ihr kürzlich getötet habt
if you've been Hit Recently|, wenn Ihr kürzlich getroffen wurdet
if you have been Hit Recently|, wenn Ihr kürzlich getroffen wurdet
if you haven't been Hit Recently|, wenn Ihr kürzlich nicht getroffen wurdet
if you've been Stunned Recently|, wenn Ihr kürzlich betäubt wurdet
if you have been Heavy Stunned Recently|, wenn Ihr kürzlich schwer betäubt wurdet
if you have Hit an Enemy Recently|, wenn Ihr kürzlich einen Gegner getroffen habt
if you've Hit an Enemy with a Melee Attack Recently|, wenn Ihr kürzlich im Nahkampf getroffen habt
if you have Stunned an Enemy Recently|, wenn Ihr kürzlich einen Gegner betäubt habt
if you've Stunned an Enemy with a Two Handed Melee Weapon Recently|, wenn Ihr kürzlich mit einer Zweihand-Nahkampfwaffe betäubt habt
if you've Pinned an Enemy Recently|, wenn Ihr kürzlich einen Gegner festgenagelt habt
if you've killed a Bleeding Enemy Recently|, wenn Ihr kürzlich einen blutenden Gegner getötet habt
if you've Shocked an Enemy Recently|, wenn Ihr kürzlich einen Gegner geschockt habt
if you've spent a Frenzy Charge Recently|, wenn Ihr kürzlich eine Rasereiladung verbraucht habt
if you have consumed Bleeding Recently|, wenn Ihr kürzlich Blutung verbraucht habt
if you've successfully Parried Recently|, wenn Ihr kürzlich erfolgreich pariert habt
if you've Blocked Recently|, wenn Ihr kürzlich geblockt habt
if you've Cast a Spell Recently|, wenn Ihr kürzlich gezaubert habt
if you've Attacked Recently|, wenn Ihr kürzlich angegriffen habt
if you've consumed an Endurance Charge in the past # seconds|, wenn Ihr in den letzten # Sekunden eine Widerstandsladung verbraucht habt
if you've consumed a Frenzy Charge in the past # seconds|, wenn Ihr in den letzten # Sekunden eine Rasereiladung verbraucht habt
if you've used a Flask in the past # seconds|, wenn Ihr in den letzten # Sekunden ein Fläschchen genutzt habt
if you've used a Life Flask in the past # seconds|, wenn Ihr in den letzten # Sekunden ein Lebensfläschchen genutzt habt
if you have used a Life Flask in the past # seconds|, wenn Ihr in den letzten # Sekunden ein Lebensfläschchen genutzt habt
if you've used a Skill that Requires Glory in the past # seconds|, wenn Ihr in den letzten # Sekunden eine Ruhm-Fertigkeit genutzt habt
against Critical Hits| gegen kritische Treffer
against Projectile Attacks| gegen Projektilangriffe
against Hits from Enemies that are further than #m away| gegen Treffer von Gegnern, die weiter als # Meter weg sind
against Enemies that are on Low Life| gegen Gegner mit wenig Leben
against Enemies with Fully Broken Armour| gegen Gegner mit vollständig gebrochener Rüstung
against Enemies affected by Elemental Ailments| gegen Gegner mit elementaren Beeinträchtigungen
against Enemies affected by Ailments| gegen Gegner mit Beeinträchtigungen
against enemies with Exposure| gegen ausgesetzte Gegner
against Rare or Unique Enemies| gegen seltene und einzigartige Gegner
against Unique Enemies| gegen einzigartige Gegner
against Immobilised Enemies| gegen bewegungsunfähige Gegner
against Burning Enemies| gegen brennende Gegner
against Ignited Enemies| gegen entzündete Gegner
against Bleeding Enemies| gegen blutende Gegner
against Blinded Enemies| gegen geblendete Gegner
against Shocked Enemies| gegen geschockte Gegner
against Chilled Enemies| gegen unterkühlte Gegner
against Maimed Enemies| gegen verstümmelte Gegner
against Hindered Enemies| gegen behinderte Gegner
against Pinned Enemies| gegen festgenagelte Gegner
against Stunned Enemies| gegen betäubte Gegner
against Heavy Stunned Enemies| gegen schwer betäubte Gegner
against Poisoned Enemies| gegen vergiftete Gegner
against Marked Enemies| gegen markierte Gegner
against Dazed Enemies| gegen benommene Gegner
against Undead enemies| gegen Untote
against Demons| gegen Dämonen
on targets with Ailments| bei Zielen mit Beeinträchtigungen
on Beasts| bei Bestien
per Blinded Enemy in your Presence| je geblendetem Gegner in Eurer Präsenz
per Summoned Totem in your Presence| je beschworenem Totem in Eurer Präsenz
from Flasks used when on Low Life| durch Fläschchen bei wenig Leben`.split('\n').map(z=>{const i=z.indexOf('|');return[z.slice(0,i).toLowerCase(),z.slice(i+1)]}).sort((a,b)=>b[0].length-a[0].length);
function de(t,tiefe=0){const l=t.toLowerCase();if(G[l])return G[l];if(tiefe>2)return null;for(const [e,d] of B)if(l.endsWith(' '+e)){const r=de(t.slice(0,-e.length-1),tiefe+1);if(r)return r+d}return null}
const offen={};let neu=0;for(const k of alle){if(!k.s||!k.d)continue;k.d=k.d.map((d,i)=>{const z=k.s[i];if(d!==z||!/[a-z]{3}/i.test(z))return d;const r=de(vor(z));if(!r){offen[vor(z)]=(offen[vor(z)]||0)+1;return d}neu++;const n=z.match(N)||[];let j=0;return r.replace(/#/g,()=>(n[j++]||'').replace('.',','))})}
// Vorzeichen pruefen: "reduced" darf nie als "erhoeht" dastehen und umgekehrt
let dreh=0;for(const k of alle)if(k.s&&k.d)k.d=k.d.map((d,i)=>{const z=k.s[i]||'';const r=/^\d+(\.\d+)?% reduced/i.test(z),h=/^\d+(\.\d+)?% increased/i.test(z);const t=r&&/^[\d.,]+% (erhöht|vergrößert|verlängert|stärker)/.test(d)?d.replace(/ erhöht/,' verringert').replace(/ vergrößert/,' verkleinert').replace(/ verlängert/,' verkürzt').replace(/ stärker/,' schwächer'):h&&/^[\d.,]+% (verringert|verkürzt)/.test(d)?d.replace(/ verringert/,' erhöht').replace(/ verkürzt/,' verlängert'):d;if(t!==d)dreh++;return t});console.log('Vorzeichen korrigiert',dreh);
fs.writeFileSync(P,JSON.stringify(b));console.log('übersetzt',neu,'offene Vorlagen',Object.keys(offen).length);fs.writeFileSync('/tmp/offen.txt',Object.entries(offen).sort((a,b)=>b[1]-a[1]).map(x=>x.join('  ')).join('\n'))
