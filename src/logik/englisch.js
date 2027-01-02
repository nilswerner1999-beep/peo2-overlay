// Englischer Spiel-Client: bringt den kopierten Itemtext in die deutsche Form, mit der alles andere rechnet.
const S=require('../daten/englisch-spiel.json'),T=require('../daten/texte.json'),LX=require('../daten/lexikon.json');
const ZAHL=/[+-]?\d+(?:[.,]\d+)?(?:\((?:-?\d+(?:[.,]\d+)?)-(?:-?\d+(?:[.,]\d+)?)\))?/g;
let mods=null,namen=null,lang=null;
// Englisch -> deutsche Vorlage. Kennt das Werkzeug mehrere deutsche Fassungen, gewinnt die, mit der es rechnen kann
function laden(){if(mods)return;mods=new Map();namen=new Map();
 const dazu=(en,de)=>{if(/#[a-z]/.test(en))return;const k=en.toLowerCase().replace(/\s+/g,' ');const alt=mods.get(k);if(!alt||!T.mods[alt.toLowerCase()]&&T.mods[de.toLowerCase()])mods.set(k,de)};
 for(const [d,e] of Object.entries(S.texte))dazu(e,d);for(const [d,v] of Object.entries(T.mods))if(v[1]===1&&v[2]==null&&d.split('#').length===v[0].split('#').length)dazu(v[0].replace(/\n/g,' '),d);
 for(const q of [S.namen,T.gemmen,T.uniques,T.basen])for(const [d,e] of Object.entries(q))namen.set(e.toLowerCase(),d);for(const [d,v] of Object.entries(LX))namen.set(v[0].toLowerCase(),d);for(const [d,x] of Object.entries(T.doppel||{}))for(const e of Object.values(x))namen.set(e.toLowerCase(),d);
 for(const [d,l] of Object.entries(T.basenDoppel||{}))for(const x of l)namen.set(x[1].toLowerCase(),d);
 lang=[...Object.entries(T.basen).map(([d,e])=>[e,d]),...Object.entries(T.basenDoppel||{}).flatMap(([d,l])=>l.map(x=>[x[1],d]))].sort((a,b)=>b[0].length-a[0].length)}
const name=n=>{laden();return namen.get(n.toLowerCase())||null};
const KLASSE=Object.fromEntries(Object.entries(S.klassen).map(([d,e])=>[e.toLowerCase(),d]));
Object.assign(KLASSE,{'augment':'Verstärkungen','augments':'Verstärkungen','bucklers':'Buckler','shields':'Schilde','foci':'Foki','uncut skill gems':'Ungeschnittene Gemmen','uncut support gems':'Ungeschnittene Gemmen','uncut spirit gems':'Ungeschnittene Gemmen','spirit gems':'Willensgemmen'});
const SELT={normal:'Normal',magic:'Magisch',rare:'Selten',unique:'Einzigartig',currency:'Währung',gem:'Gemme',quest:'Quest','quest item':'Quest'};
const KOPF={'Item Level':'Gegenstandsstufe','Quality':'Qualität','Sockets':'Fassungen','Armour':'Rüstung','Evasion Rating':'Ausweichwert','Evasion':'Ausweichwert','Energy Shield':'Energieschild','Runic Ward':'Runenschutz','Block chance':'Blockchance','Block Chance':'Blockchance','Spirit':'Wille','Physical Damage':'Physischer Schaden','Elemental Damage':'Elementarschaden','Fire Damage':'Feuerschaden','Cold Damage':'Kälteschaden','Lightning Damage':'Blitzschaden','Chaos Damage':'Chaosschaden','Critical Hit Chance':'Kritische Trefferchance','Attacks per Second':'Angriffe pro Sekunde','Reload Time':'Nachladezeit','Stack Size':'Stapelgröße','Level':'Stufe','Waystone Tier':'Wegsteinstufe','Area Level':'Gebietsstufe','Number of Trials':'Prüfungen','Number of Rooms':'Prüfungen','Note':'Hinweis','Charm Slots':'Phiolen-Plätze','Item Rarity':'Gegenstandsseltenheit','Monster Pack Size':'Monstergruppengröße','Rare Monsters':'Seltene Monster','Revives Available':'Wiederbelebungen verfügbar','Monster Rarity':'Monsterseltenheit','Monster Effectiveness':'Monstereffektivität','Waystone Drop Chance':'Wegstein-Chance'};
const erfordert=z=>'Erfordert: '+z.replace(/\bLevel\b/g,'Stufe').replace(/\bStrength\b/g,'Stärke').replace(/\bDexterity\b/g,'Geschick').replace(/\bIntelligence\b/g,'Intelligenz').replace(/\bDex\b/g,'Ges').replace(/\band\b/g,'und');
const ART=[[/Fractured /,'Brüchig '],[/Desecrated /,'Entweiht '],[/(?:Master )?Crafted /,'Angefertigt ']];
function modKopf(z){const m=z.match(/^\{ (.*?)(Prefix|Suffix|Implicit|Unique|Enchantment|Enchant|Rune|Augment|Corrupted|Corruption Implicit)?( Modifier)?(?: "(.*?)")?(?: \((?:Tier|Level|Rank): (\d+)\))?(?: — (.*))? \}$/);if(!m)return z;let vor=m[1]||'';for(const [a,b] of ART)vor=vor.replace(a,b);
 const n={Prefix:'Präfix-Modifikator',Suffix:'Suffix-Modifikator',Implicit:'Impliziter Modifikator',Unique:'Einzigartiger Modifikator'}[m[2]]||((m[2]||'')+' Modifikator').trim();
 return `{ ${vor}${n}${m[4]?` "${m[4]}"`:''}${m[5]?` (Level: ${m[5]})`:''}${m[6]?` — ${m[6]}`:''} }`}
// Eine Zeile mit Zahlen: Vorlage suchen, Zahlen an dieselben Stellen setzen. Unbekanntes bleibt englisch
function modText(z){laden();const schwanz=(z.match(/(\s+—\s+Unscalable Value.*|\s*\((?:rune|implicit|crafted|enchant|fractured|desecrated|augmented)\)\s*)$/i)||[''])[0],kern=schwanz?z.slice(0,-schwanz.length):z;
 const w=kern.match(ZAHL)||[],n=kern.replace(ZAHL,'#').replace(/\s+/g,' ').trim().toLowerCase();let d=mods.get(n),werte=w;
 if(!d)for(let i=0;i<w.length&&!d;i++){let j=-1;d=mods.get(n.replace(/#/g,()=>++j===i?w[i]:'#'));if(d)werte=w.filter((_,x)=>x!==i)}
 if(!d){const g=n.match(/^grants skill: (?:level # )?(.+)$/);if(g)return z.replace(/^Grants Skill:/i,'Gewährt Fertigkeit:').replace(/\bLevel\b/,'Stufe');return z}
 if((d.match(/#/g)||[]).length!==werte.length)return z;let i=0;return d.replace(/#/g,()=>werte[i++]).replace(/^./,c=>c.toUpperCase())+schwanz.replace(/Unscalable Value/,'Nicht skalierbarer Wert')}
// Magische Teile tragen Zusaetze im Namen: laengste bekannte Basis suchen
function basis(n){laden();const r=n.replace(/^(Superior|Exceptional) /,'');const d=namen.get(r.toLowerCase());if(d)return(/^Exceptional /.test(n)?'Außergewöhnliche ':'')+d+(/^Superior /.test(n)?' (hochwertig)':'');const t=' '+r.toLowerCase()+' ';return lang.find(([e])=>e.length>4&&t.includes(' '+e.toLowerCase()+' '))?.[1]||null}
const istEnglisch=t=>/^\s*Item Class: /.test(t||'');
function nachDeutsch(text){if(!istEnglisch(text))return text;laden();const teile=text.replace(/\r/g,'').replace(/(\d),(?=\d{3}\b)/g,'$1').trim().split(/\n-{4,}\n/).map(t=>t.split('\n').map(z=>z.trim()).filter(Boolean));
 const k=teile[0],ki=k.findIndex(z=>/^Item Class: /.test(z)),klasse=k[ki].slice(12).trim(),selt=(k.find(z=>/^Rarity: /.test(z))||'').slice(8).trim().toLowerCase();
 const nn=k.filter(z=>!/^(Item Class|Rarity): |^You cannot use/.test(z)).map(z=>z.trim());let namenZ;
 if(selt==='unique'&&nn.length>1)namenZ=[name(nn[0])||nn[0],basis(nn[1])||nn[1]];
 else if(selt==='rare'&&nn.length>1)namenZ=[nn[0],basis(nn[1])||nn[1]];
 else if(selt==='magic'){const b=basis(nn[0]||'');namenZ=b?[nn[0],b]:nn}
 else namenZ=nn.map(z=>name(z)||basis(z)||z);
 const o=[[`Gegenstandsklasse: ${KLASSE[klasse.toLowerCase()]||klasse}`,`Seltenheit: ${SELT[selt]||selt}`,...namenZ].join('\n')];
 for(const t of teile.slice(1))o.push(t.map(z=>{
  if(/^Requires:? /.test(z))return erfordert(z.replace(/^Requires:? /,''));if(z==='Requirements:')return'Erfordert:';
  if(/^Corrupted$/.test(z))return'Verderbt';if(/^Twice Corrupted$/.test(z))return'Zweifach Verderbt';if(/^Mirrored$/.test(z))return'Gespiegelt';if(/^Unidentified/.test(z))return z.replace('Unidentified','Nicht identifiziert');
  if(/^\{ .* \}$/.test(z))return modKopf(z);
  const h=z.match(/^([A-Z][A-Za-z ]+): (.*)$/);if(h&&KOPF[h[1]])return`${KOPF[h[1]]}: ${h[2]}`;if(h&&/^Grants Skill$/.test(h[1]))return modText(z);
  if(/^Recovers .* over /.test(z))return z.replace(/^Recovers (.*) (Life|Mana) over (.*) Seconds?/,(_,m,a,s)=>`Regeneriert ${m} ${a==='Life'?'Leben':'Mana'} über ${s} Sekunden`);
  if(/^Consumes .* of .* Charges/.test(z))return z.replace(/^Consumes (.*) of (.*) Charges.*/,'Verbraucht $1 von $2 Füllungen bei Nutzung');if(/^Currently has .* Charges?/.test(z))return z.replace(/^Currently has (.*) Charges?/,'Hat derzeit $1 Füllungen');
  if(/^Lasts .* Seconds?/.test(z))return z.replace(/^Lasts (.*) Seconds?/,'Dauert $1 Sekunden');if(/^Instant Recovery/.test(z))return z.replace('Instant Recovery','Sofortige Wiederherstellung');
  const p=z.match(/^Has (\d+)(\(.*\))? Charm Slots?(.*)$/);if(p)return`Hat ${p[1]}${p[2]||''} Phiolen-Plätze${p[3]}`;
  return modText(z)}).join('\n'));
 return o.join('\n--------\n')}
module.exports={nachDeutsch,istEnglisch,modText,name,basis};
