const C=require('./craft');const P=require('./pool');
const {W,SLOTNAME,MARKT,RES,refVon}=require('./werte');
const rund=(x,n=0)=>{const f=10**n;return Math.round(x*f)/f};
const vz=x=>(x>0?'+':'−')+Math.abs(rund(x,Math.abs(x)<10?1:0)).toLocaleString('de-DE');
const einheit=k=>W[k][3]||'';

// Summe ueber alle angelegten Teile, Runen zaehlen mit
function summe(ausr,ohne){const s={};for(const [slot,it] of Object.entries(ausr||{})){if(!it||slot===ohne)continue;for(const q of [it.werte,it.runenWerte])for(const [k,v] of Object.entries(q||{}))s[k]=(s[k]||0)+v}return s}
// abzug = Widerstandsabzug des Ziels (Maps 60). Chaos hat keinen.
function bedarf(char){
 const s=summe(char.ausruestung);
 return RES.map(k=>{const ziel=75+(k==='chaos'?0:char.zielAbzug);const hat=(s[k]||0)+(char.extra?.[k]||0);return{k,name:W[k][0],hat,ziel,fehlt:Math.max(0,ziel-hat),jetzt:Math.min(75,hat-(k==='chaos'?0:char.abzug))}});
}
function punkte(werte,gew,slot,char){
 const aus={};let sum=0;const rest=summe(char.ausruestung,slot);
 for(const [k,v] of Object.entries(werte)){if(!W[k]||!gew[k])continue;let n=v;
  if(RES.includes(k)){const luecke=Math.max(0,75+(k==='chaos'?0:char.zielAbzug)-(rest[k]||0)-(char.extra?.[k]||0));n=Math.min(v,luecke)}
  aus[k]=gew[k]*n/refVon(k,slot);sum+=aus[k]}
 return{sum,aus};
}
function vergleiche(neu,alt,slot,char){
 const g=char.gewichte;const a=alt?punkte(alt.werte,g,slot,char):{sum:0,aus:{}},b=punkte(neu.werte,g,slot,char);
 const prozent=alt?(a.sum>0.2?(b.sum-a.sum)/a.sum*100:b.sum>a.sum?100:0):100;
 const besser=[],schlechter=[],warn=[];const need=Object.fromEntries(bedarf(char).map(x=>[x.k,x]));
 for(const k of new Set([...Object.keys(neu.werte),...Object.keys(alt?.werte||{})])){
  if(!W[k])continue;const d=(neu.werte[k]||0)-(alt?.werte[k]||0);if(Math.abs(d)<.05)continue;
  const gewicht=Math.abs((b.aus[k]||0)-(a.aus[k]||0));let t=`${vz(d)}${einheit(k)} ${W[k][0]}`;
  if(need[k]&&d>0&&need[k].fehlt)t+=` (dir fehlen noch ${rund(need[k].fehlt)} %)`;
  if(!g[k])t+=' (zählt für dich nicht)';
  (d>0?besser:schlechter).push({t,gewicht});
 }
 besser.sort((x,y)=>y.gewicht-x.gewicht);schlechter.sort((x,y)=>y.gewicht-x.gewicht);
 // Warnungen
 for(const k of RES){const d=(neu.werte[k]||0)-(alt?.werte[k]||0);if(d<0&&need[k].fehlt-d>0){warn.push(`${vz(d)} % ${W[k][0]}, danach fehlen ${rund(need[k].fehlt-d)} %`);const i=schlechter.findIndex(x=>x.t.endsWith(W[k][0]));if(i>=0)schlechter.splice(i,1)}}
 for(const m of alt?.runen||[])warn.push(`Alte Rune fällt weg: ${m.text}${neu.fassungen?` (Fund hat ${neu.fassungen} Fassung${neu.fassungen>1?'en':''})`:''}`);
 const nach={};for(const k of ['staerke','geschick','intelligenz'])nach[k]=(char.attribute?.[k]||0)+(neu.werte[k]||0)+(neu.runenWerte[k]||0)-(alt?.werte[k]||0)-(alt?.runenWerte?.[k]||0);
 if(neu.erfordert.stufe>char.stufe)warn.unshift(`Erst ab Stufe ${neu.erfordert.stufe}, du bist ${char.stufe}`);
 for(const k of ['staerke','geschick','intelligenz']){
  if(neu.erfordert[k]>nach[k])warn.unshift(`Braucht ${neu.erfordert[k]} ${W[k][0]}, du hättest ${nach[k]}`);
  for(const [s,it] of Object.entries(char.ausruestung))if(it&&s!==slot&&it.erfordert?.[k]>nach[k])warn.unshift(`${SLOTNAME[s]} fällt aus: braucht ${it.erfordert[k]} ${W[k][0]}, du hättest ${nach[k]}`);
 }
 return{slot,slotName:SLOTNAME[slot],prozent:rund(prozent),alt:alt?.name||null,besser,schlechter,warn};
}
function fuerMich(it,char){
 if(!it.slot)return null;
 if(it.slot==='waffe'){const w=char.ausruestung.waffe;if(w&&w.zweihand!==it.zweihand){const d=it.kopf.dps||0,e=w.kopf?.dps||0;return{status:'grau',titel:`${it.klasse} passen nicht zu deiner Waffenart (${w.klasse})`,besser:d>e?[{t:`+${rund(d-e)} Waffenschaden pro Sekunde`}]:[],schlechter:d<e?[{t:`−${rund(e-d)} Waffenschaden pro Sekunde`}]:[],warn:[]}}}
 const slots=it.slot==='ring'?['ring1','ring2']:[it.slot];
 const v=slots.map(s=>vergleiche(it,char.ausruestung[s],s,char)).sort((a,b)=>b.prozent-a.prozent)[0];
 if(it.slot==='waffe'&&char.ausruestung.waffe&&char.ausruestung.waffe.klasse!==it.klasse)v.warn.unshift(`Andere Waffenart (${it.klasse}): deine Fertigkeiten müssen dazu passen`);
 const blockiert=v.warn.some(w=>/^(Braucht|Erst ab)/.test(w));
 const s=v.prozent>=char.schwelle?(blockiert?'gelb':'gruen'):v.prozent>-char.schwelle?'grau':'rot';
 const p=v.prozent>100?'mehr als doppelt so gut':(v.prozent>0?'+':v.prozent<0?'−':'')+Math.abs(v.prozent)+' %';
 return{...v,status:s,titel:!v.alt?`Platz „${v.slotName}“ ist leer`:s==='gruen'?`Anziehen: ${p}`:s==='gelb'?`Besser (${p}), aber noch nicht tragbar`:s==='grau'?`Etwa gleich gut (${p})`:`Schlechter: ${p}`};
}
function markt(it,einst={}){
 if(!it.slot)return null;const slot=it.slot;const g={...MARKT[slot],...(einst.marktGewichte?.[slot]||{})};
 const ideal=Object.values(g).sort((a,b)=>b-a).slice(0,slot==='waffe'?1:5).reduce((a,b)=>a+b,0);
 const gut=[],schwach=[];let s=0;
 for(const [k,v] of Object.entries(it.werte)){if(!W[k])continue;const q=v/refVon(k,slot);if(!g[k]){continue}s+=g[k]*Math.min(1.2,Math.max(0,q));
  const t=`${rund(v,v<10?1:0).toLocaleString('de-DE')}${einheit(k)} ${W[k][0]}: ${rund(q*100)} % vom Spitzenwert`;(q>=.6?gut:schwach).push({t,gewicht:g[k]*q})}
 for(const m of it.mods)if((m.art==='P'||m.art==='S')&&!(m.key&&g[m.key])&&!/resist|armour|evasion|energy shield|physical damage|attack speed/i.test(m.ref||''))schwach.push({t:`${m.text}: kaum gefragt`,gewicht:0});
 if(slot==='stiefel'&&!it.werte.tempo)schwach.unshift({t:'Kein Lauftempo: Stiefel ohne sind schwer verkäuflich',gewicht:9});
 if(!it.werte.leben&&!it.werte.schild&&!['waffe','nebenhand'].includes(slot))schwach.unshift({t:'Kein Leben',gewicht:8});
 const p=rund(Math.min(100,s/ideal*100));gut.sort((a,b)=>b.gewicht-a.gewicht);
 const sp=einst.schwellePreis??45,sc=einst.schwelleCraft??30;
 if(it.unidentifiziert)return{p:null,status:'grau',titel:'Erst identifizieren',gut:[],schwach:[]};
 if(!it.erweitert&&!/Normal/.test(it.seltenheit))return{p:null,status:'grau',titel:'Keine Mod-Details im Itemtext',gut:[],schwach:[]};
 // Vergleich mit dem, was auf dieser Itemstufe hoechstens moeglich ist: interessant fuer Leute, die gerade leveln
 let lv=0;if(it.ilvl<75){for(const [k,v] of Object.entries(it.werte)){if(!W[k]||!g[k])continue;const b=k==='dps'?refVon(k,slot)*Math.pow(it.ilvl/80,1.6):['ruestung','ausweichen','schild'].includes(k)?refVon(k,slot)*Math.pow(it.ilvl/80,1.3):P.besterWert(it,k)||refVon(k,slot);lv+=g[k]*Math.min(1.1,v/b)}}
 const pl=rund(Math.min(100,lv/ideal*100));const pot=C.potenzial(it,g);const max=pot===null?p:rund(Math.min(100,(s+pot)/ideal*100));const extra={roh:s,ideal,max,level:pl};
 let status='weg',titel=`Kein Marktwert (${p} %)`;
 if(p>=sp){status='gelb';titel=`Preis prüfen (${p} %)`}
 else if(p>=sc&&it.frei&&max>=sp+10&&C.chance(it,g)>=.12){status='blau';titel=`Craften: jetzt ${p} %, bis ${max} % möglich`}
 else if(pl>=(slot==='waffe'?75:50)&&it.ilvl>=20&&!/Normal/.test(it.seltenheit)){status='gelb';titel=`Als Level-Item inserieren (${pl} % für Itemstufe ${it.ilvl})`;extra.levelItem=true}
 else if(/Normal/.test(it.seltenheit)&&it.ilvl>=80){status='blau';titel=`Craft-Basis (Stufe ${it.ilvl})`}
 return{p,status,titel,gut,schwach,...extra};
}
module.exports={summe,bedarf,fuerMich,markt,punkte,vergleiche};
