// Gemeinsam fuer Karte und Panel: Lootart, Element, Symbole und Farbkacheln
const loot=o=>{const s=o.seltenheit||'',k=o.klasse||'';return/Quest/.test(s+k)?'quest':/Einzig/.test(s)?'einzig':/Wegstein|Tafel/.test(k)?'karte':/Selten/.test(s)?'selten':/Magisch/.test(s)?'magisch':/Gemme/.test(s+k)?'gemme':/Währung/.test(s+k)?'waehrung':'normal'};
const elem=t=>/Feuer/.test(t)?'e-feuer':/Kälte/.test(t)?'e-kaelte':/Blitz/.test(t)?'e-blitz':/Chaos/.test(t)?'e-chaos':/^(max\w*\.? )?Leben/i.test(t)?'e-leben':'';
// f = gefuellt, sonst Linie. Alle auf 20 x 20 gezeichnet
const IK={
 flamme:['M10.300 2c.5 3.200 4.900 4.900 4.900 9.500a5.200 5.200 0 0 1-10.400 0c0-2 1-3.400 2.100-4.300.1 1.500.7 2.300 1.500 2.500C8 7 8.500 4.200 10.300 2z','f'],
 flocke:['M10 2.500v15M3.500 6.250l13 7.500M16.500 6.250l-13 7.500M7.900 3.700L10 5.700l2.100-2M7.900 16.300l2.100-2 2.100 2'],
 blitz:['M11.800 1.800L4.300 11.300h4.500L7.900 18.200l7.800-10h-4.600z','f'],
 chaos:['M10.300 10.200c.1-1.500 2.300-1.300 2.300.6 0 2.600-5.100 2.600-5.100-1 0-4.200 7.700-4 7.700 1.400 0 5.600-10.700 5.200-10.700-1.800 0-3.500 2.800-6.100 6.500-6.400'],
 herz:['M10 17.200S2.300 12.700 2.300 7.500A3.900 3.900 0 0 1 10 6a3.900 3.900 0 0 1 7.700 1.500c0 5.200-7.700 9.700-7.700 9.700z','f'],
 tropfen:['M10 2.200s5.700 6.100 5.700 9.900a5.700 5.700 0 0 1-11.400 0C4.300 8.300 10 2.200 10 2.200z','f'],
 schild:['M10 1.900l6.700 2.500v5.200c0 4.100-2.800 7-6.700 8.600-3.900-1.600-6.700-4.500-6.700-8.600V4.400z','f'],
 schwert:['M17 3l-1 3.800-7 7L6.200 11l7-7zM4.800 9.800l5.400 5.400M6.700 13.300L3.200 16.800'],
 tempo:['M4 5l5 5-5 5M10.500 5l5 5-5 5'],
 ziel:['M10 3.200a6.800 6.800 0 1 0 0 13.600 6.800 6.800 0 0 0 0-13.600zM10 1.500v4M10 14.500v4M1.500 10h4M14.500 10h4'],
 stern:['M10 2.200l2.400 4.900 5.400.8-3.900 3.800.9 5.300-4.800-2.500L5.200 17l.9-5.300-3.900-3.800 5.400-.8z','f'],
 muenze:['M10 2.800a7.200 7.200 0 1 0 0 14.400 7.200 7.200 0 0 0 0-14.400zM12.300 7.700c-.7-1.300-4.400-1.300-4.400.6 0 2 4.500 1.200 4.500 3.400 0 1.900-3.900 1.900-4.700.4M10 5.500v1.300M10 13.200v1.300'],
 haken:['M4 10.600l4 4 8-9'],
 ablage:['M10 2.800v8.800M6.300 8.200L10 11.800l3.700-3.600M3.200 12.500v4h13.600v-4'],
 wuerfel:['M5.300 3h9.400A2.300 2.300 0 0 1 17 5.300v9.400a2.300 2.300 0 0 1-2.300 2.300H5.300A2.300 2.300 0 0 1 3 14.700V5.300A2.300 2.300 0 0 1 5.300 3zM7 7h.01M13 7h.01M10 10h.01M7 13h.01M13 13h.01'],
 hammer:['M10.300 7.300L3.500 14.100l2.400 2.400 6.800-6.800M8.600 4.600l6.800 6.800 1.900-1.900-2-2 .2-2.200-2.700-2.700z'],
 teilen:['M10 3v3M10 8.500v3M10 14v3M6.300 6L2.500 10l3.800 4M13.700 6l3.800 4-3.800 4'],
 kreuz:['M5.500 5.500l9 9M14.500 5.500l-9 9'],
 lupe:['M8.800 3.200a5.600 5.600 0 1 0 0 11.200 5.600 5.600 0 0 0 0-11.200zM13 13l4 4'],
 person:['M10 3a3.300 3.300 0 1 0 0 6.600A3.300 3.300 0 0 0 10 3zM3.700 17c.6-3.500 3.200-5 6.300-5s5.700 1.500 6.300 5'],
 karte:['M3 5l4.600-2 4.800 2L17 3v12l-4.600 2-4.800-2L3 17zM7.600 3v12M12.400 5v12'],
 warnung:['M10 3l7.500 13.300h-15zM10 8v3.800M10 14.100h.01'],
 gemme:['M6 3.500h8L17.500 8 10 17 2.500 8zM2.500 8h15'],
 uhr:['M10 2.800a7.200 7.200 0 1 0 0 14.400 7.200 7.200 0 0 0 0-14.400zM10 6v4.200l2.800 1.800'],
 plus:['M10 4v12M4 10h12'],
 baum:['M10 17.500V10M10 10L4.800 6.500M10 10l5.200-3.500M10 10V5M3.500 5.500h.01M16.500 5.500h.01M10 2.800h.01'],
 regler:['M3 6h6.500M14 6h3M3 14h3M10.500 14H17M11.800 3.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400zM8.200 11.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z'],
 truhe:['M3 9V6.500A3 3 0 0 1 6 3.500h8a3 3 0 0 1 3 3V9zM3 9h14v7.500H3zM10 8v4'],
 trichter:['M3 3.800h14L11.700 10.500v6l-3.400-1.700v-4.300z','f']};
