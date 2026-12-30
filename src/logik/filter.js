// Baut einen Itemfilter aus aktuellen Preisen und dem Charakter. Zeile fuer Zeile offizielle Filter-Syntax.
// Nur Namen, die ein erprobter 1.0-Filter (NeverSink, MIT) auch nutzt: ein unbekannter Name wuerde den ganzen Filter blockieren.
const EN=new Set(require('../daten/filterbasen.json'));
const RUEST=['Helmets','Body Armours','Gloves','Boots'];const SCHMUCK=['Rings','Amulets','Belts'];
const WAFFE={'Two Hand Sword':'Two Hand Swords','Two Hand Mace':'Two Hand Maces',Warstaff:'Quarterstaves',Bow:'Bows',Crossbow:'Crossbows',Staff:'Staves',Talisman:'Talismans','One Hand Sword':'One Hand Swords','One Hand Mace':'One Hand Maces',Spear:'Spears',TrapTool:'Traps',Dagger:'Daggers',Wand:'Wands',Sceptre:'Sceptres'};
const ALLE=['Helmets','Body Armours','Gloves','Boots','Rings','Amulets','Belts','Two Hand Swords','Two Hand Maces','One Hand Swords','One Hand Maces','Quarterstaves','Bows','Crossbows','Staves','Talismans','Spears','Daggers','Wands','Sceptres','Quivers','Bucklers','Targes','Crest Shields','Tower Shields','Foci'];
const BA=require('./basis');
const q=l=>l.map(x=>`"${x}"`).join(' ');
const STIL={
 top:['SetFontSize 45','SetTextColor 255 255 255 255','SetBorderColor 255 255 255 255','SetBackgroundColor 170 20 20 255','PlayAlertSound 6 300','PlayEffect Red','MinimapIcon 0 Red Star'],
 gut:['SetFontSize 43','SetTextColor 30 20 0 255','SetBorderColor 255 230 140 255','SetBackgroundColor 235 175 50 255','PlayAlertSound 1 250','PlayEffect Yellow','MinimapIcon 1 Yellow Circle'],
 normal:['SetFontSize 38','SetTextColor 245 200 100 255','SetBorderColor 150 115 40 255','SetBackgroundColor 40 28 5 235','MinimapIcon 2 Yellow Circle'],
 klein:['SetFontSize 32','SetTextColor 190 165 110 255','SetBackgroundColor 20 15 5 190'],
 ich:['SetFontSize 42','SetTextColor 10 30 10 255','SetBorderColor 190 255 180 255','SetBackgroundColor 95 215 95 255','PlayAlertSound 2 220','PlayEffect Green Temp','MinimapIcon 1 Green Diamond'],
 selten:['SetFontSize 36','SetTextColor 255 240 110 255','SetBorderColor 130 120 40 255','SetBackgroundColor 25 24 8 225'],
 teile:['SetFontSize 35','SetTextColor 110 225 225 255','SetBorderColor 60 160 160 255','SetBackgroundColor 5 32 34 225'],
 bastel:['SetFontSize 44','SetTextColor 255 255 255 255','SetBorderColor 255 255 255 255','SetBackgroundColor 30 90 210 255','PlayAlertSound 4 280','PlayEffect Blue','MinimapIcon 0 Blue Square'],
 zerlegen:['SetFontSize 41','SetTextColor 5 32 34 255','SetBorderColor 190 255 255 255','SetBackgroundColor 90 215 215 250','PlayEffect Cyan Temp','MinimapIcon 1 Cyan Circle'],
 basis:['SetFontSize 40','SetTextColor 255 255 255 255','SetBorderColor 120 170 255 255','SetBackgroundColor 25 55 130 245','MinimapIcon 2 Blue Square'],
 unik:['SetFontSize 42','SetTextColor 255 255 255 255','SetBorderColor 230 120 40 255','SetBackgroundColor 140 65 15 255','PlayAlertSound 3 250','PlayEffect Orange','MinimapIcon 1 Orange Star'],
 hoch:['SetFontSize 41','SetTextColor 255 225 90 255','SetBorderColor 255 225 90 255','SetBackgroundColor 70 50 5 250','PlayAlertSound 1 180','PlayEffect Yellow Temp','MinimapIcon 1 Yellow Diamond'],
 unikK:['SetFontSize 32','SetTextColor 215 125 60 230','SetBackgroundColor 25 12 4 190'],
 karte:['SetFontSize 41','SetTextColor 255 255 255 255','SetBorderColor 200 150 255 255','SetBackgroundColor 85 40 125 250','PlayEffect Purple Temp','MinimapIcon 1 Purple Square'],
 schrott:['SetFontSize 26','SetTextColor 150 150 150 170','SetBorderColor 0 0 0 0','SetBackgroundColor 0 0 0 110'],
 schrottM:['SetFontSize 27','SetTextColor 135 145 235 190','SetBorderColor 0 0 0 0','SetBackgroundColor 0 0 0 110'],
};
function baue({kurse,uniques,exProDiv,char,streng,stand,gold=true,ex=null,kampagne=false}){const out=[];const block=(titel,bed,stil,art='Show')=>out.push(`${art} # ${titel}`,...bed.map(b=>'\t'+b),...(art==='Hide'?[]:STIL[stil].map(z=>'\t'+z)),'');
 const w=c=>kurse.filter(k=>EN.has(k.n)&&!/^(Uncut|Waystone)/.test(k.n)&&c(k.div*exProDiv,k)).map(k=>k.n).sort();
 const stufe=(titel,c,stil)=>{const l=[...new Set(w(c))];for(let i=0;i<l.length;i+=60)block(titel,[`BaseType == ${q(l.slice(i,i+60))}`],stil)};
 stufe('SOFORT AUFHEBEN: ab einem Viertel Divine',e=>e>=exProDiv/4,'top');stufe('Gut: ab 5 Exalted',e=>e>=5&&e<exProDiv/4,'gut');stufe('Mitnehmen: ab 0,5 Exalted',e=>e>=.5&&e<5,'normal');stufe('Kleinkram',e=>e<.5,'klein');
 // Ungeschnittene Gemmen nach Stufe und aktuellem Preis
 for(const k of [...kurse].filter(k=>/^Uncut (Skill|Spirit|Support) Gem \(Level \d+\)$/.test(k.n)).sort((a,b)=>b.div-a.div)){const [,b,l]=k.n.match(/^(Uncut \w+ Gem) \(Level (\d+)\)$/);const e=k.div*exProDiv;block(`${b} Stufe ${l}: ca. ${e<10?e.toFixed(1):Math.round(e)} Exalted`,[`GemLevel ${l}`,`BaseType "${b}"`],e>=exProDiv/4?'top':e>=5?'gut':e>=.5?'normal':'klein')}
 block('Schluessel und Omen ohne sicheren Namen in der Preisliste',['Class == "Omen" "Vault Keys" "Pinnacle Keys"'],'gut');
 block('Gold, grosser Haufen',['StackSize >= 400','BaseType == "Gold"'],'normal');block('Gold',['BaseType == "Gold"'],'klein');
 const ub={};for(const u of uniques)if(EN.has(u.b)&&!u.c&&u.div>=.5&&(u.z||0)>=5)ub[u.b]=1;const ul=Object.keys(ub).sort();if(ul.length)block('Unique mit moeglichem Wert (Basis kann teuer sein)',['Rarity Unique',`BaseType == ${q(ul)}`],'top');
 // Scharf: nur auf Wunsch und nur fuer Charaktere, die Endgame-Teile auch tragen koennen. Wer noch levelt und in Maps mitgezogen wird, sieht weiter alles
 const scharf=streng==='maps'&&!kampagne,ab65='AreaLevel >= 65';
 if(scharf){const j={};for(const u of uniques)if(EN.has(u.b)&&!u.c)(j[u.b]??=[]).push(u);const l=Object.keys(j).filter(b=>j[b].every(u=>u.div*exProDiv<1&&(u.z||0)>=20)).sort();if(l.length)block('Uniques, die fast nichts wert sind',[ab65,'Rarity Unique',`BaseType == ${q(l)}`],'unikK')}
 block('Uniques',['Rarity Unique'],'unik');
 // Craft-Basen, unabhaengig vom eigenen Charakter
 const rein=['Corrupted False','Mirrored False'],top=q(BA.A.filter(x=>EN.has(x))),gross=['Body Armours','Bows','Crossbows','Quarterstaves','Staves','Talismans','Traps','Two Hand Maces','Two Hand Swords'],kleinT=ALLE.filter(c=>!gross.includes(c)&&!SCHMUCK.includes(c)&&c!=='Quivers');
 for(const [t,b] of [['3 Fassungen',['Sockets >= 3',`Class == ${q(gross)}`]],['2 Fassungen',['Sockets >= 2',`Class == ${q(kleinT)}`]],['Qualitaet ueber 20',['Quality >= 21']]]){block(`Aussergewoehnlich, gefragte Basis: ${t}`,[...rein,...b,'Rarity Normal Magic',`BaseType == ${top}`],'bastel');block(`Aussergewoehnlich: ${t}`,[...rein,...b,'Rarity Normal Magic',...(b.some(x=>/^Class/.test(x))?[]:[`Class == ${q(ALLE)}`])],'basis')}
 if(!kampagne)block('Gefragte Basis mit allen Spitzenstufen',[...rein,'ItemLevel >= 82','Rarity Normal Magic',`BaseType == ${top}`],'basis');if(!kampagne)block('Zauberwaffen: Spitzenstufen ab 80',[...rein,'ItemLevel >= 80','Rarity Normal Magic','Class == "Wands" "Staves"',`BaseType == ${top}`],'basis');
 if(!kampagne){const c=[...new Set(BA.CHANCE.filter(b=>EN.has(b)).flatMap(b=>BA.chancen(b,uniques)).filter(u=>u.div>=1&&(u.z||0)>=5).map(u=>u.b))].sort();if(c.length)block('Sphaere der Moeglichkeiten: Basis eines teuren Uniques',[...rein,'Rarity Normal',`BaseType == ${q(c)}`],'basis')}
 const bo=char.vorlage==='Bogen',we=WAFFE[char.ausruestung.waffe?.art||(bo?'Bow':'')]||null;const sum={r:0,a:0,s:0};for(const i of Object.values(char.ausruestung)){sum.r+=i?.kopf?.ruestung||0;sum.a+=i?.kopf?.ausweichen||0;sum.s+=i?.kopf?.schild||0}
 if(bo)sum.a+=1;const def=sum.r>=sum.a&&sum.r>=sum.s*3?'BaseArmour > 0':sum.a>=sum.s*3?'BaseEvasion > 0':'BaseEnergyShield > 0';
 {const BU=require('./build'),b=BU.von(char);if(b){const {jetzt,naechster}=BU.bogen(b,char.stufe);for(const [x,t] of [[jetzt,'jetzt'],[naechster,'als Naechstes']])if(x&&x.en.some(e=>EN.has(e)))block(`FUER MICH: Bogen-Basis fuer deinen Build, ${t}`,[...rein,'Rarity Normal Magic Rare',`ItemLevel >= ${x.ilvl}`,`BaseType == ${q(x.en.filter(e=>EN.has(e)))}`],'ich')}}
 if(scharf){const R=['Rarity Rare',ab65],T4='UnidentifiedItemTier >= 4',T3='UnidentifiedItemTier >= 3',T2='UnidentifiedItemTier >= 2';
  // Hohe Fundstufe heisst bessere Modifikatoren. Nur dann lohnt sich Tragen und Identifizieren
  if(we)block('FUER MICH: deine Waffenart, hohe Fundstufe',[...R,T3,`Class == "${we}"`],'ich');if(we==='Bows')block('FUER MICH: Koecher, hohe Fundstufe',[...R,T2,'Class == "Quivers"'],'ich');block('FUER MICH: Schmuck ab Fundstufe 2',[...R,T2,`Class == ${q(SCHMUCK)}`],'ich');block('FUER MICH: passende Ruestung, hohe Fundstufe',[...R,T3,`Class == ${q(RUEST)}`,def],'ich');block('Zum Verkaufen pruefen: hoechste Fundstufen',[...R,T4,`Class == ${q(ALLE)}`],'hoch')}
 const R0=scharf?['Rarity Rare','AreaLevel <= 64']:['Rarity Rare'];
 if(we==='Bows'&&!scharf)block('FUER MICH: Koecher',['Rarity Magic Rare','Class == "Quivers"'],'ich');if(we)block('FUER MICH: deine Waffenart',[...R0,`Class == "${we}"`],'ich');block('FUER MICH: Ringe, Amulette, Guertel',[...R0,`Class == ${q(SCHMUCK)}`],'ich');block('FUER MICH: passende Ruestung',[...R0,`Class == ${q(RUEST)}`,def],'ich');
 block('Juwelen',['Class == "Jewels"'],'karte');block('Wegsteine',['Class == "Waystones"'],'karte');block('Tafeln',['BaseType "Tablet"'],'karte');
 // Zerlegen nur markieren, wenn es sich nach derselben Rechnung lohnt wie auf der Karte
 {const V=require('./weiter'),ab=V.abWert(gold),pr=ex||(n=>{const k=kurse.find(k=>k.id===n);return k?k.div*exProDiv:null}),zw=['Wands','Staves','Sceptres'],rk=ALLE.filter(c=>[...RUEST,'Bucklers','Targes','Crest Shields','Tower Shields','Foci'].includes(c)),wk=ALLE.filter(c=>!rk.includes(c)&&!zw.includes(c)&&!SCHMUCK.includes(c)&&c!=='Quivers'),rar='Rarity Normal Magic Rare';
  for(const [n,kl,o] of [['Ruestung',rk,'scrap'],['Waffen',wk,'whetstone'],['Zauberwaffen',zw,'etcher']]){const p=pr(o)||0;if(!p)continue;const min=Math.max(1,Math.ceil(5*ab/p-1e-9));for(const qu of [...new Set([20,15,10,5,min])].filter(x=>x>=min&&x<=20).sort((a,b)=>b-a)){const v=qu/5*p;block(`Zerlegen lohnt: ${n} ab ${qu} % Qualitaet, ca. ${v.toFixed(1)} Erhabene`,[`Quality >= ${qu}`,rar,`Class == ${q(kl)}`],v>=4?'zerlegen':'teile')}}
  const f=V.splitter(id=>pr(id)??null,'artificers','artificers-shard');if(f>0){for(const [n,kl,o] of [['Ruestung',rk,'scrap'],['Waffen',wk,'whetstone'],['Zauberwaffen',zw,'etcher']]){const p=pr(o)||0;if(p)for(const k of [2,1])if(k*f<ab){const m=Math.max(1,Math.ceil(5*(ab-k*f)/p-1e-9));if(m<Math.ceil(5*ab/p-1e-9)&&m<=20)block(`Zerlegen lohnt: ${n} mit ${k} Fassung${k>1?'en':''} und ${m} % Qualitaet`,[`Sockets >= ${k}`,`Quality >= ${m}`,rar,`Class == ${q(kl)}`],'teile')}}const n=Math.max(1,Math.ceil(ab/f-1e-9));if(n<=6)block(`Zerlegen lohnt: ab ${n} Fassungen, ca. ${(n*f).toFixed(2)} Erhabene`,[`Sockets >= ${n}`,rar,`Class == ${q([...rk,...wk,...zw])}`],'teile')}}
 if(!kampagne)block('Craft-Basis: Schmuck',[...rein,'ItemLevel >= 82','Rarity Normal',`Class == ${q(SCHMUCK)}`],'basis');
 if(scharf){const R=['Rarity Rare',ab65];block('Selten und schon identifiziert',[...R,'Identified True',`Class == ${q(ALLE)}`],'selten');block('Schmuck niedriger Fundstufe',[...R,`Class == ${q(SCHMUCK)}`],'selten');block('Seltene Teile mittlerer Fundstufe',[...R,'UnidentifiedItemTier >= 3',`Class == ${q(ALLE)}`],'selten');if(we)block('Deine Waffen- und Ruestungsart, Fundstufe 2',[...R,'UnidentifiedItemTier >= 2',`Class == ${q([we,...RUEST])}`],'selten');
  if(gold)block('Seltene Teile niedriger Fundstufe: nur fuer Gold',[...R,`Class == ${q(ALLE)}`],'schrott');else block('Seltene Teile niedriger Fundstufe ausblenden',[...R,`Class == ${q(ALLE)}`],null,'Hide')}
 block('Andere seltene Items: Gold, Splitter oder Verkauf',['Rarity Rare',`Class == ${q(ALLE)}`],'selten');
 const jung=['AreaLevel <= 15','Rarity Normal Magic',`Class == ${q(ALLE)}`];block('Am Anfang noch alles zeigen',jung,'selten');
 if(scharf)block('Schrott in Maps ausblenden',['AreaLevel >= 65','Rarity Normal Magic',`Class == ${q(ALLE)}`],null,'Hide');
 block('Schrott: magisch, nur fuer Gold',['Rarity Magic',`Class == ${q(ALLE)}`],'schrottM');block('Schrott: nur fuer Gold',['Rarity Normal Magic',`Class == ${q(ALLE)}`],'schrott');
 out.push('Show # Alles, was hier nicht vorkommt, bleibt immer sichtbar','\tSetFontSize 38','');
 return [`# PoE2-Overlay Itemfilter`,`# Preise vom ${stand}. Neu erzeugen: Panel, Reiter Filter.`,`# This product isn't affiliated with or endorsed by Grinding Gear Games in any way.`,'',...out].join('\r\n')}
module.exports={baue,STIL};
