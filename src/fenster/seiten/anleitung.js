// Anleitungen zum Craften: Schritt fuer Schritt mit Bild, eigenem Vorrat, Kosten und der Stelle, an der man aufhoeren sollte
// [Kennung, Titel, Satz, Platzbild, Farbe, Schritte [Material, Titel, Erklaerung], Aufhoeren, Fehler]
const ANL=[
['leiter','Aus einem weißen Teil ein gutes machen','Der Grundweg für jede Rüstung, jeden Schmuck und jede Waffe. Damit fängst du an.','koerper','gold',[
 [null,'Die richtige weiße Basis nehmen','Du musst sie tragen können, und die Itemstufe soll mindestens 65 sein. Für die höchsten Werte 75 oder mehr. F4 sagt dir beides.'],
 ['transmute','Umwandlungssphäre','Weiß wird magisch und bekommt einen Wert. Hilft er dir nicht, ist das noch kein Problem.'],
 ['aug','Aufwertungssphäre','Gibt den zweiten Wert. Hilft dir keiner von beiden: weglegen, nächste weiße Basis. Das kostet fast nichts.'],
 ['greater-essence-of-the-body','Essenz, sonst Hoheitliche Sphäre','Macht das Teil selten. Eine Essenz gibt sicher den Wert, der draufsteht. Die Hoheitliche Sphäre gibt einen zufälligen.'],
 ['exalted','Erhabene Sphäre','Jede gibt einen weiteren Wert. Nur weitermachen, wenn schon zwei gute Werte drauf sind. Bei fünf Werten stoppen.'],
 ['preserved-rib','Entweihen','Den letzten Platz mit einem Abgrundknochen füllen. Am Brunnen der Seelen wählst du einen von drei Werten.'],
 ['scrap','Qualität, Fassungen, Runen','Zum Schluss auf 20 % Qualität bringen und Runen für das einsetzen, was dir fehlt.']],
 'Sind nach drei Werten weniger als zwei gut, hör auf. Jede weitere Sphäre wäre Glücksspiel.','Erhabene Sphären auf ein Teil mit schlechten ersten Werten werfen. Das ist der teuerste Fehler überhaupt.'],
['karte','Karten ausbauen und mehr Beute holen','Was du in einen Wegstein steckst, bekommst du als Beute zurück. Aber nur bis zu einem Punkt.','karte','lila',[
 [null,'Stufe 1 bis 5: nichts hineinstecken','Einfach weiß spielen. Drei gleiche Steine ergeben an der Schmiedemeister-Werkbank einen der nächsten Stufe.'],
 ['alch','Ab Stufe 6: Sphäre der Alchemie','Ein Klick, vier Werte, zwei Tafelplätze. Das beste Verhältnis aus Preis und Beute.'],
 [null,'F4 auf den Stein','Das Overlay zeigt, welche Werte deinem Charakter weh tun und welche dir egal sein können.'],
 ['chaos','Gefährlichen Wert tauschen','Nur, wenn ein Wert wirklich nicht zu dir passt. Die Chaossphäre tauscht einen zufälligen aus.'],
 ['exalted','Ab Stufe 14: Erhabene Sphäre','Bis fünf Werte. Mit sechs gibt es keine Wiederbelebung mehr, dafür einen dritten Tafelplatz.'],
 [null,'Tafeln einsetzen','Magischer Stein ein Platz, seltener zwei, mit sechs Werten drei. Tafeln bringen am meisten zusätzliche Beute.'],
 ['vaal','Stufe 15 verderben','Nur so entsteht Stufe 16. Erst, wenn du Stufe 15 ohne Tode schaffst.']],
 'Stirbst du öfter als einmal in zehn Karten, geh eine Stufe runter oder nimm weniger Werte.','Sechs Werte auf einen Stein machen und dann am ersten Boss sterben. Ein Tod, und alles ist weg.'],
['essenz','Mit Essenzen gezielt craften','Weniger Glück, mehr Plan: Ein Wert steht vorher fest.','ring1','tuerkis',[
 [null,'Magisches Teil mit einem guten Wert','Selbst machen oder für eine Erhabene Sphäre kaufen. Zum Beispiel Stiefel mit 30 % Lauftempo.'],
 ['aug','Zweiten Wert holen','Nur wenn erst einer drauf ist.'],
 ['greater-essence-of-insulation','Größere Essenz benutzen','Sie macht das Teil selten und gibt ihren Wert sicher. Nimm die, die dir fehlt: Leben oder einen Widerstand.'],
 ['exalted','Ein bis zwei Erhabene Sphären','Jetzt hast du schon zwei sichere gute Werte, da lohnt sich das Risiko.'],
 ['preserved-collarbone','Entweihen','Letzter Platz, du wählst aus drei Werten.']],
 'Steht der Wert der Essenz schon auf dem Teil, geht sie nicht. Dann eine andere nehmen.','Größere Essenzen auf seltene Teile halten. Sie gehen nur auf magische.'],
['retten','Ein fast gutes Teil retten','Zwei, drei gute Werte, aber auch Müll dabei? So versuchst du es ein letztes Mal.','handschuhe','orange',[
 ['incurable-hide','Umschmieden','Tauscht genau den schlechten Wert, den du markierst. Geht bei Varric, einmal je Teil.'],
 ['exalted','Freie Plätze füllen','Erst danach. Jeder freie Platz ist eine neue Chance.'],
 ['chaos','Chaossphäre','Tauscht einen zufälligen Wert. Kann auch einen guten treffen, also nur, wenn mehr schlechte als gute drauf sind.'],
 ['annul','Sphäre der Annullierung','Entfernt einen zufälligen Wert. Teuer, nur bei Teilen, die wirklich viel wert sind.']],
 'Kostet das Retten mehr als ein fertiges Teil im Markt, kauf es. Das Overlay sagt dir, wann es so weit ist.','Immer weiter investieren, weil schon so viel drinsteckt.'],
['fertig','Ein Teil fertig machen','Die Reihenfolge am Ende. Falsch herum kostet sie dich Werte.','waffe','gruen',[
 ['whetstone','Qualität auf 20 %','Schleifsteine für Waffen, Plattnerstücke für Rüstung, Katalysatoren für Schmuck.'],
 ['artificers','Fassungen öffnen','Mit der Handwerkersphäre. Rüstung und Einhandwaffen haben meist Platz für ein bis zwei, Körperrüstung und Zweihandwaffen für zwei.'],
 [null,'Runen einsetzen','Widerstände, die dir fehlen, sonst Leben oder Schaden. F4 auf das Teil schlägt dir passende vor.'],
 ['vaal','Verderben, nur wenn du es ersetzen könntest','Danach geht nichts mehr, und es kann schiefgehen. Nie dein einziges gutes Teil.']],
 'Ohne Ersatz im Gepäck: vor der Vaalsphäre aufhören.','Erst verderben und dann merken, dass Runen und Qualität fehlen.']];
