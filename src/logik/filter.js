// Baut einen Itemfilter aus aktuellen Preisen und dem Charakter. Zeile fuer Zeile offizielle Filter-Syntax.
// Nur Namen, die ein erprobter 1.0-Filter (NeverSink, MIT) auch nutzt: ein unbekannter Name wuerde den ganzen Filter blockieren.
const EN=new Set(require('../daten/filterbasen.json'));
const RUEST=['Helmets','Body Armours','Gloves','Boots'];const SCHMUCK=['Rings','Amulets','Belts'];
const WAFFE={'Two Hand Sword':'Two Hand Swords','Two Hand Mace':'Two Hand Maces',Warstaff:'Quarterstaves',Bow:'Bows',Crossbow:'Crossbows',Staff:'Staves',Talisman:'Talismans','One Hand Sword':'One Hand Swords','One Hand Mace':'One Hand Maces',Spear:'Spears',TrapTool:'Traps',Dagger:'Daggers',Wand:'Wands',Sceptre:'Sceptres'};
const ALLE=['Helmets','Body Armours','Gloves','Boots','Rings','Amulets','Belts','Two Hand Swords','Two Hand Maces','One Hand Swords','One Hand Maces','Quarterstaves','Bows','Crossbows','Staves','Talismans','Traps','Spears','Daggers','Wands','Sceptres','Quivers','Bucklers','Targes','Crest Shields','Tower Shields','Foci'];
// Sonderbasen aus Rissen, dem Genesisbaum und anderen Quellen: selten oder gar nicht normal zu finden. Einteilung nach NeverSink
const SONDER={hoch:['Aberrant Sledge','Abyssal Signet','Ancient Gauntlets','Ancient Leggings','Ancient Mail','Ancient Visor','Anemic Flask','Diamond','Glacial Fortress','Heartwood Shortbow','Loaded Belt','Ornate Ringmail','Pearlescent Amulet','Perching Staff','Primal Markings','Primordial Blade','Reflecting Staff','Runic Fork','Sacrificial Regalia','Scarlet Pendant','Tenebrous Crown','Twisted Wand','Two-Stone Ring','Venerable Defender','Veridical Chain','Warding Quarterstaff','Dusk Amulet','Dusk Ring','Gloam Amulet','Gloam Ring','Penumbra Amulet','Penumbra Ring','Tenebrous Amulet','Tenebrous Ring','Absent Amulet','Grasping Mail','Refined Breach Ring'],mittel:['Biostatic Ring','Corona Amulet','Distorted Amulet','Enriched Bloodstone Amulet','Enriched Crimson Amulet','Forking Belt','Grasping Ring','Invoking Belt','Kinetic Ring','Lament Amulet','Mnemonic Ring','Oneiric Ring','Portent Amulet','Sinew Belt','Stalking Belt','Twisted Amulet','Vitalic Ring']};
const BA=require('./basis'),GO=require('./goldwert');
const q=l=>l.map(x=>`"${x}"`).join(' ');
// Jede Art Beute hat ihre eigene Farbe, der Wert bestimmt, wie voll sie leuchtet. Alle elf Strahlfarben des Spiels sind genau einmal vergeben.
// rot Waehrung, pink Zutaten, orange Runen, weiss Gemmen, kupfer Einzigartig, gold Preis pruefen, gruen fuer dich, blau Craft-Basis, lila Karten, tuerkis Risse, grau nur bei Zeit
const SIG={geld:[235,45,35],zutat:[255,80,180],rune:[255,140,25],gemme:[225,235,255],unikat:[205,105,45],pruef:[255,200,40],ich:[70,230,105],bau:[55,140,255],karte:[175,85,250],keim:[40,215,225],zeit:[139,133,121]};
const FARBE={geld:['Red','Circle'],zutat:['Pink','Pentagon'],rune:['Orange','Kite'],gemme:['White','Cross'],unikat:['Brown','Star'],pruef:['Yellow','Diamond'],ich:['Green','Star'],bau:['Blue','Square'],karte:['Purple','Hexagon'],keim:['Cyan','Raindrop']};
// Auf hellem Grund schwarze Schrift, sonst weisse
const stil=(s,gr,{hell=.42,deck=235,rand=255,text,grund,ton,strahl,punkt}={})=>{const g=grund||SIG[s].map(x=>Math.round(x*hell)),d=text||(g[0]*.3+g[1]*.59+g[2]*.11>140?[0,0,0,255]:[255,255,255,255]);return['SetFontSize '+gr,'SetTextColor '+d.join(' '),`SetBorderColor ${SIG[s].join(' ')} ${rand}`,`SetBackgroundColor ${g.join(' ')} ${deck}`,...(ton?['PlayAlertSound '+ton]:[]),...(strahl?['PlayEffect '+strahl]:[]),...(punkt?['MinimapIcon '+punkt]:[])]};
const TON={geld:'1 300',zutat:'2 280',rune:'2 280',gemme:'2 280',unikat:'3 300',pruef:'1 280',ich:'2 300',bau:'2 220',karte:'2 260',keim:'2 260'};
// Vier Stufen je Farbe: X5 voll und laut, X kraeftig, XK gedaempft, X0 klein
const STIL={
 viel:stil('geld',45,{grund:[255,255,255],deck:255,text:[225,0,0,255],ton:'6 300',strahl:'Red',punkt:'0 Red Star'}),
 zeit:stil('zeit',34,{hell:.3,rand:200}),
 // Bringt beim Haendler viel Gold: gut lesbar, goldene Schrift, kleines Zeichen auf der Karte, kein Ton
 gold:['SetFontSize 36','SetTextColor 255 214 92 255','SetBorderColor 190 145 40 255','SetBackgroundColor 48 34 8 235','MinimapIcon 2 Yellow Moon'],
 // Sehr viel Gold, zum Beispiel ein wertloses Einzigartiges ueber 2.500
 goldG:['SetFontSize 42','SetTextColor 40 22 0 255','SetBorderColor 255 232 150 255','SetBackgroundColor 240 178 40 250','PlayEffect Yellow Temp','MinimapIcon 1 Yellow Moon'],
 schrott:stil('zeit',27,{hell:0,deck:120,rand:0,text:[165,160,150,190]}),
};
for(const s in FARBE){const [f,form]=FARBE[s];
 STIL[s+'5']=stil(s,45,{hell:.9,deck:255,ton:TON[s],strahl:f,punkt:`0 ${f} ${form}`});
 STIL[s]=stil(s,41,{hell:.52,...(s==='gemme'?{grund:[52,78,140]}:{}),strahl:f+' Temp',punkt:`1 ${f} ${form}`});
 STIL[s+'K']=stil(s,36,{hell:.28,...(s==='gemme'?{grund:[30,45,82]}:{}),rand:200,...(s==='keim'||s==='bau'?{punkt:`2 ${f} ${form}`}:{})});
 STIL[s+'0']=stil(s,31,{hell:.16,...(s==='gemme'?{grund:[18,26,46]}:{}),deck:190,rand:110,text:[215,210,205,235]})}
