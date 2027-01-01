const C=require('./craft');const P=require('./pool');
const B=require('./baum');const SW=require('./spielweise');const SK=require('./skills');
const {NEBENBEI,W,SLOTNAME,MARKT,RES,refVon,refIch,marktSlot}=require('./werte');
const rund=(x,n=0)=>{const f=10**n;return Math.round(x*f)/f};
const vz=x=>(x>0?'+':'−')+Math.abs(rund(x,Math.abs(x)<10?1:0)).toLocaleString('de-DE');
const einheit=k=>W[k][3]||'';

// Summe ueber alle angelegten Teile, Runen zaehlen mit
function summe(ausr,ohne){const s={};for(const [slot,it] of Object.entries(ausr||{})){if(!it||slot===ohne)continue;for(const q of [it.werte,it.runenWerte])for(const [k,v] of Object.entries(q||{}))s[k]=(s[k]||0)+v}return s}
// abzug = Widerstandsabzug des Ziels (Maps 60). Chaos hat keinen.
function bedarf(char){
 const s=summe(char.ausruestung);
 return RES.map(k=>{const ziel=75+(k==='chaos'?0:char.zielAbzug);const hat=(s[k]||0)+(char.extra?.[k]||0);return{k,name:W[k][0],hat,ziel,fehlt:Math.max(0,ziel-hat),roh:hat-(k==='chaos'?0:char.abzug),jetzt:Math.min(75,hat-(k==='chaos'?0:char.abzug))}});
}
// Wie stark dein Baum Ruestung, Ausweichen und Energieschild verstaerkt. Beispiel: 80 % mehr Ruestung nur von der Koerperruestung.
const speicher=new WeakMap();
function verstaerkung(char){const b=char.belegt;if(b&&speicher.has(b))return speicher.get(b);const v={ruestung:0,ausweichen:0,schild:0,koerper:0};
 for(const id of b||[]){const n=B.K[id]&&B.knoten(id,char.klasse);for(const z of n?.s||[]){let m;if(m=z.match(/^(\d+)% increased Armour from Equipped Body Armour$/i))v.koerper+=+m[1];else if(m=z.match(/^(\d+)% increased (.*)$/i)){const t=m[2].toLowerCase();if(/^armour( and evasion( rating)?)?$/.test(t)||/^armour and energy shield$/.test(t))v.ruestung+=+m[1];if(/^(armour and )?evasion( rating)?$/.test(t))v.ausweichen+=+m[1];if(/energy shield$/.test(t)&&/^(armour and |evasion and |maximum )?energy shield$/.test(t))v.schild+=+m[1]}}}
 if(b)speicher.set(b,v);return v}
