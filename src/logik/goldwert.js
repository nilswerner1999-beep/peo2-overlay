// Was zahlt der Haendler in Gold? Jeder Gegenstand hat einen inneren Wert: Basis plus jeder erkannte Modifikator. Ausgezahlt werden 11 % davon.
// Belege: Goetzenbilder aus Akt 3 (Wert 54.546 und 36.364) bringen 6.000 und 4.000. Werte von poe2ref.com, 462 Einzigartige genau.
// Fuer Modifikatoren gibt es Stichproben je Stufe. Daraus ist die Kurve unten, abgeglichen mit gemessenen Verkaeufen und Handelsgebuehren. Seltene Teile sind deshalb eine Schaetzung
const D=require('../daten/gold.json'),T=require('../daten/texte.json');const ANTEIL=.11,MIND=9091;
// Aufschlag je Seltenheit, gemessen am Haendler: seltener Dolch 856, Speer 667, Helm 972, magischer Dolch 153, weisser Schuppenpanzer mit 15 % Qualitaet 190 (1.507 x 11 % x 1,15)
const FAKTOR={Normal:1,Magisch:1.1,Selten:2.93};
const UNI={Brynabas:19908,Byrnabas:19908,'Splinter of Loratta':9091,'Splinter of Lorrata':9091};for(const [g,l] of Object.entries(D.unikat))for(const n of l)UNI[n]=+g;
// Modifikator nach Stufe
const KURVE=[[1,60],[8,200],[16,310],[20,380],[24,420],[33,520],[46,600],[54,1000],[60,1400],[65,1700],[75,3200],[80,4200],[82,4900]];
const linie=(k,x)=>{if(x<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(x<=k[i][0]){const [a,b]=k[i-1],[c,d]=k[i];return b+(d-b)*(x-a)/(c-a)}return k.at(-1)[1]};
const mod=(l,ref='')=>linie(KURVE,l)*(l>=50&&/to level of all|increased (?:physical|spell|attack speed|armour|evasion|energy shield)|increased spirit/i.test(ref)?1.3:1);
const GROSS=/^(Two Hand|Warstaff|Crossbow|Staff)/;
// Basiswert nach Stufe, aus der Liste abgelesen. Ringe haben immer 1.000
const BASIS={koerper:[[1,60],[8,120],[20,450],[33,1102],[37,1507],[45,1969],[59,2985],[65,3509],[70,4100],[80,4900]],gross:[[1,60],[8,110],[20,430],[33,1058],[45,1891],[58,2950],[67,3561],[79,4798]],waffe:[[1,60],[8,100],[20,380],[33,770],[39,970],[48,1429],[59,1970],[77,3144],[79,3299]],klein:[[1,60],[8,110],[20,400],[40,980],[45,1100],[54,1500],[62,1950],[65,2400],[75,4000],[80,4600]]};
function basis(it){const l=Math.min(it.erfordert?.stufe||it.ilvl||1,80),q=1+(it.qualitaet||0)/100;if(['ring','amulett','guertel'].includes(it.slot))return 1000;return q*linie(it.slot==='koerper'?BASIS.koerper:it.slot==='waffe'?GROSS.test(it.art||'')?BASIS.gross:BASIS.waffe:BASIS.klein,l)}
const rund=x=>x>=1000?Math.round(x/100)*100:x>=100?Math.round(x/10)*10:Math.round(x);
// g: Gold, art: genau | mindestens | etwa
function unikat(en){return UNI[en]?{g:rund(UNI[en]*ANTEIL),art:'genau'}:{g:rund(MIND*ANTEIL),art:'mindestens'}}
function wert(it){if(!it?.slot&&!/Einzig/.test(it?.seltenheit||''))return null;if(it.angelegt)return null;if(/Einzig/.test(it.seltenheit)){if(it.unidentifiziert||it.name===it.basis)return{g:rund(MIND*ANTEIL),art:'mindestens'};return unikat(require('./einzig').en(it))}
 let w=basis(it);if(!it.unidentifiziert){const S=require('./stufen');for(const m of it.mods||[])if(['P','S'].includes(m.art)){const e=S.eine(it,m);w+=mod(e?.stufe??Math.min(60,(it.ilvl||1)*.6),m.ref||'')}}const f=FAKTOR[Object.keys(FAKTOR).find(k=>(it.seltenheit||'').includes(k))]||1;return{g:rund(w*ANTEIL*f),art:'etwa'}}
const text=w=>!w?'Gold':`${w.art==='mindestens'?'mindestens':'ca.'} ${w.g.toLocaleString('de-DE')} Gold`;
// Ab hier lohnt es sich, ein Teil nur fuer den Haendler mitzunehmen
const AB=700,gut=(it,w=wert(it))=>!!w&&w.g>=AB&&/Selten|Einzig/.test(it.seltenheit||'');
// Fuer den Filter: Auf dem Boden ist ein Teil nicht erkannt. Kleine Teile bringen fast so viel wie grosse, brauchen aber nur ein oder zwei Felder
const KLEIN=['Rings','Amulets','Belts'],KLASSEN=['Body Armours','Helmets','Gloves','Boots','Crossbows','Quarterstaves','Two Hand Swords','Two Hand Maces','Bows','Wands'];
// Liste fuer die Gold-Seite
const LISTE=[
 ['Einzigartige ab Stufe 65, am Markt wertlos','2.500 bis 5.000','unikat'],
 ['Andere wertlose Einzigartige','1.000 bis 2.500','unikat'],
 ['Seltene Ringe, Amulette und Gürtel aus Karten','etwa 1.000 bis 3.000, ein bis zwei Felder','ring'],
 ['Seltene Körperrüstungen und Zweihandwaffen aus Karten','etwa 1.500 bis 4.000, sechs bis acht Felder','koerper'],
 ['Seltene Helme, Handschuhe und Stiefel aus Karten','etwa 1.200 bis 3.000, vier Felder','helm'],
 ['Seltene Teile aus der Kampagne','etwa 300 bis 1.500','waffe'],
 ['Magische Teile','meist unter 1.500','stiefel'],
 ['Weiße Teile','unter 600, meist liegen lassen','waffe'],
];
const TIPPS=[
 ['muenze','Wertlose Einzigartige nie entzaubern','Der Händler zahlt für jedes mindestens etwa 1.000 Gold, für hohe bis zu 5.000. Beim Entzaubern gibt es nur eine Scherbe. Vorher mit F4 prüfen, ob es am Markt etwas bringt.'],
 ['stern','Seltene Ringe, Amulette und Gürtel immer mitnehmen','Sie bringen fast so viel wie eine Körperrüstung, brauchen aber nur ein oder zwei Felder. So passt viel mehr Gold in eine Tasche.'],
 ['lupe','Vor dem Verkauf identifizieren','Unerkannt zahlt der Händler nur die Basis. Der größte Teil steckt in den Werten, ein einziger hoher bringt bei seltenen Teilen allein über 1.000 Gold.'],
 ['haken','Den genauen Preis zeigt das Spiel','Händler öffnen, Maus aufs Teil: Die Zahl neben den Münzen ganz unten stimmt immer. Die Zahl vom Overlay ist bei seltenen Teilen nur geschätzt und hilft dir vorher beim Aufheben.'],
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
module.exports={KLASSEN,KLEIN,LISTE,gut,wert,unikat,text,mod,AB,ANTEIL,TIPPS,SPAREN};