let anlAuf=null;
Object.assign(SEITEN,{
async anleitung(){const ids=[...new Set(ANL.flatMap(a=>a[5].map(s=>s[0]).filter(Boolean)))],m=await R('matInfo',ids),lt=await R('leiterJetzt'),pr=x=>!x||x.ex===null?'':x.ex<1?'unter 1 Erhabene':`ca. ${Math.round(x.ex)} Erhabene`;
 const schritt=([id,t,z],i)=>{const x=id&&m[id];return`<li style="--z:${i}">${id?dingKachel(id):kachel('lupe','grau')}<em>${i+1}</em><div><b>${esc(t)}</b>${x?`<span class="${x.hast?'gruen':'leise'}">${x.hast?`${x.hast} hast du`:pr(x)}</span>`:''}<p>${esc(z)}</p></div></li>`};
 const karte=([k,t,z,pl,f,s,stop,fehler])=>`<details class="anlg f-${f}" data-anl="${k}" ${(anlAuf??'leiter')===k?'open':''}><summary>${k==='karte'?kachel('karte',f):teilKachel({seltenheit:'Selten',name:'',basis:''},pl)}<div><b>${esc(t)}</b><span>${esc(z)}</span></div></summary><div><ol class="anls">${s.map(schritt).join('')}</ol><div class="anlr"><p class="gut">${ikon('haken')}<span><b>Aufhören:</b> ${esc(stop)}</span></p><p class="mies">${ikon('kreuz')}<span><b>Häufigster Fehler:</b> ${esc(fehler)}</span></p></div>${k==='leiter'||k==='essenz'?`<button class="haupt" data-zu="craft">Mit meinem Teil mitlaufen</button>`:k==='karte'?'':k==='retten'?'<button data-zu="umschmied">Umschmieden ansehen</button>':''}</div></details>`;
 H.innerHTML=`${lt?.schritte?`<section class="dran"><small>Läuft gerade</small><b>${esc(lt.name)}</b><p>${lt.jetzt?`Als Nächstes: ${esc(lt.jetzt.t)}`:esc(lt.stop?.t||'')}</p><button class="haupt" data-zu="craft">Weitermachen</button></section>`:''}<p class="leise" style="margin:0 0 13px">Klapp auf, was du machen willst. Hinter jedem Material steht, ob du es hast.</p>${ANL.map(karte).join('')}<h2>Für ein bestimmtes Teil</h2>${nav([['rezepte','hammer','lila','Rezepte','Ring, Stiefel, Schwert, Rüstung und Juwel mit genauen Kosten'],['wissen','karte','blau','Alle Tabellen','Sphären, Omen, Knochen, Katalysatoren']])}`;
 H.querySelectorAll('.anlg').forEach(d=>d.ontoggle=()=>{if(d.open){anlAuf=d.dataset.anl;H.querySelectorAll('.anlg').forEach(x=>{if(x!==d)x.open=false})}});
 H.onclick=e=>{const z=e.target.closest('[data-zu]')?.dataset.zu;if(z)tab(z)}}
});
