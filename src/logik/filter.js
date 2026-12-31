// Baut einen Itemfilter aus aktuellen Preisen und dem Charakter. Zeile fuer Zeile offizielle Filter-Syntax.
// Nur Namen, die ein erprobter 1.0-Filter (NeverSink, MIT) auch nutzt: ein unbekannter Name wuerde den ganzen Filter blockieren.
const EN=new Set(require('../daten/filterbasen.json'));
const RUEST=['Helmets','Body Armours','Gloves','Boots'];const SCHMUCK=['Rings','Amulets','Belts'];
const WAFFE={'Two Hand Sword':'Two Hand Swords','Two Hand Mace':'Two Hand Maces',Warstaff:'Quarterstaves',Bow:'Bows',Crossbow:'Crossbows',Staff:'Staves',Talisman:'Talismans','One Hand Sword':'One Hand Swords','One Hand Mace':'One Hand Maces',Spear:'Spears',TrapTool:'Traps',Dagger:'Daggers',Wand:'Wands',Sceptre:'Sceptres'};
const ALLE=['Helmets','Body Armours','Gloves','Boots','Rings','Amulets','Belts','Two Hand Swords','Two Hand Maces','One Hand Swords','One Hand Maces','Quarterstaves','Bows','Crossbows','Staves','Talismans','Spears','Daggers','Wands','Sceptres','Quivers','Bucklers','Targes','Crest Shields','Tower Shields','Foci'];
// Sonderbasen aus Rissen, dem Genesisbaum und anderen Quellen: selten oder gar nicht normal zu finden. Einteilung nach NeverSink
const SONDER={hoch:['Aberrant Sledge','Abyssal Signet','Ancient Gauntlets','Ancient Leggings','Ancient Mail','Ancient Visor','Anemic Flask','Diamond','Glacial Fortress','Heartwood Shortbow','Loaded Belt','Ornate Ringmail','Pearlescent Amulet','Perching Staff','Primal Markings','Primordial Blade','Reflecting Staff','Runic Fork','Sacrificial Regalia','Scarlet Pendant','Tenebrous Crown','Twisted Wand','Two-Stone Ring','Venerable Defender','Veridical Chain','Warding Quarterstaff','Dusk Amulet','Dusk Ring','Gloam Amulet','Gloam Ring','Penumbra Amulet','Penumbra Ring','Tenebrous Amulet','Tenebrous Ring','Absent Amulet','Grasping Mail','Refined Breach Ring'],mittel:['Biostatic Ring','Corona Amulet','Distorted Amulet','Enriched Bloodstone Amulet','Enriched Crimson Amulet','Forking Belt','Grasping Ring','Invoking Belt','Kinetic Ring','Lament Amulet','Mnemonic Ring','Oneiric Ring','Portent Amulet','Sinew Belt','Stalking Belt','Twisted Amulet','Vitalic Ring']};
const BA=require('./basis');
const q=l=>l.map(x=>`"${x}"`).join(' ');
// Fuenf Signale. Dieselben Farben wie auf der Karte: rot Geld, gold Preis pruefen, gruen fuer dich, blau Craft-Basis, grau nur bei Zeit. Karten sind lila, Fruchtkeime tuerkis.
// Leuchtend: dunkle Flaeche in der Signalfarbe, Rand in voller Farbe. Toene gibt es nur drei: viel Geld, Preis pruefen, fuer dich
const SIG={geld:[224,53,43],pruef:[255,194,46],ich:[79,215,111],bau:[60,140,255],zeit:[139,133,121],karte:[170,95,235],keim:[60,205,215]};
const stil=(s,gr,{hell=.42,deck=225,rand=255,text=[255,255,255,255],ton,strahl,punkt}={})=>['SetFontSize '+gr,'SetTextColor '+text.join(' '),`SetBorderColor ${SIG[s].join(' ')} ${rand}`,`SetBackgroundColor ${SIG[s].map(x=>Math.round(x*hell)).join(' ')} ${deck}`,...(ton?['PlayAlertSound '+ton]:[]),...(strahl?['PlayEffect '+strahl]:[]),...(punkt?['MinimapIcon '+punkt]:[])];
const STIL={
 viel:stil('geld',45,{hell:.8,deck:250,ton:'6 300',strahl:'Red',punkt:'0 Red Star'}),
 geld:stil('geld',42,{strahl:'Red Temp',punkt:'1 Red Circle'}),
 geldK:stil('geld',36,{hell:.25,rand:170}),
 pruef5:stil('pruef',44,{hell:.55,deck:245,ton:'1 280',strahl:'Yellow',punkt:'0 Yellow Diamond'}),
 pruef:stil('pruef',40,{strahl:'Yellow Temp',punkt:'1 Yellow Diamond'}),
 pruefK:stil('pruef',35,{hell:.24,rand:170}),
 ich5:stil('ich',45,{hell:.6,deck:245,ton:'2 260',strahl:'Green',punkt:'0 Green Star'}),
 ich:stil('ich',41,{strahl:'Green Temp',punkt:'1 Green Diamond'}),
 ichK:stil('ich',36,{hell:.25,rand:180}),
 bau:stil('bau',40,{strahl:'Blue Temp',punkt:'1 Blue Square'}),
 bauK:stil('bau',36,{hell:.28,rand:190,punkt:'2 Blue Square'}),
 karte5:stil('karte',45,{hell:.6,deck:245,ton:'2 260',strahl:'Purple',punkt:'0 Purple Hexagon'}),
 karte:stil('karte',40,{strahl:'Purple Temp',punkt:'1 Purple Square'}),
 karteK:stil('karte',34,{hell:.25,rand:150}),
 keim5:stil('keim',44,{hell:.5,deck:245,ton:'2 260',strahl:'Cyan',punkt:'0 Cyan Raindrop'}),
 keim:stil('keim',38,{strahl:'Cyan Temp',punkt:'1 Cyan Raindrop'}),
 keimK:stil('keim',34,{hell:.25,rand:170,punkt:'2 Cyan Raindrop'}),
 zeit:stil('zeit',34,{hell:.3,rand:200}),
 schrott:stil('zeit',27,{hell:0,deck:120,rand:0,text:[165,160,150,190]}),
};
const RA=require('../daten/raenge.json');
// streng: entspannt (nichts verschwindet), lohnend, spitze. Alte Namen bleiben gueltig. schwach: Itemklassen, in denen dein Teil am meisten Luft nach oben hat
const STUFEN={entspannt:'Entspannt',lohnend:'Lohnend',spitze:'Nur Spitze'};const alsStufe=s=>({kampagne:'entspannt',maps:'lohnend'})[s]||(STUFEN[s]?s:'lohnend');
function baue({kurse,uniques,exProDiv,char,streng,stand,gold=true,ex=null,kampagne=false,schwach=[],phiolen=[],gesperrt=[],regeln=null}){const out=[];const R4=regeln||RA;const st=alsStufe(streng);
 const block=(titel,bed,stil,art='Show')=>out.push(`${art} # ${titel}`,...bed.map(b=>'\t'+b),...(art==='Hide'?[]:STIL[stil].map(z=>'\t'+z)),'');
 const viel=exProDiv/4,w=c=>kurse.filter(k=>EN.has(k.n)&&!/^(Uncut|Waystone)/.test(k.n)&&c(k.div*exProDiv,k)).map(k=>k.n).sort(),nachWert=e=>e>=viel?'viel':e>=5?'geld':e>=.5?'geldK':'schrott';
 const preis=(titel,c,stil)=>{const l=[...new Set(w(c))];for(let i=0;i<l.length;i+=60)block(titel,[`BaseType == ${q(l.slice(i,i+60))}`],stil)};
 preis('VIEL GELD: ab einer Viertel Goettlichen',e=>e>=viel,'viel');preis('Geld: ab 5 Erhabene',e=>e>=5&&e<viel,'geld');preis('Geld: ab 0,5 Erhabene',e=>e>=.5&&e<5,'geldK');preis('Kleinkram',e=>e<.5,'zeit');
 for(const k of [...kurse].filter(k=>/^Uncut (Skill|Spirit|Support) Gem \(Level \d+\)$/.test(k.n)).sort((a,b)=>b.div-a.div)){const [,b,l]=k.n.match(/^(Uncut \w+ Gem) \(Level (\d+)\)$/);const e=k.div*exProDiv;block(`${b} Stufe ${l}: ca. ${e<10?e.toFixed(1):Math.round(e)} Erhabene`,[`GemLevel ${l}`,`BaseType "${b}"`],e<.5?'zeit':nachWert(e))}
 block('Schluessel und Omen ohne sicheren Namen in der Preisliste',['Class == "Omen" "Vault Keys" "Pinnacle Keys"'],'geld');
 block('Gold, grosser Haufen',['StackSize >= 400','BaseType == "Gold"'],'geldK');block('Gold',['BaseType == "Gold"'],'zeit');
 // Zugang zu den Pruefungen: Die Stufe des Schluessels bestimmt die Laenge und damit die Aszendenzpunkte. Grenzen wie in NeverSinks 1.0-Filter
 {const s=(t,b,l,stl)=>block(`Pruefung: ${t}`,[...(l?['ItemLevel >= '+l]:[]),`BaseType == ${q(b)}`],stl),BY=['Djinn Barya'],UL=['Inscribed Ultimatum'];
  block('Pruefung des Chaos mit besonderer Belohnung',['Rarity Magic Rare Unique',`BaseType == ${q(UL)}`],'karte5');
  s('Sekhemas mit 4 Ebenen, bis 8 Punkte',BY,75,'karte5');s('Sekhemas mit 3 Ebenen, bis 6 Punkte',BY,60,'karte5');s('Sekhemas mit 2 Ebenen, bis 4 Punkte',BY,45,kampagne?'karte5':'karteK');s('Sekhemas mit einer Ebene',BY,0,kampagne?'karte':'karteK');
  s('Chaos ab Stufe 75, 10 Raeume, bis 6 Punkte',UL,75,'karte5');s('Chaos ab Stufe 65, starke Seelenkerne',UL,65,'karte');s('Chaos, kurz',UL,0,kampagne?'karte5':'karteK');
  s('besondere Barya',['Test of Cunning Barya','Test of Strength Barya','Test of Time Barya','Test of Will Barya'],0,'karte5');
  block('Relikte fuer die Pruefung der Sekhemas',['Rarity Normal Magic',`BaseType == ${q(['Amphora Relic','Coffer Relic','Incense Relic','Seal Relic','Tapestry Relic','Urn Relic','Vase Relic'])}`],'karteK')}
 // Fruchtkeime aus Rissen. Der Reiche waechst zu Waehrung und Katalysatoren und ist selbst gut handelbar
 {const s=(t,b,stl,l)=>block(`Fruchtkeim: ${t}`,[...(l?['ItemLevel >= '+l]:[]),`BaseType == ${q(b)}`],stl),R=['Banded Wombgift','Ornate Wombgift','Signet Wombgift'];s('Reich, wird zu Waehrung',['Lavish Wombgift'],'keim5');s('Offenbarend, wird zu einem Bruchstein',['Revelatory Wombgift'],'keim');s('Ring, Amulett oder Guertel mit Spitzenstufen',R,'keim',82);s('Ring, Amulett oder Guertel',R,'keimK')}
 const ub={};for(const u of uniques)if(EN.has(u.b)&&!u.c&&u.div>=.5&&(u.z||0)>=5)ub[u.b]=1;const ul=Object.keys(ub).sort();if(ul.length)block('Einzigartig, kann viel wert sein',['Rarity Unique',`BaseType == ${q(ul)}`],'viel');
 const maps=!kampagne,scharf=maps&&st!=='entspannt',spitze=st==='spitze',ab65='AreaLevel >= 65';
 if(scharf){const j={};for(const u of uniques)if(EN.has(u.b)&&!u.c)(j[u.b]??=[]).push(u);const l=Object.keys(j).filter(b=>j[b].every(u=>u.div*exProDiv<1&&(u.z||0)>=20)).sort();if(l.length)block('Einzigartig, fast nichts wert',[ab65,'Rarity Unique',`BaseType == ${q(l)}`],'zeit')}
 block('Einzigartig',['Rarity Unique'],'pruef');
 {const RR='Rarity Normal Magic Rare',an=l=>q(l.filter(b=>EN.has(b)));block('Sonderbasis, sehr selten',[RR,`BaseType == ${an(SONDER.hoch)}`],'pruef5');block('Sonderbasis, selten',[RR,`BaseType == ${an(SONDER.mittel)}`],'pruef');
  block('Riss-Ring mit Spitzenstufen',['Rarity Normal Magic','ItemLevel >= 82','BaseType == "Breach Ring"'],'pruef');block('Riss-Ring',['Rarity Normal Magic','BaseType == "Breach Ring"'],'bauK');
  block('Zeitverlorenes Juwel',[RR,'Class == "Jewels"','BaseType "Time-Lost"'],'pruef5');block('Juwel, verdorben mit Sonderwert',[RR,'Class == "Jewels"','Corrupted True','AnyEnchantment True'],'pruef');
  block('Prosperos Muenze',['Class == "Coin"'],'pruef5');block('Angelrute',['Class == "Fishing Rods"'],'viel');
  block('Quest-Gegenstand',['Class == "Instance Local Items" "Quest Items"'],'ich');block('Truhenschluessel in der Pruefung der Sekhemas',['BaseType == "Bronze Key" "Gold Key" "Silver Key"'],'ich')}
 // Schon identifiziert und mit einem Spitzenwert, den Bastler suchen
 for(const [kl,m] of R4.mods)block('Identifiziert mit gesuchtem Spitzenwert',['Mirrored False','Corrupted False','Identified True','Rarity Magic Rare',`Class == ${q(kl)}`,`HasExplicitMod >=1 ${q(m)}`],'pruef5');
 // Craft-Basen, unabhaengig vom eigenen Charakter
 const rein=['Corrupted False','Mirrored False'],top=q(BA.A.filter(x=>EN.has(x))),gross=['Body Armours','Bows','Crossbows','Quarterstaves','Staves','Talismans','Traps','Two Hand Maces','Two Hand Swords'],kleinT=ALLE.filter(c=>!gross.includes(c)&&!SCHMUCK.includes(c)&&c!=='Quivers');
 for(const [t,b] of [['3 Fassungen',['Sockets >= 3',`Class == ${q(gross)}`]],['2 Fassungen',['Sockets >= 2',`Class == ${q(kleinT)}`]],['Qualitaet ueber 20',['Quality >= 21']]]){block(`Aussergewoehnlich, gefragte Basis: ${t}`,[...rein,...b,'Rarity Normal Magic',`BaseType == ${top}`],'bau');block(`Aussergewoehnlich: ${t}`,[...rein,...b,'Rarity Normal Magic',...(b.some(x=>/^Class/.test(x))?[]:[`Class == ${q(ALLE)}`])],'bauK')}
 if(maps)block('Gefragte Basis mit allen Spitzenstufen',[...rein,'ItemLevel >= 82','Rarity Normal',`BaseType == ${top}`],'bauK');if(maps)block('Zauberwaffen: Spitzenstufen ab 80',[...rein,'ItemLevel >= 80','Rarity Normal','Class == "Wands" "Staves"',`BaseType == ${top}`],'bauK');
 if(maps){const c=[...new Set(BA.CHANCE.filter(b=>EN.has(b)).flatMap(b=>BA.chancen(b,uniques,gesperrt)).filter(u=>u.div>=1&&(u.z||0)>=5).map(u=>u.b))].sort();if(c.length)block('Sphaere der Moeglichkeiten: Basis eines teuren Uniques',[...rein,'Rarity Normal',`BaseType == ${q(c)}`],'bauK')}
 const bo=char.vorlage==='Bogen',we=WAFFE[char.ausruestung.waffe?.art||(bo?'Bow':'')]||null;const sum={r:0,a:0,s:0};for(const i of Object.values(char.ausruestung)){sum.r+=i?.kopf?.ruestung||0;sum.a+=i?.kopf?.ausweichen||0;sum.s+=i?.kopf?.schild||0}
 if(bo)sum.a+=1;const def=sum.r>=sum.a&&sum.r>=sum.s*3?'BaseArmour > 0':sum.a>=sum.s*3?'BaseEvasion > 0':'BaseEnergyShield > 0';
 {const BU=require('./build'),b=BU.von(char);if(b){const {jetzt,naechster}=BU.bogen(b,char.stufe);for(const [x,t] of [[jetzt,'jetzt'],[naechster,'als Naechstes']])if(x&&x.en.some(e=>EN.has(e)))block(`FUER MICH: Bogen-Basis fuer deinen Build, ${t}`,[...rein,'Rarity Normal Magic Rare',`ItemLevel >= ${x.ilvl}`,`BaseType == ${q(x.en.filter(e=>EN.has(e)))}`],'ich')}}
 // Was zu dir passt: [Klassen, Zusatzbedingung]
 const MEIN=[...(we?[['deine Waffenart',[we],[]]]:[]),...(we==='Bows'?[['Koecher',['Quivers'],[]]]:[]),['Schmuck',SCHMUCK,[]],['passende Ruestung',RUEST,[def]]];
 const T=n=>'UnidentifiedItemTier >= '+n,an=l=>l.filter(b=>EN.has(b)),A=an([...R4.a,...R4.ja]),B=an([...R4.b,...R4.jb]),ALL='Class == '+q(ALLE);
 if(maps){const S=['Rarity Rare',ab65],M=['Rarity Magic',ab65];
  // Selten. Stufe 5 ist lauter als 3, auch bei deinen eigenen Teilen
  for(const [n,k,d] of MEIN){const kl='Class == '+q(k),luft=k.filter(x=>schwach.includes(x));
   block(`FUER MICH: ${n}, Fundstufe 4 und 5`,[...S,T(4),kl,...d],'ich5');block(`FUER MICH: ${n}, Fundstufe 3`,[...S,T(3),kl,...d],spitze?'ichK':'ich');
   if(!spitze)block(`FUER MICH: ${n}, Fundstufe 2`,[...S,T(2),kl,...d],n==='Schmuck'?'ich':'ichK');
   if(!spitze&&luft.length)block(`FUER MICH: Dein Teil hier ist schwach, deshalb auch ohne Fundstufe`,[...S,'Identified False','Class == '+q(luft),...d],'ichK')}
  block('Selten, Fundstufe 5',[...S,T(5),ALL],'pruef5');block('Selten, Fundstufe 4, gute Basis',[...S,T(4),`BaseType == ${q([...A,...B])}`],'pruef5');block('Selten, Fundstufe 4',[...S,T(4),ALL],spitze?'zeit':'pruef');
  block('Selten, Fundstufe 3, Spitzenbasis',[...S,T(3),`BaseType == ${q(A)}`],'pruef');if(!spitze)block('Selten, Fundstufe 3, gute Basis',[...S,T(3),`BaseType == ${q(B)}`],'pruefK');
  // Magisch: ein einziger Spitzenwert reicht als Craft-Basis
  for(const [n,k,d] of MEIN)block(`FUER MICH: magisch, ${n}, Fundstufe 4 und 5`,[...M,T(4),'Class == '+q(k),...d],'ich');
  block('Magisch, Fundstufe 5, gute Basis',[...M,T(5),`BaseType == ${q([...A,...B])}`],'pruef5');block('Magisch, Fundstufe 5',[...M,T(5),ALL],'pruef');block('Magisch, Fundstufe 4',[...M,T(4),ALL],'pruefK');block('Magisch, Fundstufe 3, gute Basis',[...M,T(3),`BaseType == ${q(spitze?A:[...A,...B])}`],'bauK')}
 const jungR=maps?['Rarity Rare','AreaLevel <= 64']:['Rarity Rare'],jungM=maps?['Rarity Magic','AreaLevel <= 64']:['Rarity Magic'];
 for(const [n,k,d] of MEIN){const kl='Class == '+q(k);block(`FUER MICH: ${n}`,[...jungR,kl,...d],'ich');if(n==='Koecher'||n==='deine Waffenart')block(`FUER MICH: magisch, ${n}`,[...jungM,kl,...(n==='Koecher'?[]:[T(3)]),...d],n==='Koecher'?'ich':'ichK')}
 block('Juwelen',['Class == "Jewels"'],'karte');
 // Flaeschchen und Phiolen: Qualitaet ist gefragt, sonst zaehlen nur die groessten. In Karten verschwinden kleine, sobald der Filter streng ist
 const FL='Class == "Life Flasks" "Mana Flasks" "Charms"';if(phiolen.length)block('FUER MICH: Phiole, die deine Luecke abdeckt',['Class == "Charms"',`BaseType ${q(phiolen)}`,'Rarity Normal Magic'],'ich');block('Flaeschchen oder Phiole mit hoher Qualitaet',[FL,'Quality >= 18'],'pruefK');
 if(maps){block('Ultimative Flaeschchen',[ab65,'Class == "Life Flasks" "Mana Flasks"','BaseType "Ultimate"','Rarity Magic'],spitze?'zeit':'ichK');block('Andere Phiolen',[ab65,'Class == "Charms"','Rarity Magic'],'zeit');
  if(scharf)block('Andere Flaeschchen und Phiolen ausblenden',[ab65,FL,'Rarity Normal Magic'],null,'Hide')}
 block('Flaeschchen und Phiolen',[FL],'zeit');
 // Wegsteine: Karte der Stufe t hat Gebietsstufe 64 + t. Fuenf Stufen darunter braucht man sie nicht mehr
 block('Wegsteine, hoechste Stufen',['Class == "Waystones"','WaystoneTier >= 14'],'karte');
 for(let t=15;t>=6;t--)block(`Wegsteine weit unter deiner Karte (Stufe ${t})`,['Class == "Waystones"',`AreaLevel >= ${64+t}`,`WaystoneTier <= ${t-5}`],spitze?null:'schrott',spitze?'Hide':'Show');
 for(let t=15;t>=3;t--)block(`Wegsteine unter deiner Karte (Stufe ${t})`,['Class == "Waystones"',`AreaLevel >= ${64+t}`,`WaystoneTier <= ${t-2}`],'karteK');
 block('Wegsteine',['Class == "Waystones"'],'karte');block('Tafeln',['BaseType "Tablet"'],'karte');
 // Zerlegen nur markieren, wenn es sich nach derselben Rechnung lohnt wie auf der Karte
 {const V=require('./weiter'),ab=V.abWert(gold),pr=ex||(n=>{const k=kurse.find(k=>k.id===n);return k?k.div*exProDiv:null}),zw=['Wands','Staves','Sceptres'],rk=ALLE.filter(c=>[...RUEST,'Bucklers','Targes','Crest Shields','Tower Shields','Foci'].includes(c)),wk=ALLE.filter(c=>!rk.includes(c)&&!zw.includes(c)&&!SCHMUCK.includes(c)&&c!=='Quivers'),rar='Rarity Normal Magic Rare';
  for(const [n,kl,o] of [['Ruestung',rk,'scrap'],['Waffen',wk,'whetstone'],['Zauberwaffen',zw,'etcher']]){const p=pr(o)||0;if(!p)continue;const min=Math.max(1,Math.ceil(5*ab/p-1e-9));for(const qu of [...new Set([20,15,10,5,min])].filter(x=>x>=min&&x<=20).sort((a,b)=>b-a)){const v=qu/5*p;block(`Zerlegen lohnt: ${n} ab ${qu} % Qualitaet, ca. ${v.toFixed(1)} Erhabene`,[`Quality >= ${qu}`,rar,`Class == ${q(kl)}`],v>=4?'geldK':'zeit')}}
  const f=V.splitter(id=>pr(id)??null,'artificers','artificers-shard');if(f>0){for(const [n,kl,o] of [['Ruestung',rk,'scrap'],['Waffen',wk,'whetstone'],['Zauberwaffen',zw,'etcher']]){const p=pr(o)||0;if(p)for(const k of [2,1])if(k*f<ab){const m=Math.max(1,Math.ceil(5*(ab-k*f)/p-1e-9));if(m<Math.ceil(5*ab/p-1e-9)&&m<=20)block(`Zerlegen lohnt: ${n} mit ${k} Fassung${k>1?'en':''} und ${m} % Qualitaet`,[`Sockets >= ${k}`,`Quality >= ${m}`,rar,`Class == ${q(kl)}`],'zeit')}}const n=Math.max(1,Math.ceil(ab/f-1e-9));if(n<=6)block(`Zerlegen lohnt: ab ${n} Fassungen, ca. ${(n*f).toFixed(2)} Erhabene`,[`Sockets >= ${n}`,rar,`Class == ${q([...rk,...wk,...zw])}`],'zeit')}}
 if(maps)block('Craft-Basis: Schmuck',[...rein,'ItemLevel >= 82','Rarity Normal',`Class == ${q(SCHMUCK)}`],'bauK');
 if(maps){const S=['Rarity Rare',ab65],M=['Rarity Magic',ab65];
  if(!spitze){block('Selten und schon identifiziert',[...S,'Identified True',ALL],'zeit');block('Selten, Fundstufe 3',[...S,T(3),ALL],'zeit');block('Selten, Fundstufe 2, Spitzenbasis',[...S,T(2),`BaseType == ${q(A)}`],'zeit');block('Schmuck ohne Fundstufe',[...S,`Class == ${q(SCHMUCK)}`],'zeit')}
  if(st==='entspannt'){block('Magisch, Fundstufe 2 und 3',[...M,T(2),ALL],'zeit');block('Selten, niedrige Fundstufe',[...S,ALL],'zeit')}
  else if(gold&&!spitze)block('Selten, niedrige Fundstufe: nur fuer Gold',[...S,ALL],'schrott');else block('Selten, niedrige Fundstufe ausblenden',[...S,ALL],null,'Hide');
  if(scharf)block('Normal und magisch ohne Fundstufe ausblenden',[ab65,'Rarity Normal Magic',ALL],null,'Hide')}
 block('Andere seltene Teile: Gold, Splitter oder Verkauf',['Rarity Rare',ALL],'zeit');block('Am Anfang noch alles zeigen',['AreaLevel <= 15','Rarity Normal Magic',ALL],'zeit');block('Nur fuer Gold',['Rarity Normal Magic',ALL],'schrott');
 // Netz fuer Neues: Was keine Preisliste kennt, faellt trotzdem auf
 block('Gemme, zweifach verdorben',['Class == "Skill Gems" "Support Gems"','TwiceCorrupted True'],'pruef');block('Fertige Gemme',['Class == "Skill Gems" "Support Gems"'],'pruefK');
 block('Ohne Kurs, Preis pruefen',['Class == "Incubators" "Stackable Currency" "Augment" "Map Fragments"'],'pruefK');
 out.push('Show # Alles, was hier nicht vorkommt, bleibt immer sichtbar','\tSetFontSize 38','');
 return [`# PoE2-Overlay Itemfilter, ${STUFEN[st]}`,`# Preise vom ${stand}. Neu erzeugen: Panel, Beute, Filter.`,`# Basis-Raenge und gesuchte Werte nach NeverSink's Filter (MIT).`,`# This product isn't affiliated with or endorsed by Grinding Gear Games in any way.`,'',...out].join('\r\n')}
module.exports={SONDER,baue,STIL,SIG,STUFEN,alsStufe,WAFFE};