// Farbe zu einem Stil: rune5, runeK und rune0 gehoeren zu rune
const famVon=s=>s.replace(/[05K]$/,'');
// Marktgruppe zu Farbe
const GRUPPE={Fragments:'karte',Breach:'keim',Essences:'zutat',Delirium:'zutat',Ritual:'zutat',Abyss:'zutat',Runes:'rune',SoulCores:'rune',Idols:'rune',Verisium:'rune',Forgemarks:'rune',Expedition:'rune',UncutGems:'gemme',LineageSupportGems:'gemme'};
const RA=require('../daten/raenge.json');
// streng: entspannt (nichts verschwindet), lohnend, spitze. Alte Namen bleiben gueltig. schwach: Itemklassen, in denen dein Teil am meisten Luft nach oben hat
const STUFEN={entspannt:'Entspannt',lohnend:'Lohnend',spitze:'Nur Spitze'};const alsStufe=s=>({kampagne:'entspannt',maps:'lohnend'})[s]||(STUFEN[s]?s:'lohnend');
// Ab welcher Stufe dir eine ungeschnittene Fertigkeitengemme noch hilft
const GEMAB=s=>s>=72?15:s>=65?14:s>=58?13:0;
// Selten gehandelt heisst: Der Kurs ist oft zu hoch. Dann zaehlt nur ein Drittel, ausser du hast den Preis selbst abgelesen
const echt=k=>!k.eigen&&k.vol!==undefined&&k.vol<2?{...k,div:k.div/3}:k;
function baue({kurse:kurse0,uniques,exProDiv,char,streng,stand,ex=null,kampagne=false,stumm=[],schwach=[],phiolen=[],gesperrt=[],regeln=null,gemBedarf=[],mangel=[]}){const kurse=kurse0.map(echt),out=[];const R4=regeln||RA;const st=alsStufe(streng);
 const block=(titel,bed,stil,art='Show')=>out.push(`${art} # ${titel}`,...bed.map(b=>'\t'+b),...(art==='Hide'?[]:STIL[stil].filter(z=>!stumm.includes(famVon(stil))||!/^PlayAlert/.test(z)).map(z=>'\t'+z)),'');
 const viel=exProDiv/4,grad=(e,f)=>e>=viel?'viel':e>=20?f+'5':e>=5?f:e>=.5?f+'K':f+'0';
 const NAME={geld:'Waehrung',zutat:'Zutaten zum Craften',rune:'Runen und Seelenkerne',gemme:'Gemmen',karte:'Schluessel und Fragmente',keim:'Risse'};
 // Was dir zum Craften ausgeht, faellt auf, auch wenn es am Markt wenig bringt
 {const l=kurse.filter(k=>mangel.includes(k.id)&&EN.has(k.n)&&k.div*exProDiv<5).map(k=>k.n).sort();if(l.length)block('FUER MICH: Material, das dir zum Craften ausgeht',[`BaseType == ${q(l)}`],'ichK')}
 {const g=new Map();for(const k of kurse){if(!EN.has(k.n)||/^(Uncut|Waystone)/.test(k.n))continue;const e=k.div*exProDiv,f=GRUPPE[k.k]||'geld',s=grad(e,f),z=e>=viel?0:e>=20?1:e>=5?2:e>=.5?3:4,id=s==='viel'?s:z+f;if(!g.has(id))g.set(id,{s,z,f,l:new Set()});g.get(id).l.add(k.n)}
  // Stapel nach Gesamtwert: 8 Splitter zu 0,8 leuchten wie ein Fund fuer 6
  for(const [ziel,x] of [[20,'5'],[5,'']]){const s=new Map();for(const k of kurse){if(!EN.has(k.n)||/^(Uncut|Waystone)/.test(k.n))continue;const e=k.div*exProDiv,n=Math.ceil(ziel/e);if(e<=0||n<2||n>20)continue;const f=GRUPPE[k.k]||'geld',id=String(n).padStart(2,'0')+f;if(!s.has(id))s.set(id,{n,f,l:new Set()});s.get(id).l.add(k.n)}
   for(const y of [...s.values()].sort((a,b)=>a.n-b.n||(a.f<b.f?-1:1)))block(`${NAME[y.f]}: Stapel ab ${y.n} Stueck, zusammen ab ${ziel} Erhabene`,[`StackSize >= ${y.n}`,`BaseType == ${q([...y.l].sort())}`],y.f+x)}
  const T5=['VIEL GELD: ab einer Viertel Goettlichen','ab 20 Erhabene','ab 5 Erhabene','ab 0,5 Erhabene','Kleinkram'];
  for(const x of [...g.values()].sort((a,b)=>a.z-b.z||(a.f<b.f?-1:1))){const l=[...x.l].sort();for(let i=0;i<l.length;i+=60)block(x.z?`${NAME[x.f]}: ${T5[x.z]}`:T5[0],[`BaseType == ${q(l.slice(i,i+60))}`],x.s)}}
 for(const k of [...kurse].filter(k=>/^Uncut (Skill|Spirit|Support) Gem \(Level \d+\)$/.test(k.n)).sort((a,b)=>b.div-a.div)){const [,b,l]=k.n.match(/^(Uncut \w+ Gem) \(Level (\d+)\)$/);const e=k.div*exProDiv;
  // In Karten: billige Gemmen, die du nicht brauchst, verschwinden. Hohe Fertigkeitengemmen bleiben klein sichtbar, damit ziehst du deine Fertigkeiten hoch
  if(!kampagne&&st!=='entspannt'&&e<1&&!gemBedarf.includes(k.id)&&!(/Skill/.test(b)&&+l>=GEMAB(char.stufe))){block(`${b} Stufe ${l} ausblenden, bringt dir nichts`,['AreaLevel >= 65',`GemLevel ${l}`,`BaseType "${b}"`],null,'Hide');continue}
  block(`${b} Stufe ${l}: ca. ${e<10?e.toFixed(1):Math.round(e)} Erhabene`,[`GemLevel ${l}`,`BaseType "${b}"`],grad(e,'gemme'))}
 block('Ungeschnittene Gemme ohne Kurs',['BaseType "Uncut Skill Gem" "Uncut Spirit Gem" "Uncut Support Gem"'],'gemmeK');
 block('Schluessel und Omen ohne sicheren Namen in der Preisliste',['Class == "Omen" "Vault Keys" "Pinnacle Keys"'],'karte5');
 block('Gold, grosser Haufen',['StackSize >= 400','BaseType == "Gold"'],'geldK');block('Gold',['BaseType == "Gold"'],'zeit');
 // Zugang zu den Pruefungen: Die Stufe des Schluessels bestimmt die Laenge und damit die Aszendenzpunkte. Grenzen wie in NeverSinks 1.0-Filter
 {const s=(t,b,l,stl)=>block(`Pruefung: ${t}`,[...(l?['ItemLevel >= '+l]:[]),`BaseType == ${q(b)}`],stl),BY=['Djinn Barya'],UL=['Inscribed Ultimatum'];
  block('Pruefung des Chaos mit besonderer Belohnung',['Rarity Magic Rare Unique',`BaseType == ${q(UL)}`],'karte5');
  s('Sekhemas mit 4 Ebenen, bis 8 Punkte',BY,75,'karte5');s('Sekhemas mit 3 Ebenen, bis 6 Punkte',BY,60,'karte5');s('Sekhemas mit 2 Ebenen, bis 4 Punkte',BY,45,kampagne?'karte5':'karteK');s('Sekhemas mit einer Ebene',BY,0,kampagne?'karte':'karteK');
  s('Chaos ab Stufe 75, 10 Raeume, bis 6 Punkte',UL,75,'karte5');s('Chaos ab Stufe 65, starke Seelenkerne',UL,65,'karte');s('Chaos, kurz',UL,0,kampagne?'karte5':'karteK');
  s('besondere Barya',['Test of Cunning Barya','Test of Strength Barya','Test of Time Barya','Test of Will Barya'],0,'karte5');
  {const RL=q(['Amphora Relic','Coffer Relic','Incense Relic','Seal Relic','Tapestry Relic','Urn Relic','Vase Relic']);block('Relikte mit Werten, F4 sagt dir ob sie taugen',['Rarity Magic Rare',`BaseType == ${RL}`],'karte')}
  block('Relikte ohne Werte',['Rarity Normal',`BaseType == ${q(['Amphora Relic','Coffer Relic','Incense Relic','Seal Relic','Tapestry Relic','Urn Relic','Vase Relic'])}`],'karteK')}
 // Fruchtkeime aus Rissen. Der Reiche waechst zu Waehrung und Katalysatoren und ist selbst gut handelbar
 {const s=(t,b,stl,l)=>block(`Fruchtkeim: ${t}`,[...(l?['ItemLevel >= '+l]:[]),`BaseType == ${q(b)}`],stl),R=['Banded Wombgift','Ornate Wombgift','Signet Wombgift'];s('Reich, wird zu Waehrung',['Lavish Wombgift'],'keim5');s('Offenbarend, wird zu einem Bruchstein',['Revelatory Wombgift'],'keim');s('Ring, Amulett oder Guertel mit Spitzenstufen',R,'keim',82);s('Ring, Amulett oder Guertel',R,'keimK')}
 const ub={};for(const u of uniques)if(EN.has(u.b)&&!u.c&&u.div>=.5&&(u.z||0)>=5)ub[u.b]=1;const ul=Object.keys(ub).sort();if(ul.length)block('Einzigartig, kann viel wert sein',['Rarity Unique',`BaseType == ${q(ul)}`],'viel');
 const maps=!kampagne,scharf=maps&&st!=='entspannt',spitze=st==='spitze',hart=scharf&&char.stufe>=70,ab65='AreaLevel >= 65';
 if(scharf){const j={};for(const u of uniques)if(EN.has(u.b)&&!u.c)(j[u.b]??=[]).push(u);const l=Object.keys(j).filter(b=>j[b].every(u=>u.div*exProDiv<1&&(u.z||0)>=20)).sort();const hoch=l.filter(b=>j[b].every(u=>GO.unikat(u.n).g>=2500)),rest=l.filter(b=>!hoch.includes(b));if(hoch.length)block('GOLD: Einzigartig, am Markt wertlos, beim Haendler ab 2.500 Gold',[ab65,'Rarity Unique',`BaseType == ${q(hoch)}`],'goldG');if(rest.length)block('GOLD: Einzigartig, am Markt wertlos, beim Haendler ab 1.000 Gold',[ab65,'Rarity Unique',`BaseType == ${q(rest)}`],'gold')}
 {const l=[...new Set(uniques.filter(u=>EN.has(u.b)&&!u.c&&u.div*exProDiv>=10&&(u.z||0)>=5).map(u=>u.b))].sort();if(l.length)block('Einzigartig, kann ab 10 Erhabene bringen',['Rarity Unique',`BaseType == ${q(l)}`],'unikat5')}
 block('Einzigartig',['Rarity Unique'],'unikat');
 {const RR='Rarity Normal Magic Rare',an=l=>q(l.filter(b=>EN.has(b)));block('Sonderbasis, sehr selten',[RR,`BaseType == ${an(SONDER.hoch)}`],'pruef5');block('Sonderbasis, selten',[RR,`BaseType == ${an(SONDER.mittel)}`],'pruef');
  block('Riss-Ring mit Spitzenstufen',['Rarity Normal Magic','ItemLevel >= 82','BaseType == "Breach Ring"'],'pruef');block('Riss-Ring',['Rarity Normal Magic','BaseType == "Breach Ring"'],'bauK');
  block('Zeitverlorenes Juwel',[RR,'Class == "Jewels"','BaseType "Time-Lost"'],'pruef5');block('Juwel, verdorben mit Sonderwert',[RR,'Class == "Jewels"','Corrupted True','AnyEnchantment True'],'pruef');
  block('Prosperos Muenze',['Class == "Coin"'],'pruef5');block('Angelrute',['Class == "Fishing Rods"'],'viel');
  block('Quest-Gegenstand',['Class == "Instance Local Items" "Quest Items"'],'ich');block('Truhenschluessel in der Pruefung der Sekhemas',['BaseType == "Bronze Key" "Gold Key" "Silver Key"'],'ich')}
 // Schon identifiziert und mit einem Spitzenwert, den Bastler suchen
 for(const [kl,m] of R4.mods)block('Identifiziert mit gesuchtem Spitzenwert',['Mirrored False','Corrupted False','Identified True','Rarity Magic Rare',`Class == ${q(kl)}`,`HasExplicitMod >=1 ${q(m)}`],'pruef5');
 // Craft-Basen, unabhaengig vom eigenen Charakter
 const rein=['Corrupted False','Mirrored False'],top=q(BA.A.filter(x=>EN.has(x))),gross=['Body Armours','Bows','Crossbows','Quarterstaves','Staves','Talismans','Traps','Two Hand Maces','Two Hand Swords'],kleinT=ALLE.filter(c=>!gross.includes(c)&&!SCHMUCK.includes(c)&&c!=='Quivers');
 if(maps){const gut=[...rein,ab65,'ItemLevel >= 82','Rarity Normal Magic',`BaseType == ${top}`];for(const [t,b] of [['3 Fassungen',['Sockets >= 3',`Class == ${q(gross)}`]],['2 Fassungen',['Sockets >= 2',`Class == ${q(kleinT)}`]],['Qualitaet ueber 20',['Quality >= 21']]])block(`MEGA ZUM CRAFTEN: Spitzenbasis, Itemstufe 82, ${t}`,[...gut,...b],'bau5');block('MEGA ZUM CRAFTEN: magische Spitzenbasis mit Spitzenwert',[...rein,ab65,'ItemLevel >= 75','Rarity Magic','UnidentifiedItemTier >= 4',`BaseType == ${top}`],'bau5')}
 for(const [t,b] of [['3 Fassungen',['Sockets >= 3',`Class == ${q(gross)}`]],['2 Fassungen',['Sockets >= 2',`Class == ${q(kleinT)}`]],['Qualitaet ueber 20',['Quality >= 21']]]){block(`Aussergewoehnlich, gefragte Basis: ${t}`,[...rein,...b,'Rarity Normal Magic',`BaseType == ${top}`],'bau');block(`Aussergewoehnlich: ${t}`,[...rein,...b,'Rarity Normal Magic',...(b.some(x=>/^Class/.test(x))?[]:[`Class == ${q(ALLE)}`])],'bauK')}
 if(maps)block('Gefragte Basis mit allen Spitzenstufen',[...rein,'ItemLevel >= 82','Rarity Normal',`BaseType == ${top}`],hart?'bau':'bauK');if(maps)block('Zauberwaffen: Spitzenstufen ab 80',[...rein,'ItemLevel >= 80','Rarity Normal','Class == "Wands" "Staves"',`BaseType == ${top}`],'bauK');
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
   block(`FUER MICH: ${n}, Fundstufe 4 und 5`,[...S,T(4),kl,...d],'ich5');if(!hart)block(`FUER MICH: ${n}, Fundstufe 3`,[...S,T(3),kl,...d],spitze?'ichK':'ich');
   if(!spitze&&!hart)block(`FUER MICH: ${n}, Fundstufe 2`,[...S,T(2),kl,...d],n==='Schmuck'?'ich':'ichK');
   if(!spitze&&!hart&&luft.length)block(`FUER MICH: Dein Teil hier ist schwach, deshalb auch ohne Fundstufe`,[...S,'Identified False','Class == '+q(luft),...d],'ichK')}
  block('Selten, Fundstufe 5',[...S,T(5),ALL],'pruef5');block('Selten, Fundstufe 4, gute Basis',[...S,T(4),`BaseType == ${q([...A,...B])}`],'pruef5');block('Selten, Fundstufe 4',[...S,T(4),ALL],spitze?'zeit':'pruef');
  if(!hart)block('Selten, Fundstufe 3, Spitzenbasis',[...S,T(3),`BaseType == ${q(A)}`],'pruef');if(!spitze&&!hart)block('Selten, Fundstufe 3, gute Basis',[...S,T(3),`BaseType == ${q(B)}`],'pruefK');
  // Basis zum Selbercraften, dort wo dein Teil am meisten Luft hat
  if(scharf){const top2=BA.A.filter(x=>EN.has(x));for(const [n,k,d] of MEIN){const l=k.filter(x=>schwach.includes(x));if(l.length&&top2.length)block(`FUER DICH ZUM CRAFTEN: ${n}, gute Basis`,['Corrupted False','Mirrored False',ab65,'ItemLevel >= 75','Rarity Normal Magic','Class == '+q(l),`BaseType == ${q(top2)}`,...d],'bau')}}
  // Magisch: ein einziger Spitzenwert reicht als Craft-Basis
  for(const [n,k,d] of MEIN)block(`FUER MICH: magisch, ${n}, Fundstufe 4 und 5`,[...M,T(4),'Class == '+q(k),...d],'ich');
  block('Magisch, Fundstufe 5, gute Basis',[...M,T(5),`BaseType == ${q([...A,...B])}`],'pruef5');block('Magisch, Fundstufe 5',[...M,T(5),ALL],'pruef');block('Magisch, Fundstufe 4',[...M,T(4),ALL],'pruefK');if(!hart)block('Magisch, Fundstufe 3, gute Basis',[...M,T(3),`BaseType == ${q(spitze?A:[...A,...B])}`],'bauK')}
 const jungR=maps?['Rarity Rare','AreaLevel <= 64']:['Rarity Rare'],jungM=maps?['Rarity Magic','AreaLevel <= 64']:['Rarity Magic'];
 for(const [n,k,d] of MEIN){const kl='Class == '+q(k);block(`FUER MICH: ${n}`,[...jungR,kl,...d],'ich');if(n==='Koecher'||n==='deine Waffenart')block(`FUER MICH: magisch, ${n}`,[...jungM,kl,...(n==='Koecher'?[]:[T(3)]),...d],n==='Koecher'?'ich':'ichK')}
 block('Juwelen',['Class == "Jewels"'],'karte');
 // Flaeschchen und Phiolen: Qualitaet ist gefragt, sonst zaehlen nur die groessten. In Karten verschwinden kleine, sobald der Filter streng ist
 const FL='Class == "Life Flasks" "Mana Flasks" "Charms"';if(phiolen.length)block('FUER MICH: Phiole, die deine Luecke abdeckt',['Class == "Charms"',`BaseType ${q(phiolen)}`,'Rarity Normal Magic'],'ich');block('Flaeschchen oder Phiole mit hoher Qualitaet',[FL,'Quality >= 18'],'pruefK');
 if(maps){block('Ultimative Flaeschchen',[ab65,'Class == "Life Flasks" "Mana Flasks"','BaseType "Ultimate"','Rarity Magic'],spitze?'zeit':'ichK');block('Andere Phiolen',[ab65,'Class == "Charms"','Rarity Magic'],'zeit');
  if(scharf)block('Andere Flaeschchen und Phiolen ausblenden',[ab65,FL,'Rarity Normal Magic'],null,'Hide')}
 block('Flaeschchen und Phiolen',[FL],'zeit');
 // Wegsteine: Karte der Stufe t hat Gebietsstufe 64 + t. Fuenf Stufen darunter braucht man sie nicht mehr
 if(char.tierMax&&char.tierMax<15)block('Wegsteine, hoeher als deine beste Karte',['Class == "Waystones"',`WaystoneTier >= ${char.tierMax+1}`],'karte5');
 block('Wegsteine, hoechste Stufen',['Class == "Waystones"','WaystoneTier >= 14'],'karte');
 for(let t=15;t>=6;t--)block(`Wegsteine weit unter deiner Karte (Stufe ${t})`,['Class == "Waystones"',`AreaLevel >= ${64+t}`,`WaystoneTier <= ${t-5}`],spitze?null:'schrott',spitze?'Hide':'Show');
 for(let t=15;t>=3;t--)block(`Wegsteine unter deiner Karte (Stufe ${t})`,['Class == "Waystones"',`AreaLevel >= ${64+t}`,`WaystoneTier <= ${t-2}`],'karteK');
 block('Wegsteine',['Class == "Waystones"'],'karte');// Tafeln: Ritual, Abgrund und Riss tragen die gesuchtesten Werte. Weisse sind nur zum Selbermachen
 block('Tafeln mit den gesuchtesten Werten: Ritual, Abgrund, Riss',['Rarity Magic Rare','BaseType == "Abyss Tablet" "Breach Tablet" "Ritual Tablet"'],'karte5');block('Tafeln mit Werten',['Rarity Magic Rare','BaseType "Tablet"'],'karte');block('Tafeln ohne Werte',['BaseType "Tablet"'],'karteK');
 // Zerlegen nur markieren, wenn es sich nach derselben Rechnung lohnt wie auf der Karte
 {const V=require('./weiter'),ab=V.abWert(),pr=ex||(n=>{const k=kurse.find(k=>k.id===n);return k?k.div*exProDiv:null}),zw=['Wands','Staves','Sceptres'],rk=ALLE.filter(c=>[...RUEST,'Bucklers','Targes','Crest Shields','Tower Shields','Foci'].includes(c)),wk=ALLE.filter(c=>!rk.includes(c)&&!zw.includes(c)&&!SCHMUCK.includes(c)&&c!=='Quivers'),rar='Rarity Normal Magic Rare';
  for(const [n,kl,o] of [['Ruestung',rk,'scrap'],['Waffen',wk,'whetstone'],['Zauberwaffen',zw,'etcher']]){const p=pr(o)||0;if(!p)continue;const min=Math.max(1,Math.ceil(5*ab/p-1e-9));for(const qu of [...new Set([20,15,10,5,min])].filter(x=>x>=min&&x<=20).sort((a,b)=>b-a)){const v=qu/5*p;block(`Zerlegen lohnt: ${n} ab ${qu} % Qualitaet, ca. ${v.toFixed(1)} Erhabene`,[`Quality >= ${qu}`,rar,`Class == ${q(kl)}`],v>=4?'geldK':'zeit')}}
  const f=V.splitter(id=>pr(id)??null,'artificers','artificers-shard');if(f>0){for(const [n,kl,o] of [['Ruestung',rk,'scrap'],['Waffen',wk,'whetstone'],['Zauberwaffen',zw,'etcher']]){const p=pr(o)||0;if(p)for(const k of [2,1])if(k*f<ab){const m=Math.max(1,Math.ceil(5*(ab-k*f)/p-1e-9));if(m<Math.ceil(5*ab/p-1e-9)&&m<=20)block(`Zerlegen lohnt: ${n} mit ${k} Fassung${k>1?'en':''} und ${m} % Qualitaet`,[`Sockets >= ${k}`,`Quality >= ${m}`,rar,`Class == ${q(kl)}`],'zeit')}}const n=Math.max(1,Math.ceil(ab/f-1e-9));if(n<=6)block(`Zerlegen lohnt: ab ${n} Fassungen, ca. ${(n*f).toFixed(2)} Erhabene`,[`Sockets >= ${n}`,rar,`Class == ${q([...rk,...wk,...zw])}`],'zeit')}}
 if(maps)block('Craft-Basis: Schmuck',[...rein,'ItemLevel >= 82','Rarity Normal',`Class == ${q(SCHMUCK)}`],'bauK');
 if(maps){const S=['Rarity Rare',ab65],M=['Rarity Magic',ab65];
  block('GOLD: klein und viel wert beim Haendler',[...S,`Class == ${q(GO.KLEIN)}`],'gold');if(!spitze){block('GOLD: gross, lohnt ab Fundstufe 2',[...S,T(2),`Class == ${q(GO.KLASSEN)}`],'gold');block('Ruestung fuer den Haendler, wenn Platz ist',[...S,'Class == "Body Armours"'],'zeit')}
  if(!spitze){block('Selten und schon identifiziert',[...S,'Identified True',ALL],'zeit');if(!hart){block('Selten, Fundstufe 3',[...S,T(3),ALL],'zeit');block('Selten, Fundstufe 2, Spitzenbasis',[...S,T(2),`BaseType == ${q(A)}`],'zeit');block('Schmuck ohne Fundstufe',[...S,`Class == ${q(SCHMUCK)}`],'zeit')}}
  if(st==='entspannt'){block('Magisch, Fundstufe 2 und 3',[...M,T(2),ALL],'zeit');block('Selten, niedrige Fundstufe',[...S,ALL],'zeit')}
  else block('Selten, niedrige Fundstufe ausblenden',[...S,ALL],null,'Hide');
  if(scharf)block('Normal und magisch ohne Fundstufe ausblenden',[ab65,'Rarity Normal Magic',ALL],null,'Hide')}
 block('Andere seltene Teile: Gold, Splitter oder Verkauf',['Rarity Rare',ALL],'zeit');block('Am Anfang noch alles zeigen',['AreaLevel <= 15','Rarity Normal Magic',ALL],'zeit');block('Nur fuer Gold',['Rarity Normal Magic',ALL],'schrott');
 // Netz fuer Neues: Was keine Preisliste kennt, faellt trotzdem auf
 block('Gemme, zweifach verdorben',['Class == "Skill Gems" "Support Gems"','TwiceCorrupted True'],'gemme5');block('Fertige Gemme',['Class == "Skill Gems" "Support Gems"'],'gemme');
 block('Ohne Kurs, Preis pruefen',['Class == "Incubators" "Stackable Currency" "Augment" "Map Fragments"'],'pruefK');
 out.push('Show # Alles, was hier nicht vorkommt, bleibt immer sichtbar','\tSetFontSize 38','');
 return [`# PoE2-Overlay Itemfilter, ${STUFEN[st]}`,`# Preise vom ${stand}. Neu erzeugen: Panel, Beute, Filter.`,`# Basis-Raenge und gesuchte Werte nach NeverSink's Filter (MIT).`,`# This product isn't affiliated with or endorsed by Grinding Gear Games in any way.`,'',...out].join('\r\n')}
module.exports={SONDER,GRUPPE,baue,STIL,SIG,STUFEN,alsStufe,WAFFE};