const ikon=n=>{const [d,f]=IK[n]||IK.plus;return`<svg class="ik${f?' voll':''}" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`};
const kachel=(n,f)=>`<span class="ka k-${f}">${ikon(n)}</span>`;
// Welches Symbol und welche Farbe gehoert zu einem Wert?
const WERT=[[/Feuer/,'flamme','feuer'],[/Kälte/,'flocke','kaelte'],[/Blitz/,'blitz','blitz'],[/Chaos/,'chaos','chaos'],[/Element/,'flamme','lila'],[/Lebensraub|Leben/,'herz','leben'],[/Mana|Füllung|Wiederherst|Fläsch/,'tropfen','mana'],[/Rüstung|Ausweich|Energieschild|Block|Betäub/,'schild','grau'],[/tempo|geschwindigkeit/i,'tempo','gruen'],[/Kritisch|Krit|Treffgen/,'ziel','orange'],[/Stärke|Geschick|Intelligenz|Attribut/,'person','indigo'],[/Seltenheit/,'stern','gold'],[/Schaden|Stufe (Nahk|Zaub|aller)|Angriff|Zauber/i,'schwert','rot']];
const wertKachel=t=>{const w=WERT.find(([r])=>r.test(t));return w?kachel(w[1],w[2]):kachel('plus','grau')};
// Symbol zur Antwort, damit man sie auch ohne Farbe erkennt
const TAT=[[/^Angelegt/,'person'],[/^Anziehen/,'haken'],[/^Einsetzen/,'gemme'],[/^Aufheben/,'ablage'],[/^Noch nicht/,'uhr'],[/^(Verkaufen|Händler)/,'muenze'],[/^Mitnehmen/,'stern'],[/^Vielleicht verk/,'muenze'],[/^Vielleicht/,'wuerfel'],[/^(Behalten|Craften|Einpflanzen)/,'hammer'],[/^(Zerlegen|Entzaubern)/,'teilen'],[/^(Erst|Preis|Unbekannt)/,'lupe'],[/^Spielen/,'karte'],[/^Vorsicht/,'warnung'],[/^Normale Gemme/,'gemme']];
const tatIkon=t=>ikon((TAT.find(([r])=>r.test(t||''))||[0,'kreuz'])[1]);
