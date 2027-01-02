// Was bringt dir jetzt am meisten, und was hast du vergessen? Sammelt Hinweise aus dem, was das Overlay schon weiss.
const {SLOTS,SLOTNAME}=require('./werte');
const TAG=864e5,liste=(l,n=3)=>l.length>n?l.slice(0,n).join(', ')+` und ${l.length-n} weitere`:l.join(', ');
const slots=c=>SLOTS.filter(k=>k!=='nebenhand'||!c.ausruestung?.waffe?.zweihand);
// Rundgang: alle Plaetze mit Stand. neu heisst: sieht im Spiel anders aus als beim letzten Speichern
const rundgang=c=>slots(c).map(k=>({k,n:SLOTNAME[k],da:!!c.ausruestung?.[k],name:c.ausruestung?.[k]?.name||null,neu:!!(c.bilder?.[k]?.neu&&c.ausruestung?.[k]),unklar:!!(c.bilder?.[k]?.k&&!c.bilder[k].neu&&c.ausruestung?.[k]),zeit:c.slotZeit?.[k]||null}));
// o: {c, jetzt, faecher, verkaufen:{summe,n}, runen:[{name,wirkung,hast}], bessere:[{name,slot}], filter, preisAlt, kampagne, f3, f4, protokoll}
function hinweise(o){const {c}=o,h=[],z=(k,art,t,x,ziel,knopf,wichtig=1)=>h.push({k,art,t,z:x,ziel,knopf,w:wichtig});const r=rundgang(c),fehlt=r.filter(x=>!x.da),neu=r.filter(x=>x.neu);
 if(fehlt.length)z('slots','schild',fehlt.length===r.length?'Deine Ausrüstung ist noch nicht gespeichert':`${fehlt.length} ${fehlt.length===1?'Teil ist':'Teile sind'} noch nicht gespeichert`,`Es fehlt: ${liste(fehlt.map(x=>x.n))}. Ohne sie stimmen „Anziehen“ und „Liegen lassen“ nicht.`,'rund','Rundgang starten',9);
 if(neu.length)z('neu','schild',`${liste(neu.map(x=>x.n))}: im Spiel hängt etwas anderes`,`Das neue Teil ist hier noch nicht gespeichert. Inventar öffnen, Maus aufs Teil, ${o.f4}.`,'rund','Zeig mir welche',8);
 for(const b of o.bessere.slice(0,2))z('besser:'+b.name,'haken',`„${b.name}“ ist besser${b.alt?` als „${b.alt}“`:' als dein Teil'}${b.p?`, +${b.p} %`:''}`,`Du hast es geprüft, trägst es laut Overlay aber nicht. Schon angezogen? Dann im Inventar mit ${o.f4} speichern.`,'verlauf','Ansehen',7);
 const auf=c.belegt?.length?Math.max(0,c.stufe-(c.baumStufe??c.stufe)):0;
 if(!c.belegt?.length)z('baum','baum','Dein Passivbaum fehlt noch',`Passivbaum im Spiel öffnen, ganz herauszoomen, ${o.f3}.`,'baum','Zum Baum',7);
 else if(auf)z('punkte','baum',`${auf} Stufe${auf>1?'n':''} aufgestiegen: Hast du ${auf>1?'die Punkte':'den Punkt'} verteilt?`,`Danach Passivbaum öffnen und ${o.f3} drücken, dann weiß das Overlay Bescheid.`,'baum','Nächster Punkt',6);
 if(!c.gelesen||c.geschaetzt)z('werte','person',c.gelesen?'Deine Widerstände sind nur geschätzt':'Deine Widerstände fehlen noch',`Charakterfenster im Spiel öffnen und ${o.f3} drücken.`,'charakter','Werte',5);
 const ru=o.runen.filter(x=>x.hast);if(ru.length)z('runen','gemme',`Du hast ungenutzte Verbesserungen in der Truhe`,`${ru[0].name}: ${ru[0].wirkung}${ru.length>1?`, dazu ${ru.length-1} weitere`:''}. Kostet dich nichts mehr.`,'auf','Einsetzen',6);
 const tr=Math.max(0,...Object.values(o.faecher||{}));if(!tr)z('truhe','truhe','Deine Truhe kenne ich noch nicht',`Truhe öffnen, Währungsfach wählen, ${o.f3}. Danach das Runen- und das Gemmenfach.`,'berater','So geht es',4);
 else if(o.jetzt-tr>2*TAG)z('truhe','truhe',`Deine Truhe wurde vor ${Math.round((o.jetzt-tr)/TAG)} Tagen zuletzt gelesen`,`Truhe öffnen und in den Fächern ${o.f3} drücken.`,'berater','Zur Truhe',2);
 if(o.geldLeer)z('geld','muenze','Ich finde bei dir keine Erhabenen, Chaos oder Göttlichen',`Stimmt das? Sonst Währungsfach öffnen, Maus von den Symbolen nehmen, ${o.f3}. Oder trag die Zahlen von Hand ein.`,'geld','Eintragen',5);
 if(!o.filter)z('filter','trichter','Dein Itemfilter ist nicht eingerichtet','Er zeigt dir am Boden, was sich lohnt. Einmal einschalten, danach pflegt er sich selbst.','filter','Einrichten',5);
 if(o.preisAlt>=6)z('preise','muenze',`Die Preise sind ${o.preisAlt} Stunden alt`,'In den Einstellungen neu laden.','einst','Einstellungen',3);
 if(!o.protokoll)z('protokoll','uhr','Ich finde das Spielprotokoll nicht','Damit erkenne ich deine Stufe und das Gebiet von selbst. Zeig mir einmal die Datei „Client.txt“ im Spielordner unter „logs“.','einst','Datei wählen',2);
 return h.sort((a,b)=>b.w-a.w)}
// Erfahrung: Ab wann kostet der Stufenunterschied etwas? Die genaue Formel ist nur bis Stufe 65 belegt.
// Hoeher als Kartenstufe 15 (Gebiet 79) geht es kaum: 80 braucht einen verderbten Stein, 81 ist sehr selten. Was es nicht gibt, wird auch nicht empfohlen
const OBEN=79;function erfahrung(stufe,gebiet){const frei=3+Math.floor(stufe/16),soll=Math.max(1,stufe-frei),von=Math.min(OBEN,soll),bis=Math.max(von,Math.min(OBEN+1,stufe+frei));const o={von,bis,spitze:soll>OBEN};if(gebiet&&gebiet<=65&&stufe<=65){const d=Math.max(0,Math.abs(stufe-gebiet)-frei);o.prozent=Math.round(((stufe+5)/(stufe+5+d**2.5))**1.3*100)}else if(gebiet)o.voll=gebiet>=von;return o}
module.exports={hinweise,rundgang,erfahrung};
