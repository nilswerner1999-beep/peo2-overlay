// Das Studio: welche Anlaesse es gibt und wie jeder aussieht, klingt und sich bewegt. Gemeinsam fuer Programm und Fenster
(function(raus){
// Kennung: [Name, Farbe, Symbol, Beispiel {titel,unter,gross}, Vorschlag „Fancy“ [Animation, Ton, Groesse, Effekte]]
const EV={
 hit:['Riesentreffer','orange','blitz',['Riesentreffer','39 % vom Boss auf einmal','1,66 Mio.'],['schlag','einschlag','karte',['welle','funken']]],
 boss:['Boss besiegt','rot','schwert',['Boss besiegt','4,6 Sekunden schneller als sonst','8,4 s'],['stempel','amboss','karte',['welle','funken','strahlen']]],
 rekord:['Boss-Rekord','rot','krone',['Neuer Boss-Rekord','Noch nie warst du so schnell','5,2 s'],['letter','fanfare','banner',['welle','strahlen','konfetti','beben']]],
 auftritt:['Boss-Auftritt','rot','schwert',['Boss in Sicht','Deine Bestzeit hier','8,4 s'],['vorhang','trommel','banner',['rand']]],
 halbzeit:['Halbzeit beim Boss','orange','schwert',['Halbzeit','Noch 50 %','12 s'],['gleit','klick','klein',[]]],
 combo:['Combo','gold','blitz',['Combo','Treffer hintereinander','25'],['schlag','serie','klein',['funken']]],
 knapp:['Knapp überlebt','rosa','herz',['Knapp überlebt','Nur noch 4 % Leben','4 %'],['herz','herzschlag','karte',['rand']]],
 tod:['Gestorben','grau','kopf',['Gestorben','Steppe, nach 2:41 Minuten','Tod 2'],['vorhang','gong','klein',[]]],
 comeback:['Comeback','tuerkis','schild',['Comeback','5 Karten ohne Tod seit dem letzten Tod','5'],['hoch','aufstieg','karte',['funken']]],
 stufe:['Aufstieg','gold','stern',['Stufe 85','9 Karten dafür gebraucht','85'],['hoch','aufstieg','banner',['strahlen','funken','konfetti']]],
 gruppe:['Kumpel steigt auf','blau','person',['Mitspieler steigt auf','Stufe 84 erreicht','84'],['gleit','glocke','klein',['konfetti']]],
 fund:['Guter Fund','gruen','muenze',['Guter Fund','Sphäre der Annullierung','153'],['fall','muenzen','karte',['funken']]],
 jackpot:['Jackpot','gold','muenze',['Wertvoller Fund','Göttliche Sphäre','347'],['muenze','jackpot','voll',['muenzen','strahlen','welle','beben']]],
 explosion:['Preis-Explosion','gold','muenze',['Preis verdoppelt','Sphäre der Annullierung in deiner Truhe','+112 %'],['hoch','muenzen','karte',['muenzen']]],
 besser:['Großes Upgrade','gruen','haken',['Großes Upgrade','Deine neue Rüstung','+31 %'],['glut','aufladen','karte',['funken','welle']]],
 craft:['Craft-Volltreffer','lila','hammer',['Craft-Volltreffer','Höchste Stufe getroffen','+4'],['glut','amboss','karte',['glutfunken','welle']]],
 karte:['Karte fertig','blau','karte',['Steppe','34 Sekunden schneller als dein Schnitt','3:14'],['gleit','klick','klein',[]]],
 zeit:['Neue Bestzeit','tuerkis','uhr',['Neue Bestzeit','Steppe, 24 Sekunden schneller','2:38'],['falt','glocke','karte',['funken']]],
 tier:['Höhere Kartenstufe','lila','karte',['Erste Karte der Stufe 15','Steppe','T15'],['falt','aufstieg','karte',['strahlen']]],
 akt:['Akt geschafft','tuerkis','pokal',['Akt 2 geschafft','Weiter geht es mit Akt 3','3:24 h'],['vorhang','fanfare','karte',['strahlen','funken']]],
 serie:['Serie ohne Tod','lila','schild',['Ohne einen Tod','Dein Rekord: 23','25 Karten'],['domino','serie','karte',['glutfunken','rand']]],
 kills:['Meilenstein','rot','schwert',['100.000 Kills','Nächstes Ziel: 250.000',''],['schlag','trommel','banner',['risse','beben','funken']]],
 tag:['Bester Tag','gold','stern',['Bester Tag bisher','Vorher waren es 27 Karten','31'],['hoch','fanfare','karte',['konfetti']]],
 erstes:['Erstes Mal','tuerkis','stern',['Zum ersten Mal','Dein erster Boss','Nr. 1'],['falt','glocke','karte',['funken']]],
 erfolg:['Erfolg freigeschaltet','gold','pokal',['Unsterblich','50 Karten ohne Tod','Gold'],['vorhang','fanfare','karte',['konfetti','strahlen']]],
 ende:['Sitzung vorbei','indigo','uhr',['Starker Abend','31 Karten, 7 Bosse, 612 Erhabene Gewinn','2:18 h'],['falt','chor','voll',['strahlen']]],
 gefahr:['Warnung','rot','warnung',['Vorsicht, das wird eng','3-mal fast gestorben in dieser Karte',''],['gleit','gong','klein',[]]],
 hinweis:['Hinweise','blau','haken',['Steppe','Gebiet Stufe 79, mit Boss. Volle Erfahrung.',''],['gleit','klick','klein',[]]]};
const AN={gleit:'Gleiten',schlag:'Einschlag',stempel:'Stempel',letter:'Buchstaben fliegen',muenze:'Münzdrehung',hoch:'Rakete',fall:'Aufprall',falt:'Auffalten',glut:'Aus der Glut',herz:'Herzschlag',vorhang:'Vorhang',domino:'Domino',riss:'Zerrissen',wirbel:'Wirbelsturm'};
const TO={glocke:'Glocken',klick:'Klick',gong:'Gong',einschlag:'Einschlag',amboss:'Amboss',trommel:'Kriegstrommel',donner:'Donner',aufladen:'Aufladen und Knall',fanfare:'Fanfare',aufstieg:'Aufstieg',chor:'Chor',muenzen:'Münzen',jackpot:'Jackpot-Klang',serie:'Tonleiter',herzschlag:'Herzschlag-Ton',arcade:'8-Bit',stumm:'Kein Ton'};
const GR={klein:'Klein',karte:'Karte',banner:'Banner quer',voll:'Vollbild'};
const EF={welle:'Druckwelle',funken:'Funken',konfetti:'Konfetti',strahlen:'Lichtstrahlen',muenzen:'Münzregen',glutfunken:'Glut von unten',blitze:'Blitze',risse:'Risse im Bild',rand:'Rand glüht',beben:'Beben'};
const ST={ruhig:['Ruhig','Kleine Karten, leise Glocken'],fancy:['Fancy','Zu jedem Anlass passend'],irre:['Eskalation','Alles, immer, laut'],schmiede:['Schmiede','Glut, Amboss, Trommel'],arcade:['Spielhalle','Bunt mit 8-Bit']};
const TH={gold:'Messing',schmiede:'Schmiede',arcade:'Arcade',geister:'Geister',frost:'Frost'};
const IDS=Object.keys(EV),GROSS=new Set(['karte','banner','voll']);
// Nils' Auswahl ist die Vorgabe: ruhig, klein, nur vier Anlaesse gross
function stil(st,id){const [,,,,[a,t,g,e]]=EV[id],i=IDS.indexOf(id);if(st==='fancy')return{a,t,g,e:[...e]};
 if(st==='irre')return{a:['tod','knapp'].includes(id)?a:['wirbel','letter','schlag','riss'][i%4],t,g:id==='hinweis'||id==='halbzeit'?'klein':g==='klein'?'karte':g==='karte'?'banner':'voll',e:id==='tod'?['risse','beben']:['hinweis','halbzeit'].includes(id)?[]:['welle','funken','konfetti','strahlen','beben']};
 if(st==='schmiede')return{a:['glut','stempel','schlag'][i%3],t:['hinweis','karte','halbzeit'].includes(id)?'klick':['amboss','trommel','aufladen','gong'][i%4],g:id==='hinweis'?'klein':g,e:id==='hinweis'?[]:['glutfunken','welle']};
 if(st==='arcade')return{a:['domino','muenze','letter','hoch'][i%4],t:id==='jackpot'?'jackpot':'arcade',g:id==='hinweis'?'klein':g,e:id==='hinweis'?[]:['konfetti']};
 return{a:'gleit',t:id==='tod'||id==='gefahr'?'gong':['karte','hinweis','halbzeit'].includes(id)?'klick':'glocke',g:['stufe','jackpot','ende','akt'].includes(id)?'karte':'klein',e:[]}}
const VOR={stil:'ruhig',laut:38,ev:{},thema:'gold',stumm:false,nacht:true,nachtAb:22,nachtBis:7,tonWann:'gross',kampfKlein:true,blitze:true,gold:true,steigern:true,sparen:true,rahmen:false,element:true,sprueche:true,preis:true,herz:true,herzTon:true,leiste:true,bossUhr:true,xp:true,foto:true,auftritt:true,uhr:'immer',ort:'unten'};
const voll=s=>({...VOR,...(s||{})});
// So kommt ein Anlass: Stil plus eigene Aenderungen
const fuer=(s,id)=>{const v=voll(s);return{...stil(v.stil in ST?v.stil:'ruhig',id in EV?id:'hinweis'),an:true,ton:true,...(v.ev?.[id]||{})}};
const nachts=(s,std)=>{const v=voll(s);if(!v.nacht)return false;const a=+v.nachtAb,b=+v.nachtBis;return a===b?false:a<b?std>=a&&std<b:std>=a||std<b};
// Lautstaerke 0 bis 1. Nachts die Haelfte
const laut=(s,std)=>{const v=voll(s);return v.stumm?0:Math.max(0,Math.min(1,v.laut/100))*(nachts(v,std)?.45:1)};
// Gibt es zu diesem Anlass jetzt Ton? „gross“ heisst: nur wenn eine Karte, ein Banner oder Vollbild kommt
const klingt=(s,c)=>c.ton!==false&&c.t!=='stumm'&&(voll(s).tonWann==='alle'||GROSS.has(c.g));
// Sekunden auf dem Bildschirm: 2 bis 5, je nach Groesse und Textmenge
const dauer=(g,zeichen=0)=>Math.round(Math.min(8000,Math.max({klein:4000,karte:6000,banner:5000,voll:6000}[g]||4500,1800+zeichen*55)));
// Was ist wichtiger, wenn mehreres zusammenkommt?
const RANG=['hinweis','halbzeit','karte','gruppe','combo','hit','zeit','fund','knapp','gefahr','tod','comeback','serie','besser','craft','auftritt','tier','erstes','kills','explosion','tag','erfolg','boss','akt','ende','stufe','jackpot','rekord'];
const rang=h=>RANG.indexOf(h.id)+(GROSS.has(h.c?.g)?30:0);
raus({EV,IDS,AN,TO,GR,EF,ST,TH,VOR,GROSS,voll,stil,fuer,nachts,laut,klingt,dauer,rang})})(x=>{if(typeof module!=='undefined'&&module.exports)module.exports=x;else window.Show=x});
