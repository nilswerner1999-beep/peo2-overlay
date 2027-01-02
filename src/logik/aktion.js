// Die eine Stelle, die entscheidet, was du mit einem Item machst. Karte, Liste und Hinweistexte richten sich danach.
// farbe: rot = sehr wertvoll, gold = verkaufen, gruen = fuer dich, blau = Basis, tuerkis = zerlegen/entzaubern, lila = Karten, grau = nichts wert, offen = du musst erst etwas klaeren
const sonder=n=>{const e=require('../daten/texte.json').basen[n],S=require('./filter').SONDER;return!e?null:/^Time-Lost/.test(e)?'zeitverlorenes Juwel, selten':S.hoch.includes(e)?'sehr seltene Sonderbasis':S.mittel.includes(e)?'seltene Sonderbasis':null};
const n2=x=>x.toLocaleString('de-DE',{maximumSignificantDigits:2});
// o: Urteil aus dienst.urteile. k: {ab, div, kampagne} mit ab = Mindestwert zum Zerlegen, div = Erhabene je Goettliche
function entscheide(o,k){const i=o.ich,m=o.markt,p=o.preis,vw=o.verwerten,A=(farbe,t,z='')=>({farbe,t,z});
 if(o.angelegt||o.fehler)return null;
 if(/trägst/.test(i?.titel||''))return A('grau','Angelegt','trägst du gerade');
 const wert=p&&p.wert!==null&&p.wert!==undefined&&!p.unsicher?p.wert:null,teuer=wert!==null&&wert>=k.div/4;
 // Juwel mit Stufen auf eine Fertigkeit, die du benutzt: fuer dich viel mehr wert als das Gold vom Haendler
 if(o.juwel?.skill&&!teuer)return A('gruen','Einsetzen',`+${o.juwel.stufe} ${o.juwel.stufe===1?'Stufe':'Stufen'} für „${o.juwel.skill}“${o.juwel.offen?', deine Fassung ist frei':''}`);
 const plus=i?.build?i.build:i?.prozent>100?'mehr als doppelt so gut':i?.prozent!==undefined?`+${i.prozent} % für dich`:'';
 if(o.gemme?.wohin&&!teuer){const w=o.gemme.wohin,f=w.find(x=>!x.ok);return f?A('gruen','Einbauen',`in „${f.f}“`):A('grau','Schon drin',`in „${w[0].f}“`)}
 if(p?.boerse&&p.unsicher)return A('gold','Im Markt nachsehen','wird selten gehandelt');
 if(p?.boerse)return teuer?A('rot','Mitnehmen',p.text):wert>=.5?A('gold','Mitnehmen',p.text):A('grau','Kleinkram',p.text);
 if(p?.kandidaten)return A('offen','Erst identifizieren',p.kandidaten.length?(/^ca\. 0,/.test(p.kandidaten[0].preis)?'höchstens unter 1 Erhabene wert':`kann ${p.kandidaten[0].name} sein (${p.kandidaten[0].preis})`):'');
 const an=i?.status==='gruen'&&(o.istTeil||o.flasche||o.phiole),frei=/leer|frei/.test(i?.titel||'');
 if(teuer)return A('rot','Verkaufen',`${p.text}${an&&!frei?`. Für dich auch +${i.prozent} %`:''}`);
 if(an&&o.phiole&&i.prozent===undefined)return A('gruen','Anziehen',i.titel);
 if(an)return A('gruen','Anziehen',(frei?'Platz ist frei':plus)+(wert>=5?`, Marktwert ${p.text}`:m?.stufe==='ja'?', auch am Markt interessant':''));
 if(i?.status==='gelb'&&i.fehltStufe)return A('gruen','Aufheben',i.titel.replace(/^Aufheben: /,''));
 if(i?.faelltAus&&i.prozent>0)return A('offen','Noch nicht anziehen',i.titel.replace(/^Noch nicht: /,''));
 if(o.bastel&&(o.bastel.stufe==='ja'||m?.stufe!=='ja')&&!(o.bastel.stufe!=='ja'&&vw&&vw.haupt.v>=1))return o.bastel.art==='chance'?A('goldrand','Vielleicht',`Glücksspiel: kann ${o.bastel.chance.name} werden`):A('blau','Behalten',o.bastel.stufe==='ja'?'sehr gute Craft-Basis':'Craft-Basis, Preis prüfen');
 if(m?.unid)return A('offen','Erst identifizieren');
 if(p?.unsicher)return A('gold','Preis prüfen',p.text);
 if(p&&wert===null)return A('gold','Preis prüfen','Preis unbekannt, nicht entzaubern');
 if(o.grenze&&o.istTeil&&m)return A('gold','Preis prüfen',o.grenze);
 // Sonderbasen leuchten im Filter, also darf die Karte sie nicht liegen lassen
 const sb=/Einzig/.test(o.seltenheit||'')?null:sonder(o.basis||o.name);if(sb&&!(o.art==='Jewel'&&i?.status==='gruen'))return A('gold','Preis prüfen',sb);
 // Haendlergold: Am Markt wertlos, beim Haendler aber gutes Geld
 const go=o.goldwert,GT=go&&require('./goldwert').text(go),lohnt=go&&go.g>=(k.kampagne?300:700);
 if(lohnt&&/Einzig/.test(o.seltenheit||'')&&wert!==null&&wert<2&&!(vw&&vw.haupt.v>=1))return A('gold','Für Gold mitnehmen',`${GT} beim Händler, am Markt fast nichts`);
 const vielleicht=m&&o.istTeil&&m.stufe==='vielleicht';
 if(vw&&vw.haupt.v>=(vielleicht?1:k.ab)&&(wert===null||wert<vw.haupt.v*2)&&m?.stufe!=='ja')return A('tuerkis',/^Zerl/.test(vw.haupt.t)?'Zerlegen':'Entzaubern',vw.haupt.text);
 if(wert!==null)return wert>=1?A('gold','Verkaufen',p.text+(lohnt&&wert<8?`, oder sofort ${GT}`:'')):A('grau','Liegen lassen','praktisch unverkäuflich');
 if(o.istTeil&&m){if(m.stufe==='ja')return A('gold','Verkaufen','vorher im Markt den Preis prüfen');if(m.status==='blau'&&!k.kampagne)return A('blau','Craften','erst danach verkaufen');if(vielleicht)return A('goldrand','Vielleicht verkaufen','Versuch für 1 Erhabene Sphäre')}
 if(o.istTeil&&lohnt&&!/Normal|Magisch/.test(o.seltenheit||''))return A('gold','Für Gold mitnehmen',`${GT} beim Händler`);
 if(o.istTeil)return A('grau','Liegen lassen',vw?`Schon im Inventar? ${vw.haupt.t}${/Scherbe|scherbe/.test(vw.haupt.e)?', nur für Scherben':''}`:'');
 // Alles andere: Juwelen, Flaeschchen, Wegsteine, Tafeln, Quest
 if(o.art==='Map')return i?.status==='rot'?A('lila','Vorsicht',i.titel.replace(/^Vorsicht, /,'')):A('lila','Spielen',i?.status==='gelb'?'ein gefährlicher Modifikator':'keine gefährlichen Modifikatoren');
 if(o.art==='Jewel'&&i?.status==='gruen')return A('gruen','Einsetzen',o.juwel?.offen?'passt gut, deine Juwelenfassung ist frei':'passt zu deinem Charakter');
 if(m?.status==='gelb')return A('gold','Verkaufen','vorher im Markt den Preis prüfen');
 if(o.art==='Jewel'&&i?.status==='gelb')return A('gruen','Einsetzen',o.juwel?.offen?'brauchbar, deine Juwelenfassung ist frei':'brauchbar, wenn ein Platz frei ist');
 if(o.flasche&&i.status==='offen')return A('offen','Erst vergleichen',i.titel);if(o.flasche||o.phiole)return A('grau','Liegen lassen',i.titel);
 if((o.art==='Flask'||o.art==='Charm')&&i?.status==='gelb')return A('gruen','Behalten',i.titel);
 if(o.quest)return A('gruen','Behalten','Quest-Gegenstand');
 if(o.art==='Flask'||o.art==='Charm'||o.art==='Jewel')return A('grau','Liegen lassen',o.art==='Jewel'?'bringt dir wenig':'nichts Besonderes');
 if(o.gemme)return o.gemme.stark?A('gold','Preis prüfen',o.gemme.stark):A('grau','Normale Gemme',o.gemme.build&&o.gemme.wirkung?'gehört nicht zu deinem Build':'nur zum Benutzen, kaum handelbar');
 if(/fruchtkeim/i.test(o.name+(o.basis||''))){const n=o.name+(o.basis||'');return/Reicher/.test(n)?A('gold','Einpflanzen oder verkaufen','wird im Genesisbaum zu Währung'):A('tuerkis','Einpflanzen',/Offenbarend/.test(n)?'wird im Genesisbaum zu einem Bruchstein':`wird im Genesisbaum zu ${/Verziert/.test(n)?'einem Amulett':/Siegel/.test(n)?'einem Ring':/Gebunden/.test(n)?'einem Gürtel':'einem Gegenstand'}`)}
 // Schluessel fuer Pruefungen: Die Zahl vom Gegenstand zaehlt, sonst die Gebietsstufe
 if(/Barya|Ultimatum/.test(o.name+(o.basis||''))){const s=o.schluessel||{},g=s.stufe||0,U=/Ultimatum/.test(o.name+(o.basis||'')),n=s.anzahl||(U?g>=75?10:g>=55?7:0:g>=75?4:g>=60?3:g>=45?2:0);
  if(!n)return A('lila','Spielen','Zugang zu einer Prüfung');const p=U?n>=10?6:4:n*2;
  return A(p>=6?'lila':'grau',p>=6?'Spielen':'Kurze Prüfung',U?`${n} Räume, bis ${p} Aszendenzpunkte${g>=65&&n<10?', dazu Seelenkerne':''}`:`${n} ${n>1?'Ebenen':'Ebene'}, bis ${p} Aszendenzpunkte`)}
 return A('offen','Preis prüfen','steht nicht in der Preisliste, nicht wegwerfen')}
module.exports={entscheide,n2};
