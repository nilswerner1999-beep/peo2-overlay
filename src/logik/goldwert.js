// Was bringt beim Haendler viel Gold? Genaue Haendlerpreise stehen nirgends, mehrere 1.0-Guides nennen aber dieselbe Reihenfolge:
// Koerperruestungen zuerst, dann Boegen, Armbrueste und Zauberstaebe. Seltenheit und Itemstufe heben den Preis.
const KLASSEN=['Body Armours','Bows','Crossbows','Wands'];
const gut=it=>!!it&&/Selten/.test(it.seltenheit||'')&&(it.ilvl||0)>=60&&!it.verderbt&&(it.slot==='koerper'||['Bow','Crossbow','Wand'].includes(it.art));
const TIPPS=[
 ['muenze','Seltene Körperrüstungen, Bögen, Armbrüste und Zauberstäbe verkaufen','Sie bringen beim Händler am meisten. Der Filter zeigt sie dir mit „GOLD“-Farbe, auch wenn sie sonst Schrott sind. Nicht entzaubern, sonst gibt es nur eine Scherbe.'],
 ['lupe','Vorher identifizieren','Ein identifiziertes Teil bringt mehr als ein unbekanntes, in einem Test doppelt so viel. Die Rollen sind fast umsonst.'],
 ['gemme','Übrige fertige Gemmen verkaufen','Fertigkeits- und Willegemmen nimmt der Händler je nach Stufe und Qualität. Ungeschnittene nicht, die bringen im Währungsmarkt mehr.'],
 ['karte','Tafeln mit mehr Gold einsetzen','Der Wert heißt „mehr Gold in der Karte“ und liegt bei etwa 25 bis 40 %. Am besten in Karten mit vielen Gegnern.'],
 ['ziel','Burgen erobern','In den Schatzkammern liegt Gold, dazu Material zum Umschmieden.'],
 ['stern','Karte „Schiffbruch“ spielen, wenn sie auftaucht','Dort liegt laut Guides fünf- bis zehnmal so viel Gold wie sonst. Tafeln gehen dort nicht.'],
];
const SPAREN=[
 ['warnung','Kein Gold für Glücksspiel beim Händler','Das ist der größte unnötige Posten.'],
 ['warnung','Kleine Tauschgeschäfte sammeln','Jeder Tausch im Währungsmarkt und jeder Sofortkauf kostet Gold. Lieber einmal viel als zehnmal wenig.'],
 ['warnung','Truppen und Kommandanten erst mit Reserve','Lass genug Gold für Käufe und fürs Umskillen übrig.'],
];
module.exports={KLASSEN,gut,TIPPS,SPAREN};