const faktor=(k,slot,char)=>{const v=verstaerkung(char);return k in v&&k!=='koerper'?1+(v[k]+(k==='ruestung'&&slot==='koerper'?v.koerper:0))/100:1};
// Verteidigungsarten, von denen du kaum etwas hast, bringen auch einzeln kaum etwas. Gibt die Art zurueck, von der du lebst
function hauptArt(k,slot,char){if(!['ruestung','ausweichen','schild'].includes(k))return null;const s={ruestung:0,ausweichen:0,schild:0};for(const [sl,i] of Object.entries(char.ausruestung||{}))if(i&&sl!==slot)for(const x in s)s[x]+=(i.werte?.[x]||0)*(x==='schild'?3:1);const [h,m]=Object.entries(s).sort((a,b)=>b[1]-a[1])[0];return h!==k&&m>300&&s[k]<m*.2?h:null}
const TR=require('./treffer');
const trefferPunkte=(char,slot,v,gew)=>{const dps=char.ausruestung?.waffe?.kopf?.dps||0;return(TR.chance(char,slot,v)-TR.chance(char,slot))*(gew.dps||8)*Math.max(dps,150)/650*1.5};
// Je mehr Ruestung du schon traegst, desto weniger bringt jeder weitere Punkt
const satt=(k,slot,char)=>{if(k!=='ruestung'&&k!=='ausweichen')return 1;let r=0;for(const [s,i] of Object.entries(char.ausruestung||{}))if(i&&s!==slot)r+=i.werte?.[k]||0;return Math.min(1,1500/Math.max(1,r))};
function punkte(werte,gew,slot,char){
 const aus={};let sum=0;const rest=summe(char.ausruestung,slot);
 for(const [k,v] of Object.entries(werte)){if(!W[k]||!gew[k])continue;let n=v*faktor(k,slot,char);
  if(RES.includes(k)){const luecke=Math.max(0,75+(k==='chaos'?0:char.zielAbzug)-(rest[k]||0)-(char.extra?.[k]||0));n=Math.min(v,luecke)}
  // Treffgenauigkeit: so viel wert wie der Schaden, den sie wirklich bringt
  if(k==='genauigkeit'){aus[k]=gew[k]*trefferPunkte(char,slot,v,gew);sum+=aus[k];continue}
  aus[k]=gew[k]*n/refIch(k,slot)*(hauptArt(k,slot,char)?.25:satt(k,slot,char));sum+=aus[k]}
 return{sum,aus};
}
function vergleiche(neu,alt0,slot,char){
 // Passt die alte Rune nicht mehr in den Fund, zaehlt ihr Wert zum alten Teil
 const runeWeg=!!alt0&&require('./basis').belegt(alt0)>neu.fassungen;let alt=alt0;if(runeWeg){const w={...alt0.werte};for(const [k,v] of Object.entries(alt0.runenWerte||{}))w[k]=(w[k]||0)+v;alt={...alt0,werte:w,runenWerte:{}}}
 const g=char.gewichte;const a=alt?punkte(alt.werte,g,slot,char):{sum:0,aus:{}},b=punkte(neu.werte,g,slot,char);
 const prozent=alt?(a.sum>0.2?(b.sum-a.sum)/a.sum*100:b.sum>a.sum?100:0):100;
 const besser=[],schlechter=[],warn=[];const PR=require('./probleme');const need=Object.fromEntries(bedarf(char).map(x=>[x.k,x]));
 for(const k of new Set([...Object.keys(neu.werte),...Object.keys(alt?.werte||{})])){
  if(!W[k])continue;const d=(neu.werte[k]||0)-(alt?.werte[k]||0);if(Math.abs(d)<.05)continue;
  const gewicht=Math.abs((b.aus[k]||0)-(a.aus[k]||0));let t=`${vz(d)}${einheit(k)} ${W[k][0]}`;const zs=[];const pb=PR.zu(k,char);if(pb.length&&!(need[k]&&!need[k].fehlt&&d>0))zs.push(d>0?`hilft gegen „${PR.LISTE[pb[0]].n}“`:`verschlimmert „${PR.LISTE[pb[0]].n}“`);
  if(need[k]&&d>0&&need[k].fehlt)zs.push(`dir fehlen noch ${rund(need[k].fehlt)} %`);
  const fa=faktor(k,slot,char),ha=hauptArt(k,slot,char);if(k==='genauigkeit'&&g[k]){const vor=TR.chance(char,slot,(alt?.werte[k]||0)+(alt?.runenWerte?.[k]||0)),nach=TR.chance(char,slot,neu.werte[k]||0);zs.push(Math.abs(vor-nach)<.005?`egal: du triffst trotzdem zu ${Math.round(nach*100)} %`:`Trefferchance ${Math.round(nach*100)} % statt ${Math.round(vor*100)} %`)}else if(ha&&g[k])zs.push(`bringt dir fast nichts: du lebst von ${W[ha][0]}`);else if(fa>1.05&&g[k])zs.push(`mit deinem Baum ca. ${vz(d*fa)}`);if(!g[k])zs.push('nützt deinem Charakter nicht');if(zs.length)t+=` (${zs.join(', ')})`;
  (d>0?besser:schlechter).push({t,gewicht});
 }
 besser.sort((x,y)=>y.gewicht-x.gewicht);schlechter.sort((x,y)=>y.gewicht-x.gewicht);
 // Warnungen
 for(const k of RES){const d=(neu.werte[k]||0)-(alt?.werte[k]||0);const nach=need[k].ziel-need[k].hat-d;if(d<0&&nach>.5){warn.push(`${vz(d)} % ${W[k][0]}, danach fehlen ${rund(nach)} %`);const i=schlechter.findIndex(x=>x.t.replace(/ \(.*$/,'').endsWith(W[k][0]));if(i>=0)schlechter.splice(i,1)}}
 if(alt?.runen.length)warn.push(runeWeg?`Fund hat ${neu.fassungen?'weniger Fassungen':'keine Fassung'}, du verlierst: ${alt.runen.map(m=>m.text).join(', ')}`:`Rune neu einsetzen: ${alt.runen.map(m=>m.text).join(', ')}`);
 const ohneAlt=k=>(char.attribute?.[k]||0)-(alt0?.werte[k]||0)-(alt0?.runenWerte?.[k]||0);let fehltAttr=0,faelltAus=null;
 const nach={};for(const k of ['staerke','geschick','intelligenz'])nach[k]=(char.attribute?.[k]||0)+(neu.werte[k]||0)+(neu.runenWerte[k]||0)-(alt0?.werte[k]||0)-(alt0?.runenWerte?.[k]||0);
 if(neu.erfordert.stufe>char.stufe)warn.unshift(`Erst ab Stufe ${neu.erfordert.stufe}, du bist ${char.stufe}`);
 for(const k of ['staerke','geschick','intelligenz']){
  if(neu.erfordert[k]>ohneAlt(k)){fehltAttr=Math.max(fehltAttr,neu.erfordert[k]-ohneAlt(k));warn.unshift(`Braucht ${neu.erfordert[k]} ${W[k][0]}, du hast ohne das alte Teil ${ohneAlt(k)}`)}
  for(const [s,it] of Object.entries(char.ausruestung))if(it&&s!==slot&&it.erfordert?.[k]>nach[k]&&it.erfordert[k]<=(char.attribute?.[k]||0)&&(faelltAus??=SLOTNAME[s]))warn.unshift(`${SLOTNAME[s]} fällt aus: braucht ${it.erfordert[k]} ${W[k][0]}, du hättest ${nach[k]}`);
 }
 if(slot==='stiefel'&&char.vorlage==='Bogen'&&alt?.werte.tempo&&!neu.werte.tempo)warn.unshift('Kein Lauftempo: Für deinen Build sind solche Stiefel ein Rückschritt');
 // Falsche Verteidigungsart?
 if(neu.kopf.schild&&!g.schild&&!neu.kopf.ruestung&&!neu.kopf.ausweichen)warn.push('Reine Energieschild-Basis: davon hast du nichts');
 return{faelltAus,fehltAttr,fehltStufe:Math.max(0,neu.erfordert.stufe-char.stufe),slot,slotName:SLOTNAME[slot],prozent:rund(prozent),alt:alt?.name||null,besser,schlechter,warn};
}
const NAHZWEI=['Two Hand Sword','Two Hand Axe','Two Hand Mace'];
const riesenblut=char=>(char.belegt||[]).some(id=>B.K[id]&&/one hand/i.test(B.knoten(id,char.klasse).s.join(' '))&&/Two-Handed/i.test(B.knoten(id,char.klasse).s.join(' ')));
// Passt das Teil ueberhaupt zu dem, was du in den Haenden haeltst?
function haendeFrei(it,char){const w=char.ausruestung.waffe;if(it.slot!=='nebenhand'||!w)return null;
 if(it.art==='Quiver')return w.art==='Bow'?null:'Köcher gehen nur mit einem Bogen';
 if(w.art==='Bow')return'Mit einem Bogen geht nur ein Köcher';
 if(w.zweihand&&!(NAHZWEI.includes(w.art)&&riesenblut(char)))return`Geht nicht: Deine Waffe (${w.name}) braucht beide Hände`;return null}
const KREATUR=['kreaturStufe','kreaturSchaden','kreaturTempo','praesenz','wille','reservierung'];
function fuerMich(it,char){
 if(!it.slot)return null;const leer=(titel,x={})=>({status:'grau',titel,besser:[],schlechter:[],warn:[],passtNicht:true,...x});
 if(it.unidentifiziert)return leer('Erst identifizieren',{passtNicht:false});
 const h=haendeFrei(it,char);if(h)return leer(h);
 const w=char.ausruestung.waffe;if(it.slot==='waffe'&&!w&&char.vorlage==='Bogen'&&it.art!=='Bow')return leer('Andere Waffenart: du spielst mit dem Bogen');
 // Beim Kreaturen-Build kaempfen die Kreaturen. Eine Waffe zaehlt nur, wenn sie ihnen oder dir als Beschwoerer etwas bringt.
 // Ein Zepter gibt schon als Grundwert Wille, der zaehlt beim Vergleich mit anderen Waffen mit
 if(it.slot==='waffe'&&char.vorlage==='Kreaturen'&&!require('./fest').namen(char).has(it.name)){const gw=i=>+((i?.roh||'').match(/^(?:Wille|Spirit): (\d+)/m)||[])[1]||0,mit=i=>gw(i)?{...i,werte:{...i.werte,wille:(i.werte.wille||0)+gw(i)}}:i;it=mit(it);if(w)char={...char,ausruestung:{...char.ausruestung,waffe:mit(w)}};
  if(!KREATUR.some(k=>it.werte[k]))return leer('Hilft deinen Kreaturen nicht',{warn:[`${it.kopf?.dps?`Der Waffenschaden von ${Math.round(it.kopf.dps)} zählt für dich nicht. `:''}Such Stufe der Kreaturen-Fertigkeiten, Schaden in deiner Präsenz und Wille.`]})}
 if(it.slot==='waffe'&&w&&char.vorlage!=='Kreaturen'&&w.art!==it.art&&!(NAHZWEI.includes(it.art)&&NAHZWEI.includes(w.art))){const d=Math.round(it.kopf.dps||0),e=Math.round(w.kopf?.dps||0);return leer(`Andere Waffenart: du spielst ${w.klasse}`,{warn:d>e&&d&&(char.gewichte?.dps||0)>0?[`Schaden pro Sekunde ${d} statt ${e}, aber Fertigkeiten und Baum passen nicht dazu`]:[]})}
 if(it.slot==='waffe'&&w&&w.art!==it.art){const no=SK.brauchen(char,it.art);if(no)return leer(`Andere Waffenart: ${no.n} braucht ${w.klasse}`)}
 let slots=it.slot==='ring'?['ring1','ring2']:[it.slot];
 // Was der Build verlangt, bleibt an. Verglichen wird mit dem anderen Ring, oder bei einem zweiten Stueck mit sich selbst
 const FE=require('./fest'),fest=FE.plaetze(char),dabei=fest.filter(s=>slots.includes(s)),gleich=dabei.filter(s=>char.ausruestung[s].name===it.name);
 if(gleich.length)slots=gleich;else if(dabei.length){slots=slots.filter(s=>!dabei.includes(s));if(!slots.length)return leer(`„${char.ausruestung[dabei[0]].name}“ bleibt an: Dein Build braucht es`,{passtNicht:false})}
 const v=slots.map(s=>vergleiche(it,char.ausruestung[s],s,char)).sort((a,b)=>b.prozent-a.prozent)[0];
 if(dabei.length&&!gleich.length){v.bleibt=char.ausruestung[dabei[0]].name;v.warn.unshift(`„${v.bleibt}“ bleibt an, dein Build braucht es. Verglichen mit ${v.alt?`„${v.alt}“`:'dem leeren Platz'}`)}
 if(!gleich.length&&/Einzigartig/.test(it.seltenheit)&&FE.namen(char).has(it.name)&&!v.fehltAttr&&!v.fehltStufe){const RI=require('./ringe'),ziel=it.slot==='ring'&&it.name===RI.NAME?RI.platz(char):v.slot,x=ziel===v.slot?v:vergleiche(it,char.ausruestung[ziel],ziel,char);return{...x,status:'gruen',build:'gehört zu deinem Build',titel:'Anziehen: gehört zu deinem Build'}}
 if(it.slot==='waffe'&&w&&w.art!==it.art)v.warn.unshift(`Andere Waffenart (${it.klasse}): deine Fertigkeiten müssen dazu passen`);
 if(/Einzigartig/.test(it.seltenheit)&&!FE.namen(char).has(it.name)){const s=SW.pruefe(it,char);if(s){v.spielweise=s;v.warn.unshift(s.text)}}
 const p=v.prozent>100?'mehr als doppelt so gut':(v.prozent>0?'+':v.prozent<0?'−':'')+Math.abs(v.prozent)+' %';
 if(v.fehltAttr)return{...v,status:'grau',passtNicht:v.fehltAttr>8,titel:`Nicht tragbar: ${v.fehltAttr} Attributpunkte zu wenig`};
 const gut=v.prozent>=char.schwelle;
 if(v.fehltStufe)return{...v,status:gut?'gelb':'grau',titel:gut?`Aufheben: ab Stufe ${it.erfordert.stufe} besser (${p})`:`Ab Stufe ${it.erfordert.stufe}, bringt dir aber nichts`};
 if(gut&&v.faelltAus)return{...v,status:'grau',titel:`Noch nicht: ${v.faelltAus} würde ausfallen`};
 const s=gut?'gruen':v.prozent>-char.schwelle?'grau':'rot';
 return{...v,status:s,titel:!v.alt&&v.slot!=='nebenhand'?`Platz „${v.slotName}“ ist leer: anziehen`:!v.alt?'Nebenhand ist frei: anziehen':s==='gruen'?`Anziehen: ${p}`:s==='grau'?`Etwa gleich gut (${p})`:`Schlechter: ${p}`};
}
function markt(it,einst={}){
 if(!it.slot)return null;const slot=it.slot,ms=marktSlot(it);const g={...MARKT[ms],...(einst.marktGewichte?.[ms]||{})};const refVon=(k)=>P.refFuer(it,k);
 const ideal=Object.entries(g).filter(([k])=>!NEBENBEI.has(k)).map(([,v])=>v).sort((a,b)=>b-a).slice(0,ms==='waffe'?1:5).reduce((a,b)=>a+b,0);
 const gut=[],schwach=[];let s=0;
 for(const [k,v] of Object.entries(it.werte)){if(!W[k])continue;const q=v/refVon(k,slot);if(!g[k]){continue}s+=g[k]*Math.min(1.2,Math.max(0,q));
  const t=`${rund(v,v<10?1:0).toLocaleString('de-DE')}${einheit(k)} ${W[k][0]}: ${rund(q*100)} % vom Spitzenwert`;(q>=.6?gut:schwach).push({t,gewicht:g[k]*q})}
 for(const m of it.mods)if((m.art==='P'||m.art==='S')&&!(m.key&&g[m.key])&&!/resist|armour|evasion|energy shield|physical damage|attack speed/i.test(m.ref||''))schwach.push({t:`${m.text}: kaum gefragt`,gewicht:0});
 if(slot==='stiefel'&&!it.werte.tempo)schwach.unshift({t:'Kein Lauftempo: Stiefel ohne sind schwer verkäuflich',gewicht:9});
 if(!it.werte.leben&&!it.werte.schild&&!['waffe','zauberwaffe','koecher','fokus'].includes(ms))schwach.unshift({t:'Kein Leben',gewicht:8});
 const p=rund(Math.min(100,s/ideal*100));gut.sort((a,b)=>b.gewicht-a.gewicht);
 const sp=einst.schwellePreis??45,sc=einst.schwelleCraft??30;
 if(it.unidentifiziert)return{p:null,status:'grau',unid:true,titel:'Erst identifizieren',gut:[],schwach:[]};
 if(!it.erweitert&&!/Normal/.test(it.seltenheit))return{p:null,status:'grau',titel:'Keine Angaben zu Modifikatoren im Itemtext',gut:[],schwach:[]};
 // Vergleich mit dem, was auf dieser Itemstufe hoechstens moeglich ist: interessant fuer Leute, die gerade leveln
 let lv=0;if(it.ilvl<75){for(const [k,v] of Object.entries(it.werte)){if(!W[k]||!g[k])continue;const b=k==='dps'?refVon(k)*Math.pow(it.ilvl/80,1.6):['ruestung','ausweichen','schild'].includes(k)?refVon(k)*Math.pow(it.ilvl/80,1.3):P.besterWert(it,k)||refVon(k,slot);lv+=g[k]*Math.min(1.1,v/b)}}
 const pl=rund(Math.min(100,lv/ideal*100));const pot=C.potenzial(it,g);const max=pot===null?p:rund(Math.min(100,(s+pot)/ideal*100));const extra={roh:s,ideal,max,level:pl};
 let status='weg',titel='Nein, kaum gefragt';
 if(/Normal/.test(it.seltenheit)){/* Eine leere Basis verkauft sich nur als Craft-Basis, das prueft basis.js */}
 else if(p>=sp){status='gelb';titel='Lohnt sich zu prüfen'}
 else if(p>=sc&&it.frei&&max>=sp+10&&(extra.sieg=C.erfolg(it,g,s,ideal,sp))>=.25){status='blau';titel='Vielleicht: erst nach dem Craften'}
 else if(pl>=(ms==='waffe'?75:50)&&it.ilvl>=20&&!/Normal/.test(it.seltenheit)){status='gelb';titel='Vielleicht: für niedrige Stufen';extra.levelItem=true}
 const knapp=status==='weg'&&p>=sp-10&&!/Normal/.test(it.seltenheit);if(knapp)titel='Vielleicht: knapp unter der Grenze';
 // Drei Stufen: ja, vielleicht, nein. p bleibt intern, weil es kein Preis ist.
 const stufe=status==='gelb'&&!extra.levelItem?'ja':status==='weg'&&!knapp?'nein':'vielleicht';
 return{p,status,stufe,titel,gut,schwach,...extra};
}
module.exports={trefferPunkte,haendeFrei,verstaerkung,summe,bedarf,fuerMich,markt,punkte,vergleiche};
